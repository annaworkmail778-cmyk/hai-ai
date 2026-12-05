/*
 * Presentation mode, for recording demo videos.
 *
 * /demo turns it on. It resets the demo data, switches the interface to Armenian and shifts the app clock so the
 * demo always "starts" at 11:00 on a working day. "Today's" viewings, waiting timers and greetings then look the same
 * whatever the real time of the recording. The clock keeps running from there.
 * Presentation mode also hides the developer state preview. /demo/exit turns it off and returns to the real time.
 */
import { addDays, setClockOffset, startOfDay } from "./time";

const KEY = "riseup-revenue-desk:presentation";
const START_HOUR = 11;

/** 11:00 today, or 11:00 on Monday when today is Sunday (the agency's day off in the demo schedule). */
function target(real: number) {
  let day = startOfDay(real);
  if (new Date(day).getDay() === 0) day = addDays(day, 1);
  return day + START_HOUR * 3_600_000;
}

export function isPresentation(): boolean {
  try { return !!window.localStorage.getItem(KEY); } catch { return false; }
}

export function startPresentation() {
  const real = Date.now();
  const offset = target(real) - real;
  try { window.localStorage.setItem(KEY, JSON.stringify({ offset, day: startOfDay(real) })); } catch { /* memory only */ }
  setClockOffset(offset);
}

export function stopPresentation() {
  try { window.localStorage.removeItem(KEY); } catch { /* ignore */ }
  setClockOffset(0);
}

/**
 * Applies a stored presentation clock before the data is loaded.
 * "stale" means presentation mode was started on an earlier day: the clock is re-anchored to today,
 * and the caller should start from fresh demo data so dates stay consistent.
 */
export function applyStoredPresentation(): "off" | "on" | "stale" {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return "off";
    const p = JSON.parse(raw) as { offset?: number; day?: number };
    if (typeof p.offset !== "number" || p.day !== startOfDay(Date.now())) {
      startPresentation();
      return "stale";
    }
    setClockOffset(p.offset);
    return "on";
  } catch {
    return "off";
  }
}
