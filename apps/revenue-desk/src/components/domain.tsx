"use client";
/* Domain building blocks shared by pages: status badges, agent avatars, property thumbnails and label helpers. */
import Link from "next/link";
import { useMemo } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, locOf, matchTier, type Match } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import type { Agent, ListingStatus, LocationId, Property, Recorded, Requirements, Stage, ViewingStatus } from "@/lib/types";
import { initials } from "@/lib/format";
import { PropertyArt } from "./art";
import { Icon } from "./icons";
import { Badge, cn, type Tone } from "./ui";

export const AGENT_COLORS = ["#c2410c", "#3a6fc4", "#1f9a86", "#9a5bd0", "#a3542f", "#4b5fa8", "#8c6d1f", "#5e626b"];
export const agentColor = (a?: Pick<Agent, "color">) => (a ? AGENT_COLORS[a.color % AGENT_COLORS.length] : "#8f939b");

/** Label helpers bound to the current language and data. */
export function useLabels() {
  const { t, f, tx } = useI18n();
  const { db } = useDesk();
  return useMemo(() => {
    const loc = (id: LocationId) => (id in t.district ? t.district[id as keyof typeof t.district] : t.city[id as keyof typeof t.city]);
    const place = (p: Property) => (p.city !== "yerevan" ? t.city[p.city] : p.district ? `${t.district[p.district]}, ${t.city.yerevan}` : t.city.yerevan);
    const agentName = (id?: string) => (id ? tx(byId(db.agents, id)?.name) || t.common.unassigned : t.common.unassigned);
    const budget = (r: Requirements) => {
      if (r.budgetMin === undefined && r.budgetMax === undefined) return t.common.notSet;
      if (r.budgetMin !== undefined && r.budgetMax !== undefined) return `${f.moneyShort(r.budgetMin, r.currency)} – ${f.moneyShort(r.budgetMax, r.currency)}`;
      return r.budgetMax !== undefined ? `≤ ${f.moneyShort(r.budgetMax, r.currency)}` : `≥ ${f.moneyShort(r.budgetMin!, r.currency)}`;
    };
    const need = (r: Requirements) => {
      const type = r.types.length ? r.types.map((x) => t.propertyType[x]).join(", ") : t.leads.needSummary.any;
      const rooms = r.roomsMin !== undefined ? ` · ${r.roomsMin}${r.roomsMax && r.roomsMax !== r.roomsMin ? `–${r.roomsMax}` : ""} ${t.units.roomsShort}` : "";
      return `${t.dealType[r.deal]} · ${type}${rooms}`;
    };
    const price = (p: Pick<Property, "price" | "currency" | "deal">) => `${f.money(p.price, p.currency)}${p.deal === "rent" ? ` ${t.common.perMonth}` : ""}`;
    const specs = (p: Property) => [`${f.num(p.area)} ${t.units.sqm}`, p.rooms ? t.units.rooms(p.rooms) : null, p.floor ? t.units.floorOf(p.floor, p.floors) : null].filter(Boolean).join(" · ");
    return { loc, place, agentName, budget, need, price, specs };
  }, [t, f, tx, db.agents]);
}

export function AgentAvatar({ agent, size = 24, className }: { agent?: Agent; size?: number; className?: string }) {
  const { t, tx } = useI18n();
  const name = agent ? tx(agent.name) : t.common.unassigned;
  if (agent?.photo) return <img src={agent.photo} alt="" title={name} aria-hidden width={size} height={size} loading="lazy" decoding="async" className={cn("shrink-0 rounded-full bg-subtle object-cover", className)} style={{ width: size, height: size }} />;
  return (
    <span title={name} aria-hidden className={cn("inline-grid shrink-0 place-items-center rounded-full font-semibold text-white", !agent && "border border-dashed border-line-2 !text-faint", className)} style={{ width: size, height: size, fontSize: size * 0.4, background: agent ? agentColor(agent) : "transparent" }}>
      {agent ? initials(name) : <Icon name="user" size={size * 0.55} />}
    </span>
  );
}
export function AgentChip({ id, size = 22, short }: { id?: string; size?: number; short?: boolean }) {
  const { db } = useDesk();
  const { t, tx } = useI18n();
  const a = byId(db.agents, id);
  const name = a ? tx(a.name) : t.common.unassigned;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <AgentAvatar agent={a} size={size} />
      <span className={cn("truncate", !a && "text-faint")}>{short && a ? name.split(" ")[0] : name}</span>
    </span>
  );
}

