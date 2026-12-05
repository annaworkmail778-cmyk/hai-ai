"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useI18n } from "@/lib/i18n";
import { RESPONSE_BUCKETS, RESPONSE_TARGET, byId, confirmedCommission, expectedCommission, funnel, inWeek, isActive, isLiveViewing, lastWeeks, responseMin, responseStats, toAMD } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { RANGE_IDS, rangeBounds, within, type RangeId } from "@/lib/time";
import { CLIENT_TYPES, SOURCES, type Lead } from "@/lib/types";
import { BarList, ColumnChart, Funnel, LineChart, SERIES } from "../charts";
import { AgentChip, PropertyLine, StageBadge, agentColor } from "../domain";
import { Icon } from "../icons";
import { Button, Card, CardHeader, Delta, Field, Input, Kpi, Modal, PageHeader, Select, Tabs, Toggle, cn, downloadCsv, td, th } from "../ui";

type Tab = "sales" | "response" | "marketing" | "agents" | "deals";
const TABS: Tab[] = ["sales", "response", "marketing", "agents", "deals"];
const pctDelta = (a: number, b: number) => (b ? ((a - b) / b) * 100 : null);

export function AnalyticsView() {
  const { t } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const tab = (TABS.includes(params.get("tab") as Tab) ? params.get("tab") : "sales") as Tab;
  const [range, setRange] = useState<RangeId>("30d");
  const csv = useRef<() => void>(() => {});
  return (
    <div>
      <PageHeader title={t.analytics.title} sub={t.analytics.sub} actions={<>
        <label htmlFor="an-range" className="sr-only">{t.common.date}</label>
        <Select id="an-range" value={range} onChange={(e) => setRange(e.target.value as RangeId)} className="!w-44">{RANGE_IDS.map((r) => <option key={r} value={r}>{t.analytics.range[r]}</option>)}</Select>
        <Button icon="download" onClick={() => csv.current()}>{t.common.exportCsv}</Button>
        <Button icon="printer" onClick={() => window.print()} className="no-print">{t.common.print}</Button>
      </>} />
      <Tabs className="no-print mb-5" label={t.analytics.title} value={tab} onChange={(v) => router.replace(`/analytics?tab=${v}`, { scroll: false })} items={TABS.map((id) => ({ id, label: t.analytics.tabs[id] }))} />
      <h2 className="mb-3 hidden text-lg font-semibold print:block">{t.analytics.tabs[tab]} · {t.analytics.range[range]}</h2>
      <div key={tab}>
        {tab === "sales" && <Sales range={range} setCsv={csv} />}
        {tab === "response" && <Response range={range} setCsv={csv} />}
        {tab === "marketing" && <Marketing range={range} setCsv={csv} />}
        {tab === "agents" && <Agents range={range} setCsv={csv} />}
        {tab === "deals" && <Deals range={range} setCsv={csv} />}
      </div>
    </div>
  );
}
type P = { range: RangeId; setCsv: RefObject<() => void> };
/** Registers the CSV export of the current tab (the latest render wins). */
function useCsv(ref: P["setCsv"], fn: () => void) {
  useEffect(() => { ref.current = fn; });
}

