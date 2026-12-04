"use client";
import { useMemo, useState, type ReactNode } from "react";
import { AGENTS, COMPANY, MANAGER, OWNER, PROJECTS, emp } from "@/lib/demo/data";
import { fmtAMD, fmtAMDShort, fmtDay, fmtLong, fmtMin, fmtNum, fmtPct, fmtTime, fmtWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { adsRows, distribution, employeeRows, followUpState, inProject, inRange, isUnhandled, responseStats, waitingMin } from "@/lib/metrics";
import { useDesk } from "@/lib/store";
import { NOW, rangeBounds } from "@/lib/time";
import { SOURCES, type Lead } from "@/lib/types";
import { BarList } from "../charts";
import { PreviewGate } from "../controls";
import { Icon } from "../icons";
import { Button, Card, EmptyState, PageHeader, cn, td, th } from "../ui";

type ReportId = "owner" | "daily" | "weekly" | "response" | "employee" | "advertising";
const LIST: { id: ReportId; icon: "send" | "file" | "gauge" | "users" | "megaphone"; title: string; sub: string }[] = [
  { id: "owner", icon: "send", title: t.reports.ownerTitle, sub: t.reports.ownerSub },
  { id: "daily", icon: "file", title: t.reports.types.daily, sub: t.reports.typeSub.daily },
  { id: "weekly", icon: "file", title: t.reports.types.weekly, sub: t.reports.typeSub.weekly },
  { id: "response", icon: "gauge", title: t.reports.types.response, sub: t.reports.typeSub.response },
  { id: "employee", icon: "users", title: t.reports.types.employee, sub: t.reports.typeSub.employee },
  { id: "advertising", icon: "megaphone", title: t.reports.types.advertising, sub: t.reports.typeSub.advertising },
];

export function ReportsView() {
  const { leads, project } = useDesk();
  const [id, setId] = useState<ReportId>("owner");
  const scoped = useMemo(() => leads.filter((l) => inProject(l, project)), [leads, project]);
  const current = LIST.find((r) => r.id === id)!;

  return (
    <>
      <PageHeader title={t.reports.title} sub={t.reports.sub} actions={id !== "owner" && <Button icon="printer" onClick={() => window.print()} className="no-print">{t.common.print}</Button>} />
      <PreviewGate cards={2}>
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <nav aria-label={t.reports.title} className="no-print min-w-0">
            <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:block lg:space-y-1 lg:px-0">
              {LIST.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setId(r.id)}
                  aria-current={id === r.id ? "true" : undefined}
                  className={cn(
                    "flex shrink-0 items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors lg:w-full",
                    id === r.id ? "border-line bg-surface shadow-card" : "border-transparent hover:bg-surface/70",
                  )}
                >
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-md", r.id === "owner" ? "bg-accent-soft text-accent-ink" : "bg-subtle text-muted")}><Icon name={r.icon} size={16} /></span>
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap text-base font-medium text-ink lg:whitespace-normal">{r.title}</span>
                    <span className="hidden text-sm text-muted lg:block">{r.sub}</span>
                  </span>
                </button>
              ))}
            </div>
          </nav>

          <div className="min-w-0">
            {scoped.length === 0 ? (
              <Card><EmptyState icon="file" title={t.states.emptyOverviewTitle} text="Reports fill in automatically once inquiries arrive." /></Card>
            ) : id === "owner" ? (
              <OwnerReport leads={scoped} />
            ) : (
              <Doc title={current.title} period={periodFor(id)} project={project === "all" ? t.shell.allProjects : PROJECTS.find((p) => p.id === project)!.name}>
                {id === "daily" && <Daily leads={scoped} />}
                {id === "weekly" && <Weekly leads={scoped} />}
                {id === "response" && <ResponseReport leads={scoped} />}
                {id === "employee" && <EmployeeReport leads={scoped} />}
                {id === "advertising" && <AdsReport />}
              </Doc>
            )}
          </div>
        </div>
      </PreviewGate>
    </>
  );
}

function periodFor(id: ReportId) {
  const r = id === "daily" ? "today" : id === "advertising" ? "30d" : "7d";
  const b = rangeBounds(r);
  return r === "today" ? fmtLong(NOW) : `${fmtDay(b.from)} – ${fmtDay(b.to - 1)} 2026`;
}

