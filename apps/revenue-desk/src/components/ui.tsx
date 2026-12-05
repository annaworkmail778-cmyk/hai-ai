"use client";
/*
 * Design-system primitives. Generic (no business data): buttons, badges, cards, KPI, forms, menus, dialogs, states.
 * Patterns adapted from apps/hospitality-os/src/components/ui.tsx and re-tokenised; dialogs trap and restore focus.
 */
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type RefObject, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { useI18n } from "@/lib/i18n";
import { Icon, type IconName } from "./icons";

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- buttons ---------- */
type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "accent";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-ink text-white hover:bg-ink-2 shadow-xs",
  accent: "bg-accent text-white hover:bg-accent-ink shadow-xs",
  secondary: "bg-surface text-ink border border-line-2 hover:bg-subtle hover:border-line-2 shadow-xs",
  ghost: "text-ink-2 hover:bg-subtle",
  danger: "bg-bad text-white hover:bg-[#a52222] shadow-xs",
};
const btnBase = "press inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-[background-color,border-color,color,transform] duration-150 disabled:pointer-events-none disabled:opacity-45 whitespace-nowrap";
const btnSize = { sm: "h-8 px-2.5 text-sm", md: "h-9 px-3.5 text-base" };

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md"; icon?: IconName; iconRight?: IconName };
export function Button({ variant = "secondary", size = "md", icon, iconRight, className, children, ...rest }: BtnProps) {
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
export function IconButton({ icon, label, className, badge, size = 36, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; badge?: number; size?: number }) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} style={{ width: size, height: size }} className={cn("press relative grid shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink", className)}>
      <Icon name={icon} size={size < 32 ? 16 : 18} />
      {!!badge && <span className="tnum absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-2xs font-semibold text-white ring-2 ring-surface">{badge}</span>}
    </button>
  );
}

/* ---------- badges ---------- */
export type Tone = "neutral" | "info" | "ok" | "warn" | "bad" | "accent" | "ink" | "outline";
const TONE: Record<Tone, string> = {
  neutral: "bg-subtle text-ink-2",
  info: "bg-info-soft text-info",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  accent: "bg-accent-soft text-accent-ink",
  ink: "bg-ink text-white",
  outline: "border border-line bg-surface text-ink-2",
};
export function Badge({ tone = "neutral", children, className, icon, dot, title }: { tone?: Tone; children: ReactNode; className?: string; icon?: IconName; dot?: string; title?: string }) {
  return (
    <span title={title} className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap transition-colors", TONE[tone], className)}>
      {dot && <span className={cn("size-1.5 shrink-0 rounded-full", dot)} />}
      {icon && <Icon name={icon} size={13} />}
      {children}
    </span>
  );
}

