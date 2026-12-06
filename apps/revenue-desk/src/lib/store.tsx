"use client";
/*
 * App state: one versioned DB object persisted to localStorage. All writes go through the actions below, which keep
 * related records in sync (lead stage ↔ property status, viewings ↔ lead stage, deletes cascade, activity log).
 * Nothing renders until the browser has loaded the data, so server and client HTML never disagree (no hydration errors).
 */
import { applyStoredPresentation } from "./presentation";
import { clock } from "./time";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEMO_AGENT_PHOTOS, createDemoDB, demoImages, hasDemoPhotos, STORAGE_VERSION } from "./demo/seed";
import { loadPack } from "./demo/pack";
import { I18nProvider, readLang } from "./i18n";
import { byId, isOpenStage, nextId } from "./logic";
import type { Activity, Agent, Company, DB, Deal, Lang, Lead, ListingStatus, Property, Settings, SpendEntry, Stage, Task, Text, Viewing, ViewingResult } from "./types";

const KEY = "riseup-revenue-desk:data";
export type Preview = "data" | "empty" | "loading" | "error";
export type ToastTone = "ok" | "bad" | "info";

function valid(x: unknown, version = STORAGE_VERSION): x is DB {
  if (!x || typeof x !== "object") return false;
  const d = x as Partial<DB>;
  return d.version === version && [d.leads, d.properties, d.viewings, d.tasks, d.agents, d.campaigns, d.spend].every(Array.isArray) && !!d.settings && !!d.company;
}
/** `pack` is the agency demo pack of this deployment: data saved from another pack (or none) is replaced. */
function load(pack: string | undefined): { db: DB; restored: "ok" | "fresh" | "invalid" } {
  try {
    if (applyStoredPresentation() === "stale") return { db: createDemoDB(clock()), restored: "fresh" };
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { db: createDemoDB(clock()), restored: "fresh" };
    const parsed = JSON.parse(raw);
    if (valid(parsed) && parsed.pack !== pack) return { db: createDemoDB(clock()), restored: "fresh" };
    if (valid(parsed)) return { db: parsed, restored: "ok" };
    if (valid(parsed, 1) && !pack) return { db: migrateV1(parsed), restored: "ok" };
    return { db: createDemoDB(clock()), restored: "invalid" };
  } catch {
    return { db: createDemoDB(clock()), restored: "invalid" };
  }
}
/** v1 → v2: give seeded properties and team members their bundled demo photos, unless the user already added photos. */
function migrateV1(d: DB): DB {
  return {
    ...d,
    version: STORAGE_VERSION,
    properties: d.properties.map((p) => (hasDemoPhotos(p.id) && !p.images.some((im) => im.src) ? { ...p, images: demoImages(p.id, p.type) } : p)),
    agents: d.agents.map((a) => (a.photo || !DEMO_AGENT_PHOTOS.has(a.id) ? a : { ...a, photo: `/images/team/${a.id}.jpg` })),
  };
}
const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const log = (a: Omit<Activity, "id" | "at"> & { at?: number }): Activity => ({ id: uid("A"), at: a.at ?? clock(), ...a });

export type LeadInput = Omit<Lead, "id" | "activity" | "notes" | "updatedAt" | "matches" | "deal" | "receivedAt"> & { receivedAt?: number; contactedNow?: boolean };
export type PropertyInput = Omit<Property, "id" | "createdAt" | "updatedAt">;
export type ViewingInput = Omit<Viewing, "id" | "createdAt">;
export type TaskInput = Omit<Task, "id" | "createdAt">;
export interface StageExtra { propertyId?: string; value?: number; currency?: Deal["currency"]; actualCommission?: number; closedAt?: number; lostReason?: Deal["lostReason"] }

