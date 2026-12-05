"use client";
import Link from "next/link";
import { useMemo } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, computeAlerts, confirmedCommission, expectedCommission, funnel, inWeek, isActive, isLiveViewing, lastWeeks, taskState } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { addDays, startOfDay } from "@/lib/time";
import { SOURCES } from "@/lib/types";
import { BarList, ColumnChart, Funnel, SERIES } from "../charts";
import { useDialogs } from "../dialogs";
import { AgentAvatar, AgentChip, PropertyThumb, StageBadge, useLabels } from "../domain";
import { Icon } from "../icons";
import { useAlertView } from "../shell";
import { Button, ButtonLink, Card, CardHeader, EmptyState, Kpi, cn } from "../ui";

export function DashboardView() {
  const { db, now, toggleTask, toast } = useDesk();
  const { t, f, tx } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const alertView = useAlertView();

  const d = useMemo(() => {
    const active = db.leads.filter(isActive);
    const new7 = db.leads.filter((l) => !l.archived && l.receivedAt >= startOfDay(addDays(now, -6))).length;
    const avail = db.properties.filter((p) => p.status === "available");
    const week = db.viewings.filter((v) => isLiveViewing(v) && v.start >= now - 60 * 60_000 && v.start < addDays(startOfDay(now), 7)).sort((a, b) => a.start - b.start);
    const today = week.filter((v) => v.start < addDays(startOfDay(now), 1));
    const nego = active.filter((l) => l.stage === "negotiation" || l.stage === "reserved");
    const negoExp = nego.reduce((a, l) => a + (expectedCommission(l, db) ?? 0), 0);
    const m0 = addDays(startOfDay(now), -29);
    const wonMonth = db.leads.filter((l) => l.stage === "won" && (l.deal.closedAt ?? 0) >= m0);
    const confMonth = wonMonth.reduce((a, l) => a + confirmedCommission(l, db), 0);
    const tasksToday = db.tasks.filter((x) => ["overdue", "today"].includes(taskState(x, now))).sort((a, b) => a.due - b.due);
    const recent = [...db.leads].filter((l) => !l.archived).sort((a, b) => b.receivedAt - a.receivedAt).slice(0, 6);
    const since90 = addDays(now, -90);
    const lead90 = db.leads.filter((l) => l.receivedAt >= since90);
    const sources = SOURCES.map((s) => ({ id: s, label: t.source[s], value: lead90.filter((l) => l.source === s).length })).filter((x) => x.value).sort((a, b) => b.value - a.value);
    const weeks = lastWeeks(now, 8);
    const held = weeks.map((w) => db.viewings.filter((v) => v.status === "completed" && inWeek(v.start, w)).length);
    const won = weeks.map((w) => db.leads.filter((l) => l.stage === "won" && inWeek(l.deal.closedAt, w)).length);
    const team = db.agents.filter((a) => a.active).map((a) => ({
      a,
      active: active.filter((l) => l.agentId === a.id).length,
      views: db.viewings.filter((v) => v.agentId === a.id && v.status === "completed" && v.start >= m0).length,
      won: wonMonth.filter((l) => l.agentId === a.id).length,
      com: wonMonth.filter((l) => l.agentId === a.id).reduce((x, l) => x + confirmedCommission(l, db), 0),
    })).sort((x, y) => y.com - x.com || y.active - x.active);
    return { active, new7, avail, week, today, nego, negoExp, wonMonth, confMonth, tasksToday, recent, funnel: funnel(lead90), sources, weeks, held, won, team, alerts: computeAlerts(db, now) };
  }, [db, now, t]);

  const me = byId(db.agents, db.meId);
  const empty = !db.leads.length && !db.properties.length;

  return (
    <div>
      <div className="fade-in relative mb-5 overflow-hidden rounded-2xl bg-ink shadow-card sm:mb-6">
        <img src="/images/brand/hero-dusk.jpg" alt="" aria-hidden decoding="async" className="absolute inset-0 h-full w-full object-cover object-[70%_60%] print:hidden" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/75 to-ink/10 print:hidden" />
        <div className="relative flex flex-wrap items-end justify-between gap-4 px-5 py-6 sm:px-7 sm:py-8">
          <div className="max-w-xl">
            <p className="text-sm text-white/70">{f.weekday(now)}, {f.dayLong(now)}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{t.dashboard.greeting(tx(me?.name).split(" ")[0])}</h1>
            <p className="mt-1.5 text-base text-white/75">{t.dashboard.sub}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button icon="calendar" className="!border-white/20 !bg-white/10 !text-white backdrop-blur hover:!bg-white/20" onClick={() => dlg.open({ kind: "viewing" })}>{t.shell.createViewing}</Button>
            <Button variant="accent" icon="userPlus" onClick={() => dlg.open({ kind: "lead" })}>{t.shell.createLead}</Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi delay={0} label={t.dashboard.kpi.activeLeads} value={d.active.length} format={f.num} icon="users" href="/leads" sub={t.dashboard.kpi.activeLeadsSub(d.new7)} />
        <Kpi delay={40} label={t.dashboard.kpi.available} value={d.avail.length} format={f.num} icon="building" href="/properties?status=available" sub={t.dashboard.kpi.availableSub(d.avail.filter((p) => p.deal === "sale").length, d.avail.filter((p) => p.deal === "rent").length)} />
        <Kpi delay={80} label={t.dashboard.kpi.viewings} value={d.week.length} format={f.num} icon="calendar" href="/viewings" sub={t.dashboard.kpi.viewingsSub(d.today.length)} />
        <Kpi delay={120} label={t.dashboard.kpi.negotiation} value={d.nego.length} format={f.num} icon="handshake" href="/leads?stage=negotiation" sub={<><span className="tnum font-medium text-ink-2">{f.moneyShort(d.negoExp)}</span>{t.dashboard.kpi.negotiationSub}</>} />
        <Kpi delay={160} label={t.dashboard.kpi.closed} value={d.wonMonth.length} format={f.num} icon="coins" tone="accent" href="/analytics?tab=deals" sub={<><span className="tnum font-medium text-ink-2">{f.moneyShort(d.confMonth)}</span>{t.dashboard.kpi.closedSub}</>} />
      </div>

      {empty && (
        <Card className="mt-4"><EmptyState image="/images/brand/empty-keys.jpg" title={t.states.emptyTitle} text={t.leads.emptyText} action={<Button variant="primary" icon="userPlus" onClick={() => dlg.open({ kind: "lead" })}>{t.shell.createLead}</Button>} /></Card>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card pad={false} className="lg:col-span-1">
          <div className="p-4 pb-2 sm:p-5 sm:pb-2"><CardHeader className="!mb-0" title={t.dashboard.attention} icon="alert" right={d.alerts.length ? <span className="tnum rounded-full bg-bad-soft px-2 text-xs font-medium leading-5 text-bad">{d.alerts.length}</span> : undefined} /></div>
          {!d.alerts.length ? (
            <p className="flex items-center gap-2 px-5 pb-5 pt-2 text-sm text-muted"><Icon name="check" size={16} className="text-ok" />{t.dashboard.attentionEmpty}</p>
          ) : (
            <ul className="px-2 pb-2">
              {d.alerts.slice(0, 6).map((a) => {
                const v = alertView(a);
                return (
                  <li key={a.id}>
                    <Link href={v.href} className="flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-subtle">
                      <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-md", v.tone === "bad" ? "bg-bad-soft text-bad" : "bg-warn-soft text-warn")}><Icon name={v.icon} size={14} /></span>
                      <span className="min-w-0 flex-1 text-ink-2">{v.text}</span>
                      <Icon name="chevron" size={15} className="mt-0.5 shrink-0 text-faint" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card pad={false}>
          <div className="p-4 pb-2 sm:p-5 sm:pb-2"><CardHeader className="!mb-0" title={t.dashboard.todayTasks} icon="tasks" right={<ButtonLink href="/follow-ups" size="sm" variant="ghost">{t.common.viewAll}</ButtonLink>} /></div>
          {!d.tasksToday.length ? <p className="px-5 pb-5 pt-2 text-sm text-muted">{t.dashboard.todayTasksEmpty}</p> : (
            <ul className="px-2 pb-2">
              {d.tasksToday.slice(0, 6).map((x) => {
                const over = taskState(x, now) === "overdue";
                const lead = byId(db.leads, x.leadId);
                return (
                  <li key={x.id} className="flex items-start gap-2.5 rounded-lg px-3 py-2 hover:bg-subtle">
                    <button type="button" role="checkbox" aria-checked={false} aria-label={t.followUps.markDone} onClick={() => { toggleTask(x.id); toast(t.followUps.done); }} className="mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-line-2 bg-surface hover:border-ink" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm text-ink">{tx(x.title)}</div>
                      <div className="flex flex-wrap gap-x-2 text-xs text-muted">
                        <span className={cn("tnum", over && "font-medium text-bad")}>{over ? t.followUps.overdueBy(f.dur((now - x.due) / 60_000)) : f.time(x.due)}</span>
                        {lead && <Link href={`/leads/${lead.id}`} className="truncate hover:text-ink hover:underline">{tx(lead.name)}</Link>}
                      </div>
                    </div>
                    <AgentAvatar agent={byId(db.agents, x.agentId)} size={20} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card pad={false}>
          <div className="p-4 pb-2 sm:p-5 sm:pb-2"><CardHeader className="!mb-0" title={t.dashboard.upcomingViewings} icon="calendar" right={<ButtonLink href="/viewings" size="sm" variant="ghost">{t.common.viewAll}</ButtonLink>} /></div>
          {!d.week.length ? <p className="px-5 pb-5 pt-2 text-sm text-muted">{t.dashboard.upcomingEmpty}</p> : (
            <ul className="px-2 pb-2">
              {d.week.slice(0, 5).map((v) => {
                const p = byId(db.properties, v.propertyId);
                return (
                  <li key={v.id}>
                    <Link href={`/viewings?focus=${v.id}`} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-subtle">
                      <div className="tnum w-16 shrink-0 text-center leading-tight"><div className="text-sm font-semibold text-ink">{f.time(v.start)}</div><div className="truncate text-2xs text-muted">{f.dayName(v.start, now)}</div></div>
                      {p && <span className="h-9 w-12 shrink-0 overflow-hidden rounded-md ring-1 ring-line"><PropertyThumb p={p} /></span>}
                      <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{tx(byId(db.leads, v.leadId)?.name)}</div><div className="truncate text-xs text-muted">{tx(p?.title)}</div></div>
                      <AgentAvatar agent={byId(db.agents, v.agentId)} size={22} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title={t.dashboard.funnel} sub={t.dashboard.funnelSub} right={<ButtonLink href="/analytics" size="sm" variant="ghost">{t.nav.analytics}</ButtonLink>} />
          <Funnel rows={d.funnel.map((x) => ({ id: x.stage, label: t.stage[x.stage], value: x.count }))} format={f.num} stepLabel={(p) => p} />
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader title={t.dashboard.sources} sub={t.dashboard.sourcesSub} />
          <BarList rows={d.sources} format={f.num} empty={<p className="text-sm text-muted">{t.states.emptyTitle}</p>} />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title={t.dashboard.activity} sub={t.dashboard.activitySub} />
          <ColumnChart labels={d.weeks.map((w) => f.day(w))} format={f.num} series={[{ id: "views", label: t.analytics.sales.series.viewings, values: d.held, color: SERIES[1] }, { id: "won", label: t.analytics.sales.series.won, values: d.won, color: SERIES[2] }]} />
        </Card>
        <Card pad={false} className="lg:col-span-2">
          <div className="p-4 pb-2 sm:p-5 sm:pb-2"><CardHeader className="!mb-0" title={t.dashboard.team} sub={t.dashboard.last30} right={<ButtonLink href="/analytics?tab=agents" size="sm" variant="ghost">{t.common.viewAll}</ButtonLink>} /></div>
          <ul className="px-2 pb-2">
            {d.team.map((r) => (
              <li key={r.a.id} className="flex items-center gap-3 rounded-lg px-3 py-2">
                <span className="min-w-0 flex-1"><AgentChip id={r.a.id} size={26} /></span>
                <span className="tnum hidden text-xs text-muted sm:inline" title={t.analytics.agents.cols.active}>{r.active} <Icon name="users" size={12} className="inline align-[-1px]" /></span>
                <span className="tnum text-xs text-muted" title={t.analytics.agents.cols.held}>{r.views} <Icon name="eye" size={12} className="inline align-[-1px]" /></span>
                <span className="tnum w-20 text-right text-sm font-medium" title={t.analytics.agents.cols.commission}>{r.com ? f.moneyShort(r.com) : <span className="text-faint">{t.common.none}</span>}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card pad={false} className="mt-4">
        <div className="p-4 pb-2 sm:p-5 sm:pb-2"><CardHeader className="!mb-0" title={t.dashboard.recentLeads} icon="inbox" right={<ButtonLink href="/leads" size="sm" variant="ghost">{t.common.viewAll}</ButtonLink>} /></div>
        <ul className="divide-y divide-line">
          {d.recent.map((l) => (
            <li key={l.id}>
              <Link href={`/leads/${l.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 hover:bg-subtle/60 sm:px-5">
                <span className="min-w-0 flex-1 basis-48">
                  <span className="block truncate text-sm font-medium">{tx(l.name)}</span>
                  <span className="block truncate text-xs text-muted">{t.clientType[l.clientType]} · {L.need(l.req)}</span>
                </span>
                <span className="hidden w-36 truncate text-xs text-muted md:block">{t.source[l.source]}</span>
                <StageBadge stage={l.stage} />
                <span className="hidden w-32 sm:block"><AgentChip id={l.agentId} short /></span>
                <span className="tnum w-24 text-right text-xs text-muted">{f.rel(l.receivedAt, now)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
      <p className="mt-6 text-center text-xs text-faint">{t.app.demoLong}</p>
    </div>
  );
}

