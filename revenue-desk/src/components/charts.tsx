"use client";
/*
 * Lightweight SVG/HTML charts (no chart library), following the same approach as business-os/src/components/charts.tsx.
 * Specs: 2px lines, hairline solid grid, ≥8px markers with a surface ring, thin bars with rounded data-ends,
 * hover tooltips, selective labels, and a text alternative for screen readers.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "./ui";

type BarTone = "ink" | "ok" | "warn" | "bad" | "muted";
const BAR: Record<BarTone, string> = { ink: "bg-ink-2", ok: "bg-ok", warn: "bg-[#d99a2b]", bad: "bg-bad", muted: "bg-line-2" };

/** Horizontal bars with the value at the tip. Rows can carry a status tone (with a text legend elsewhere). */
export function BarList({ data, format, max: maxIn, className, labelWidth = "w-24" }: {
  data: { id: string; label: ReactNode; value: number; tone?: BarTone; sub?: ReactNode; title?: string }[];
  format: (n: number) => string;
  max?: number;
  className?: string;
  labelWidth?: string;
}) {
  const max = maxIn ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className={cn("space-y-2.5", className)}>
      {data.map((d) => (
        <li key={d.id} className="flex items-center gap-3" title={d.title}>
          <div className={cn("shrink-0 text-sm text-ink-2", labelWidth)}>{d.label}</div>
          <div className="relative h-5 min-w-0 flex-1">
            <div className={cn("absolute inset-y-[5px] left-0 rounded-r-[4px]", BAR[d.tone ?? "ink"])} style={{ width: `${d.value > 0 ? Math.max(1.5, (d.value / max) * 100) : 0}%` }} />
          </div>
          <div className="tnum w-20 shrink-0 text-right text-sm font-medium text-ink">
            {format(d.value)}
            {d.sub && <span className="ml-1 font-normal text-muted">{d.sub}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Single-series line over time with an optional target line and crosshair tooltip. Null values leave a gap. */
export function LineChart({ points, format, target, targetLabel, yMax: yMaxIn, height = 220, label, goodWhen = "below" }: {
  points: { x: string; xLong: string; y: number | null; n?: number }[];
  format: (n: number) => string;
  target?: number;
  targetLabel?: string;
  yMax?: number;
  height?: number;
  label: string;
  goodWhen?: "below" | "above";
}) {
  const [hover, setHover] = useState<number | null>(null);
  // Draw at the container's real width so text stays 11px at every screen size.
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(720);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const W = w, H = w < 500 ? Math.round(height * 0.85) : height, padL = 40, padR = 12, padT = 12, padB = 26;
  const vals = points.map((p) => p.y).filter((v): v is number => v !== null);
  const rawMax = yMaxIn ?? Math.max(target ?? 0, ...vals, 1) * 1.15;
  const step = niceStep(rawMax / 4);
  const yMax = Math.ceil(rawMax / step) * step;
  const ticks = Array.from({ length: Math.round(yMax / step) + 1 }, (_, i) => i * step);
  const n = points.length;
  const x = (i: number) => padL + (n === 1 ? (W - padL - padR) / 2 : ((W - padL - padR) * i) / (n - 1));
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / yMax);
  const segs: string[] = [];
  let cur = "";
  points.forEach((p, i) => {
    if (p.y === null) {
      if (cur) segs.push(cur);
      cur = "";
    } else cur += `${cur ? "L" : "M"}${x(i).toFixed(1)},${y(p.y).toFixed(1)}`;
  });
  if (cur) segs.push(cur);
  const every = Math.max(1, Math.ceil(n / Math.max(3, Math.floor(W / 90))));
  const h = hover !== null ? points[hover] : null;
  const last = [...points].reverse().find((p) => p.y !== null);
  const lastIdx = last ? points.lastIndexOf(last) : -1;

  return (
    <div ref={box} className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="h-auto w-full touch-none" role="img" aria-label={label} onMouseLeave={() => setHover(null)}>
        {ticks.map((tk) => (
          <g key={tk}>
            <line x1={padL} x2={W - padR} y1={y(tk)} y2={y(tk)} stroke="var(--color-line)" strokeWidth={1} />
            <text x={padL - 8} y={y(tk) + 4} textAnchor="end" fontSize="11" fill="var(--color-faint)" className="tnum">{format(tk)}</text>
          </g>
        ))}
        {target !== undefined && (
          <g>
            <line x1={padL} x2={W - padR} y1={y(target)} y2={y(target)} stroke="var(--color-accent)" strokeWidth={1.5} strokeDasharray="5 4" />
            {targetLabel && <text x={W - padR} y={y(target) - 6} textAnchor="end" fontSize="11" fontWeight="500" fill="var(--color-accent-ink)">{targetLabel}</text>}
          </g>
        )}
        {segs.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--color-ink)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />)}
        {points.map((p, i) => p.y !== null && (n <= 14 || i === lastIdx || i === hover) && (
          <circle key={i} cx={x(i)} cy={y(p.y)} r={4} fill={target !== undefined && (goodWhen === "below" ? p.y > target : p.y < target) ? "var(--color-bad)" : "var(--color-ink)"} stroke="var(--color-surface)" strokeWidth={2} />
        ))}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} stroke="var(--color-line-2)" strokeWidth={1} />}
        {points.map((p, i) => i % every === 0 && <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--color-muted)">{p.x}</text>)}
        {points.map((_, i) => (
          <rect key={i} x={x(i) - (W - padL - padR) / Math.max(1, n - 1) / 2} y={padT} width={(W - padL - padR) / Math.max(1, n - 1)} height={H - padT - padB} fill="transparent" onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)} />
        ))}
      </svg>
      {h && (
        <div className="pointer-events-none absolute top-1 rounded-md border border-line bg-surface px-3 py-2 text-xs shadow-pop" style={{ left: `clamp(8px, calc(${(x(hover!) / W) * 100}% - 70px), calc(100% - 150px))` }}>
          <div className="font-medium text-ink">{h.xLong}</div>
          <div className="tnum mt-0.5 text-muted">{h.y === null ? "No measured inquiries" : <span className="font-medium text-ink">{format(h.y)}</span>}{h.n !== undefined && h.y !== null && <span> · {h.n} measured</span>}</div>
        </div>
      )}
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>{points.map((p) => <tr key={p.xLong}><th>{p.xLong}</th><td>{p.y === null ? "–" : format(p.y)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-9))));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

/** Proportion bar split into labelled parts, with 2px surface gaps. */
export function SplitBar({ parts, className }: { parts: { id: string; value: number; tone: BarTone; label: string }[]; className?: string }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <div className={cn("flex h-2 w-full gap-[2px] overflow-hidden rounded-full bg-subtle", className)} role="img" aria-label={parts.map((p) => `${p.label}: ${p.value}`).join(", ")}>
      {parts.filter((p) => p.value > 0).map((p) => <div key={p.id} className={BAR[p.tone]} style={{ width: `${(p.value / total) * 100}%` }} title={`${p.label}: ${p.value}`} />)}
    </div>
  );
}