/* ---------- surfaces ---------- */
export function Card({ children, className, pad = true, as: As = "section", style }: { children: ReactNode; className?: string; pad?: boolean; as?: "section" | "div" | "article"; style?: React.CSSProperties }) {
  return <As style={style} className={cn("fade-up min-w-0 rounded-xl border border-line bg-surface shadow-card", pad && "p-4 sm:p-5", className)}>{children}</As>;
}
export function CardHeader({ title, sub, right, className, icon }: { title: ReactNode; sub?: ReactNode; right?: ReactNode; className?: string; icon?: IconName }) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-start justify-between gap-x-3 gap-y-2", className)}>
      <div className="flex min-w-0 items-start gap-2.5">
        {icon && <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-subtle text-ink-2"><Icon name={icon} size={16} /></span>}
        <div className="min-w-0">
          <h2 className="text-md font-semibold tracking-tight text-ink">{title}</h2>
          {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

/** Counts up from 0 to the value on first render (skipped when motion is reduced). */
export function useCountUp(value: number, ms = 650) {
  const [v, setV] = useState(value);
  const prev = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";
    const from = prev.current;
    prev.current = value;
    if (reduce || from === value) { setV(value); return; }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setV(from + (value - from) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return v;
}
export function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const v = useCountUp(value);
  return <>{format(Math.round(v))}</>;
}

export function Delta({ value, goodWhen = "up", suffix = "" }: { value: number | null; goodWhen?: "up" | "down"; suffix?: string }) {
  const { t } = useI18n();
  if (value === null || !Number.isFinite(value)) return null;
  if (Math.abs(value) < 0.5) return <span className="text-xs text-muted">{t.analytics.noChange}</span>;
  const up = value > 0;
  const good = goodWhen === "up" ? up : !up;
  return (
    <span className={cn("tnum inline-flex items-center gap-0.5 text-xs font-medium", good ? "text-ok" : "text-bad")}>
      <Icon name={up ? "trendUp" : "trendDown"} size={13} />
      {up ? "+" : "−"}{Math.abs(Math.round(value))}{suffix}
    </span>
  );
}

export function Kpi({ label, value, format, display, sub, icon, href, tone, delay = 0 }: { label: string; value?: number; format?: (n: number) => string; display?: ReactNode; sub?: ReactNode; icon?: IconName; href?: string; tone?: "accent" | "bad"; delay?: number }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="line-clamp-2 min-w-0 text-sm font-medium leading-snug text-muted">{label}</span>
        {icon && <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone === "accent" ? "bg-accent-soft text-accent-ink" : tone === "bad" ? "bg-bad-soft text-bad" : "bg-subtle text-ink-2")}><Icon name={icon} size={17} /></span>}
      </div>
      <div className="tnum mt-2 text-2xl font-semibold tracking-tight text-ink">{display ?? (value !== undefined ? <AnimatedNumber value={value} format={format ?? String} /> : null)}</div>
      {sub && <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">{sub}</div>}
    </>
  );
  const cls = "fade-up group relative flex min-w-0 flex-col rounded-xl border border-line bg-surface p-4 shadow-card";
  return href ? (
    <Link href={href} style={{ animationDelay: `${delay}ms` }} className={cn(cls, "lift")}>{body}</Link>
  ) : (
    <div style={{ animationDelay: `${delay}ms` }} className={cls}>{body}</div>
  );
}

