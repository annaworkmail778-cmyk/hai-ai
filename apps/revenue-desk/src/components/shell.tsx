"use client";
/* App frame: sidebar (desktop), top bar with search / create / language / notifications, bottom nav (mobile). */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, computeAlerts, isUnhandled, isLiveViewing, taskState, type Alert } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { sameDay } from "@/lib/time";
import { LANGS, type Lang } from "@/lib/types";
import { DialogProvider, useDialogs } from "./dialogs";
import { AgentAvatar, PropertyThumb } from "./domain";
import { Icon, type IconName } from "./icons";
import { Badge, Button, CardSkeleton, Dropdown, ErrorState, KpiSkeleton, MenuDivider, MenuItem, MenuLabel, Toast, cn } from "./ui";

type NavId = "dashboard" | "leads" | "properties" | "finder" | "viewings" | "followUps" | "analytics" | "settings";
const NAV: { id: NavId; href: string; icon: IconName }[] = [
  { id: "dashboard", href: "/", icon: "home" },
  { id: "leads", href: "/leads", icon: "users" },
  { id: "properties", href: "/properties", icon: "building" },
  { id: "finder", href: "/find", icon: "mic" },
  { id: "viewings", href: "/viewings", icon: "calendar" },
  { id: "followUps", href: "/follow-ups", icon: "tasks" },
  { id: "analytics", href: "/analytics", icon: "chart" },
  { id: "settings", href: "/settings", icon: "settings" },
];
const isOn = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <DialogProvider>
      <Frame>{children}</Frame>
    </DialogProvider>
  );
}

function useCounts() {
  const { db, now } = useDesk();
  return useMemo(() => ({
    leads: db.leads.filter(isUnhandled).length,
    viewings: db.viewings.filter((v) => isLiveViewing(v) && sameDay(v.start, now)).length,
    followUps: db.tasks.filter((t) => taskState(t, now) === "overdue").length,
  }), [db, now]);
}

function Frame({ children }: { children: ReactNode }) {
  const desk = useDesk();
  const { t } = useI18n();
  const path = usePathname();
  const counts = useCounts();
  const [more, setMore] = useState(false);
  const { compact, reduceMotion } = desk.raw.settings;
  useEffect(() => {
    const h = document.documentElement;
    if (compact) h.dataset.density = "compact"; else delete h.dataset.density;
    if (reduceMotion) h.dataset.motion = "reduce"; else delete h.dataset.motion;
  }, [compact, reduceMotion]);
  useEffect(() => { setMore(false); window.scrollTo(0, 0); }, [path]);
  useEffect(() => {
    const n = [...NAV].reverse().find((x) => isOn(path, x.href));
    document.title = `${n ? t.nav[n.id] : t.app.product} · ${t.app.brand} ${t.app.product}`;
  }, [path, t]);
  const toast = desk.toastState && desk.toastState.msg === "storage" ? { ...desk.toastState, msg: t.app.storageFull } : desk.toastState;

  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only z-[70] rounded-md bg-ink px-3 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">{t.app.skip}</a>
      <Sidebar counts={counts} />
      <div className="lg:pl-60">
        <TopBar />
        {desk.preview !== "data" && (
          <div className="no-print flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-warn/20 bg-warn-soft px-4 py-2 text-sm text-warn">
            <Icon name="eye" size={15} />{t.shell.previewBanner(t.settings.data.previewStates[desk.preview])}
            <button type="button" onClick={() => desk.setPreview("data")} className="font-medium underline underline-offset-2">{t.shell.backToData}</button>
          </div>
        )}
        <main id="main" className="print-full mx-auto w-full max-w-[1400px] px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12">
          {desk.preview === "loading" ? <LoadingPage /> : desk.preview === "error" ? <div className="rounded-xl border border-line bg-surface"><ErrorState onRetry={() => desk.setPreview("data")} /></div> : children}
        </main>
      </div>
      <BottomNav counts={counts} more={more} setMore={setMore} />
      <Toast toast={toast} />
    </div>
  );
}

function LoadingPage() {
  const { t } = useI18n();
  return (
    <div aria-busy="true" aria-label={t.states.loading}>
      <div className="skeleton mb-2 h-7 w-56" />
      <div className="skeleton mb-6 h-4 w-80 max-w-full" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <KpiSkeleton key={i} />)}</div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3"><CardSkeleton className="lg:col-span-2" rows={6} /><CardSkeleton rows={5} /></div>
    </div>
  );
}

/** RISEUP's mark, or the agency's own logo and name when an agency demo pack is loaded. */
function Brand() {
  const { t } = useI18n();
  const { db } = useDesk();
  const logo = db.company.logo;
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-md">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo ?? "/brand/riseup-r.png"} alt="" width={36} height={32} className={cn("h-8 w-9 shrink-0 object-contain", logo && "rounded-md")} />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-sm font-bold tracking-[0.08em] text-ink">{logo ? db.company.name : t.app.brand}</span>
        <span className="block truncate text-xs text-muted">{logo ? `${t.app.brand} ${t.app.product}` : t.app.product}</span>
      </span>
    </Link>
  );
}

