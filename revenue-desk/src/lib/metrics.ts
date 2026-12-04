/* Pure calculations over demo leads. The same definitions are documented in doc 22 (page specifications). */
import { CAMPAIGNS, campaignFor } from "./demo/data";
import { DAY, NOW, TODAY, addBusinessMinutes, businessMinutes, dayStart } from "./time";
import type { EmployeeId, FollowUp, Lead, ProjectId, SpendEntry } from "./types";

export type ProjectScope = ProjectId | "all";
export type Bounds = { from: number; to: number };

export const inProject = (l: { project: ProjectId | null }, p: ProjectScope) => p === "all" || l.project === null || l.project === p;
export const inRange = (ts: number, b: Bounds) => ts >= b.from && ts < b.to;

/** Not yet contacted and still open. */
export const isUnhandled = (l: Lead) => l.firstResponseAt === undefined && (l.status === "new" || l.status === "assigned");
export const waitingMin = (l: Lead) => businessMinutes(l.receivedAt, NOW);

export type SlaState = "on_time" | "late" | "over30" | "waiting" | "due_soon" | "past_target" | "overdue" | "no_response";
export function sla(l: Lead): { state: SlaState; minutes?: number } {
  if (l.responseMin !== undefined) {
    const m = l.responseMin;
    return { state: m <= 15 ? "on_time" : m <= 30 ? "late" : "over30", minutes: m };
  }
  if (isUnhandled(l)) {
    const w = waitingMin(l);
    return { state: w < 10 ? "waiting" : w < 15 ? "due_soon" : w <= 30 ? "past_target" : "overdue", minutes: w };
  }
  return { state: "no_response" };
}
/** Minutes left until the 15-minute target (negative when passed) and until escalation at 30. */
export function deadlines(l: Lead) {
  return {
    target: Math.round((addBusinessMinutes(l.receivedAt, 15) - NOW) / 60000),
    escalation: Math.round((addBusinessMinutes(l.receivedAt, 30) - NOW) / 60000),
  };
}

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function responseStats(leads: Lead[], includeManual = false) {
  const measured = leads.filter((l) => l.responseMin !== undefined && (includeManual || l.capture === "system"));
  const xs = measured.map((l) => l.responseMin!);
  return {
    measured: xs.length,
    avg: xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null,
    median: median(xs),
    within15: xs.length ? xs.filter((x) => x <= 15).length / xs.length : null,
    over30: xs.filter((x) => x > 30).length,
    noContact: leads.filter((l) => l.capture === "system" && l.responseMin === undefined && l.status === "lost").length,
    selfReported: leads.filter((l) => l.responseMin !== undefined && l.capture === "manual").length,
  };
}

export const BUCKETS = [
  { id: "0-5", label: "0–5", max: 5, tone: "ok" },
  { id: "5-15", label: "5–15", max: 15, tone: "ok" },
  { id: "15-30", label: "15–30", max: 30, tone: "warn" },
  { id: "30-60", label: "30–60", max: 60, tone: "bad" },
  { id: "60+", label: "60+", max: Infinity, tone: "bad" },
] as const;
export function distribution(leads: Lead[], includeManual = false) {
  const xs = leads.filter((l) => l.responseMin !== undefined && (includeManual || l.capture === "system")).map((l) => l.responseMin!);
  let prev = -1;
  return BUCKETS.map((b) => {
    const n = xs.filter((x) => x > prev && x <= b.max).length;
    prev = b.max;
    return { ...b, value: n };
  });
}

/** One point per day (or per week) for the response trend chart. */
export function responseTrend(leads: Lead[], from: number, to: number, unit: "day" | "week", includeManual = false) {
  const step = unit === "day" ? DAY : 7 * DAY;
  const out: { start: number; median: number | null; within15: number | null; n: number }[] = [];
  for (let s = from; s < to; s += step) {
    const st = responseStats(leads.filter((l) => l.receivedAt >= s && l.receivedAt < s + step), includeManual);
    out.push({ start: s, median: st.median, within15: st.within15, n: st.measured });
  }
  return out;
}

export function employeeRows(leads: Lead[], ids: EmployeeId[], includeManual = false) {
  return ids.map((id) => {
    const mine = leads.filter((l) => l.assignee === id);
    const st = responseStats(mine, includeManual);
    return { id, assigned: mine.length, unhandled: mine.filter(isUnhandled).length, ...st };
  });
}

export type FollowUpState = "overdue" | "today" | "upcoming" | "completed";
export function followUpState(f: FollowUp): FollowUpState {
  if (f.doneAt) return "completed";
  if (f.due < NOW) return "overdue";
  if (f.due < TODAY + DAY) return "today";
  return "upcoming";
}

/** Spend falling inside [from, to), prorated per day of each weekly entry. */
export function spendIn(entries: SpendEntry[], b: Bounds, campaign?: string) {
  let total = 0;
  for (const e of entries) {
    if (campaign && e.campaign !== campaign) continue;
    const perDay = e.amount / e.days;
    for (let i = 0; i < e.days; i++) {
      const d = e.weekStart + i * DAY;
      if (d >= dayStart(b.from) && d < b.to) total += perDay;
    }
  }
  return total;
}

/** Inquiries and visits per campaign (cohort: inquiries received in the period, and how many of them booked a visit). */
export function adsRows(leads: Lead[], entries: SpendEntry[], b: Bounds, p: ProjectScope) {
  const scoped = leads.filter((l) => inRange(l.receivedAt, b) && inProject(l, p));
  const reachedVisit = (l: Lead) => l.visitBookedAt !== undefined;
  const paid = CAMPAIGNS.filter((c) => inProject(c, p)).map((c) => {
    const ls = scoped.filter((l) => campaignFor(l)?.id === c.id);
    // Campaigns without a project are shared: split their spend by the share of inquiries in the selected project.
    let spend = spendIn(entries, b, c.id);
    if (c.project === null && p !== "all") {
      const all = leads.filter((l) => inRange(l.receivedAt, b) && campaignFor(l)?.id === c.id).length;
      spend = all ? (spend * ls.length) / all : 0;
    }
    const visits = ls.filter(reachedVisit).length;
    return { id: c.id, name: c.name, source: c.source, spend, leads: ls.length, visits, paid: true };
  });
  const unpaid = scoped.filter((l) => !campaignFor(l));
  const bySrc = new Map<string, Lead[]>();
  unpaid.forEach((l) => bySrc.set(l.source, [...(bySrc.get(l.source) ?? []), l]));
  const free = [...bySrc.entries()].map(([src, ls]) => ({ id: src, name: src, source: ls[0].source, spend: 0, leads: ls.length, visits: ls.filter(reachedVisit).length, paid: false }));
  return { paid, free };
}
