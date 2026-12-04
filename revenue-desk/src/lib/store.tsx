"use client";
/*
 * In-memory prototype state. Nothing is persisted or sent anywhere: a reload restores the demo data.
 * Holds the project filter, the preview state (data / empty / loading / error), the open lead drawer,
 * and the few edits the prototype allows (status, notes, follow-ups done, spend entries).
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { LEADS, OWNER, SPEND } from "./demo/data";
import { t } from "./i18n";
import { NOW, businessMinutes } from "./time";
import type { Lead, LeadStatus, Note, SpendEntry } from "./types";
import type { ProjectScope } from "./metrics";

export type PreviewState = "data" | "empty" | "loading" | "error";

interface Edit {
  status?: LeadStatus;
  firstResponseAt?: number;
  notes: Note[];
  done: Record<string, number>;
  log: Lead["activity"];
}

interface Desk {
  leads: Lead[];
  spend: SpendEntry[];
  project: ProjectScope;
  setProject: (p: ProjectScope) => void;
  preview: PreviewState;
  setPreview: (p: PreviewState) => void;
  openLeadId: string | null;
  openLead: (id: string) => void;
  closeLead: () => void;
  setStatus: (id: string, s: LeadStatus) => void;
  addNote: (id: string, text: string) => void;
  completeFollowUp: (leadId: string, followUpId: string) => void;
  addSpend: (e: Omit<SpendEntry, "id" | "enteredAt" | "enteredBy">) => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
}

const Ctx = createContext<Desk | null>(null);
const CONTACT_STATES: LeadStatus[] = ["contacted", "not_reached", "follow_up", "visit_scheduled", "completed"];

export function DeskProvider({ children }: { children: ReactNode }) {
  const [project, setProject] = useState<ProjectScope>("all");
  const [preview, setPreview] = useState<PreviewState>("data");
  const [openLeadId, setOpen] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [extraSpend, setExtraSpend] = useState<SpendEntry[]>([]);
  const [toastMsg, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const toast = useCallback((m: string) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const edit = useCallback((id: string, f: (e: Edit) => Edit) => {
    setEdits((all) => ({ ...all, [id]: f(all[id] ?? { notes: [], done: {}, log: [] }) }));
  }, []);

  const leads = useMemo(() => {
    if (!Object.keys(edits).length) return LEADS;
    return LEADS.map((l) => {
      const e = edits[l.id];
      if (!e) return l;
      const firstResponseAt = l.firstResponseAt ?? e.firstResponseAt;
      return {
        ...l,
        status: e.status ?? l.status,
        firstResponseAt,
        responseMin: l.responseMin ?? (firstResponseAt !== undefined ? businessMinutes(l.receivedAt, firstResponseAt) : undefined),
        assignee: l.assignee ?? (e.status && e.status !== "new" ? "lilit" : undefined),
        next: e.status && ["completed", "lost"].includes(e.status) ? undefined : l.next,
        notes: [...e.notes, ...l.notes],
        followUps: l.followUps.map((f) => (e.done[f.id] ? { ...f, doneAt: e.done[f.id] } : f)),
        activity: [...e.log, ...l.activity],
      };
    });
  }, [edits]);

  const value = useMemo<Desk>(
    () => ({
      // "Empty" preview: the same pages with no records, to review empty states.
      leads: preview === "empty" ? [] : leads,
      spend: preview === "empty" ? [] : [...SPEND, ...extraSpend],
      project,
      setProject,
      preview,
      setPreview,
      openLeadId,
      openLead: setOpen,
      closeLead: () => setOpen(null),
      setStatus: (id, s) => {
        const base = LEADS.find((l) => l.id === id);
        edit(id, (e) => ({
          ...e,
          status: s,
          firstResponseAt: base && base.firstResponseAt === undefined && CONTACT_STATES.includes(s) ? e.firstResponseAt ?? NOW : e.firstResponseAt,
          log: [{ at: NOW, kind: "status", recorded: "system", by: OWNER.id, text: t.lead.statusChanged(t.status[s]) }, ...e.log],
        }));
        toast(`${t.lead.statusChanged(t.status[s])} · ${t.common.notSaved}`);
      },
      addNote: (id, text) => {
        edit(id, (e) => ({
          ...e,
          notes: [{ at: NOW, by: OWNER.id, text }, ...e.notes],
          log: [{ at: NOW, kind: "note", recorded: "manual", by: OWNER.id, text: `Note: ${text}` }, ...e.log],
        }));
        toast(`${t.lead.noteAdded} · ${t.common.notSaved}`);
      },
      completeFollowUp: (leadId, fid) => {
        edit(leadId, (e) => ({
          ...e,
          done: { ...e.done, [fid]: NOW },
          log: [{ at: NOW, kind: "follow_up_done", recorded: "system", by: OWNER.id, text: t.followUps.markedDone }, ...e.log],
        }));
        toast(`${t.followUps.markedDone} · ${t.common.notSaved}`);
      },
      addSpend: (e) => {
        setExtraSpend((xs) => [...xs, { ...e, id: `S-new-${xs.length}`, enteredAt: NOW, enteredBy: OWNER.id }]);
        toast(`${t.ads.entryAdded} · ${t.common.notSaved}`);
      },
      toast,
      toastMsg,
    }),
    [leads, extraSpend, project, preview, openLeadId, edit, toast, toastMsg],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDesk() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDesk must be used inside DeskProvider");
  return v;
}
