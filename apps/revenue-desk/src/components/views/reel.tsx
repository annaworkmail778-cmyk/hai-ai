"use client";
/* Reel maker page: one click turns a listing's photos into a vertical video for TikTok / Instagram Reels. */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { makeFormat } from "@/lib/format";
import { listingFeatures } from "@/lib/finder";
import { hyLatin, hyNumber, hyOrdinal, hyPhone } from "@/lib/hy-speech";
import { DICTS, textIn, useI18n } from "@/lib/i18n";
import { byId } from "@/lib/logic";
import { drawReelFrame, loadReelAssets, pickMime, recordReel, reelTiming, REEL_H, REEL_W, type ReelAssets, type ReelData } from "@/lib/reel";
import { useDesk } from "@/lib/store";
import type { Agent, City, Company, District, Lang, Property } from "@/lib/types";
import { initials } from "@/lib/format";
import { useDialogs } from "../dialogs";
import { agentColor } from "../domain";
import { Icon } from "../icons";
import { Badge, Button, Card, CardHeader, EmptyState, Field, Select, Textarea, cn } from "../ui";

const MAX_PHOTOS = 10;
type Voice = "none" | "record" | "upload" | "ai";
interface Tts { configured: boolean; voices: { id: string; name: string; library?: boolean }[]; defaultVoice?: string }
interface Audio { buffer: AudioBuffer; url: string; dur: number; text?: string }

const RU_IN: Record<District | City, string> = {
  kentron: "в Центре", arabkir: "в Арабкире", ajapnyak: "в Аджапняке", davtashen: "в Давташене", avan: "в Аване", nor_nork: "в Нор Норке",
  malatia: "в Малатии-Себастии", shengavit: "в Шенгавите", erebuni: "в Эребуни", kanaker: "в Канакер-Зейтуне", nork_marash: "в Норк-Мараше", nubarashen: "в Нубарашене",
  yerevan: "в Ереване", abovyan: "в Абовяне", tsaghkadzor: "в Цахкадзоре", dilijan: "в Дилижане",
};
const TYPE_WORD: Record<Lang, Record<Property["type"], string>> = {
  hy: { apartment: "բնակարան", house: "առանձնատուն", commercial: "կոմերցիոն տարածք", land: "հողամաս", other: "գույք" },
  ru: { apartment: "квартира", house: "дом", commercial: "коммерческое помещение", land: "участок", other: "объект" },
  en: { apartment: "apartment", house: "house", commercial: "commercial space", land: "land plot", other: "property" },
};
const FEATURE_WORDS: Record<Lang, Record<string, string>> = {
  hy: { newBuilding: "նորակառույց շենք", renovated: "վերանորոգված", furnished: "կահավորված", balcony: "պատշգամբ", garage: "ավտոտնակ", elevator: "վերելակ" },
  ru: { newBuilding: "новостройка", renovated: "с ремонтом", furnished: "с мебелью", balcony: "балкон", garage: "гараж", elevator: "лифт" },
  en: { newBuilding: "a new building", renovated: "renovated", furnished: "furnished", balcony: "a balcony", garage: "a garage", elevator: "an elevator" },
};
/** Armenian locative: «Արաբկիր» → «Արաբկիրում», «Մալաթիա-Սեբաստիա» → «…Սեբաստիայում». */
const hyIn = (name: string) => (name.endsWith("ա") ? `${name}յում` : `${name}ում`);
/** «միահարկ», «երկհարկանի», «եռահարկ», then «տասը հարկանի». */
const storeys = (n: number) => ({ 1: "միահարկ", 2: "երկհարկանի", 3: "եռահարկ" } as Record<number, string>)[n] ?? `${hyNumber(n)} հարկանի`;

