"use client";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, taskState, type TaskState } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { useDialogs } from "../dialogs";
import { useLabels } from "../domain";
import { TaskRow } from "../rows";
import { Button, Card, EmptyState, FilterSelect, PageHeader, Tabs, downloadCsv } from "../ui";

export function FollowUpsView() {
  const { db, now } = useDesk();
  const { t, tx, f } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const [agent, setAgent] = useState("all");
  const tasks = useMemo(() => db.tasks.filter((x) => agent === "all" || x.agentId === agent), [db.tasks, agent]);
  const groups = useMemo(() => {
    const g: Record<TaskState, typeof tasks> = { overdue: [], today: [], upcoming: [], completed: [] };
    tasks.forEach((x) => g[taskState(x, now)].push(x));
    g.overdue.sort((a, b) => a.due - b.due);
    g.today.sort((a, b) => a.due - b.due);
    g.upcoming.sort((a, b) => a.due - b.due);
    g.completed.sort((a, b) => b.doneAt! - a.doneAt!);
    return g;
  }, [tasks, now]);
  const [tab, setTab] = useState<TaskState>(() => (groups.overdue.length ? "overdue" : "today"));
  const list = groups[tab];
  const exportCsv = () => downloadCsv(t.csv.tasks, [
    ["ID", t.followUps.what, t.followUps.due, t.common.status, t.common.agent, t.followUps.linkClient, t.followUps.linkProperty],
    ...tasks.map((x) => [x.id, tx(x.title), `${f.dayLong(x.due)} ${f.time(x.due)}`, t.followUps.tabs[taskState(x, now)], L.agentName(x.agentId), tx(byId(db.leads, x.leadId)?.name), tx(byId(db.properties, x.propertyId)?.title)]),
  ]);
  return (
    <div>
      <PageHeader title={t.followUps.title} sub={t.followUps.sub} actions={<>
        <Button icon="download" onClick={exportCsv} disabled={!tasks.length}>{t.common.exportCsv}</Button>
        <Button variant="primary" icon="plus" onClick={() => dlg.open({ kind: "task" })}>{t.followUps.new}</Button>
      </>} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Tabs value={tab} onChange={setTab} label={t.followUps.title} className="min-w-0 flex-1" items={[
          { id: "overdue", label: t.followUps.tabs.overdue, count: groups.overdue.length, tone: "bad" },
          { id: "today", label: t.followUps.tabs.today, count: groups.today.length, tone: "accent" },
          { id: "upcoming", label: t.followUps.tabs.upcoming, count: groups.upcoming.length },
          { id: "completed", label: t.followUps.tabs.completed, count: groups.completed.length },
        ]} />
        <FilterSelect<string> label={t.common.agent} value={agent} onChange={setAgent} align="right" allLabel={t.viewings.allAgents} options={db.agents.map((a) => ({ id: a.id, label: tx(a.name) }))} />
      </div>
      <Card pad={false} className="overflow-hidden">
        {!list.length ? (
          <EmptyState icon={tab === "overdue" ? "check" : "tasks"} title={t.followUps.empty[tab]} text={t.followUps.emptyText[tab]} action={tab !== "completed" ? <Button icon="plus" onClick={() => dlg.open({ kind: "task" })}>{t.followUps.new}</Button> : undefined} />
        ) : (
          <ul key={tab} className="divide-y divide-line">{list.map((x) => <TaskRow key={x.id} task={x} />)}</ul>
        )}
      </Card>
    </div>
  );
}
