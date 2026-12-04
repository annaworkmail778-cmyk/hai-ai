"use client";
/*
 * Revenue Desk UI primitives. Patterns adapted from business-os/src/components/ui.tsx (Button, Badge, Card, Kpi, Drawer,
 * Tabs, Segmented, Toggle, Empty), re-tokenised for the navy/neutral palette and extended for lead statuses and SLA.
 */
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { emp } from "@/lib/demo/data";
import { fmtMin, initials } from "@/lib/format";
import { t } from "@/lib/i18n";
import { sla, type SlaState } from "@/lib/metrics";
import type { EmployeeId, Lead, LeadStatus, Recorded, SourceId } from "@/lib/types";
import { Icon, type IconName } from "./icons";

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- buttons ---------- */
type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-ink text-white hover:bg-ink-2 shadow-xs",
  secondary: "bg-surface text-ink border border-line-2 hover:bg-subtle shadow-xs",
  ghost: "text-ink-2 hover:bg-subtle",
  danger: "bg-surface text-bad border border-line-2 hover:bg-bad-soft",
};
const btnBase = "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:opacity-45 whitespace-nowrap";
const btnSize = { sm: "h-8 px-2.5 text-sm", md: "h-9 px-3.5 text-base" };

export function Button({ variant = "secondary", size = "md", icon, iconRight, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md"; icon?: IconName; iconRight?: IconName }) {
  return (
    <button type="button" {...rest} className={cn(btnBase, btnSize[size], BTN[variant], className)}>
      {icon && <Icon name={icon} size={size === "sm" ? 15 : 16} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "sm" ? 15 : 16} />}
    </button>
  );
}
export function ButtonLink({ href, variant = "secondary", size = "md", icon, iconRight, className, children }: { href: string; variant?: BtnVariant; size?: "sm" | "md"; icon?: IconName; iconRight?: IconName; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={cn(btnBase, btnSize[size], BTN[variant], className)}>
      {icon && <Icon name={icon} size={size === "sm" ? 15 : 16} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "sm" ? 15 : 16} />}
    </Link>
  );
}
export function IconButton({ icon, label, className, badge, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; badge?: number }) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} className={cn("relative grid size-9 place-items-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink", className)}>
      <Icon name={icon} size={18} />
      {!!badge && <span className="tnum absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-2xs font-semibold text-white">{badge}</span>}
    </button>
  );
}

/* ---------- badges ---------- */
export type Tone = "neutral" | "info" | "ok" | "warn" | "bad" | "accent" | "ink" | "badSolid";
const TONE: Record<Tone, string> = {
  neutral: "bg-subtle text-ink-2",
  info: "bg-info-soft text-info",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  accent: "bg-accent-soft text-accent-ink",
  ink: "bg-ink text-white",
  badSolid: "bg-bad text-white",
};
export function Badge({ tone = "neutral", children, className, icon, title }: { tone?: Tone; children: ReactNode; className?: string; icon?: IconName; title?: string }) {
  return (
    <span title={title} className={cn("inline-flex h-[22px] items-center gap-1 rounded-sm px-1.5 text-xs font-medium whitespace-nowrap", TONE[tone], className)}>
      {icon && <Icon name={icon} size={13} />}
      {children}
    </span>
  );
}

/** Lifecycle status: neutral chip + coloured dot. Urgency is shown separately by SlaBadge, never by status colour. */
export const STATUS_DOT: Record<LeadStatus, string> = {
  new: "bg-info",
  assigned: "bg-faint",
  contacted: "bg-ok",
  not_reached: "bg-warn",
  follow_up: "bg-warn",
  visit_scheduled: "bg-ink",
  completed: "bg-ok",
  lost: "bg-line-2",
};
export function StatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-sm border border-line bg-surface px-1.5 text-xs font-medium whitespace-nowrap", status === "lost" ? "text-muted" : "text-ink-2", className)}>
      {status === "completed" ? <Icon name="check" size={12} className="text-ok" strokeWidth={2.5} /> : <span className={cn("size-1.5 rounded-full", STATUS_DOT[status])} />}
      {t.status[status]}
    </span>
  );
}

