"use client";
/* Lead detail: shared by the drawer (from any list) and the full page /leads/[id]. */
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { MANAGER, emp, project } from "@/lib/demo/data";
import { fmtMin, fmtRel, fmtWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { deadlines, followUpState, isUnhandled, sla, type FollowUpState } from "@/lib/metrics";
import { useDesk } from "@/lib/store";
import { NOW } from "@/lib/time";
import { STATUSES, type ActivityEvent, type Lead, type LeadStatus } from "@/lib/types";
import { Icon, type IconName } from "./icons";
import { Badge, Button, ButtonLink, CaptureMark, Card, Drawer, Dropdown, MenuItem, Person, STATUS_DOT, SlaBadge, SourceLabel, StatusBadge, Tabs, Textarea, cn, type Tone } from "./ui";

export function LeadDrawer() {
  const { openLeadId, closeLead, leads } = useDesk();
  const lead = openLeadId ? leads.find((l) => l.id === openLeadId) : undefined;
  return (
    <Drawer
      open={!!lead}
      onClose={closeLead}
      title={lead?.name ?? ""}
      sub={lead && <span className="tnum">{lead.id} · {project(lead.project).name}</span>}
      headerRight={lead && <ButtonLink href={`/leads/${lead.id}`} size="sm" variant="ghost" iconRight="external"><span className="hidden sm:inline">{t.common.openFullPage}</span><span className="sr-only sm:hidden">{t.common.openFullPage}</span></ButtonLink>}
    >
      {lead && <LeadDetail lead={lead} variant="drawer" />}
    </Drawer>
  );
}

export function StatusMenu({ lead }: { lead: Lead }) {
  const { setStatus } = useDesk();
  return (
    <Dropdown
      label={t.lead.changeStatus}
      width={220}
      trigger={({ open, toggle, id }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-label={`${t.lead.changeStatus}: ${t.status[lead.status]}`} className="inline-flex items-center gap-1 rounded-sm hover:opacity-80">
          <StatusBadge status={lead.status} />
          <Icon name="chevronDown" size={14} className="text-muted" />
        </button>
      )}
    >
      {(close) =>
        STATUSES.map((s: LeadStatus) => (
          <MenuItem key={s} active={lead.status === s} onClick={() => { if (s !== lead.status) setStatus(lead.id, s); close(); }}>
            <span className="inline-flex items-center gap-2">
              <span className={cn("size-1.5 rounded-full", STATUS_DOT[s])} />
              {t.status[s]}
            </span>
          </MenuItem>
        ))
      }
    </Dropdown>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-1.5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-base text-ink">{children}</dd>
    </div>
  );
}

function NextAction({ lead }: { lead: Lead }) {
  if (!lead.next) return <span className="text-muted">{t.common.none}</span>;
  const overdue = lead.next.due < NOW && lead.next.kind !== "site_visit";
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="font-medium">{t.nextAction[lead.next.kind]}</span>
      <span className={cn("tnum text-sm", overdue ? "font-medium text-bad" : "text-muted")}>{fmtWhen(lead.next.due)}</span>
    </span>
  );
}

export function LeadFacts({ lead }: { lead: Lead }) {
  return (
    <dl className="divide-y divide-line/70">
      <Row label={t.lead.status}><StatusMenu lead={lead} /></Row>
      <Row label={t.lead.nextAction}><NextAction lead={lead} /></Row>
      <Row label={t.lead.phone}><span className="tnum">{lead.phone}</span></Row>
      {lead.email && <Row label={t.lead.email}><span className="break-all">{lead.email}</span></Row>}
      <Row label={t.lead.project}>{project(lead.project).name}</Row>
      <Row label={t.lead.source}><SourceLabel source={lead.source} capture={lead.capture} /></Row>
      <Row label={t.lead.assignee}><Person id={lead.assignee} /></Row>
      <Row label={t.lead.received}><span className="tnum">{fmtWhen(lead.receivedAt)}</span> <span className="text-sm text-muted">· {fmtRel(lead.receivedAt)}</span></Row>
      <Row label={t.lead.interest}>{lead.interest}</Row>
      {lead.budget && <Row label={t.lead.budget}>{lead.budget}</Row>}
      {lead.lostReason && <Row label={t.lead.lostReason}>{lead.lostReason}</Row>}
    </dl>
  );
}

