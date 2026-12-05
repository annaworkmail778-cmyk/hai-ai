"use client";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, confirmedCommission, expectedCommission, isUnhandled, matchProperty, responseMin, stageIndex, suggestionsFor, waitingMin, wantsProperties } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { STAGES, type Activity, type Lead } from "@/lib/types";
import { useDialogs } from "../dialogs";
import { AgentAvatar, CaptureMark, ListingBadge, MatchBadge, MatchReasons, PropertyLine, PropertyThumb, StageBadge, ViewingBadge, useLabels } from "../domain";
import { Icon } from "../icons";
import { TaskRow, ViewingActions } from "../rows";
import { Badge, Button, ButtonLink, Card, CardHeader, EmptyState, Select, Textarea, cn } from "../ui";
import { LeadMenu } from "./leads";

export function LeadProfileView({ id }: { id: string }) {
  const desk = useDesk();
  const { db } = desk;
  const { t, tx } = useI18n();
  const dlg = useDialogs();
  const lead = byId(db.leads, id);
  if (!lead) {
    return <Card className="mx-auto mt-6 max-w-lg"><EmptyState icon="search" title={t.lead.notFound} text={t.lead.notFoundText} action={<ButtonLink href="/leads" variant="primary" icon="arrowLeft">{t.lead.backToList}</ButtonLink>} /></Card>;
  }
  return (
    <div>
      <Link href="/leads" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="arrowLeft" size={15} />{t.lead.backToList}</Link>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{tx(lead.name)}</h1>
            <StageBadge stage={lead.stage} />
            {lead.archived && <Badge icon="archive">{t.leads.archivedOnly}</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">{t.clientType[lead.clientType]} · {t.source[lead.source]} · {lead.id}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button icon="pencil" onClick={() => dlg.open({ kind: "lead", id: lead.id })}>{t.common.edit}</Button>
          {wantsProperties(lead) && <Button variant="primary" icon="calendar" onClick={() => dlg.open({ kind: "viewing", leadId: lead.id })}>{t.lead.schedule}</Button>}
          <LeadMenu lead={lead} trigger="button" />
        </div>
      </div>

      <Pipeline lead={lead} />

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <Requirements lead={lead} />
          {wantsProperties(lead) ? <Matching lead={lead} /> : <Listings lead={lead} />}
          <Viewings lead={lead} />
          <Timeline lead={lead} />
        </div>
        <div className="min-w-0 space-y-4">
          <Contact lead={lead} />
          <DealCard lead={lead} />
          <Tasks lead={lead} />
        </div>
      </div>
    </div>
  );
}

function Pipeline({ lead }: { lead: Lead }) {
  const { t, f, tx } = useI18n();
  const dlg = useDialogs();
  const steps = STAGES.filter((s) => s !== "lost");
  const cur = lead.stage === "lost" ? -1 : stageIndex(lead.stage);
  return (
    <Card className="!p-3 sm:!p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5">
        <h2 className="text-sm font-semibold">{t.lead.pipeline}</h2>
        {lead.stage !== "lost"
          ? <Button size="sm" variant="ghost" icon="x" onClick={() => dlg.changeStage(lead, "lost")}>{t.lostDialog.title}</Button>
          : <span className="text-sm text-bad">{t.stage.lost}: {t.lostReason[lead.deal.lostReason ?? "other"]}{lead.deal.closedAt ? ` · ${f.dayLong(lead.deal.closedAt)}` : ""}</span>}
      </div>
      <ol className="scrollbar-none flex gap-1 overflow-x-auto" aria-label={t.lead.pipeline}>
        {steps.map((s, i) => {
          const done = i < cur, on = i === cur;
          return (
            <li key={s} className="min-w-[104px] flex-1">
              <button type="button" onClick={() => dlg.changeStage(lead, s)} aria-current={on ? "step" : undefined} title={t.stageHelp[s]}
                className={cn("press group flex w-full flex-col items-start gap-1.5 rounded-lg px-2.5 py-2 text-left transition-colors", on ? "bg-ink text-white" : "hover:bg-subtle")}>
                <span className={cn("h-1 w-full rounded-full", on ? "bg-accent" : done ? "bg-ink-2" : "bg-line")} />
                <span className={cn("flex items-center gap-1 text-xs font-medium", on ? "text-white" : done ? "text-ink-2" : "text-muted")}>
                  {done && <Icon name="check" size={12} />}{t.stage[s]}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {lead.stage === "lost" && <p className="px-1 pt-2 text-xs text-muted">{t.lead.reopenHint}</p>}
      <span className="sr-only">{tx(lead.name)}</span>
    </Card>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <dt className="min-w-0 text-muted">{label}</dt>
      <dd className="min-w-0 max-w-[70%] shrink-0 text-right text-ink">{children}</dd>
    </div>
  );
}

function Contact({ lead }: { lead: Lead }) {
  const desk = useDesk();
  const { t, f, tx } = useI18n();
  const rm = responseMin(lead);
  return (
    <Card>
      <CardHeader title={t.lead.contact} icon="user" />
      <dl className="divide-y divide-line">
        <Row label={t.lead.phone}><a href={`tel:${lead.phone.replace(/\s/g, "")}`} className="tnum font-medium hover:underline">{lead.phone}</a></Row>
        <Row label={t.lead.email}>{lead.email ? <a href={`mailto:${lead.email}`} className="break-all hover:underline">{lead.email}</a> : <span className="text-faint">{t.common.none}</span>}</Row>
        <Row label={t.lead.source}>{t.source[lead.source]}</Row>
        <Row label={t.lead.received}>{f.dayLong(lead.receivedAt)}, {f.time(lead.receivedAt)}</Row>
        <Row label={t.lead.response}>
          {rm !== undefined ? (
            <span className="flex flex-col items-end gap-0.5"><span className="tnum">{f.dur(rm)}</span><CaptureMark recorded={lead.responseRecorded} /></span>
          ) : (
            <span className="flex flex-col items-end gap-1.5">
              <span className={cn("tnum", isUnhandled(lead) && waitingMin(lead, desk.now) > 15 ? "font-medium text-bad" : "text-warn")}>{t.lead.responseNone} · {f.dur(waitingMin(lead, desk.now))}</span>
              <Button size="sm" variant="primary" icon="phone" onClick={() => { desk.markContacted(lead.id); desk.toast(t.lead.contactedDone); }}>{t.lead.markContacted}</Button>
            </span>
          )}
        </Row>
        <div className="pt-3">
          <label htmlFor="lp-agent" className="mb-1.5 block text-sm text-muted">{t.lead.agent}</label>
          <div className="flex items-center gap-2">
            <AgentAvatar agent={byId(desk.db.agents, lead.agentId)} size={30} />
            <Select id="lp-agent" value={lead.agentId ?? ""} onChange={(e) => { const a = e.target.value || undefined; desk.assign(lead.id, a); desk.toast(t.lead.assigned(tx(byId(desk.db.agents, a)?.name) || t.common.unassigned)); }}>
              <option value="">{t.common.unassigned}</option>
              {desk.db.agents.filter((a) => a.active || a.id === lead.agentId).map((a) => <option key={a.id} value={a.id}>{tx(a.name)}</option>)}
            </Select>
          </div>
        </div>
      </dl>
    </Card>
  );
}

function Requirements({ lead }: { lead: Lead }) {
  const { t, tx, f } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const r = lead.req;
  const range = (a?: number, b?: number, unit = "") => (a === undefined && b === undefined ? t.common.any : a !== undefined && b !== undefined ? (a === b ? `${f.num(a)}${unit}` : `${f.num(a)}–${f.num(b)}${unit}`) : a !== undefined ? `≥ ${f.num(a)}${unit}` : `≤ ${f.num(b!)}${unit}`);
  const items = wantsProperties(lead) ? [
    { k: t.lead.dealType, v: t.dealType[r.deal] },
    { k: t.lead.type, v: r.types.length ? r.types.map((x) => t.propertyType[x]).join(", ") : t.common.any },
    { k: t.lead.budget, v: L.budget(r) },
    { k: t.lead.location, v: r.locations.length ? r.locations.map(L.loc).join(", ") : t.common.any },
    { k: t.lead.rooms, v: range(r.roomsMin, r.roomsMax) },
    { k: t.lead.area, v: range(r.areaMin, r.areaMax, ` ${t.units.sqm}`) },
  ] : [{ k: t.lead.dealType, v: t.dealType[r.deal] }, { k: t.lead.type, v: r.types.length ? r.types.map((x) => t.propertyType[x]).join(", ") : t.common.any }];
  return (
    <Card>
      <CardHeader title={t.lead.requirements} icon="target" right={<Button size="sm" variant="ghost" icon="pencil" onClick={() => dlg.open({ kind: "lead", id: lead.id })}>{t.lead.editRequirements}</Button>} />
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        {items.map((i) => <div key={i.k} className="min-w-0"><dt className="text-xs text-muted">{i.k}</dt><dd className="mt-0.5 text-sm font-medium text-ink">{i.v}</dd></div>)}
      </dl>
      {r.notes && <p className="mt-4 rounded-lg bg-subtle px-3 py-2 text-sm text-ink-2">{tx(r.notes)}</p>}
    </Card>
  );
}

function Matching({ lead }: { lead: Lead }) {
  const desk = useDesk();
  const { db } = desk;
  const { t, tx } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const [weak, setWeak] = useState(false);
  const shortlist = lead.matches.map((id) => byId(db.properties, id)).filter((p): p is NonNullable<typeof p> => !!p);
  const sugg = suggestionsFor(lead, db).filter((x) => !lead.matches.includes(x.p.id));
  const shown = sugg.filter((x) => weak || x.m.score >= 45).slice(0, weak ? 10 : 4);
  const closed = lead.stage === "won" || lead.stage === "lost";
  return (
    <Card pad={false}>
      <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.lead.matches} sub={t.lead.matchesSub} icon="link" /></div>
      <h3 className="px-4 pb-2 text-xs font-semibold uppercase tracking-wide text-faint sm:px-5">{t.lead.shortlist} · {shortlist.length}</h3>
      {!shortlist.length ? <p className="px-4 pb-4 text-sm text-muted sm:px-5">{t.lead.shortlistEmpty}</p> : (
        <ul className="divide-y divide-line border-y border-line">
          {shortlist.map((p) => {
            const m = matchProperty(lead, p, db.settings.usdRate);
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                <span className="min-w-0 flex-1 basis-64"><PropertyLine p={p} sub /></span>
                {p.status !== "available" && <ListingBadge status={p.status} />}
                {m && <MatchBadge m={m} />}
                {lead.deal.propertyId === p.id && <Badge tone="ink" icon="handshake">{t.lead.deal}</Badge>}
                <div className="flex gap-1">
                  {!closed && <Button size="sm" icon="calendar" onClick={() => dlg.open({ kind: "viewing", leadId: lead.id, propertyId: p.id })}>{t.lead.schedule}</Button>}
                  {lead.deal.propertyId !== p.id && <button type="button" aria-label={`${t.lead.detach}: ${tx(p.title)}`} title={t.lead.detach} onClick={() => { desk.detach(lead.id, p.id); desk.toast(t.lead.detached); }} className="grid size-8 place-items-center rounded-md text-muted hover:bg-subtle hover:text-bad"><Icon name="x" size={16} /></button>}
                </div>
                {m && <MatchReasons m={m} className="w-full pl-[3.6rem]" />}
              </li>
            );
          })}
        </ul>
      )}
      {!closed && (
        <>
          <h3 className="px-4 pb-2 pt-4 text-xs font-semibold uppercase tracking-wide text-faint sm:px-5">{t.lead.suggestions}</h3>
          {!shown.length ? <p className="px-4 pb-4 text-sm text-muted sm:px-5">{t.lead.noSuggestions}</p> : (
            <ul className="grid gap-3 px-4 pb-4 sm:grid-cols-2 sm:px-5">
              {shown.map(({ p, m }) => (
                <li key={p.id} className="fade-up flex flex-col overflow-hidden rounded-lg border border-line">
                  <Link href={`/properties/${p.id}`} className="flex gap-3 p-3 hover:bg-subtle/50">
                    <span className="h-14 w-20 shrink-0 overflow-hidden rounded-md ring-1 ring-line"><PropertyThumb p={p} /></span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm font-medium">{tx(p.title)}</span>
                      <span className="tnum block text-xs text-muted">{L.price(p)}</span>
                    </span>
                  </Link>
                  <div className="flex flex-1 flex-col gap-2 border-t border-line px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2"><MatchBadge m={m} /><span className="text-xs text-muted">{t.match[m.score >= 85 ? "strong" : m.score >= 65 ? "good" : m.score >= 45 ? "partial" : "weak"]}</span></div>
                    <MatchReasons m={m} />
                    <div className="mt-auto flex gap-1.5 pt-1">
                      <Button size="sm" icon="plus" onClick={() => { desk.attach(lead.id, p.id); desk.toast(t.lead.attached); }}>{t.lead.attach}</Button>
                      <Button size="sm" variant="ghost" icon="calendar" onClick={() => dlg.open({ kind: "viewing", leadId: lead.id, propertyId: p.id })}>{t.lead.schedule}</Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {sugg.some((x) => x.m.score < 45) && <div className="px-4 pb-4 sm:px-5"><Button size="sm" variant="ghost" onClick={() => setWeak(!weak)}>{weak ? t.common.showLess : t.lead.showWeaker}</Button></div>}
        </>
      )}
    </Card>
  );
}

function Listings({ lead }: { lead: Lead }) {
  const { db } = useDesk();
  const { t } = useI18n();
  const dlg = useDialogs();
  const L = useLabels();
  const props = db.properties.filter((p) => p.owner.leadId === lead.id);
  return (
    <Card pad={false}>
      <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.lead.listings} sub={t.lead.listingsSub} icon="building" right={<Button size="sm" icon="plus" onClick={() => dlg.open({ kind: "property", ownerLeadId: lead.id })}>{t.lead.addListing}</Button>} /></div>
      {!props.length ? <p className="px-4 pb-5 text-sm text-muted sm:px-5">{t.lead.noListings}</p> : (
        <ul className="divide-y divide-line border-t border-line">
          {props.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
              <span className="min-w-0 flex-1"><PropertyLine p={p} sub /></span>
              <ListingBadge status={p.status} />
              <span className="text-xs text-muted">{L.specs(p)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Viewings({ lead }: { lead: Lead }) {
  const { db, now } = useDesk();
  const { t, tx, f } = useI18n();
  const dlg = useDialogs();
  const list = db.viewings.filter((v) => v.leadId === lead.id).sort((a, b) => b.start - a.start);
  return (
    <Card pad={false}>
      <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.lead.viewings} icon="calendar" right={wantsProperties(lead) ? <Button size="sm" icon="plus" onClick={() => dlg.open({ kind: "viewing", leadId: lead.id })}>{t.lead.schedule}</Button> : undefined} /></div>
      {!list.length ? <p className="px-4 pb-5 text-sm text-muted sm:px-5">{t.lead.noViewings}</p> : (
        <ul className="divide-y divide-line border-t border-line">
          {list.map((v) => {
            const p = byId(db.properties, v.propertyId);
            return (
              <li key={v.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                <div className="tnum w-24 shrink-0 text-sm"><div className="font-medium">{f.dayName(v.start, now)}</div><div className="text-xs text-muted">{f.time(v.start)} · {t.units.minutes(v.duration)}</div></div>
                <div className="min-w-0 flex-1 basis-48">
                  <Link href={`/properties/${v.propertyId}`} className="block truncate text-sm font-medium hover:underline">{tx(p?.title)}</Link>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1"><AgentAvatar agent={byId(db.agents, v.agentId)} size={16} />{tx(byId(db.agents, v.agentId)?.name)}</span>
                    {v.result && <span>· {t.viewingResult[v.result]}</span>}
                  </div>
                  {(v.resultNote || v.nextAction) && <p className="mt-1 text-xs text-ink-2">{tx(v.resultNote)}{v.nextAction && <span className="text-muted"> → {tx(v.nextAction)}</span>}</p>}
                </div>
                <ViewingBadge status={v.status} />
                <ViewingActions v={v} />
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function DealCard({ lead }: { lead: Lead }) {
  const desk = useDesk();
  const { db } = desk;
  const { t, f } = useI18n();
  const dlg = useDialogs();
  const p = byId(db.properties, lead.deal.propertyId);
  const exp = expectedCommission(lead, db);
  const conf = confirmedCommission(lead, db);
  const outcome = lead.stage === "won" ? t.lead.outcomeWon : lead.stage === "lost" ? t.lead.outcomeLost : t.lead.outcomeOpen;
  const unavailable = p && lead.stage !== "won" && ["sold", "rented", "archived"].includes(p.status);
  return (
    <Card>
      <CardHeader title={t.lead.deal} icon="handshake" right={lead.stage !== "lost" ? <Button size="sm" variant="ghost" icon="pencil" onClick={() => dlg.open({ kind: "deal", leadId: lead.id })}>{t.common.edit}</Button> : undefined} />
      {!p && lead.deal.value === undefined ? <p className="text-sm text-muted">{t.lead.noDeal}</p> : (
        <>
          {p && <div className="mb-2"><PropertyLine p={p} sub /></div>}
          {unavailable && <p className="mb-2 rounded-lg bg-warn-soft px-3 py-2 text-xs text-warn">{t.lead.propertyNoLonger(t.listingStatus[p.status])}</p>}
          <dl className="divide-y divide-line">
            <Row label={lead.req.deal === "rent" ? t.lead.dealValueRent : t.lead.dealValue}><span className="tnum font-medium">{f.money(lead.deal.value, lead.deal.currency)}</span></Row>
            <Row label={t.lead.expectedCommission}><span className="tnum">{f.money(exp)}</span></Row>
            {lead.stage === "won" && <Row label={t.lead.actualCommission}><span className="tnum font-semibold text-ok">{f.money(conf)}</span></Row>}
            {lead.stage !== "won" && lead.stage !== "lost" && <Row label={t.lead.expectedClose}>{lead.deal.expectedClose ? f.dayLong(lead.deal.expectedClose) : <span className="text-faint">{t.common.notSet}</span>}</Row>}
            {lead.deal.closedAt && <Row label={t.lead.closedAt}>{f.dayLong(lead.deal.closedAt)}</Row>}
            <Row label={t.lead.outcome}><span className={cn("font-medium", lead.stage === "won" ? "text-ok" : lead.stage === "lost" ? "text-bad" : "text-ink-2")}>{outcome}</span></Row>
          </dl>
        </>
      )}
      {["negotiation", "reserved"].includes(lead.stage) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {lead.stage === "negotiation" && <Button size="sm" icon="key" onClick={() => dlg.changeStage(lead, "reserved")}>{t.stage.reserved}</Button>}
          <Button size="sm" variant="accent" icon="check" onClick={() => dlg.changeStage(lead, "won")}>{t.wonDialog.title}</Button>
        </div>
      )}
    </Card>
  );
}

function Tasks({ lead }: { lead: Lead }) {
  const { db } = useDesk();
  const { t } = useI18n();
  const dlg = useDialogs();
  const [showDone, setShowDone] = useState(false);
  const open = db.tasks.filter((x) => x.leadId === lead.id && !x.doneAt).sort((a, b) => a.due - b.due);
  const done = db.tasks.filter((x) => x.leadId === lead.id && x.doneAt).sort((a, b) => b.doneAt! - a.doneAt!);
  return (
    <Card pad={false}>
      <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.lead.tasks} icon="tasks" right={<Button size="sm" icon="plus" onClick={() => dlg.open({ kind: "task", leadId: lead.id })}>{t.common.add}</Button>} /></div>
      {!open.length && <p className="px-4 pb-4 text-sm text-muted sm:px-5">{t.lead.noTasks}</p>}
      <ul className="divide-y divide-line border-t border-line empty:hidden">
        {open.map((x) => <TaskRow key={x.id} task={x} showLead={false} />)}
        {showDone && done.map((x) => <TaskRow key={x.id} task={x} showLead={false} />)}
      </ul>
      {done.length > 0 && <div className="border-t border-line px-3 py-2"><Button size="sm" variant="ghost" onClick={() => setShowDone(!showDone)}>{showDone ? t.common.showLess : t.lead.showDone(done.length)}</Button></div>}
    </Card>
  );
}

function Timeline({ lead }: { lead: Lead }) {
  const desk = useDesk();
  const { db, now } = desk;
  const { t, tx, f } = useI18n();
  const [note, setNote] = useState("");
  const [all, setAll] = useState(false);
  const text = (a: Activity) => {
    const p = tx(byId(db.properties, a.propertyId)?.title);
    const v = byId(db.viewings, a.viewingId);
    switch (a.kind) {
      case "created": return t.activity.created(t.source[lead.source]);
      case "stage": return t.activity.stage(t.stage[a.stage!]);
      case "assigned": return t.activity.assigned(tx(byId(db.agents, a.agentId)?.name) || t.common.unassigned);
      case "contacted": return t.activity.contacted;
      case "note": return tx(a.text);
      case "viewing": return t.activity.viewing(p, v ? f.when(v.start, now) : "");
      case "viewing_done": return t.activity.viewing_done(p, v?.result ? t.viewingResult[v.result] : v ? t.viewingStatus[v.status] : "");
      case "task": return t.activity.task(tx(a.text));
      case "task_done": return t.activity.task_done(tx(a.text));
      case "attached": return t.activity.attached(p);
      case "deal": return t.activity.deal;
      case "edited": return t.activity.edited;
    }
  };
  const ICON = { created: "inbox", stage: "arrowRight", assigned: "user", contacted: "phone", note: "message", viewing: "calendar", viewing_done: "eye", task: "tasks", task_done: "check", attached: "link", deal: "handshake", edited: "pencil" } as const;
  const items = [...lead.activity].sort((a, b) => b.at - a.at);
  const shown = all ? items : items.slice(0, 8);
  const add = () => { if (!note.trim()) return; desk.addNote(lead.id, note.trim()); desk.toast(t.lead.noteAdded); setNote(""); };
  return (
    <Card>
      <CardHeader title={t.lead.timeline} icon="clock" />
      <form className="mb-5 flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <label htmlFor="lp-note" className="sr-only">{t.lead.notes}</label>
        <Textarea id="lp-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.lead.notePlaceholder} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) add(); }} />
        <div className="flex justify-end"><Button type="submit" size="sm" variant="primary" icon="message" disabled={!note.trim()}>{t.lead.addNote}</Button></div>
      </form>
      <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-line">
        {shown.map((a) => (
          <li key={a.id} className="fade-in relative flex gap-3">
            <span className={cn("relative z-[1] grid size-7 shrink-0 place-items-center rounded-full ring-4 ring-surface", a.kind === "note" ? "bg-accent-soft text-accent-ink" : "bg-subtle text-muted")}><Icon name={ICON[a.kind]} size={13} /></span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className={cn("text-sm", a.kind === "note" ? "whitespace-pre-wrap rounded-lg bg-subtle px-3 py-2 text-ink" : "text-ink-2")}>{text(a)}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                <span className="tnum">{f.when(a.at, now)}</span>
                <span>· {a.by ? tx(byId(db.agents, a.by)?.name) : t.common.system}</span>
                {(a.kind === "contacted" || a.kind === "created") && <CaptureMark recorded={a.recorded} />}
              </p>
            </div>
          </li>
        ))}
      </ol>
      {items.length > 8 && <Button size="sm" variant="ghost" className="mt-3" onClick={() => setAll(!all)}>{all ? t.common.showLess : t.common.showMore}</Button>}
    </Card>
  );
}
