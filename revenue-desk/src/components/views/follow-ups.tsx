"use client";
import { useMemo, useState } from "react";
import { AGENTS, emp, project as projectOf } from "@/lib/demo/data";
import { fmtMin, fmtWeekday, fmtWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { followUpState, inProject, type FollowUpState } from "@/lib/metrics";
import { useDesk } from "@/lib/store";
import { DAY, NOW, TODAY, dayStart } from "@/lib/time";
import type { EmployeeId, FollowUp, Lead } from "@/lib/types";
import { PreviewGate } from "../controls";
import { Icon } from "../icons";
import { Badge, Button, Card, EmptyState, FilterSelect, PageHeader, Person, StatusBadge, Tabs, cn, type Tone } from "../ui";

const TONE: Record<FollowUpState, Tone> = { overdue: "bad", today: "warn", upcoming: "neutral", completed: "ok" };
type Item = { f: FollowUp; l: Lead; st: FollowUpState };

export function FollowUpsView() {
  const { leads, project, openLead, completeFollowUp } = useDesk();
  const [tab, setTab] = useState<FollowUpState>("overdue");
  const [who, setWho] = useState<EmployeeId | "all">("all");

  const all = useMemo<Item[]>(
    () =>
      leads
        .filter((l) => inProject(l, project))
        .flatMap((l) => l.followUps.map((f) => ({ f, l, st: followUpState(f) })))
        .filter((x) => who === "all" || x.f.by === who),
    [leads, project, who],
  );
  const counts = { overdue: 0, today: 0, upcoming: 0, completed: 0 } as Record<FollowUpState, number>;
  all.forEach((x) => counts[x.st]++);
  const list = all
    .filter((x) => x.st === tab)
    .sort((a, b) => (tab === "completed" ? b.f.doneAt! - a.f.doneAt! : a.f.due - b.f.due))
    .slice(0, tab === "completed" ? 40 : undefined);

  // Group by calendar day for upcoming and completed.
  const groups = new Map<number, Item[]>();
  list.forEach((x) => {
    const k = tab === "upcoming" ? dayStart(x.f.due) : tab === "completed" ? dayStart(x.f.doneAt!) : 0;
    groups.set(k, [...(groups.get(k) ?? []), x]);
  });

  return (
    <>
      <PageHeader title={t.followUps.title} sub={t.followUps.sub} actions={<FilterSelect label="Employee" value={who} onChange={setWho} options={AGENTS.map((a) => ({ id: a.id, label: a.name }))} allLabel={t.overview.allEmployees} />} />
      <PreviewGate cards={1}>
        <Card pad={false}>
          <div className="px-4 sm:px-5">
            <Tabs
              value={tab}
              onChange={setTab}
              items={[
                { id: "overdue", label: t.followUps.tabs.overdue, count: counts.overdue, tone: "bad" },
                { id: "today", label: t.followUps.tabs.today, count: counts.today, tone: "warn" },
                { id: "upcoming", label: t.followUps.tabs.upcoming, count: counts.upcoming },
                { id: "completed", label: t.followUps.tabs.completed, count: counts.completed },
              ]}
            />
          </div>
          {list.length === 0 ? (
            <EmptyState icon={tab === "completed" ? "calendar" : "check"} title={t.states.emptyFollowUps[tab]} text={tab === "overdue" ? "Every promised call-back is on schedule." : undefined} />
          ) : (
            [...groups.entries()].map(([day, items]) => (
              <section key={day}>
                {day !== 0 && (
                  <h3 className="tnum border-b border-line bg-canvas px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted sm:px-5">
                    {day === TODAY + DAY ? `${t.common.tomorrow} · ` : day === TODAY ? `${t.common.today} · ` : ""}
                    {fmtWeekday(day)}
                  </h3>
                )}
                <ul className="divide-y divide-line">
                  {items.map(({ f, l, st }) => (
                    <li key={f.id} className="grid gap-x-5 gap-y-2 px-4 py-3 sm:px-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_150px_minmax(0,1.4fr)_220px] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_160px_minmax(0,1.4fr)_360px] md:items-center">
                      <button type="button" onClick={() => openLead(l.id)} className="min-w-0 text-left">
                        <span className="block truncate text-base font-medium text-ink hover:underline">{l.name}</span>
                        <span className="tnum block truncate text-sm text-muted">{l.phone} · {projectOf(l.project).name}</span>
                      </button>
                      <div className="hidden min-w-0 md:block"><Person id={f.by} short /></div>
                      <div className="tnum text-sm">
                        <span className={cn(st === "overdue" ? "font-medium text-bad" : "text-ink")}>{fmtWhen(f.due)}</span>
                        {st === "overdue" && <span className="block text-xs text-bad">{t.followUps.overdueBy} {fmtMin((NOW - f.due) / 60000)}</span>}
                        {st === "completed" && <span className="block text-xs text-muted">{t.followUps.completedAt} {fmtWhen(f.doneAt!)}</span>}
                      </div>
                      <div className="min-w-0 text-sm text-ink-2">
                        <p className="line-clamp-2">{f.note}</p>
                        <span className="mt-1 inline-flex items-center gap-2 md:hidden"><span className="text-xs text-muted">{emp(f.by)?.name}</span></span>
                      </div>
                      <div className="flex items-center gap-2 md:justify-end">
                        <Badge tone={TONE[st]}>{t.followUps.status[st]}</Badge>
                        <span className="hidden xl:inline-flex"><StatusBadge status={l.status} /></span>
                        {st !== "completed" && (
                          <Button size="sm" icon="check" onClick={() => completeFollowUp(l.id, f.id)} className="ml-auto md:ml-0">{t.common.markDone}</Button>
                        )}
                        <button type="button" onClick={() => openLead(l.id)} aria-label={`${t.common.openLead}: ${l.name}`} className="grid size-8 place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink"><Icon name="chevron" size={16} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </Card>
      </PreviewGate>
    </>
  );
}
