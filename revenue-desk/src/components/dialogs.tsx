"use client";
/*
 * Every create/edit form of the app, opened from anywhere through useDialogs().open({...}).
 * Forms validate before saving, show a toast on success and keep related records in sync through the store actions.
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { byId, expectedCommission, isActive, viewingConflicts, wantsProperties } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import { at, fromLocalInput, nextSlot, startOfDay, toDateInput, toLocalInput } from "@/lib/time";
import {
  CITIES, CLIENT_TYPES, CURRENCIES, DISTRICTS, LISTING_SOURCES, LISTING_STATUSES, LOCATIONS, LOST_REASONS, OPEN_STAGES, PROPERTY_TYPES, SOURCES, VIEWING_RESULTS, VIEWING_STATUSES,
  type ArtKind, type City, type ClientType, type Currency, type DealType, type District, type Lead, type ListingSource, type ListingStatus, type LocationId, type LostReason, type PropertyImage, type PropertyType, type SourceId, type Stage, type Text, type ViewingResult, type ViewingStatus,
} from "@/lib/types";
import { PropertyArt } from "./art";
import { useLabels } from "./domain";
import { Icon } from "./icons";
import { Button, Chips, Field, Input, Modal, Segmented, Select, Textarea, Toggle, cn } from "./ui";

export type DialogReq =
  | { kind: "lead"; id?: string }
  | { kind: "property"; id?: string; ownerLeadId?: string }
  | { kind: "viewing"; id?: string; leadId?: string; propertyId?: string; mode?: "edit" | "reschedule"; start?: number }
  | { kind: "completeViewing"; id: string }
  | { kind: "task"; id?: string; leadId?: string; propertyId?: string; viewingId?: string }
  | { kind: "deal"; leadId: string }
  | { kind: "stage"; leadId: string; stage: "won" | "lost" | "reserved"; propertyId?: string };

type Ctx = { open: (r: DialogReq) => void; changeStage: (lead: Lead, stage: Stage) => void };
const DialogCtx = createContext<Ctx | null>(null);
export const useDialogs = () => {
  const c = useContext(DialogCtx);
  if (!c) throw new Error("useDialogs outside DialogProvider");
  return c;
};

export function DialogProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<DialogReq | null>(null);
  const [n, setN] = useState(0);
  const desk = useDesk();
  const { t } = useI18n();
  const open = useCallback((r: DialogReq) => { setReq(r); setN((x) => x + 1); }, []);
  const changeStage = useCallback((lead: Lead, stage: Stage) => {
    if (stage === lead.stage) return;
    if (stage === "won" || stage === "lost" || stage === "reserved") { open({ kind: "stage", leadId: lead.id, stage }); return; }
    desk.setStage(lead.id, stage);
    desk.toast(t.lead.stageChanged(t.stage[stage]));
  }, [desk, open, t]);
  const value = useMemo(() => ({ open, changeStage }), [open, changeStage]);
  const close = () => setReq(null);
  return (
    <DialogCtx.Provider value={value}>
      {children}
      {req?.kind === "lead" && <LeadForm key={n} id={req.id} onClose={close} />}
      {req?.kind === "property" && <PropertyForm key={n} id={req.id} ownerLeadId={req.ownerLeadId} onClose={close} />}
      {req?.kind === "viewing" && <ViewingForm key={n} req={req} onClose={close} />}
      {req?.kind === "completeViewing" && <CompleteViewingForm key={n} id={req.id} onClose={close} />}
      {req?.kind === "task" && <TaskForm key={n} req={req} onClose={close} />}
      {req?.kind === "deal" && <DealForm key={n} leadId={req.leadId} onClose={close} />}
      {req?.kind === "stage" && <StageForm key={n} req={req} onClose={close} />}
    </DialogCtx.Provider>
  );
}

/* ---------- helpers ---------- */
const PHONE = /^\+?[\d\s()-]{7,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const num = (s: string) => (s.trim() === "" ? undefined : Number(s.replace(/\s/g, "").replace(",", ".")));
const str = (n?: number) => (n === undefined ? "" : String(n));
/** Keep the trilingual demo text when the user did not change the shown value. */
function keepText(orig: Text | undefined, shown: string, value: string): Text | undefined {
  const v = value.trim();
  if (!v) return undefined;
  return orig !== undefined && v === shown.trim() ? orig : v;
}
type Errors = Record<string, string | undefined>;
function useErrors() {
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  return { errors, tried, check: (e: Errors) => { setErrors(e); setTried(true); return !Object.values(e).some(Boolean); } };
}
function FormError({ show }: { show: boolean }) {
  const { t } = useI18n();
  if (!show) return null;
  return <p role="alert" className="mr-auto flex items-center gap-1.5 self-center text-sm text-bad"><Icon name="alert" size={14} />{t.validation.fix}</p>;
}
function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <fieldset className={cn("min-w-0 space-y-3.5 border-t border-line pt-4 first:border-0 first:pt-0", className)}>
      <legend className="sr-only">{title}</legend>
      <div aria-hidden className="text-xs font-semibold uppercase tracking-wide text-faint">{title}</div>
      {children}
    </fieldset>
  );
}
const Grid = ({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 }) => <div className={cn("grid gap-3.5", cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>{children}</div>;

/* ---------- lead ---------- */
function LeadForm({ id, onClose }: { id?: string; onClose: () => void }) {
  const desk = useDesk();
  const { t, tx } = useI18n();
  const L = useLabels();
  const orig = byId(desk.raw.leads, id);
  const [v, setV] = useState(() => ({
    name: orig ? tx(orig.name) : "", phone: orig?.phone ?? "", email: orig?.email ?? "",
    clientType: (orig?.clientType ?? "buyer") as ClientType, source: (orig?.source ?? "phone") as SourceId, agentId: orig?.agentId ?? desk.raw.meId,
    stage: "new" as Stage, contactedNow: false,
    types: orig?.req.types ?? ["apartment"], locations: orig?.req.locations ?? [] as LocationId[], currency: (orig?.req.currency ?? "USD") as Currency,
    budgetMin: str(orig?.req.budgetMin), budgetMax: str(orig?.req.budgetMax), roomsMin: str(orig?.req.roomsMin), roomsMax: str(orig?.req.roomsMax), areaMin: str(orig?.req.areaMin), areaMax: str(orig?.req.areaMax),
    notes: orig ? tx(orig.req.notes) : "",
  }));
  const set = <K extends keyof typeof v>(k: K, x: (typeof v)[K]) => setV((s) => ({ ...s, [k]: x }));
  const { errors, tried, check } = useErrors();
  const wants = v.clientType === "buyer" || v.clientType === "renter";
  const rangeErr = (a: string, b: string) => (num(a) !== undefined && num(b) !== undefined && num(a)! > num(b)! ? t.validation.range : undefined);
  const nanErr = (...xs: string[]) => (xs.some((x) => x.trim() && !(Number.isFinite(num(x)) && num(x)! >= 0)) ? t.validation.positive : undefined);

  const save = () => {
    const ok = check({
      name: v.name.trim() ? undefined : t.validation.required,
      phone: !v.phone.trim() ? t.validation.required : PHONE.test(v.phone.trim()) ? undefined : t.validation.phone,
      email: v.email.trim() && !EMAIL.test(v.email.trim()) ? t.validation.email : undefined,
      budget: nanErr(v.budgetMin, v.budgetMax) ?? rangeErr(v.budgetMin, v.budgetMax),
      rooms: nanErr(v.roomsMin, v.roomsMax) ?? rangeErr(v.roomsMin, v.roomsMax),
      area: nanErr(v.areaMin, v.areaMax) ?? rangeErr(v.areaMin, v.areaMax),
    });
    if (!ok) return;
    const req = {
      deal: (v.clientType === "renter" || v.clientType === "landlord" ? "rent" : "sale") as DealType,
      types: v.types, locations: v.locations, currency: v.currency,
      budgetMin: num(v.budgetMin), budgetMax: num(v.budgetMax), roomsMin: num(v.roomsMin), roomsMax: num(v.roomsMax), areaMin: num(v.areaMin), areaMax: num(v.areaMax),
      notes: keepText(orig?.req.notes, tx(orig?.req.notes), v.notes),
    };
    const base = { name: keepText(orig?.name, tx(orig?.name), v.name)!, phone: v.phone.trim(), email: v.email.trim() || undefined, clientType: v.clientType, source: v.source, agentId: v.agentId || undefined, req };
    if (orig) {
      desk.updateLead(orig.id, base);
      if ((orig.agentId ?? "") !== (v.agentId ?? "")) desk.assign(orig.id, v.agentId || undefined);
      desk.toast(t.leads.updated);
    } else {
      desk.createLead({ ...base, stage: v.stage, contactedNow: v.contactedNow });
      desk.toast(t.leads.created);
    }
    onClose();
  };

  const agents = desk.raw.agents.filter((a) => a.active || a.id === orig?.agentId);
  return (
    <Modal open onClose={onClose} size="lg" title={orig ? t.leadForm.titleEdit : t.leadForm.titleNew}
      footer={<><FormError show={tried && Object.values(errors).some(Boolean)} /><Button onClick={onClose}>{t.common.cancel}</Button><Button variant="primary" onClick={save}>{orig ? t.common.saveChanges : t.common.save}</Button></>}>
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        <Section title={t.leadForm.basics}>
          <Grid>
            <Field label={t.leadForm.name} required error={errors.name} htmlFor="lf-name"><Input id="lf-name" data-autofocus value={v.name} onChange={(e) => set("name", e.target.value)} placeholder={t.leadForm.namePh} aria-invalid={!!errors.name} /></Field>
            <Field label={t.lead.phone} required error={errors.phone} htmlFor="lf-phone"><Input id="lf-phone" type="tel" inputMode="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} placeholder={t.leadForm.phonePh} aria-invalid={!!errors.phone} /></Field>
            <Field label={t.lead.email} error={errors.email} htmlFor="lf-email"><Input id="lf-email" type="email" value={v.email} onChange={(e) => set("email", e.target.value)} placeholder={t.leadForm.emailPh} aria-invalid={!!errors.email} /></Field>
            <Field label={t.lead.clientType} htmlFor="lf-type"><Select id="lf-type" value={v.clientType} onChange={(e) => set("clientType", e.target.value as ClientType)}>{CLIENT_TYPES.map((c) => <option key={c} value={c}>{t.clientType[c]}</option>)}</Select></Field>
            <Field label={t.lead.source} htmlFor="lf-src"><Select id="lf-src" value={v.source} onChange={(e) => set("source", e.target.value as SourceId)}>{SOURCES.map((s) => <option key={s} value={s}>{t.source[s]}</option>)}</Select></Field>
            <Field label={t.lead.agent} htmlFor="lf-agent"><Select id="lf-agent" value={v.agentId} onChange={(e) => set("agentId", e.target.value)}><option value="">{t.common.unassigned}</option>{agents.map((a) => <option key={a.id} value={a.id}>{tx(a.name)}</option>)}</Select></Field>
            {!orig && (
              <Field label={t.lead.stage} htmlFor="lf-stage"><Select id="lf-stage" value={v.stage} onChange={(e) => set("stage", e.target.value as Stage)}>{OPEN_STAGES.slice(0, 3).map((s) => <option key={s} value={s}>{t.stage[s]}</option>)}</Select></Field>
            )}
            {!orig && (
              <div className="flex items-end pb-1.5"><span title={t.leadForm.contactedNowHelp}><Toggle on={v.contactedNow} onChange={(x) => set("contactedNow", x)} label={t.leadForm.contactedNow} showLabel /></span></div>
            )}
          </Grid>
        </Section>
        <Section title={wants ? t.leadForm.requirements : t.lead.requirements}>
          {!wants && <p className="rounded-lg bg-subtle px-3 py-2 text-sm text-muted">{t.leadForm.sellerHint}</p>}
          <Grid>
            <Field label={t.leadForm.types}><Chips label={t.leadForm.types} value={v.types} onChange={(x) => set("types", x)} options={PROPERTY_TYPES.map((p) => ({ id: p, label: t.propertyType[p] }))} /></Field>
            <Field label={t.lead.dealType}><p className="flex h-9 items-center text-sm text-ink-2">{t.dealType[v.clientType === "renter" || v.clientType === "landlord" ? "rent" : "sale"]}</p></Field>
          </Grid>
          {wants && (
            <>
              <Field label={t.leadForm.locations}><Chips label={t.leadForm.locations} value={v.locations} onChange={(x) => set("locations", x)} options={LOCATIONS.map((l) => ({ id: l, label: L.loc(l) }))} /></Field>
              <Grid cols={3}>
                <Field label={t.leadForm.budgetFrom} error={errors.budget} htmlFor="lf-bmin"><Input id="lf-bmin" inputMode="numeric" value={v.budgetMin} onChange={(e) => set("budgetMin", e.target.value)} aria-invalid={!!errors.budget} /></Field>
                <Field label={t.leadForm.budgetTo} htmlFor="lf-bmax"><Input id="lf-bmax" inputMode="numeric" value={v.budgetMax} onChange={(e) => set("budgetMax", e.target.value)} aria-invalid={!!errors.budget} /></Field>
                <Field label={t.leadForm.currency} htmlFor="lf-cur"><Select id="lf-cur" value={v.currency} onChange={(e) => set("currency", e.target.value as Currency)}>{CURRENCIES.map((c) => <option key={c} value={c}>{c === "AMD" ? "֏ AMD" : "$ USD"}</option>)}</Select></Field>
                <Field label={t.leadForm.roomsFrom} error={errors.rooms} htmlFor="lf-rmin"><Input id="lf-rmin" inputMode="numeric" value={v.roomsMin} onChange={(e) => set("roomsMin", e.target.value)} aria-invalid={!!errors.rooms} /></Field>
                <Field label={t.leadForm.roomsTo} htmlFor="lf-rmax"><Input id="lf-rmax" inputMode="numeric" value={v.roomsMax} onChange={(e) => set("roomsMax", e.target.value)} /></Field>
                <span className="hidden sm:block" />
                <Field label={t.leadForm.areaFrom} error={errors.area} htmlFor="lf-amin"><Input id="lf-amin" inputMode="numeric" value={v.areaMin} onChange={(e) => set("areaMin", e.target.value)} aria-invalid={!!errors.area} /></Field>
                <Field label={t.leadForm.areaTo} htmlFor="lf-amax"><Input id="lf-amax" inputMode="numeric" value={v.areaMax} onChange={(e) => set("areaMax", e.target.value)} /></Field>
              </Grid>
            </>
          )}
          <Field label={t.lead.reqNotes} htmlFor="lf-notes"><Textarea id="lf-notes" value={v.notes} onChange={(e) => set("notes", e.target.value)} rows={2} /></Field>
        </Section>
      </form>
    </Modal>
  );
}

/* ---------- property ---------- */
const ART_KINDS: ArtKind[] = ["facade", "living", "kitchen", "bedroom", "plan", "view"];
const MAX_STORE = 4_600_000; // keep below the usual 5 MB localStorage quota

function downscale(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) { reject(new Error("type")); return; }
    const r = new FileReader();
    r.onerror = () => reject(new Error("read"));
    r.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode"));
      img.onload = () => {
        const k = Math.min(1, 1000 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.72));
      };
      img.src = String(r.result);
    };
    r.readAsDataURL(file);
  });
}