function Sales({ range, setCsv }: P) {
  const { db, now } = useDesk();
  const { t, f } = useI18n();
  const b = rangeBounds(range, now);
  const prev = { from: b.prevFrom, to: b.prevTo };
  const d = useMemo(() => {
    const leads = (x: { from: number; to: number }) => db.leads.filter((l) => within(l.receivedAt, x));
    const held = (x: { from: number; to: number }) => db.viewings.filter((v) => v.status === "completed" && within(v.start, x)).length;
    const won = (x: { from: number; to: number }) => db.leads.filter((l) => l.stage === "won" && within(l.deal.closedAt, x)).length;
    const cur = leads(b), pr = leads(prev);
    const weeks = lastWeeks(now, range === "90d" ? 13 : 8);
    return {
      leads: cur.length, leadsPrev: pr.length, held: held(b), heldPrev: held(prev), won: won(b), wonPrev: won(prev),
      conv: cur.length ? cur.filter((l) => l.stage === "won").length / cur.length : null,
      funnel: funnel(cur), weeks,
      wl: weeks.map((w) => db.leads.filter((l) => inWeek(l.receivedAt, w)).length),
      wv: weeks.map((w) => db.viewings.filter((v) => v.status === "completed" && inWeek(v.start, w)).length),
      ww: weeks.map((w) => db.leads.filter((l) => l.stage === "won" && inWeek(l.deal.closedAt, w)).length),
      types: CLIENT_TYPES.map((c) => ({ id: c, label: t.clientType[c], value: cur.filter((l) => l.clientType === c).length })),
    };
  }, [db, now, range, t]); // eslint-disable-line react-hooks/exhaustive-deps
  useCsv(setCsv, () => downloadCsv(t.csv.sales, [[t.common.week, t.analytics.sales.series.leads, t.analytics.sales.series.viewings, t.analytics.sales.series.won], ...d.weeks.map((w, i) => [f.dayLong(w), d.wl[i], d.wv[i], d.ww[i]])]));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={t.analytics.sales.leads} value={d.leads} format={f.num} icon="inbox" sub={<><Delta value={pctDelta(d.leads, d.leadsPrev)} suffix="%" />{t.analytics.vsPrev}</>} />
        <Kpi delay={40} label={t.analytics.sales.viewings} value={d.held} format={f.num} icon="eye" sub={<><Delta value={pctDelta(d.held, d.heldPrev)} suffix="%" />{t.analytics.vsPrev}</>} />
        <Kpi delay={80} label={t.analytics.sales.won} value={d.won} format={f.num} icon="handshake" tone="accent" sub={<><Delta value={d.won - d.wonPrev} />{t.analytics.vsPrev}</>} />
        <Kpi delay={120} label={t.analytics.sales.conversion} display={f.pct(d.conv)} icon="target" sub={t.analytics.sales.conversionSub} />
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3"><CardHeader title={t.analytics.sales.funnel} sub={t.analytics.sales.funnelSub} /><Funnel rows={d.funnel.map((x) => ({ id: x.stage, label: t.stage[x.stage], value: x.count }))} format={f.num} stepLabel={(p) => p} /></Card>
        <Card className="lg:col-span-2"><CardHeader title={t.analytics.sales.byType} /><BarList rows={d.types} format={f.num} /></Card>
      </div>
      <Card>
        <CardHeader title={t.analytics.sales.weekly} sub={t.analytics.sales.weeklySub} />
        <ColumnChart height={220} labels={d.weeks.map((w) => f.day(w))} format={f.num} series={[
          { id: "l", label: t.analytics.sales.series.leads, values: d.wl, color: SERIES[0] },
          { id: "v", label: t.analytics.sales.series.viewings, values: d.wv, color: SERIES[1] },
          { id: "w", label: t.analytics.sales.series.won, values: d.ww, color: SERIES[2] },
        ]} />
      </Card>
    </div>
  );
}