/** Live banner for an inquiry that is still waiting for first contact. */
function WaitingBanner({ lead }: { lead: Lead }) {
  const { setStatus } = useDesk();
  if (!isUnhandled(lead)) return null;
  const s = sla(lead);
  const d = deadlines(lead);
  const bad = s.state === "overdue" || s.state === "past_target";
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3", bad ? "border-bad/30 bg-bad-soft" : "border-warn/30 bg-warn-soft")}>
      <div className="min-w-0">
        <div className={cn("flex items-center gap-1.5 text-base font-semibold", bad ? "text-bad" : "text-warn")}>
          <Icon name="clock" size={16} />
          {t.sla.waiting} {fmtMin(s.minutes)}
        </div>
        <div className="mt-0.5 text-sm text-ink-2">
          {s.state === "overdue"
            ? `${t.lead.escalatedTo} ${MANAGER.name} · ${fmtWhen(lead.escalatedAt ?? 0)}`
            : d.target > 0
              ? `${t.overview.targetIn} ${fmtMin(d.target)}`
              : `${t.overview.escalatesIn} ${fmtMin(d.escalation)}`}
        </div>
      </div>
      <Button size="sm" variant="primary" icon="check" onClick={() => setStatus(lead.id, "contacted")}>{t.status.contacted}</Button>
    </div>
  );
}

