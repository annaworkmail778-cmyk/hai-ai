"use client";
/* Page-level controls shared by several pages. */
import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { RANGE_IDS, type RangeId } from "@/lib/time";
import { useDesk } from "@/lib/store";
import { Icon } from "./icons";
import { CardSkeleton, Dropdown, ErrorState, Card, KpiSkeleton, MenuItem, cn } from "./ui";

export function RangePicker({ value, onChange, options = RANGE_IDS }: { value: RangeId; onChange: (r: RangeId) => void; options?: RangeId[] }) {
  return (
    <Dropdown
      label={t.range.label}
      align="right"
      width={200}
      trigger={({ open, toggle, id }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-label={`${t.range.label}: ${t.range[value]}`} className="inline-flex h-9 items-center gap-2 rounded-md border border-line-2 bg-surface px-3 text-sm font-medium text-ink shadow-xs hover:bg-subtle">
          <Icon name="calendar" size={15} className="text-muted" />
          {t.range[value]}
          <Icon name="chevronDown" size={14} className="text-muted" />
        </button>
      )}
    >
      {(close) => options.map((r) => <MenuItem key={r} active={r === value} onClick={() => { onChange(r); close(); }}>{t.range[r]}</MenuItem>)}
    </Dropdown>
  );
}

/**
 * Wraps a page body and swaps it for the designed loading or error state when the prototype's
 * "Preview state" switch asks for it. Empty states are handled by each page (the store returns no records).
 */
export function PreviewGate({ children, kpis = 0, cards = 2 }: { children: ReactNode; kpis?: number; cards?: number }) {
  const { preview, setPreview } = useDesk();
  if (preview === "loading")
    return (
      <div className="space-y-4" aria-busy="true">
        {kpis > 0 && <div className={cn("grid grid-cols-2 gap-3", kpis >= 5 ? "md:grid-cols-3 xl:grid-cols-6" : "md:grid-cols-4")}>{Array.from({ length: kpis }, (_, i) => <KpiSkeleton key={i} />)}</div>}
        <div className="grid gap-4 xl:grid-cols-3">
          {Array.from({ length: cards }, (_, i) => <CardSkeleton key={i} rows={i === 0 ? 6 : 4} className={i === 0 && cards > 1 ? "xl:col-span-2" : ""} />)}
        </div>
      </div>
    );
  if (preview === "error") return <Card><ErrorState onRetry={() => setPreview("data")} /></Card>;
  return <>{children}</>;
}
