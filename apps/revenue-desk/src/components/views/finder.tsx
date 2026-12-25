"use client";
/* Property finder: the agent dictates or types what a client wants; matching listings come from the agency's own
   listings and from list.am (DEMO results: list.am is not connected). A found listing can be added in one click. */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { EXTERNAL_DEMO, type ExternalListing } from "@/lib/demo/external";
import { dealsFor, listingFeatures, parseQuery, type Feature, type FinderQuery } from "@/lib/finder";
import { useI18n } from "@/lib/i18n";
import { matchRequirements, type Match } from "@/lib/logic";
import { useDesk } from "@/lib/store";
import type { Lang, Property } from "@/lib/types";
import { AgentChip, MatchBadge, MatchReasons, PropertyThumb, useLabels } from "../domain";
import { Icon } from "../icons";
import { ListingImport } from "./listing-import";
import { Badge, Button, ButtonLink, Card, CardHeader, EmptyState, PageHeader, Select, Textarea, cn } from "../ui";

/* Minimal typing of the Web Speech API (Chrome: webkitSpeechRecognition). */
interface SpeechResultEvent { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }
interface Recognition { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: SpeechResultEvent) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null }
type RecognitionCtor = new () => Recognition;
const recognitionCtor = (): RecognitionCtor | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
const SPEECH_LANG: Record<Lang, string> = { hy: "hy-AM", ru: "ru-RU", en: "en-US" };

type Hit<P extends Property> = { p: P; m: Match; feats: Feature[] };
function search<P extends Property>(q: FinderQuery, list: P[], rate: number): Hit<P>[] {
  const deals = dealsFor(q);
  return list
    .filter((p) => deals.includes(p.deal))
    .map((p) => {
      const m = matchRequirements({ ...q.req, deal: p.deal }, p, rate);
      const feats = q.features.filter((f) => listingFeatures(p).includes(f));
      return m ? { p, m, feats } : null;
    })
    .filter((x): x is Hit<P> => !!x && x.m.score >= 45)
    .sort((a, b) => b.m.score + b.feats.length * 3 - (a.m.score + a.feats.length * 3));
}
/** When a district was named, listings elsewhere are shown only if fewer than three match it. */
function inArea<P extends Property>(hits: Hit<P>[], max: number) {
  const here = hits.filter((h) => !h.m.reasons.some((r) => r.key === "location" && r.state === "miss"));
  return (here.length >= 3 ? here : [...here, ...hits.filter((h) => !here.includes(h))]).slice(0, max);
}

