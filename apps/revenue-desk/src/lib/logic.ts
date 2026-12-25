/* Business rules shared by every page: one source of truth for matching, commission, response time and task states. */
import { MIN, addDays, businessMinutes, sameDay, startOfDay, startOfWeek } from "./time";
import type { Currency, DB, Lead, LocationId, Property, Requirements, Stage, Task, Viewing } from "./types";
import { OPEN_STAGES, STAGES } from "./types";

export const RESPONSE_TARGET = 15;
export const RESPONSE_ESCALATION = 30;

export const byId = <T extends { id: string }>(list: T[], id?: string) => (id ? list.find((x) => x.id === id) : undefined);
export const locOf = (p: Pick<Property, "city" | "district">): LocationId => (p.city === "yerevan" ? (p.district ?? "kentron") : p.city);

/* ---------- leads ---------- */
export const isOpenStage = (s: Stage) => (OPEN_STAGES as Stage[]).includes(s);
export const isActive = (l: Lead) => !l.archived && isOpenStage(l.stage);
export const isUnhandled = (l: Lead) => !l.archived && l.stage === "new" && !l.firstResponseAt;
export const waitingMin = (l: Lead, now: number) => businessMinutes(l.receivedAt, now);
export const responseMin = (l: Lead) => (l.firstResponseAt ? businessMinutes(l.receivedAt, l.firstResponseAt) : undefined);
export const stageIndex = (s: Stage) => STAGES.indexOf(s);
/** Furthest pipeline stage a lead reached (lost leads: the stage before they were lost). */
export function furthestStage(l: Lead): Stage {
  if (l.stage !== "lost") return l.stage;
  let best = l.firstResponseAt ? 1 : 0;
  l.activity.forEach((a) => { if (a.kind === "stage" && a.stage && a.stage !== "lost") best = Math.max(best, stageIndex(a.stage)); });
  return STAGES[best];
}

/* ---------- money ---------- */
export const toAMD = (v: number, cur: Currency, rate: number) => (cur === "USD" ? v * rate : v);
export const fromAMD = (v: number, cur: Currency, rate: number) => (cur === "USD" ? v / rate : v);
export function dealType(l: Lead, db: DB) {
  return byId(db.properties, l.deal.propertyId)?.deal ?? l.req.deal;
}
/** Expected commission in AMD, or undefined when there is no deal value yet. */
export function expectedCommission(l: Lead, db: DB): number | undefined {
  if (l.deal.commission !== undefined) return l.deal.commission;
  if (!l.deal.value) return undefined;
  const v = toAMD(l.deal.value, l.deal.currency, db.settings.usdRate);
  const pct = dealType(l, db) === "rent" ? db.settings.rentCommissionPct : db.settings.saleCommissionPct;
  return Math.round((v * pct) / 100 / 1000) * 1000;
}
/** Confirmed commission (AMD) — only for closed won deals. */
export const confirmedCommission = (l: Lead, db: DB) => (l.stage === "won" ? (l.deal.actualCommission ?? expectedCommission(l, db) ?? 0) : 0);

/* ---------- matching (transparent, rule-based) ---------- */
export type Check = "ok" | "near" | "miss";
export interface MatchReason { key: "budget" | "location" | "type" | "rooms" | "area"; state: Check; detail?: "nearLow" | "nearHigh" }
export interface Match { score: number; reasons: MatchReason[] }
const W = { budget: 30, location: 25, type: 20, rooms: 15, area: 10 };

