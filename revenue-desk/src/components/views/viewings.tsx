"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, isLiveViewing, viewingBucket, viewingConflicts } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { HOUR, MIN, addDays, sameDay, startOfDay, startOfWeek } from "@/lib/time";
import type { Viewing } from "@/lib/types";
import { useDialogs } from "../dialogs";
import { AgentChip, PropertyLine, ViewingBadge, agentColor, useLabels } from "../domain";
import { Icon } from "../icons";
import { ViewingActions } from "../rows";
import { Badge, Button, Card, Drawer, EmptyState, FilterSelect, PageHeader, Tabs, cn, downloadCsv } from "../ui";

type Tab = "calendar" | "today" | "upcoming" | "completed" | "all";
const H0 = 9, H1 = 20, PX = 52; // calendar hours and pixels per hour

export function ViewingsView() {
  const desk = useDesk();
  const { db, now } = desk;
  const { t, tx, f } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>("calendar");
  const [agent, setAgent] = useState<string>("all");
  const [week, setWeek] = useState(() => startOfWeek(now));
  const [focus, setFocus] = useState<string | null>(params.get("focus"));

  const mine = useMemo(() => db.viewings.filter((v) => agent === "all" || v.agentId === agent), [db.viewings, agent]);
  const lists = useMemo(() => {
    const by = (b: string) => mine.filter((v) => viewingBucket(v, now) === b);
    return {
      today: mine.filter((v) => sameDay(v.start, now)).sort((a, b) => a.start - b.start),
      upcoming: [...by("today"), ...by("upcoming")].filter((v) => v.start >= now - HOUR).sort((a, b) => a.start - b.start),
      completed: by("completed").sort((a, b) => b.start - a.start),
      all: [...mine].sort((a, b) => b.start - a.start),
    };
  }, [mine, now]);
  const conflictIds = useMemo(() => new Set(db.viewings.filter((v) => isLiveViewing(v) && viewingConflicts(v, db.viewings).length).map((v) => v.id)), [db.viewings]);
  const focused = byId(db.viewings, focus ?? undefined);

  const exportCsv = () => downloadCsv(t.csv.viewings, [
    ["ID", t.common.date, t.common.time, t.viewings.duration, t.common.client, t.common.property, t.common.agent, t.common.status, t.viewings.result, t.viewings.nextAction],
    ...lists.all.map((v) => [v.id, f.dayLong(v.start), f.time(v.start), v.duration, tx(byId(db.leads, v.leadId)?.name), tx(byId(db.properties, v.propertyId)?.title), L.agentName(v.agentId), t.viewingStatus[v.status], v.result ? t.viewingResult[v.result] : "", tx(v.nextAction)]),
  ]);

  return (
    <div>
      <PageHeader title={t.viewings.title} sub={t.viewings.sub} actions={<>
        <Button icon="download" onClick={exportCsv} disabled={!lists.all.length}>{t.common.exportCsv}</Button>
        <Button variant="primary" icon="plus" onClick={() => dlg.open({ kind: "viewing" })}>{t.viewings.new}</Button>
      </>} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Tabs value={tab} onChange={setTab} label={t.viewings.title} className="min-w-0 flex-1" items={[
          { id: "calendar", label: t.common.calendar },
          { id: "today", label: t.viewings.tabs.today, count: lists.today.length, tone: "accent" },
          { id: "upcoming", label: t.viewings.tabs.upcoming, count: lists.upcoming.length },
          { id: "completed", label: t.viewings.tabs.completed, count: lists.completed.length },
          { id: "all", label: t.viewings.tabs.all },
        ]} />
        <FilterSelect<string> label={t.common.agent} value={agent} onChange={setAgent} allLabel={t.viewings.allAgents} align="right" options={db.agents.map((a) => ({ id: a.id, label: tx(a.name) }))} />
      </div>

      {tab === "calendar" ? (
        <WeekCalendar week={week} setWeek={setWeek} viewings={mine} conflicts={conflictIds} onOpen={setFocus} />
      ) : !lists[tab].length ? (
        <Card><EmptyState image={tab === "all" || tab === "upcoming" ? "/images/brand/empty-door.jpg" : undefined} icon="calendar" title={t.viewings.empty[tab]} text={t.viewings.emptyText} action={<Button variant="primary" icon="plus" onClick={() => dlg.open({ kind: "viewing" })}>{t.viewings.new}</Button>} /></Card>
      ) : (
        <ViewingList list={lists[tab]} conflicts={conflictIds} onOpen={setFocus} />
      )}

      <Drawer open={!!focused} onClose={() => setFocus(null)} title={focused ? tx(byId(db.leads, focused.leadId)?.name) : ""} sub={focused ? `${f.dayName(focused.start, now)}, ${f.dayLong(focused.start)} · ${f.time(focused.start)}–${f.time(focused.start + focused.duration * MIN)}` : undefined}>
        {focused && <ViewingDetail v={focused} conflict={conflictIds.has(focused.id)} />}
      </Drawer>
    </div>
  );
}