export function ResponseHistory({ lead }: { lead: Lead }) {
  return (
    <div className="space-y-3">
      <div className="rounded-md border border-line bg-canvas p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink-2">{t.lead.firstResponse}</span>
          <SlaBadge lead={lead} />
        </div>
        <div className="tnum mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          <span>{fmtWhen(lead.receivedAt)}</span>
          <Icon name="arrowRight" size={13} />
          <span>{lead.firstResponseAt ? fmtWhen(lead.firstResponseAt) : t.common.none}</span>
          <span className="text-faint">·</span>
          <CaptureMark recorded={lead.capture} label />
        </div>
        {lead.escalatedAt && (
          <div className="mt-2 flex items-center gap-1.5 text-sm text-bad">
            <Icon name="alert" size={14} />
            {t.lead.escalatedTo} {MANAGER.name} · <span className="tnum">{fmtWhen(lead.escalatedAt)}</span>
          </div>
        )}
      </div>
      {lead.attempts.length > 0 && (
        <div>
          <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-faint">{t.lead.attempts}</div>
          <ol className="space-y-1.5">
            {lead.attempts.map((a, i) => (
              <li key={i} className="flex items-center gap-2 text-sm">
                <span className="tnum w-5 text-faint">{i + 1}.</span>
                <span className="tnum w-28 shrink-0 text-muted">{fmtWhen(a.at)}</span>
                <span className="min-w-0 flex-1 truncate text-ink-2">{t.lead.channel[a.channel]} · {emp(a.by)?.name.split(" ")[0]}</span>
                <Badge tone={a.outcome === "reached" || a.outcome === "message_sent" ? "ok" : "warn"}>{t.lead.outcome[a.outcome]}</Badge>
                <CaptureMark recorded={a.recorded} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

const FU_TONE: Record<FollowUpState, Tone> = { overdue: "bad", today: "warn", upcoming: "neutral", completed: "ok" };
export function FollowUpSchedule({ lead }: { lead: Lead }) {
  const { completeFollowUp } = useDesk();
  const list = [...lead.followUps].sort((a, b) => a.due - b.due);
  if (!list.length) return <p className="py-2 text-sm text-muted">{t.lead.noFollowUps}</p>;
  return (
    <ul className="divide-y divide-line">
      {list.map((f) => {
        const st = followUpState(f);
        return (
          <li key={f.id} className="flex items-start gap-3 py-2.5">
            <Icon name={st === "completed" ? "check" : "calendar"} size={16} className={cn("mt-0.5 shrink-0", st === "completed" ? "text-ok" : st === "overdue" ? "text-bad" : "text-muted")} />
            <div className="min-w-0 flex-1">
              <div className={cn("text-base", st === "completed" ? "text-muted line-through decoration-line-2" : "text-ink")}>{f.note}</div>
              <div className="tnum mt-0.5 text-sm text-muted">{fmtWhen(f.due)} · {emp(f.by)?.name}</div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <Badge tone={FU_TONE[st]}>{t.followUps.status[st]}</Badge>
              {st !== "completed" && <button type="button" onClick={() => completeFollowUp(lead.id, f.id)} className="text-xs font-medium text-ink-2 underline-offset-2 hover:underline">{t.common.markDone}</button>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const EV_ICON: Record<ActivityEvent["kind"], IconName> = {
  received: "inbox", assigned: "user", alert: "send", reminder: "clock", escalated: "alert", contacted: "phone", attempt: "phone",
  status: "refresh", note: "pencil", visit: "pin", follow_up_done: "check", lost: "x",
};
export function Timeline({ events }: { events: ActivityEvent[] }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <CaptureMark recorded="system" label />
        <CaptureMark recorded="manual" label />
      </div>
      <ol className="relative space-y-0">
        {events.map((e, i) => (
          <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
            {i < events.length - 1 && <span className="absolute left-[13px] top-7 bottom-0 w-px bg-line" aria-hidden />}
            <span className={cn("relative grid size-7 shrink-0 place-items-center rounded-full ring-4 ring-surface", e.kind === "escalated" ? "bg-bad-soft text-bad" : e.recorded === "system" ? "bg-info-soft text-info" : "bg-subtle text-muted")}>
              <Icon name={EV_ICON[e.kind]} size={14} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="text-base text-ink">{e.text}</div>
              <div className="tnum mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                <span>{fmtWhen(e.at)}</span>
                {e.by && <span>· {emp(e.by)?.name}</span>}
                <span>·</span>
                <span className={e.recorded === "system" ? "text-info" : ""}>{e.recorded === "system" ? t.capture.systemShort : t.capture.manualShort}</span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Notes({ lead }: { lead: Lead }) {
  const { addNote } = useDesk();
  const [text, setText] = useState("");
  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          addNote(lead.id, text.trim());
          setText("");
        }}
      >
        <label className="sr-only" htmlFor={`note-${lead.id}`}>{t.lead.addNote}</label>
        <Textarea id={`note-${lead.id}`} value={text} onChange={(e) => setText(e.target.value)} placeholder={t.lead.notePlaceholder} rows={2} />
        <div className="mt-2 flex justify-end">
          <Button type="submit" size="sm" variant="primary" disabled={!text.trim()}>{t.lead.addNoteBtn}</Button>
        </div>
      </form>
      {lead.notes.length === 0 ? (
        <p className="py-2 text-sm text-muted">{t.lead.noNotes}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {lead.notes.map((n, i) => (
            <li key={i} className="rounded-md border border-line bg-canvas px-3 py-2.5">
              <p className="text-base text-ink">{n.text}</p>
              <p className="tnum mt-1 text-xs text-muted">{emp(n.by)?.name} · {fmtWhen(n.at)} · <CaptureMark recorded="manual" label className="align-middle" /></p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const SectionTitle = ({ children }: { children: ReactNode }) => <h3 className="mb-2 text-sm font-semibold text-ink">{children}</h3>;

export function LeadDetail({ lead, variant }: { lead: Lead; variant: "drawer" | "page" }) {
  const [tab, setTab] = useState<"activity" | "followUps" | "notes">("activity");
  const openFu = lead.followUps.filter((f) => !f.doneAt).length;

  if (variant === "drawer") {
    return (
      <div className="space-y-5 px-5 py-4">
        <WaitingBanner lead={lead} />
        <LeadFacts lead={lead} />
        <section>
          <SectionTitle>{t.lead.responseHistory}</SectionTitle>
          <ResponseHistory lead={lead} />
        </section>
        <section>
          <Tabs value={tab} onChange={setTab} items={[
            { id: "activity", label: t.lead.tabs.activity, count: lead.activity.length },
            { id: "followUps", label: t.lead.tabs.followUps, count: openFu },
            { id: "notes", label: t.lead.tabs.notes, count: lead.notes.length },
          ]} />
          <div className="pt-4">
            {tab === "activity" && <Timeline events={lead.activity} />}
            {tab === "followUps" && <FollowUpSchedule lead={lead} />}
            {tab === "notes" && <Notes lead={lead} />}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <WaitingBanner lead={lead} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="order-2 space-y-4 lg:order-1">
          <Card>
            <h2 className="mb-4 text-md font-semibold">{t.lead.timeline}</h2>
            <Timeline events={lead.activity} />
          </Card>
        </div>
        <div className="order-1 space-y-4 lg:order-2">
          <Card><h2 className="mb-2 text-md font-semibold">{t.lead.info}</h2><LeadFacts lead={lead} /></Card>
          <Card><h2 className="mb-3 text-md font-semibold">{t.lead.responseHistory}</h2><ResponseHistory lead={lead} /></Card>
          <Card><h2 className="mb-1 text-md font-semibold">{t.lead.followUpSchedule}</h2><FollowUpSchedule lead={lead} /></Card>
          <Card><h2 className="mb-3 text-md font-semibold">{t.lead.notes}</h2><Notes lead={lead} /></Card>
        </div>
      </div>
    </div>
  );
}

export function LeadNotFound() {
  return (
    <Card className="mx-auto max-w-md text-center">
      <p className="text-md font-semibold">{t.states.leadNotFound}</p>
      <p className="mt-1 text-sm text-muted">{t.states.leadNotFoundText}</p>
      <Link href="/leads" className="mt-4 inline-block text-sm font-medium text-ink underline underline-offset-2">{t.nav.leads}</Link>
    </Card>
  );
}
