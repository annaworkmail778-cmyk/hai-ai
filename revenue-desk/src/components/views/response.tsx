"use client";
import { useMemo, useState } from "react";
import { AGENTS, emp } from "@/lib/demo/data";
import { fmtDay, fmtMin, fmtNum, fmtPct, fmtWeekday } from "@/lib/format";
import { t } from "@/lib/i18n";
import { employeeRows, inProject, inRange, responseStats, responseTrend } from "@/lib/metrics";
import { useDesk } from "@/lib/store";
import { DAY, TODAY, rangeBounds, type RangeId } from "@/lib/time";
import { LineChart } from "../charts";
import { PreviewGate, RangePicker } from "../controls";
import { Icon } from "../icons";
import { Card, CardHeader, EmptyState, Kpi, PageHeader, Person, Segmented, Toggle, cn, td, th } from "../ui";

type SortKey = "assigned" | "measured" | "avg" | "median" | "within15" | "over30" | "unhandled" | "selfReported";

export function ResponseView() {
  const { leads, project } = useDesk();
  const [range, setRange] = useState<RangeId>("7d");
  const [manual, setManual] = useState(false);
  const [unit, setUnit] = useState<"day" | "week">("day");
  const [metric, setMetric] = useState<"median" | "within15">("median");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "avg", dir: -1 });

  const scoped = useMemo(() => leads.filter((l) => inProject(l, project)), [leads, project]);
  const b = useMemo(() => rangeBounds(range), [range]);
  const cur = useMemo(() => scoped.filter((l) => inRange(l.receivedAt, b)), [scoped, b]);
  const st = responseStats(cur, manual);
  const prev = responseStats(scoped.filter((l) => inRange(l.receivedAt, { from: b.prevFrom, to: b.prevTo })), manual);

  const trend = useMemo(() => {
    const end = TODAY + DAY;
    const from = unit === "day" ? Math.min(b.from, end - 14 * DAY) : end - 8 * 7 * DAY;
    return responseTrend(scoped, from, end, unit, manual);
  }, [scoped, b.from, unit, manual]);

  const rows = useMemo(() => {
    const r = employeeRows(cur, AGENTS.map((a) => a.id), manual);
    const v = (x: (typeof r)[number]) => (x[sort.key] ?? -1) as number;
    return r.sort((a, c) => (v(a) - v(c)) * sort.dir);
  }, [cur, manual, sort]);

  const head = (key: SortKey, label: string, right = true) => (
    <th className={cn(th, right && "text-right")} aria-sort={sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : -1 }))} className={cn("inline-flex items-center gap-1 hover:text-ink", sort.key === key && "text-ink")}>
        {label}
        <Icon name={sort.key === key ? (sort.dir === 1 ? "chevronDown" : "chevronDown") : "sort"} size={12} className={cn(sort.key === key && sort.dir === 1 && "rotate-180")} />
      </button>
    </th>
  );

  return (
    <>
      <PageHeader
        title={t.response.title}
        sub={t.response.sub}
        actions={
          <>
            <label className="inline-flex h-9 items-center gap-2 rounded-md border border-line-2 bg-surface px-3 text-sm text-ink-2 shadow-xs">
              <Toggle on={manual} onChange={setManual} label={t.response.includeManual} />
              <span>{t.response.includeManual}</span>
            </label>
            <RangePicker value={range} onChange={setRange} />
          </>
        }
      />
      <PreviewGate kpis={4} cards={2}>
        <Card className="mb-4">
          <div className="grid gap-5 md:grid-cols-[1.2fr_1fr_1fr]">
            <div>
              <h2 className="text-md font-semibold">{t.response.howTitle}</h2>
              <p className="mt-1.5 text-sm text-muted">{t.response.howText}</p>
              <p className="mt-2 text-sm font-medium text-ink-2">{t.sla.target}</p>
            </div>
            <MeasureList recorded="system" title={t.capture.system} items={t.response.systemList} />
            <MeasureList recorded="manual" title={`${t.capture.manual} · ${manual ? "included" : "excluded"}`} items={t.response.manualList} />
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Kpi label={t.response.kpi.avg} value={fmtMin(st.avg)} tone={st.avg === null ? undefined : st.avg > 30 ? "bad" : st.avg > 15 ? "warn" : "ok"} sub={prev.avg !== null && st.avg !== null ? <DeltaMin value={st.avg - prev.avg} /> : `${st.measured} ${t.response.kpi.measured}`} />
          <Kpi label={t.response.kpi.median} value={fmtMin(st.median)} tone={st.median === null ? undefined : st.median > 15 ? "warn" : "ok"} sub={`${fmtNum(st.measured)} ${t.response.kpi.measured}`} />
          <Kpi label={t.response.kpi.within15} value={st.within15 === null ? t.common.none : fmtPct(st.within15)} tone={st.within15 === null ? undefined : st.within15 < 0.6 ? "warn" : "ok"} sub={prev.within15 !== null && st.within15 !== null ? <DeltaPts value={(st.within15 - prev.within15) * 100} /> : undefined} />
          <Kpi label={t.response.kpi.over30} value={fmtNum(st.over30)} tone={st.over30 ? "bad" : undefined} sub={<span className={st.noContact ? "text-bad" : ""}>+ {st.noContact} {t.response.kpi.noContact}</span>} />
        </div>

        <Card className="mt-4">
          <CardHeader
            title={t.response.trend}
            sub={`${metric === "median" ? t.response.metricMedian : t.response.metricWithin} · ${unit === "day" ? t.response.daily : t.response.weekly}${manual ? "" : ` · ${t.capture.system}`}`}
            right={
              <div className="flex flex-wrap gap-2">
                <Segmented size="sm" label="Metric" value={metric} onChange={setMetric} items={[{ id: "median", label: t.response.metricMedian }, { id: "within15", label: t.response.metricWithin }]} />
                <Segmented size="sm" label="Granularity" value={unit} onChange={setUnit} items={[{ id: "day", label: t.response.daily }, { id: "week", label: t.response.weekly }]} />
              </div>
            }
          />
          {trend.every((p) => p.n === 0) ? (
            <EmptyState icon="gauge" title={t.states.emptyResponse} text={t.states.emptyResponseText} />
          ) : (
            <LineChart
              label={`${t.response.trend}: ${metric === "median" ? t.response.metricMedian : t.response.metricWithin}`}
              points={trend.map((p) => ({
                x: unit === "day" ? fmtDay(p.start) : fmtDay(p.start),
                xLong: unit === "day" ? fmtWeekday(p.start) : `${t.ads.week} ${fmtDay(p.start)}`,
                y: metric === "median" ? p.median : p.within15 === null ? null : p.within15 * 100,
                n: p.n,
              }))}
              format={metric === "median" ? (n) => `${Math.round(n)}m` : (n) => `${Math.round(n)}%`}
              target={metric === "median" ? 15 : 80}
              targetLabel={metric === "median" ? "Target 15 min" : "Goal 80%"}
              goodWhen={metric === "median" ? "below" : "above"}
              yMax={metric === "within15" ? 100 : undefined}
            />
          )}
        </Card>

        <Card className="mt-4" pad={false}>
          <div className="p-4 pb-0 sm:p-5 sm:pb-0">
            <CardHeader title={t.response.byEmployee} sub={t.response.byEmployeeSub} />
          </div>
          {cur.length === 0 ? (
            <EmptyState className="border-t border-line" title={t.states.emptyOverviewTitle} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-base [&_th]:px-2.5 [&_td]:px-2.5">
                <thead className="border-y border-line bg-canvas">
                  <tr>
                    <th className={th}>{t.response.cols.employee}</th>
                    {head("assigned", t.response.cols.assigned)}
                    {head("measured", t.response.cols.measured)}
                    {head("avg", t.response.cols.avg)}
                    {head("median", t.response.cols.median)}
                    {head("within15", t.response.cols.within15)}
                    {head("over30", t.response.cols.over30)}
                    {head("unhandled", t.response.cols.unhandled)}
                    {head("selfReported", t.response.cols.selfReported)}
                  </tr>
                </thead>
                <tbody className="tnum divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className={td}><Person id={r.id} sub={emp(r.id)?.projects.length === 2 ? "Both projects" : emp(r.id)?.projects[0] === "central" ? "Central Residence" : "Green Hills"} /></td>
                      <td className={cn(td, "text-right")}>{r.assigned}</td>
                      <td className={cn(td, "text-right text-muted")}>{r.measured}</td>
                      <td className={cn(td, "text-right font-medium", r.avg !== null && r.avg > 30 ? "text-bad" : r.avg !== null && r.avg > 15 ? "text-warn" : "text-ink")}>{fmtMin(r.avg)}</td>
                      <td className={cn(td, "text-right")}>{fmtMin(r.median)}</td>
                      <td className={cn(td, "text-right")}>
                        <span className="inline-flex items-center gap-2">
                          <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-subtle 2xl:block"><span className={cn("block h-full rounded-full", (r.within15 ?? 0) >= 0.7 ? "bg-ok" : (r.within15 ?? 0) >= 0.5 ? "bg-[#d99a2b]" : "bg-bad")} style={{ width: `${(r.within15 ?? 0) * 100}%` }} /></span>
                          {r.within15 === null ? t.common.none : fmtPct(r.within15)}
                        </span>
                      </td>
                      <td className={cn(td, "text-right", r.over30 > 0 && "text-bad")}>{r.over30}{r.noContact > 0 && <span className="ml-1 text-xs text-bad">+{r.noContact} none</span>}</td>
                      <td className={cn(td, "text-right", r.unhandled > 0 && "font-semibold text-bad")}>{r.unhandled}</td>
                      <td className={cn(td, "text-right text-muted")}>
                        <span className="inline-flex items-center gap-1"><Icon name="pencil" size={12} />{r.selfReported}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </PreviewGate>
    </>
  );
}

function MeasureList({ recorded, title, items }: { recorded: "system" | "manual"; title: string; items: string[] }) {
  const sys = recorded === "system";
  return (
    <div className={cn("rounded-md border p-3", sys ? "border-info/20 bg-info-soft/50" : "border-line bg-canvas")}>
      <div className={cn("flex items-center gap-1.5 text-sm font-semibold", sys ? "text-info" : "text-ink-2")}>
        <Icon name={sys ? "bolt" : "pencil"} size={15} />
        {title}
      </div>
      <ul className="mt-2 space-y-1 text-sm text-ink-2">
        {items.map((i) => <li key={i} className="flex gap-2"><span className="mt-[7px] size-1 shrink-0 rounded-full bg-faint" />{i}</li>)}
      </ul>
    </div>
  );
}

function DeltaMin({ value }: { value: number }) {
  const better = value < 0;
  if (Math.abs(value) < 0.5) return <span>{t.range.vsPrev}: no change</span>;
  return (
    <span className={better ? "text-ok" : "text-bad"}>
      {better ? "−" : "+"}{fmtMin(Math.abs(value))} {t.range.vsPrev}
    </span>
  );
}
function DeltaPts({ value }: { value: number }) {
  if (Math.abs(value) < 0.5) return <span>{t.range.vsPrev}: no change</span>;
  return <span className={value > 0 ? "text-ok" : "text-bad"}>{value > 0 ? "+" : "−"}{Math.abs(Math.round(value))} pts {t.range.vsPrev}</span>;
}