export function FinderView() {
  const desk = useDesk();
  const { db } = desk;
  const { t, lang, f } = useI18n();
  const L = useLabels();
  const [text, setText] = useState("");
  const [query, setQuery] = useState<FinderQuery | null>(null);
  const [speechLang, setSpeechLang] = useState<Lang>(lang);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [voiceError, setVoiceError] = useState<"" | "denied" | "unsupported">("");
  const [supported, setSupported] = useState(true);
  const rec = useRef<Recognition | null>(null);
  const base = useRef("");

  useEffect(() => { setSupported(!!recognitionCtor()); }, []);
  useEffect(() => () => rec.current?.stop(), []);

  const run = (value = text) => setQuery(value.trim() ? parseQuery(value) : null);

  const toggleVoice = () => {
    if (listening) { rec.current?.stop(); return; }
    const Ctor = recognitionCtor();
    if (!Ctor) { setVoiceError("unsupported"); return; }
    setVoiceError("");
    const r = new Ctor();
    r.lang = SPEECH_LANG[speechLang];
    r.interimResults = true;
    r.continuous = true;
    base.current = text.trim() ? `${text.trim()} ` : "";
    let finalText = "";
    r.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += `${res[0].transcript} `; else live += res[0].transcript;
      }
      setText((base.current + finalText).trimEnd());
      setInterim(live);
    };
    r.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") setVoiceError("denied"); };
    r.onend = () => {
      setListening(false);
      setInterim("");
      const full = (base.current + finalText).trim();
      if (full) run(full);
    };
    rec.current = r;
    r.start();
    setListening(true);
  };

  const rate = db.settings.usdRate;
  const ours = useMemo(() => (query && !query.empty ? inArea(search(query, db.properties.filter((p) => p.status === "available"), rate), 10) : []), [query, db.properties, rate]);
  const external = useMemo(() => (query && !query.empty ? inArea(search(query, EXTERNAL_DEMO, rate), 12) : []), [query, rate]);

  const chips = useMemo(() => {
    if (!query || query.empty) return [];
    const r = query.req;
    const out: string[] = [query.dealGiven ? t.dealTypeFor[r.deal] : t.finder.anyDeal];
    r.types.forEach((x) => out.push(t.propertyType[x]));
    r.locations.forEach((x) => out.push(L.loc(x)));
    if (r.roomsMin !== undefined) out.push(t.finder.roomsN(r.roomsMin));
    if (r.areaMin !== undefined && r.areaMax !== undefined) out.push(t.finder.areaRange(r.areaMin, r.areaMax));
    if (r.budgetMin !== undefined && r.budgetMax !== undefined) out.push(t.finder.budgetRange(f.money(r.budgetMin, r.currency), f.money(r.budgetMax, r.currency)));
    else if (r.budgetMax !== undefined) out.push(t.finder.budgetUpTo(f.money(r.budgetMax, r.currency)));
    else if (r.budgetMin !== undefined) out.push(t.finder.budgetFrom(f.money(r.budgetMin, r.currency)));
    query.features.forEach((x) => out.push(t.finder.features[x]));
    return out;
  }, [query, t, L, f]);

  const addExternal = (x: ExternalListing) => {
    const { id: _id, site: _site, postedDays: _posted, createdAt: _c, updatedAt: _u, ...rest } = x;
    const note = { hy: `Ավելացվել է «Գտնել գույք» էջից (list.am, դեմո հայտարարություն ${x.externalRef})։`, ru: `Добавлено со страницы «Найти объект» (list.am, демо-объявление ${x.externalRef}).`, en: `Added from the property finder (list.am, demo listing ${x.externalRef}).` };
    const id = desk.createProperty({ ...rest, agentId: db.meId, notes: note });
    desk.toast(t.finder.addedToast);
    return id;
  };

  return (
    <div>
      <PageHeader title={t.finder.title} sub={t.finder.sub} />

      <Card className="mb-5">
        <label htmlFor="finder-q" className="mb-1.5 block text-sm font-medium text-ink-2">{t.finder.label}</label>
        <div className="relative">
          <Textarea id="finder-q" value={listening && interim ? `${text} ${interim}`.trim() : text} onChange={(e) => setText(e.target.value)} placeholder={t.finder.placeholder} rows={3} className="pr-3 text-base"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); run(); } }} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant={listening ? "danger" : "secondary"} icon={listening ? "stop" : "mic"} onClick={toggleVoice} disabled={!supported} aria-pressed={listening}>
            {listening ? t.finder.stop : t.finder.speak}
          </Button>
          <label htmlFor="finder-lang" className="sr-only">{t.finder.voiceLang}</label>
          <Select id="finder-lang" value={speechLang} onChange={(e) => setSpeechLang(e.target.value as Lang)} className="!w-auto" disabled={listening} title={t.finder.voiceLang}>
            <option value="hy">Հայերեն</option><option value="ru">Русский</option><option value="en">English</option>
          </Select>
          <Button variant="primary" icon="search" onClick={() => run()} disabled={!text.trim()}>{t.finder.search}</Button>
          {listening && <span className="inline-flex items-center gap-2 text-sm text-bad" aria-live="polite"><span className="size-2 animate-pulse rounded-full bg-bad" />{t.finder.listening}</span>}
        </div>
        {(!supported || voiceError) && <p role="alert" className="mt-2 text-sm text-warn">{voiceError === "denied" ? t.finder.voiceDenied : t.finder.voiceUnsupported}</p>}
        <p className="mt-2 text-xs text-muted">{t.finder.voiceNote}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <span className="text-xs font-medium text-muted">{t.finder.examples}:</span>
          {t.finder.exampleList.map((ex) => (
            <button key={ex} type="button" onClick={() => { setText(ex); run(ex); }} className="press rounded-full border border-line-2 px-3 py-1 text-xs text-ink-2 hover:bg-subtle">{ex}</button>
          ))}
        </div>
      </Card>

      <ListingImport />

      {query && (
        query.empty ? (
          <Card><EmptyState icon="search" title={t.finder.noResults} text={t.finder.nothing} /></Card>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2" aria-live="polite">
              <span className="text-sm font-medium text-muted">{t.finder.understood}:</span>
              {chips.map((c) => <Badge key={c} tone="accent">{c}</Badge>)}
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <Card pad={false}>
                <div className="p-4 pb-2 sm:p-5 sm:pb-2"><CardHeader title={`${t.finder.ours} · ${t.finder.found(ours.length)}`} sub={t.finder.oursSub} icon="building" /></div>
                {!ours.length ? <p className="px-4 pb-5 text-sm text-muted sm:px-5">{t.finder.noResults}</p> : (
                  <ul className="divide-y divide-line border-t border-line">
                    {ours.slice(0, 10).map((h) => <ResultRow key={h.p.id} hit={h} actions={<>
                      <ButtonLink size="sm" href={`/properties/${h.p.id}`} icon="eye">{t.finder.open}</ButtonLink>
                      <ButtonLink size="sm" href={`/properties/${h.p.id}/reel`} icon="film">{t.finder.makeReel}</ButtonLink>
                    </>} />)}
                  </ul>
                )}
              </Card>
              <Card pad={false}>
                <div className="p-4 pb-2 sm:p-5 sm:pb-2">
                  <CardHeader title={`${t.finder.external} · ${t.finder.found(external.length)}`} icon="globe"
                    right={<a href="https://www.list.am/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">{t.finder.openListam}<Icon name="external" size={14} /></a>} />
                  <p className="-mt-2 mb-1 flex items-start gap-1.5 rounded-md bg-warn-soft px-2.5 py-2 text-xs text-warn"><Icon name="info" size={14} className="mt-px shrink-0" />{t.finder.externalSub}</p>
                  <p className="text-xs text-muted">{t.finder.addHint}</p>
                </div>
                {!external.length ? <p className="px-4 pb-5 text-sm text-muted sm:px-5">{t.finder.noResults}</p> : (
                  <ul className="divide-y divide-line border-t border-line">
                    {external.map((h) => <ExternalRow key={h.p.id} hit={h} onAdd={() => addExternal(h.p)} />)}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )
      )}
    </div>
  );
}

