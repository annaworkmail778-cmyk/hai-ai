/*
 * Demo clock and business-hours maths. All times are epoch milliseconds; the company works in Asia/Yerevan (UTC+4, no DST),
 * so local fields are read with getUTC* after shifting by 4 h. This keeps server and client rendering identical.
 */
export const TZ = "Asia/Yerevan";
const OFFSET = 4 * 60 * 60 * 1000;
export const MIN = 60 * 1000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

/** Fixed demo "now": Friday 4 December 2026, 16:42 Yerevan time. */
export const NOW = Date.UTC(2026, 11, 4, 16, 42) - OFFSET;

/** Start of the local day containing t. */
export function dayStart(t: number) {
  const l = t + OFFSET;
  return l - (((l % DAY) + DAY) % DAY) - OFFSET;
}
export const TODAY = dayStart(NOW);

/** Local timestamp for a day offset from today and "HH:MM". */
export function at(dayOffset: number, hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return TODAY + dayOffset * DAY + h * HOUR + m * MIN;
}

/** Local weekday, 0 = Sunday. */
export function weekday(t: number) {
  return new Date(t + OFFSET).getUTCDay();
}
export function localMinutes(t: number) {
  const d = new Date(t + OFFSET);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

/** Working hours used for response targets (editable in Settings, UI only). Minutes from midnight; null = closed. */
export const WORKING_HOURS: { day: number; open: number | null; close: number | null }[] = [
  { day: 1, open: 9 * 60 + 30, close: 19 * 60 },
  { day: 2, open: 9 * 60 + 30, close: 19 * 60 },
  { day: 3, open: 9 * 60 + 30, close: 19 * 60 },
  { day: 4, open: 9 * 60 + 30, close: 19 * 60 },
  { day: 5, open: 9 * 60 + 30, close: 19 * 60 },
  { day: 6, open: 10 * 60, close: 16 * 60 },
  { day: 0, open: null, close: null },
];
function windowFor(dayStartMs: number): [number, number] | null {
  const w = WORKING_HOURS.find((x) => x.day === weekday(dayStartMs));
  if (!w || w.open === null || w.close === null) return null;
  return [dayStartMs + w.open * MIN, dayStartMs + w.close * MIN];
}
export function isOpen(t: number) {
  const w = windowFor(dayStart(t));
  return !!w && t >= w[0] && t < w[1];
}

/** Business minutes between a and b (working hours only). */
export function businessMinutes(a: number, b: number) {
  if (b <= a) return 0;
  let total = 0;
  for (let d = dayStart(a); d < b; d += DAY) {
    const w = windowFor(d);
    if (!w) continue;
    const s = Math.max(a, w[0]);
    const e = Math.min(b, w[1]);
    if (e > s) total += e - s;
  }
  return Math.round(total / MIN);
}

/** a + m business minutes. */
export function addBusinessMinutes(a: number, m: number) {
  let left = m * MIN;
  for (let d = dayStart(a); ; d += DAY) {
    const w = windowFor(d);
    if (!w) continue;
    const s = Math.max(a, w[0]);
    if (s >= w[1]) continue;
    if (s + left <= w[1]) return s + left;
    left -= w[1] - s;
  }
}

export type RangeId = "today" | "yesterday" | "7d" | "30d" | "mtd";
export const RANGE_IDS: RangeId[] = ["today", "yesterday", "7d", "30d", "mtd"];

/** [from, to) for a range, plus the previous period of equal length for comparisons. */
export function rangeBounds(r: RangeId): { from: number; to: number; prevFrom: number; prevTo: number } {
  const end = TODAY + DAY;
  switch (r) {
    case "today":
      return { from: TODAY, to: end, prevFrom: TODAY - DAY, prevTo: TODAY - DAY + (NOW - TODAY) };
    case "yesterday":
      return { from: TODAY - DAY, to: TODAY, prevFrom: TODAY - 2 * DAY, prevTo: TODAY - DAY };
    case "7d":
      return { from: TODAY - 6 * DAY, to: end, prevFrom: TODAY - 13 * DAY, prevTo: TODAY - 6 * DAY };
    case "30d":
      return { from: TODAY - 29 * DAY, to: end, prevFrom: TODAY - 59 * DAY, prevTo: TODAY - 29 * DAY };
    case "mtd": {
      const from = at(-3, "00:00"); // 1 December 2026
      return { from, to: end, prevFrom: from - 30 * DAY, prevTo: from - 30 * DAY + (end - from) };
    }
  }
}
