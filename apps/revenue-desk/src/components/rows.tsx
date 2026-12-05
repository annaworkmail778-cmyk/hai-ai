"use client";
/* Row-level building blocks shared by several pages: viewing actions and follow-up rows. */
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, isLiveViewing, taskState } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { fromLocalInput, toLocalInput } from "@/lib/time";
import type { Task, Viewing } from "@/lib/types";
import { quickDue, useDialogs } from "./dialogs";
import { AgentAvatar } from "./domain";
import { Icon } from "./icons";
import { Button, Confirm, Dropdown, Input, MenuDivider, MenuItem, Modal, cn } from "./ui";

export function ViewingActions({ v, compact }: { v: Viewing; compact?: boolean }) {
  const desk = useDesk();
  const { t } = useI18n();
  const dlg = useDialogs();
  const [confirm, setConfirm] = useState<"cancel" | "delete" | null>(null);
  const live = isLiveViewing(v);
  const due = live && v.start <= desk.now + 30 * 60_000;
  return (
    <div className="flex shrink-0 items-center gap-1">
      {live && !compact && (due
        ? <Button size="sm" variant="primary" icon="check" onClick={() => dlg.open({ kind: "completeViewing", id: v.id })}>{t.viewings.complete}</Button>
        : v.status !== "confirmed" && <Button size="sm" icon="check" onClick={() => { desk.updateViewing(v.id, { status: "confirmed" }); desk.toast(t.viewings.confirmed); }}>{t.viewings.confirm}</Button>)}
      <Dropdown label={t.common.more} align="right" width={230} trigger={({ open, toggle, id }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" aria-label={t.common.more} className="grid size-8 place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink"><Icon name="more" size={17} /></button>
      )}>
        {(close) => (
          <>
            {live && v.status !== "confirmed" && <MenuItem icon="check" onClick={() => { close(); desk.updateViewing(v.id, { status: "confirmed" }); desk.toast(t.viewings.confirmed); }}>{t.viewings.confirm}</MenuItem>}
            {(live || v.status === "no_show") && <MenuItem icon="file" onClick={() => { close(); dlg.open({ kind: "completeViewing", id: v.id }); }}>{t.viewings.complete}</MenuItem>}
            {live && <MenuItem icon="clock" onClick={() => { close(); dlg.open({ kind: "viewing", id: v.id, mode: "reschedule" }); }}>{t.viewings.reschedule}</MenuItem>}
            <MenuItem icon="pencil" onClick={() => { close(); dlg.open({ kind: "viewing", id: v.id, mode: "edit" }); }}>{t.common.edit}</MenuItem>
            <MenuItem icon="tasks" onClick={() => { close(); dlg.open({ kind: "task", leadId: v.leadId, propertyId: v.propertyId, viewingId: v.id }); }}>{t.viewings.createFollowUp}</MenuItem>
            <MenuDivider />
            {live && <MenuItem icon="x" onClick={() => { close(); setConfirm("cancel"); }}>{t.viewings.cancel}</MenuItem>}
            <MenuItem icon="trash" danger onClick={() => { close(); setConfirm("delete"); }}>{t.common.delete}</MenuItem>
          </>
        )}
      </Dropdown>
      <Confirm open={confirm === "cancel"} onClose={() => setConfirm(null)} title={t.viewings.cancelTitle} text={t.viewings.cancelText} confirmLabel={t.viewings.cancel} onConfirm={() => { desk.updateViewing(v.id, { status: "cancelled" }); desk.toast(t.viewings.cancelled); }} />
      <Confirm open={confirm === "delete"} onClose={() => setConfirm(null)} title={t.viewings.deleteTitle} text={t.viewings.deleteText} confirmLabel={t.common.delete} onConfirm={() => { desk.deleteViewing(v.id); desk.toast(t.viewings.deleted); }} />
    </div>
  );
}

