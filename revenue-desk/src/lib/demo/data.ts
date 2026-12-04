/*
 * DEMO DATA — fictional company "Ararat Development". Every name, phone number and figure here is invented.
 * Phone numbers use the non-existent "00" operator code so they can never reach a real person.
 * The generator is seeded, so the server and the browser build exactly the same records.
 */
import { t } from "../i18n";
import { DAY, HOUR, MIN, NOW, TODAY, addBusinessMinutes, at, businessMinutes, dayStart, isOpen, weekday } from "../time";
import type { ActivityEvent, Campaign, ContactAttempt, Employee, EmployeeId, FollowUp, Lead, LeadStatus, NextActionKind, Note, Project, ProjectId, Recorded, SourceId, SpendEntry } from "../types";

export const COMPANY = {
  name: "Ararat Development",
  legal: "Ararat Development LLC (fictional)",
  phone: "+374 00 100 200",
  city: "Yerevan",
};

export const PROJECTS: Project[] = [
  { id: "central", name: "Central Residence", location: "Kentron, Yerevan", description: "14-storey residential building · 1–4 bedroom apartments" },
  { id: "green", name: "Green Hills", location: "Abovyan, Kotayk", description: "Townhouses and low-rise apartments" },
];

export const EMPLOYEES: Employee[] = [
  { id: "aram", name: "Aram Petrosyan", role: "owner", projects: ["central", "green"], telegram: true },
  { id: "lilit", name: "Lilit Hakobyan", role: "manager", projects: ["central", "green"], telegram: true },
  { id: "ani", name: "Ani Grigoryan", role: "agent", projects: ["central"], telegram: true },
  { id: "narek", name: "Narek Sargsyan", role: "agent", projects: ["central"], telegram: true },
  { id: "davit", name: "Davit Avetisyan", role: "agent", projects: ["central", "green"], telegram: true },
  { id: "mariam", name: "Mariam Karapetyan", role: "agent", projects: ["green"], telegram: false },
];
export const AGENTS = EMPLOYEES.filter((e) => e.role === "agent");
export const emp = (id?: EmployeeId) => EMPLOYEES.find((e) => e.id === id);
export const project = (id: ProjectId) => PROJECTS.find((p) => p.id === id)!;
export const OWNER = EMPLOYEES[0];
export const MANAGER = EMPLOYEES[1];

export const SYSTEM_SOURCES: SourceId[] = ["meta", "website"];
export const captureOf = (s: SourceId): Recorded => (SYSTEM_SOURCES.includes(s) ? "system" : "manual");

