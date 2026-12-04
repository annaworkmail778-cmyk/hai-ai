"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AGENTS, MANAGER, emp, project as projectOf } from "@/lib/demo/data";
import { fmtAMDShort, fmtLong, fmtMin, fmtNum, fmtPct, fmtTime, fmtWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { adsRows, deadlines, distribution, followUpState, inProject, inRange, isUnhandled, responseStats, sla, waitingMin } from "@/lib/metrics";
import { useDesk } from "@/lib/store";
import { NOW, rangeBounds, type RangeId } from "@/lib/time";
import type { EmployeeId, Lead } from "@/lib/types";
import { BarList } from "../charts";
import { PreviewGate, RangePicker } from "../controls";
import { Icon } from "../icons";
import { Badge, ButtonLink, CaptureMark, Card, CardHeader, Delta, EmptyState, FilterSelect, Kpi, Person, PageHeader, SlaBadge, SourceLabel, StatusBadge, cn, shortName, td, th } from "../ui";

export function OverviewView() {
  const { leads, project, spend, openLead } = useDesk();
  const [range, setRange] = useState<RangeId>("today");
  const [who, setWho] = useState<EmployeeId | "all">("all");
  const b = useMemo(() => rangeBounds(range), [range]);

  const m = useMemo(() => {
    const scoped = leads.filter((l) => inProject(l, project));
    const cur = scoped.filter((l) => inRange(l.receivedAt, b));
    const prev = scoped.filter((l) => inRange(l.receivedAt, { from: b.prevFrom, to: b.prevTo }));
    const rs = responseStats(cur);
    const rsPrev = responseStats(prev);
    const visits = scoped.filter((l) => l.visitBookedAt !== undefined && inRange(l.visitBookedAt, b)).length;
    const visitsPrev = scoped.filter((l) => l.visitBookedAt !== undefined && inRange(l.visitBookedAt, { from: b.prevFrom, to: b.prevTo })).length;
    const unhandled = scoped.filter(isUnhandled).sort((a, c) => a.receivedAt - c.receivedAt);
    const overdueFu = scoped
      .flatMap((l) => l.followUps.map((f) => ({ f, l })))
      .filter(({ f }) => followUpState(f) === "overdue")
      .sort((a, c) => a.f.due - c.f.due);
    const ads30 = rangeBounds("30d");
    const ads = adsRows(leads, spend, ads30, project);
    const adSpend = ads.paid.reduce((a, r) => a + r.spend, 0);
    const adLeads = ads.paid.reduce((a, r) => a + r.leads, 0);
    const adVisits = ads.paid.reduce((a, r) => a + r.visits, 0);
    return {
      scoped, cur, prev, rs, rsPrev, visits, visitsPrev, unhandled, overdueFu,
      contacted: cur.filter((l) => l.firstResponseAt !== undefined).length,
      contactedPrev: prev.filter((l) => l.firstResponseAt !== undefined).length,
      fresh: cur.filter((l) => l.status === "new").length,
      ads: { spend: adSpend, leads: adLeads, visits: adVisits, rows: ads.paid },
    };
  }, [leads, project, spend, b]);

  const dist = useMemo(() => distribution(m.cur.filter((l) => who === "all" || l.assignee === who)), [m.cur, who]);
  const distTotal = dist.reduce((a, d) => a + d.value, 0);
  const vs = range === "today" ? t.range.vsToday : t.range.vsPrev;
  const avg = m.rs.avg;

  return (
    <>
      <PageHeader
        title={t.overview.title}
        sub={<span className="tnum">{fmtLong(NOW)} · {fmtTime(NOW)} · {project === "all" ? t.shell.allProjects : projectOf(project).name}</span>}
        actions={<RangePicker value={range} onChange={setRange} />}
      />
      <PreviewGate kpis={6} cards={3}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Kpi label={t.overview.kpi.total} value={fmtNum(m.cur.length)} href="/leads" sub={<><Delta value={m.cur.length - m.prev.length} /> <span>{vs}</span></>} />
          <Kpi label={t.overview.kpi.new} value={fmtNum(m.fresh)} href="/leads?status=new" sub={t.overview.newSub} />
          <Kpi label={t.overview.kpi.contacted} value={fmtNum(m.contacted)} href="/leads" sub={<><Delta value={m.contacted - m.contactedPrev} /> <span>{vs}</span></>} />
          <Kpi label={t.overview.kpi.unhandled} value={fmtNum(m.unhandled.length)} tone={m.unhandled.length ? "bad" : undefined} alert={m.unhandled.length > 0} href="/leads?view=unhandled" sub={m.unhandled.length ? <span className="text-bad">{t.overview.unhandledSub} · oldest {fmtMin(waitingMin(m.unhandled[0]))}</span> : t.overview.allHandled} />
          <Kpi
            label={t.overview.kpi.avgResponse}
            value={avg === null ? t.common.none : fmtMin(avg)}
            tone={avg === null ? undefined : avg > 30 ? "bad" : avg > 15 ? "warn" : "ok"}
            href="/response"
            mark={<CaptureMark recorded="system" />}
            sub={<><span>{t.overview.avgSub}</span>{m.rsPrev.avg !== null && avg !== null && <Delta value={avg - m.rsPrev.avg} goodWhen="down" suffix=" min" />}</>}
          />
          <Kpi label={t.overview.kpi.visits} value={fmtNum(m.visits)} href="/leads?status=visit_scheduled" sub={<><Delta value={m.visits - m.visitsPrev} /> <span>{vs}</span></>} />
        </div>

        {/* Two columns on desktop; on phones the cards stack as alerts → distribution → recent → ads. */}
        <div className="mt-4 grid items-start gap-4 xl:grid-cols-3">
          <div className="contents xl:col-span-2 xl:block xl:space-y-4">
          <Card className="order-2">
            <CardHeader
              title={t.overview.distribution}
              sub={t.overview.distributionSub}
              right={<FilterSelect label="Employee" value={who} onChange={setWho} options={AGENTS.map((a) => ({ id: a.id, label: a.name }))} allLabel={t.overview.allEmployees} />}
            />
            {distTotal === 0 ? (
              <EmptyState icon="gauge" title={t.states.emptyResponse} text={t.states.emptyResponseText} />
            ) : (
              <>
                <BarList
                  labelWidth="w-20"
                  data={dist.map((d) => ({ id: d.id, label: `${d.label} min`, value: d.value, tone: d.tone, sub: fmtPct(d.value / distTotal), title: `${d.value} inquiries` }))}
                  format={fmtNum}
                />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs text-muted">
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-ok" />Within 15-min target</span>
                    <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#d99a2b]" />Late, before escalation</span>
                    <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-bad" />Over 30 min (escalated)</span>
                  </div>
                  <span className="tnum">{fmtPct((dist[0].value + dist[1].value) / distTotal)} within target · {distTotal} measured</span>
                </div>
              </>
            )}
          </Card>

          <Recent leads={m.scoped.slice(0, 8)} onOpen={openLead} />
          </div>
          <div className="contents xl:block xl:space-y-4">
          <Alerts unhandled={m.unhandled} overdue={m.overdueFu} onOpen={openLead} />
          <Card className="order-4">
            <CardHeader title={t.overview.ads} sub={t.overview.adsSub} right={<ButtonLink href="/advertising" size="sm" variant="ghost" iconRight="chevron">{t.shell.viewAll}</ButtonLink>} />
            {m.ads.spend === 0 && m.ads.leads === 0 ? (
              <EmptyState icon="megaphone" title={t.states.emptyAds} text={t.states.emptyAdsText} />
            ) : (
              <>
                <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line">
                  {[
                    { l: t.ads.kpi.spend, v: fmtAMDShort(m.ads.spend), r: "manual" as const },
                    { l: t.ads.kpi.leads, v: fmtNum(m.ads.leads), r: "system" as const },
                    { l: t.ads.kpi.cpl, v: m.ads.leads ? fmtAMDShort(m.ads.spend / m.ads.leads) : t.common.none },
                    { l: t.ads.kpi.visits, v: fmtNum(m.ads.visits), r: "system" as const },
                  ].map((x) => (
                    <div key={x.l} className="bg-surface p-3">
                      <dt className="flex items-center gap-1.5 text-xs text-muted">{x.l}{x.r && <CaptureMark recorded={x.r} />}</dt>
                      <dd className="tnum mt-1 text-lg font-semibold">{x.v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-4 text-xs font-medium uppercase tracking-wider text-faint">{t.ads.kpi.cpl}</div>
                <BarList
                  className="mt-2"
                  labelWidth="w-28 truncate"
                  data={m.ads.rows.filter((r) => r.leads).sort((a, c) => a.spend / a.leads - c.spend / c.leads).map((r) => ({ id: r.id, label: r.name.replace("Meta Lead Ads · ", "Meta · ").replace(" → website form", "").replace(" → DMs", ""), value: r.spend / r.leads, title: r.name }))}
                  format={fmtAMDShort}
                />
                <p className="mt-3 flex items-start gap-1.5 text-xs text-muted"><Icon name="pencil" size={13} className="mt-0.5 shrink-0" />{t.ads.manualFigure}: spend. <Icon name="bolt" size={13} className="ml-1 mt-0.5 shrink-0 text-info" />{t.ads.autoFigure}: inquiries, visits.</p>
              </>
            )}
          </Card>
          </div>
        </div>
      </PreviewGate>
    </>
  );
}

function Alerts({ unhandled, overdue, onOpen }: { unhandled: Lead[]; overdue: { f: Lead["followUps"][number]; l: Lead }[]; onOpen: (id: string) => void }) {
  const late = unhandled.filter((l) => waitingMin(l) >= 15);
  const approaching = unhandled.filter((l) => waitingMin(l) < 15);
  const total = unhandled.length + overdue.length;
  return (
    <Card className={cn("order-1", total > 0 && "border-bad/30")} pad={false}>
      <div className="p-4 pb-2 sm:p-5 sm:pb-2">
        <CardHeader className="mb-0" title={<span className="inline-flex items-center gap-2">{total > 0 && <span className="size-2 rounded-full bg-bad" />}{t.overview.alerts}</span>} sub={`${t.overview.alertsSub} · ${fmtTime(NOW)}`} />
      </div>
      {total === 0 ? (
        <EmptyState icon="check" title={t.states.emptyAlerts} text={t.states.emptyAlertsText} />
      ) : (
        <div className="divide-y divide-line">
          {late.length > 0 && (
            <AlertGroup title={t.overview.alertGroups.unhandled} count={late.length} tone="bad">
              {late.map((l) => {
                const s = sla(l);
                return (
                  <AlertRow key={l.id} onClick={() => onOpen(l.id)} dot="bg-bad" title={l.name} meta={`${emp(l.assignee)?.name ?? t.common.unassigned} · ${t.source[l.source]}`}>
                    <Badge tone={s.state === "overdue" ? "badSolid" : "bad"} icon="clock">{fmtMin(s.minutes)}</Badge>
                    <span className="mt-1 block text-xs text-bad">{s.state === "overdue" ? `${t.overview.escalated} ${MANAGER.name.split(" ")[0]}` : `${t.overview.escalatesIn} ${fmtMin(deadlines(l).escalation)}`}</span>
                  </AlertRow>
                );
              })}
            </AlertGroup>
          )}
          {approaching.length > 0 && (
            <AlertGroup title={t.overview.alertGroups.approaching} count={approaching.length} tone="warn">
              {approaching.map((l) => (
                <AlertRow key={l.id} onClick={() => onOpen(l.id)} dot="bg-warn" title={l.name} meta={`${emp(l.assignee)?.name ?? t.common.unassigned} · ${t.source[l.source]}`}>
                  <Badge tone="warn" icon="clock">{fmtMin(waitingMin(l))}</Badge>
                  <span className="mt-1 block text-xs text-warn">{t.overview.targetIn} {fmtMin(deadlines(l).target)}</span>
                </AlertRow>
              ))}
            </AlertGroup>
          )}
          {overdue.length > 0 && (
            <AlertGroup title={t.overview.alertGroups.overdueFollowUps} count={overdue.length} tone="bad" link={{ href: "/follow-ups", label: t.shell.viewAll }}>
              {overdue.slice(0, 4).map(({ f, l }) => (
                <AlertRow key={f.id} onClick={() => onOpen(l.id)} dot="bg-bad" title={l.name} meta={`${emp(f.by)?.name} · ${f.note}`}>
                  <span className="tnum block text-xs font-medium text-bad">{fmtMin((NOW - f.due) / 60000)}</span>
                  <span className="mt-0.5 block text-xs text-muted">{t.followUps.status.overdue.toLowerCase()}</span>
                </AlertRow>
              ))}
            </AlertGroup>
          )}
        </div>
      )}
    </Card>
  );
}

function AlertGroup({ title, count, tone, children, link }: { title: string; count: number; tone: "bad" | "warn"; children: React.ReactNode; link?: { href: string; label: string } }) {
  return (
    <section className="px-2 py-2 sm:px-3">
      <div className="flex items-center justify-between px-2 py-1.5">
        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
          {title}
          <span className={cn("tnum rounded-sm px-1.5 text-xs leading-5", tone === "bad" ? "bg-bad-soft text-bad" : "bg-warn-soft text-warn")}>{count}</span>
        </h3>
        {link && <Link href={link.href} className="text-xs font-medium text-ink-2 hover:underline">{link.label}</Link>}
      </div>
      <ul>{children}</ul>
    </section>
  );
}
function AlertRow({ title, meta, dot, children, onClick }: { title: string; meta: string; dot: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-start gap-3 rounded-md px-2 py-2 text-left hover:bg-subtle">
        <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", dot)} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-medium text-ink">{title}</span>
          <span className="block truncate text-sm text-muted">{meta}</span>
        </span>
        <span className="shrink-0 text-right">{children}</span>
      </button>
    </li>
  );
}

function Recent({ leads, onOpen }: { leads: Lead[]; onOpen: (id: string) => void }) {
  return (
    <Card className="order-3" pad={false}>
      <div className="p-4 pb-0 sm:p-5 sm:pb-0">
        <CardHeader title={t.overview.recent} sub={t.overview.recentSub} right={<ButtonLink href="/leads" size="sm" variant="ghost" iconRight="chevron">{t.shell.viewAll}</ButtonLink>} />
      </div>
      {leads.length === 0 ? (
        <EmptyState title={t.states.emptyOverviewTitle} text={t.states.emptyOverviewText} />
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[600px] text-base">
              <thead className="border-y border-line bg-canvas">
                <tr>
                  <th className={th}>{t.leads.cols.name} · {t.lead.contact}</th>
                  <th className={th}>{t.leads.cols.source}</th>
                  <th className={cn(th, "hidden 2xl:table-cell")}>{t.leads.cols.assignee}</th>
                  <th className={th}>{t.leads.cols.status}</th>
                  <th className={cn(th, "text-right")}>{t.leads.cols.received}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {leads.map((l) => (
                  <tr key={l.id} onClick={() => onOpen(l.id)} className="cursor-pointer hover:bg-canvas">
                    <td className={td}>
                      <button type="button" onClick={(e) => { e.stopPropagation(); onOpen(l.id); }} className="text-left font-medium whitespace-nowrap text-ink hover:underline">{l.name}</button>
                      <div className="tnum text-xs whitespace-nowrap text-muted">{l.phone}</div>
                    </td>
                    <td className={td}>
                      <SourceLabel source={l.source} capture={l.capture} />
                      <div className="pl-[18px] text-xs whitespace-nowrap text-muted">{projectOf(l.project).name}</div>
                    </td>
                    <td className={cn(td, "hidden whitespace-nowrap 2xl:table-cell")}><Person id={l.assignee} short /></td>
                    <td className={td}>
                      <StatusBadge status={l.status} />
                      <div className="mt-1 text-xs whitespace-nowrap text-muted 2xl:hidden">{l.assignee ? shortName(l.assignee) : t.common.unassigned}</div>
                    </td>
                    <td className={cn(td, "whitespace-nowrap text-right")}>
                      <div className="tnum text-sm text-ink">{fmtWhen(l.receivedAt)}</div>
                      <div className="mt-0.5"><SlaBadge lead={l} mini /></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="divide-y divide-line border-t border-line md:hidden">
            {leads.map((l) => <LeadCardRow key={l.id} lead={l} onOpen={onOpen} />)}
          </ul>
        </>
      )}
    </Card>
  );
}

/** Compact lead row for phones. */
export function LeadCardRow({ lead: l, onOpen }: { lead: Lead; onOpen: (id: string) => void }) {
  return (
    <li>
      <button type="button" onClick={() => onOpen(l.id)} className="w-full px-4 py-3 text-left active:bg-canvas">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-base font-medium text-ink">{l.name}</div>
            <div className="tnum mt-0.5 truncate text-sm text-muted">{l.phone} · {t.source[l.source]}</div>
          </div>
          <span className="tnum shrink-0 text-sm text-muted">{fmtWhen(l.receivedAt)}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusBadge status={l.status} />
          <SlaBadge lead={l} compact />
          <span className="ml-auto truncate text-xs text-muted">{emp(l.assignee)?.name ?? t.common.unassigned}</span>
        </div>
      </button>
    </li>
  );
}
