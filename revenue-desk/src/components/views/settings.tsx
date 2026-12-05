"use client";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { STORAGE_VERSION } from "@/lib/demo/seed";
import { isActive } from "@/lib/logic";
import { isPresentation } from "@/lib/presentation";
import { useDesk, type Preview } from "@/lib/store";
import { LANGS, ROLES, type Agent, type Lang, type Role } from "@/lib/types";
import { AgentAvatar } from "../domain";
import { Icon, type IconName } from "../icons";
import { Badge, Button, ButtonLink, Card, CardHeader, Confirm, Field, Input, Modal, PageHeader, Segmented, Select, Toggle, cn } from "../ui";

const SECTIONS = ["company", "team", "preferences", "deals", "integrations", "data", "about"] as const;
const ICONS: Record<(typeof SECTIONS)[number], IconName> = { company: "building", team: "users", preferences: "sliders", deals: "coins", integrations: "link", data: "refresh", about: "info" };
const PHONE = /^\+?[\d\s()-]{7,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function SettingsView() {
  const { t } = useI18n();
  return (
    <div>
      <PageHeader title={t.settings.title} sub={t.settings.sub} />
      <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
        <nav aria-label={t.settings.title} className="no-print scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-20 lg:mx-0 lg:flex-col lg:self-start lg:px-0">
          {SECTIONS.map((s) => (
            <a key={s} href={`#${s}`} className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-subtle hover:text-ink">
              <Icon name={ICONS[s]} size={16} />{t.settings.sections[s]}
            </a>
          ))}
        </nav>
        <div className="min-w-0 space-y-4">
          <Company />
          <Team />
          <Preferences />
          <Deals />
          <Integrations />
          <DemoData />
          <About />
        </div>
      </div>
    </div>
  );
}

function Section({ id, children, right }: { id: (typeof SECTIONS)[number]; children: React.ReactNode; right?: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <Card as="section" className="scroll-mt-20">
      <div id={id} className="-mt-20 pt-20" aria-hidden />
      <CardHeader title={t.settings.sections[id]} icon={ICONS[id]} right={right} />
      {children}
    </Card>
  );
}

function Company() {
  const desk = useDesk();
  const { t, tx } = useI18n();
  const c = desk.raw.company;
  const [v, setV] = useState({ name: c.name, legalName: c.legalName, phone: c.phone, email: c.email, website: c.website, address: tx(c.address) });
  const [err, setErr] = useState<Record<string, string | undefined>>({});
  const dirty = v.name !== c.name || v.legalName !== c.legalName || v.phone !== c.phone || v.email !== c.email || v.website !== c.website || v.address !== tx(c.address);
  const save = () => {
    const e = { name: v.name.trim() ? undefined : t.validation.required, phone: v.phone.trim() && !PHONE.test(v.phone.trim()) ? t.validation.phone : undefined, email: v.email.trim() && !EMAIL.test(v.email.trim()) ? t.validation.email : undefined };
    setErr(e);
    if (Object.values(e).some(Boolean)) return;
    desk.updateCompany({ ...v, name: v.name.trim(), address: v.address === tx(c.address) ? c.address : v.address });
    desk.toast(t.settings.company.saved);
  };
  const F = (k: keyof typeof v, label: string, type = "text") => (
    <Field label={label} error={err[k]} required={k === "name"} htmlFor={`co-${k}`}><Input id={`co-${k}`} type={type} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} aria-invalid={!!err[k]} /></Field>
  );
  return (
    <Section id="company">
      <div className="relative -mx-4 -mt-1 mb-4 h-32 overflow-hidden sm:-mx-5 sm:h-40">
        <img src="/images/brand/office.jpg" alt="" aria-hidden loading="lazy" decoding="async" className="h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-surface/70 to-transparent" />
      </div>
      <form className="grid gap-3.5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        {F("name", t.settings.company.name)}{F("legalName", t.settings.company.legal)}{F("phone", t.settings.company.phone, "tel")}{F("email", t.settings.company.email, "email")}{F("website", t.settings.company.website)}{F("address", t.settings.company.address)}
        <div className="flex justify-end gap-2 sm:col-span-2">
          {dirty && <Button onClick={() => setV({ name: c.name, legalName: c.legalName, phone: c.phone, email: c.email, website: c.website, address: tx(c.address) })}>{t.common.cancel}</Button>}
          <Button type="submit" variant="primary" disabled={!dirty}>{t.common.saveChanges}</Button>
        </div>
      </form>
    </Section>
  );
}