/* ---------- forms ---------- */
export function Field({ label, hint, error, children, className, required, htmlFor }: { label: string; hint?: ReactNode; error?: string; children: ReactNode; className?: string; required?: boolean; htmlFor?: string }) {
  return (
    <div className={cn("block min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink-2">
        {label}{required && <span className="text-bad" aria-hidden> *</span>}
      </label>
      {children}
      {error ? <span role="alert" className="mt-1 block text-xs text-bad">{error}</span> : hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </div>
  );
}
const inputCls = "h-9 w-full min-w-0 rounded-md border border-line-2 bg-surface px-3 text-base text-ink outline-none transition placeholder:text-faint focus:border-ink-2 focus:ring-2 focus:ring-ink/10 disabled:bg-subtle disabled:text-muted aria-[invalid=true]:border-bad aria-[invalid=true]:ring-bad/15";
export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn(inputCls, className)} />;
export const Select = ({ className, style, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...p} className={cn(inputCls, "appearance-none bg-[length:16px] bg-[right_8px_center] bg-no-repeat pr-8", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23586174' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")", ...style }} />
);
export const Textarea = ({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cn(inputCls, "h-auto min-h-20 py-2", className)} />;

export function SearchInput({ value, onChange, placeholder, className, inputRef }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string; inputRef?: React.Ref<HTMLInputElement> }) {
  const { t } = useI18n();
  return (
    <div className={cn("relative min-w-0", className)}>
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

export function Toggle({ on, onChange, label, disabled, showLabel }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; showLabel?: boolean }) {
  const btn = (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200", on ? "bg-ink" : "bg-line-2", disabled && "opacity-50")}>
      <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow-xs transition-[left] duration-200", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
  if (!showLabel) return btn;
  return <span className="inline-flex items-center gap-2 text-sm text-ink-2">{btn}<span className="cursor-default" onClick={() => !disabled && onChange(!on)}>{label}</span></span>;
}

export function Segmented<T extends string>({ value, onChange, items, label, size = "md" }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; icon?: IconName }[]; label: string; size?: "sm" | "md" }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-lg border border-line bg-subtle p-0.5 scrollbar-none">
      {items.map((it) => (
        <button key={it.id} type="button" role="radio" aria-checked={value === it.id} onClick={() => onChange(it.id)} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 font-medium whitespace-nowrap transition-all duration-150", size === "sm" ? "h-7 text-xs" : "h-8 text-sm", value === it.id ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink")}>
          {it.icon && <Icon name={it.icon} size={15} />}
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** Underline tabs with counts; scroll horizontally on small screens. */
export function Tabs<T extends string>({ value, onChange, items, className, label }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; count?: number; tone?: "bad" | "warn" | "accent" }[]; className?: string; label?: string }) {
  return (
    <div role="tablist" aria-label={label} className={cn("scrollbar-none -mb-px flex gap-5 overflow-x-auto border-b border-line", className)}>
      {items.map((it) => {
        const on = value === it.id;
        return (
          <button key={it.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(it.id)} className={cn("relative flex h-11 shrink-0 items-center gap-1.5 text-base font-medium transition-colors", on ? "text-ink" : "text-muted hover:text-ink")}>
            {it.label}
            {it.count !== undefined && (
              <span className={cn("tnum rounded-full px-1.5 text-xs leading-5", it.tone === "bad" && it.count > 0 ? "bg-bad-soft text-bad" : it.tone === "warn" && it.count > 0 ? "bg-warn-soft text-warn" : it.tone === "accent" && it.count > 0 ? "bg-accent-soft text-accent-ink" : "bg-subtle text-muted")}>{it.count}</span>
            )}
            <span className={cn("absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-ink transition-transform duration-200", on ? "scale-x-100" : "scale-x-0")} />
          </button>
        );
      })}
    </div>
  );
}

/** Multi-select as toggle chips. */
export function Chips<T extends string>({ value, onChange, options, label }: { value: T[]; onChange: (v: T[]) => void; options: { id: T; label: string }[]; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o.id);
        return (
          <button key={o.id} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id])} className={cn("inline-flex h-8 items-center gap-1 rounded-full border px-3 text-sm transition-colors", on ? "border-ink bg-ink text-white" : "border-line-2 bg-surface text-ink-2 hover:bg-subtle")}>
            {on && <Icon name="check" size={13} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- menus ---------- */
function useOutside(open: boolean, onClose: () => void, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    const c = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose();
    window.addEventListener("keydown", k);
    window.addEventListener("mousedown", c);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("mousedown", c); };
  }, [open, onClose, ref]);
}

/** Dropdown menu anchored to a trigger. Escape / outside click close it; arrow keys move between items. */
export function Dropdown({ trigger, children, align = "left", width = 240, label, up }: { trigger: (p: { open: boolean; toggle: () => void; id: string }) => ReactNode; children: (close: () => void) => ReactNode; align?: "left" | "right"; width?: number; label: string; up?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = () => setOpen(false);
  useOutside(open, close, ref);
  useEffect(() => {
    if (!open) return;
    const first = menu.current?.querySelector<HTMLElement>("[role^=menuitem]:not([disabled])");
    first?.focus();
  }, [open]);
  const onKey = (e: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const items = Array.from(menu.current?.querySelectorAll<HTMLElement>("[role^=menuitem]:not([disabled])") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };
  return (
    <div ref={ref} className="relative min-w-0 max-w-full">
      {trigger({ open, toggle: () => setOpen((o) => !o), id })}
      {open && (
        <div ref={menu} id={id} role="menu" aria-label={label} onKeyDown={onKey} className={cn("pop-in absolute z-40 max-h-[70vh] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-pop", up ? "bottom-full mb-1.5" : "mt-1.5", align === "right" ? "right-0" : "left-0")} style={{ width }}>
          {children(() => { close(); })}
        </div>
      )}
    </div>
  );
}
export function MenuItem({ children, onClick, active, disabled, icon, hint, danger }: { children: ReactNode; onClick?: () => void; active?: boolean; disabled?: boolean; icon?: IconName; hint?: ReactNode; danger?: boolean }) {
  return (
    <button type="button" role={active === undefined ? "menuitem" : "menuitemradio"} aria-checked={active === undefined ? undefined : active} disabled={disabled} onClick={onClick} className={cn("flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-base outline-none transition-colors focus-visible:bg-subtle", disabled ? "text-faint" : danger ? "text-bad hover:bg-bad-soft" : "text-ink hover:bg-subtle")}>
      {icon && <Icon name={icon} size={16} className={cn("shrink-0", danger ? "text-bad" : "text-muted")} />}
      <span className="min-w-0 flex-1">{children}</span>
      {hint && <span className="shrink-0 text-xs text-faint">{hint}</span>}
      {active && <Icon name="check" size={15} className="shrink-0 text-ink" />}
    </button>
  );
}
export const MenuLabel = ({ children }: { children: ReactNode }) => <div className="px-2.5 pb-1 pt-2 text-xs font-medium text-faint">{children}</div>;
export const MenuDivider = () => <div className="my-1 h-px bg-line" />;

/** Filter dropdown that shows its current value. */
export function FilterSelect<T extends string>({ label, value, onChange, options, allLabel, align }: { label: string; value: T | "all"; onChange: (v: T | "all") => void; options: { id: T; label: string }[]; allLabel?: string; align?: "left" | "right" }) {
  const { t } = useI18n();
  const current = options.find((o) => o.id === value);
  return (
    <Dropdown
      label={label}
      width={240}
      align={align}
      trigger={({ open, toggle, id }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" className={cn("inline-flex h-9 max-w-full min-w-0 items-center gap-1.5 overflow-hidden rounded-md border px-3 text-sm whitespace-nowrap transition-colors", value !== "all" ? "border-ink/30 bg-subtle text-ink" : "border-line-2 bg-surface text-ink-2 hover:bg-subtle")}>
          <span className="text-muted">{label}:</span>
          <span className="truncate font-medium">{current ? current.label : (allLabel ?? t.common.all)}</span>
          <Icon name="chevronDown" size={14} className="shrink-0 text-muted" />
        </button>
      )}
    >
      {(close) => (
        <>
          <MenuItem active={value === "all"} onClick={() => { onChange("all"); close(); }}>{allLabel ?? t.common.all}</MenuItem>
          <MenuDivider />
          {options.map((o) => <MenuItem key={o.id} active={value === o.id} onClick={() => { onChange(o.id); close(); }}>{o.label}</MenuItem>)}
        </>
      )}
    </Dropdown>
  );
}

/* ---------- dialogs ---------- */
const FOCUSABLE = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])";
/** Moves focus into the dialog, keeps Tab inside it, closes on Escape and restores focus to the opener. */
function useDialog(open: boolean, onClose: () => void, ref: RefObject<HTMLElement | null>) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const target = el?.querySelector<HTMLElement>("[data-autofocus]") ?? el?.querySelector<HTMLElement>(FOCUSABLE);
    window.setTimeout(() => target?.focus(), 0);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== "Tab" || !el) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((x) => x.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = prev;
      if (opener && document.contains(opener)) opener.focus();
    };
  }, [open, ref]);
}

