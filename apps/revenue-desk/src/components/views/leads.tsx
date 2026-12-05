"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, isLiveViewing, isUnhandled, waitingMin, RESPONSE_TARGET } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { CLIENT_TYPES, SOURCES, STAGES, type ClientType, type Lead, type SourceId, type Stage } from "@/lib/types";
import { useDialogs } from "../dialogs";
import { AgentChip, stageDot, StageBadge, useLabels } from "../domain";
import { Icon } from "../icons";
import { Button, Card, Confirm, Dropdown, EmptyState, FilterSelect, MenuDivider, MenuItem, MenuLabel, PageHeader, SearchInput, Segmented, Toggle, cn, downloadCsv, td, th } from "../ui";

export function LeadsView() {
  const desk = useDesk();
  const { db, now } = desk;
  const { t, tx, f } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<Stage | "all" | "open">((params.get("stage") as Stage) ?? "open");
  const [agent, setAgent] = useState<string>(params.get("agent") ?? "all");
  const [type, setType] = useState<ClientType | "all">("all");
  const [source, setSource] = useState<SourceId | "all">("all");
  const [archived, setArchived] = useState(false);
  const view = db.settings.leadsView;
  const setView = (v: "table" | "board") => desk.updateSettings({ leadsView: v });

  const nextStep = useMemo(() => {
    const m = new Map<string, { kind: "viewing" | "task"; at: number }>();
    db.viewings.filter((v) => isLiveViewing(v) && v.start >= now - 3_600_000).forEach((v) => { const c = m.get(v.leadId); if (!c || v.start < c.at) m.set(v.leadId, { kind: "viewing", at: v.start }); });
    db.tasks.filter((x) => !x.doneAt && x.leadId).forEach((x) => { const c = m.get(x.leadId!); if (!c || x.due < c.at) m.set(x.leadId!, { kind: "task", at: x.due }); });
    return m;
  }, [db, now]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    const digits = s.replace(/\D/g, "");
    return db.leads
      .filter((l) => (archived ? l.archived : !l.archived))
      .filter((l) => (view === "board" || stage === "all" ? true : stage === "open" ? l.stage !== "won" && l.stage !== "lost" : l.stage === stage))
      .filter((l) => (agent === "all" ? true : agent === "none" ? !l.agentId : l.agentId === agent))
      .filter((l) => (type === "all" || l.clientType === type) && (source === "all" || l.source === source))
      .filter((l) => !s || tx(l.name).toLowerCase().includes(s) || l.id.toLowerCase().includes(s) || (digits.length >= 3 && l.phone.replace(/\D/g, "").includes(digits)))
      .sort((a, b) => Number(isUnhandled(b)) - Number(isUnhandled(a)) || b.receivedAt - a.receivedAt);
  }, [db.leads, q, stage, agent, type, source, archived, view, tx]);

  const filtered = q || (stage !== "open" && stage !== "all") || agent !== "all" || type !== "all" || source !== "all";
  const clear = () => { setQ(""); setStage("open"); setAgent("all"); setType("all"); setSource("all"); router.replace("/leads"); };
  const exportCsv = () => downloadCsv(t.csv.leads, [
    ["ID", t.leads.cols.client, t.lead.phone, t.lead.email, t.lead.clientType, t.lead.source, t.leads.cols.stage, t.leads.cols.agent, t.leads.cols.need, t.leads.cols.budget, t.leads.cols.received],
    ...rows.map((l) => [l.id, tx(l.name), l.phone, l.email, t.clientType[l.clientType], t.source[l.source], t.stage[l.stage], L.agentName(l.agentId), L.need(l.req), L.budget(l.req), f.dayLong(l.receivedAt)]),
  ]);

  return (
    <div>
      <PageHeader title={t.leads.title} sub={t.leads.sub} actions={<>
        <Button icon="download" onClick={exportCsv} disabled={!rows.length}>{t.common.exportCsv}</Button>
        <Button variant="primary" icon="userPlus" onClick={() => dlg.open({ kind: "lead" })}>{t.leads.new}</Button>
      </>} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput value={q} onChange={setQ} placeholder={t.leads.search} className="w-full sm:w-64" />
        {view === "table" && <FilterSelect<Stage | "open"> label={t.leads.cols.stage} value={stage} onChange={setStage} options={[{ id: "open", label: t.leads.openOnly }, ...STAGES.map((s) => ({ id: s, label: t.stage[s] }))]} />}
        <FilterSelect<string> label={t.common.agent} value={agent} onChange={setAgent} options={[{ id: "none", label: t.common.unassigned }, ...db.agents.map((a) => ({ id: a.id, label: tx(a.name) }))]} />
        <FilterSelect label={t.lead.clientType} value={type} onChange={setType} options={CLIENT_TYPES.map((c) => ({ id: c, label: t.clientType[c] }))} />
        <FilterSelect label={t.lead.source} value={source} onChange={setSource} options={SOURCES.map((s) => ({ id: s, label: t.source[s] }))} />
        {filtered && <Button variant="ghost" size="sm" icon="x" onClick={clear}>{t.common.clearFilters}</Button>}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
          <Toggle on={archived} onChange={setArchived} label={t.leads.showArchived} showLabel />
          <Segmented label={t.common.view} value={view} onChange={setView} items={[{ id: "table", label: t.common.table, icon: "list" }, { id: "board", label: t.common.board, icon: "board" }]} />
        </div>
      </div>

      <p className="mb-2 text-sm text-muted" aria-live="polite">{t.leads.count(rows.length)}</p>

      {!db.leads.length ? (
        <Card><EmptyState image="/images/brand/empty-keys.jpg" title={t.leads.emptyTitle} text={t.leads.emptyText} action={<Button variant="primary" icon="userPlus" onClick={() => dlg.open({ kind: "lead" })}>{t.leads.new}</Button>} /></Card>
      ) : !rows.length ? (
        <Card><EmptyState icon="search" title={t.states.noMatchTitle} text={t.states.noMatchText} action={<Button onClick={clear}>{t.common.clearFilters}</Button>} /></Card>
      ) : view === "table" ? (
        <LeadTable rows={rows} nextStep={nextStep} />
      ) : (
        <Board rows={rows} />
      )}
    </div>
  );
}

