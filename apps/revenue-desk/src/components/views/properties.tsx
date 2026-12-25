"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, clientsForProperty, isActive, isLiveViewing, locOf, toAMD } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { LISTING_STATUSES, LOCATIONS, PROPERTY_TYPES, type DealType, type ListingStatus, type LocationId, type Property, type PropertyType } from "@/lib/types";
import { useDialogs } from "../dialogs";
import { AgentAvatar, AgentChip, ListingBadge, MatchBadge, MatchReasons, PropertyThumb, StageBadge, ViewingBadge, useLabels } from "../domain";
import { PropertyArt } from "../art";
import { Icon } from "../icons";
import { ViewingActions } from "../rows";
import { Badge, Button, ButtonLink, Card, CardHeader, Confirm, Dropdown, EmptyState, FilterSelect, Input, MenuDivider, MenuItem, MenuLabel, PageHeader, SearchInput, Segmented, cn, downloadCsv, td, th } from "../ui";

type Sort = "newest" | "priceAsc" | "priceDesc";

export function PropertiesView() {
  const desk = useDesk();
  const { db } = desk;
  const { t, tx } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [deal, setDeal] = useState<DealType | "all">("all");
  const [type, setType] = useState<PropertyType | "all">("all");
  const [loc, setLoc] = useState<LocationId | "all">("all");
  const [status, setStatus] = useState<ListingStatus | "all" | "active">((params.get("status") as ListingStatus) ?? "active");
  const [pmin, setPmin] = useState("");
  const [pmax, setPmax] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const view = db.settings.propertiesView;
  const rate = db.settings.usdRate;

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    const lo = Number(pmin.replace(/\s/g, "")) || 0, hi = Number(pmax.replace(/\s/g, "")) || Infinity;
    const priceAMD = (p: Property) => toAMD(p.price, p.currency, rate);
    // Price filter is entered in the currency most listings of this type use: USD for sale, ֏ for rent.
    const inRange = (p: Property) => { const v = p.deal === "sale" ? priceAMD(p) / rate : priceAMD(p); return v >= lo && v <= hi; };
    return db.properties
      .filter((p) => (status === "all" ? true : status === "active" ? p.status !== "archived" : p.status === status))
      .filter((p) => (deal === "all" || p.deal === deal) && (type === "all" || p.type === type) && (loc === "all" || locOf(p) === loc))
      .filter((p) => (!pmin && !pmax) || inRange(p))
      .filter((p) => !s || tx(p.title).toLowerCase().includes(s) || tx(p.address).toLowerCase().includes(s) || p.id.toLowerCase().includes(s))
      .sort((a, b) => (sort === "newest" ? b.createdAt - a.createdAt : sort === "priceAsc" ? priceAMD(a) - priceAMD(b) : priceAMD(b) - priceAMD(a)));
  }, [db.properties, q, deal, type, loc, status, pmin, pmax, sort, rate, tx]);

  const filtered = q || deal !== "all" || type !== "all" || loc !== "all" || status !== "active" || pmin || pmax;
  const clear = () => { setQ(""); setDeal("all"); setType("all"); setLoc("all"); setStatus("active"); setPmin(""); setPmax(""); router.replace("/properties"); };
  const exportCsv = () => downloadCsv(t.csv.properties, [
    ["ID", t.propertyForm.title, t.property.type, t.property.deal, t.property.price, t.leadForm.currency, t.property.location, t.property.address, t.property.area, t.property.rooms, t.property.floor, t.common.status, t.property.agent, t.property.listed],
    ...rows.map((p) => [p.id, tx(p.title), t.propertyType[p.type], t.dealType[p.deal], p.price, p.currency, L.place(p), tx(p.address), p.area, p.rooms, p.floor, t.listingStatus[p.status], L.agentName(p.agentId), new Date(p.createdAt).toISOString().slice(0, 10)]),
  ]);

  return (
    <div>
      <PageHeader title={t.properties.title} sub={t.properties.sub} actions={<>
        <Button icon="download" onClick={exportCsv} disabled={!rows.length}>{t.common.exportCsv}</Button>
        <Button variant="primary" icon="plus" onClick={() => dlg.open({ kind: "property" })}>{t.properties.new}</Button>
      </>} />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchInput value={q} onChange={setQ} placeholder={t.properties.search} className="w-full sm:w-64" />
        <Segmented label={t.property.deal} value={deal} onChange={setDeal} items={[{ id: "all", label: t.common.all }, { id: "sale", label: t.dealType.sale }, { id: "rent", label: t.dealType.rent }]} />
        <FilterSelect label={t.property.type} value={type} onChange={setType} options={PROPERTY_TYPES.map((p) => ({ id: p, label: t.propertyTypePlural[p] }))} />
        <FilterSelect label={t.property.location} value={loc} onChange={setLoc} options={LOCATIONS.map((l) => ({ id: l, label: L.loc(l) }))} />
        <FilterSelect<ListingStatus | "active"> label={t.common.status} value={status} onChange={setStatus} options={[{ id: "active", label: t.properties.notArchived }, ...LISTING_STATUSES.map((s) => ({ id: s, label: t.listingStatus[s] }))]} />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          <label htmlFor="pr-min" className="sr-only">{t.properties.priceFrom}</label>
          <Input id="pr-min" inputMode="numeric" value={pmin} onChange={(e) => setPmin(e.target.value)} placeholder={t.properties.priceFrom} className="!w-28" />
          <span className="text-faint">–</span>
          <label htmlFor="pr-max" className="sr-only">{t.properties.priceTo}</label>
          <Input id="pr-max" inputMode="numeric" value={pmax} onChange={(e) => setPmax(e.target.value)} placeholder={t.properties.priceTo} className="!w-28" />
          <span className="text-xs text-muted" title={t.properties.priceHint}>{deal === "rent" ? "֏" : deal === "sale" ? "$" : "$ / ֏"}</span>
        </div>
        {filtered && <Button variant="ghost" size="sm" icon="x" onClick={clear}>{t.common.clearFilters}</Button>}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <FilterSelect<Sort> label={t.common.sort} value={sort} onChange={(v) => setSort(v === "all" ? "newest" : v)} allLabel={t.properties.sortNewest} align="right" options={[{ id: "priceAsc", label: t.properties.sortPriceAsc }, { id: "priceDesc", label: t.properties.sortPriceDesc }]} />
          <Segmented label={t.common.view} value={view} onChange={(v) => desk.updateSettings({ propertiesView: v })} items={[{ id: "grid", label: t.common.grid, icon: "grid" }, { id: "table", label: t.common.table, icon: "list" }]} />
        </div>
      </div>
      <p className="mb-2 text-sm text-muted" aria-live="polite">{t.properties.count(rows.length)}</p>

      {!db.properties.length ? (
        <Card><EmptyState image="/images/brand/empty-door.jpg" title={t.properties.emptyTitle} text={t.properties.emptyText} action={<Button variant="primary" icon="plus" onClick={() => dlg.open({ kind: "property" })}>{t.properties.new}</Button>} /></Card>
      ) : !rows.length ? (
        <Card><EmptyState icon="search" title={t.states.noMatchTitle} text={t.states.noMatchText} action={<Button onClick={clear}>{t.common.clearFilters}</Button>} /></Card>
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((p, i) => <PropertyCard key={p.id} p={p} delay={Math.min(i, 8) * 35} />)}
        </div>
      ) : (
        <Card pad={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-base">
              <thead className="border-b border-line bg-canvas/60"><tr>
                <th className={th}>{t.properties.cols.property}</th><th className={th}>{t.properties.cols.type}</th><th className={th}>{t.properties.cols.location}</th>
                <th className={cn(th, "text-right")}>{t.properties.cols.price}</th><th className={th}>{t.properties.cols.specs}</th><th className={th}>{t.properties.cols.status}</th><th className={th}>{t.properties.cols.agent}</th><th className={cn(th, "w-10")}><span className="sr-only">{t.common.more}</span></th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((p) => (
                  <tr key={p.id} className="group cursor-pointer hover:bg-subtle/60" onClick={() => router.push(`/properties/${p.id}`)}>
                    <td className={td}>
                      <Link href={`/properties/${p.id}`} onClick={(e) => e.stopPropagation()} className="flex min-w-0 max-w-72 items-center gap-3">
                        <span className="h-10 w-14 shrink-0 overflow-hidden rounded-md ring-1 ring-line"><PropertyThumb p={p} /></span>
                        <span className="min-w-0"><span className="block truncate font-medium group-hover:underline">{tx(p.title)}</span><span className="text-xs text-muted">{p.id}</span></span>
                      </Link>
                    </td>
                    <td className={cn(td, "whitespace-nowrap text-sm")}>{t.propertyType[p.type]} · {t.dealType[p.deal]}</td>
                    <td className={cn(td, "whitespace-nowrap text-sm")}>{L.place(p)}</td>
                    <td className={cn(td, "tnum whitespace-nowrap text-right text-sm font-medium")}>{L.price(p)}</td>
                    <td className={cn(td, "whitespace-nowrap text-sm text-ink-2")}>{L.specs(p)}</td>
                    <td className={td}><ListingBadge status={p.status} /></td>
                    <td className={cn(td, "text-sm")}><AgentChip id={p.agentId} short /></td>
                    <td className={td} onClick={(e) => e.stopPropagation()}><PropertyMenu p={p} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function PropertyCard({ p, delay }: { p: Property; delay: number }) {
  const { db } = useDesk();
  const { t, tx } = useI18n();
  const L = useLabels();
  const interested = db.leads.filter((l) => isActive(l) && l.matches.includes(p.id)).length;
  return (
    <article style={{ animationDelay: `${delay}ms` }} className="fade-up lift group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <Link href={`/properties/${p.id}`} className="relative block aspect-[16/10] overflow-hidden bg-subtle">
        <PropertyThumb p={p} className="transition-transform duration-500 group-hover:scale-[1.03]" label={tx(p.title)} sizes="(min-width: 1280px) 420px, (min-width: 640px) 50vw, 100vw" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge tone="ink" className="!bg-ink/85">{t.dealTypeFor[p.deal]}</Badge>
          {p.status !== "available" && <ListingBadge status={p.status} className="ring-1 ring-surface" />}
        </div>
        {p.images.length > 1 && <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-ink/70 px-1.5 text-2xs font-medium leading-5 text-white"><Icon name="image" size={11} />{p.images.length}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="tnum text-lg font-semibold tracking-tight">{L.price(p)}</div>
        <Link href={`/properties/${p.id}`} className="mt-0.5 line-clamp-1 text-sm font-medium text-ink-2 hover:underline">{tx(p.title)}</Link>
        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted"><Icon name="pin" size={12} />{L.place(p)}</p>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-2">
          <span className="inline-flex items-center gap-1"><Icon name="ruler" size={13} className="text-faint" />{p.area} {t.units.sqm}</span>
          {p.rooms !== undefined && <span className="inline-flex items-center gap-1"><Icon name="bed" size={13} className="text-faint" />{t.units.rooms(p.rooms)}</span>}
          {p.floor !== undefined && <span className="inline-flex items-center gap-1"><Icon name="layers" size={13} className="text-faint" />{t.units.floorOf(p.floor, p.floors)}</span>}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted" style={{ marginTop: 14 }}>
          <AgentChip id={p.agentId} size={20} short />
          <span className="flex items-center gap-2">
            {interested > 0 && <span className="inline-flex items-center gap-1" title={t.property.interested}><Icon name="users" size={13} />{interested}</span>}
            <PropertyMenu p={p} />
          </span>
        </div>
      </div>
    </article>
  );
}

export function PropertyMenu({ p, trigger }: { p: Property; trigger?: "button" }) {
  const desk = useDesk();
  const { t, tx } = useI18n();
  const dlg = useDialogs();
  const router = useRouter();
  const [del, setDel] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const setStatus = (s: ListingStatus) => { desk.updateProperty(p.id, { status: s }); desk.toast(t.properties.statusChanged(t.listingStatus[s])); };
  return (
    <>
      <Dropdown label={t.common.more} align="right" width={230} up={trigger !== "button"} trigger={({ open, toggle, id }) => (
        trigger === "button"
          ? <Button icon="more" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" aria-label={t.common.more} className="!px-2" />
          : <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} aria-haspopup="menu" aria-label={`${t.common.more}: ${tx(p.title)}`} className="grid size-7 place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink"><Icon name="more" size={16} /></button>
      )}>
        {(close) => (
          <>
            <MenuItem icon="eye" onClick={() => { close(); router.push(`/properties/${p.id}`); }}>{t.common.open}</MenuItem>
            <MenuItem icon="pencil" onClick={() => { close(); dlg.open({ kind: "property", id: p.id }); }}>{t.common.edit}</MenuItem>
            <MenuDivider />
            <MenuLabel>{t.common.status}</MenuLabel>
            {LISTING_STATUSES.map((s) => <MenuItem key={s} active={p.status === s} onClick={() => { close(); if (s !== p.status) setStatus(s); }}>{t.listingStatus[s]}</MenuItem>)}
            <MenuDivider />
            <MenuItem icon="trash" danger onClick={() => { close(); if (desk.canDeleteProperty(desk.raw, p.id)) setDel(true); else setBlocked(true); }}>{t.common.delete}</MenuItem>
          </>
        )}
      </Dropdown>
      <Confirm open={del} onClose={() => setDel(false)} title={t.properties.deleteTitle} text={t.properties.deleteText} confirmLabel={t.common.delete} onConfirm={() => { desk.deleteProperty(p.id); desk.toast(t.properties.deleted); router.push("/properties"); }} />
      <Confirm open={blocked} onClose={() => setBlocked(false)} tone="primary" title={t.properties.deleteTitle} text={t.properties.deleteBlocked} confirmLabel={t.common.archive} onConfirm={() => setStatus("archived")} />
    </>
  );
}

/* ---------- property detail ---------- */
export function PropertyDetailView({ id }: { id: string }) {
  const desk = useDesk();
  const { db, now } = desk;
  const { t, tx, f } = useI18n();
  const L = useLabels();
  const dlg = useDialogs();
  const p = byId(db.properties, id);
  const [img, setImg] = useState(0);
  if (!p) return <Card className="mx-auto mt-6 max-w-lg"><EmptyState icon="search" title={t.property.notFound} action={<ButtonLink href="/properties" variant="primary" icon="arrowLeft">{t.property.backToList}</ButtonLink>} /></Card>;
  const images = p.images.length ? p.images : [{ id: "ph", art: "facade" as const }];
  const cur = images[Math.min(img, images.length - 1)];
  const interested = db.leads.filter((l) => !l.archived && (l.matches.includes(p.id) || l.deal.propertyId === p.id));
  const matching = clientsForProperty(p, db).filter((x) => !interested.some((l) => l.id === x.l.id));
  const viewings = db.viewings.filter((v) => v.propertyId === p.id).sort((a, b) => b.start - a.start);
  const owner = byId(db.leads, p.owner.leadId);
  const ppsqm = p.deal === "sale" && p.area ? Math.round(p.price / p.area) : null;
  const facts = [
    { k: t.property.type, v: t.propertyType[p.type] }, { k: t.property.deal, v: t.dealType[p.deal] },
    { k: t.property.area, v: `${f.num(p.area)} ${t.units.sqm}` }, { k: t.property.rooms, v: p.rooms ?? t.common.none },
    { k: t.property.floor, v: p.floor ? t.units.floorOf(p.floor, p.floors) : p.floors ? `${p.floors}` : t.common.none },
    { k: t.property.pricePerSqm, v: ppsqm ? f.money(ppsqm, p.currency) : t.common.none },
  ];
  return (
    <div>
      <Link href="/properties" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="arrowLeft" size={15} />{t.property.backToList}</Link>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{tx(p.title)}</h1><ListingBadge status={p.status} /></div>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted"><Icon name="pin" size={14} />{tx(p.address)}, {L.place(p)} · {p.id}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button icon="pencil" onClick={() => dlg.open({ kind: "property", id: p.id })}>{t.common.edit}</Button>
          <ButtonLink href={`/properties/${p.id}/reel`} icon="film">{t.reel.buttonLong}</ButtonLink>
          {p.status === "available" && <Button variant="primary" icon="calendar" onClick={() => dlg.open({ kind: "viewing", propertyId: p.id })}>{t.lead.schedule}</Button>}
          <PropertyMenu p={p} trigger="button" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <Card pad={false} className="overflow-hidden">
            <div className="relative aspect-[16/9] bg-subtle">
              {cur.src ? <img src={cur.src} alt={t.property.photoOf(img + 1, images.length)} className="fade-in h-full w-full object-cover" key={cur.id} /> : <PropertyArt key={cur.id} kind={cur.art ?? "facade"} type={p.type} palette={p.palette} className="fade-in h-full w-full" label={t.property.photoOf(img + 1, images.length)} />}
              {(!cur.src || cur.demo) && <span className="absolute bottom-3 left-3 rounded-md bg-surface/90 px-2 text-2xs font-medium leading-5 text-muted">{cur.src ? t.property.demoPhoto : t.property.illustration}</span>}
              {images.length > 1 && (
                <>
                  <button type="button" aria-label={t.common.previous} onClick={() => setImg((img - 1 + images.length) % images.length)} className="press absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-surface/90 shadow-card hover:bg-surface"><Icon name="chevronLeft" size={18} /></button>
                  <button type="button" aria-label={t.common.next} onClick={() => setImg((img + 1) % images.length)} className="press absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-surface/90 shadow-card hover:bg-surface"><Icon name="chevron" size={18} /></button>
                  <span className="tnum absolute bottom-3 right-3 rounded-md bg-ink/70 px-2 text-2xs font-medium leading-5 text-white">{img + 1} / {images.length}</span>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="scrollbar-none flex gap-2 overflow-x-auto p-3" role="tablist" aria-label={t.property.gallery}>
                {images.map((im, i) => (
                  <button key={im.id} type="button" role="tab" aria-selected={i === img} aria-label={t.property.photoOf(i + 1, images.length)} onClick={() => setImg(i)} className={cn("h-14 w-20 shrink-0 overflow-hidden rounded-md ring-2 transition", i === img ? "ring-ink" : "ring-transparent opacity-70 hover:opacity-100")}>
                    {im.src ? <img src={im.thumb ?? im.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <PropertyArt kind={im.art ?? "facade"} type={p.type} palette={p.palette} className="h-full w-full" />}
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="tnum text-2xl font-semibold tracking-tight">{L.price(p)}</div>
              {p.currency === "USD" && <div className="tnum text-sm text-muted">≈ {f.money(toAMD(p.price, "USD", db.settings.usdRate))}</div>}
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
              {facts.map((x) => <div key={x.k}><dt className="text-xs text-muted">{x.k}</dt><dd className="mt-0.5 text-sm font-medium">{x.v}</dd></div>)}
            </dl>
            {p.description && <p className="mt-4 whitespace-pre-wrap border-t border-line pt-4 text-base leading-relaxed text-ink-2">{tx(p.description)}</p>}
          </Card>

          <Card pad={false}>
            <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.property.interested} sub={t.property.interestedSub} icon="users" /></div>
            {!interested.length ? <p className="px-4 pb-5 text-sm text-muted sm:px-5">{t.property.noInterested}</p> : (
              <ul className="divide-y divide-line border-t border-line">
                {interested.map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                    <Link href={`/leads/${l.id}`} className="min-w-0 flex-1 basis-48"><span className="block truncate text-sm font-medium hover:underline">{tx(l.name)}</span><span className="block truncate text-xs text-muted">{L.budget(l.req)}</span></Link>
                    {l.deal.propertyId === p.id && <Badge tone="ink" icon="handshake">{t.lead.deal}</Badge>}
                    <StageBadge stage={l.stage} />
                    <AgentAvatar agent={byId(db.agents, l.agentId)} size={22} />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {p.status === "available" && (
            <Card pad={false}>
              <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.property.matching} sub={t.property.matchingSub} icon="target" /></div>
              {!matching.length ? <p className="px-4 pb-5 text-sm text-muted sm:px-5">{t.property.noMatching}</p> : (
                <ul className="divide-y divide-line border-t border-line">
                  {matching.slice(0, 6).map(({ l, m }) => (
                    <li key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                      <Link href={`/leads/${l.id}`} className="min-w-0 flex-1 basis-48"><span className="block truncate text-sm font-medium hover:underline">{tx(l.name)}</span><span className="block truncate text-xs text-muted">{t.stage[l.stage]} · {L.budget(l.req)}</span></Link>
                      <MatchBadge m={m} />
                      <Button size="sm" icon="plus" onClick={() => { desk.attach(l.id, p.id); desk.toast(t.lead.attached); }}>{t.lead.attach}</Button>
                      <MatchReasons m={m} className="w-full" />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          <Card pad={false}>
            <div className="p-4 pb-0 sm:p-5 sm:pb-0"><CardHeader title={t.property.viewings} icon="calendar" /></div>
            {!viewings.length ? <p className="px-4 pb-5 text-sm text-muted sm:px-5">{t.property.noViewings}</p> : (
              <ul className="divide-y divide-line border-t border-line">
                {viewings.map((v) => (
                  <li key={v.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                    <div className="tnum w-24 shrink-0 text-sm"><div className="font-medium">{f.dayName(v.start, now)}</div><div className="text-xs text-muted">{f.time(v.start)}</div></div>
                    <Link href={`/leads/${v.leadId}`} className="min-w-0 flex-1 truncate text-sm font-medium hover:underline">{tx(byId(db.leads, v.leadId)?.name)}</Link>
                    <AgentAvatar agent={byId(db.agents, v.agentId)} size={22} />
                    <ViewingBadge status={v.status} />
                    <ViewingActions v={v} compact={!isLiveViewing(v)} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader title={t.property.details} icon="file" />
            <dl className="divide-y divide-line text-sm">
              <div className="flex justify-between gap-4 py-2"><dt className="min-w-0 text-muted">{t.property.agent}</dt><dd className="shrink-0"><AgentChip id={p.agentId} /></dd></div>
              <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{t.property.owner}</dt><dd className="text-right">{owner ? <Link href={`/leads/${owner.id}`} className="font-medium hover:underline">{tx(owner.name)}</Link> : tx(p.owner.name) || t.common.none}</dd></div>
              <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{t.property.ownerContact}</dt><dd className="tnum">{p.owner.phone ? <a href={`tel:${p.owner.phone.replace(/\s/g, "")}`} className="hover:underline">{p.owner.phone}</a> : t.common.none}</dd></div>
              <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{t.property.source}</dt><dd>{t.listingSource[p.source]}</dd></div>
              <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{t.property.listed}</dt><dd>{f.dayLong(p.createdAt)}</dd></div>
              <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{t.common.updated}</dt><dd>{f.rel(p.updatedAt, now)}</dd></div>
            </dl>
          </Card>
          {p.notes && <Card><CardHeader title={t.property.notes} icon="message" /><p className="whitespace-pre-wrap text-sm text-ink-2">{tx(p.notes)}</p></Card>}
          <Card>
            <CardHeader title={t.common.status} icon="sliders" />
            <div className="grid grid-cols-2 gap-2">
              {LISTING_STATUSES.map((s) => (
                <button key={s} type="button" aria-pressed={p.status === s} onClick={() => { if (s !== p.status) { desk.updateProperty(p.id, { status: s }); desk.toast(t.properties.statusChanged(t.listingStatus[s])); } }}
                  className={cn("press rounded-lg border px-3 py-2 text-left text-sm transition-colors", p.status === s ? "border-ink bg-ink text-white" : "border-line-2 hover:bg-subtle")}>{t.listingStatus[s]}</button>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">{t.property.statusHint}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