export function TaskRow({ task, showLead = true }: { task: Task; showLead?: boolean }) {
  const desk = useDesk();
  const { t, tx, f } = useI18n();
  const dlg = useDialogs();
  const [confirm, setConfirm] = useState(false);
  const [pick, setPick] = useState(false);
  const [custom, setCustom] = useState(() => toLocalInput(task.due));
  const st = taskState(task, desk.now);
  const lead = byId(desk.db.leads, task.leadId);
  const prop = byId(desk.db.properties, task.propertyId);
  const q = quickDue(desk.now);
  const move = (due: number) => { desk.updateTask(task.id, { due }); desk.toast(t.followUps.rescheduled); };
  return (
    <li className={cn("group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-subtle/50 sm:px-5", st === "overdue" && "bg-bad-soft/30")}>
      <button type="button" role="checkbox" aria-checked={!!task.doneAt} aria-label={task.doneAt ? t.followUps.reopen : t.followUps.markDone}
        onClick={() => { desk.toggleTask(task.id); desk.toast(task.doneAt ? t.followUps.reopened : t.followUps.done); }}
        className={cn("press mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors", task.doneAt ? "border-ok bg-ok text-white" : "border-line-2 bg-surface hover:border-ink")}>
        {task.doneAt && <Icon name="check" size={12} strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <div className={cn("text-sm", task.doneAt ? "text-muted line-through decoration-faint" : "text-ink")}>{tx(task.title)}</div>
        {task.description && <div className="mt-0.5 line-clamp-2 text-xs text-muted">{tx(task.description)}</div>}
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
          <span className={cn("tnum inline-flex items-center gap-1", st === "overdue" && "font-medium text-bad")}>
            <Icon name="clock" size={12} />
            {task.doneAt ? t.followUps.doneAt(f.when(task.doneAt, desk.now)) : f.when(task.due, desk.now)}
            {st === "overdue" && ` · ${t.followUps.overdueBy(f.dur((desk.now - task.due) / 60_000))}`}
          </span>
          {showLead && lead && <Link href={`/leads/${lead.id}`} className="inline-flex items-center gap-1 hover:text-ink hover:underline"><Icon name="user" size={12} />{tx(lead.name)}</Link>}
          {prop && <Link href={`/properties/${prop.id}`} className="inline-flex max-w-56 items-center gap-1 truncate hover:text-ink hover:underline"><Icon name="building" size={12} />{tx(prop.title)}</Link>}
          {task.viewingId && <span className="inline-flex items-center gap-1"><Icon name="calendar" size={12} />{t.followUps.linkViewing}</span>}
        </div>
      </div>
      <AgentAvatar agent={byId(desk.db.agents, task.agentId)} size={22} className="mt-0.5" />
      <Dropdown label={t.common.more} align="right" width={230} trigger={({ open, toggle, id }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" aria-label={t.common.more} className="-mr-1 grid size-7 place-items-center rounded-md text-muted hover:bg-surface hover:text-ink"><Icon name="more" size={16} /></button>
      )}>
        {(close) => (
          <>
            <MenuItem icon="pencil" onClick={() => { close(); dlg.open({ kind: "task", id: task.id }); }}>{t.common.edit}</MenuItem>
            {!task.doneAt && (
              <>
                <MenuDivider />
                <MenuItem icon="clock" onClick={() => { close(); move(q.in1h); }}>{t.followUps.in1h}</MenuItem>
                <MenuItem icon="clock" onClick={() => { close(); move(q.tomorrow); }}>{t.followUps.tomorrowMorning}</MenuItem>
                <MenuItem icon="clock" onClick={() => { close(); move(q.monday); }}>{t.followUps.nextMonday}</MenuItem>
                <MenuItem icon="calendar" onClick={() => { close(); setCustom(toLocalInput(task.due)); setPick(true); }}>{t.followUps.pickDate}</MenuItem>
              </>
            )}
            <MenuDivider />
            <MenuItem icon="trash" danger onClick={() => { close(); setConfirm(true); }}>{t.common.delete}</MenuItem>
          </>
        )}
      </Dropdown>
      <Confirm open={confirm} onClose={() => setConfirm(false)} title={t.followUps.deleteTitle} text={t.followUps.deleteText} confirmLabel={t.common.delete} onConfirm={() => { desk.deleteTask(task.id); desk.toast(t.followUps.deleted); }} />
      <Modal open={pick} onClose={() => setPick(false)} size="sm" title={t.followUps.reschedule} footer={<><Button onClick={() => setPick(false)}>{t.common.cancel}</Button><Button variant="primary" disabled={!Number.isFinite(fromLocalInput(custom))} onClick={() => { move(fromLocalInput(custom)); setPick(false); }}>{t.common.save}</Button></>}>
        <label className="mb-1.5 block text-sm font-medium text-ink-2" htmlFor={`due-${task.id}`}>{t.followUps.due}</label>
        <Input id={`due-${task.id}`} type="datetime-local" value={custom} onChange={(e) => setCustom(e.target.value)} data-autofocus />
      </Modal>
    </li>
  );
}
