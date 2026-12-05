/* Locale-aware formatting driven by the dictionaries (not Intl), so Armenian renders the same in every browser. */
import type { Dict } from "./i18n/en";
import { DAY, HOUR, MIN, addDays, sameDay, startOfDay } from "./time";
import type { Currency } from "./types";

export function makeFormat(t: Dict) {
  const group = (n: number) => {
    const s = Math.round(Math.abs(n)).toString();
    const out = s.replace(/\B(?=(\d{3})+(?!\d))/g, t.num.thousands === " " ? " " : t.num.thousands);
    return (n < 0 ? "−" : "") + out;
  };
  const dec1 = (n: number) => (Math.round(n * 10) / 10).toString().replace(".", t.num.decimal);
  const compactNum = (n: number) => {
    const a = Math.abs(n);
    if (a >= 1e6) return `${dec1(n / 1e6)}${t.num.m}`;
    if (a >= 1e4) return `${Math.round(n / 1e3)}${t.num.k}`;
    return group(n);
  };
  const two = (n: number) => String(n).padStart(2, "0");

  const f = {
    num: (n: number | null | undefined) => (n === null || n === undefined || !Number.isFinite(n) ? t.common.none : group(n)),
    pct: (r: number | null | undefined) => (r === null || r === undefined || !Number.isFinite(r) ? t.common.none : `${Math.round(r * 100)}%`),
    money: (n: number | null | undefined, cur: Currency = "AMD") => {
      if (n === null || n === undefined || !Number.isFinite(n)) return t.common.none;
      if (cur === "USD") return t.num.amdBefore ? `$${group(n)}` : `${group(n)} $`;
      return t.num.amdBefore ? `${group(n)} ֏` : `${group(n)} ֏`;
    },
    moneyShort: (n: number | null | undefined, cur: Currency = "AMD") => {
      if (n === null || n === undefined || !Number.isFinite(n)) return t.common.none;
      const v = Math.abs(n) >= 1e4 ? compactNum(n) : group(n);
      return cur === "USD" ? (t.num.amdBefore ? `$${v}` : `${v} $`) : `${v} ֏`;
    },
    /** Minutes as "12 min", "2 h 05 min", "3 d 4 h". */
    dur: (m: number | null | undefined) => {
      if (m === null || m === undefined || !Number.isFinite(m)) return t.common.none;
      const x = Math.max(0, Math.round(m));
      if (x < 60) return `${x} ${t.date.min}`;
      if (x < 60 * 24) return `${Math.floor(x / 60)} ${t.date.h} ${two(x % 60)} ${t.date.min}`;
      return `${Math.floor(x / 1440)} ${t.date.d} ${Math.floor((x % 1440) / 60)} ${t.date.h}`;
    },
    time: (ts: number) => { const d = new Date(ts); return `${two(d.getHours())}:${two(d.getMinutes())}`; },
    day: (ts: number) => { const d = new Date(ts); return t.date.short(d.getDate(), t.date.monthsShort[d.getMonth()]); },
    dayLong: (ts: number) => { const d = new Date(ts); return t.date.long(d.getDate(), t.date.monthsGen[d.getMonth()], d.getFullYear()); },
    weekday: (ts: number) => t.date.weekdays[new Date(ts).getDay()],
    weekdayShort: (ts: number) => t.date.weekdaysShort[new Date(ts).getDay()],
    month: (ts: number) => { const d = new Date(ts); return `${t.date.months[d.getMonth()]} ${d.getFullYear()}`; },
    /** "Today", "Tomorrow", "Yesterday", or "Mon, 5 Dec". */
    dayName: (ts: number, now: number) => {
      if (sameDay(ts, now)) return t.date.today;
      if (sameDay(ts, addDays(now, 1))) return t.date.tomorrow;
      if (sameDay(ts, addDays(now, -1))) return t.date.yesterday;
      return `${t.date.weekdaysShort[new Date(ts).getDay()]}, ${f.day(ts)}`;
    },
    /** "Today 14:30", "Mon, 5 Dec 14:30". */
    when: (ts: number, now: number) => `${f.dayName(ts, now)} ${f.time(ts)}`,
    rel: (ts: number, now: number) => {
      const diff = now - ts;
      const a = Math.abs(diff);
      if (a < MIN) return t.date.ago.now;
      if (diff > 0) {
        if (a < HOUR) return t.date.ago.min(Math.round(a / MIN));
        if (a < DAY) return t.date.ago.hour(Math.round(a / HOUR));
        return t.date.ago.day(Math.round((startOfDay(now) - startOfDay(ts)) / DAY));
      }
      if (a < HOUR) return t.date.inFuture.min(Math.round(a / MIN));
      if (a < DAY) return t.date.inFuture.hour(Math.round(a / HOUR));
      return t.date.inFuture.day(Math.round((startOfDay(ts) - startOfDay(now)) / DAY));
    },
  };
  return f;
}
export type Fmt = ReturnType<typeof makeFormat>;

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