function useDeskState() {
  const [raw, setRaw] = useState<DB | null>(null);
  const [preview, setPreview] = useState<Preview>("data");
  const [toastState, setToast] = useState<{ id: number; msg: string; tone: ToastTone } | null>(null);
  const [now, setNow] = useState(() => clock());
  const storageWarned = useRef(false);
  const restoredRef = useRef<"ok" | "fresh" | "invalid">("ok");
  const rawRef = useRef<DB | null>(null);
  rawRef.current = raw;

  useEffect(() => {
    let alive = true;
    loadPack().then((pack) => {
      if (!alive) return;
      const r = load(pack?.id);
      restoredRef.current = r.restored;
      setRaw(r.db);
      setNow(clock()); // load() may have applied the presentation clock
    });
    const i = window.setInterval(() => setNow(clock()), 30_000);
    return () => { alive = false; window.clearInterval(i); };
  }, []);
  useEffect(() => {
    if (!raw) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(raw));
      storageWarned.current = false;
    } catch {
      if (!storageWarned.current) setToast({ id: clock(), msg: "storage", tone: "bad" });
      storageWarned.current = true;
    }
  }, [raw]);
  useEffect(() => {
    if (!toastState) return;
    const tm = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(tm);
  }, [toastState]);

  const toast = useCallback((msg: string, tone: ToastTone = "ok") => setToast({ id: clock(), msg, tone }), []);
  const mutate = useCallback((fn: (d: DB) => DB) => {
    setRaw((d) => { const n = d ? fn(d) : d; rawRef.current = n; return n; });
    setNow(clock());
  }, []);
  /** Ids are computed before the update so callers get them back synchronously. */
  const newId = (prefix: string, key: "leads" | "properties" | "viewings" | "tasks", start: number) => nextId(prefix, rawRef.current?.[key] ?? [], start);
  const me = raw?.meId ?? "aram";

  /* helpers that return a new DB */
  const patchLead = (d: DB, id: string, fn: (l: Lead) => Lead): DB => ({ ...d, leads: d.leads.map((l) => (l.id === id ? { ...fn(l), updatedAt: clock() } : l)) });
  const setPropStatus = (d: DB, pid: string | undefined, status: ListingStatus, only?: ListingStatus[]): DB =>
    !pid ? d : { ...d, properties: d.properties.map((p) => (p.id === pid && (!only || only.includes(p.status)) ? { ...p, status, updatedAt: clock() } : p)) };

  const actions = useMemo(() => ({
    /* ----- leads ----- */
    createLead(input: LeadInput): string {
      const id = newId("L", "leads", 1000);
      mutate((d) => {
        const t = clock();
        const receivedAt = input.receivedAt ?? t;
        const { contactedNow, ...rest } = input;
        const activity: Activity[] = [log({ at: receivedAt, kind: "created", recorded: "manual", by: me })];
        if (rest.agentId) activity.unshift(log({ kind: "assigned", recorded: "system", by: me, agentId: rest.agentId }));
        const lead: Lead = { ...rest, id, receivedAt, matches: [], notes: [], activity, deal: { currency: rest.req.currency }, updatedAt: t };
        if (contactedNow) {
          lead.firstResponseAt = t;
          lead.responseRecorded = "manual";
          if (lead.stage === "new") lead.stage = "contacted";
          activity.unshift(log({ kind: "contacted", recorded: "manual", by: rest.agentId ?? me }));
        }
        return { ...d, leads: [lead, ...d.leads] };
      });
      return id;
    },
    updateLead(id: string, patch: Partial<Lead>, silent = false) {
      mutate((d) => patchLead(d, id, (l) => ({ ...l, ...patch, activity: silent ? l.activity : [log({ kind: "edited", recorded: "manual", by: me }), ...l.activity] })));
    },
    assign(id: string, agentId: string | undefined) {
      mutate((d) => patchLead(d, id, (l) => ({ ...l, agentId, activity: [log({ kind: "assigned", recorded: "system", by: me, agentId }), ...l.activity] })));
    },
    markContacted(id: string) {
      mutate((d) => patchLead(d, id, (l) => (l.firstResponseAt ? l : { ...l, firstResponseAt: clock(), responseRecorded: "system", stage: l.stage === "new" ? "contacted" : l.stage, activity: [log({ kind: "contacted", recorded: "system", by: l.agentId ?? me }), ...l.activity] })));
    },
    setStage(id: string, stage: Stage, x: StageExtra = {}) {
      mutate((d) => {
        const lead = byId(d.leads, id);
        if (!lead || lead.stage === stage) return d;
        const t = clock();
        const deal: Deal = { ...lead.deal };
        if (x.propertyId) deal.propertyId = x.propertyId;
        if (x.value !== undefined) deal.value = x.value;
        if (x.currency) deal.currency = x.currency;
        let next = d;
        if (stage === "reserved") next = setPropStatus(next, deal.propertyId, "reserved", ["available"]);
        if (stage === "won") {
          const p = byId(next.properties, deal.propertyId);
          deal.closedAt = x.closedAt ?? t;
          deal.actualCommission = x.actualCommission;
          deal.lostReason = undefined;
          if (p) next = setPropStatus(next, p.id, p.deal === "rent" ? "rented" : "sold");
        }
        if (stage === "lost") {
          deal.closedAt = t;
          deal.lostReason = x.lostReason ?? "other";
          next = setPropStatus(next, deal.propertyId, "available", ["reserved"]);
        }
        if (isOpenStage(stage)) {
          deal.closedAt = undefined;
          deal.lostReason = undefined;
          deal.actualCommission = undefined;
          if (lead.stage === "reserved" && stage !== "reserved") next = setPropStatus(next, deal.propertyId, "available", ["reserved"]);
        }
        const acts: Activity[] = [log({ kind: "stage", recorded: "system", by: me, stage })];
        const contact = !lead.firstResponseAt && stage !== "new" && stage !== "lost";
        if (contact) acts.push(log({ kind: "contacted", recorded: "system", by: lead.agentId ?? me }));
        return patchLead(next, id, (l) => ({
          ...l, stage, deal,
          matches: deal.propertyId && !l.matches.includes(deal.propertyId) ? [...l.matches, deal.propertyId] : l.matches,
          firstResponseAt: contact ? t : l.firstResponseAt,
          responseRecorded: contact ? "system" : l.responseRecorded,
          activity: [...acts, ...l.activity],
        }));
      });
    },
    saveDeal(id: string, deal: Deal) {
      mutate((d) => patchLead(d, id, (l) => ({ ...l, deal, matches: deal.propertyId && !l.matches.includes(deal.propertyId) ? [...l.matches, deal.propertyId] : l.matches, activity: [log({ kind: "deal", recorded: "manual", by: me }), ...l.activity] })));
    },
    addNote(id: string, text: string) {
      mutate((d) => patchLead(d, id, (l) => ({ ...l, notes: [{ id: uid("N"), at: clock(), by: me, text }, ...l.notes], activity: [log({ kind: "note", recorded: "manual", by: me, text }), ...l.activity] })));
    },
    attach(id: string, pid: string) {
      mutate((d) => patchLead(d, id, (l) => (l.matches.includes(pid) ? l : {
        ...l, matches: [...l.matches, pid],
        stage: ["new", "contacted", "qualified"].includes(l.stage) ? "matched" : l.stage,
        activity: [log({ kind: "attached", recorded: "system", by: me, propertyId: pid }), ...(["new", "contacted", "qualified"].includes(l.stage) ? [log({ kind: "stage", recorded: "system", by: me, stage: "matched" as Stage })] : []), ...l.activity],
      })));
    },
    detach(id: string, pid: string) {
      mutate((d) => patchLead(d, id, (l) => ({ ...l, matches: l.matches.filter((x) => x !== pid) })));
    },
    archiveLead(id: string, archived: boolean) {
      mutate((d) => patchLead(d, id, (l) => ({ ...l, archived })));
    },
    deleteLead(id: string) {
      mutate((d) => {
        const lead = byId(d.leads, id);
        let next: DB = { ...d, leads: d.leads.filter((l) => l.id !== id), viewings: d.viewings.filter((v) => v.leadId !== id), tasks: d.tasks.filter((t) => t.leadId !== id) };
        if (lead && lead.stage === "reserved") next = setPropStatus(next, lead.deal.propertyId, "available", ["reserved"]);
        next = { ...next, properties: next.properties.map((p) => (p.owner.leadId === id ? { ...p, owner: { ...p.owner, leadId: undefined } } : p)) };
        return next;
      });
    },

    /* ----- properties ----- */
    createProperty(input: PropertyInput): string {
      const id = newId("P", "properties", 100);
      mutate((d) => {
        const t = clock();
        return { ...d, properties: [{ ...input, id, createdAt: t, updatedAt: t }, ...d.properties] };
      });
      return id;
    },
    updateProperty(id: string, patch: Partial<Property>) {
      mutate((d) => ({ ...d, properties: d.properties.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: clock() } : p)) }));
    },
    /** Returns false when the property is part of an active deal (negotiation or reservation). */
    canDeleteProperty(db: DB, id: string) {
      return !db.leads.some((l) => !l.archived && l.deal.propertyId === id && ["negotiation", "reserved"].includes(l.stage));
    },
    deleteProperty(id: string) {
      mutate((d) => ({
        ...d,
        properties: d.properties.filter((p) => p.id !== id),
        viewings: d.viewings.filter((v) => v.propertyId !== id),
        tasks: d.tasks.map((t) => (t.propertyId === id ? { ...t, propertyId: undefined } : t)),
        leads: d.leads.map((l) => (l.matches.includes(id) || l.deal.propertyId === id ? { ...l, matches: l.matches.filter((x) => x !== id), deal: l.deal.propertyId === id ? { ...l.deal, propertyId: undefined } : l.deal } : l)),
      }));
    },

    /* ----- viewings ----- */
    createViewing(v: ViewingInput): string {
      const id = newId("V", "viewings", 200);
      mutate((d) => {
        let next: DB = { ...d, viewings: [...d.viewings, { ...v, id, createdAt: clock() }] };
        next = patchLead(next, v.leadId, (l) => {
          const advance = ["new", "contacted", "qualified", "matched"].includes(l.stage);
          return {
            ...l,
            stage: advance ? "viewing" : l.stage,
            matches: l.matches.includes(v.propertyId) ? l.matches : [...l.matches, v.propertyId],
            firstResponseAt: l.firstResponseAt ?? clock(),
            responseRecorded: l.responseRecorded ?? "system",
            activity: [log({ kind: "viewing", recorded: "system", by: me, viewingId: id, propertyId: v.propertyId }), ...(advance ? [log({ kind: "stage", recorded: "system", by: me, stage: "viewing" as Stage })] : []), ...l.activity],
          };
        });
        return next;
      });
      return id;
    },
    updateViewing(id: string, patch: Partial<Viewing>) {
      mutate((d) => ({ ...d, viewings: d.viewings.map((v) => (v.id === id ? { ...v, ...patch } : v)) }));
    },
    completeViewing(id: string, r: { status: "completed" | "no_show"; result?: ViewingResult; resultNote?: string; nextAction?: string; followUp?: { title: string; due: number } }) {
      mutate((d) => {
        const v = byId(d.viewings, id);
        if (!v) return d;
        let next: DB = { ...d, viewings: d.viewings.map((x) => (x.id === id ? { ...x, status: r.status, result: r.result, resultNote: r.resultNote, nextAction: r.nextAction } : x)) };
        if (r.status === "completed") {
          next = patchLead(next, v.leadId, (l) => ({
            ...l,
            stage: r.result === "offer" && ["viewing", "matched", "qualified", "contacted"].includes(l.stage) ? "negotiation" : l.stage,
            deal: r.result === "offer" && !l.deal.propertyId ? { ...l.deal, propertyId: v.propertyId } : l.deal,
            activity: [log({ kind: "viewing_done", recorded: "system", by: me, viewingId: id, propertyId: v.propertyId }), ...(r.result === "offer" && ["viewing", "matched", "qualified", "contacted"].includes(l.stage) ? [log({ kind: "stage", recorded: "system", by: me, stage: "negotiation" as Stage })] : []), ...l.activity],
          }));
        }
        if (r.followUp) {
          const tid = nextId("T", next.tasks, 300);
          next = { ...next, tasks: [...next.tasks, { id: tid, title: r.followUp.title, due: r.followUp.due, agentId: v.agentId, leadId: v.leadId, propertyId: v.propertyId, viewingId: id, createdAt: clock() }] };
          next = patchLead(next, v.leadId, (l) => ({ ...l, activity: [log({ kind: "task", recorded: "system", by: me, taskId: tid, text: r.followUp!.title }), ...l.activity] }));
        }
        return next;
      });
    },
    deleteViewing(id: string) {
      mutate((d) => ({ ...d, viewings: d.viewings.filter((v) => v.id !== id), tasks: d.tasks.map((t) => (t.viewingId === id ? { ...t, viewingId: undefined } : t)) }));
    },

    /* ----- follow-ups ----- */
    createTask(input: TaskInput): string {
      const id = newId("T", "tasks", 300);
      mutate((d) => {
        let next: DB = { ...d, tasks: [...d.tasks, { ...input, id, createdAt: clock() }] };
        if (input.leadId) next = patchLead(next, input.leadId, (l) => ({ ...l, activity: [log({ kind: "task", recorded: "system", by: me, taskId: id, text: input.title }), ...l.activity] }));
        return next;
      });
      return id;
    },
    updateTask(id: string, patch: Partial<Task>) {
      mutate((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
    },
    toggleTask(id: string) {
      mutate((d) => {
        const task = byId(d.tasks, id);
        if (!task) return d;
        const done = !task.doneAt;
        let next: DB = { ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, doneAt: done ? clock() : undefined } : t)) };
        if (done && task.leadId) next = patchLead(next, task.leadId, (l) => ({ ...l, activity: [log({ kind: "task_done", recorded: "system", by: me, taskId: id, text: task.title }), ...l.activity] }));
        return next;
      });
    },
    deleteTask(id: string) {
      mutate((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }));
    },

    /* ----- marketing, company, team, settings ----- */
    addSpend(e: Omit<SpendEntry, "id" | "enteredAt" | "enteredBy">) {
      mutate((d) => ({ ...d, spend: [...d.spend, { ...e, id: uid("S"), enteredAt: clock(), enteredBy: me }] }));
    },
    updateCompany(c: Company) { mutate((d) => ({ ...d, company: c })); },
    updateSettings(s: Partial<Settings>) { mutate((d) => ({ ...d, settings: { ...d.settings, ...s } })); },
    saveAgent(a: Omit<Agent, "id"> & { id?: string }) {
      mutate((d) => {
        if (a.id) return { ...d, agents: d.agents.map((x) => (x.id === a.id ? { ...x, ...a, id: x.id } : x)) };
        const id = uid("u");
        return { ...d, agents: [...d.agents, { ...a, id, color: d.agents.length % 8 }] };
      });
    },
    resetDemo() { setRaw(createDemoDB(clock())); setPreview("data"); setNow(clock()); },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [me, mutate]);

  /** In the "empty" preview the pages see no records; nothing is changed in storage. */
  const db = useMemo<DB | null>(() => {
    if (!raw || preview !== "empty") return raw;
    return { ...raw, leads: [], properties: [], viewings: [], tasks: [], spend: [] };
  }, [raw, preview]);

  return { ready: !!raw, db: db as DB, raw: raw as DB, now, preview, setPreview, toast, toastState, restored: restoredRef.current, ...actions };
}

export type Desk = ReturnType<typeof useDeskState>;
const DeskCtx = createContext<Desk | null>(null);

export function DeskProvider({ children, boot }: { children: ReactNode; boot: ReactNode }) {
  const desk = useDeskState();
  const [lang, setLang] = useState<Lang | null>(null);
  useEffect(() => { setLang(readLang()); }, []);
  if (!desk.ready || !lang) return <>{boot}</>;
  return (
    <DeskCtx.Provider value={desk}>
      <I18nProvider initial={lang}>{children}</I18nProvider>
    </DeskCtx.Provider>
  );
}
export function useDesk() {
  const c = useContext(DeskCtx);
  if (!c) throw new Error("useDesk outside DeskProvider");
  return c;
}
export type { Text };