function Doc({ title, period, project, children }: { title: string; period: string; project: string; children: ReactNode }) {
  return (
    <Card className="p-5 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
        <div>
          <div className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted">{COMPANY.name} · {project}</div>
          <h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
          <p className="tnum mt-1 text-sm text-muted">{t.reports.period}: {period}</p>
        </div>
        <div className="tnum text-right text-xs text-muted">
          {t.reports.generated} {fmtWhen(NOW)}
          <div className="mt-1"><span className="rounded-sm border border-dashed border-warn/50 bg-warn-soft px-1.5 py-0.5 font-semibold uppercase tracking-wider text-warn">{t.app.demo}</span></div>
        </div>
      </header>
      <div className="space-y-7 pt-6">{children}</div>
    </Card>
  );
}
const H = ({ children }: { children: ReactNode }) => <h3 className="mb-3 text-md font-semibold">{children}</h3>;
function Stats({ items }: { items: { label: string; value: string; note?: ReactNode; tone?: "bad" | "ok" | "warn" }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-4">
      {items.map((s) => (
        <div key={s.label} className="bg-surface p-3">
          <dt className="text-xs text-muted">{s.label}</dt>
          <dd className={cn("tnum mt-1 text-lg font-semibold", s.tone === "bad" ? "text-bad" : s.tone === "warn" ? "text-warn" : "text-ink")}>{s.value}</dd>
          {s.note && <dd className="mt-0.5 text-xs text-muted">{s.note}</dd>}
        </div>
      ))}
    </dl>
  );
}
const toneFor = (avg: number | null) => (avg === null ? undefined : avg > 30 ? "bad" : avg > 15 ? "warn" : "ok");

