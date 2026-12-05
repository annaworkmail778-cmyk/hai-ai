/* Time helpers. Everything runs in the browser's local time (the app renders client-side only, so no SSR mismatch). */

/**
 * App clock. Normally the real time; presentation mode (see lib/presentation.ts) shifts it so the demo
 * always shows the same time of day. Use `clock()` instead of `Date.now()` for anything shown to users.
 */
let clockOffset = 0;
export const clock = () => Date.now() + clockOffset;
export const setClockOffset = (ms: number) => { clockOffset = ms; };

export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

export const startOfDay = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const addDays = (t: number, n: number) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
/** Monday 00:00 of the week containing t. */
export const startOfWeek = (t: number) => { const d = new Date(startOfDay(t)); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return d.getTime(); };
export const startOfMonth = (t: number) => { const d = new Date(startOfDay(t)); d.setDate(1); return d.getTime(); };
export const sameDay = (a: number, b: number) => startOfDay(a) === startOfDay(b);
/** Day offset from today (0 = today) at "HH:MM". */
export const at = (now: number, dayOffset: number, hm: string) => { const [h, m] = hm.split(":").map(Number); const d = new Date(addDays(startOfDay(now), dayOffset)); d.setHours(h, m, 0, 0); return d.getTime(); };
export const toLocalInput = (t: number) => { const d = new Date(t); const p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
export const toDateInput = (t: number) => toLocalInput(t).slice(0, 10);
export const fromLocalInput = (s: string) => { const t = new Date(s).getTime(); return Number.isFinite(t) ? t : NaN; };

/* ---- working hours: response targets only count these minutes ---- */
export const WORKING_HOURS: Record<number, [number, number] | null> = {
  0: null, // Sunday
  1: [9.5, 19], 2: [9.5, 19], 3: [9.5, 19], 4: [9.5, 19], 5: [9.5, 19],
  6: [10, 16],
};
function openWindow(day: number): [number, number] | null {
  const w = WORKING_HOURS[new Date(day).getDay()];
  return w ? [day + w[0] * HOUR, day + w[1] * HOUR] : null;
}
/** Minutes between a and b that fall inside working hours. */
export function businessMinutes(a: number, b: number) {
  if (b <= a) return 0;
  let total = 0;
  for (let day = startOfDay(a); day < b; day = addDays(day, 1)) {
    const w = openWindow(day);
    if (!w) continue;
    const s = Math.max(a, w[0]), e = Math.min(b, w[1]);
    if (e > s) total += e - s;
  }
  return Math.round(total / MIN);
}
/** The moment `minutes` working minutes after (or before, if negative) t. */
export function shiftBusinessMinutes(t: number, minutes: number) {
  let left = Math.abs(minutes) * MIN;
  const dir = minutes >= 0 ? 1 : -1;
  let cur = t;
  for (let guard = 0; guard < 60 && left > 0; guard++) {
    const day = startOfDay(cur);
    const w = openWindow(day);
    if (dir > 0) {
      if (w && cur < w[1]) {
        const s = Math.max(cur, w[0]);
        const room = w[1] - s;
        if (room >= left) return s + left;
        left -= room;
      }
      cur = addDays(day, 1);
    } else {
      if (w && cur > w[0]) {
        const e = Math.min(cur, w[1]);
        const room = e - w[0];
        if (room >= left) return e - left;
        left -= room;
      }
      cur = day - 1;
    }
  }
  return cur;
}

/** Next half-hour slot at least `hoursAhead` from now that falls inside viewing hours (10:00–19:00, not Sunday). */
export function nextSlot(now: number, hoursAhead: number) {
  let t = Math.ceil((now + hoursAhead * HOUR) / (30 * MIN)) * 30 * MIN;
  for (let i = 0; i < 10; i++) {
    const d = new Date(t);
    const h = d.getHours() + d.getMinutes() / 60;
    if (d.getDay() !== 0 && h >= 10 && h <= 18.5) return t;
    const next = new Date(startOfDay(h > 18.5 || d.getDay() === 0 ? addDays(t, 1) : t));
    next.setHours(11, 0, 0, 0);
    t = next.getTime();
  }
  return t;
}

export type RangeId = "7d" | "30d" | "90d" | "month";
export const RANGE_IDS: RangeId[] = ["7d", "30d", "90d", "month"];
export function rangeBounds(r: RangeId, now: number) {
  const to = now;
  const from = r === "month" ? startOfMonth(now) : startOfDay(addDays(now, -(r === "7d" ? 6 : r === "30d" ? 29 : 89)));
  const len = to - from;
  return { from, to, prevFrom: from - len, prevTo: from };
}
export const within = (t: number | undefined, b: { from: number; to: number }) => t !== undefined && t >= b.from && t <= b.to;
