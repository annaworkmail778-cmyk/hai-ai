"use client";
/*
 * Lightweight charts (HTML/SVG, no dependencies). Thin marks, recessive axes, hover tooltips, entrance animation.
 * Categorical series colours are validated for colour-vision deficiency (dataviz validator: all checks pass)
 * and are assigned in a fixed order, never by rank. Status colours are not reused as series.
 */
import { useId, useState, type ReactNode } from "react";
import { cn } from "./ui";

export const SERIES = ["#3a6fc4", "#e8641c", "#1f9a86", "#9a5bd0"] as const;
const BAR = "#2b2d33";

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {items.map((i) => (
        <li key={i.label} className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: i.color }} />{i.label}</li>
      ))}
    </ul>
  );
}

/** Horizontal bars, one row per category (label · bar · value). */
export function BarList({ rows, format, max, color = BAR, empty }: { rows: { id: string; label: ReactNode; value: number; sub?: ReactNode; color?: string }[]; format: (n: number) => string; max?: number; color?: string; empty?: ReactNode }) {
  const m = max ?? Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <>{empty}</>;
  return (
    <ul className="space-y-3">
      {rows.map((r, i) => (
        <li key={r.id} className="group" title={`${typeof r.label === "string" ? r.label : ""} ${format(r.value)}`.trim()}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-ink-2">{r.label}</span>
            <span className="tnum shrink-0 font-medium text-ink">{format(r.value)}{r.sub && <span className="ml-1.5 font-normal text-muted">{r.sub}</span>}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-subtle">
            <div className="grow-x h-full rounded-full transition-opacity group-hover:opacity-80" style={{ width: `${(r.value / m) * 100}%`, background: r.color ?? color, animationDelay: `${i * 60}ms` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Funnel: one bar per stage with the share of the first stage and the step conversion. */
export function Funnel({ rows, format, stepLabel }: { rows: { id: string; label: string; value: number }[]; format: (n: number) => string; stepLabel: (pct: string) => string }) {
  const top = Math.max(1, rows[0]?.value ?? 1);
  return (
    <ol className="space-y-2">
      {rows.map((r, i) => {
        const prev = i ? rows[i - 1].value : 0;
        const step = i && prev ? Math.round((r.value / prev) * 100) : null;
        return (
          <li key={r.id} className="grid grid-cols-[minmax(0,9.5rem)_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[minmax(0,12rem)_1fr_auto]" title={`${r.label}: ${format(r.value)}`}>
            <span className="truncate text-ink-2">{r.label}</span>
            <div className="h-6 overflow-hidden rounded-md bg-subtle">
              <div className="grow-x flex h-full items-center rounded-md px-2" style={{ width: `${Math.max(2, (r.value / top) * 100)}%`, background: i === rows.length - 1 ? SERIES[1] : BAR, opacity: 1 - i * 0.07, animationDelay: `${i * 70}ms` }} />
            </div>
            <span className="tnum w-20 shrink-0 text-right">
              <span className="font-medium text-ink">{format(r.value)}</span>
              {step !== null && <span className="block text-2xs text-muted">{stepLabel(`${step}%`)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Grouped column chart over a shared x-axis (e.g. weeks). */
export function ColumnChart({ labels, series, height = 180, format }: { labels: string[]; series: { id: string; label: string; values: number[]; color: string }[]; height?: number; format: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];
  return (
    <div>
      {series.length > 1 && <div className="mb-3"><Legend items={series.map((s) => ({ label: s.label, color: s.color }))} /></div>}
      <div className="relative flex gap-2" style={{ height }}>
        <div className="tnum flex w-7 shrink-0 flex-col-reverse justify-between pb-5 text-right text-2xs text-faint">
          {ticks.map((tk) => <span key={tk} className="leading-none">{format(tk)}</span>)}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="absolute inset-x-0 bottom-5 top-0 flex flex-col-reverse justify-between">
            {ticks.map((tk) => <div key={tk} className={cn("h-px", tk === 0 ? "bg-line-2" : "bg-line/70")} />)}
          </div>
          <div className="absolute inset-x-0 bottom-0 top-0 flex">
            {labels.map((lb, i) => (
              <div key={lb + i} className="relative flex min-w-0 flex-1 flex-col" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <div className={cn("flex flex-1 items-end justify-center gap-[2px] rounded-sm px-[12%] pb-px transition-colors", hover === i && "bg-subtle/70")}>
                  {series.map((s, k) => (
                    <div key={s.id} className="grow-y w-full max-w-4 rounded-t-[3px]" style={{ height: `${(s.values[i] / top) * 100}%`, minHeight: s.values[i] ? 2 : 0, background: s.color, animationDelay: `${i * 40 + k * 30}ms` }} />
                  ))}
                </div>
                <div className="h-5 truncate pt-1 text-center text-2xs text-faint">{lb}</div>
                {hover === i && (
                  <div className={cn("pop-in pointer-events-none absolute bottom-full z-10 mb-1 min-w-32 rounded-lg border border-line bg-surface p-2 text-xs shadow-pop", i > labels.length / 2 ? "right-0" : "left-0")}>
                    <div className="mb-1 font-medium text-ink">{lb}</div>
                    {series.map((s) => (
                      <div key={s.id} className="flex items-center justify-between gap-3 text-muted">
                        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm" style={{ background: s.color }} />{s.label}</span>
                        <span className="tnum font-medium text-ink">{format(s.values[i])}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Single line with optional dashed target; values may be null (gap). Crosshair + tooltip on hover. */
export function LineChart({ labels, values, format, target, targetLabel, height = 180, color = SERIES[0], label }: { labels: string[]; values: (number | null)[]; format: (n: number) => string; target?: number; targetLabel?: string; height?: number; color?: string; label: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const gid = useId().replace(/:/g, "");
  const nums = values.filter((v): v is number => v !== null);
  const ticks = niceTicks(Math.max(1, ...nums, target ?? 0));
  const top = ticks[ticks.length - 1];
  const W = 600, H = 100, n = labels.length;
  const x = (i: number) => (n <= 1 ? W / 2 : (i / (n - 1)) * W);
  const y = (v: number) => H - (v / top) * H;
  const segs: [number, number][][] = [];
  let cur: [number, number][] = [];
  values.forEach((v, i) => {
    if (v === null) { if (cur.length) segs.push(cur); cur = []; return; }
    cur.push([x(i), y(v)]);
  });
  if (cur.length) segs.push(cur);
  const line = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)},${b.toFixed(1)}`).join("");
  return (
    <div className="flex gap-2" style={{ height }}>
      <div className="tnum flex w-9 shrink-0 flex-col-reverse justify-between pb-5 text-right text-2xs text-faint">
        {ticks.map((tk) => <span key={tk} className="leading-none">{format(tk)}</span>)}
      </div>
      <div className="relative min-w-0 flex-1">
        <div className="absolute inset-x-0 bottom-5 top-0">
          <div className="absolute inset-0 flex flex-col-reverse justify-between">{ticks.map((tk) => <div key={tk} className={cn("h-px", tk === 0 ? "bg-line-2" : "bg-line/70")} />)}</div>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={label}>
            <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity="0.12" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
            {target !== undefined && <line x1="0" x2={W} y1={y(target)} y2={y(target)} stroke="#8f939b" strokeDasharray="5 5" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />}
            {segs.map((pts, i) => <path key={`a${i}`} d={`${line(pts)}L${pts[pts.length - 1][0]},${H}L${pts[0][0]},${H}Z`} fill={`url(#${gid})`} className="fade-in" />)}
            {segs.map((pts, i) => <path key={i} d={line(pts)} pathLength={1} className="draw" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1="0" y2={H} stroke="#d6d5d0" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
          </svg>
          {values.map((v, i) => v !== null && (
            <span key={i} className={cn("absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-transform", hover === i && "scale-150")} style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(v) / H) * 100}%`, background: color }} />
          ))}
          {target !== undefined && targetLabel && <span className="absolute right-0 -translate-y-full pb-0.5 text-2xs text-muted" style={{ top: `${(y(target) / H) * 100}%` }}>{targetLabel}</span>}
        </div>
        <div className="absolute inset-0 flex">
          {labels.map((lb, i) => (
            <div key={lb + i} className="relative flex min-w-0 flex-1 flex-col justify-end" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <div className="h-5 truncate pt-1 text-center text-2xs text-faint">{i % Math.ceil(n / 8) === 0 || i === n - 1 ? lb : ""}</div>
              {hover === i && (
                <div className={cn("pop-in pointer-events-none absolute top-0 z-10 min-w-24 rounded-lg border border-line bg-surface p-2 text-xs shadow-pop", i > n / 2 ? "right-1/2" : "left-1/2")}>
                  <div className="text-muted">{lb}</div>
                  <div className="tnum font-medium text-ink">{values[i] === null ? "—" : format(values[i]!)}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Horizontal stacked share bar (e.g. sources) with a legend. */
export function ShareBar({ parts, format }: { parts: { id: string; label: string; value: number; color: string }[]; format: (n: number) => string }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <div>
      <div className="flex h-3 gap-[2px] overflow-hidden rounded-full">
        {parts.filter((p) => p.value > 0).map((p, i) => <div key={p.id} title={`${p.label}: ${format(p.value)}`} className="grow-x h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(p.value / total) * 100}%`, background: p.color, animationDelay: `${i * 60}ms` }} />)}
      </div>
    </div>
  );
}

function niceTicks(max: number): number[] {
  const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1e6, 2.5e6, 5e6, 1e7, 2.5e7, 5e7, 1e8];
  const step = steps.find((s) => max / s <= 4) ?? Math.pow(10, Math.ceil(Math.log10(max)));
  const out: number[] = [];
  for (let v = 0; v <= max + step - 1e-9 && out.length < 6; v += step) out.push(v);
  if (out[out.length - 1] < max) out.push(out[out.length - 1] + step);
  return out;
}