export const matchProperty = (l: Lead, p: Property, rate: number) => matchRequirements(l.req, p, rate);
/** Scores a listing against requirements: a client's, or a search the agent typed or dictated (property finder). */
export function matchRequirements(r: Requirements, p: Property, rate: number): Match | null {
  if (p.deal !== r.deal) return null;
  const reasons: MatchReason[] = [];
  if (r.budgetMin !== undefined || r.budgetMax !== undefined) {
    const price = fromAMD(toAMD(p.price, p.currency, rate), r.currency, rate);
    const max = r.budgetMax ?? Infinity;
    reasons.push({ key: "budget", state: price <= max ? "ok" : price <= max * 1.1 ? "near" : "miss" });
  }
  if (r.locations.length) reasons.push({ key: "location", state: r.locations.includes(locOf(p)) ? "ok" : "miss" });
  if (r.types.length) reasons.push({ key: "type", state: r.types.includes(p.type) ? "ok" : "miss" });
  if ((r.roomsMin !== undefined || r.roomsMax !== undefined) && p.rooms !== undefined) {
    const min = r.roomsMin ?? 0, max = r.roomsMax ?? 99;
    reasons.push({ key: "rooms", state: p.rooms >= min && p.rooms <= max ? "ok" : p.rooms >= min - 1 && p.rooms <= max + 1 ? "near" : "miss" });
  }
  if (r.areaMin !== undefined || r.areaMax !== undefined) {
    const min = r.areaMin ?? 0, max = r.areaMax ?? Infinity;
    const st: MatchReason = p.area >= min && p.area <= max ? { key: "area", state: "ok" } : p.area < min && p.area >= min * 0.9 ? { key: "area", state: "near", detail: "nearLow" } : p.area > max && p.area <= max * 1.15 ? { key: "area", state: "near", detail: "nearHigh" } : { key: "area", state: "miss" };
    reasons.push(st);
  }
  if (!reasons.length) return { score: 50, reasons };
  const total = reasons.reduce((a, x) => a + W[x.key], 0);
  const got = reasons.reduce((a, x) => a + (x.state === "ok" ? W[x.key] : x.state === "near" ? W[x.key] / 2 : 0), 0);
  // A wrong property type or a clearly unaffordable price caps the score: they are deal-breakers for agents.
  const breaker = reasons.some((x) => (x.key === "type" || x.key === "budget") && x.state === "miss");
  return { score: Math.round(((breaker ? Math.min(got, total * 0.4) : got) / total) * 100), reasons };
}
export const matchTier = (score: number) => (score >= 85 ? "strong" : score >= 65 ? "good" : score >= 45 ? "partial" : "weak");
export const wantsProperties = (l: Lead) => l.clientType === "buyer" || l.clientType === "renter";

export function suggestionsFor(l: Lead, db: DB) {
  if (!wantsProperties(l)) return [];
  return db.properties
    .filter((p) => p.status === "available")
    .map((p) => ({ p, m: matchProperty(l, p, db.settings.usdRate) }))
    .filter((x): x is { p: Property; m: Match } => !!x.m)
    .sort((a, b) => b.m.score - a.m.score);
}
export function clientsForProperty(p: Property, db: DB) {
  return db.leads
    .filter((l) => isActive(l) && wantsProperties(l))
    .map((l) => ({ l, m: matchProperty(l, p, db.settings.usdRate) }))
    .filter((x): x is { l: Lead; m: Match } => !!x.m && x.m.score >= 65)
    .sort((a, b) => b.m.score - a.m.score);
}

/* ---------- viewings ---------- */
export const LIVE_VIEWING = ["scheduled", "confirmed", "rescheduled"] as const;
export const isLiveViewing = (v: Viewing) => (LIVE_VIEWING as readonly string[]).includes(v.status);
export const viewingEnd = (v: Pick<Viewing, "start" | "duration">) => v.start + v.duration * MIN;
/** Live viewings of the same agent that overlap the given slot. */
export function viewingConflicts(v: Pick<Viewing, "id" | "agentId" | "start" | "duration">, all: Viewing[]) {
  return all.filter((o) => o.id !== v.id && o.agentId === v.agentId && isLiveViewing(o) && o.start < viewingEnd(v) && viewingEnd(o) > v.start);
}
export type ViewingBucket = "today" | "upcoming" | "completed" | "past";
export function viewingBucket(v: Viewing, now: number): ViewingBucket {
  if (v.status === "completed") return "completed";
  if (isLiveViewing(v) && sameDay(v.start, now)) return "today";
  if (isLiveViewing(v) && v.start >= now) return "upcoming";
  return "past";
}

/* ---------- follow-ups ---------- */
export type TaskState = "overdue" | "today" | "upcoming" | "completed";
export function taskState(t: Task, now: number): TaskState {
  if (t.doneAt) return "completed";
  if (t.due < now) return "overdue";
  if (sameDay(t.due, now)) return "today";
  return "upcoming";
}

