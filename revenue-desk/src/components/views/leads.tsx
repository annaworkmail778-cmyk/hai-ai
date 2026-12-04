"use client";
/* Leads list. Filters live in the URL (?q=&status=&source=&employee=&range=&view=unhandled&sort=) so views can be linked and shared. */
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AGENTS, project as projectOf } from "@/lib/demo/data";
import { fmtNum, fmtWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { inProject, inRange, isUnhandled, sla } from "@/lib/metrics";
import { useDesk } from "@/lib/store";
import { NOW, RANGE_IDS, rangeBounds, type RangeId } from "@/lib/time";
import { SOURCES, STATUSES, type EmployeeId, type Lead, type LeadStatus, type SourceId } from "@/lib/types";
import { PreviewGate } from "../controls";
import { Icon } from "../icons";
import { Button, Card, EmptyState, FilterSelect, PageHeader, Person, SearchInput, Segmented, SlaBadge, SourceLabel, StatusBadge, cn, td, th } from "../ui";
import { LeadCardRow } from "./overview";

const PAGE = 25;
type RangeOrAll = RangeId | "all";

function useFilters() {
  const sp = useSearchParams();
  const path = usePathname();
  const get = <T extends string>(k: string, allowed: readonly string[], def: T): T => {
    const v = sp.get(k);
    return v && allowed.includes(v) ? (v as T) : def;
  };
  const f = {
    q: sp.get("q") ?? "",
    status: get<LeadStatus | "all">("status", STATUSES, "all"),
    source: get<SourceId | "all">("source", SOURCES, "all"),
    employee: get<EmployeeId | "all">("employee", AGENTS.map((a) => a.id), "all"),
    range: get<RangeOrAll>("range", RANGE_IDS, "all"),
    unhandled: sp.get("view") === "unhandled",
    sort: get<"received" | "response">("sort", ["received", "response"], "received"),
    page: Math.max(1, Number(sp.get("page")) || 1),
  };
  const set = (patch: Partial<Record<string, string | null>>) => {
    // Start from the live URL (not the last render) so quick successive changes never drop each other.
    const next = new URLSearchParams(window.location.search);
    Object.entries(patch).forEach(([k, v]) => (v === null || v === "" || v === "all" ? next.delete(k) : next.set(k, v!)));
    if (!("page" in patch)) next.delete("page");
    const qs = next.toString();
    // Native replaceState is synchronous and syncs with useSearchParams (see Next docs: linking-and-navigating).
    window.history.replaceState(null, "", qs ? `${path}?${qs}` : path);
  };
  return { f, set };
}

export function LeadsView() {
  const { leads, project, openLead } = useDesk();
  const { f, set } = useFilters();
  const [q, setQ] = useState(f.q);
  const [lastUrlQ, setLastUrlQ] = useState(f.q);
  // Global search can change ?q= while this page is open: follow it.
  if (f.q !== lastUrlQ) {
    setLastUrlQ(f.q);
    setQ(f.q);
  }

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const digits = needle.replace(/\D/g, "");
    const b = f.range === "all" ? null : rangeBounds(f.range);
    const out = leads.filter(
      (l) =>
        inProject(l, project) &&
        (f.status === "all" || l.status === f.status) &&
        (f.source === "all" || l.source === f.source) &&
        (f.employee === "all" || l.assignee === f.employee) &&
        (!b || inRange(l.receivedAt, b)) &&
        (!f.unhandled || isUnhandled(l)) &&
        (!needle || l.name.toLowerCase().includes(needle) || l.id.toLowerCase().includes(needle) || (digits.length >= 3 && l.phone.replace(/\D/g, "").includes(digits))),
    );
    if (f.sort === "response") {
      const key = (l: Lead) => (l.responseMin ?? (isUnhandled(l) ? sla(l).minutes ?? 0 : 10_000));
      out.sort((a, c) => key(c) - key(a));
    }
    return out;
  }, [leads, project, q, f.status, f.source, f.employee, f.range, f.unhandled, f.sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const page = Math.min(f.page, pages);
  const rows = filtered.slice((page - 1) * PAGE, page * PAGE);
  const active = [f.status, f.source, f.employee, f.range].filter((x) => x !== "all").length + (f.unhandled ? 1 : 0) + (q ? 1 : 0);
  const unhandledCount = leads.filter((l) => inProject(l, project) && isUnhandled(l)).length;

  return (
    <>
      <PageHeader title={t.leads.title} sub={t.leads.sub} />
      <PreviewGate cards={1}>
        <Card pad={false}>
          <div className="space-y-3 p-3 sm:p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchInput
                className="w-full sm:max-w-xs"
                value={q}
                onChange={(v) => {
                  setQ(v);
                  setLastUrlQ(v);
                  set({ q: v || null });
                }}
                placeholder={t.leads.search}
              />
              <div className="flex items-center gap-2 sm:ml-auto">
                <span className="text-sm text-muted">{t.common.sortBy}</span>
                <Segmented size="sm" label={t.common.sortBy} value={f.sort} onChange={(v) => set({ sort: v === "received" ? null : v })} items={[{ id: "received", label: t.leads.sort.received }, { id: "response", label: t.leads.sort.response }]} />
              </div>
            </div>
            <div className="scrollbar-none -mx-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:flex-wrap sm:px-0">
              <button
                type="button"
                aria-pressed={f.unhandled}
                onClick={() => set({ view: f.unhandled ? null : "unhandled" })}
                className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors", f.unhandled ? "border-bad/40 bg-bad-soft text-bad" : "border-line-2 bg-surface text-ink-2 hover:bg-subtle")}
              >
                <Icon name="alert" size={15} />
                {t.leads.filters.needsAction}
                <span className="tnum rounded-sm bg-bad px-1.5 text-xs leading-5 text-white">{unhandledCount}</span>
              </button>
              <FilterSelect label={t.leads.filters.status} value={f.status} onChange={(v) => set({ status: v })} options={STATUSES.map((s) => ({ id: s, label: t.status[s] }))} />
              <FilterSelect label={t.leads.filters.source} value={f.source} onChange={(v) => set({ source: v })} options={SOURCES.map((s) => ({ id: s, label: t.source[s] }))} />
              <FilterSelect label={t.leads.filters.employee} value={f.employee} onChange={(v) => set({ employee: v })} options={AGENTS.map((a) => ({ id: a.id, label: a.name }))} />
              <FilterSelect label={t.leads.filters.date} value={f.range} onChange={(v) => set({ range: v })} options={RANGE_IDS.map((r) => ({ id: r, label: t.range[r] }))} allLabel="Last 60 days" />
              {active > 0 && (
                <Button size="sm" variant="ghost" icon="x" className="h-9 shrink-0" onClick={() => { setQ(""); setLastUrlQ(""); clearAll(set); }}>
                  {t.common.clearFilters}
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-line bg-canvas px-4 py-2 text-sm text-muted sm:px-5">
            <span className="tnum">{t.leads.count(filtered.length)}</span>
            <span className="hidden items-center gap-3 sm:flex">
              <span className="inline-flex items-center gap-1"><Icon name="bolt" size={13} className="text-info" />{t.capture.system}</span>
              <span className="inline-flex items-center gap-1"><Icon name="pencil" size={13} />{t.capture.manual}</span>
            </span>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              className="border-t border-line"
              icon={leads.length ? "filter" : "inbox"}
              title={leads.length ? t.states.emptyLeadsTitle : t.states.emptyLeadsAllTitle}
              text={leads.length ? t.states.emptyLeadsText : t.states.emptyLeadsAllText}
              action={leads.length && active ? <Button size="sm" onClick={() => { setQ(""); setLastUrlQ(""); clearAll(set); }}>{t.common.clearFilters}</Button> : undefined}
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[900px] text-base">
                  <thead className="border-y border-line">
                    <tr>
                      <th className={th}>{t.leads.cols.name} · {t.leads.cols.phone}</th>
                      <th className={th}>{t.leads.cols.source}</th>
                      <th className={th}>{t.leads.cols.assignee}</th>
                      <th className={th}>{t.leads.cols.received} · {t.leads.cols.response}</th>
                      <th className={th}>{t.leads.cols.status}</th>
                      <th className={th}>{t.leads.cols.next}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {rows.map((l) => (
                      <tr key={l.id} onClick={() => openLead(l.id)} className={cn("cursor-pointer hover:bg-canvas", isUnhandled(l) && "bg-bad-soft/40")}>
                        <td className={td}>
                          <button type="button" onClick={(e) => { e.stopPropagation(); openLead(l.id); }} className="text-left font-medium whitespace-nowrap text-ink hover:underline">{l.name}</button>
                          <div className="tnum text-xs whitespace-nowrap text-muted">{l.phone}</div>
                        </td>
                        <td className={td}>
                          <SourceLabel source={l.source} capture={l.capture} />
                          <div className="pl-[18px] text-xs whitespace-nowrap text-muted">{projectOf(l.project).name}</div>
                        </td>
                        <td className={cn(td, "whitespace-nowrap")}><Person id={l.assignee} short /></td>
                        <td className={cn(td, "whitespace-nowrap")}>
                          <div className="tnum text-sm text-ink-2">{fmtWhen(l.receivedAt)}</div>
                          <div className="mt-0.5"><SlaBadge lead={l} /></div>
                        </td>
                        <td className={td}><StatusBadge status={l.status} /></td>
                        <td className={td}><NextCell lead={l} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="divide-y divide-line border-t border-line lg:hidden">
                {rows.map((l) => <LeadCardRow key={l.id} lead={l} onOpen={openLead} />)}
              </ul>
              {pages > 1 && (
                <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-muted sm:px-5">
                  <span className="tnum">{(page - 1) * PAGE + 1}–{Math.min(page * PAGE, filtered.length)} {t.common.of} {fmtNum(filtered.length)}</span>
                  <div className="flex gap-2">
                    <Button size="sm" icon="chevronLeft" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })}>{t.common.previous}</Button>
                    <Button size="sm" iconRight="chevron" disabled={page >= pages} onClick={() => set({ page: String(page + 1) })}>{t.common.next}</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </PreviewGate>
    </>
  );
}

function clearAll(set: (p: Partial<Record<string, string | null>>) => void) {
  set({ q: null, status: null, source: null, employee: null, range: null, view: null });
}

function NextCell({ lead }: { lead: Lead }) {
  if (!lead.next) return <span className="text-sm text-faint">{t.common.none}</span>;
  const overdue = lead.next.due < NOW && lead.next.kind !== "site_visit";
  return (
    <div className="w-[136px]">
      <div className="truncate text-sm text-ink">{t.nextAction[lead.next.kind]}</div>
      <div className={cn("tnum text-xs whitespace-nowrap", overdue ? "font-medium text-bad" : "text-muted")}>{fmtWhen(lead.next.due)}</div>
    </div>
  );
}

