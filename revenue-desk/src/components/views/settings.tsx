"use client";
/* Settings: UI only. Inputs work locally; "Save" explains that nothing is stored in the prototype. */
import { useState, type ReactNode } from "react";
import { COMPANY, EMPLOYEES, LEADS, MANAGER, PROJECTS } from "@/lib/demo/data";
import { t } from "@/lib/i18n";
import { useDesk } from "@/lib/store";
import { WORKING_HOURS } from "@/lib/time";
import { Icon } from "../icons";
import { Avatar, Badge, Button, Card, Field, Input, PageHeader, Select, Toggle, cn, td, th } from "../ui";

type Section = keyof typeof t.settings.sections;
const SECTIONS: Section[] = ["company", "team", "assignment", "notifications", "hours", "projects"];

export function SettingsView() {
  const { toast } = useDesk();
  const [section, setSection] = useState<Section>("company");
  const save = () => toast(t.settings.saved);
  return (
    <>
      <PageHeader title={t.settings.title} sub={t.settings.sub} />
      <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label={t.settings.title} className="min-w-0">
          <div className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:block lg:space-y-0.5 lg:px-0">
            {SECTIONS.map((s) => (
              <button key={s} type="button" onClick={() => setSection(s)} aria-current={section === s ? "true" : undefined} className={cn("h-9 shrink-0 rounded-md px-3 text-left text-base font-medium whitespace-nowrap transition-colors lg:w-full", section === s ? "bg-surface text-ink shadow-xs ring-1 ring-line" : "text-muted hover:text-ink")}>
                {t.settings.sections[s]}
              </button>
            ))}
          </div>
        </nav>
        <div className="min-w-0">
          {section === "company" && <Company onSave={save} />}
          {section === "team" && <Team onSave={save} />}
          {section === "assignment" && <Assignment onSave={save} />}
          {section === "notifications" && <Notifications onSave={save} />}
          {section === "hours" && <Hours onSave={save} />}
          {section === "projects" && <Projects onSave={save} />}
        </div>
      </div>
    </>
  );
}

function Panel({ title, sub, children, onSave, action }: { title: string; sub?: string; children: ReactNode; onSave?: () => void; action?: ReactNode }) {
  return (
    <Card pad={false}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-6">
        <div>
          <h2 className="text-md font-semibold">{title}</h2>
          {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="px-4 py-5 sm:px-6">{children}</div>
      {onSave && (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-canvas px-4 py-3 sm:px-6">
          <span className="text-xs text-muted">{t.common.notSaved}</span>
          <Button variant="primary" onClick={onSave}>{t.common.save}</Button>
        </div>
      )}
    </Card>
  );
}

function Company({ onSave }: { onSave: () => void }) {
  return (
    <Panel title={t.settings.sections.company} onSave={onSave}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t.settings.company.name}><Input defaultValue={COMPANY.name} /></Field>
        <Field label={t.settings.company.legal}><Input defaultValue={COMPANY.legal} /></Field>
        <Field label={t.settings.company.phone}><Input defaultValue={COMPANY.phone} inputMode="tel" /></Field>
        <Field label={t.settings.company.timezone}><Select defaultValue="yerevan"><option value="yerevan">Asia/Yerevan (UTC+4)</option></Select></Field>
        <Field label={t.settings.company.currency}><Select defaultValue="amd"><option value="amd">Armenian dram (AMD)</option></Select></Field>
        <Field label={t.settings.company.language} hint="Armenian and Russian interfaces are planned.">
          <Select defaultValue="en"><option value="en">English</option><option value="hy" disabled>Հայերեն (planned)</option><option value="ru" disabled>Русский (planned)</option></Select>
        </Field>
      </div>
    </Panel>
  );
}

