"use client";
/* App shell: sidebar (company + project selector, navigation), top bar (search, notifications, user menu), mobile navigation. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { COMPANY, MANAGER, OWNER, PROJECTS, emp } from "@/lib/demo/data";
import { fmtMin, fmtWhen } from "@/lib/format";
import { LOCALES, t } from "@/lib/i18n";
import { followUpState, inProject, isUnhandled, waitingMin } from "@/lib/metrics";
import { useDesk, type PreviewState } from "@/lib/store";
import { NOW } from "@/lib/time";
import { Icon, type IconName } from "./icons";
import { LeadDrawer } from "./lead";
import { Avatar, DemoBadge, Dropdown, IconButton, MenuDivider, MenuItem, MenuLabel, Toast, cn } from "./ui";

type NavItem = { href: string; label: string; short?: string; icon: IconName; badge?: "unhandled" | "overdue" };
export const NAV: NavItem[] = [
  { href: "/", label: t.nav.overview, icon: "home" },
  { href: "/leads", label: t.nav.leads, icon: "list", badge: "unhandled" },
  { href: "/response", label: t.nav.response, short: t.nav.responseShort, icon: "gauge" },
  { href: "/follow-ups", label: t.nav.followUps, icon: "calendar", badge: "overdue" },
  { href: "/advertising", label: t.nav.advertising, short: t.nav.advertisingShort, icon: "megaphone" },
  { href: "/reports", label: t.nav.reports, icon: "file" },
  { href: "/settings", label: t.nav.settings, icon: "settings" },
];
const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

function useBadges() {
  const { leads, project, preview } = useDesk();
  return useMemo(() => {
    // While a page shows its loading or error state, counts are unknown too.
    if (preview === "loading" || preview === "error") return { unhandled: 0, overdue: 0 };
    const scoped = leads.filter((l) => inProject(l, project));
    return {
      unhandled: scoped.filter(isUnhandled).length,
      overdue: scoped.flatMap((l) => l.followUps).filter((f) => followUpState(f) === "overdue").length,
    };
  }, [leads, project, preview]);
}

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${t.app.brand} ${t.app.name}`}>
      <span className="relative grid size-7 place-items-center rounded-md bg-ink text-[13px] font-bold text-white">
        R<span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-accent ring-2 ring-canvas" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block text-2xs font-semibold tracking-[0.14em] text-muted">{t.app.brand}</span>
          <span className="block text-base font-semibold tracking-tight text-ink">{t.app.name}</span>
        </span>
      )}
    </Link>
  );
}

function ProjectSwitcher({ full }: { full?: boolean }) {
  const { project, setProject } = useDesk();
  const current = project === "all" ? t.shell.allProjects : PROJECTS.find((p) => p.id === project)!.name;
  return (
    <Dropdown
      label={t.shell.project}
      width={264}
      trigger={({ open, toggle, id }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} className={cn("flex w-full items-center gap-2.5 rounded-md border border-line bg-surface text-left shadow-xs transition-colors hover:bg-subtle", full ? "px-2.5 py-2" : "h-9 px-2.5")}>
          {full && <span className="grid size-8 shrink-0 place-items-center rounded-md bg-subtle text-ink-2"><Icon name="building" size={17} /></span>}
          <span className="min-w-0 flex-1">
            {full && <span className="block truncate text-sm font-semibold text-ink">{COMPANY.name}</span>}
            <span className={cn("block truncate", full ? "text-xs text-muted" : "text-sm font-medium text-ink")}>{current}</span>
          </span>
          <Icon name="chevronDown" size={15} className="shrink-0 text-muted" />
        </button>
      )}
    >
      {(close) => (
        <>
          <MenuLabel>{t.shell.company}</MenuLabel>
          <MenuItem active icon="building" hint={t.app.demo}>{COMPANY.name}</MenuItem>
          <p className="px-2.5 pb-1 text-xs text-faint">{t.shell.workspaceNote}</p>
          <MenuDivider />
          <MenuLabel>{t.shell.project}</MenuLabel>
          <MenuItem active={project === "all"} onClick={() => { setProject("all"); close(); }}>{t.shell.allProjects}</MenuItem>
          {PROJECTS.map((p) => (
            <MenuItem key={p.id} active={project === p.id} onClick={() => { setProject(p.id); close(); }} hint={p.location.split(",")[1]?.trim()}>{p.name}</MenuItem>
          ))}
        </>
      )}
    </Dropdown>
  );
}

function PreviewSwitch() {
  const { preview, setPreview } = useDesk();
  const items: PreviewState[] = ["data", "empty", "loading", "error"];
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1 text-xs font-medium text-muted" title={t.shell.previewHint}>
        {t.shell.previewState}
        <Icon name="info" size={13} className="text-faint" />
      </div>
      <div role="radiogroup" aria-label={t.shell.previewState} className="grid grid-cols-4 gap-0.5 rounded-md bg-subtle p-0.5">
        {items.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={preview === s} onClick={() => setPreview(s)} className={cn("h-6 rounded-[5px] text-2xs font-medium transition-colors", preview === s ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink")}>
            {t.shell.states[s]}
          </button>
        ))}
      </div>
    </div>
  );
}

function DemoBox() {
  return (
    <div className="rounded-lg border border-line bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <DemoBadge />
        <span className="tnum text-xs text-muted">{fmtWhen(NOW)}</span>
      </div>
      <p className="mt-2 text-xs leading-4 text-muted">{t.app.demoLong}</p>
      <div className="mt-3"><PreviewSwitch /></div>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const badges = useBadges();
  return (
    <nav aria-label="Main" className="space-y-0.5">
      {NAV.map((n) => {
        const on = isActive(path, n.href);
        const count = n.badge ? badges[n.badge] : 0;
        return (
          <Link key={n.href} href={n.href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={cn("relative flex h-9 items-center gap-2.5 rounded-md px-2.5 text-base font-medium transition-colors", on ? "bg-surface text-ink shadow-xs ring-1 ring-line" : "text-muted hover:bg-black/[0.035] hover:text-ink")}>
            {on && <span className="absolute inset-y-2 -left-3 w-[3px] rounded-r bg-accent" aria-hidden />}
            <Icon name={n.icon} size={17} className={on ? "text-ink" : "text-faint"} />
            <span className="flex-1 truncate">{n.label}</span>
            {count > 0 && <span className="tnum rounded-sm bg-bad-soft px-1.5 text-xs font-semibold leading-5 text-bad">{count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-canvas px-3 py-4 lg:flex">
      <div className="px-1.5"><Logo /></div>
      <div className="mt-5"><ProjectSwitcher full /></div>
      <div className="mt-5 flex-1 overflow-y-auto"><NavLinks /></div>
      <DemoBox />
    </aside>
  );
}

function Notifications() {
  const { leads, project, openLead, preview } = useDesk();
  const items = useMemo(() => {
    if (preview === "loading" || preview === "error") return { un: [], overdue: [] };
    const scoped = leads.filter((l) => inProject(l, project));
    const un = scoped.filter(isUnhandled).sort((a, b) => a.receivedAt - b.receivedAt);
    const overdue = scoped.flatMap((l) => l.followUps).filter((f) => followUpState(f) === "overdue");
    return { un, overdue };
  }, [leads, project, preview]);
  const count = items.un.length + (items.overdue.length ? 1 : 0);
  return (
    <Dropdown
      label={t.shell.notifications}
      align="right"
      width={340}
      trigger={({ open, toggle, id }) => <IconButton icon="bell" label={t.shell.notifications} badge={count} onClick={toggle} aria-expanded={open} aria-controls={id} />}
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between px-2.5 py-2">
            <span className="text-sm font-semibold">{t.shell.notifications}</span>
            <span className="text-xs text-muted">{fmtWhen(NOW)}</span>
          </div>
          {count === 0 && <p className="px-2.5 pb-3 text-sm text-muted">{t.shell.noNotifications}</p>}
          {items.un.map((l) => {
            const w = waitingMin(l);
            return (
              <button key={l.id} type="button" onClick={() => { openLead(l.id); close(); }} className="flex w-full gap-2.5 rounded-md px-2.5 py-2 text-left hover:bg-subtle">
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", w > 30 ? "bg-bad" : w >= 15 ? "bg-bad/70" : "bg-warn")} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-ink"><b className="font-medium">{l.name}</b> {w > 30 ? t.shell.escalatedNote(MANAGER.name.split(" ")[0]) : t.shell.waitingNote}</span>
                  <span className="tnum block text-xs text-muted">{fmtMin(w)} · {emp(l.assignee)?.name ?? t.common.unassigned}</span>
                </span>
              </button>
            );
          })}
          {items.overdue.length > 0 && (
            <Link href="/follow-ups" onClick={close} className="flex gap-2.5 rounded-md px-2.5 py-2 hover:bg-subtle">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-bad" />
              <span className="text-sm font-medium text-ink">{t.shell.overdueNote(items.overdue.length)}</span>
            </Link>
          )}
        </div>
      )}
    </Dropdown>
  );
}

function UserMenu() {
  return (
    <Dropdown
      label="Account"
      align="right"
      width={250}
      trigger={({ open, toggle, id }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-label="Account" className="flex items-center gap-2 rounded-md p-1 pr-1.5 hover:bg-subtle">
          <Avatar id={OWNER.id} size={28} />
          <span className="hidden text-left leading-tight xl:block">
            <span className="block text-sm font-medium text-ink">{OWNER.name}</span>
            <span className="block text-xs text-muted">{t.roles.owner}</span>
          </span>
          <Icon name="chevronDown" size={14} className="hidden text-muted xl:block" />
        </button>
      )}
    >
      {() => (
        <>
          <div className="px-2.5 py-2">
            <div className="text-sm font-medium">{OWNER.name}</div>
            <div className="text-xs text-muted">{t.roles.owner} · {COMPANY.name}</div>
          </div>
          <MenuDivider />
          <MenuLabel>{t.shell.language}</MenuLabel>
          {LOCALES.map((l) => <MenuItem key={l.id} active={l.ready} disabled={!l.ready} hint={l.ready ? undefined : t.shell.planned}>{l.label}</MenuItem>)}
          <MenuDivider />
          <MenuItem icon="settings" onClick={() => undefined} disabled hint={t.shell.planned}>Profile</MenuItem>
          <p className="px-2.5 py-2 text-xs text-faint">{t.shell.signOutNote}</p>
        </>
      )}
    </Dropdown>
  );
}

function GlobalSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <form
      role="search"
      className="relative w-full max-w-sm"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/leads?q=${encodeURIComponent(q.trim())}` : "/leads");
        setQ("");
        ref.current?.blur();
      }}
    >
      <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
      <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={t.shell.searchPlaceholder} aria-label={t.shell.searchPlaceholder} className="h-9 w-full rounded-md border border-line bg-subtle pl-9 pr-9 text-base outline-none transition placeholder:text-faint focus:border-line-2 focus:bg-surface focus:ring-2 focus:ring-ink/10" />
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line-2 bg-surface px-1.5 text-2xs text-faint">/</kbd>
    </form>
  );
}

function TopBar({ onMore }: { onMore: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur-sm lg:bg-canvas/90">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="lg:hidden"><Logo compact /></div>
        <div className="min-w-0 flex-1 lg:hidden"><div className="max-w-[220px]"><ProjectSwitcher /></div></div>
        <div className="hidden flex-1 lg:block"><GlobalSearch /></div>
        <div className="flex items-center gap-1">
          <DemoBadge className="mr-1" />
          <Notifications />
          <UserMenu />
          <IconButton icon="menu" label={t.nav.menu} onClick={onMore} className="hidden md:grid lg:hidden" />
        </div>
      </div>
    </header>
  );
}

const MOBILE_PRIMARY = ["/", "/leads", "/follow-ups", "/response"];
function MobileNav({ onMore, moreOpen }: { onMore: () => void; moreOpen: boolean }) {
  const path = usePathname();
  const badges = useBadges();
  const items = NAV.filter((n) => MOBILE_PRIMARY.includes(n.href));
  const moreActive = !items.some((n) => isActive(path, n.href));
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {items.map((n) => {
          const on = isActive(path, n.href);
          const count = n.badge ? badges[n.badge] : 0;
          return (
            <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={cn("relative flex flex-col items-center justify-center gap-1 text-2xs font-medium", on ? "text-ink" : "text-muted")}>
              {on && <span className="absolute inset-x-5 top-0 h-[2px] rounded-b bg-accent" aria-hidden />}
              <span className="relative">
                <Icon name={n.icon} size={20} />
                {count > 0 && <span className="tnum absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-2xs font-semibold text-white">{count}</span>}
              </span>
              {n.short ?? n.label}
            </Link>
          );
        })}
        <button type="button" onClick={onMore} aria-expanded={moreOpen} className={cn("relative flex flex-col items-center justify-center gap-1 text-2xs font-medium", moreActive || moreOpen ? "text-ink" : "text-muted")}>
          {moreActive && <span className="absolute inset-x-5 top-0 h-[2px] rounded-b bg-accent" aria-hidden />}
          <Icon name="more" size={20} />
          {t.nav.more}
        </button>
      </div>
    </nav>
  );
}

function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = usePathname();
  const prev = useRef(path);
  useEffect(() => {
    if (prev.current !== path) onClose();
    prev.current = path;
  }, [path, onClose]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
      <div className="absolute inset-0 bg-ink/25" onClick={onClose} />
      <div className="sheet-in absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-xl bg-canvas p-4 pb-[calc(env(safe-area-inset-bottom)+16px)] shadow-pop md:inset-y-0 md:left-auto md:right-0 md:w-[320px] md:rounded-none">
        <div className="mb-4 flex items-center justify-between">
          <Logo />
          <IconButton icon="x" label={t.nav.close} onClick={onClose} />
        </div>
        <ProjectSwitcher full />
        <div className="mt-4"><NavLinks onNavigate={onClose} /></div>
        <div className="mt-4"><DemoBox /></div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { toastMsg } = useDesk();
  const [more, setMore] = useState(false);
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-white">{t.app.skip}</a>
      <Sidebar />
      <div className="lg:pl-[248px]">
        <TopBar onMore={() => setMore(true)} />
        <main id="main" className="mx-auto w-full max-w-[1320px] px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12">{children}</main>
      </div>
      <MobileNav onMore={() => setMore((m) => !m)} moreOpen={more} />
      <MoreSheet open={more} onClose={() => setMore(false)} />
      <LeadDrawer />
      <Toast msg={toastMsg} />
    </div>
  );
}