export function Modal({ open, onClose, title, sub, children, footer, size = "md" }: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children: ReactNode; footer?: ReactNode; size?: "sm" | "md" | "lg" }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialog(open, onClose, ref);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center sm:p-4">
      <div className="fade-in absolute inset-0 bg-ink/30 backdrop-blur-[1px]" onClick={onClose} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} className={cn("sheet-in relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-surface shadow-pop sm:rounded-2xl", size === "sm" ? "sm:max-w-md" : size === "lg" ? "sm:max-w-3xl" : "sm:max-w-xl")}>
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold tracking-tight">{title}</h2>
            {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
          </div>
          <IconButton icon="x" label={t.common.close} onClick={onClose} className="-mr-2 -mt-1" />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line bg-canvas/60 px-5 py-3 sm:rounded-b-2xl">{footer}</footer>}
      </div>
    </div>
  );
}

export function Drawer({ open, onClose, title, sub, children, footer, headerRight }: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children: ReactNode; footer?: ReactNode; headerRight?: ReactNode }) {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();
  useDialog(open, onClose, ref);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="fade-in absolute inset-0 bg-ink/30" onClick={onClose} aria-hidden />
      <aside ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} className="panel-in absolute inset-y-0 right-0 flex w-full max-w-[600px] flex-col bg-surface shadow-pop">
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-lg font-semibold tracking-tight">{title}</h2>
            {sub && <div className="mt-1 text-sm text-muted">{sub}</div>}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {headerRight}
            <IconButton icon="x" label={t.common.close} onClick={onClose} />
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line bg-canvas px-5 py-3">{footer}</footer>}
      </aside>
    </div>
  );
}