function Daily({ leads }: { leads: Lead[] }) {
  const b = rangeBounds("today");
  const cur = leads.filter((l) => inRange(l.receivedAt, b));
  const rs = responseStats(cur);
  const un = leads.filter(isUnhandled);
  const visits = leads.filter((l) => l.visitBookedAt !== undefined && inRange(l.visitBookedAt, b));
  return (
    <>
      <section>
        <H>Today at a glance</H>
        <Stats items={[
          { label: t.overview.kpi.total, value: fmtNum(cur.length) },
          { label: t.overview.kpi.contacted, value: fmtNum(cur.filter((l) => l.firstResponseAt).length) },
          { label: t.overview.kpi.avgResponse, value: fmtMin(rs.avg), tone: toneFor(rs.avg), note: "System-recorded" },
          { label: t.overview.kpi.visits, value: fmtNum(visits.length) },
        ]} />
      </section>
      <section>
        <H>Inquiries by source</H>
        <BarList data={SOURCES.map((s) => ({ id: s, label: t.source[s], value: cur.filter((l) => l.source === s).length })).filter((d) => d.value)} format={fmtNum} labelWidth="w-32" />
      </section>
      <section>
        <H>Not yet contacted ({un.length})</H>
        {un.length === 0 ? <p className="text-sm text-muted">{t.states.emptyAlerts}.</p> : (
          <ul className="divide-y divide-line rounded-md border border-line">
            {un.map((l) => (
              <li key={l.id} className="tnum flex items-center justify-between gap-3 px-3 py-2 text-sm">
                <span className="min-w-0 truncate"><b className="font-medium">{l.name}</b> · {emp(l.assignee)?.name ?? t.common.unassigned}</span>
                <span className={cn("shrink-0", waitingMin(l) > 15 ? "font-medium text-bad" : "text-warn")}>{t.overview.waitingFor} {fmtMin(waitingMin(l))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <H>Visits booked today</H>
        <ul className="space-y-1.5 text-sm">
          {visits.map((l) => <li key={l.id} className="tnum">{l.name} · {fmtWhen(l.visitAt!)} · {emp(l.assignee)?.name}</li>)}
          {visits.length === 0 && <li className="text-muted">None</li>}
        </ul>
      </section>
    </>
  );
}

function Weekly({ leads }: { leads: Lead[] }) {
  const b = rangeBounds("7d");
  const cur = leads.filter((l) => inRange(l.receivedAt, b));
  const prev = leads.filter((l) => inRange(l.receivedAt, { from: b.prevFrom, to: b.prevTo }));
  const rs = responseStats(cur), rp = responseStats(prev);
  const v = (ls: Lead[]) => ls.filter((l) => l.visitBookedAt).length;
  const lost = cur.filter((l) => l.status === "lost");
  const delta = (a: number, c: number) => `${a - c >= 0 ? "+" : "−"}${Math.abs(a - c)} vs previous week`;
  return (
    <>
      <section>
        <H>The week in numbers</H>
        <Stats items={[
          { label: t.overview.kpi.total, value: fmtNum(cur.length), note: delta(cur.length, prev.length) },
          { label: t.response.kpi.within15, value: rs.within15 === null ? "—" : fmtPct(rs.within15), note: rp.within15 !== null && rs.within15 !== null ? `${Math.round((rs.within15 - rp.within15) * 100)} pts vs previous week` : undefined },
          { label: t.overview.kpi.visits, value: fmtNum(v(cur)), note: delta(v(cur), v(prev)) },
          { label: t.status.lost, value: fmtNum(lost.length), note: `${lost.filter((l) => l.lostReason === "Not contacted").length} never contacted`, tone: lost.some((l) => l.lostReason === "Not contacted") ? "bad" : undefined },
        ]} />
      </section>
      <section>
        <H>By project</H>
        <table className="tnum w-full text-sm">
          <thead className="border-b border-line"><tr><th className={th}>Project</th><th className={cn(th, "text-right")}>Inquiries</th><th className={cn(th, "text-right")}>Avg response</th><th className={cn(th, "text-right")}>Visits</th></tr></thead>
          <tbody className="divide-y divide-line">
            {PROJECTS.map((p) => {
              const ls = cur.filter((l) => l.project === p.id);
              if (!ls.length) return null;
              return <tr key={p.id}><td className={td}>{p.name}</td><td className={cn(td, "text-right")}>{ls.length}</td><td className={cn(td, "text-right")}>{fmtMin(responseStats(ls).avg)}</td><td className={cn(td, "text-right")}>{v(ls)}</td></tr>;
            })}
          </tbody>
        </table>
      </section>
      <section>
        <H>Why inquiries were lost</H>
        <BarList data={[...new Set(lost.map((l) => l.lostReason!))].map((r) => ({ id: r, label: r, value: lost.filter((l) => l.lostReason === r).length, tone: r === "Not contacted" ? ("bad" as const) : ("ink" as const) }))} format={fmtNum} labelWidth="w-44" />
      </section>
    </>
  );
}

function ResponseReport({ leads }: { leads: Lead[] }) {
  const b = rangeBounds("7d");
  const cur = leads.filter((l) => inRange(l.receivedAt, b));
  const rs = responseStats(cur);
  const dist = distribution(cur);
  const total = dist.reduce((a, d) => a + d.value, 0) || 1;
  const slow = cur.filter((l) => l.capture === "system" && l.responseMin !== undefined).sort((a, c) => c.responseMin! - a.responseMin!).slice(0, 5);
  return (
    <>
      <section>
        <H>First response, system-recorded</H>
        <Stats items={[
          { label: t.response.kpi.avg, value: fmtMin(rs.avg), tone: toneFor(rs.avg) },
          { label: t.response.kpi.median, value: fmtMin(rs.median) },
          { label: t.response.kpi.within15, value: rs.within15 === null ? "—" : fmtPct(rs.within15) },
          { label: t.response.kpi.over30, value: fmtNum(rs.over30), tone: rs.over30 ? "bad" : undefined, note: `+ ${rs.noContact} never contacted` },
        ]} />
        <p className="mt-2 text-xs text-muted">{rs.selfReported} self-reported times (calls, walk-ins, DMs) are excluded.</p>
      </section>
      <section>
        <H>Distribution</H>
        <BarList data={dist.map((d) => ({ id: d.id, label: `${d.label} min`, value: d.value, tone: d.tone, sub: fmtPct(d.value / total) }))} format={fmtNum} labelWidth="w-20" />
      </section>
      <section>
        <H>Slowest first responses</H>
        <table className="tnum w-full text-sm">
          <thead className="border-b border-line"><tr><th className={th}>Lead</th><th className={th}>Agent</th><th className={th}>Received</th><th className={cn(th, "text-right")}>Response</th></tr></thead>
          <tbody className="divide-y divide-line">
            {slow.map((l) => <tr key={l.id}><td className={td}>{l.name}</td><td className={td}>{emp(l.assignee)?.name}</td><td className={td}>{fmtWhen(l.receivedAt)}</td><td className={cn(td, "text-right font-medium text-bad")}>{fmtMin(l.responseMin)}</td></tr>)}
          </tbody>
        </table>
      </section>
    </>
  );
}

function EmployeeReport({ leads }: { leads: Lead[] }) {
  const b = rangeBounds("7d");
  const cur = leads.filter((l) => inRange(l.receivedAt, b));
  const rows = employeeRows(cur, AGENTS.map((a) => a.id));
  return (
    <section>
      <H>Per person, last 7 days</H>
      <div className="overflow-x-auto">
        <table className="tnum w-full min-w-[640px] text-sm">
          <thead className="border-b border-line"><tr><th className={th}>Employee</th><th className={cn(th, "text-right")}>Assigned</th><th className={cn(th, "text-right")}>Avg response</th><th className={cn(th, "text-right")}>Within 15</th><th className={cn(th, "text-right")}>Visits booked</th><th className={cn(th, "text-right")}>Overdue follow-ups</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const mine = leads.filter((l) => l.assignee === r.id);
              return (
                <tr key={r.id}>
                  <td className={td}>{emp(r.id)?.name}</td>
                  <td className={cn(td, "text-right")}>{r.assigned}</td>
                  <td className={cn(td, "text-right", toneFor(r.avg) === "bad" ? "text-bad" : toneFor(r.avg) === "warn" ? "text-warn" : "")}>{fmtMin(r.avg)}</td>
                  <td className={cn(td, "text-right")}>{r.within15 === null ? "—" : fmtPct(r.within15)}</td>
                  <td className={cn(td, "text-right")}>{cur.filter((l) => l.assignee === r.id && l.visitBookedAt).length}</td>
                  <td className={cn(td, "text-right")}>{mine.flatMap((l) => l.followUps).filter((f) => followUpState(f) === "overdue").length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Response times are system-recorded only. Use this table in the weekly review, not as a ranking: one slow day can move an average.</p>
    </section>
  );
}

function AdsReport() {
  const { leads, spend, project } = useDesk();
  const b = rangeBounds("30d");
  const { paid } = adsRows(leads, spend, b, project);
  const s = paid.reduce((a, r) => a + r.spend, 0), l = paid.reduce((a, r) => a + r.leads, 0), v = paid.reduce((a, r) => a + r.visits, 0);
  return (
    <>
      <section>
        <H>Spend and results</H>
        <Stats items={[
          { label: t.ads.kpi.spend, value: fmtAMDShort(s), note: t.ads.manualFigure },
          { label: t.ads.kpi.leads, value: fmtNum(l), note: t.ads.autoFigure },
          { label: t.ads.kpi.cpl, value: l ? fmtAMDShort(s / l) : "—" },
          { label: t.ads.kpi.cpv, value: v ? fmtAMDShort(s / v) : "—", note: `${v} visits` },
        ]} />
      </section>
      <section>
        <H>By campaign</H>
        <div className="overflow-x-auto">
          <table className="tnum w-full min-w-[560px] text-sm">
            <thead className="border-b border-line"><tr><th className={th}>Campaign</th><th className={cn(th, "text-right")}>Spend</th><th className={cn(th, "text-right")}>Inquiries</th><th className={cn(th, "text-right")}>Per inquiry</th><th className={cn(th, "text-right")}>Per visit</th></tr></thead>
            <tbody className="divide-y divide-line">
              {paid.map((r) => <tr key={r.id}><td className={td}>{r.name}</td><td className={cn(td, "text-right")}>{fmtAMD(r.spend)}</td><td className={cn(td, "text-right")}>{r.leads}</td><td className={cn(td, "text-right")}>{r.leads ? fmtAMD(r.spend / r.leads) : "—"}</td><td className={cn(td, "text-right")}>{r.visits ? fmtAMD(r.spend / r.visits) : "—"}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/** The 19:00 owner message, rendered as a plain chat message preview. */
function OwnerReport({ leads }: { leads: Lead[] }) {
  const { spend, project } = useDesk();
  const b = rangeBounds("today");
  const cur = leads.filter((l) => inRange(l.receivedAt, b));
  const rs = responseStats(cur);
  const un = leads.filter(isUnhandled);
  const over = cur.filter((l) => l.capture === "system" && (l.responseMin ?? 0) > 30);
  const visits = leads.filter((l) => l.visitBookedAt !== undefined && inRange(l.visitBookedAt, b)).length;
  const overdue = leads.flatMap((l) => l.followUps).filter((f) => followUpState(f) === "overdue").length;
  const week = adsRows(leads, spend, { from: rangeBounds("7d").from, to: b.to }, project).paid;
  const ws = week.reduce((a, r) => a + r.spend, 0), wl = week.reduce((a, r) => a + r.leads, 0), wv = week.reduce((a, r) => a + r.visits, 0);
  const bySource = SOURCES.map((s) => [t.source[s], cur.filter((l) => l.source === s).length] as const).filter(([, n]) => n);
  const worst = [...un].sort((a, c) => a.receivedAt - c.receivedAt)[0];

  const lines: { text: ReactNode; tone?: "bad" }[] = [
    { text: <><b>Inquiries today: {cur.length}</b> ({bySource.map(([s, n]) => `${s} ${n}`).join(", ")})</> },
    { text: <>Contacted: {cur.filter((l) => l.firstResponseAt).length} · not contacted yet: {un.length}</>, tone: un.length ? "bad" : undefined },
    { text: <>Average first response: {fmtMin(rs.avg)} (target 15 min)</> },
    { text: <>Over 30 minutes: {over.length}{over.length ? ` (${[...new Set(over.map((l) => emp(l.assignee)?.name.split(" ")[0]))].join(", ")})` : ""}</>, tone: over.length ? "bad" : undefined },
    { text: <>Site visits booked: {visits}</> },
    { text: <>Follow-ups overdue: {overdue}</>, tone: overdue ? "bad" : undefined },
    { text: <>Ads, last 7 days: {fmtAMD(ws)} → {wl} inquiries, {wv} visits ({wl ? fmtAMDShort(ws / wl) : "—"} per inquiry)</> },
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-md font-semibold">{t.reports.ownerTitle}</h2>
            <p className="text-sm text-muted">{t.reports.ownerTo} {OWNER.name} {t.reports.ownerVia} · 19:00</p>
          </div>
          <span className="tnum rounded-sm bg-subtle px-2 py-1 text-xs text-muted">Figures as of {fmtTime(NOW)}</span>
        </div>
        <div className="rounded-lg bg-[#eef1f5] p-3 sm:p-5">
          <div className="max-w-lg rounded-lg rounded-tl-sm border border-line bg-surface p-4 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="grid size-6 place-items-center rounded-md bg-ink text-[11px] font-bold text-white">R</span>
              RISEUP Revenue Desk
            </div>
            <p className="mt-3 text-base font-semibold">{COMPANY.name} · {fmtLong(NOW).split(",").slice(0, 2).join(",")}</p>
            <ul className="tnum mt-2 space-y-1.5 text-base leading-6">
              {lines.map((l, i) => (
                <li key={i} className={cn("flex gap-2", l.tone === "bad" && "text-bad")}>
                  <span className={cn("mt-2.5 size-1.5 shrink-0 rounded-full", l.tone === "bad" ? "bg-bad" : "bg-faint")} />
                  <span>{l.text}</span>
                </li>
              ))}
            </ul>
            {worst && (
              <p className="mt-3 rounded-md bg-bad-soft px-3 py-2 text-sm text-bad">
                <b>Needs you:</b> {worst.name} has waited {fmtMin(waitingMin(worst))} for first contact{worst.escalatedAt ? `; escalated to ${MANAGER.name.split(" ")[0]}` : ""}.
              </p>
            )}
            <p className="mt-3 text-sm text-info underline underline-offset-2">Open Revenue Desk</p>
            <p className="tnum mt-2 text-right text-xs text-faint">19:00</p>
          </div>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-muted"><Icon name="info" size={13} className="mt-0.5 shrink-0" />{t.reports.ownerNotConnected}</p>
      </Card>
      <Card>
        <h3 className="text-md font-semibold">Delivery</h3>
        <dl className="mt-3 space-y-3 text-sm">
          <div><dt className="text-muted">Schedule</dt><dd className="mt-0.5">Every working day, 19:00</dd></div>
          <div><dt className="text-muted">Recipients</dt><dd className="mt-0.5">{OWNER.name} ({t.roles.owner})<br />{MANAGER.name} ({t.roles.manager})</dd></div>
          <div><dt className="text-muted">Channel</dt><dd className="mt-0.5">Telegram, email as fallback</dd></div>
          <div><dt className="text-muted">Content</dt><dd className="mt-0.5">Today&apos;s numbers, what still needs action, and 7-day ad results. No buyer phone numbers.</dd></div>
        </dl>
        <p className="mt-4 text-xs text-muted">Change the schedule in Settings → Notifications.</p>
      </Card>
    </div>
  );
}