function LeadTable({ rows, nextStep }: { rows: Lead[]; nextStep: Map<string, { kind: "viewing" | "task"; at: number }> }) {
  const { now } = useDesk();
  const { t, tx, f } = useI18n();
  const L = useLabels();
  const router = useRouter();
  return (
    <Card pad={false} className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-base">
          <thead className="border-b border-line bg-canvas/60">
            <tr>
              <th className={th}>{t.leads.cols.client}</th><th className={th}>{t.leads.cols.need}</th><th className={th}>{t.leads.cols.budget}</th><th className={th}>{t.leads.cols.stage}</th>
              <th className={th}>{t.leads.cols.agent}</th><th className={th}>{t.leads.cols.received}</th><th className={th}>{t.leads.cols.next}</th><th className={cn(th, "w-10")}><span className="sr-only">{t.common.more}</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((l) => {
              const ns = nextStep.get(l.id);
              const waiting = isUnhandled(l) ? waitingMin(l, now) : null;
              return (
                <tr key={l.id} className="group cursor-pointer transition-colors hover:bg-subtle/60" onClick={() => router.push(`/leads/${l.id}`)}>
                  <td className={td}>
                    <Link href={`/leads/${l.id}`} onClick={(e) => e.stopPropagation()} className="block min-w-0 max-w-56">
                      <span className="block truncate font-medium text-ink group-hover:underline">{tx(l.name)}</span>
                      <span className="block truncate text-xs text-muted">{l.phone} · {t.clientType[l.clientType]}</span>
                    </Link>
                  </td>
                  <td className={cn(td, "max-w-60")}><span className="block truncate text-sm text-ink-2">{L.need(l.req)}</span><span className="block truncate text-xs text-muted">{l.req.locations.slice(0, 3).map(L.loc).join(", ") || t.common.any}</span></td>
                  <td className={cn(td, "tnum whitespace-nowrap text-sm")}>{L.budget(l.req)}</td>
                  <td className={td}><StageBadge stage={l.stage} /></td>
                  <td className={cn(td, "max-w-40 text-sm")}><AgentChip id={l.agentId} short /></td>
                  <td className={cn(td, "whitespace-nowrap text-sm")}>
                    <span className="block text-ink-2">{f.rel(l.receivedAt, now)}</span>
                    {waiting !== null ? <span className={cn("tnum text-xs font-medium", waiting > RESPONSE_TARGET ? "text-bad" : "text-warn")}>{t.sla.waiting} {f.dur(waiting)}</span> : <span className="text-xs text-muted">{t.source[l.source]}</span>}
                  </td>
                  <td className={cn(td, "whitespace-nowrap text-sm")}>
                    {ns ? <span className={cn("inline-flex items-center gap-1.5", ns.kind === "task" && ns.at < now ? "text-bad" : "text-ink-2")}><Icon name={ns.kind === "viewing" ? "calendar" : "tasks"} size={14} className="text-muted" />{f.when(ns.at, now)}</span> : <span className="text-faint">{l.stage === "won" || l.stage === "lost" ? t.common.none : t.leads.noNext}</span>}
                  </td>
                  <td className={td} onClick={(e) => e.stopPropagation()}><LeadMenu lead={l} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/** Row / card actions: stage, assign, edit, follow-up, archive, delete. */
export function LeadMenu({ lead, trigger }: { lead: Lead; trigger?: "button" }) {
  const desk = useDesk();
  const { t, tx } = useI18n();
  const dlg = useDialogs();
  const router = useRouter();
  const [confirm, setConfirm] = useState<"delete" | "archive" | null>(null);
  return (
    <>
      <Dropdown label={t.common.more} align="right" width={250} trigger={({ open, toggle, id }) => (
        trigger === "button"
          ? <Button icon="more" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" aria-label={t.common.more} className="!px-2" />
          : <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" aria-label={`${t.common.more}: ${tx(lead.name)}`} className="grid size-8 place-items-center rounded-md text-muted hover:bg-surface hover:text-ink hover:ring-1 hover:ring-line"><Icon name="more" size={17} /></button>
      )}>
        {(close) => (
          <>
            <MenuItem icon="eye" onClick={() => { close(); router.push(`/leads/${lead.id}`); }}>{t.common.open}</MenuItem>
            <MenuItem icon="pencil" onClick={() => { close(); dlg.open({ kind: "lead", id: lead.id }); }}>{t.common.edit}</MenuItem>
            <MenuItem icon="calendar" onClick={() => { close(); dlg.open({ kind: "viewing", leadId: lead.id }); }}>{t.lead.schedule}</MenuItem>
            <MenuItem icon="tasks" onClick={() => { close(); dlg.open({ kind: "task", leadId: lead.id }); }}>{t.lead.addTask}</MenuItem>
            <MenuDivider />
            <MenuLabel>{t.leads.moveTo}</MenuLabel>
            {STAGES.map((s) => (
              <MenuItem key={s} active={lead.stage === s} onClick={() => { close(); dlg.changeStage(lead, s); }}>
                <span className="inline-flex items-center gap-2"><span className={cn("size-1.5 rounded-full", stageDot(s))} />{t.stage[s]}</span>
              </MenuItem>
            ))}
            <MenuDivider />
            <MenuLabel>{t.lead.assign}</MenuLabel>
            {desk.db.agents.filter((a) => a.active).map((a) => (
              <MenuItem key={a.id} active={lead.agentId === a.id} onClick={() => { close(); if (lead.agentId !== a.id) { desk.assign(lead.id, a.id); desk.toast(t.lead.assigned(tx(a.name))); } }}>{tx(a.name)}</MenuItem>
            ))}
            <MenuDivider />
            <MenuItem icon="archive" onClick={() => { close(); if (lead.archived) { desk.archiveLead(lead.id, false); desk.toast(t.leads.restored); } else setConfirm("archive"); }}>{lead.archived ? t.common.unarchive : t.common.archive}</MenuItem>
            <MenuItem icon="trash" danger onClick={() => { close(); setConfirm("delete"); }}>{t.common.delete}</MenuItem>
          </>
        )}
      </Dropdown>
      <Confirm open={confirm === "archive"} onClose={() => setConfirm(null)} tone="primary" title={t.leads.archiveTitle} text={t.leads.archiveText} confirmLabel={t.common.archive} onConfirm={() => { desk.archiveLead(lead.id, true); desk.toast(t.leads.archived); }} />
      <Confirm open={confirm === "delete"} onClose={() => setConfirm(null)} title={t.leads.deleteTitle} text={t.leads.deleteText(tx(lead.name))} confirmLabel={t.common.delete} onConfirm={() => { desk.deleteLead(lead.id); desk.toast(t.leads.deleted); router.push("/leads"); }} />
    </>
  );
}

function Board({ rows }: { rows: Lead[] }) {
  const desk = useDesk();
  const { t, tx, f } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const [over, setOver] = useState<Stage | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const drop = (s: Stage) => {
    const lead = byId(desk.db.leads, drag ?? "");
    setOver(null); setDrag(null);
    if (lead && lead.stage !== s) dlg.changeStage(lead, s);
  };
  return (
    <div>
      <p className="mb-3 flex items-center gap-1.5 text-xs text-muted"><Icon name="info" size={13} />{t.leads.boardHint}</p>
      <div className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {STAGES.map((s) => {
          const items = rows.filter((l) => l.stage === s);
          return (
            <section key={s} aria-label={t.stage[s]} onDragOver={(e) => { e.preventDefault(); setOver(s); }} onDragLeave={() => setOver((o) => (o === s ? null : o))} onDrop={(e) => { e.preventDefault(); drop(s); }}
              className={cn("flex w-[272px] shrink-0 snap-start flex-col rounded-xl border bg-subtle/60 transition-colors", over === s ? "border-accent bg-accent-soft/50" : "border-line")}>
              <header className="flex items-center gap-2 px-3 py-2.5">
                <span className={cn("size-2 rounded-full", stageDot(s))} />
                <h2 className="min-w-0 flex-1 truncate text-sm font-semibold" title={t.stageHelp[s]}>{t.stage[s]}</h2>
                <span className="tnum text-xs text-muted">{items.length}</span>
              </header>
              <div className="flex min-h-24 flex-1 flex-col gap-2 px-2 pb-2">
                {items.map((l) => {
                  const p = byId(desk.db.properties, l.deal.propertyId);
                  return (
                    <article key={l.id} draggable onDragStart={(e) => { setDrag(l.id); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", l.id); }} onDragEnd={() => { setDrag(null); setOver(null); }}
                      className={cn("fade-up group cursor-grab rounded-lg border border-line bg-surface p-3 shadow-xs transition-shadow hover:shadow-card active:cursor-grabbing", drag === l.id && "opacity-50")}>
                      <div className="flex items-start gap-2">
                        <Link href={`/leads/${l.id}`} className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium hover:underline">{tx(l.name)}</span>
                          <span className="block truncate text-xs text-muted">{t.clientType[l.clientType]} · {L.need(l.req)}</span>
                        </Link>
                        <LeadMenu lead={l} />
                      </div>
                      {p ? <p className="mt-2 truncate text-xs text-ink-2"><Icon name="building" size={12} className="mr-1 inline align-[-1px] text-muted" />{tx(p.title)}</p> : <p className="tnum mt-2 text-xs text-ink-2">{L.budget(l.req)}</p>}
                      {l.deal.value !== undefined && ["negotiation", "reserved", "won"].includes(l.stage) && <p className="tnum mt-1 text-xs font-medium text-ink">{f.money(l.deal.value, l.deal.currency)}</p>}
                      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-muted">
                        <AgentChip id={l.agentId} size={18} short />
                        <span className="tnum shrink-0">{f.rel(l.receivedAt, desk.now)}</span>
                      </div>
                    </article>
                  );
                })}
                {!items.length && <p className="grid flex-1 place-items-center rounded-lg border border-dashed border-line-2 px-2 py-6 text-center text-xs text-faint">{t.leads.dropHere}</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