/** Voice-over script written from the listing facts. */
function writeScript(p: Property, lang: Lang, agent: Agent | undefined, company: Company) {
  const t = DICTS[lang];
  const f = makeFormat(t);
  const where = p.city === "yerevan" && p.district ? p.district : p.city;
  const placeName = p.city === "yerevan" && p.district ? t.district[p.district] : t.city[p.city];
  const feats = listingFeatures(p).map((x) => FEATURE_WORDS[lang][x]);
  const agentName = agent ? textIn(agent.name, lang) : "";
  const money = (cur: "USD" | "AMD") => (lang === "hy" ? (cur === "USD" ? "ԱՄՆ դոլար" : "դրամ") : lang === "ru" ? (cur === "USD" ? "долларов США" : "драмов") : cur === "USD" ? "US dollars" : "drams");
  const price = `${f.num(p.price)} ${money(p.currency)}`;
  if (lang === "hy") {
    // Written for a voice: numbers in words, the phone digit by digit, Latin names in Armenian letters.
    const rooms = p.rooms && p.type !== "land" ? `${hyNumber(p.rooms)} սենյականոց ` : "";
    const company2 = hyLatin(company.name);
    const agentHy = agent ? hyLatin(agentName) : "";
    const priceHy = `${hyNumber(p.price)} ${p.currency === "USD" ? "դոլար" : "դրամ"}`;
    return [
      `${p.deal === "rent" ? "Վարձով է տրվում" : "Վաճառվում է"} ${rooms}${TYPE_WORD.hy[p.type]} ${hyIn(placeName)}։`,
      `Մակերեսը՝ ${hyNumber(p.area)} քառակուսի մետր։`,
      p.type === "house"
        ? (p.floors ? `Առանձնատունը ${storeys(p.floors)} է։` : "")
        : p.floor ? `Գտնվում է ${hyOrdinal(p.floor)} հարկում${p.floors ? `, ${storeys(p.floors)} շենքում` : ""}։` : "",
      feats.length ? `Առանձնահատկություններ՝ ${feats.join(", ")}։` : "",
      `Գինը՝ ${priceHy}${p.deal === "rent" ? " ամսական" : ""}։`,
      agent ? `Դիտման համար զանգահարեք ${company2} ընկերության գործակալ ${agentHy}ին։` : `Դիտման համար զանգահարեք ${company2} ընկերություն։`,
      agent?.phone ? `Հեռախոսահամարը՝ ${hyPhone(agent.phone)}։` : "",
    ].filter(Boolean).join(" ");
  }
  if (lang === "ru") {
    const rooms = p.rooms && p.type === "apartment" ? `${p.rooms}-комнатная ` : "";
    const roomsTail = p.rooms && p.type !== "apartment" && p.type !== "land" ? `, ${p.rooms} комнаты` : "";
    const floor = p.floor ? `, ${p.floor} этаж${p.floors ? ` из ${p.floors}` : ""}` : "";
    return [
      `${p.deal === "rent" ? "Сдаётся" : "Продаётся"} ${rooms}${TYPE_WORD.ru[p.type]} ${RU_IN[where]}${roomsTail}.`,
      `Площадь ${f.num(p.area)} квадратных метров${floor}.`,
      feats.length ? `Особенности: ${feats.join(", ")}.` : "",
      `Цена — ${price}${p.deal === "rent" ? " в месяц" : ""}.`,
      agent ? `Чтобы записаться на показ, звоните агенту ${company.name} ${agentName}: ${agent.phone}.` : `Чтобы записаться на показ, звоните в ${company.name}.`,
    ].filter(Boolean).join(" ");
  }
  const rooms = p.rooms && p.type !== "land" ? `${p.rooms}-room ` : "";
  const floor = p.floor ? `, on floor ${p.floor}${p.floors ? ` of ${p.floors}` : ""}` : "";
  return [
    `${p.deal === "rent" ? "For rent" : "For sale"}: a ${rooms}${TYPE_WORD.en[p.type]} in ${placeName}.`,
    `${f.num(p.area)} square metres${floor}.`,
    feats.length ? `It comes with ${feats.join(", ")}.` : "",
    `The price is ${price}${p.deal === "rent" ? " a month" : ""}.`,
    agent ? `To book a viewing, call ${agentName} at ${company.name}: ${agent.phone}.` : `To book a viewing, call ${company.name}.`,
  ].filter(Boolean).join(" ");
}

