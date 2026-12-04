/* Locale-aware formatters. Fixed time zone and locale so server and client render the same text. */
import { LOCALE, t } from "./i18n";
import { DAY, NOW, TODAY, TZ, dayStart } from "./time";

const L = LOCALE.intl;
const nf = new Intl.NumberFormat(L);
const pf = new Intl.NumberFormat(L, { style: "percent", maximumFractionDigits: 0 });
const timeF = new Intl.DateTimeFormat(L, { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const dayF = new Intl.DateTimeFormat(L, { timeZone: TZ, day: "numeric", month: "short" });
const wdF = new Intl.DateTimeFormat(L, { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
const longF = new Intl.DateTimeFormat(L, { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" });

export const fmtNum = (n: number) => nf.format(Math.round(n));
export const fmtPct = (x: number) => pf.format(x);

/** AMD in full: "AMD 1,240,000". */
export const fmtAMD = (n: number) => `AMD ${nf.format(Math.round(n))}`;
/** AMD compact for KPIs: "AMD 1.24M", "AMD 86K". */
export function fmtAMDShort(n: number) {
  if (n >= 1_000_000) return `AMD ${(n / 1_000_000).toFixed(n >= 10_000_000 ? 1 : 2).replace(/\.?0+$/, "")}M`;
  if (n >= 10_000) return `AMD ${Math.round(n / 1000)}K`;
  return fmtAMD(n);
}

/** Minutes as "7 min", "1 h 12 min", "2 d 3 h". */
export function fmtMin(m: number | null | undefined) {
  if (m === null || m === undefined || Number.isNaN(m)) return t.common.none;
  const r = Math.round(m);
  if (r < 60) return `${r} min`;
  if (r < 60 * 24) {
    const h = Math.floor(r / 60), mm = r % 60;
    return mm ? `${h} h ${mm} min` : `${h} h`;
  }
  const d = Math.floor(r / 1440), h = Math.floor((r % 1440) / 60);
  return h ? `${d} d ${h} h` : `${d} d`;
}

export const fmtTime = (ts: number) => timeF.format(ts);
export const fmtDay = (ts: number) => dayF.format(ts);
export const fmtWeekday = (ts: number) => wdF.format(ts);
export const fmtLong = (ts: number) => longF.format(ts);

/** "Today 14:05", "Yesterday 09:12", "Mon 30 Nov 11:00". */
export function fmtWhen(ts: number) {
  const d = dayStart(ts);
  if (d === TODAY) return `${t.common.today} ${fmtTime(ts)}`;
  if (d === TODAY - DAY) return `${t.common.yesterday} ${fmtTime(ts)}`;
  if (d === TODAY + DAY) return `${t.common.tomorrow} ${fmtTime(ts)}`;
  return `${fmtWeekday(ts)}, ${fmtTime(ts)}`;
}

/** Relative to demo now: "12 min ago", "in 2 h". */
export function fmtRel(ts: number) {
  const diff = Math.round((NOW - ts) / 60000);
  if (diff >= 0) return diff < 1 ? "just now" : `${fmtMin(diff)} ${t.common.ago}`;
  return `${t.common.inTime} ${fmtMin(-diff)}`;
}

export const initials = (name: string) => name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