/** Confirmation for destructive actions. */
export function Confirm({ open, onClose, onConfirm, title, text, confirmLabel, tone = "danger" }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; text?: ReactNode; confirmLabel: string; tone?: "danger" | "primary" }) {
  const { t } = useI18n();
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm" footer={<><Button onClick={onClose} data-autofocus>{t.common.cancel}</Button><Button variant={tone} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button></>}>
      {text && <p className="text-base text-ink-2">{text}</p>}
    </Modal>
  );
}

export function Toast({ toast }: { toast: { id: number; msg: string; tone: "ok" | "bad" | "info" } | null }) {
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex justify-center px-4 lg:bottom-6">
      {toast && (
        <div key={toast.id} className="sheet-in flex max-w-md items-center gap-2.5 rounded-xl bg-ink px-4 py-2.5 text-sm text-white shadow-pop">
          <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", toast.tone === "bad" ? "bg-bad" : toast.tone === "info" ? "bg-info" : "bg-ok")}>
            <Icon name={toast.tone === "bad" ? "alert" : toast.tone === "info" ? "info" : "check"} size={12} strokeWidth={2.5} />
          </span>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

/* ---------- states ---------- */
export function EmptyState({ icon = "inbox", image, title, text, action, className }: { icon?: IconName; image?: string; title: string; text?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("fade-in grid place-items-center gap-2 px-4 py-12 text-center", className)}>
      {image ? (
        <img src={image} alt="" aria-hidden loading="lazy" decoding="async" className="mb-1 size-28 rounded-2xl object-cover ring-1 ring-line" />
      ) : (
        <span className="relative grid size-12 place-items-center rounded-2xl bg-subtle text-muted ring-1 ring-line">
          <Icon name={icon} size={22} />
        </span>
      )}
      <div className="mt-1 text-base font-semibold text-ink">{title}</div>
      {text && <div className="max-w-sm text-sm text-muted">{text}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
export function ErrorState({ onRetry, className }: { onRetry: () => void; className?: string }) {
  const { t } = useI18n();
  return (
    <div role="alert" className={cn("fade-in grid place-items-center gap-2 px-4 py-12 text-center", className)}>
      <span className="grid size-12 place-items-center rounded-2xl bg-bad-soft text-bad"><Icon name="alert" size={22} /></span>
      <div className="mt-1 text-base font-semibold text-ink">{t.states.errorTitle}</div>
      <div className="max-w-sm text-sm text-muted">{t.states.errorText}</div>
      <Button size="sm" icon="refresh" onClick={onRetry} className="mt-2">{t.common.retry}</Button>
    </div>
  );
}
export const Skeleton = ({ className, style }: { className?: string; style?: React.CSSProperties }) => <div className={cn("skeleton", className)} style={style} aria-hidden />;
export function CardSkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-line bg-surface p-5 shadow-card", className)}>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-2 h-3 w-64 max-w-full" />
      <div className="mt-5 space-y-3">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-9" style={{ animationDelay: `${i * 90}ms` }} />)}</div>
    </div>
  );
}
export function KpiSkeleton() {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="mt-3 h-7 w-16" />
      <Skeleton className="mt-2.5 h-3 w-28" />
    </div>
  );
}

/* ---------- tables ---------- */
export const th = "h-10 px-3 text-left text-xs font-medium text-muted whitespace-nowrap first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5";
export const td = "px-3 py-[var(--row-py)] align-middle first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5";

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

/** Download rows as a UTF-8 CSV (with BOM so Excel shows Armenian and Russian correctly). */
export function downloadCsv(name: string, rows: (string | number | undefined)[][]) {
  const esc = (v: string | number | undefined) => { const s = v === undefined ? "" : String(v); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const blob = new Blob(["﻿" + rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