function Response({ range, setCsv }: P) {
  const { db, now } = useDesk();
  const { t, f, tx } = useI18n();
  const [manual, setManual] = useState(false);
  const b = rangeBounds(range, now);
  const leads = db.leads.filter((l) => within(l.receivedAt, b));
  const s = responseStats(leads, manual);
  const sp = responseStats(db.leads.filter((l) => within(l.receivedAt, { from: b.prevFrom, to: b.prevTo })), manual);
  const weeks = lastWeeks(now, range === "90d" ? 13 : 8);
  const trend = weeks.map((w) => responseStats(db.leads.filter((l) => inWeek(l.receivedAt, w)), manual).median);
  const dist = RESPONSE_BUCKETS.map(([a, z], i) => ({ id: String(i), label: t.analytics.response.buckets[i], value: s.values.filter((v) => v >= a && v < z).length, color: z <= RESPONSE_TARGET ? SERIES[2] : a >= 30 ? SERIES[1] : "#8f939b" }));
  const agents = db.agents.map((a) => ({ a, st: responseStats(leads.filter((l) => l.agentId === a.id), manual) })).filter((x) => x.st.measured || x.st.manualCount);
  useCsv(setCsv, () => downloadCsv(t.csv.response, [["ID", t.leads.cols.client, t.lead.source, t.common.agent, t.lead.received, t.lead.response, t.common.status],
    ...leads.filter((l) => l.firstResponseAt).map((l) => [l.id, tx(l.name), t.source[l.source], tx(byId(db.agents, l.agentId)?.name), `${f.dayLong(l.receivedAt)} ${f.time(l.receivedAt)}`, Math.round(responseMin(l)!), l.responseRecorded === "manual" ? t.capture.manual : t.capture.system])]));
  return (
    <div className="space-y-4">
      <Card className="!bg-subtle/60">
        <div className="flex flex-wrap items-start gap-4">
          <Icon name="info" size={18} className="mt-0.5 shrink-0 text-muted" />
          <div className="min-w-0 flex-1 basis-80"><h3 className="text-sm font-semibold">{t.analytics.response.how}</h3><p className="mt-1 text-sm text-ink-2">{t.analytics.response.howText}</p></div>
          <Toggle on={manual} onChange={setManual} label={t.analytics.response.includeManual} showLabel />
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={t.analytics.response.median} display={f.dur(s.median)} icon="clock" sub={<><Delta value={s.median !== null && sp.median !== null ? s.median - sp.median : null} goodWhen="down" suffix={` ${t.date.min}`} />{t.analytics.vsPrev}</>} />
        <Kpi delay={40} label={t.analytics.response.avg} display={f.dur(s.avg)} icon="gauge" sub={t.analytics.response.measured(s.measured)} />
        <Kpi delay={80} label={t.analytics.response.within15} display={f.pct(s.within15)} icon="bolt" tone="accent" sub={t.analytics.response.target} />
        <Kpi delay={120} label={t.analytics.response.over30} value={s.over30} format={f.num} icon="alert" tone={s.over30 ? "bad" : undefined} sub={t.analytics.response.manualCount(s.manualCount)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader title={t.analytics.response.distribution} sub={t.analytics.response.measured(s.measured)} />{s.measured ? <BarList rows={dist} format={f.num} /> : <p className="text-sm text-muted">{t.analytics.response.none}</p>}</Card>
        <Card><CardHeader title={t.analytics.response.trend} /><LineChart label={t.analytics.response.trend} labels={weeks.map((w) => f.day(w))} values={trend} format={(n) => `${Math.round(n)}`} target={RESPONSE_TARGET} targetLabel={t.analytics.response.target} /></Card>
      </div>
      <Card pad={false}>
        <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.analytics.response.perAgent} /></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="border-y border-line bg-canvas/60"><tr><th className={th}>{t.common.agent}</th><th className={cn(th, "text-right")}>{t.analytics.response.median}</th><th className={cn(th, "text-right")}>{t.analytics.response.within15}</th><th className={cn(th, "text-right")}>{t.analytics.response.measuredCol}</th><th className={cn(th, "text-right")}>{t.capture.manualShort}</th></tr></thead>
            <tbody className="divide-y divide-line">
              {agents.map(({ a, st }) => (
                <tr key={a.id}><td className={td}><AgentChip id={a.id} /></td><td className={cn(td, "tnum text-right", st.median !== null && st.median > RESPONSE_TARGET && "text-bad")}>{f.dur(st.median)}</td><td className={cn(td, "tnum text-right")}>{f.pct(st.within15)}</td><td className={cn(td, "tnum text-right")}>{st.measured}</td><td className={cn(td, "tnum text-right text-warn")}>{st.manualCount || t.common.none}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Marketing({ range, setCsv }: P) {
  const desk = useDesk();
  const { db, now } = desk;
  const { t, f, tx } = useI18n();
  const [add, setAdd] = useState(false);
  const b = rangeBounds(range, now);
  const rows = SOURCES.map((s) => {
    const camps = db.campaigns.filter((c) => c.source === s).map((c) => c.id);
    const spend = db.spend.filter((e) => camps.includes(e.campaignId) && within(e.weekStart + 3 * 86_400_000, b)).reduce((a, e) => a + e.amount, 0);
    const leads = db.leads.filter((l) => l.source === s && within(l.receivedAt, b));
    const ids = new Set(db.leads.filter((l) => l.source === s).map((l) => l.id));
    const viewings = db.viewings.filter((v) => ids.has(v.leadId) && v.status === "completed" && within(v.start, b)).length;
    const won = db.leads.filter((l) => l.source === s && l.stage === "won" && within(l.deal.closedAt, b)).length;
    return { s, paid: camps.length > 0, spend, leads: leads.length, cpl: camps.length && leads.length ? spend / leads.length : null, viewings, won };
  }).sort((a, z) => Number(z.paid) - Number(a.paid) || z.leads - a.leads);
  const spend = rows.reduce((a, r) => a + r.spend, 0);
  const paidLeads = rows.filter((r) => r.paid).reduce((a, r) => a + r.leads, 0);
  const entries = [...db.spend].sort((a, z) => z.weekStart - a.weekStart || z.enteredAt - a.enteredAt).slice(0, 12);
  useCsv(setCsv, () => downloadCsv(t.csv.sources, [Object.values(t.analytics.marketing.cols), ...rows.map((r) => [t.source[r.s], r.paid ? r.spend : "", r.leads, r.cpl === null ? "" : Math.round(r.cpl), r.viewings, r.won])]));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={t.analytics.marketing.spend} display={f.money(spend)} icon="megaphone" />
        <Kpi delay={40} label={t.analytics.marketing.paidLeads} value={paidLeads} format={f.num} icon="inbox" />
        <Kpi delay={80} label={t.analytics.marketing.cpl} display={paidLeads ? f.money(Math.round(spend / paidLeads)) : t.common.none} icon="coins" tone="accent" />
        <Kpi delay={120} label={t.analytics.marketing.won} value={rows.reduce((a, r) => a + r.won, 0)} format={f.num} icon="handshake" />
      </div>
      <Card pad={false}>
        <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.analytics.marketing.bySource} sub={t.analytics.marketing.paidNote} /></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-y border-line bg-canvas/60"><tr>
              <th className={th}>{t.analytics.marketing.cols.source}</th>{(["spend", "leads", "cpl", "viewings", "won"] as const).map((k) => <th key={k} className={cn(th, "text-right")}>{t.analytics.marketing.cols[k]}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.s}>
                  <td className={td}><span className="font-medium">{t.source[r.s]}</span>{!r.paid && <span className="ml-2 text-xs text-muted">{t.analytics.marketing.free}</span>}</td>
                  <td className={cn(td, "tnum text-right")}>{r.paid ? f.money(r.spend) : t.common.none}</td>
                  <td className={cn(td, "tnum text-right")}>{r.leads}</td>
                  <td className={cn(td, "tnum text-right")}>{r.cpl === null ? t.common.none : f.money(Math.round(r.cpl))}</td>
                  <td className={cn(td, "tnum text-right")}>{r.viewings}</td>
                  <td className={cn(td, "tnum text-right font-medium")}>{r.won}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card pad={false}>
        <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.analytics.marketing.entries} right={<Button size="sm" icon="plus" onClick={() => setAdd(true)} className="no-print">{t.analytics.marketing.addSpend}</Button>} /></div>
        <ul className="divide-y divide-line border-t border-line">
          {entries.map((e) => {
            const c = byId(db.campaigns, e.campaignId);
            return (
              <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 text-sm sm:px-5">
                <span className="min-w-0 flex-1 truncate font-medium">{tx(c?.name)} <span className="font-normal text-muted">· {c ? t.source[c.source] : ""}</span></span>
                <span className="text-xs text-muted">{t.analytics.marketing.weekOf} {f.day(e.weekStart)}</span>
                <span className="text-xs text-muted">{t.analytics.marketing.enteredBy}: {tx(byId(db.agents, e.enteredBy)?.name)}</span>
                <span className="tnum w-28 text-right font-medium">{f.money(e.amount)}</span>
              </li>
            );
          })}
        </ul>
      </Card>
      {add && <SpendForm onClose={() => setAdd(false)} />}
    </div>
  );
}

function SpendForm({ onClose }: { onClose: () => void }) {
  const desk = useDesk();
  const { t, f, tx } = useI18n();
  const weeks = lastWeeks(desk.now, 8).reverse();
  const [camp, setCamp] = useState(desk.db.campaigns[0]?.id ?? "");
  const [week, setWeek] = useState(weeks[0]);
  const [amount, setAmount] = useState("");
  const [err, setErr] = useState<string>();
  const save = () => {
    const n = Number(amount.replace(/\s/g, ""));
    if (!amount.trim()) { setErr(t.validation.required); return; }
    if (!Number.isFinite(n) || n <= 0) { setErr(t.validation.positive); return; }
    desk.addSpend({ campaignId: camp, weekStart: week, amount: Math.round(n) });
    desk.toast(t.analytics.marketing.added);
    onClose();
  };
  return (
    <Modal open onClose={onClose} size="sm" title={t.analytics.marketing.addSpend} footer={<><Button onClick={onClose}>{t.common.cancel}</Button><Button variant="primary" onClick={save}>{t.common.save}</Button></>}>
      <form className="space-y-3.5" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        <Field label={t.analytics.marketing.campaign} htmlFor="sp-c"><Select id="sp-c" data-autofocus value={camp} onChange={(e) => setCamp(e.target.value)}>{desk.db.campaigns.map((c) => <option key={c.id} value={c.id}>{tx(c.name)} · {t.source[c.source]}</option>)}</Select></Field>
        <Field label={t.analytics.marketing.weekOf} htmlFor="sp-w"><Select id="sp-w" value={week} onChange={(e) => setWeek(Number(e.target.value))}>{weeks.map((w) => <option key={w} value={w}>{f.dayLong(w)}</option>)}</Select></Field>
        <Field label={t.analytics.marketing.amount} required error={err} htmlFor="sp-a"><Input id="sp-a" inputMode="numeric" value={amount} onChange={(e) => { setAmount(e.target.value); setErr(undefined); }} aria-invalid={!!err} /></Field>
      </form>
    </Modal>
  );
}

function agentRows(db: ReturnType<typeof useDesk>["db"], b: { from: number; to: number }, now: number) {
  return db.agents.map((a) => {
    const mine = db.leads.filter((l) => l.agentId === a.id);
    const st = responseStats(mine.filter((l) => within(l.receivedAt, b)), false);
    const won = mine.filter((l) => l.stage === "won" && within(l.deal.closedAt, b));
    return {
      a, active: mine.filter(isActive).length, newLeads: mine.filter((l) => within(l.receivedAt, b)).length, response: st.avg,
      scheduled: db.viewings.filter((v) => v.agentId === a.id && isLiveViewing(v) && v.start >= now).length,
      held: db.viewings.filter((v) => v.agentId === a.id && v.status === "completed" && within(v.start, b)).length,
      won: won.length, commission: won.reduce((x, l) => x + confirmedCommission(l, db), 0),
    };
  });
}

function Agents({ range, setCsv }: P) {
  const { db, now } = useDesk();
  const { t, f, tx } = useI18n();
  const rows = agentRows(db, rangeBounds(range, now), now).filter((r) => r.a.active || r.active || r.won);
  const C = t.analytics.agents.cols;
  useCsv(setCsv, () => downloadCsv(t.csv.agents, [Object.values(C), ...rows.map((r) => [tx(r.a.name), r.active, r.newLeads, r.response === null ? "" : Math.round(r.response), r.scheduled, r.held, r.won, r.commission])]));
  return (
    <div className="space-y-4">
      <Card pad={false}>
        <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.analytics.agents.title} sub={t.analytics.range[range]} /></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-y border-line bg-canvas/60"><tr>
              <th className={th}>{C.agent}</th>{(["active", "newLeads", "response", "scheduled", "held", "won", "commission"] as const).map((k) => <th key={k} className={cn(th, "text-right")}>{C[k]}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.a.id} className="hover:bg-subtle/50">
                  <td className={td}><div className="flex flex-col"><AgentChip id={r.a.id} size={26} /><span className="pl-8 text-xs text-muted">{t.role[r.a.role]}</span></div></td>
                  <td className={cn(td, "tnum text-right")}>{r.active}</td>
                  <td className={cn(td, "tnum text-right")}>{r.newLeads}</td>
                  <td className={cn(td, "tnum text-right", r.response !== null && r.response > RESPONSE_TARGET && "text-bad")}>{f.dur(r.response)}</td>
                  <td className={cn(td, "tnum text-right")}>{r.scheduled}</td>
                  <td className={cn(td, "tnum text-right")}>{r.held}</td>
                  <td className={cn(td, "tnum text-right")}>{r.won}</td>
                  <td className={cn(td, "tnum text-right font-medium")}>{r.commission ? f.money(r.commission) : t.common.none}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card>
        <CardHeader title={t.analytics.agents.commissionChart} sub={t.analytics.range[range]} />
        <BarList rows={rows.filter((r) => r.commission).sort((a, z) => z.commission - a.commission).map((r) => ({ id: r.a.id, label: tx(r.a.name), value: r.commission, color: agentColor(r.a) }))} format={(n) => f.money(n)} empty={<p className="text-sm text-muted">{t.analytics.deals.noClosed}</p>} />
      </Card>
    </div>
  );
}

function Deals({ range, setCsv }: P) {
  const { db, now } = useDesk();
  const { t, f, tx } = useI18n();
  const b = rangeBounds(range, now);
  const open = db.leads.filter((l) => isActive(l) && l.deal.value !== undefined && ["negotiation", "reserved", "viewing", "matched"].includes(l.stage)).sort((a, z) => z.stage.localeCompare(a.stage));
  const won = db.leads.filter((l) => l.stage === "won" && within(l.deal.closedAt, b));
  const lost = db.leads.filter((l) => l.stage === "lost" && within(l.deal.closedAt, b));
  const closed = [...won, ...lost].sort((a, z) => (z.deal.closedAt ?? 0) - (a.deal.closedAt ?? 0));
  const expected = open.reduce((a, l) => a + (expectedCommission(l, db) ?? 0), 0);
  const confirmed = won.reduce((a, l) => a + confirmedCommission(l, db), 0);
  const sales = won.filter((l) => l.req.deal === "sale" && l.deal.value);
  const avg = sales.length ? sales.reduce((a, l) => a + toAMD(l.deal.value!, l.deal.currency, db.settings.usdRate), 0) / sales.length : null;
  const C = t.analytics.deals.cols;
  useCsv(setCsv, () => downloadCsv(t.csv.deals, [["ID", ...Object.values(C), t.lead.expectedCommission, t.lead.actualCommission],
    ...[...open, ...closed].map((l) => [l.id, tx(l.name), tx(byId(db.properties, l.deal.propertyId)?.title), t.stage[l.stage], l.deal.value === undefined ? "" : `${l.deal.value} ${l.deal.currency}`, "", l.deal.closedAt ? f.dayLong(l.deal.closedAt) : l.deal.expectedClose ? f.dayLong(l.deal.expectedClose) : "", l.stage === "won" ? t.lead.outcomeWon : l.stage === "lost" ? t.lead.outcomeLost : t.lead.outcomeOpen, expectedCommission(l, db) ?? "", l.stage === "won" ? confirmedCommission(l, db) : ""])]));
  const table = (list: Lead[], kind: "open" | "closed") => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-y border-line bg-canvas/60"><tr>
          <th className={th}>{C.client}</th><th className={th}>{C.property}</th><th className={th}>{C.stage}</th><th className={cn(th, "text-right")}>{C.value}</th>
          <th className={cn(th, "text-right")}>{kind === "open" ? t.lead.expectedCommission : t.lead.actualCommission}</th><th className={cn(th, "text-right")}>{C.close}</th>
        </tr></thead>
        <tbody className="divide-y divide-line">
          {list.map((l) => (
            <tr key={l.id} className="hover:bg-subtle/50">
              <td className={td}><Link href={`/leads/${l.id}`} className="font-medium hover:underline">{tx(l.name)}</Link><div className="text-xs text-muted">{t.dealType[l.req.deal]}</div></td>
              <td className={cn(td, "max-w-64")}><PropertyLine p={byId(db.properties, l.deal.propertyId)} /></td>
              <td className={td}>{l.stage === "lost" ? <span className="text-xs text-muted">{t.stage.lost} · {t.lostReason[l.deal.lostReason ?? "other"]}</span> : <StageBadge stage={l.stage} />}</td>
              <td className={cn(td, "tnum whitespace-nowrap text-right")}>{f.money(l.deal.value, l.deal.currency)}</td>
              <td className={cn(td, "tnum whitespace-nowrap text-right", kind === "closed" && l.stage === "won" ? "font-semibold text-ok" : "text-ink-2")}>{kind === "open" ? f.money(expectedCommission(l, db)) : l.stage === "won" ? f.money(confirmedCommission(l, db)) : t.common.none}</td>
              <td className={cn(td, "whitespace-nowrap text-right text-ink-2")}>{l.deal.closedAt ? f.day(l.deal.closedAt) : l.deal.expectedClose ? f.day(l.deal.expectedClose) : t.common.none}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={t.analytics.deals.confirmed} display={f.money(confirmed)} icon="coins" tone="accent" sub={t.analytics.deals.confirmedSub} />
        <Kpi delay={40} label={t.analytics.deals.expected} display={f.money(expected)} icon="handshake" sub={t.analytics.deals.expectedSub} />
        <Kpi delay={80} label={t.analytics.deals.avgValue} display={avg === null ? t.common.none : f.moneyShort(avg)} icon="chart" sub={t.analytics.deals.avgSub} />
        <Kpi delay={120} label={t.analytics.deals.winRate} display={f.pct(won.length + lost.length ? won.length / (won.length + lost.length) : null)} icon="target" sub={t.analytics.deals.winRateSub} />
      </div>
      <p className="flex items-start gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink-2"><Icon name="info" size={16} className="mt-0.5 shrink-0 text-muted" />{t.analytics.deals.separation} {t.analytics.deals.rateNote(f.num(db.settings.usdRate) + " ֏")}</p>
      <Card pad={false}><div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.analytics.deals.open} sub={t.analytics.deals.expectedSub} /></div>{open.length ? table(open, "open") : <p className="px-5 pb-5 text-sm text-muted">{t.analytics.deals.noOpen}</p>}</Card>
      <Card pad={false}><div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.analytics.deals.closed} sub={t.analytics.range[range]} /></div>{closed.length ? table(closed, "closed") : <p className="px-5 pb-5 text-sm text-muted">{t.analytics.deals.noClosed}</p>}</Card>
    </div>
  );
}