function PropertyForm({ id, ownerLeadId, onClose }: { id?: string; ownerLeadId?: string; onClose: () => void }) {
  const desk = useDesk();
  const { t, tx, f } = useI18n();
  const orig = byId(desk.raw.properties, id);
  const owner = byId(desk.raw.leads, orig?.owner.leadId ?? ownerLeadId);
  const fileRef = useRef<HTMLInputElement>(null);
  const [v, setV] = useState(() => ({
    title: tx(orig?.title), type: (orig?.type ?? "apartment") as PropertyType, deal: (orig?.deal ?? (owner?.clientType === "landlord" ? "rent" : "sale")) as DealType,
    price: str(orig?.price), currency: (orig?.currency ?? "USD") as Currency, city: (orig?.city ?? "yerevan") as City, district: (orig?.district ?? "kentron") as District,
    address: tx(orig?.address), area: str(orig?.area), rooms: str(orig?.rooms), floor: str(orig?.floor), floors: str(orig?.floors), description: tx(orig?.description),
    status: (orig?.status ?? "available") as ListingStatus, agentId: orig?.agentId ?? owner?.agentId ?? desk.raw.meId,
    ownerName: orig ? tx(orig.owner.name) : owner ? tx(owner.name) : "", ownerPhone: orig?.owner.phone ?? owner?.phone ?? "",
    source: (orig?.source ?? "owner") as ListingSource, notes: tx(orig?.notes), images: orig?.images ?? ([] as PropertyImage[]),
  }));
  const set = <K extends keyof typeof v>(k: K, x: (typeof v)[K]) => setV((s) => ({ ...s, [k]: x }));
  const { errors, tried, check } = useErrors();
  const [photoErr, setPhotoErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const palette = orig?.palette ?? desk.raw.properties.length % 6;

  const usedBytes = () => { try { return JSON.stringify(desk.raw).length; } catch { return 0; } };
  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setPhotoErr(undefined);
    setBusy(true);
    const added: PropertyImage[] = [];
    let extra = v.images.reduce((a, i) => a + (i.src?.length ?? 0), 0) - (orig?.images.reduce((a, i) => a + (i.src?.length ?? 0), 0) ?? 0);
    for (const file of Array.from(files).slice(0, 8)) {
      try {
        const src = await downscale(file);
        if (usedBytes() + extra + src.length > MAX_STORE) { setPhotoErr(t.propertyForm.photoTooBig); break; }
        extra += src.length;
        added.push({ id: `img-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, src });
      } catch { setPhotoErr(t.propertyForm.photoFailed); }
    }
    setBusy(false);
    if (added.length) set("images", [...v.images, ...added]);
    if (fileRef.current) fileRef.current.value = "";
  };
  const addArt = () => {
    const used = new Set(v.images.map((i) => i.art));
    const art = ART_KINDS.find((k) => !used.has(k)) ?? "facade";
    set("images", [...v.images, { id: `img-${Date.now().toString(36)}`, art }]);
  };
  const intErr = (s: string, req = false) => (!s.trim() ? (req ? t.validation.required : undefined) : Number.isFinite(num(s)) && num(s)! > 0 ? undefined : t.validation.positive);

  const save = () => {
    const ok = check({
      title: v.title.trim() ? undefined : t.validation.required,
      address: v.address.trim() ? undefined : t.validation.required,
      price: intErr(v.price, true), area: intErr(v.area, true), rooms: intErr(v.rooms), floor: intErr(v.floor),
      floors: intErr(v.floors) ?? (num(v.floor) && num(v.floors) && num(v.floor)! > num(v.floors)! ? t.validation.range : undefined),
      ownerPhone: v.ownerPhone.trim() && !PHONE.test(v.ownerPhone.trim()) ? t.validation.phone : undefined,
    });
    if (!ok) return;
    const data = {
      title: keepText(orig?.title, tx(orig?.title), v.title)!, type: v.type, deal: v.deal, price: num(v.price)!, currency: v.currency, city: v.city, district: v.city === "yerevan" ? v.district : undefined,
      address: keepText(orig?.address, tx(orig?.address), v.address)!, area: num(v.area)!, rooms: num(v.rooms), floor: num(v.floor), floors: num(v.floors),
      description: keepText(orig?.description, tx(orig?.description), v.description) ?? "", status: v.status, agentId: v.agentId,
      owner: { name: keepText(orig?.owner.name, tx(orig?.owner.name), v.ownerName) ?? "", phone: v.ownerPhone.trim(), leadId: orig?.owner.leadId ?? ownerLeadId },
      source: v.source, notes: keepText(orig?.notes, tx(orig?.notes), v.notes), images: v.images, palette,
    };
    if (orig) { desk.updateProperty(orig.id, data); desk.toast(t.properties.updated); }
    else { desk.createProperty(data); desk.toast(t.properties.created); }
    onClose();
  };
  const move = (i: number) => set("images", [v.images[i], ...v.images.filter((_, k) => k !== i)]);

  return (
    <Modal open onClose={onClose} size="lg" title={orig ? t.propertyForm.titleEdit : t.propertyForm.titleNew}
      footer={<><FormError show={tried && Object.values(errors).some(Boolean)} /><Button onClick={onClose}>{t.common.cancel}</Button><Button variant="primary" onClick={save} disabled={busy}>{orig ? t.common.saveChanges : t.common.save}</Button></>}>
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        <Section title={t.propertyForm.general}>
          <Field label={t.propertyForm.title} required error={errors.title} htmlFor="pf-title"><Input id="pf-title" data-autofocus value={v.title} onChange={(e) => set("title", e.target.value)} placeholder={t.propertyForm.titlePh} aria-invalid={!!errors.title} /></Field>
          <Grid cols={3}>
            <Field label={t.property.type} htmlFor="pf-type"><Select id="pf-type" value={v.type} onChange={(e) => set("type", e.target.value as PropertyType)}>{PROPERTY_TYPES.map((p) => <option key={p} value={p}>{t.propertyType[p]}</option>)}</Select></Field>
            <Field label={t.property.deal}><Segmented label={t.property.deal} value={v.deal} onChange={(x) => set("deal", x)} items={(["sale", "rent"] as const).map((d) => ({ id: d, label: t.dealType[d] }))} /></Field>
            <Field label={t.common.status} htmlFor="pf-status"><Select id="pf-status" value={v.status} onChange={(e) => set("status", e.target.value as ListingStatus)}>{LISTING_STATUSES.map((s) => <option key={s} value={s}>{t.listingStatus[s]}</option>)}</Select></Field>
            <Field label={v.deal === "rent" ? t.lead.dealValueRent : t.property.price} required error={errors.price} htmlFor="pf-price"><Input id="pf-price" inputMode="numeric" value={v.price} onChange={(e) => set("price", e.target.value)} aria-invalid={!!errors.price} /></Field>
            <Field label={t.leadForm.currency} htmlFor="pf-cur"><Select id="pf-cur" value={v.currency} onChange={(e) => set("currency", e.target.value as Currency)}>{CURRENCIES.map((c) => <option key={c} value={c}>{c === "AMD" ? "֏ AMD" : "$ USD"}</option>)}</Select></Field>
            <Field label={`${t.property.area}, ${t.units.sqm}`} required error={errors.area} htmlFor="pf-area"><Input id="pf-area" inputMode="numeric" value={v.area} onChange={(e) => set("area", e.target.value)} aria-invalid={!!errors.area} /></Field>
            <Field label={t.property.rooms} error={errors.rooms} htmlFor="pf-rooms"><Input id="pf-rooms" inputMode="numeric" value={v.rooms} onChange={(e) => set("rooms", e.target.value)} aria-invalid={!!errors.rooms} /></Field>
            <Field label={t.property.floor} error={errors.floor} htmlFor="pf-floor"><Input id="pf-floor" inputMode="numeric" value={v.floor} onChange={(e) => set("floor", e.target.value)} aria-invalid={!!errors.floor} /></Field>
            <Field label={t.propertyForm.floors} error={errors.floors} htmlFor="pf-floors"><Input id="pf-floors" inputMode="numeric" value={v.floors} onChange={(e) => set("floors", e.target.value)} aria-invalid={!!errors.floors} /></Field>
          </Grid>
          <Grid cols={3}>
            <Field label={t.propertyForm.city} htmlFor="pf-city"><Select id="pf-city" value={v.city} onChange={(e) => set("city", e.target.value as City)}>{CITIES.map((c) => <option key={c} value={c}>{t.city[c]}</option>)}</Select></Field>
            {v.city === "yerevan" ? (
              <Field label={t.propertyForm.district} htmlFor="pf-district"><Select id="pf-district" value={v.district} onChange={(e) => set("district", e.target.value as District)}>{DISTRICTS.map((d) => <option key={d} value={d}>{t.district[d]}</option>)}</Select></Field>
            ) : <span className="hidden sm:block" />}
            <Field label={t.propertyForm.address} required error={errors.address} htmlFor="pf-addr"><Input id="pf-addr" value={v.address} onChange={(e) => set("address", e.target.value)} placeholder={t.propertyForm.addressPh} aria-invalid={!!errors.address} /></Field>
          </Grid>
          <Field label={t.common.description} htmlFor="pf-desc"><Textarea id="pf-desc" rows={3} value={v.description} onChange={(e) => set("description", e.target.value)} /></Field>
        </Section>

        <Section title={t.propertyForm.photos}>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {v.images.map((img, i) => (
              <div key={img.id} className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-subtle ring-1 ring-line">
                {img.src ? <img src={img.thumb ?? img.src} alt="" className="h-full w-full object-cover" /> : <PropertyArt kind={img.art ?? "facade"} type={v.type} palette={palette} className="h-full w-full" />}
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-ink/80 px-1.5 text-2xs font-medium leading-5 text-white">{t.propertyForm.cover}</span>}
                <div className="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1">
                  {i > 0 && <button type="button" onClick={() => move(i)} className="rounded bg-surface/95 px-1.5 text-2xs font-medium leading-5 text-ink shadow-xs hover:bg-surface">{t.propertyForm.makeCover}</button>}
                  <button type="button" aria-label={t.propertyForm.removePhoto} title={t.propertyForm.removePhoto} onClick={() => set("images", v.images.filter((x) => x.id !== img.id))} className="grid size-5 place-items-center rounded bg-surface/95 text-bad shadow-xs hover:bg-surface"><Icon name="trash" size={12} /></button>
                </div>
              </div>
            ))}
            {!v.images.length && <p className="col-span-full rounded-lg border border-dashed border-line-2 px-3 py-5 text-center text-sm text-muted">{t.propertyForm.noPhotos}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" id="pf-files" onChange={(e) => onFiles(e.target.files)} />
            <Button size="sm" icon="upload" onClick={() => fileRef.current?.click()} disabled={busy}>{busy ? t.app.loading : t.propertyForm.addPhotos}</Button>
            <Button size="sm" variant="ghost" icon="image" onClick={addArt}>{t.propertyForm.addIllustration}</Button>
            <span className="text-xs text-muted">{t.propertyForm.photosHelp}</span>
          </div>
          {photoErr && <p role="alert" className="text-sm text-bad">{photoErr}</p>}
        </Section>

        <Section title={t.propertyForm.management}>
          <Grid cols={3}>
            <Field label={t.property.agent} htmlFor="pf-agent"><Select id="pf-agent" value={v.agentId} onChange={(e) => set("agentId", e.target.value)}>{desk.raw.agents.filter((a) => a.active || a.id === v.agentId).map((a) => <option key={a.id} value={a.id}>{tx(a.name)}</option>)}</Select></Field>
            <Field label={t.propertyForm.ownerName} htmlFor="pf-oname"><Input id="pf-oname" value={v.ownerName} onChange={(e) => set("ownerName", e.target.value)} /></Field>
            <Field label={t.propertyForm.ownerPhone} error={errors.ownerPhone} htmlFor="pf-ophone"><Input id="pf-ophone" type="tel" value={v.ownerPhone} onChange={(e) => set("ownerPhone", e.target.value)} aria-invalid={!!errors.ownerPhone} /></Field>
            <Field label={t.property.source} htmlFor="pf-src"><Select id="pf-src" value={v.source} onChange={(e) => set("source", e.target.value as ListingSource)}>{LISTING_SOURCES.map((s) => <option key={s} value={s}>{t.listingSource[s]}</option>)}</Select></Field>
            {orig && <Field label={t.property.listed}><p className="flex h-9 items-center text-sm text-ink-2">{f.dayLong(orig.createdAt)}</p></Field>}
          </Grid>
          <Field label={t.property.notes} htmlFor="pf-notes"><Textarea id="pf-notes" rows={2} value={v.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
        </Section>
      </form>
    </Modal>
  );
}

/* ---------- viewing ---------- */
function ViewingForm({ req, onClose }: { req: Extract<DialogReq, { kind: "viewing" }>; onClose: () => void }) {
  const desk = useDesk();
  const { t, tx, f } = useI18n();
  const orig = byId(desk.raw.viewings, req.id);
  const mode = orig ? (req.mode ?? "edit") : "new";
  const lead0 = byId(desk.raw.leads, orig?.leadId ?? req.leadId);
  const prop0 = byId(desk.raw.properties, orig?.propertyId ?? req.propertyId);
  const [v, setV] = useState(() => ({
    leadId: lead0?.id ?? "", propertyId: prop0?.id ?? "",
    agentId: orig?.agentId ?? lead0?.agentId ?? prop0?.agentId ?? desk.raw.meId,
    start: toLocalInput(orig?.start ?? req.start ?? nextSlot(Date.now(), 2)), duration: orig?.duration ?? 45,
    status: (orig?.status ?? "scheduled") as ViewingStatus, notes: tx(orig?.notes),
  }));
  const set = <K extends keyof typeof v>(k: K, x: (typeof v)[K]) => setV((s) => ({ ...s, [k]: x }));
  const { errors, tried, check } = useErrors();
  const [ackConflict, setAck] = useState(false);
  const lead = byId(desk.raw.leads, v.leadId);
  const start = fromLocalInput(v.start);
  const conflicts = Number.isFinite(start) && v.agentId ? viewingConflicts({ id: orig?.id ?? "", agentId: v.agentId, start, duration: v.duration }, desk.raw.viewings) : [];
  const clients = desk.raw.leads.filter((l) => (isActive(l) && wantsProperties(l)) || l.id === v.leadId);
  const props = desk.raw.properties.filter((p) => ["available", "reserved"].includes(p.status) || p.id === v.propertyId);
  const shortlist = props.filter((p) => lead?.matches.includes(p.id));
  const others = props.filter((p) => !lead?.matches.includes(p.id));

  const save = () => {
    const ok = check({
      leadId: v.leadId ? undefined : t.validation.required,
      propertyId: v.propertyId ? undefined : t.validation.required,
      start: Number.isFinite(start) ? undefined : t.validation.date,
    });
    if (!ok) return;
    if (conflicts.length && !ackConflict) { setAck(true); return; }
    if (orig) {
      const moved = start !== orig.start;
      desk.updateViewing(orig.id, {
        leadId: v.leadId, propertyId: v.propertyId, agentId: v.agentId, start, duration: v.duration, notes: keepText(orig.notes, tx(orig.notes), v.notes),
        status: mode === "reschedule" ? (moved ? "rescheduled" : orig.status) : v.status,
      });
      desk.toast(t.viewings.updated);
    } else {
      desk.createViewing({ leadId: v.leadId, propertyId: v.propertyId, agentId: v.agentId, start, duration: v.duration, status: "scheduled", notes: v.notes.trim() || undefined });
      desk.toast(t.viewings.created);
    }
    onClose();
  };
  const c0 = conflicts[0];
  return (
    <Modal open onClose={onClose} title={mode === "reschedule" ? t.viewings.titleReschedule : orig ? t.viewings.titleEdit : t.viewings.titleNew}
      footer={<><FormError show={tried && Object.values(errors).some(Boolean)} /><Button onClick={onClose}>{t.common.cancel}</Button><Button variant={conflicts.length && ackConflict ? "accent" : "primary"} onClick={save}>{conflicts.length && ackConflict ? t.common.saveAnyway : orig ? t.common.saveChanges : t.viewings.new}</Button></>}>
      <form className="space-y-3.5" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        {mode !== "reschedule" && (
          <>
            <Field label={t.common.client} required error={errors.leadId} htmlFor="vf-lead">
              <Select id="vf-lead" data-autofocus={!v.leadId || undefined} value={v.leadId} aria-invalid={!!errors.leadId} onChange={(e) => { const l = byId(desk.raw.leads, e.target.value); setV((s) => ({ ...s, leadId: e.target.value, agentId: l?.agentId ?? s.agentId })); }}>
                <option value="">{t.common.choose}</option>
                {clients.map((l) => <option key={l.id} value={l.id}>{tx(l.name)} · {t.clientType[l.clientType]}</option>)}
              </Select>
            </Field>
            <Field label={t.common.property} required error={errors.propertyId} htmlFor="vf-prop">
              <Select id="vf-prop" value={v.propertyId} aria-invalid={!!errors.propertyId} onChange={(e) => set("propertyId", e.target.value)}>
                <option value="">{t.common.choose}</option>
                {shortlist.length > 0 && <optgroup label={t.lead.shortlist}>{shortlist.map((p) => <option key={p.id} value={p.id}>{tx(p.title)}</option>)}</optgroup>}
                <optgroup label={t.nav.properties}>{others.map((p) => <option key={p.id} value={p.id}>{tx(p.title)}</option>)}</optgroup>
              </Select>
            </Field>
          </>
        )}
        {mode === "reschedule" && orig && <p className="rounded-lg bg-subtle px-3 py-2 text-sm text-ink-2">{tx(lead?.name)} · {tx(byId(desk.raw.properties, orig.propertyId)?.title)}<br /><span className="text-muted">{f.when(orig.start, desk.now)}</span></p>}
        <Grid>
          <Field label={t.viewings.start} required error={errors.start} htmlFor="vf-start"><Input id="vf-start" type="datetime-local" value={v.start} onChange={(e) => { set("start", e.target.value); setAck(false); }} aria-invalid={!!errors.start} data-autofocus={mode === "reschedule" || (!!v.leadId && mode === "new") || undefined} /></Field>
          <Field label={t.viewings.duration} htmlFor="vf-dur"><Select id="vf-dur" value={v.duration} onChange={(e) => { set("duration", Number(e.target.value)); setAck(false); }}>{[30, 45, 60, 90].map((m) => <option key={m} value={m}>{t.units.minutes(m)}</option>)}</Select></Field>
          <Field label={t.common.agent} htmlFor="vf-agent"><Select id="vf-agent" value={v.agentId} onChange={(e) => { set("agentId", e.target.value); setAck(false); }}>{desk.raw.agents.filter((a) => a.active || a.id === v.agentId).map((a) => <option key={a.id} value={a.id}>{tx(a.name)}</option>)}</Select></Field>
          {mode === "edit" && (
            <Field label={t.common.status} htmlFor="vf-status"><Select id="vf-status" value={v.status} onChange={(e) => set("status", e.target.value as ViewingStatus)}>{VIEWING_STATUSES.map((s) => <option key={s} value={s}>{t.viewingStatus[s]}</option>)}</Select></Field>
          )}
        </Grid>
        {c0 && (
          <div role="alert" className="flex gap-2.5 rounded-lg border border-warn/30 bg-warn-soft px-3 py-2.5 text-sm text-warn">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            <span><span className="font-semibold">{t.viewings.conflictShort}.</span> {t.viewings.conflict(tx(byId(desk.raw.agents, v.agentId)?.name), `${f.time(c0.start)}–${f.time(c0.start + c0.duration * 60_000)}`)} {ackConflict && t.viewings.conflictAck}</span>
          </div>
        )}
        {mode !== "reschedule" && <Field label={t.common.notes} htmlFor="vf-notes"><Textarea id="vf-notes" rows={2} value={v.notes} onChange={(e) => set("notes", e.target.value)} placeholder={t.viewings.locationPh} /></Field>}
      </form>
    </Modal>
  );
}

function CompleteViewingForm({ id, onClose }: { id: string; onClose: () => void }) {
  const desk = useDesk();
  const { t, tx, f } = useI18n();
  const vw = byId(desk.raw.viewings, id);
  const [status, setStatus] = useState<"completed" | "no_show">("completed");
  const [result, setResult] = useState<ViewingResult>("interested");
  const [note, setNote] = useState("");
  const [next, setNext] = useState("");
  const [follow, setFollow] = useState(true);
  const [due, setDue] = useState(() => toLocalInput(at(Date.now(), 1, "11:00")));
  const { errors, tried, check } = useErrors();
  if (!vw) return null;
  const save = () => {
    const dueTs = fromLocalInput(due);
    const title = next.trim() || (status === "no_show" ? t.viewings.noShowFollow : t.viewings.defaultFollow);
    if (!check({ due: follow && !Number.isFinite(dueTs) ? t.validation.date : undefined })) return;
    desk.completeViewing(id, { status, result: status === "completed" ? result : undefined, resultNote: note.trim() || undefined, nextAction: next.trim() || undefined, followUp: follow ? { title, due: dueTs } : undefined });
    desk.toast(t.viewings.completed);
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={t.viewings.titleComplete} sub={`${tx(byId(desk.raw.leads, vw.leadId)?.name)} · ${tx(byId(desk.raw.properties, vw.propertyId)?.title)} · ${f.when(vw.start, desk.now)}`}
      footer={<><FormError show={tried && Object.values(errors).some(Boolean)} /><Button onClick={onClose}>{t.common.cancel}</Button><Button variant="primary" onClick={save}>{t.common.save}</Button></>}>
      <div className="space-y-3.5">
        <Segmented label={t.common.status} value={status} onChange={setStatus} items={[{ id: "completed", label: t.viewingStatus.completed }, { id: "no_show", label: t.viewingStatus.no_show }]} />
        {status === "completed" && (
          <Field label={t.viewings.result}>
            <div role="radiogroup" aria-label={t.viewings.result} className="grid grid-cols-2 gap-2">
              {VIEWING_RESULTS.map((r) => (
                <button key={r} type="button" role="radio" aria-checked={result === r} onClick={() => setResult(r)} className={cn("rounded-lg border px-3 py-2 text-left text-sm transition-colors", result === r ? "border-ink bg-ink text-white" : "border-line-2 hover:bg-subtle")}>{t.viewingResult[r]}</button>
              ))}
            </div>
            {result === "offer" && <p className="mt-1.5 text-xs text-muted">{t.viewings.offerHint}</p>}
          </Field>
        )}
        {status === "completed" && <Field label={t.viewings.resultNote} htmlFor="cv-note"><Textarea id="cv-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>}
        <Field label={t.viewings.nextAction} htmlFor="cv-next"><Input id="cv-next" value={next} onChange={(e) => setNext(e.target.value)} placeholder={t.viewings.nextActionPh} /></Field>
        <div className="rounded-lg border border-line p-3">
          <Toggle on={follow} onChange={setFollow} label={t.viewings.createFollowUp} showLabel />
          {follow && <Field className="mt-3" label={t.viewings.followUpDue} error={errors.due} htmlFor="cv-due"><Input id="cv-due" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} /></Field>}
        </div>
      </div>
    </Modal>
  );
}

/* ---------- follow-up ---------- */
function TaskForm({ req, onClose }: { req: Extract<DialogReq, { kind: "task" }>; onClose: () => void }) {
  const desk = useDesk();
  const { t, tx } = useI18n();
  const orig = byId(desk.raw.tasks, req.id);
  const lead0 = byId(desk.raw.leads, orig?.leadId ?? req.leadId);
  const [v, setV] = useState(() => ({
    title: tx(orig?.title), description: tx(orig?.description), due: toLocalInput(orig?.due ?? at(Date.now(), Date.now() > at(Date.now(), 0, "17:00") ? 1 : 0, Date.now() > at(Date.now(), 0, "17:00") ? "10:00" : "18:00")),
    agentId: orig?.agentId ?? lead0?.agentId ?? desk.raw.meId, leadId: lead0?.id ?? "", propertyId: orig?.propertyId ?? req.propertyId ?? "",
  }));
  const set = <K extends keyof typeof v>(k: K, x: (typeof v)[K]) => setV((s) => ({ ...s, [k]: x }));
  const { errors, tried, check } = useErrors();
  const save = () => {
    const due = fromLocalInput(v.due);
    if (!check({ title: v.title.trim() ? undefined : t.validation.required, due: Number.isFinite(due) ? undefined : t.validation.date })) return;
    const data = { title: keepText(orig?.title, tx(orig?.title), v.title)!, description: keepText(orig?.description, tx(orig?.description), v.description), due, agentId: v.agentId, leadId: v.leadId || undefined, propertyId: v.propertyId || undefined, viewingId: orig?.viewingId ?? req.viewingId };
    if (orig) { desk.updateTask(orig.id, data); desk.toast(t.followUps.updated); }
    else { desk.createTask(data); desk.toast(t.followUps.created); }
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={orig ? t.followUps.titleEdit : t.followUps.titleNew}
      footer={<><FormError show={tried && Object.values(errors).some(Boolean)} /><Button onClick={onClose}>{t.common.cancel}</Button><Button variant="primary" onClick={save}>{orig ? t.common.saveChanges : t.common.save}</Button></>}>
      <form className="space-y-3.5" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        <Field label={t.followUps.what} required error={errors.title} htmlFor="tf-title"><Input id="tf-title" data-autofocus value={v.title} onChange={(e) => set("title", e.target.value)} placeholder={t.followUps.whatPh} aria-invalid={!!errors.title} /></Field>
        <Field label={t.common.description} htmlFor="tf-desc"><Textarea id="tf-desc" rows={2} value={v.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <Grid>
          <Field label={t.followUps.due} required error={errors.due} htmlFor="tf-due"><Input id="tf-due" type="datetime-local" value={v.due} onChange={(e) => set("due", e.target.value)} aria-invalid={!!errors.due} /></Field>
          <Field label={t.common.agent} htmlFor="tf-agent"><Select id="tf-agent" value={v.agentId} onChange={(e) => set("agentId", e.target.value)}>{desk.raw.agents.filter((a) => a.active || a.id === v.agentId).map((a) => <option key={a.id} value={a.id}>{tx(a.name)}</option>)}</Select></Field>
          <Field label={t.followUps.linkClient} htmlFor="tf-lead"><Select id="tf-lead" value={v.leadId} onChange={(e) => set("leadId", e.target.value)}><option value="">{t.followUps.noLink}</option>{desk.raw.leads.filter((l) => !l.archived || l.id === v.leadId).map((l) => <option key={l.id} value={l.id}>{tx(l.name)}</option>)}</Select></Field>
          <Field label={t.followUps.linkProperty} htmlFor="tf-prop"><Select id="tf-prop" value={v.propertyId} onChange={(e) => set("propertyId", e.target.value)}><option value="">{t.followUps.noLink}</option>{desk.raw.properties.map((p) => <option key={p.id} value={p.id}>{tx(p.title)}</option>)}</Select></Field>
        </Grid>
      </form>
    </Modal>
  );
}

/* ---------- deal + stage ---------- */
function usePropertyOptions(lead?: Lead, allowTaken = false) {
  const desk = useDesk();
  const { tx } = useI18n();
  if (!lead) return [];
  const ok = (p: (typeof desk.raw.properties)[number]) => p.deal === lead.req.deal && (allowTaken || p.status === "available" || p.id === lead.deal.propertyId || p.id === lead.matches.find((m) => m === p.id));
  return desk.raw.properties.filter(ok).sort((a, b) => Number(lead.matches.includes(b.id)) - Number(lead.matches.includes(a.id))).map((p) => ({ id: p.id, label: `${tx(p.title)}${lead.matches.includes(p.id) ? " ★" : ""}`, p }));
}

function DealForm({ leadId, onClose }: { leadId: string; onClose: () => void }) {
  const desk = useDesk();
  const { t, f } = useI18n();
  const lead = byId(desk.raw.leads, leadId);
  const opts = usePropertyOptions(lead);
  const [v, setV] = useState(() => ({
    propertyId: lead?.deal.propertyId ?? "", value: str(lead?.deal.value), currency: (lead?.deal.currency ?? lead?.req.currency ?? "USD") as Currency,
    commission: str(lead?.deal.commission), actual: str(lead?.deal.actualCommission), expectedClose: lead?.deal.expectedClose ? toDateInput(lead.deal.expectedClose) : "",
  }));
  const set = <K extends keyof typeof v>(k: K, x: (typeof v)[K]) => setV((s) => ({ ...s, [k]: x }));
  const { errors, tried, check } = useErrors();
  if (!lead) return null;
  const won = lead.stage === "won";
  const preview = expectedCommission({ ...lead, deal: { ...lead.deal, propertyId: v.propertyId || undefined, value: num(v.value), currency: v.currency, commission: undefined } }, desk.raw);
  const pos = (s: string) => (s.trim() && !(Number.isFinite(num(s)) && num(s)! > 0) ? t.validation.positive : undefined);
  const save = () => {
    if (!check({ value: pos(v.value), commission: pos(v.commission), actual: pos(v.actual) })) return;
    desk.saveDeal(lead.id, {
      ...lead.deal, propertyId: v.propertyId || undefined, value: num(v.value), currency: v.currency, commission: num(v.commission),
      actualCommission: won ? num(v.actual) : undefined, expectedClose: v.expectedClose ? startOfDay(fromLocalInput(`${v.expectedClose}T12:00`)) : undefined,
    });
    desk.toast(t.lead.dealSaved);
    onClose();
  };
  const pct = lead.req.deal === "rent" ? desk.raw.settings.rentCommissionPct : desk.raw.settings.saleCommissionPct;
  return (
    <Modal open onClose={onClose} title={t.lead.dealEdit}
      footer={<><FormError show={tried && Object.values(errors).some(Boolean)} /><Button onClick={onClose}>{t.common.cancel}</Button><Button variant="primary" onClick={save}>{t.common.save}</Button></>}>
      <div className="space-y-3.5">
        <Field label={t.lead.dealProperty} htmlFor="df-prop"><Select id="df-prop" data-autofocus value={v.propertyId} onChange={(e) => { const p = byId(desk.raw.properties, e.target.value); setV((s) => ({ ...s, propertyId: e.target.value, value: s.value || str(p?.price), currency: p?.currency ?? s.currency })); }}><option value="">{t.common.notSet}</option>{opts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</Select></Field>
        <Grid>
          <Field label={lead.req.deal === "rent" ? t.lead.dealValueRent : t.lead.dealValue} error={errors.value} htmlFor="df-val"><Input id="df-val" inputMode="numeric" value={v.value} onChange={(e) => set("value", e.target.value)} aria-invalid={!!errors.value} /></Field>
          <Field label={t.leadForm.currency} htmlFor="df-cur"><Select id="df-cur" value={v.currency} onChange={(e) => set("currency", e.target.value as Currency)}>{CURRENCIES.map((c) => <option key={c} value={c}>{c === "AMD" ? "֏ AMD" : "$ USD"}</option>)}</Select></Field>
          <Field label={`${t.lead.expectedCommission}, ֏`} error={errors.commission} hint={preview !== undefined ? `${t.lead.commissionAuto(pct)} · ${f.money(preview)}` : t.lead.commissionAuto(pct)} htmlFor="df-com"><Input id="df-com" inputMode="numeric" value={v.commission} onChange={(e) => set("commission", e.target.value)} placeholder={preview !== undefined ? f.num(preview) : ""} aria-invalid={!!errors.commission} /></Field>
          {won
            ? <Field label={`${t.lead.actualCommission}, ֏`} error={errors.actual} htmlFor="df-act"><Input id="df-act" inputMode="numeric" value={v.actual} onChange={(e) => set("actual", e.target.value)} aria-invalid={!!errors.actual} /></Field>
            : <Field label={t.lead.expectedClose} htmlFor="df-close"><Input id="df-close" type="date" value={v.expectedClose} onChange={(e) => set("expectedClose", e.target.value)} /></Field>}
        </Grid>
        {!won && <p className="text-xs text-muted">{t.analytics.deals.separation}</p>}
      </div>
    </Modal>
  );
}

function StageForm({ req, onClose }: { req: Extract<DialogReq, { kind: "stage" }>; onClose: () => void }) {
  const desk = useDesk();
  const { t, f } = useI18n();
  const lead = byId(desk.raw.leads, req.leadId);
  const opts = usePropertyOptions(lead);
  const [pid, setPid] = useState(req.propertyId ?? lead?.deal.propertyId ?? lead?.matches[0] ?? "");
  const prop = byId(desk.raw.properties, pid);
  const [value, setValue] = useState(str(lead?.deal.value ?? prop?.price));
  const [currency, setCurrency] = useState<Currency>(lead?.deal.currency ?? prop?.currency ?? "USD");
  const exp = lead ? expectedCommission({ ...lead, deal: { ...lead.deal, propertyId: pid || undefined, value: num(value), currency, commission: undefined } }, desk.raw) : undefined;
  const [actual, setActual] = useState("");
  const [closedAt, setClosedAt] = useState(toDateInput(Date.now()));
  const [reason, setReason] = useState<LostReason>("no_response");
  const { errors, tried, check } = useErrors();
  if (!lead) return null;
  const s = req.stage;
  const pick = (id: string) => { setPid(id); const p = byId(desk.raw.properties, id); if (p && !lead.deal.value) { setValue(str(p.price)); setCurrency(p.currency); } };
  const save = () => {
    if (s === "lost") {
      desk.setStage(lead.id, "lost", { lostReason: reason });
    } else {
      const ok = check({
        pid: pid ? undefined : t.validation.required,
        value: !value.trim() ? t.validation.required : Number.isFinite(num(value)) && num(value)! > 0 ? undefined : t.validation.positive,
        actual: actual.trim() && !(Number.isFinite(num(actual)) && num(actual)! > 0) ? t.validation.positive : undefined,
        closedAt: s === "won" && !Number.isFinite(fromLocalInput(`${closedAt}T12:00`)) ? t.validation.date : undefined,
      });
      if (!ok) return;
      desk.setStage(lead.id, s, { propertyId: pid, value: num(value), currency, actualCommission: s === "won" ? (num(actual) ?? exp) : undefined, closedAt: s === "won" ? Math.min(Date.now(), at(fromLocalInput(`${closedAt}T12:00`), 0, "12:00")) : undefined });
    }
    desk.toast(t.lead.stageChanged(t.stage[s]));
    onClose();
  };
  const title = s === "won" ? t.wonDialog.title : s === "lost" ? t.lostDialog.title : t.reserveDialog.title;
  const text = s === "won" ? t.wonDialog.text : s === "lost" ? t.lostDialog.text : t.reserveDialog.text;
  return (
    <Modal open onClose={onClose} title={title} sub={text}
      footer={<><FormError show={tried && Object.values(errors).some(Boolean)} /><Button onClick={onClose}>{t.common.cancel}</Button><Button variant={s === "lost" ? "danger" : "primary"} onClick={save}>{t.common.confirm}</Button></>}>
      {s === "lost" ? (
        <Field label={t.lostDialog.reason}>
          <div role="radiogroup" aria-label={t.lostDialog.reason} className="space-y-1.5">
            {LOST_REASONS.map((r) => (
              <label key={r} className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm", reason === r ? "border-ink bg-subtle" : "border-line hover:bg-subtle")}>
                <input type="radio" name="lost" checked={reason === r} onChange={() => setReason(r)} className="accent-[#141518]" data-autofocus={reason === r || undefined} />{t.lostReason[r]}
              </label>
            ))}
          </div>
        </Field>
      ) : (
        <div className="space-y-3.5">
          <Field label={t.lead.dealProperty} required error={errors.pid} htmlFor="sf-prop"><Select id="sf-prop" data-autofocus value={pid} onChange={(e) => pick(e.target.value)} aria-invalid={!!errors.pid}><option value="">{t.wonDialog.choose}</option>{opts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</Select></Field>
          <Grid>
            <Field label={lead.req.deal === "rent" ? t.lead.dealValueRent : t.lead.dealValue} required error={errors.value} htmlFor="sf-val"><Input id="sf-val" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={!!errors.value} /></Field>
            <Field label={t.leadForm.currency} htmlFor="sf-cur"><Select id="sf-cur" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>{CURRENCIES.map((c) => <option key={c} value={c}>{c === "AMD" ? "֏ AMD" : "$ USD"}</option>)}</Select></Field>
            {s === "won" && (
              <>
                <Field label={`${t.lead.actualCommission}, ֏`} required error={errors.actual} hint={exp !== undefined ? `${t.lead.expectedCommission}: ${f.money(exp)}` : undefined} htmlFor="sf-act"><Input id="sf-act" inputMode="numeric" value={actual} onChange={(e) => setActual(e.target.value)} placeholder={exp !== undefined ? f.num(exp) : ""} aria-invalid={!!errors.actual} /></Field>
                <Field label={t.lead.closedAt} error={errors.closedAt} htmlFor="sf-date"><Input id="sf-date" type="date" max={toDateInput(Date.now())} value={closedAt} onChange={(e) => setClosedAt(e.target.value)} /></Field>
              </>
            )}
          </Grid>
          {prop && <p className="rounded-lg bg-subtle px-3 py-2 text-sm text-ink-2"><Icon name="info" size={14} className="mr-1.5 inline align-[-2px] text-muted" />{s === "won" ? t.wonDialog.propertyStatus(t.listingStatus[prop.deal === "rent" ? "rented" : "sold"]) : t.wonDialog.propertyStatus(t.listingStatus.reserved)}</p>}
        </div>
      )}
    </Modal>
  );
}

/** Quick due dates offered when rescheduling a follow-up. */
export const quickDue = (now: number) => ({ in1h: now + 3_600_000, tomorrow: at(now, 1, "10:00"), monday: at(now, ((8 - new Date(now).getDay()) % 7) || 7, "10:00") });