/* ---------- response time ---------- */
export function responseStats(leads: Lead[], includeManual: boolean) {
  const all = leads.filter((l) => l.firstResponseAt);
  const manualCount = all.filter((l) => l.responseRecorded === "manual").length;
  const vals = all.filter((l) => includeManual || l.responseRecorded === "system").map((l) => responseMin(l)!).sort((a, b) => a - b);
  const n = vals.length;
  const median = n ? (n % 2 ? vals[n >> 1] : (vals[n / 2 - 1] + vals[n / 2]) / 2) : null;
  return {
    measured: n,
    manualCount,
    values: vals,
    avg: n ? vals.reduce((a, b) => a + b, 0) / n : null,
    median,
    within15: n ? vals.filter((v) => v <= RESPONSE_TARGET).length / n : null,
    over30: vals.filter((v) => v > RESPONSE_ESCALATION).length,
  };
}
export const RESPONSE_BUCKETS: [number, number][] = [[0, 5], [5, 15], [15, 30], [30, 60], [60, Infinity]];

/* ---------- time series ---------- */
/** Last `n` week starts (Monday), oldest first. */
export const lastWeeks = (now: number, n: number) => Array.from({ length: n }, (_, i) => addDays(startOfWeek(now), -7 * (n - 1 - i)));
export const inWeek = (t: number | undefined, wk: number) => t !== undefined && t >= wk && t < addDays(wk, 7);
export const dayKey = (t: number) => startOfDay(t);

/* ---------- ids ---------- */
export function nextId(prefix: string, list: { id: string }[], start: number) {
  const n = list.reduce((m, x) => Math.max(m, Number(x.id.replace(/\D/g, "")) || 0), start);
  return `${prefix}-${n + 1}`;
}

/* ---------- alerts (dashboard + notifications) ---------- */
export type Alert =
  | { id: string; kind: "unhandled"; leadId: string; min: number }
  | { id: string; kind: "overdue"; count: number }
  | { id: string; kind: "unassigned"; count: number }
  | { id: string; kind: "conflict"; agentId: string; viewingId: string }
  | { id: string; kind: "soldWithDeal"; propertyId: string; leadId: string };

export function computeAlerts(db: DB, now: number): Alert[] {
  const out: Alert[] = [];
  db.leads
    .filter((l) => isUnhandled(l) && waitingMin(l, now) > RESPONSE_TARGET)
    .sort((a, b) => a.receivedAt - b.receivedAt)
    .forEach((l) => out.push({ id: `u-${l.id}`, kind: "unhandled", leadId: l.id, min: Math.round(waitingMin(l, now)) }));
  const overdue = db.tasks.filter((t) => taskState(t, now) === "overdue").length;
  if (overdue) out.push({ id: "overdue", kind: "overdue", count: overdue });
  const unassigned = db.leads.filter((l) => isActive(l) && !l.agentId).length;
  if (unassigned) out.push({ id: "unassigned", kind: "unassigned", count: unassigned });
  const seen = new Set<string>();
  db.viewings
    .filter((v) => isLiveViewing(v) && v.start >= startOfDay(now))
    .forEach((v) => {
      if (seen.has(v.agentId + v.start) || !viewingConflicts(v, db.viewings).length) return;
      viewingConflicts(v, db.viewings).forEach((o) => seen.add(o.agentId + o.start));
      seen.add(v.agentId + v.start);
      out.push({ id: `c-${v.id}`, kind: "conflict", agentId: v.agentId, viewingId: v.id });
    });
  db.leads
    .filter((l) => isActive(l) && ["negotiation", "reserved"].includes(l.stage) && l.deal.propertyId)
    .forEach((l) => {
      const p = byId(db.properties, l.deal.propertyId);
      const takenByOther = p && p.status === "reserved" && db.leads.some((o) => o.id !== l.id && o.stage === "reserved" && o.deal.propertyId === p.id);
      if (p && (["sold", "rented", "archived"].includes(p.status) || takenByOther)) out.push({ id: `s-${l.id}`, kind: "soldWithDeal", propertyId: p.id, leadId: l.id });
    });
  return out;
}

/* ---------- funnel ---------- */
export const FUNNEL_STAGES = STAGES.filter((s) => s !== "lost");
/** How many leads reached each pipeline stage (by the furthest stage reached). */
export function funnel(leads: Lead[]) {
  const reached = leads.map((l) => stageIndex(furthestStage(l)));
  return FUNNEL_STAGES.map((s) => ({ stage: s, count: reached.filter((r) => r >= stageIndex(s)).length }));
}