const SLA_TONE: Record<SlaState, Tone> = {
  on_time: "ok",
  late: "warn",
  over30: "bad",
  waiting: "neutral",
  due_soon: "warn",
  past_target: "bad",
  overdue: "badSolid",
  no_response: "bad",
};
const SLA_LABEL: Record<SlaState, string> = {
  on_time: t.sla.onTime,
  late: t.sla.late,
  over30: t.sla.over30,
  waiting: t.sla.waiting,
  due_soon: t.sla.dueSoon,
  past_target: t.sla.pastTarget,
  overdue: t.sla.overdue,
  no_response: t.sla.noResponse,
};
/** Response time with its SLA state. Self-reported (manual) times get a hollow marker and no colour judgement. */
export function SlaBadge({ lead, compact, mini }: { lead: Lead; compact?: boolean; mini?: boolean }) {
  const s = sla(lead);
  const live = ["waiting", "due_soon", "past_target", "overdue"].includes(s.state);
  // Mini: minutes only, coloured by SLA state; the state name stays available to screen readers and on hover.
  if (mini && s.state !== "no_response" && !(lead.capture === "manual" && lead.responseMin !== undefined)) {
    return (
      <Badge tone={SLA_TONE[s.state]} icon={live ? "clock" : undefined} title={SLA_LABEL[s.state]}>
        {fmtMin(s.minutes)}<span className="sr-only"> · {SLA_LABEL[s.state]}</span>
      </Badge>
    );
  }
  if (lead.capture === "manual" && lead.responseMin !== undefined) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-muted" title={t.capture.manualHelp}>
        <span className="tnum">{fmtMin(lead.responseMin)}</span>
        <Badge tone="neutral" icon="pencil">{t.capture.selfReported}</Badge>
      </span>
    );
  }
  if (s.state === "no_response") return <Badge tone="bad" icon="x">{t.sla.noResponse}</Badge>;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      {!compact && <span className="tnum text-ink">{fmtMin(s.minutes)}</span>}
      <Badge tone={SLA_TONE[s.state]} icon={live ? "clock" : undefined}>
        {compact ? `${fmtMin(s.minutes)} · ` : ""}
        {SLA_LABEL[s.state]}
      </Badge>
    </span>
  );
}

/** Marks a fact as system-recorded (bolt) or manually entered (pencil). */
export function CaptureMark({ recorded, label, className }: { recorded: Recorded; label?: boolean; className?: string }) {
  const sys = recorded === "system";
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs", sys ? "text-info" : "text-muted", className)} title={sys ? t.capture.systemHelp : t.capture.manualHelp}>
      <Icon name={sys ? "bolt" : "pencil"} size={13} />
      {label && <span>{sys ? t.capture.system : t.capture.manual}</span>}
      {!label && <span className="sr-only">{sys ? t.capture.system : t.capture.manual}</span>}
    </span>
  );
}

export function SourceLabel({ source, capture }: { source: SourceId; capture: Recorded }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-ink-2">
      <CaptureMark recorded={capture} />
      {t.source[source]}
    </span>
  );
}

export function Avatar({ id, size = 24, className }: { id?: EmployeeId; size?: number; className?: string }) {
  const e = emp(id);
  return (
    <span className={cn("inline-grid shrink-0 place-items-center rounded-full bg-subtle font-semibold text-ink-2 ring-1 ring-line", className)} style={{ width: size, height: size, fontSize: size < 28 ? 10 : 12 }} aria-hidden>
      {e ? initials(e.name) : "–"}
    </span>
  );
}
/** "Mariam Karapetyan" → "Mariam K." */
export function shortName(id?: EmployeeId) {
  const n = emp(id)?.name ?? "";
  const [first, last] = n.split(" ");
  return last ? `${first} ${last[0]}.` : first;
}

export function Person({ id, sub, short }: { id?: EmployeeId; sub?: ReactNode; short?: boolean }) {
  const e = emp(id);
  if (!e) return <span className="text-sm text-faint">{t.common.unassigned}</span>;
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Avatar id={id} />
      <span className="min-w-0">
        <span className="block truncate text-sm text-ink" title={e.name}>{short ? shortName(id) : e.name}</span>
        {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
      </span>
    </span>
  );
}