function Team({ onSave }: { onSave: () => void }) {
  return (
    <Panel title={t.settings.sections.team} sub={`${EMPLOYEES.length} members`} action={<Button size="sm" icon="plus" onClick={onSave}>{t.settings.team.invite}</Button>}>
      <div className="-mx-4 overflow-x-auto sm:-mx-6">
        <table className="w-full min-w-[620px] text-base">
          <thead className="border-y border-line bg-canvas">
            <tr>
              <th className={th}>{t.settings.team.name}</th>
              <th className={th}>{t.settings.team.role}</th>
              <th className={th}>{t.settings.team.projects}</th>
              <th className={th}>{t.settings.team.telegram}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {EMPLOYEES.map((e) => (
              <tr key={e.id}>
                <td className={td}><span className="flex items-center gap-2.5"><Avatar id={e.id} size={28} />{e.name}</span></td>
                <td className={td}>
                  <Select defaultValue={e.role} className="h-8 w-40 text-sm" aria-label={`${t.settings.team.role}: ${e.name}`}>
                    <option value="owner">{t.roles.owner}</option>
                    <option value="manager">{t.roles.manager}</option>
                    <option value="agent">{t.roles.agent}</option>
                  </Select>
                </td>
                <td className={cn(td, "text-sm text-ink-2")}>{e.projects.map((p) => PROJECTS.find((x) => x.id === p)!.name).join(", ")}</td>
                <td className={td}>{e.telegram ? <Badge tone="ok" icon="check">{t.settings.team.linked}</Badge> : <Badge tone="warn" icon="alert">{t.settings.team.notLinked}</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted">Mariam hasn&apos;t linked Telegram yet, so her new-inquiry alerts fall back to email.</p>
    </Panel>
  );
}

function Assignment({ onSave }: { onSave: () => void }) {
  const [method, setMethod] = useState<"rr" | "manual">("rr");
  const [business, setBusiness] = useState(true);
  return (
    <Panel title={t.settings.sections.assignment} onSave={onSave}>
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-2">{t.settings.assignment.method}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {([["rr", t.settings.assignment.roundRobin, t.settings.assignment.roundRobinHelp], ["manual", t.settings.assignment.manual, t.settings.assignment.manualHelp]] as const).map(([id, label, help]) => (
            <label key={id} className={cn("flex cursor-pointer gap-3 rounded-md border p-3", method === id ? "border-ink-2 bg-subtle" : "border-line-2 hover:bg-canvas")}>
              <input type="radio" name="method" checked={method === id} onChange={() => setMethod(id)} className="mt-1 accent-[#0f1a2e]" />
              <span><span className="block text-base font-medium">{label}</span><span className="mt-0.5 block text-sm text-muted">{help}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Field label={t.settings.assignment.target} hint="Business minutes"><Select defaultValue="15"><option value="5">5 min</option><option value="10">10 min</option><option value="15">15 min</option><option value="30">30 min</option></Select></Field>
        <Field label={t.settings.assignment.escalation} hint="Business minutes"><Select defaultValue="30"><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option></Select></Field>
        <Field label={t.settings.assignment.escalateTo}><Select defaultValue={MANAGER.id}>{EMPLOYEES.filter((e) => e.role !== "agent").map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</Select></Field>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4 rounded-md border border-line p-3">
        <div><div className="text-base font-medium">{t.settings.assignment.businessOnly}</div><div className="text-sm text-muted">{t.settings.assignment.businessOnlyHelp}</div></div>
        <Toggle on={business} onChange={setBusiness} label={t.settings.assignment.businessOnly} />
      </div>
    </Panel>
  );
}

function Notifications({ onSave }: { onSave: () => void }) {
  const items = [
    ["newLead", t.settings.notifications.newLead, "Telegram", true],
    ["reminder", t.settings.notifications.reminder, "Telegram", true],
    ["escalation", t.settings.notifications.escalation, "Telegram", true],
    ["ownerDaily", t.settings.notifications.ownerDaily, "Telegram + email", true],
    ["weekly", t.settings.notifications.weekly, "Email", true],
    ["followUpDigest", t.settings.notifications.followUpDigest, "Telegram", false],
  ] as const;
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(items.map(([id, , , v]) => [id, v])));
  return (
    <Panel title={t.settings.sections.notifications} sub="Who is told what, and when" onSave={onSave}>
      <ul className="divide-y divide-line rounded-md border border-line">
        {items.map(([id, label, channel]) => (
          <li key={id} className="flex items-center justify-between gap-4 px-3 py-3">
            <div className="min-w-0">
              <div className="text-base text-ink">{label}</div>
              <div className="mt-0.5 flex items-center gap-1 text-sm text-muted"><Icon name="send" size={13} />{t.settings.notifications.channel}: {channel}</div>
            </div>
            <Toggle on={on[id]} onChange={(v) => setOn((s) => ({ ...s, [id]: v }))} label={label} />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">Messages carry the buyer&apos;s first name and the project, never the full phone number.</p>
    </Panel>
  );
}

const hhmm = (m: number | null) => (m === null ? "" : `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
function Hours({ onSave }: { onSave: () => void }) {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const [rows, setRows] = useState(WORKING_HOURS.map((w) => ({ ...w, isOpen: w.open !== null })));
  return (
    <Panel title={t.settings.sections.hours} sub={t.settings.hours.note} onSave={onSave}>
      <ul className="divide-y divide-line rounded-md border border-line">
        {order.map((d) => {
          const r = rows.find((x) => x.day === d)!;
          return (
            <li key={d} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
              <span className="w-28 text-base font-medium">{t.settings.days[d]}</span>
              <Toggle on={r.isOpen} onChange={(v) => setRows((xs) => xs.map((x) => (x.day === d ? { ...x, isOpen: v } : x)))} label={`${t.settings.days[d]} open`} />
              {r.isOpen ? (
                <span className="flex items-center gap-2">
                  <Input type="time" defaultValue={hhmm(r.open ?? 600)} className="h-8 w-28" aria-label={`${t.settings.days[d]} ${t.settings.hours.open}`} />
                  <span className="text-muted">–</span>
                  <Input type="time" defaultValue={hhmm(r.close ?? 1080)} className="h-8 w-28" aria-label={`${t.settings.days[d]} ${t.settings.hours.close}`} />
                </span>
              ) : (
                <span className="text-sm text-muted">{t.settings.hours.closed}</span>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function Projects({ onSave }: { onSave: () => void }) {
  return (
    <Panel title={t.settings.sections.projects} sub="Each project has its own team and inquiry sources" action={<Button size="sm" icon="plus" onClick={onSave}>{t.settings.projects.add}</Button>}>
      <div className="grid gap-3 md:grid-cols-2">
        {PROJECTS.map((p) => {
          const team = EMPLOYEES.filter((e) => e.role === "agent" && e.projects.includes(p.id));
          const count = LEADS.filter((l) => l.project === p.id).length;
          return (
            <div key={p.id} className="rounded-md border border-line p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-md font-semibold">{p.name}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-sm text-muted"><Icon name="pin" size={13} />{p.location}</div>
                </div>
                <Badge tone="ok">{t.settings.projects.selling}</Badge>
              </div>
              <p className="mt-2 text-sm text-ink-2">{p.description}</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted">{t.settings.projects.team}</dt><dd className="flex -space-x-1.5">{team.map((e) => <Avatar key={e.id} id={e.id} size={24} className="ring-2 ring-surface" />)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">{t.settings.projects.sources}</dt><dd className="text-right">Meta Lead Ads, website form, quick-add</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">Inquiries, 60 days</dt><dd className="tnum">{count}</dd></div>
              </dl>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