function ResultRow({ hit, actions, extra }: { hit: Hit<Property>; actions: React.ReactNode; extra?: React.ReactNode }) {
  const { t, tx } = useI18n();
  const L = useLabels();
  const { p, m, feats } = hit;
  return (
    <li className="flex flex-wrap gap-3 px-4 py-3 sm:px-5">
      <span className="h-20 w-28 shrink-0 overflow-hidden rounded-md bg-subtle ring-1 ring-line"><PropertyThumb p={p} /></span>
      <div className="min-w-0 flex-1 basis-56">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tnum font-semibold">{L.price(p)}</span>
          <MatchBadge m={m} />
          {feats.map((x) => <Badge key={x} tone="ok" icon="check">{t.finder.features[x]}</Badge>)}
        </div>
        <p className="mt-0.5 truncate text-sm font-medium text-ink-2">{tx(p.title)}</p>
        <p className="truncate text-xs text-muted">{L.place(p)} · {L.specs(p)}</p>
        <MatchReasons m={m} className="mt-1.5" />
        {extra}
        <div className="mt-2 flex flex-wrap items-center gap-2">{actions}</div>
      </div>
    </li>
  );
}

function ExternalRow({ hit, onAdd }: { hit: Hit<ExternalListing>; onAdd: () => string }) {
  const { db } = useDesk();
  const { t, tx } = useI18n();
  const existing = db.properties.find((p) => p.externalRef === hit.p.externalRef);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const id = existing?.id ?? justAdded;
  return (
    <ResultRow hit={hit} extra={
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-subtle px-2.5 py-1.5 text-xs">
        <Badge tone="warn">{t.finder.demoBadge}</Badge>
        <span className="text-muted">{t.finder.owner}:</span>
        <span className="font-medium">{tx(hit.p.owner.name)}</span>
        <a href={`tel:${hit.p.owner.phone.replace(/\s/g, "")}`} className="tnum font-medium hover:underline">{hit.p.owner.phone}</a>
        <span className="text-muted">{t.finder.posted(hit.p.postedDays)} · {hit.p.externalRef}</span>
      </div>
    } actions={id ? (
      <>
        <Badge tone="ok" icon="check">{t.finder.added}</Badge>
        {existing && <AgentChip id={existing.agentId} size={20} short />}
        <ButtonLink size="sm" href={`/properties/${id}`} icon="eye">{t.finder.open}</ButtonLink>
        <ButtonLink size="sm" variant="primary" href={`/properties/${id}/reel`} icon="film">{t.finder.makeReel}</ButtonLink>
      </>
    ) : (
      <>
        <a href={`tel:${hit.p.owner.phone.replace(/\s/g, "")}`} className={cn("press inline-flex h-8 items-center gap-1.5 rounded-md border border-line-2 bg-surface px-2.5 text-sm font-medium shadow-xs hover:bg-subtle")}><Icon name="phone" size={15} />{t.finder.call}</a>
        <Button size="sm" variant="primary" icon="handshake" onClick={() => setJustAdded(onAdd())}>{t.finder.add}</Button>
      </>
    )} />
  );
}