function Sidebar({ counts }: { counts: ReturnType<typeof useCounts> }) {
  const { t, tx } = useI18n();
  const { db } = useDesk();
  const path = usePathname();
  const me = byId(db.agents, db.meId);
  return (
    <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface lg:flex">
      <div className="flex h-14 items-center px-4"><Brand /></div>
      <nav aria-label={t.nav.menu} className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
        {NAV.map((n) => {
          const on = isOn(path, n.href);
          const c = n.id === "leads" ? counts.leads : n.id === "viewings" ? counts.viewings : n.id === "followUps" ? counts.followUps : 0;
          return (
            <Link key={n.id} href={n.href} aria-current={on ? "page" : undefined} className={cn("group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-base font-medium transition-colors", on ? "bg-subtle text-ink" : "text-muted hover:bg-subtle/70 hover:text-ink")}>
              {on && <span className="absolute -left-2.5 top-2 h-5 w-[3px] rounded-r-full bg-accent" />}
              <Icon name={n.icon} size={18} className={on ? "text-ink" : "text-faint group-hover:text-muted"} />
              <span className="min-w-0 flex-1 truncate">{t.nav[n.id]}</span>
              {c > 0 && <span className={cn("tnum rounded-full px-1.5 text-xs leading-5", n.id === "followUps" ? "bg-bad-soft text-bad" : n.id === "leads" ? "bg-accent-soft text-accent-ink" : "bg-subtle text-muted ring-1 ring-line")}>{c}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-line p-3">
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-subtle px-2.5 py-2 text-xs text-muted" title={db.company.notice ? tx(db.company.notice) : t.app.demoLong}>
          <Badge tone="accent" className="!h-5">{t.app.demo}</Badge>
          <span className="truncate">{db.company.name}</span>
        </div>
        <div className="flex items-center gap-2.5 px-1" title={t.shell.noSignIn}>
          <AgentAvatar agent={me} size={30} />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-medium text-ink">{tx(me?.name)}</div>
            <div className="truncate text-xs text-muted">{me ? t.role[me.role] : ""}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function TopBar() {
  const { t } = useI18n();
  const [searchOpen, setSearchOpen] = useState(false);
  return (
    <header className="no-print sticky top-0 z-20 border-b border-line bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/75">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-2 px-4 sm:px-6 lg:px-8">
        <div className="lg:hidden"><Brand /></div>
        <GlobalSearch className={cn("min-w-0 flex-1 sm:max-w-md", searchOpen ? "fixed inset-x-0 top-0 z-30 flex h-14 items-center bg-surface px-3 sm:static sm:bg-transparent sm:px-0" : "hidden sm:block")} onClose={() => setSearchOpen(false)} autoFocus={searchOpen} />
        <div className="ml-auto flex items-center gap-1">
          <button type="button" aria-label={t.common.search} onClick={() => setSearchOpen(true)} className="grid size-9 place-items-center rounded-md text-muted hover:bg-subtle sm:hidden"><Icon name="search" size={18} /></button>
          <LanguageMenu />
          <Notifications />
          <CreateMenu />
        </div>
      </div>
    </header>
  );
}

function GlobalSearch({ className, onClose, autoFocus }: { className?: string; onClose: () => void; autoFocus: boolean }) {
  const { t, tx } = useI18n();
  const { db } = useDesk();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => { if (autoFocus) ref.current?.focus(); }, [autoFocus]);
  useEffect(() => {
    const c = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("mousedown", c);
    return () => window.removeEventListener("mousedown", c);
  }, []);
  const s = q.trim().toLowerCase();
  const digits = s.replace(/\D/g, "");
  const leads = s ? db.leads.filter((l) => tx(l.name).toLowerCase().includes(s) || l.id.toLowerCase().includes(s) || (digits.length >= 3 && l.phone.replace(/\D/g, "").includes(digits)) || (l.email ?? "").toLowerCase().includes(s)).slice(0, 5) : [];
  const props = s ? db.properties.filter((p) => tx(p.title).toLowerCase().includes(s) || tx(p.address).toLowerCase().includes(s) || p.id.toLowerCase().includes(s)).slice(0, 5) : [];
  const go = (href: string) => { router.push(href); setQ(""); setOpen(false); onClose(); ref.current?.blur(); };
  const first = leads[0] ? `/leads/${leads[0].id}` : props[0] ? `/properties/${props[0].id}` : null;
  return (
    <div ref={box} className={cn("relative", className)}>
      <div className="relative w-full">
        <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
        <input
          ref={ref} type="search" value={q} placeholder={t.shell.search} aria-label={t.shell.search} autoComplete="off"
          onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === "Enter" && first) go(first); if (e.key === "Escape") { setQ(""); setOpen(false); onClose(); ref.current?.blur(); } }}
          className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-10 text-base outline-none transition placeholder:text-faint focus:border-ink-2 focus:ring-2 focus:ring-ink/10"
        />
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 text-2xs text-faint sm:block">/</kbd>
      </div>
      <button type="button" onClick={onClose} className="ml-2 shrink-0 text-sm text-muted sm:hidden">{t.common.cancel}</button>
      {open && s && (
        <div className="pop-in absolute left-0 right-0 top-full z-40 mt-1.5 max-h-[70vh] overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-pop sm:right-auto sm:w-[28rem]">
          {!leads.length && !props.length && <p className="px-3 py-6 text-center text-sm text-muted">{t.shell.noResults}</p>}
          {leads.length > 0 && <MenuLabel>{t.shell.clients}</MenuLabel>}
          {leads.map((l) => (
            <button key={l.id} type="button" onClick={() => go(`/leads/${l.id}`)} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-subtle focus-visible:bg-subtle">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-subtle text-muted"><Icon name="user" size={15} /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{tx(l.name)}</span><span className="block truncate text-xs text-muted">{l.phone} · {t.stage[l.stage]}</span></span>
              <span className="text-2xs text-faint">{l.id}</span>
            </button>
          ))}
          {props.length > 0 && <MenuLabel>{t.nav.properties}</MenuLabel>}
          {props.map((p) => (
            <button key={p.id} type="button" onClick={() => go(`/properties/${p.id}`)} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-subtle focus-visible:bg-subtle">
              <span className="h-8 w-11 shrink-0 overflow-hidden rounded-md ring-1 ring-line"><PropertyThumb p={p} /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{tx(p.title)}</span><span className="block truncate text-xs text-muted">{t.listingStatus[p.status]}</span></span>
              <span className="text-2xs text-faint">{p.id}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LanguageMenu() {
  const { t, lang, setLang } = useI18n();
  const names: Record<Lang, string> = { hy: "Հայերեն", ru: "Русский", en: "English" };
  const short: Record<Lang, string> = { hy: "Հայ", ru: "Рус", en: "Eng" };
  return (
    <Dropdown label={t.shell.language} align="right" width={190} trigger={({ open, toggle, id }) => (
      <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" aria-label={`${t.shell.language}: ${names[lang]}`} className="flex h-9 items-center gap-1 rounded-md px-2 text-sm font-medium text-ink-2 hover:bg-subtle">
        <Icon name="globe" size={17} className="text-muted" /><span>{short[lang]}</span>
      </button>
    )}>
      {(close) => (
        <>
          <MenuLabel>{t.shell.language}</MenuLabel>
          {LANGS.map((l) => <MenuItem key={l} active={l === lang} onClick={() => { setLang(l); close(); }} hint={short[l]}><span lang={l}>{names[l]}</span></MenuItem>)}
        </>
      )}
    </Dropdown>
  );
}

/** One alert as text + link; shared by the notification menu and the dashboard. */
export function useAlertView() {
  const { t, tx, f } = useI18n();
  const { db } = useDesk();
  return (a: Alert): { text: string; href: string; tone: "bad" | "warn" | "info"; icon: IconName } => {
    switch (a.kind) {
      case "unhandled": return { text: t.dashboard.alertUnhandled(tx(byId(db.leads, a.leadId)?.name), a.min), href: `/leads/${a.leadId}`, tone: "bad", icon: "clock" };
      case "overdue": return { text: t.dashboard.alertOverdue(a.count), href: "/follow-ups", tone: "bad", icon: "tasks" };
      case "unassigned": return { text: t.dashboard.alertUnassigned(a.count), href: "/leads?agent=none", tone: "warn", icon: "userPlus" };
      case "conflict": { const v = byId(db.viewings, a.viewingId); return { text: `${t.dashboard.alertConflict(tx(byId(db.agents, a.agentId)?.name))}${v ? ` · ${f.when(v.start, Date.now())}` : ""}`, href: "/viewings", tone: "warn", icon: "calendar" }; }
      case "soldWithDeal": return { text: t.dashboard.alertSoldWithDeal(tx(byId(db.properties, a.propertyId)?.title)), href: `/leads/${a.leadId}`, tone: "warn", icon: "alert" };
    }
  };
}

function Notifications() {
  const { t } = useI18n();
  const { db, now } = useDesk();
  const alerts = useMemo(() => computeAlerts(db, now), [db, now]);
  const view = useAlertView();
  const router = useRouter();
  return (
    <Dropdown label={t.shell.notifications} align="right" width={340} trigger={({ open, toggle, id }) => (
      <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" aria-label={`${t.shell.notifications} (${alerts.length})`} className="relative grid size-9 place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink">
        <Icon name="bell" size={18} />
        {alerts.length > 0 && <span className="tnum absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-2xs font-semibold text-white ring-2 ring-canvas">{alerts.length}</span>}
      </button>
    )}>
      {(close) => (
        <>
          <MenuLabel>{t.shell.notifications}</MenuLabel>
          {!alerts.length && <p className="px-3 py-6 text-center text-sm text-muted">{t.shell.noNotifications}</p>}
          {alerts.map((a) => {
            const v = view(a);
            return <MenuItem key={a.id} icon={v.icon} onClick={() => { router.push(v.href); close(); }}><span className={cn("block text-sm", v.tone === "bad" ? "text-ink" : "text-ink-2")}>{v.text}</span></MenuItem>;
          })}
        </>
      )}
    </Dropdown>
  );
}

function CreateMenu() {
  const { t } = useI18n();
  const dlg = useDialogs();
  return (
    <Dropdown label={t.shell.create} align="right" width={230} trigger={({ open, toggle, id }) => (
      <Button variant="primary" size="md" icon="plus" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" className="ml-1 !px-2.5 sm:!px-3.5"><span className="hidden sm:inline">{t.shell.create}</span></Button>
    )}>
      {(close) => (
        <>
          <MenuItem icon="userPlus" onClick={() => { dlg.open({ kind: "lead" }); close(); }}>{t.shell.createLead}</MenuItem>
          <MenuItem icon="building" onClick={() => { dlg.open({ kind: "property" }); close(); }}>{t.shell.createProperty}</MenuItem>
          <MenuDivider />
          <MenuItem icon="calendar" onClick={() => { dlg.open({ kind: "viewing" }); close(); }}>{t.shell.createViewing}</MenuItem>
          <MenuItem icon="tasks" onClick={() => { dlg.open({ kind: "task" }); close(); }}>{t.shell.createTask}</MenuItem>
        </>
      )}
    </Dropdown>
  );
}

function BottomNav({ counts, more, setMore }: { counts: ReturnType<typeof useCounts>; more: boolean; setMore: (v: boolean) => void }) {
  const { t } = useI18n();
  const path = usePathname();
  const main = NAV.slice(0, 4);
  const rest = NAV.slice(4);
  const restOn = rest.some((n) => isOn(path, n.href));
  return (
    <>
      {more && (
        <div className="no-print fixed inset-0 z-40 lg:hidden" onKeyDown={(e) => e.key === "Escape" && setMore(false)}>
          <div className="fade-in absolute inset-0 bg-ink/30" onClick={() => setMore(false)} aria-hidden />
          <nav aria-label={t.nav.more} className="sheet-in absolute inset-x-0 bottom-0 rounded-t-2xl bg-surface p-3 pb-[calc(env(safe-area-inset-bottom)+5rem)] shadow-pop">
            {rest.map((n) => (
              <Link key={n.id} href={n.href} aria-current={isOn(path, n.href) ? "page" : undefined} className={cn("flex h-12 items-center gap-3 rounded-lg px-3 text-base font-medium", isOn(path, n.href) ? "bg-subtle text-ink" : "text-ink-2")}>
                <Icon name={n.icon} size={19} className="text-muted" />
                <span className="flex-1">{t.nav[n.id]}</span>
                {n.id === "followUps" && counts.followUps > 0 && <span className="tnum rounded-full bg-bad-soft px-1.5 text-xs leading-5 text-bad">{counts.followUps}</span>}
              </Link>
            ))}
          </nav>
        </div>
      )}
      <nav aria-label={t.nav.menu} className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="grid grid-cols-5">
          {main.map((n) => {
            const on = isOn(path, n.href) && !more;
            const c = n.id === "leads" ? counts.leads : n.id === "viewings" ? counts.viewings : 0;
            return (
              <Link key={n.id} href={n.href} aria-current={on ? "page" : undefined} className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-2xs font-medium", on ? "text-ink" : "text-muted")}>
                {on && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />}
                <span className="relative"><Icon name={n.icon} size={20} />{c > 0 && <span className="absolute -right-2 -top-1 size-2 rounded-full bg-accent ring-2 ring-surface" />}</span>
                <span className="max-w-full truncate px-1">{t.nav[n.id]}</span>
              </Link>
            );
          })}
          <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-2xs font-medium", more || restOn ? "text-ink" : "text-muted")}>
            {(more || restOn) && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />}
            <span className="relative"><Icon name="menu" size={20} />{counts.followUps > 0 && <span className="absolute -right-2 -top-1 size-2 rounded-full bg-bad ring-2 ring-surface" />}</span>
            {t.nav.more}
          </button>
        </div>
      </nav>
    </>
  );
}