/* ---------- surfaces ---------- */
export function Card({ children, className, pad = true, as: As = "section" }: { children: ReactNode; className?: string; pad?: boolean; as?: "section" | "div" }) {
  return <As className={cn("min-w-0 rounded-lg border border-line bg-surface shadow-card", pad && "p-4 sm:p-5", className)}>{children}</As>;
}
export function CardHeader({ title, sub, right, className }: { title: ReactNode; sub?: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-start justify-between gap-x-3 gap-y-2", className)}>
      <div className="min-w-0">
        <h2 className="text-md font-semibold tracking-tight text-ink">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Delta({ value, goodWhen = "up", suffix }: { value: number | null; goodWhen?: "up" | "down"; suffix?: string }) {
  if (value === null || !Number.isFinite(value)) return null;
  if (Math.abs(value) < 0.5) return <span className="text-xs text-muted">no change</span>;
  const up = value > 0;
  const good = goodWhen === "up" ? up : !up;
  return (
    <span className={cn("tnum inline-flex items-center gap-0.5 text-xs font-medium", good ? "text-ok" : "text-bad")}>
      <Icon name={up ? "trendUp" : "trendDown"} size={13} />
      {up ? "+" : "−"}
      {Math.abs(Math.round(value))}
      {suffix}
    </span>
  );
}

export function Kpi({ label, value, sub, tone, href, mark, alert }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "bad" | "warn" | "ok"; href?: string; mark?: ReactNode; alert?: boolean }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2 text-sm font-medium text-muted">
        <span className="truncate">{label}</span>
        {mark}
      </div>
      <div className={cn("tnum mt-2 text-2xl font-semibold tracking-tight", tone === "bad" ? "text-bad" : tone === "warn" ? "text-warn" : "text-ink")}>{value}</div>
      {sub && <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">{sub}</div>}
    </>
  );
  const cls = cn("relative flex min-w-0 flex-col rounded-lg border bg-surface p-4 shadow-card", alert ? "border-bad/40" : "border-line", href && "transition-colors hover:border-line-2 hover:bg-[#fcfcfd]");
  return href ? (
    <Link href={href} className={cls}>
      {alert && <span className="absolute inset-y-3 left-0 w-0.5 rounded-r bg-bad" aria-hidden />}
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/* ---------- forms ---------- */
export function Field({ label, hint, children, className }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-ink-2">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
const inputCls = "h-9 w-full rounded-md border border-line-2 bg-surface px-3 text-base text-ink outline-none transition placeholder:text-faint focus:border-ink-2 focus:ring-2 focus:ring-ink/10 disabled:bg-subtle disabled:text-muted";
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn(inputCls, p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cn(inputCls, "appearance-none bg-[length:16px] bg-[right_8px_center] bg-no-repeat pr-8", p.className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23586174' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")", ...p.style }} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cn(inputCls, "h-auto min-h-20 py-2", p.className)} />;

export function SearchInput({ value, onChange, placeholder, className, inputRef }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string; inputRef?: React.Ref<HTMLInputElement> }) {
  return (
    <div className={cn("relative", className)}>
      <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
      <input ref={inputRef} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={cn(inputCls, "pl-9 pr-8")} />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label={t.common.clear} className="absolute right-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-faint hover:bg-subtle hover:text-ink">
          <Icon name="x" size={14} />
        </button>
      )}
    </div>
  );
}

export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-ink" : "bg-line-2", disabled && "opacity-50")}>
      <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow-xs transition-[left]", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, items, label, size = "md" }: { value: T; onChange: (v: T) => void; items: { id: T; label: string }[]; label: string; size?: "sm" | "md" }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border border-line-2 bg-subtle p-0.5">
      {items.map((it) => (
        <button key={it.id} type="button" role="radio" aria-checked={value === it.id} onClick={() => onChange(it.id)} className={cn("rounded-[5px] px-2.5 font-medium whitespace-nowrap transition-colors", size === "sm" ? "h-6 text-xs" : "h-7 text-sm", value === it.id ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink")}>
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** Underline tabs with counts; scrolls horizontally on small screens. */
export function Tabs<T extends string>({ value, onChange, items, className }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; count?: number; tone?: "bad" | "warn" }[]; className?: string }) {
  return (
    <div role="tablist" className={cn("scrollbar-none -mb-px flex gap-5 overflow-x-auto border-b border-line", className)}>
      {items.map((it) => {
        const on = value === it.id;
        return (
          <button key={it.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(it.id)} className={cn("flex h-10 shrink-0 items-center gap-1.5 border-b-2 text-base font-medium transition-colors", on ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink")}>
            {it.label}
            {it.count !== undefined && (
              <span className={cn("tnum rounded-sm px-1.5 text-xs leading-5", it.tone === "bad" && it.count > 0 ? "bg-bad-soft text-bad" : it.tone === "warn" && it.count > 0 ? "bg-warn-soft text-warn" : "bg-subtle text-muted")}>{it.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- overlays ---------- */
function useDismiss(open: boolean, onClose: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const c = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose();
    window.addEventListener("keydown", k);
    window.addEventListener("mousedown", c);
    return () => {
      window.removeEventListener("keydown", k);
      window.removeEventListener("mousedown", c);
    };
  }, [open, onClose, ref]);
}

/** Dropdown menu anchored to a trigger. Closes on outside click and Escape. */
export function Dropdown({ trigger, children, align = "left", width = 240, label }: { trigger: (p: { open: boolean; toggle: () => void; id: string }) => ReactNode; children: (close: () => void) => ReactNode; align?: "left" | "right"; width?: number; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useDismiss(open, () => setOpen(false), ref);
  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o), id })}
      {open && (
        <div id={id} role="menu" aria-label={label} className={cn("pop-in absolute z-40 mt-1.5 max-h-[70vh] overflow-y-auto rounded-lg border border-line bg-surface p-1 shadow-pop", align === "right" ? "right-0" : "left-0")} style={{ width }}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
export function MenuItem({ children, onClick, active, disabled, icon, hint }: { children: ReactNode; onClick?: () => void; active?: boolean; disabled?: boolean; icon?: IconName; hint?: ReactNode }) {
  return (
    <button type="button" role="menuitemradio" aria-checked={!!active} disabled={disabled} onClick={onClick} className={cn("flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-base", disabled ? "text-faint" : "text-ink hover:bg-subtle")}>
      {icon && <Icon name={icon} size={16} className="shrink-0 text-muted" />}
      <span className="min-w-0 flex-1">{children}</span>
      {hint && <span className="shrink-0 text-xs text-faint">{hint}</span>}
      {active && <Icon name="check" size={15} className="shrink-0 text-ink" />}
    </button>
  );
}
export const MenuLabel = ({ children }: { children: ReactNode }) => <div className="px-2.5 pb-1 pt-2 text-2xs font-semibold uppercase tracking-wider text-faint">{children}</div>;
export const MenuDivider = () => <div className="my-1 h-px bg-line" />;

/** Filter dropdown with a visible current value. */
export function FilterSelect<T extends string>({ label, value, onChange, options, allLabel = t.common.all }: { label: string; value: T | "all"; onChange: (v: T | "all") => void; options: { id: T; label: string }[]; allLabel?: string }) {
  const current = options.find((o) => o.id === value);
  return (
    <Dropdown
      label={label}
      width={230}
      trigger={({ open, toggle, id }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} className={cn("inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm whitespace-nowrap transition-colors", value !== "all" ? "border-ink-2/40 bg-subtle text-ink" : "border-line-2 bg-surface text-ink-2 hover:bg-subtle")}>
          <span className="text-muted">{label}:</span>
          <span className="font-medium">{current ? current.label : allLabel}</span>
          <Icon name="chevronDown" size={14} className="text-muted" />
        </button>
      )}
    >
      {(close) => (
        <>
          <MenuItem active={value === "all"} onClick={() => { onChange("all"); close(); }}>{allLabel}</MenuItem>
          <MenuDivider />
          {options.map((o) => (
            <MenuItem key={o.id} active={value === o.id} onClick={() => { onChange(o.id); close(); }}>{o.label}</MenuItem>
          ))}
        </>
      )}
    </Dropdown>
  );
}

export function Drawer({ open, onClose, title, sub, children, footer, headerRight }: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children: ReactNode; footer?: ReactNode; headerRight?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/25" onClick={onClose} />
      <aside className="panel-in absolute inset-y-0 right-0 flex w-full max-w-[560px] flex-col bg-surface shadow-pop">
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold tracking-tight">{title}</h2>
            {sub && <div className="mt-1 text-sm text-muted">{sub}</div>}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {headerRight}
            <IconButton icon="x" label={t.nav.close} onClick={onClose} />
          </div>
        </header>
        <div className="flex-1 overflow-y-auto">{children}</div>
        {footer && <footer className="border-t border-line bg-canvas px-5 py-3">{footer}</footer>}
      </aside>
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-end p-0 sm:place-items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/25" onClick={onClose} />
      <div className="sheet-in relative flex max-h-[92vh] w-full flex-col rounded-t-xl bg-surface shadow-pop sm:max-w-md sm:rounded-xl">
        <header className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-md font-semibold">{title}</h2>
          <IconButton icon="x" label={t.nav.close} onClick={onClose} />
        </header>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

export function Toast({ msg }: { msg: string | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex justify-center px-4 lg:bottom-6">
      {msg && (
        <div className="sheet-in flex max-w-md items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm text-white shadow-pop">
          <Icon name="check" size={16} className="shrink-0 text-[#6fd39b]" />
          {msg}
        </div>
      )}
    </div>
  );
}

/* ---------- states ---------- */
export function EmptyState({ icon = "inbox", title, text, action, className }: { icon?: IconName; title: string; text?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("grid place-items-center gap-2 px-4 py-10 text-center", className)}>
      <span className="grid size-10 place-items-center rounded-full bg-subtle text-muted"><Icon name={icon} size={20} /></span>
      <div className="text-base font-medium text-ink">{title}</div>
      {text && <div className="max-w-sm text-sm text-muted">{text}</div>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
export function ErrorState({ onRetry, className }: { onRetry: () => void; className?: string }) {
  return (
    <div role="alert" className={cn("grid place-items-center gap-2 px-4 py-10 text-center", className)}>
      <span className="grid size-10 place-items-center rounded-full bg-bad-soft text-bad"><Icon name="alert" size={20} /></span>
      <div className="text-base font-medium text-ink">{t.states.errorTitle}</div>
      <div className="max-w-sm text-sm text-muted">{t.states.errorText}</div>
      <Button size="sm" icon="refresh" onClick={onRetry} className="mt-1">{t.common.retry}</Button>
    </div>
  );
}
export const Skeleton = ({ className }: { className?: string }) => <div className={cn("skeleton", className)} aria-hidden />;
export function CardSkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <Card className={className}>
      <span className="sr-only">{t.states.loadingLabel}</span>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-2 h-3 w-64 max-w-full" />
      <div className="mt-5 space-y-3">
        {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-8" />)}
      </div>
    </Card>
  );
}
export function KpiSkeleton() {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-card">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="mt-3 h-7 w-16" />
      <Skeleton className="mt-2.5 h-3 w-28" />
    </div>
  );
}

/* ---------- table helpers ---------- */
export const th = "h-9 px-3 text-left text-xs font-medium text-muted whitespace-nowrap first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5";
export const td = "px-3 py-2.5 align-middle first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5";

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1 rounded-sm border border-dashed border-warn/50 bg-warn-soft px-1.5 text-2xs font-semibold uppercase tracking-wider text-warn", className)} title={t.app.demoLong}>
      {t.app.demo}
    </span>
  );
}

export function PageHeader({ title, sub, actions, children }: { title: string; sub?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-5 sm:mb-6">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">{title}</h1>
          {sub && <p className="mt-1 text-base text-muted">{sub}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
