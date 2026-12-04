"use client";
import { useMemo, useState } from "react";
import { CAMPAIGNS, THIS_MONDAY, emp } from "@/lib/demo/data";
import { fmtAMD, fmtAMDShort, fmtDay, fmtNum, fmtPct, fmtWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { adsRows } from "@/lib/metrics";
import { useDesk } from "@/lib/store";
import { DAY, rangeBounds, type RangeId } from "@/lib/time";
import type { SourceId } from "@/lib/types";
import { BarList } from "../charts";
import { PreviewGate, RangePicker } from "../controls";
import { Icon } from "../icons";
import { Button, CaptureMark, Card, CardHeader, EmptyState, Field, Input, Kpi, Modal, PageHeader, Select, cn, td, th } from "../ui";

export function AdvertisingView() {
  const { leads, spend, project, addSpend } = useDesk();
  const [range, setRange] = useState<RangeId>("30d");
  const [adding, setAdding] = useState(false);
  const b = useMemo(() => rangeBounds(range), [range]);
  const { paid, free } = useMemo(() => adsRows(leads, spend, b, project), [leads, spend, b, project]);
  const tot = paid.reduce((a, r) => ({ spend: a.spend + r.spend, leads: a.leads + r.leads, visits: a.visits + r.visits }), { spend: 0, leads: 0, visits: 0 });
  const entries = [...spend].sort((a, c) => c.weekStart - a.weekStart || c.enteredAt - a.enteredAt).slice(0, 12);
  const empty = tot.spend === 0 && tot.leads === 0;

  return (
    <>
      <PageHeader
        title={t.ads.title}
        sub={t.ads.sub}
        actions={
          <>
            <Button icon="plus" onClick={() => setAdding(true)}>{t.ads.addEntry}</Button>
            <RangePicker value={range} onChange={setRange} options={["7d", "30d", "mtd"]} />
          </>
        }
      />
      <PreviewGate kpis={5} cards={2}>
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink-2 shadow-card">
          <Icon name="info" size={17} className="mt-0.5 shrink-0 text-muted" />
          <p>
            {t.ads.note}{" "}
            <span className="inline-flex items-center gap-3 whitespace-nowrap">
              <CaptureMark recorded="manual" label />
              <CaptureMark recorded="system" label />
            </span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          <Kpi label={t.ads.kpi.spend} value={fmtAMDShort(tot.spend)} mark={<CaptureMark recorded="manual" />} sub={t.ads.manualFigure} />
          <Kpi label={t.ads.kpi.leads} value={fmtNum(tot.leads)} mark={<CaptureMark recorded="system" />} sub={`${t.ads.autoFigure} · paid sources`} />
          <Kpi label={t.ads.kpi.cpl} value={tot.leads ? fmtAMDShort(tot.spend / tot.leads) : t.common.none} sub="Spend ÷ inquiries" />
          <Kpi label={t.ads.kpi.visits} value={fmtNum(tot.visits)} mark={<CaptureMark recorded="system" />} sub={tot.leads ? `${fmtPct(tot.visits / tot.leads)} of paid inquiries` : t.ads.autoFigure} />
          <Kpi label={t.ads.kpi.cpv} value={tot.visits ? fmtAMDShort(tot.spend / tot.visits) : t.common.none} sub="Spend ÷ visits" />
        </div>

        {empty ? (
          <Card className="mt-4">
            <EmptyState icon="megaphone" title={t.states.emptyAds} text={t.states.emptyAdsText} action={<Button size="sm" icon="plus" onClick={() => setAdding(true)}>{t.ads.addEntry}</Button>} />
          </Card>
        ) : (
          <>
            <div className="mt-4">
              <Card pad={false}>
                <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.ads.breakdown} sub={t.ads.breakdownSub} /></div>
                <div className="overflow-x-auto">
                  <table className="tnum w-full min-w-[760px] text-base [&_td]:whitespace-nowrap">
                    <thead className="border-y border-line bg-canvas">
                      <tr>
                        <th className={th}>{t.ads.cols.campaign}</th>
                        <th className={cn(th, "text-right")}><span className="inline-flex items-center gap-1">{t.ads.cols.spend}<CaptureMark recorded="manual" /></span></th>
                        <th className={cn(th, "text-right")}><span className="inline-flex items-center gap-1">{t.ads.cols.leads}<CaptureMark recorded="system" /></span></th>
                        <th className={cn(th, "text-right")}>{t.ads.cols.cpl}</th>
                        <th className={cn(th, "text-right")}><span className="inline-flex items-center gap-1">{t.ads.cols.visits}<CaptureMark recorded="system" /></span></th>
                        <th className={cn(th, "text-right")}>{t.ads.cols.cpv}</th>
                        <th className={cn(th, "text-right")}>{t.ads.cols.conv}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {paid.map((r) => (
                        <tr key={r.id}>
                          <td className={td}>
                            <div className="font-medium text-ink">{r.name}</div>
                            <div className="text-xs text-muted">{t.source[r.source as SourceId]}</div>
                          </td>
                          <td className={cn(td, "text-right")}>{fmtAMD(r.spend)}</td>
                          <td className={cn(td, "text-right")}>{r.leads}</td>
                          <td className={cn(td, "text-right font-medium")}>{r.leads ? fmtAMD(r.spend / r.leads) : t.common.none}</td>
                          <td className={cn(td, "text-right")}>{r.visits}</td>
                          <td className={cn(td, "text-right")}>{r.visits ? fmtAMD(r.spend / r.visits) : t.common.none}</td>
                          <td className={cn(td, "text-right text-muted")}>{r.leads ? fmtPct(r.visits / r.leads) : t.common.none}</td>
                        </tr>
                      ))}
                      <tr className="bg-canvas font-semibold">
                        <td className={td}>Paid total</td>
                        <td className={cn(td, "text-right")}>{fmtAMD(tot.spend)}</td>
                        <td className={cn(td, "text-right")}>{tot.leads}</td>
                        <td className={cn(td, "text-right")}>{tot.leads ? fmtAMD(tot.spend / tot.leads) : t.common.none}</td>
                        <td className={cn(td, "text-right")}>{tot.visits}</td>
                        <td className={cn(td, "text-right")}>{tot.visits ? fmtAMD(tot.spend / tot.visits) : t.common.none}</td>
                        <td className={cn(td, "text-right")}>{tot.leads ? fmtPct(tot.visits / tot.leads) : t.common.none}</td>
                      </tr>
                      <tr><td colSpan={7} className="px-4 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-faint sm:px-5">{t.ads.unpaid}</td></tr>
                      {free.map((r) => (
                        <tr key={r.id} className="text-muted">
                          <td className={td}>{t.source[r.source as SourceId]}</td>
                          <td className={cn(td, "text-right")}>{t.common.none}</td>
                          <td className={cn(td, "text-right text-ink")}>{r.leads}</td>
                          <td className={cn(td, "text-right")}>{t.common.none}</td>
                          <td className={cn(td, "text-right text-ink")}>{r.visits}</td>
                          <td className={cn(td, "text-right")}>{t.common.none}</td>
                          <td className={cn(td, "text-right")}>{r.leads ? fmtPct(r.visits / r.leads) : t.common.none}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
            <div className="mt-4 grid items-start gap-4 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
              <Card>
                <CardHeader title={t.ads.cplChart} sub="Lower is better" />
                <BarList
                  labelWidth="w-32"
                  data={paid.filter((r) => r.leads).sort((a, c) => a.spend / a.leads - c.spend / c.leads).map((r) => ({ id: r.id, label: <span className="line-clamp-2 leading-4">{r.name}</span>, value: r.spend / r.leads, title: r.name }))}
                  format={fmtAMDShort}
                />
                <div className="mt-5 text-xs font-medium uppercase tracking-wider text-faint">{t.ads.kpi.cpv}</div>
                <BarList
                  className="mt-2"
                  labelWidth="w-32"
                  data={paid.filter((r) => r.visits).sort((a, c) => a.spend / a.visits - c.spend / c.visits).map((r) => ({ id: r.id, label: <span className="line-clamp-2 leading-4">{r.name}</span>, value: r.spend / r.visits, title: r.name }))}
                  format={fmtAMDShort}
                />
                <p className="mt-4 text-xs text-muted">Visits are inquiries from the period that booked a site visit. Shared campaigns are split by each project&apos;s share of inquiries.</p>
              </Card>
            <Card pad={false}>
              <div className="p-4 pb-0 sm:p-5 sm:pb-0">
                <CardHeader title={t.ads.entries} sub={t.ads.entriesSub} right={<CaptureMark recorded="manual" label />} />
              </div>
              <div className="overflow-x-auto">
                <table className="tnum w-full min-w-[560px] text-base [&_td]:whitespace-nowrap">
                  <thead className="border-y border-line bg-canvas">
                    <tr>
                      <th className={th}>{t.ads.week}</th>
                      <th className={th}>{t.ads.entryCampaign}</th>
                      <th className={cn(th, "text-right")}>{t.ads.cols.spend}</th>
                      <th className={th}>{t.ads.enteredByCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {entries.map((e) => (
                      <tr key={e.id}>
                        <td className={cn(td, "text-sm")}>{fmtDay(e.weekStart)} – {fmtDay(e.weekStart + (e.days - 1) * DAY)}{e.days < 7 && <span className="ml-1.5 text-xs text-muted">(to date)</span>}</td>
                        <td className={cn(td, "text-sm")}>{CAMPAIGNS.find((c) => c.id === e.campaign)?.name}</td>
                        <td className={cn(td, "text-right font-medium")}>{fmtAMD(e.amount)}</td>
                        <td className={cn(td, "text-sm text-muted")}>{emp(e.enteredBy)?.name.split(" ")[0]} · {fmtWhen(e.enteredAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            </div>
          </>
        )}
      </PreviewGate>
      <AddSpend open={adding} onClose={() => setAdding(false)} onAdd={(e) => { addSpend(e); setAdding(false); }} />
    </>
  );
}

function AddSpend({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (e: { campaign: string; weekStart: number; days: number; amount: number }) => void }) {
  const weeks = Array.from({ length: 6 }, (_, i) => THIS_MONDAY - i * 7 * DAY);
  const [campaign, setCampaign] = useState(CAMPAIGNS[0].id);
  const [week, setWeek] = useState(String(weeks[1]));
  const [amount, setAmount] = useState("");
  const n = Number(amount.replace(/[^\d]/g, ""));
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t.ads.addEntry}
      footer={
        <>
          <Button onClick={onClose}>{t.common.cancel}</Button>
          <Button variant="primary" disabled={!n} onClick={() => { onAdd({ campaign, weekStart: Number(week), days: Number(week) === THIS_MONDAY ? 4 : 7, amount: n }); setAmount(""); }}>{t.ads.addEntry}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label={t.ads.entryCampaign}>
          <Select value={campaign} onChange={(e) => setCampaign(e.target.value)}>
            {CAMPAIGNS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label={t.ads.entryWeek}>
          <Select value={week} onChange={(e) => setWeek(e.target.value)}>
            {weeks.map((w) => <option key={w} value={String(w)}>{fmtDay(w)} – {fmtDay(w + 6 * DAY)}{w === THIS_MONDAY ? " (to date)" : ""}</option>)}
          </Select>
        </Field>
        <Field label={t.ads.entryAmount} hint="As shown in the ad account's billing for that week.">
          <Input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="125000" />
        </Field>
        <p className="flex items-start gap-1.5 text-xs text-muted"><Icon name="info" size={13} className="mt-0.5 shrink-0" />{t.common.notSaved}</p>
      </div>
    </Modal>
  );
}