function Team() {
  const desk = useDesk();
  const { t, tx } = useI18n();
  const [edit, setEdit] = useState<Agent | "new" | null>(null);
  return (
    <Section id="team" right={<Button size="sm" icon="userPlus" onClick={() => setEdit("new")}>{t.settings.team.add}</Button>}>
      <ul className="-mx-4 divide-y divide-line border-y border-line sm:-mx-5">
        {desk.raw.agents.map((a) => {
          const n = desk.raw.leads.filter((l) => l.agentId === a.id && isActive(l)).length;
          return (
            <li key={a.id} className={cn("flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5", !a.active && "opacity-60")}>
              <AgentAvatar agent={a} size={34} />
              <div className="min-w-0 flex-1 basis-40">
                <div className="flex items-center gap-2 text-sm font-medium">{tx(a.name)}{a.id === desk.raw.meId && <Badge tone="outline">{t.common.you}</Badge>}</div>
                <div className="truncate text-xs text-muted">{t.role[a.role]} · {a.phone} · {a.email}</div>
              </div>
              <span className="text-xs text-muted">{t.settings.team.clients(n)}</span>
              <Badge tone={a.active ? "ok" : "neutral"}>{a.active ? t.settings.team.active : t.settings.team.inactive}</Badge>
              <Button size="sm" variant="ghost" icon="pencil" onClick={() => setEdit(a)} aria-label={`${t.common.edit}: ${tx(a.name)}`}>{t.common.edit}</Button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-muted">{t.settings.team.deactivateHelp}</p>
      {edit && <AgentForm agent={edit === "new" ? undefined : edit} onClose={() => setEdit(null)} />}
    </Section>
  );
}

function AgentForm({ agent, onClose }: { agent?: Agent; onClose: () => void }) {
  const desk = useDesk();
  const { t, tx } = useI18n();
  const [v, setV] = useState({ name: tx(agent?.name), role: (agent?.role ?? "agent") as Role, phone: agent?.phone ?? "", email: agent?.email ?? "", active: agent?.active ?? true });
  const [err, setErr] = useState<Record<string, string | undefined>>({});
  const isMe = agent?.id === desk.raw.meId;
  const save = () => {
    const e = { name: v.name.trim() ? undefined : t.validation.required, phone: !v.phone.trim() ? t.validation.required : PHONE.test(v.phone.trim()) ? undefined : t.validation.phone, email: v.email.trim() && !EMAIL.test(v.email.trim()) ? t.validation.email : undefined };
    setErr(e);
    if (Object.values(e).some(Boolean)) return;
    desk.saveAgent({ id: agent?.id, name: agent && v.name === tx(agent.name) ? agent.name : v.name.trim(), role: v.role, phone: v.phone.trim(), email: v.email.trim(), active: isMe ? true : v.active, color: agent?.color ?? 0 });
    desk.toast(t.settings.team.saved);
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={agent ? t.settings.team.edit : t.settings.team.add} footer={<><Button onClick={onClose}>{t.common.cancel}</Button><Button variant="primary" onClick={save}>{t.common.save}</Button></>}>
      <form className="grid gap-3.5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        <Field label={t.settings.team.name} required error={err.name} htmlFor="ag-name"><Input id="ag-name" data-autofocus value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} aria-invalid={!!err.name} /></Field>
        <Field label={t.settings.team.role} htmlFor="ag-role"><Select id="ag-role" value={v.role} onChange={(e) => setV({ ...v, role: e.target.value as Role })}>{ROLES.map((r) => <option key={r} value={r}>{t.role[r]}</option>)}</Select></Field>
        <Field label={t.settings.team.phone} required error={err.phone} htmlFor="ag-phone"><Input id="ag-phone" type="tel" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} aria-invalid={!!err.phone} /></Field>
        <Field label={t.settings.team.email} error={err.email} htmlFor="ag-email"><Input id="ag-email" type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} aria-invalid={!!err.email} /></Field>
        <div className="sm:col-span-2"><Toggle on={v.active} disabled={isMe} onChange={(x) => setV({ ...v, active: x })} label={t.settings.team.active} showLabel /><p className="mt-1 text-xs text-muted">{t.settings.team.deactivateHelp}</p></div>
      </form>
    </Modal>
  );
}

function Preferences() {
  const desk = useDesk();
  const { t, lang, setLang } = useI18n();
  const s = desk.raw.settings;
  const names: Record<Lang, string> = { hy: "Հայերեն", ru: "Русский", en: "English" };
  const set = (p: Partial<typeof s>) => { desk.updateSettings(p); desk.toast(t.settings.preferences.saved); };
  const Row = ({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) => (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0"><div className="text-sm font-medium">{label}</div>{help && <div className="text-xs text-muted">{help}</div>}</div>
      {children}
    </div>
  );
  return (
    <Section id="preferences">
      <div className="divide-y divide-line">
        <Row label={t.settings.preferences.language} help={t.settings.preferences.languageHelp}>
          <Segmented label={t.settings.preferences.language} value={lang} onChange={(l) => setLang(l)} items={LANGS.map((l) => ({ id: l, label: names[l] }))} />
        </Row>
        <Row label={t.settings.preferences.leadsView}><Segmented label={t.settings.preferences.leadsView} value={s.leadsView} onChange={(v) => set({ leadsView: v })} items={[{ id: "table", label: t.common.table, icon: "list" }, { id: "board", label: t.common.board, icon: "board" }]} /></Row>
        <Row label={t.settings.preferences.propertiesView}><Segmented label={t.settings.preferences.propertiesView} value={s.propertiesView} onChange={(v) => set({ propertiesView: v })} items={[{ id: "grid", label: t.common.grid, icon: "grid" }, { id: "table", label: t.common.table, icon: "list" }]} /></Row>
        <Row label={t.settings.preferences.compact} help={t.settings.preferences.compactHelp}><Toggle on={s.compact} onChange={(v) => set({ compact: v })} label={t.settings.preferences.compact} /></Row>
        <Row label={t.settings.preferences.reduceMotion} help={t.settings.preferences.reduceMotionHelp}><Toggle on={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} label={t.settings.preferences.reduceMotion} /></Row>
      </div>
    </Section>
  );
}

function Deals() {
  const desk = useDesk();
  const { t } = useI18n();
  const s = desk.raw.settings;
  const [v, setV] = useState({ usdRate: String(s.usdRate), sale: String(s.saleCommissionPct), rent: String(s.rentCommissionPct) });
  const [err, setErr] = useState<Record<string, string | undefined>>({});
  const n = (x: string) => Number(x.replace(",", "."));
  const dirty = n(v.usdRate) !== s.usdRate || n(v.sale) !== s.saleCommissionPct || n(v.rent) !== s.rentCommissionPct;
  const save = () => {
    const bad = (x: string, max: number) => (!x.trim() ? t.validation.required : Number.isFinite(n(x)) && n(x) > 0 && n(x) <= max ? undefined : t.validation.positive);
    const e = { usdRate: bad(v.usdRate, 10000), sale: bad(v.sale, 100), rent: bad(v.rent, 200) };
    setErr(e);
    if (Object.values(e).some(Boolean)) return;
    desk.updateSettings({ usdRate: n(v.usdRate), saleCommissionPct: n(v.sale), rentCommissionPct: n(v.rent) });
    desk.toast(t.settings.deals.saved);
  };
  return (
    <Section id="deals">
      <form className="grid gap-3.5 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        <Field label={t.settings.deals.usdRate} hint={t.settings.deals.usdRateHelp} error={err.usdRate} htmlFor="st-rate"><Input id="st-rate" inputMode="decimal" value={v.usdRate} onChange={(e) => setV({ ...v, usdRate: e.target.value })} aria-invalid={!!err.usdRate} /></Field>
        <Field label={t.settings.deals.sale} error={err.sale} htmlFor="st-sale"><Input id="st-sale" inputMode="decimal" value={v.sale} onChange={(e) => setV({ ...v, sale: e.target.value })} aria-invalid={!!err.sale} /></Field>
        <Field label={t.settings.deals.rent} error={err.rent} htmlFor="st-rent"><Input id="st-rent" inputMode="decimal" value={v.rent} onChange={(e) => setV({ ...v, rent: e.target.value })} aria-invalid={!!err.rent} /></Field>
        <div className="flex justify-end sm:col-span-3"><Button type="submit" variant="primary" disabled={!dirty}>{t.common.saveChanges}</Button></div>
      </form>
    </Section>
  );
}

function Integrations() {
  const { t } = useI18n();
  const items = Object.entries(t.settings.integrations.items) as [string, string][];
  return (
    <Section id="integrations">
      <p className="mb-3 text-sm text-ink-2">{t.settings.integrations.intro}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map(([k, label]) => {
          const [name, desc] = label.split(" — ");
          return (
            <li key={k} className="flex items-start gap-3 rounded-lg border border-line px-3 py-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-subtle text-faint"><Icon name="link" size={15} /></span>
              <div className="min-w-0 flex-1"><div className="text-sm font-medium">{name}</div>{desc && <div className="text-xs text-muted">{desc}</div>}</div>
              <Badge tone="neutral" title={t.settings.integrations.unavailable}>{t.settings.integrations.notConnected}</Badge>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function DemoData() {
  const desk = useDesk();
  const { t } = useI18n();
  const [confirm, setConfirm] = useState(false);
  const presenting = isPresentation();
  const kb = useMemo(() => { try { return Math.round(JSON.stringify(desk.raw).length / 1024); } catch { return 0; } }, [desk.raw]);
  return (
    <Section id="data">
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-medium">{t.settings.data.storage}</h3>
          <p className="mt-1 text-sm text-muted">{t.settings.data.storageText(kb)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3">
          <div className="min-w-0 flex-1 basis-64"><h3 className="text-sm font-medium">{t.settings.data.reset}</h3><p className="mt-0.5 text-xs text-muted">{t.settings.data.resetText}</p></div>
          <Button variant="danger" icon="refresh" onClick={() => setConfirm(true)}>{t.settings.data.reset}</Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3">
          <div className="min-w-0 flex-1 basis-64"><h3 className="text-sm font-medium">{t.settings.data.presentation}</h3><p className="mt-0.5 text-xs text-muted">{presenting ? t.settings.data.presentationOn : t.settings.data.presentationText}</p></div>
          <ButtonLink href={presenting ? "/demo/exit" : "/demo"} icon={presenting ? "x" : "refresh"}>{presenting ? t.settings.data.presentationStop : t.settings.data.presentationStart}</ButtonLink>
        </div>
        {!presenting && <div>
          <h3 className="text-sm font-medium">{t.settings.data.preview}</h3>
          <p className="mb-2 mt-0.5 text-xs text-muted">{t.settings.data.previewText}</p>
          <Segmented<Preview> label={t.settings.data.preview} value={desk.preview} onChange={desk.setPreview} items={(["data", "empty", "loading", "error"] as const).map((p) => ({ id: p, label: t.settings.data.previewStates[p] }))} />
        </div>}
      </div>
      <Confirm open={confirm} onClose={() => setConfirm(false)} title={t.settings.data.resetTitle} text={t.settings.data.resetConfirm} confirmLabel={t.settings.data.reset} onConfirm={() => { desk.resetDemo(); desk.toast(t.settings.data.resetDone); }} />
    </Section>
  );
}

function About() {
  const { db } = useDesk();
  const { t, f } = useI18n();
  return (
    <Section id="about">
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div><dt className="text-xs text-muted">{t.app.brand} {t.app.product}</dt><dd className="mt-0.5 font-medium">{t.settings.about.version} 0.2.0</dd></div>
        <div><dt className="text-xs text-muted">{t.settings.about.storage}</dt><dd className="mt-0.5 font-medium">v{STORAGE_VERSION}</dd></div>
        <div><dt className="text-xs text-muted">{t.settings.about.seeded}</dt><dd className="mt-0.5 font-medium">{f.dayLong(db.seededAt)}, {f.time(db.seededAt)}</dd></div>
        <div><dt className="text-xs text-muted">{t.settings.about.build}</dt><dd className="mt-0.5 text-ink-2">{t.settings.about.buildText}</dd></div>
        <div><dt className="text-xs text-muted">{t.settings.about.photos}</dt><dd className="mt-0.5 text-ink-2">{t.settings.about.photosText}</dd></div>
      </dl>
      <p className="mt-4 rounded-lg bg-accent-soft px-3 py-2 text-xs text-accent-ink">{t.app.demoLong}</p>
    </Section>
  );
}