const STAGE_DOT: Record<Stage, string> = {
  new: "bg-info", contacted: "bg-faint", qualified: "bg-muted", matched: "bg-ink-2", viewing: "bg-accent", negotiation: "bg-warn", reserved: "bg-accent-ink", won: "bg-ok", lost: "bg-bad",
};
export function StageBadge({ stage }: { stage: Stage }) {
  const { t } = useI18n();
  return <Badge tone={stage === "won" ? "ok" : "outline"} dot={stage === "won" ? undefined : STAGE_DOT[stage]} icon={stage === "won" ? "check" : undefined} title={t.stageHelp[stage]}>{t.stage[stage]}</Badge>;
}
export const stageDot = (s: Stage) => STAGE_DOT[s];

const LISTING_TONE: Record<ListingStatus, Tone> = { available: "ok", reserved: "accent", sold: "ink", rented: "ink", archived: "neutral" };
export function ListingBadge({ status, className }: { status: ListingStatus; className?: string }) {
  const { t } = useI18n();
  return <Badge tone={LISTING_TONE[status]} className={className}>{t.listingStatus[status]}</Badge>;
}

const VIEW_TONE: Record<ViewingStatus, Tone> = { scheduled: "outline", confirmed: "info", completed: "ok", rescheduled: "warn", cancelled: "neutral", no_show: "bad" };
export function ViewingBadge({ status }: { status: ViewingStatus }) {
  const { t } = useI18n();
  return <Badge tone={VIEW_TONE[status]} className={status === "cancelled" ? "line-through decoration-faint" : undefined}>{t.viewingStatus[status]}</Badge>;
}

export function MatchBadge({ m }: { m: Match }) {
  const { t } = useI18n();
  const tier = matchTier(m.score);
  return <Badge tone={tier === "strong" ? "ok" : tier === "good" ? "info" : tier === "partial" ? "warn" : "neutral"} title={t.match[tier]}>{t.match.score(m.score)}</Badge>;
}
/** The list of reasons behind a match score: ✓ met, ~ close, × not met. */
export function MatchReasons({ m, className }: { m: Match; className?: string }) {
  const { t } = useI18n();
  return (
    <ul className={cn("flex flex-wrap gap-x-3 gap-y-1 text-xs", className)} aria-label={t.match.why}>
      {m.reasons.map((r) => {
        const text = r.key === "area" ? t.match.area[r.state === "near" ? (r.detail ?? "nearLow") : r.state] : r.key === "location" || r.key === "type" ? t.match[r.key][r.state === "near" ? "miss" : r.state] : t.match[r.key][r.state];
        return (
          <li key={r.key} className={cn("inline-flex items-center gap-1", r.state === "ok" ? "text-ok" : r.state === "near" ? "text-warn" : "text-muted")}>
            <Icon name={r.state === "ok" ? "check" : r.state === "near" ? "dot" : "x"} size={12} strokeWidth={2.5} />{text}
          </li>
        );
      })}
    </ul>
  );
}

export function CaptureMark({ recorded }: { recorded?: Recorded }) {
  const { t } = useI18n();
  if (!recorded) return null;
  return (
    <span title={recorded === "system" ? t.capture.systemHelp : t.capture.manualHelp} className={cn("inline-flex items-center gap-1 text-xs", recorded === "system" ? "text-muted" : "text-warn")}>
      <Icon name={recorded === "system" ? "bolt" : "pencil"} size={12} />
      {recorded === "system" ? t.capture.systemShort : t.capture.manualShort}
    </span>
  );
}

/** First image of a property: uploaded photo or illustrated placeholder. */
export function PropertyThumb({ p, className, index = 0, label, sizes }: { p: Property; className?: string; index?: number; label?: string; sizes?: string }) {
  const img = p.images[index] ?? p.images[0];
  if (img?.src) {
    // Bundled photos have a small copy: tiny thumbnails use it; large cards (with `sizes`) let the browser pick.
    const srcSet = img.thumb && sizes ? `${img.thumb} 480w, ${img.src} 1280w` : undefined;
    return <img src={img.thumb && !sizes ? img.thumb : img.src} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={label ?? ""} loading="lazy" decoding="async" className={cn("h-full w-full object-cover", className)} />;
  }
  return <PropertyArt kind={img?.art ?? "facade"} type={p.type} palette={p.palette} className={cn("h-full w-full", className)} label={label} />;
}

export function PropertyLine({ p, sub, href = true }: { p?: Property; sub?: boolean; href?: boolean }) {
  const { tx, t } = useI18n();
  const L = useLabels();
  if (!p) return <span className="text-faint">{t.common.none}</span>;
  const body = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="h-9 w-12 shrink-0 overflow-hidden rounded-md bg-subtle ring-1 ring-line"><PropertyThumb p={p} /></span>
      <span className="min-w-0">
        <span className="block truncate font-medium text-ink">{tx(p.title)}</span>
        {sub && <span className="block truncate text-xs text-muted">{L.price(p)} · {L.place(p)}</span>}
      </span>
    </span>
  );
  return href ? <Link href={`/properties/${p.id}`} className="min-w-0 rounded-md hover:opacity-85">{body}</Link> : body;
}

export const locationOf = locOf;