function ViewingDetail({ v, conflict }: { v: Viewing; conflict: boolean }) {
  const { db } = useDesk();
  const { t, tx } = useI18n();
  const p = byId(db.properties, v.propertyId);
  const lead = byId(db.leads, v.leadId);
  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center gap-2"><ViewingBadge status={v.status} />{conflict && <Badge tone="warn" icon="alert">{t.viewings.conflictShort}</Badge>}<span className="ml-auto"><ViewingActions v={v} /></span></div>
      <dl className="space-y-3 text-sm">
        <div><dt className="mb-1 text-xs text-muted">{t.common.property}</dt><dd><PropertyLine p={p} sub /></dd></div>
        <div><dt className="mb-1 text-xs text-muted">{t.common.client}</dt><dd>{lead && <Link href={`/leads/${lead.id}`} className="font-medium hover:underline">{tx(lead.name)}</Link>}<span className="text-muted"> · {lead?.phone}</span></dd></div>
        <div><dt className="mb-1 text-xs text-muted">{t.common.agent}</dt><dd><AgentChip id={v.agentId} /></dd></div>
        <div><dt className="mb-1 text-xs text-muted">{t.viewings.location}</dt><dd>{tx(p?.address)}</dd></div>
        {v.notes && <div><dt className="mb-1 text-xs text-muted">{t.common.notes}</dt><dd className="text-ink-2">{tx(v.notes)}</dd></div>}
        {v.result && <div><dt className="mb-1 text-xs text-muted">{t.viewings.result}</dt><dd className="font-medium">{t.viewingResult[v.result]}</dd></div>}
        {v.resultNote && <div><dt className="mb-1 text-xs text-muted">{t.viewings.resultNote}</dt><dd className="text-ink-2">{tx(v.resultNote)}</dd></div>}
        {v.nextAction && <div><dt className="mb-1 text-xs text-muted">{t.viewings.nextAction}</dt><dd className="text-ink-2">{tx(v.nextAction)}</dd></div>}
      </dl>
    </div>
  );
}

