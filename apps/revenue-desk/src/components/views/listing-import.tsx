"use client";
/* "Paste a listing": the agent copies a listing's text and link from list.am; the desk reads it into a property card. */
import Link from "next/link";
import { useState } from "react";
import { parseListing, type ListingDraft } from "@/lib/listing-import";
import { DICTS, useI18n } from "@/lib/i18n";
import { useDesk } from "@/lib/store";
import { CITIES, CURRENCIES, DEAL_TYPES, DISTRICTS, PROPERTY_TYPES, type City, type Currency, type DealType, type District, type Lang, type PropertyType } from "@/lib/types";
import { useDialogs } from "../dialogs";
import { Icon } from "../icons";
import { Button, ButtonLink, Card, CardHeader, Field, Input, Select, Textarea, cn } from "../ui";

const LANGS: Lang[] = ["hy", "ru", "en"];
const placeIn = (lang: Lang, city: City, district?: District) => {
  const t = DICTS[lang];
  return city === "yerevan" ? (district ? `${t.district[district]}, ${t.city.yerevan}` : t.city.yerevan) : t.city[city];
};

export function ListingImport() {
  const desk = useDesk();
  const { db } = desk;
  const { t } = useI18n();
  const dlg = useDialogs();
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState("");
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<ListingDraft | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const T = t.imp;

  const existing = draft?.externalRef ? db.properties.find((p) => p.externalRef === draft.externalRef) : undefined;
  const set = <K extends keyof ListingDraft>(k: K, v: ListingDraft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const numOrUndef = (v: string) => (v.trim() === "" ? undefined : Math.max(0, Number(v.replace(/[^\d.]/g, ""))));
  const read = () => { setDraft(parseListing(text, link)); setCreatedId(null); };
  const clear = () => { setLink(""); setText(""); setDraft(null); setCreatedId(null); };
  const mark = (k: keyof ListingDraft) => (draft?.found.includes(k) ? <span title={T.readBadge} className="ml-1.5 shrink-0 text-ok"><Icon name="check" size={15} /><span className="sr-only">{T.readBadge}</span></span> : null);

  const ready = !!draft && !!draft.price && !!draft.area;
  const add = () => {
    if (!draft || !ready) return;
    const title = draft.title.trim() || Object.fromEntries(LANGS.map((l) => {
      const d = DICTS[l];
      return [l, [d.propertyType[draft.type], draft.rooms && draft.type !== "land" ? d.units.rooms(draft.rooms) : null, `${draft.area} ${d.units.sqm}`, placeIn(l, draft.city, draft.district)].filter(Boolean).join(", ")];
    })) as Record<Lang, string>;
    const ref = draft.url ?? "";
    const id = desk.createProperty({
      title,
      type: draft.type,
      deal: draft.deal,
      price: draft.price!,
      currency: draft.currency,
      city: draft.city,
      district: draft.city === "yerevan" ? draft.district : undefined,
      address: Object.fromEntries(LANGS.map((l) => [l, placeIn(l, draft.city, draft.district)])) as Record<Lang, string>,
      area: draft.area!,
      rooms: draft.rooms,
      floor: draft.floor,
      floors: draft.floors,
      description: draft.description,
      status: "available",
      agentId: db.meId,
      owner: { name: draft.ownerName.trim(), phone: draft.phone.trim() },
      source: draft.externalRef ? "listam" : "other",
      externalRef: draft.externalRef,
      notes: { hy: `Ավելացվել է տեղադրված հայտարարությունից${ref ? `՝ ${ref}` : ""}։`, ru: `Добавлено из вставленного объявления${ref ? `: ${ref}` : ""}.`, en: `Added from a pasted listing${ref ? `: ${ref}` : ""}.` },
      images: [],
      palette: Math.floor(Math.random() * 6),
    });
    setCreatedId(id);
    desk.toast(T.added);
  };

  if (!open) {
    return (
      <Card className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-medium"><Icon name="upload" size={16} />{T.title}</p>
            <p className="mt-0.5 text-sm text-muted">{T.sub}</p>
          </div>
          <Button icon="plus" onClick={() => setOpen(true)}>{T.open}</Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mb-5">
      <CardHeader title={T.title} sub={T.sub} icon="upload" right={<Button size="sm" variant="ghost" icon="x" onClick={() => { clear(); setOpen(false); }}>{t.common.close}</Button>} />
      <div className="grid gap-3">
        <Field label={T.linkLabel} htmlFor="imp-link">
          <Input id="imp-link" type="url" inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.list.am/item/…" />
        </Field>
        <Field label={T.textLabel} hint={T.textHint} htmlFor="imp-text">
          <Textarea id="imp-text" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={T.textPh} />
        </Field>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" icon="sparkles" onClick={read} disabled={!text.trim() && !link.trim()}>{T.read}</Button>
          {(text || link || draft) && <Button variant="ghost" onClick={clear}>{T.clear}</Button>}
          <a href="https://www.list.am/" target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 text-sm text-muted hover:text-ink">{t.finder.openListam}<Icon name="external" size={14} /></a>
        </div>
      </div>

      {draft && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="font-medium">{T.check}</p>
          <p className="mb-3 text-sm text-muted">{T.checkHint(draft.found.length)}</p>
          {existing && (
            <p className="mb-3 flex flex-wrap items-center gap-2 rounded-md bg-warn-soft px-3 py-2 text-sm text-warn">
              <Icon name="info" size={15} />{T.exists}
              <Link href={`/properties/${existing.id}`} className="font-medium underline">{existing.id}</Link>
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label={T.deal} htmlFor="imp-deal"><div className="flex items-center"><Select id="imp-deal" value={draft.deal} onChange={(e) => set("deal", e.target.value as DealType)}>{DEAL_TYPES.map((d) => <option key={d} value={d}>{t.dealTypeFor[d]}</option>)}</Select>{mark("deal")}</div></Field>
            <Field label={T.type} htmlFor="imp-type"><div className="flex items-center"><Select id="imp-type" value={draft.type} onChange={(e) => set("type", e.target.value as PropertyType)}>{PROPERTY_TYPES.map((x) => <option key={x} value={x}>{t.propertyType[x]}</option>)}</Select>{mark("type")}</div></Field>
            <Field label={T.place} htmlFor="imp-place" className="sm:col-span-2">
              <div className="flex items-center">
                <Select id="imp-place" value={draft.city === "yerevan" ? draft.district ?? "yerevan" : draft.city}
                  onChange={(e) => { const v = e.target.value; if ((DISTRICTS as readonly string[]).includes(v)) setDraft((d) => d && { ...d, city: "yerevan", district: v as District }); else setDraft((d) => d && { ...d, city: v as City, district: undefined }); }}>
                  <optgroup label={t.city.yerevan}>{DISTRICTS.map((d) => <option key={d} value={d}>{t.district[d]}</option>)}<option value="yerevan">{t.city.yerevan} · {T.noDistrict}</option></optgroup>
                  <optgroup label={T.otherTowns}>{CITIES.filter((c) => c !== "yerevan").map((c) => <option key={c} value={c}>{t.city[c]}</option>)}</optgroup>
                </Select>{mark(draft.district ? "district" : "city")}
              </div>
            </Field>
            <Field label={T.price} htmlFor="imp-price" error={!draft.price ? (draft.otherCurrency ? T.otherCurrency(draft.otherCurrency) : T.required) : undefined}>
              <div className="flex items-center gap-1.5">
                <Input id="imp-price" inputMode="numeric" value={draft.price ?? ""} onChange={(e) => set("price", numOrUndef(e.target.value))} className="tnum" />
                <Select aria-label={T.currency} value={draft.currency} onChange={(e) => set("currency", e.target.value as Currency)} className="!w-24">{CURRENCIES.map((c) => <option key={c} value={c}>{c === "USD" ? "$" : "֏"}</option>)}</Select>
                {mark("price")}
              </div>
            </Field>
            <Field label={T.area} htmlFor="imp-area" error={!draft.area ? T.required : undefined}><div className="flex items-center"><Input id="imp-area" inputMode="numeric" value={draft.area ?? ""} onChange={(e) => set("area", numOrUndef(e.target.value))} className="tnum" />{mark("area")}</div></Field>
            <Field label={T.rooms} htmlFor="imp-rooms"><div className="flex items-center"><Input id="imp-rooms" inputMode="numeric" value={draft.rooms ?? ""} onChange={(e) => set("rooms", numOrUndef(e.target.value))} className="tnum" />{mark("rooms")}</div></Field>
            <Field label={T.floor} htmlFor="imp-floor">
              <div className="flex items-center gap-1.5">
                <Input id="imp-floor" inputMode="numeric" value={draft.floor ?? ""} onChange={(e) => set("floor", numOrUndef(e.target.value))} className="tnum" aria-label={T.floor} />
                <span className="text-muted">/</span>
                <Input inputMode="numeric" value={draft.floors ?? ""} onChange={(e) => set("floors", numOrUndef(e.target.value))} className="tnum" aria-label={T.floors} />
                {mark("floor")}
              </div>
            </Field>
            <Field label={T.titleLabel} hint={draft.title ? undefined : T.titleAuto} htmlFor="imp-title" className="sm:col-span-2 lg:col-span-4"><Input id="imp-title" value={draft.title} onChange={(e) => set("title", e.target.value)} /></Field>
            <Field label={T.owner} htmlFor="imp-owner" className="sm:col-span-1 lg:col-span-2"><Input id="imp-owner" value={draft.ownerName} onChange={(e) => set("ownerName", e.target.value)} /></Field>
            <Field label={T.phone} hint={draft.phone ? undefined : T.phoneHint} htmlFor="imp-phone" className="sm:col-span-1 lg:col-span-2"><div className="flex items-center"><Input id="imp-phone" type="tel" value={draft.phone} onChange={(e) => set("phone", e.target.value)} className="tnum" />{mark("phone")}</div></Field>
          </div>
          {draft.url && <p className="mt-2 text-xs text-muted">{T.source}: <a href={draft.url} target="_blank" rel="noopener noreferrer" className="underline">{draft.url}</a></p>}

          {!createdId ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button variant="accent" icon="plus" onClick={add} disabled={!ready || !!existing}>{T.add}</Button>
              <span className={cn("text-xs", ready ? "text-muted" : "text-warn")}>{ready ? T.addHint : T.needPriceArea}</span>
            </div>
          ) : (
            <div className="mt-4 rounded-lg bg-ok-soft px-3 py-3">
              <p className="flex items-center gap-1.5 font-medium text-ok"><Icon name="check" size={16} />{T.added} · {createdId}</p>
              <p className="mt-1 text-sm text-ink-2">{T.photosHint}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" variant="primary" icon="upload" onClick={() => dlg.open({ kind: "property", id: createdId })}>{T.addPhotos}</Button>
                <ButtonLink size="sm" href={`/properties/${createdId}/reel`} icon="film">{t.finder.makeReel}</ButtonLink>
                <ButtonLink size="sm" href={`/properties/${createdId}`} icon="eye">{t.finder.open}</ButtonLink>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