/* ---------- seeded randomness ---------- */
let seed = 20261204;
function rand() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}
const ri = (n: number) => Math.floor(rand() * n);
const pick = <T,>(a: readonly T[]) => a[ri(a.length)];
function gauss() {
  const u = Math.max(1e-9, rand()), v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function weighted<T>(items: [T, number][]): T {
  let r = rand() * items.reduce((a, [, w]) => a + w, 0);
  for (const [v, w] of items) if ((r -= w) <= 0) return v;
  return items[0][0];
}

const FIRST = ["Armen", "Hayk", "Tigran", "Gor", "Vahe", "Karen", "Artur", "Levon", "Suren", "Ruben", "Samvel", "Arsen", "Hovhannes", "Grigor", "Edgar", "Anna", "Mane", "Lusine", "Nare", "Sona", "Gayane", "Hasmik", "Tatevik", "Anahit", "Arpine", "Siranush", "Nune", "Marine", "Elen", "Astghik"];
const LAST = ["Harutyunyan", "Hovhannisyan", "Gevorgyan", "Khachatryan", "Vardanyan", "Mkrtchyan", "Martirosyan", "Poghosyan", "Ghazaryan", "Manukyan", "Asatryan", "Melkonyan", "Simonyan", "Baghdasaryan", "Hambardzumyan", "Galstyan", "Mirzoyan", "Arakelyan", "Abrahamyan", "Danielyan", "Zakaryan", "Avagyan", "Torosyan", "Stepanyan", "Yeghiazaryan"];

const INTEREST: Record<ProjectId, string[]> = {
  central: ["1-bedroom · 45–55 m²", "2-bedroom · 65–75 m²", "2-bedroom · 75–85 m²", "3-bedroom · 95–110 m²", "4-bedroom penthouse", "Studio · 35–40 m²"],
  green: ["Townhouse · 140 m²", "Townhouse · 165 m²", "2-bedroom · 70 m²", "3-bedroom · 92 m²"],
};
const BUDGET: Record<ProjectId, string[]> = {
  central: ["AMD 25–30M", "AMD 30–38M", "AMD 38–45M", "AMD 45–60M", "AMD 60M+"],
  green: ["AMD 28–35M", "AMD 35–45M", "AMD 45–55M"],
};
const NOTE_TEXT = [
  "Asked about mortgage partner banks and the down payment.",
  "Prefers floors 4–8, south-facing.",
  "Wants to compare with another building in the same district.",
  "Buying for parents; decision together with her brother.",
  "Asked whether the price is fixed until handover.",
  "Interested in parking space and storage room.",
  "Lives abroad, prefers WhatsApp in the evening.",
  "Asked for the installment plan without a bank.",
  "Wants to see the show apartment before deciding.",
  "Selling a current apartment first; timeline 2–3 months.",
];
const FOLLOW_NOTE = [
  "Call back after the family discussion.",
  "Send the updated price list and floor plan.",
  "Check if the bank pre-approved the mortgage.",
  "Offer a Saturday visit to the show apartment.",
  "Confirm interest in the 3rd-floor unit.",
  "Ask about the decision after comparing projects.",
];
const LOST_REASON = ["Budget too low", "Bought elsewhere", "Wants a different district", "Only browsing", "Not reachable after 3 attempts"];

/** Response profile per agent (business minutes): median, spread, share of inquiries never contacted. */
const PROFILE: Record<string, { median: number; sigma: number; miss: number }> = {
  ani: { median: 6, sigma: 0.6, miss: 0.01 },
  narek: { median: 11, sigma: 0.7, miss: 0.02 },
  davit: { median: 21, sigma: 0.85, miss: 0.08 },
  mariam: { median: 13, sigma: 0.75, miss: 0.03 },
};

let seq = 1001;
let outcomeSeq = 0;
let phoneSeq = 0;
function phone() {
  phoneSeq++;
  const a = 100 + ((phoneSeq * 389) % 900);
  const b = 100 + ((phoneSeq * 577 + 41) % 900);
  return `+374 00 ${a} ${b}`;
}
const rr: Record<ProjectId, number> = { central: 0, green: 0 };
const TEAM: Record<ProjectId, EmployeeId[]> = { central: ["ani", "narek", "davit"], green: ["mariam", "davit"] };
function nextAgent(p: ProjectId) {
  const team = TEAM[p];
  return team[rr[p]++ % team.length];
}
function randomName() {
  return `${pick(FIRST)} ${pick(LAST)}`;
}
function emailFor(name: string) {
  return `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`;
}
/** A working-hours slot on a given day; skips Sundays forward. */
function slot(day: number, hours: readonly number[]) {
  let d = dayStart(day);
  while (weekday(d) === 0) d += DAY;
  const h = pick(hours);
  return d + h * HOUR + pick([0, 0, 15, 30, 45]) * MIN;
}

/* ---------- activity and history ---------- */
function build(lead: Lead, opts: { attemptsNoAnswer?: number; channel?: ContactAttempt["channel"]; extraNotes?: Note[] } = {}) {
  const a: ActivityEvent[] = [];
  const who = emp(lead.assignee);
  const first = who?.name.split(" ")[0] ?? "";
  if (lead.capture === "system") {
    a.push({ at: lead.receivedAt, kind: "received", recorded: "system", text: `Inquiry received from ${t.source[lead.source]} · ${project(lead.project).name}` });
  } else {
    a.push({ at: lead.receivedAt, kind: "received", recorded: "manual", by: lead.assignee, text: `${t.source[lead.source]} added with quick-add by ${first}` });
  }
  if (lead.assignee && lead.status !== "new") {
    const asg = lead.receivedAt + MIN;
    a.push({ at: asg, kind: "assigned", recorded: "system", text: `Assigned to ${who!.name} (round-robin, ${project(lead.project).name})` });
    if (lead.capture === "system") a.push({ at: asg, kind: "alert", recorded: "system", text: `Telegram alert sent to ${first}` });
  }
  const target = addBusinessMinutes(lead.receivedAt, 15);
  if (lead.capture === "system" && (lead.firstResponseAt ? lead.firstResponseAt > target : NOW > target)) {
    a.push({ at: target, kind: "reminder", recorded: "system", text: `15-minute target passed · reminder sent to ${first || "the team"}` });
  }
  if (lead.escalatedAt) a.push({ at: lead.escalatedAt, kind: "escalated", recorded: "system", text: `Escalated to ${MANAGER.name} · 30 minutes without contact` });

  const attempts: ContactAttempt[] = [];
  if (lead.firstResponseAt && lead.assignee) {
    const ch: ContactAttempt["channel"] = opts.channel ?? (lead.source === "instagram" ? "instagram" : lead.source === "walk_in" ? "visit" : "call");
    const reached = lead.status !== "not_reached";
    attempts.push({ at: lead.firstResponseAt, by: lead.assignee, channel: ch, outcome: reached ? (ch === "instagram" ? "message_sent" : "reached") : "no_answer", recorded: lead.capture });
    for (let i = 0; i < (opts.attemptsNoAnswer ?? 0); i++) {
      const tt = addBusinessMinutes(lead.firstResponseAt, 120 * (i + 1));
      if (tt < NOW) attempts.push({ at: tt, by: lead.assignee, channel: "call", outcome: i % 2 ? "busy" : "no_answer", recorded: "system" });
    }
    a.push(
      lead.capture === "system"
        ? { at: lead.firstResponseAt, kind: "contacted", recorded: "system", by: lead.assignee, text: `${first} tapped ${reached ? "Contacted" : "Not reached"} in Telegram` }
        : { at: lead.firstResponseAt, kind: "contacted", recorded: "manual", by: lead.assignee, text: `${first} logged first contact · time entered manually` },
    );
    attempts.slice(1).forEach((x) => a.push({ at: x.at, kind: "attempt", recorded: "system", by: x.by, text: `Call attempt · ${t.lead.outcome[x.outcome].toLowerCase()}` }));
  }
  lead.attempts = attempts;
  lead.notes = [...(opts.extraNotes ?? []), ...lead.notes].sort((x, y) => y.at - x.at);
  lead.notes.forEach((n) => a.push({ at: n.at, kind: "note", recorded: "manual", by: n.by, text: `Note: ${n.text}` }));
  if (lead.visitBookedAt && lead.visitAt) a.push({ at: lead.visitBookedAt, kind: "visit", recorded: "system", by: lead.assignee, text: `Site visit booked for ${new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Yerevan", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(lead.visitAt)}` });
  if (lead.status === "completed" && lead.visitAt) a.push({ at: lead.visitAt + HOUR, kind: "status", recorded: "system", by: lead.assignee, text: `Visit held · status changed to ${t.status.completed}` });
  lead.followUps.filter((f) => f.doneAt).forEach((f) => a.push({ at: f.doneAt!, kind: "follow_up_done", recorded: "system", by: f.by, text: `Follow-up done: ${f.note}` }));
  if (["follow_up", "not_reached"].includes(lead.status) && lead.firstResponseAt) {
    a.push({ at: lead.firstResponseAt + 2 * MIN, kind: "status", recorded: "system", by: lead.assignee, text: `Status changed to ${t.status[lead.status]}` });
  }
  if (lead.status === "lost") {
    const lt = Math.min(NOW - HOUR, (lead.firstResponseAt ?? lead.receivedAt) + 2 * DAY);
    a.push({ at: lt, kind: "lost", recorded: "manual", by: lead.assignee, text: `Marked Lost · ${lead.lostReason}` });
  }
  lead.activity = a.filter((e) => e.at <= NOW).sort((x, y) => y.at - x.at);
  return lead;
}

function followUp(lead: Lead, due: number, note: string, done?: number): FollowUp {
  return { id: `${lead.id}-F${lead.followUps.length + 1}`, leadId: lead.id, due, by: lead.assignee ?? "lilit", note, doneAt: done };
}

/* ---------- history: 59 days before today ---------- */
function historical(day: number): Lead {
  const wd = weekday(day);
  let received: number;
  if (wd === 0) received = day + (10 * 60 + ri(11 * 60)) * MIN;
  else if (rand() < 0.78) {
    const open = wd === 6 ? 10 * 60 : 9 * 60 + 30;
    const close = wd === 6 ? 16 * 60 : 19 * 60;
    received = day + (open + ri(close - open)) * MIN;
  } else received = day + (rand() < 0.75 ? 19 * 60 + ri(4 * 60) : 7 * 60 + 30 + ri(110)) * MIN;

  const proj: ProjectId = rand() < 0.6 ? "central" : "green";
  let source = weighted<SourceId>([["meta", 38], ["website", 20], ["instagram", 15], ["phone", 15], ["referral", 6], ["walk_in", 6]]);
  if ((source === "walk_in" || source === "phone") && !isOpen(received)) source = "website";
  const capture = captureOf(source);
  const assignee = nextAgent(proj);
  const name = randomName();
  const age = Math.round((TODAY - day) / DAY);
  const prof = PROFILE[assignee];

  let responseMin: number | undefined;
  const missed = capture === "system" && age > 3 && rand() < prof.miss;
  if (!missed) {
    if (capture === "manual") responseMin = source === "instagram" ? 3 + ri(35) : ri(4);
    else responseMin = Math.max(1, Math.min(480, Math.round(prof.median * Math.exp(prof.sigma * gauss()))));
    if (age === 1) responseMin = Math.min(responseMin, 60);
  }
  const firstResponseAt = responseMin !== undefined ? Math.min(NOW - 30 * MIN, addBusinessMinutes(received, responseMin)) : undefined;
  if (firstResponseAt !== undefined) responseMin = businessMinutes(received, firstResponseAt);

  const lead: Lead = {
    id: `L-${seq++}`,
    name,
    phone: phone(),
    email: source === "website" ? emailFor(name) : undefined,
    project: proj,
    source,
    capture,
    assignee,
    receivedAt: received,
    firstResponseAt,
    responseMin,
    escalatedAt: capture === "system" && (responseMin === undefined || responseMin > 30) ? addBusinessMinutes(received, 30) : undefined,
    status: "contacted",
    interest: pick(INTEREST[proj]),
    budget: rand() < 0.7 ? pick(BUDGET[proj]) : undefined,
    notes: [],
    attempts: [],
    followUps: [],
    activity: [],
  };

  let noAnswer = 0;
  if (missed) {
    lead.status = "lost";
    lead.lostReason = "Not contacted";
  } else {
    const fr = firstResponseAt!;
    // Low-discrepancy sequence (golden ratio) so outcomes are spread evenly across weeks instead of clumping.
    const r = (outcomeSeq++ * 0.6180339887 + 0.11) % 1;
    let s: LeadStatus = r < 0.26 ? "lost" : r < 0.41 ? "visit_scheduled" : r < 0.61 ? "follow_up" : r < 0.69 ? "not_reached" : "contacted";
    if (s === "contacted" && age > 10) s = rand() < 0.5 ? "follow_up" : "lost";
    if (s === "not_reached" && age > 7) {
      s = "lost";
      lead.lostReason = "Not reachable after 3 attempts";
    }
    if (s === "follow_up" && age > 21 && rand() < 0.4) s = "lost";
    if (s === "lost" && !lead.lostReason) lead.lostReason = pick(LOST_REASON.slice(0, 4));
    if (s === "visit_scheduled") {
      lead.visitBookedAt = Math.min(NOW - HOUR, fr + ri(3) * HOUR + 10 * MIN);
      lead.visitAt = slot(lead.visitBookedAt + (1 + ri(5)) * DAY, [11, 12, 15, 17]);
      if (lead.visitAt < NOW) s = rand() < 0.75 ? "completed" : "follow_up";
    }
    lead.status = s;
    if (rand() < 0.65) lead.notes.push({ at: fr + 3 * MIN, by: assignee, text: pick(NOTE_TEXT) });

    // follow-up schedule and next action
    if (s === "contacted") {
      const due = addBusinessMinutes(fr, 9 * 60);
      lead.followUps.push(followUp(lead, due, "Send floor plans and the price list", due < NOW - DAY ? due + 2 * HOUR : undefined));
      lead.next = { kind: "send_info", due };
    } else if (s === "follow_up") {
      const prevDue = addBusinessMinutes(fr, 8 * 60);
      if (prevDue < NOW - DAY) lead.followUps.push(followUp(lead, prevDue, pick(FOLLOW_NOTE), prevDue + ri(90) * MIN));
      const rr2 = rand();
      const due =
        age <= 2 ? slot(TODAY + (1 + ri(4)) * DAY, [10, 11, 12, 15, 16]) :
        rr2 < 0.08 ? slot(TODAY - (1 + ri(3)) * DAY, [10, 11, 12, 14, 16]) :
        rr2 < 0.2 ? TODAY + (17 * 60 + ri(110)) * MIN :
        slot(TODAY + (1 + ri(7)) * DAY, [10, 11, 12, 14, 15, 16, 17]);
      const kind: NextActionKind = lead.visitAt ? "after_visit" : "follow_up";
      lead.followUps.push(followUp(lead, due, lead.visitAt ? "Ask for feedback after the visit" : pick(FOLLOW_NOTE)));
      lead.next = { kind, due };
    } else if (s === "not_reached") {
      noAnswer = 1 + ri(2);
      const due = age <= 1 ? TODAY + (17 * 60 + 30 + ri(60)) * MIN : rand() < 0.25 ? slot(TODAY - DAY, [12, 15]) : slot(TODAY + DAY, [10, 11, 12]);
      lead.followUps.push(followUp(lead, due, "Try again: call, then WhatsApp"));
      lead.next = { kind: "try_again", due };
    } else if (s === "visit_scheduled") {
      const confirm = dayStart(lead.visitAt!) - DAY + 17 * HOUR;
      lead.followUps.push(followUp(lead, confirm, "Confirm the visit by phone", confirm < NOW ? confirm + 25 * MIN : undefined));
      lead.next = { kind: "site_visit", due: lead.visitAt! };
    } else if (s === "completed") {
      const fu = lead.visitAt! + DAY;
      if (fu < NOW) lead.followUps.push(followUp(lead, fu, "Ask for feedback after the visit", fu + 40 * MIN));
    } else if (s === "lost" && lead.lostReason === "Not reachable after 3 attempts") noAnswer = 2;
  }
  return build(lead, { attemptsNoAnswer: noAnswer });
}

const LEADS_HISTORY: Lead[] = [];
for (let d = -59; d <= -1; d++) {
  const day = TODAY + d * DAY;
  const wd = weekday(day);
  const n = wd === 0 ? 3 + ri(3) : wd === 6 ? 6 + ri(3) : 8 + ri(4);
  const batch = Array.from({ length: n }, () => historical(day)).sort((a, b) => a.receivedAt - b.receivedAt);
  LEADS_HISTORY.push(...batch);
}

/* ---------- today (Friday 4 December): written by hand so the overview tells a clear story ---------- */
interface TodaySpec {
  time: string;
  name: string;
  project: ProjectId;
  source: SourceId;
  assignee?: EmployeeId;
  status: LeadStatus;
  response?: number;
  interest: string;
  budget?: string;
  note?: string;
  visit?: [number, string];
  followUp?: [number, string, string];
  noAnswer?: number;
}
const TODAY_SPECS: TodaySpec[] = [
  { time: "09:12", name: "Arsen Melkonyan", project: "central", source: "meta", assignee: "ani", status: "visit_scheduled", response: 5, interest: "2-bedroom · 75–85 m²", budget: "AMD 38–45M", note: "Wants to bring his wife; prefers Saturday midday.", visit: [1, "12:00"] },
  { time: "09:40", name: "Gayane Torosyan", project: "green", source: "website", assignee: "mariam", status: "follow_up", response: 18, interest: "Townhouse · 140 m²", budget: "AMD 35–45M", note: "Will decide after talking to her husband this evening.", followUp: [1, "11:00", "Call back after the family discussion."] },
  { time: "10:05", name: "Karen Asatryan", project: "central", source: "phone", assignee: "narek", status: "contacted", response: 0, interest: "3-bedroom · 95–110 m²", budget: "AMD 45–60M", followUp: [0, "18:00", "Send floor plans and the price list"] },
  { time: "10:31", name: "Nare Ghazaryan", project: "central", source: "meta", assignee: "davit", status: "not_reached", response: 27, interest: "1-bedroom · 45–55 m²", followUp: [0, "15:30", "Try again: call, then WhatsApp"], noAnswer: 1 },
  { time: "11:14", name: "Hovhannes Simonyan", project: "green", source: "instagram", assignee: "mariam", status: "contacted", response: 16, interest: "3-bedroom · 92 m²", followUp: [1, "12:00", "Send the installment plan"] },
  { time: "12:02", name: "Sona Danielyan", project: "green", source: "meta", assignee: "mariam", status: "visit_scheduled", response: 7, interest: "Townhouse · 165 m²", budget: "AMD 45–55M", visit: [3, "11:00"] },
  { time: "13:20", name: "Levon Abrahamyan", project: "central", source: "website", assignee: "ani", status: "contacted", response: 4, interest: "Studio · 35–40 m²", budget: "AMD 25–30M", followUp: [0, "18:30", "Send floor plans and the price list"] },
  { time: "14:47", name: "Tatevik Mirzoyan", project: "central", source: "meta", assignee: "davit", status: "contacted", response: 48, interest: "2-bedroom · 65–75 m²", note: "Said she had already called another developer.", followUp: [1, "10:30", "Offer a Saturday visit to the show apartment."] },
  { time: "15:26", name: "Gor Hambardzumyan", project: "central", source: "meta", assignee: "narek", status: "follow_up", response: 13, interest: "2-bedroom · 75–85 m²", budget: "AMD 38–45M", followUp: [3, "10:30", "Check if the bank pre-approved the mortgage."] },
  { time: "16:01", name: "Anahit Vardanyan", project: "central", source: "meta", assignee: "davit", status: "assigned", interest: "3-bedroom · 95–110 m²" },
  { time: "16:18", name: "Ruben Zakaryan", project: "green", source: "website", assignee: "mariam", status: "assigned", interest: "Townhouse · 140 m²" },
  { time: "16:33", name: "Mane Stepanyan", project: "central", source: "meta", assignee: "ani", status: "assigned", interest: "2-bedroom · 65–75 m²" },
  { time: "16:39", name: "Edgar Yeghiazaryan", project: "central", source: "website", status: "new", interest: "4-bedroom penthouse" },
];

function fromSpec(s: TodaySpec): Lead {
  const received = at(0, s.time);
  const capture = captureOf(s.source);
  const firstResponseAt = s.response !== undefined ? addBusinessMinutes(received, s.response) : undefined;
  const lead: Lead = {
    id: `L-${seq++}`,
    name: s.name,
    phone: phone(),
    email: s.source === "website" ? emailFor(s.name) : undefined,
    project: s.project,
    source: s.source,
    capture,
    assignee: s.assignee,
    receivedAt: received,
    firstResponseAt,
    responseMin: s.response,
    status: s.status,
    interest: s.interest,
    budget: s.budget,
    notes: s.note && s.assignee ? [{ at: (firstResponseAt ?? received) + 4 * MIN, by: s.assignee, text: s.note }] : [],
    attempts: [],
    followUps: [],
    activity: [],
  };
  const waited = businessMinutes(received, firstResponseAt ?? NOW);
  if (capture === "system" && waited > 30) lead.escalatedAt = addBusinessMinutes(received, 30);
  if (!firstResponseAt) lead.next = { kind: "first_contact", due: addBusinessMinutes(received, 15) };
  if (s.visit && firstResponseAt) {
    lead.visitBookedAt = firstResponseAt + 6 * MIN;
    lead.visitAt = at(s.visit[0], s.visit[1]);
    lead.next = { kind: "site_visit", due: lead.visitAt };
    const confirm = dayStart(lead.visitAt) - DAY + 18 * HOUR;
    lead.followUps.push(followUp(lead, confirm, "Confirm the visit by phone", confirm < NOW ? confirm + 10 * MIN : undefined));
  }
  if (s.followUp) {
    const due = at(s.followUp[0], s.followUp[1]);
    lead.followUps.push(followUp(lead, due, s.followUp[2]));
    lead.next = { kind: s.status === "not_reached" ? "try_again" : s.status === "contacted" ? (s.followUp[2].startsWith("Send") ? "send_info" : "follow_up") : "follow_up", due };
  }
  return build(lead, { attemptsNoAnswer: s.noAnswer });
}
const LEADS_TODAY = TODAY_SPECS.map(fromSpec);

/** All demo leads, newest first. */
export const LEADS: Lead[] = [...LEADS_HISTORY, ...LEADS_TODAY].sort((a, b) => b.receivedAt - a.receivedAt);
export const leadById = (id: string) => LEADS.find((l) => l.id === id);

/* ---------- advertising: campaigns and manually entered weekly spend ---------- */
export const CAMPAIGNS: Campaign[] = [
  { id: "meta_central", name: "Meta Lead Ads · Central Residence", source: "meta", project: "central" },
  { id: "meta_green", name: "Meta Lead Ads · Green Hills", source: "meta", project: "green" },
  { id: "google_web", name: "Google Search → website form", source: "website", project: null },
  { id: "ig_promo", name: "Instagram promotion → DMs", source: "instagram", project: null },
];
export const campaignFor = (l: Lead) => CAMPAIGNS.find((c) => c.source === l.source && (c.project === null || c.project === l.project));

const BASE: Record<string, number> = { meta_central: 125_000, meta_green: 90_000, google_web: 70_000, ig_promo: 38_000 };
const THIS_MONDAY = at(-4, "00:00"); // Monday 30 November 2026
export const SPEND: SpendEntry[] = [];
for (let k = 9; k >= 0; k--) {
  const weekStart = THIS_MONDAY - k * 7 * DAY;
  for (const c of CAMPAIGNS) {
    const current = k === 0;
    const days = current ? 4 : 7;
    const amount = Math.round((BASE[c.id] * (0.88 + rand() * 0.24) * days) / 7 / 1000) * 1000;
    SPEND.push({
      id: `S-${c.id}-${k}`,
      campaign: c.id,
      weekStart,
      days,
      amount,
      enteredBy: "lilit",
      enteredAt: current ? at(0, "10:15") : weekStart + 7 * DAY + 10 * HOUR + ri(50) * MIN,
    });
  }
}
export { THIS_MONDAY };