/** On-screen text of each slide, in the reel's language. */
function captionsFor(p: Property, lang: Lang) {
  const t = DICTS[lang];
  const f = makeFormat(t);
  const price = `${f.money(p.price, p.currency)}${p.deal === "rent" ? ` ${t.common.perMonth}` : ""}`;
  const kind = [t.propertyType[p.type], p.rooms && p.type !== "land" ? t.units.rooms(p.rooms) : null].filter(Boolean).join(" · ");
  const place = p.city === "yerevan" ? (p.district ? t.district[p.district] : t.city.yerevan) : t.city[p.city];
  const feats = listingFeatures(p).map((x) => DICTS[lang].finder.features[x]);
  return [
    { big: price, small: `${t.dealTypeFor[p.deal]} · ${kind}` },
    { big: `${f.num(p.area)} ${t.units.sqm}`, small: [p.rooms && p.type !== "land" ? t.units.rooms(p.rooms) : null, p.floor ? t.units.floorOf(p.floor, p.floors) : null].filter(Boolean).join(" · ") || kind },
    { big: place, small: feats.length ? feats.slice(0, 3).join(" · ") : p.city === "yerevan" ? t.city.yerevan : kind },
    { big: textIn(p.title, lang), small: price },
  ];
}

export function ReelView({ id }: { id: string }) {
  const desk = useDesk();
  const { db } = desk;
  const { t, tx, lang: uiLang } = useI18n();
  const dlg = useDialogs();
  const p = byId(db.properties, id);
  const photos = useMemo(() => (p?.images ?? []).filter((im) => im.src), [p?.images]);

  const [lang, setLang] = useState<Lang>("hy");
  const [picked, setPicked] = useState<string[]>([]);
  const [agentId, setAgentId] = useState<string>("");
  const [voice, setVoice] = useState<Voice>("none");
  const [script, setScript] = useState("");
  const [edited, setEdited] = useState(false);
  const [audio, setAudio] = useState<Audio | null>(null);
  const [audioError, setAudioError] = useState("");
  const [recSec, setRecSec] = useState<number | null>(null);
  const [assets, setAssets] = useState<ReelAssets | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ url: string; blob: Blob; ext: string; aac: boolean; voiced: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const [supported, setSupported] = useState(true);
  const [tts, setTts] = useState<Tts | null>(null);
  const [ttsVoice, setTtsVoice] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mic = useRef<{ rec: MediaRecorder; stream: MediaStream; timer: number } | null>(null);
  const stopPlay = useRef<() => void>(() => undefined);
  const cancel = useRef({ cancelled: false });

  // Defaults once the property is known.
  useEffect(() => {
    if (!p) return;
    setPicked((cur) => (cur.length ? cur : photos.slice(0, 8).map((x) => x.id)));
    setAgentId((cur) => cur || p.agentId || "");
  }, [p, photos]);
  useEffect(() => { setSupported(!!pickMime() && typeof HTMLCanvasElement.prototype.captureStream === "function"); }, []);
  // Is the AI voice (ElevenLabs) set up on this server?
  useEffect(() => {
    let alive = true;
    fetch("/api/tts").then((r) => (r.ok ? r.json() : null)).then((j: Tts | null) => {
      if (!alive) return;
      setTts(j ?? { configured: false, voices: [] });
      if (j?.configured) { setTtsVoice(j.defaultVoice ?? j.voices[0]?.id ?? ""); setVoice((v) => (v === "none" ? "ai" : v)); }
    }).catch(() => alive && setTts({ configured: false, voices: [] }));
    return () => { alive = false; };
  }, []);

  const agent = byId(db.agents, agentId);
  useEffect(() => { if (p && !edited) setScript(writeScript(p, lang, agent, db.company)); }, [p, lang, agent, db.company, edited]);

  const data: ReelData | null = useMemo(() => {
    if (!p) return null;
    const ph = photos.filter((x) => picked.includes(x.id)).map((x) => x.src!);
    const tl = DICTS[lang];
    return {
      photos: ph,
      captions: captionsFor(p, lang),
      ref: p.id,
      company: { name: db.company.name, logo: db.company.logo ?? "/brand/riseup-r.png" },
      agent: agent ? { name: textIn(agent.name, lang), role: tl.reel.roles[agent.role], phone: agent.phone, photo: agent.photo, initials: initials(textIn(agent.name, lang)), color: agentColor(agent) } : undefined,
      cta: tl.reel.cta,
    };
  }, [p, photos, picked, lang, agent, db.company]);

  useEffect(() => {
    if (!data) return;
    let alive = true;
    loadReelAssets(data).then((a) => { if (alive) setAssets(a); });
    return () => { alive = false; };
  }, [data]);

  const timing = useMemo(() => reelTiming(assets?.photos.length ?? 0, voice !== "none" ? audio?.dur : undefined), [assets, audio, voice]);
  const draw = useCallback((time: number) => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx && data && assets) drawReelFrame(ctx, time, data, assets, timing);
  }, [data, assets, timing]);
  useEffect(() => { if (!playing && progress === null) draw(Math.min(1.2, timing.total)); }, [draw, playing, progress, timing.total]);

  // Clean up object URLs and the microphone.
  useEffect(() => () => { mic.current?.stream.getTracks().forEach((tr) => tr.stop()); stopPlay.current(); }, []);
  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio.url); }, [audio]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  if (!p) return <Card className="mx-auto mt-6 max-w-lg"><EmptyState icon="search" title={t.property.notFound} /></Card>;

  const decode = async (blob: Blob, text?: string) => {
    try {
      const ac = new AudioContext();
      const buffer = await ac.decodeAudioData(await blob.arrayBuffer());
      await ac.close();
      setAudio({ buffer, url: URL.createObjectURL(blob), dur: buffer.duration, text });
      setAudioError("");
    } catch { setAudioError(t.reel.audioBad); }
  };
  const startMic = async () => {
    setAudioError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => { stream.getTracks().forEach((tr) => tr.stop()); decode(new Blob(chunks, { type: rec.mimeType })); };
      rec.start();
      const started = Date.now();
      setRecSec(0);
      const timer = window.setInterval(() => setRecSec(Math.round((Date.now() - started) / 1000)), 250);
      mic.current = { rec, stream, timer };
    } catch { setAudioError(t.reel.micDenied); }
  };
  const speak = async () => {
    setAudioError(""); setSpeaking(true);
    try {
      const r = await fetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: script, lang, voice: ttsVoice }) });
      if (r.ok) await decode(await r.blob(), script);
      else {
        const j = (await r.json().catch(() => ({}))) as { error?: string; message?: string };
        setAudioError(j.error === "too_long" ? t.reel.aiTooLong : j.error === "library_voice" ? t.reel.aiLibraryPaid : `${t.reel.aiFailed}${j.message ? ` (${j.message})` : ""}`);
      }
    } catch { setAudioError(t.reel.aiFailed); }
    setSpeaking(false);
  };
  const pickVoice = (v: Voice) => { if (v !== voice) { setVoice(v); setAudio(null); setAudioError(""); } };
  const stopMic = () => { if (!mic.current) return; window.clearInterval(mic.current.timer); mic.current.rec.stop(); mic.current = null; setRecSec(null); };

  const play = () => {
    if (playing) { stopPlay.current(); return; }
    const el = voice !== "none" && audio ? new window.Audio(audio.url) : null;
    el?.play().catch(() => undefined);
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const s = (performance.now() - t0) / 1000;
      draw(Math.min(s, timing.total));
      if (s < timing.total) raf = requestAnimationFrame(tick); else stopPlay.current();
    };
    stopPlay.current = () => { cancelAnimationFrame(raf); el?.pause(); setPlaying(false); stopPlay.current = () => undefined; };
    setPlaying(true);
    raf = requestAnimationFrame(tick);
  };

  const make = async () => {
    if (!canvas.current || !assets) return;
    stopPlay.current();
    setResult(null); setFailed(false); setProgress(0);
    cancel.current = { cancelled: false };
    try {
      const out = await recordReel(canvas.current, draw, timing.total, voice !== "none" ? audio?.buffer : undefined, setProgress, cancel.current);
      if (!cancel.current.cancelled) setResult({ ...out, voiced: voice !== "none" && !!audio, url: URL.createObjectURL(out.blob) });
    } catch { setFailed(true); }
    setProgress(null);
  };
  const fileName = result ? `reel-${p.id}.${result.ext}` : "";
  const share = async () => {
    if (!result) return;
    const file = new File([result.blob], fileName, { type: result.blob.type });
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: tx(p.title) }).catch(() => undefined);
  };
  const canShare = typeof navigator !== "undefined" && !!navigator.canShare;
  const busy = progress !== null;

  if (!photos.length) {
    return (
      <div>
        <Link href={`/properties/${p.id}`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="arrowLeft" size={15} />{t.reel.back}</Link>
        <Card className="mx-auto mt-4 max-w-lg"><EmptyState icon="image" title={t.reel.noPhotos} text={t.reel.noPhotosText} action={<Button variant="primary" icon="upload" onClick={() => dlg.open({ kind: "property", id: p.id })}>{t.reel.addPhotos}</Button>} /></Card>
      </div>
    );
  }

  return (
    <div>
      <Link href={`/properties/${p.id}`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="arrowLeft" size={15} />{t.reel.back}</Link>
      <div className="mb-5">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{t.reel.title}</h1>
        <p className="mt-1 text-sm text-muted">{tx(p.title)} · {p.id}</p>
        <p className="mt-1 text-sm text-muted">{t.reel.sub}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl bg-ink shadow-pop ring-1 ring-line">
            <canvas ref={canvas} width={REEL_W} height={REEL_H} className="block aspect-[9/16] w-full" aria-label={t.reel.title} />
          </div>
          <div className="mx-auto mt-3 flex max-w-[360px] flex-wrap items-center justify-between gap-2">
            <Button icon={playing ? "stop" : "play"} onClick={play} disabled={busy || !assets?.photos.length}>{playing ? t.reel.stop : t.reel.play}</Button>
            <span className="tnum text-sm text-muted">{t.reel.length(Math.round(timing.total))}</span>
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader title={t.reel.photos} sub={t.reel.photosHint(picked.length, MAX_PHOTOS)} icon="image" />
            <div className="flex flex-wrap gap-2">
              {photos.map((im, i) => {
                const on = picked.includes(im.id);
                return (
                  <button key={im.id} type="button" aria-pressed={on} disabled={busy || (!on && picked.length >= MAX_PHOTOS)} aria-label={t.property.photoOf(i + 1, photos.length)}
                    onClick={() => setPicked(on ? picked.filter((x) => x !== im.id) : photos.filter((x) => x.id === im.id || picked.includes(x.id)).map((x) => x.id))}
                    className={cn("relative h-16 w-24 overflow-hidden rounded-md ring-2 transition disabled:opacity-40", on ? "ring-ink" : "ring-transparent opacity-55 hover:opacity-90")}>
                    <img src={im.thumb ?? im.src} alt="" className="h-full w-full object-cover" />
                    {on && <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-ink text-2xs font-semibold text-white">{picked.indexOf(im.id) + 1}</span>}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.reel.language} htmlFor="reel-lang">
                <Select id="reel-lang" value={lang} disabled={busy} onChange={(e) => { setLang(e.target.value as Lang); setEdited(false); }}>
                  <option value="hy">Հայերեն</option><option value="ru">Русский</option><option value="en">English</option>
                </Select>
              </Field>
              <Field label={t.reel.agent} htmlFor="reel-agent">
                <Select id="reel-agent" value={agentId} disabled={busy} onChange={(e) => { setAgentId(e.target.value); setEdited(false); }}>
                  <option value="">{t.reel.noAgent}</option>
                  {db.agents.filter((a) => a.active).map((a) => <option key={a.id} value={a.id}>{tx(a.name)}</option>)}
                </Select>
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader title={t.reel.voice} icon="mic" />
            <div role="radiogroup" aria-label={t.reel.voice} className="grid items-start gap-2 sm:grid-cols-2">
              {(["none", "record", "upload"] as Voice[]).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={voice === v} disabled={busy} onClick={() => pickVoice(v)}
                  className={cn("press flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors", voice === v ? "border-ink bg-ink text-white" : "border-line-2 hover:bg-subtle")}>
                  <Icon name={v === "none" ? "x" : v === "record" ? "mic" : "upload"} size={16} />
                  {v === "none" ? t.reel.voiceNone : v === "record" ? t.reel.voiceRecord : t.reel.voiceUpload}
                </button>
              ))}
              {tts?.configured ? (
                <button type="button" role="radio" aria-checked={voice === "ai"} disabled={busy} onClick={() => pickVoice("ai")}
                  className={cn("press flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors", voice === "ai" ? "border-ink bg-ink text-white" : "border-line-2 hover:bg-subtle")}>
                  <Icon name="sparkles" size={16} />{t.reel.voiceAi}
                </button>
              ) : (
                <div role="radio" aria-checked={false} aria-disabled className="flex items-start gap-2 rounded-lg border border-dashed border-line-2 px-3 py-2.5 text-sm text-muted">
                  <Icon name="sparkles" size={16} className="mt-0.5 shrink-0" />
                  <span><span className="font-medium text-ink-2">{t.reel.voiceAi}</span><span className="mt-0.5 block text-xs">{tts ? t.reel.voiceAiNote : "…"}</span></span>
                </div>
              )}
            </div>

            <div className="mt-4">
              <Field label={t.reel.script} hint={t.reel.scriptHint} htmlFor="reel-script">
                <Textarea id="reel-script" rows={5} value={script} disabled={busy} onChange={(e) => { setScript(e.target.value); setEdited(true); }} className={cn("text-base leading-relaxed", recSec !== null && "ring-2 ring-bad/30")} />
              </Field>
            </div>

            {voice === "record" && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {recSec === null ? (
                  <Button variant={audio ? "secondary" : "primary"} icon="mic" onClick={startMic} disabled={busy}>{audio ? t.reel.reRecord : t.reel.record}</Button>
                ) : (
                  <>
                    <Button variant="danger" icon="stop" onClick={stopMic}>{t.reel.stopRecording}</Button>
                    <span className="tnum inline-flex items-center gap-2 text-sm text-bad" aria-live="polite"><span className="size-2 animate-pulse rounded-full bg-bad" />{t.reel.recording} {recSec} s</span>
                  </>
                )}
              </div>
            )}
            {voice === "ai" && tts?.configured && (
              <div className="mt-3 space-y-2">
                <div className="flex flex-wrap items-end gap-2">
                  {tts.voices.length > 1 && (
                    <Field label={t.reel.aiVoice} htmlFor="reel-tts-voice" className="min-w-48">
                      <Select id="reel-tts-voice" value={ttsVoice} disabled={busy || speaking} onChange={(e) => { setTtsVoice(e.target.value); setAudio(null); }}>
                        <optgroup label={t.reel.aiStandard}>
                          {tts.voices.filter((v) => !v.library).map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                        </optgroup>
                        {tts.voices.some((v) => v.library) && (
                          <optgroup label={t.reel.aiLibrary}>
                            {tts.voices.filter((v) => v.library).map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                          </optgroup>
                        )}
                      </Select>
                    </Field>
                  )}
                  <Button variant={audio ? "secondary" : "primary"} icon="sparkles" onClick={speak} disabled={busy || speaking || !script.trim()}>
                    {speaking ? t.reel.aiGenerating : audio ? t.reel.aiRegenerate : t.reel.aiGenerate}
                  </Button>
                </div>
                {audio && audio.text !== script && <p className="text-xs text-warn">{t.reel.aiStale}</p>}
                <p className="text-xs text-muted">{t.reel.aiNote}</p>
              </div>
            )}
            {voice === "upload" && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className={cn("press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-line-2 bg-surface px-3.5 text-base font-medium shadow-xs hover:bg-subtle", busy && "pointer-events-none opacity-45")}>
                  <Icon name="upload" size={16} />{t.reel.upload}
                  <input type="file" accept="audio/*" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) decode(file); e.target.value = ""; }} />
                </label>
                <span className="text-xs text-muted">{t.reel.uploadHint}</span>
              </div>
            )}
            {voice !== "none" && audio && recSec === null && (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-subtle px-3 py-2">
                <Badge tone="ok" icon="check">{t.reel.audioReady(Math.round(audio.dur))}</Badge>
                <audio controls src={audio.url} className="h-9 max-w-full" />
              </div>
            )}
            {audioError && <p role="alert" className="mt-2 text-sm text-bad">{audioError}</p>}
          </Card>

          <Card>
            {!supported ? <p role="alert" className="text-sm text-warn">{t.reel.unsupported}</p> : (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="accent" icon="film" onClick={make} disabled={busy || playing || !assets?.photos.length || recSec !== null || (voice !== "none" && !audio)}>{t.reel.make}</Button>
                  {busy && <Button variant="ghost" icon="x" onClick={() => { cancel.current.cancelled = true; }}>{t.reel.cancel}</Button>}
                  <span className="text-xs text-muted">{t.reel.local}</span>
                </div>
                {busy && (
                  <div className="mt-4" aria-live="polite">
                    <p className="mb-2 text-sm text-ink-2">{t.reel.making}</p>
                    <div className="h-2 overflow-hidden rounded-full bg-subtle"><div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${Math.round((progress ?? 0) * 100)}%` }} /></div>
                  </div>
                )}
                {failed && <p role="alert" className="mt-3 text-sm text-bad">{t.reel.failed}</p>}
                {result && (
                  <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-4">
                    <video src={result.url} controls playsInline className="aspect-[9/16] w-40 rounded-lg bg-ink" />
                    <div className="min-w-0 flex-1 basis-56">
                      <p className="flex items-center gap-1.5 font-medium text-ok"><Icon name="check" size={16} />{t.reel.done}</p>
                      <p className="mt-1 text-sm text-muted">{result.ext !== "mp4" ? t.reel.formatWebm : result.aac || !result.voiced ? t.reel.formatMp4 : t.reel.formatMp4Opus}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a href={result.url} download={fileName} className="press inline-flex h-9 items-center gap-1.5 rounded-md bg-ink px-3.5 text-base font-medium text-white shadow-xs hover:bg-ink-2"><Icon name="download" size={16} />{t.reel.download}</a>
                        {canShare && <Button icon="send" onClick={share}>{t.reel.share}</Button>}
                      </div>
                      <p className="mt-2 text-xs text-muted">{fileName}</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </Card>
          {uiLang !== lang && <p className="text-xs text-muted">{t.reel.language}: {DICTS[lang].langName}</p>}
        </div>
      </div>
    </div>
  );
}