function ViewingList({ list, conflicts, onOpen }: { list: Viewing[]; conflicts: Set<string>; onOpen: (id: string) => void }) {
  const { db, now } = useDesk();
  const { t, tx, f } = useI18n();
  const groups: { day: number; items: Viewing[] }[] = [];
  list.forEach((v) => { const d = startOfDay(v.start); const g = groups.find((x) => x.day === d); if (g) g.items.push(v); else groups.push({ day: d, items: [v] }); });
  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <Card key={g.day} pad={false}>
          <h2 className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-sm font-semibold sm:px-5">{f.dayName(g.day, now)}<span className="font-normal text-muted">· {f.dayLong(g.day)}</span><span className="tnum ml-auto text-xs font-normal text-muted">{t.viewings.count(g.items.length)}</span></h2>
          <ul className="divide-y divide-line">
            {g.items.map((v) => {
              const p = byId(db.properties, v.propertyId);
              const late = isLiveViewing(v) && v.start + v.duration * MIN < now;
              return (
                <li key={v.id} className={cn("flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5", v.status === "cancelled" && "opacity-60")}>
                  <button type="button" onClick={() => onOpen(v.id)} className="flex min-w-0 flex-1 basis-72 items-center gap-3 text-left">
                    <span className="h-full w-1 self-stretch rounded-full" style={{ background: agentColor(byId(db.agents, v.agentId)) }} />
                    <span className="tnum w-14 shrink-0"><span className="block text-sm font-semibold">{f.time(v.start)}</span><span className="block text-xs text-muted">{t.units.minutes(v.duration)}</span></span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium hover:underline">{tx(byId(db.leads, v.leadId)?.name)}</span>
                      <span className="block truncate text-xs text-muted">{tx(p?.title)}</span>
                    </span>
                  </button>
                  <span className="hidden w-36 text-sm md:block"><AgentChip id={v.agentId} short /></span>
                  {conflicts.has(v.id) && <Badge tone="warn" icon="alert">{t.viewings.conflictShort}</Badge>}
                  {late && <Badge tone="bad" icon="clock">{t.viewings.needsResult}</Badge>}
                  <ViewingBadge status={v.status} />
                  <ViewingActions v={v} />
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
    </div>
  );
}

function WeekCalendar({ week, setWeek, viewings, conflicts, onOpen }: { week: number; setWeek: (w: number) => void; viewings: Viewing[]; conflicts: Set<string>; onOpen: (id: string) => void }) {
  const { db, now } = useDesk();
  const { t, tx, f } = useI18n();
  const dlg = useDialogs();
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const end = addDays(week, 7);
  const inWeek = viewings.filter((v) => v.start >= week && v.start < end);
  const hours = Array.from({ length: H1 - H0 }, (_, i) => H0 + i);
  const nowTop = ((now - startOfDay(now)) / HOUR - H0) * PX;
  const activeAgents = db.agents.filter((a) => inWeek.some((v) => v.agentId === a.id));
  return (
    <Card pad={false} className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
        <div className="flex items-center gap-1">
          <button type="button" aria-label={t.common.previous} onClick={() => setWeek(addDays(week, -7))} className="grid size-8 place-items-center rounded-md hover:bg-subtle"><Icon name="chevronLeft" size={17} /></button>
          <button type="button" aria-label={t.common.next} onClick={() => setWeek(addDays(week, 7))} className="grid size-8 place-items-center rounded-md hover:bg-subtle"><Icon name="chevron" size={17} /></button>
        </div>
        <h2 className="text-base font-semibold">{f.day(week)} – {f.day(addDays(week, 6))}</h2>
        {week !== startOfWeek(now) && <Button size="sm" variant="ghost" onClick={() => setWeek(startOfWeek(now))}>{t.viewings.thisWeek}</Button>}
        <div className="ml-auto hidden flex-wrap items-center gap-3 text-xs text-muted md:flex" aria-label={t.viewings.legend}>
          {activeAgents.map((a) => <span key={a.id} className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: agentColor(a) }} />{tx(a.name).split(" ")[0]}</span>)}
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-line">
            <span />
            {days.map((d) => (
              <div key={d} className={cn("px-2 py-2 text-center", sameDay(d, now) && "text-accent-ink")}>
                <div className="text-xs text-muted">{f.weekdayShort(d)}</div>
                <div className={cn("tnum mx-auto mt-0.5 grid size-7 place-items-center rounded-full text-sm font-semibold", sameDay(d, now) && "bg-accent text-white")}>{new Date(d).getDate()}</div>
              </div>
            ))}
          </div>
          <div className="relative grid grid-cols-[48px_repeat(7,1fr)]" style={{ height: (H1 - H0) * PX }}>
            <div className="relative">
              {hours.map((h) => <span key={h} className="tnum absolute right-2 -translate-y-1/2 text-2xs text-faint" style={{ top: (h - H0) * PX }}>{h > H0 ? `${h}:00` : ""}</span>)}
            </div>
            {days.map((d) => {
              const list = inWeek.filter((v) => sameDay(v.start, d)).sort((a, b) => a.start - b.start);
              return (
                <div key={d} className={cn("relative border-l border-line", sameDay(d, now) && "bg-accent-soft/30", new Date(d).getDay() === 0 && "bg-subtle/50")}>
                  {hours.map((h) => (
                    <button key={h} type="button" tabIndex={-1} aria-label={`${t.viewings.new}: ${f.dayName(d, now)} ${h}:00`} onClick={() => { const s = d + h * HOUR; dlg.open({ kind: "viewing", start: s < now ? undefined : s }); }}
                      className="absolute inset-x-0 border-t border-line/70 transition-colors hover:bg-subtle/80" style={{ top: (h - H0) * PX, height: PX }} />
                  ))}
                  {sameDay(d, now) && nowTop > 0 && nowTop < (H1 - H0) * PX && <div className="pointer-events-none absolute inset-x-0 z-[2] h-0.5 bg-accent" style={{ top: nowTop }}><span className="absolute -left-1 -top-1 size-2.5 rounded-full bg-accent" /></div>}
                  {list.map((v) => {
                    const top = ((v.start - d) / HOUR - H0) * PX;
                    const h = Math.max(22, (v.duration / 60) * PX - 2);
                    const a = byId(db.agents, v.agentId);
                    const overlaps = list.filter((o) => o.id !== v.id && o.start < v.start + v.duration * MIN && o.start + o.duration * MIN > v.start);
                    const idx = overlaps.filter((o) => o.start < v.start || (o.start === v.start && o.id < v.id)).length;
                    const cols = overlaps.length + 1;
                    return (
                      <button key={v.id} type="button" onClick={() => onOpen(v.id)} title={`${f.time(v.start)} ${tx(byId(db.leads, v.leadId)?.name)} · ${tx(byId(db.properties, v.propertyId)?.title)}`}
                        className={cn("fade-in absolute z-[1] overflow-hidden rounded-md border-l-[3px] bg-surface px-1.5 py-1 text-left text-2xs shadow-card ring-1 transition hover:z-[3] hover:shadow-pop", conflicts.has(v.id) ? "ring-warn" : "ring-line", !isLiveViewing(v) && "opacity-60", v.status === "cancelled" && "line-through")}
                        style={{ top: Math.max(0, top), height: h, left: `calc(${(idx / cols) * 100}% + 2px)`, width: `calc(${100 / cols}% - 4px)`, borderLeftColor: agentColor(a) }}>
                        <span className="tnum block font-semibold text-ink">{f.time(v.start)}{conflicts.has(v.id) && <Icon name="alert" size={10} className="ml-1 inline text-warn" />}</span>
                        <span className="block truncate text-ink-2">{tx(byId(db.leads, v.leadId)?.name)}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {!inWeek.length && <p className="border-t border-line px-5 py-3 text-center text-sm text-muted">{t.viewings.emptyWeek}</p>}
    </Card>
  );
}
