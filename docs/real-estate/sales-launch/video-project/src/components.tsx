import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import assets from "./generated/assets.json";
import timeline from "./timeline.json";
import logoPatch from "./logo-patch.json";

export const INK = "#0d0e10";
export const ACCENT = "#ff5c16";
export const FONT = 'Inter, "Noto Sans Armenian", sans-serif';
const LOGO = "logos/riseup-r-on-dark.png";
const LOGO_ON_LIGHT = "logos/riseup-r-on-light.png";
const LOGO_RATIO = 607 / 541;

// The app's own fonts (Inter + Noto Sans Armenian), so the video matches the product.
const fontHandle = delayRender("Loading fonts");
Promise.all(
  [
    ["Inter", "fonts/inter-latin-100-900.woff2"],
    ["Noto Sans Armenian", "fonts/noto-sans-armenian-armenian-100-900.woff2"],
  ].map(([family, file]) => new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight: "100 900" }).load()),
)
  .then((faces) => {
    faces.forEach((f) => document.fonts.add(f));
    continueRender(fontHandle);
  })
  .catch(() => continueRender(fontHandle));

const available = new Set<string>(assets.files);
export const hasAsset = (p?: string) => !!p && available.has(p);

export type Clip = {
  src: string;
  dur: number;
  kind: "ai" | "ui" | "ui-mobile";
  startFrom?: number;
  rate?: number;
  fallback?: string;
  optional?: boolean;
  dim?: number;
  cut?: boolean;
  label?: string;
  overlay?: "logo" | "closing" | "hook" | "cta-reel";
  overlayTimes?: number[];
  /** hook overlay: on-screen lines, words drawn in the accent colour, words of line 1 shown from frame 0 */
  lines?: string[];
  hot?: string[];
  lead?: number;
  size?: number;
  /** cta-reel overlay: headline; the part after "՝" is drawn in the accent colour */
  tagline?: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const appear = (frame: number, at: number, len = 14, dy = 18) => ({
  opacity: interpolate(frame, [at, at + len], [0, 1], clamp),
  transform: `translateY(${interpolate(frame, [at, at + len], [dy, 0], { ...clamp, easing: ease })}px)`,
});

/** Dark charcoal backdrop with a restrained orange glow. Coded, not footage. */
export const Backdrop: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 70) * 4;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill
        style={{
          background: vertical
            ? `radial-gradient(ellipse 90% 45% at 50% ${85 + drift}%, rgba(255,92,22,.22), transparent 70%)`
            : `radial-gradient(ellipse 55% 70% at ${85 + drift}% 115%, rgba(255,92,22,.22), transparent 70%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 50% at 20% 0%, rgba(255,255,255,.05), transparent 70%)" }} />
    </AbsoluteFill>
  );
};

/** Shown in place of any missing asset, so a draft render can never pass for a final one. */
export const MissingSlate: React.FC<{ path: string; kind: string }> = ({ path, kind }) => (
  <AbsoluteFill style={{ background: "#1a0d0d", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
    <div style={{ border: "4px dashed #e5484d", borderRadius: 24, padding: "40px 56px", maxWidth: "80%", textAlign: "center" }}>
      <div style={{ color: "#e5484d", fontSize: 56, fontWeight: 800, letterSpacing: ".08em" }}>MISSING</div>
      <div style={{ color: "#f3d0d0", fontSize: 28, marginTop: 12 }}>{kind}</div>
      <div style={{ color: "#fff", fontSize: 26, marginTop: 20, fontFamily: "monospace", wordBreak: "break-all" }}>video-assets/{path}</div>
    </div>
  </AbsoluteFill>
);

const isImage = (src: string) => /\.(png|jpe?g|webp)$/i.test(src);

/** Full-frame AI footage with a slow push-in. */
const Footage: React.FC<{ src: string; startFrom?: number; rate?: number }> = ({ src, startFrom, rate }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` };
  if (isImage(src)) return <Img src={staticFile(src)} style={style} />;
  return <OffthreadVideo src={staticFile(src)} startFrom={Math.round((startFrom ?? 0) * fps)} playbackRate={rate ?? 1} muted style={style} />;
};

type Patch = { width: number; height: number; fps: number; mark: number[]; crop: number[]; dimLogo: boolean; bg: number[][] };
const patches = logoPatch as Record<string, Patch>;

/**
 * A screen recording laid out in its own pixel space (so the logo patch lines up),
 * trimmed by `crop`, then scaled to fill `width`×`height`.
 * The recordings predate the real logo in the app: the old mark is covered with the real one.
 */
const Recording: React.FC<{ src: string; startFrom?: number; rate?: number; width: number; height: number; zoom?: boolean }> = ({ src, startFrom = 0, rate = 1, width, height, zoom }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = patches[src];
  if (!p) return <Footage src={src} startFrom={startFrom} rate={rate} />;
  const [cl, ct, cr, cb] = p.crop;
  const cw = p.width - cl - cr;
  const ch = p.height - ct - cb;
  const z = zoom ? interpolate(frame, [0, durationInFrames], [1, 1.035]) : 1;
  const s = Math.max(width / cw, height / ch) * z;
  const srcFrame = Math.min(p.bg.length - 1, Math.round(startFrom * p.fps + (frame / fps) * rate * p.fps));
  const bg = p.bg[srcFrame];
  const k = p.dimLogo ? Math.min(1, (bg[0] + bg[1] + bg[2]) / 3 / 255) : 1;
  const [mx, my, mw, mh] = p.mark;
  const lw = Math.min(mw, mh * LOGO_RATIO);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: (width - cw * s) / 2, top: 0, width: cw, height: ch, transform: `scale(${s})`, transformOrigin: "0 0", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -cl, top: -ct, width: p.width, height: p.height }}>
          {isImage(src) ? (
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%" }} />
          ) : (
            <OffthreadVideo src={staticFile(src)} startFrom={Math.round(startFrom * fps)} playbackRate={rate} muted style={{ width: "100%", height: "100%" }} />
          )}
          <div style={{ position: "absolute", left: mx - 2, top: my - 2, width: mw + 4, height: mh + 4, background: `rgb(${bg.join(",")})`, display: "grid", placeItems: "center" }}>
            <Img src={staticFile(LOGO_ON_LIGHT)} style={{ width: lw, height: lw / LOGO_RATIO, filter: k < 0.99 ? `brightness(${k})` : undefined }} />
          </div>
        </div>
      </div>
    </div>
  );
};

/** Desktop recording as a floating window on the dark backdrop. */
const UiWindow: React.FC<{ clip: Clip; src: string }> = ({ clip, src }) => {
  const { width, height } = useVideoConfig();
  const p = patches[src];
  const ratio = p ? (p.width - p.crop[0] - p.crop[2]) / (p.height - p.crop[1] - p.crop[3]) : 1.6;
  const bar = 34;
  const h = height * 0.78;
  const w = (h - bar) * ratio;
  const left = (width - w) / 2;
  const top = height * 0.045;
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left, top, width: w, height: h, borderRadius: 18, overflow: "hidden", background: "#f6f6f4", boxShadow: "0 50px 140px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.10)" }}>
        <div style={{ height: bar, background: "#1c1d21", display: "flex", alignItems: "center", gap: 9, paddingLeft: 16 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.9 }} />
          ))}
        </div>
        <div style={{ position: "relative", width: w, height: h - bar }}>
          {p ? <Recording src={src} startFrom={src === clip.src ? clip.startFrom : 0} rate={clip.rate} width={w} height={h - bar} zoom /> : <Footage src={src} />}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PHONE = { width: 580, top: 345 };

/** Mobile recording inside a phone outline for the Reel. */
const PhoneFrame: React.FC<{ clip: Clip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const p = patches[clip.src];
  const ratio = p ? (p.width - p.crop[0] - p.crop[2]) / (p.height - p.crop[1] - p.crop[3]) : 390 / 844;
  const bezel = 14;
  const w = PHONE.width;
  const innerW = w - bezel * 2;
  const innerH = innerW / ratio;
  const rise = interpolate(frame, [0, 10], [14, 0], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Backdrop vertical />
      <div style={{ position: "absolute", left: (width - w) / 2, top: PHONE.top + rise, width: w, height: innerH + bezel * 2, borderRadius: 70, padding: bezel, background: "#1c1d21", boxShadow: "0 50px 140px rgba(0,0,0,.65), 0 0 0 2px rgba(255,255,255,.10)" }}>
        <div style={{ position: "relative", width: innerW, height: innerH, borderRadius: 56, overflow: "hidden", background: "#f6f6f4" }}>
          <Recording src={clip.src} startFrom={clip.startFrom} rate={clip.rate} width={innerW} height={innerH} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ClipView: React.FC<{ clip: Clip; vertical?: boolean; fadeIn: number }> = ({ clip, vertical, fadeIn }) => {
  const frame = useCurrentFrame();
  const src = hasAsset(clip.src) ? clip.src : hasAsset(clip.fallback) ? clip.fallback! : null;
  let body: React.ReactNode;
  if (!src) body = clip.optional ? <Backdrop vertical={vertical} /> : <MissingSlate path={clip.src} kind={clip.kind === "ai" ? "AI B-roll" : "Screen recording"} />;
  else if (clip.kind === "ui") body = <UiWindow clip={clip} src={src} />;
  else if (clip.kind === "ui-mobile") body = <PhoneFrame clip={clip} />;
  else body = <Footage src={src} startFrom={clip.startFrom} rate={clip.rate} />;
  const opacity = fadeIn > 0 ? interpolate(frame, [0, fadeIn], [0, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{ opacity, background: INK }}>
      {body}
      {clip.dim ? <AbsoluteFill style={{ background: `rgba(13,14,16,${clip.dim})` }} /> : null}
    </AbsoluteFill>
  );
};

/** The RISEUP lockup: real logo + wordmark. `p` 0→1 reveals the mark left to right (the arrow's direction). */
export const Lockup: React.FC<{ scale?: number; p?: number; text?: number }> = ({ scale = 1, p = 1, text = 1 }) => {
  const h = 150 * scale;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 * scale, fontFamily: FONT }}>
      <Img src={staticFile(LOGO)} style={{ height: h, width: h * LOGO_RATIO, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }} />
      <div style={{ color: "#fff", lineHeight: 1.04, opacity: text, transform: `translateX(${(1 - text) * -16}px)` }}>
        <div style={{ fontSize: 72 * scale, fontWeight: 800, letterSpacing: ".12em" }}>RISEUP</div>
        <div style={{ fontSize: 42 * scale, fontWeight: 500, color: "#c9ccd2", letterSpacing: ".01em" }}>Revenue Desk</div>
      </div>
    </div>
  );
};

export const LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(frame, [0, 40], [0.94, 1], { ...clamp, easing: ease });
  const p = interpolate(frame, [2, 24], [0, 1], { ...clamp, easing: ease });
  const text = interpolate(frame, [16, 34], [0, 1], clamp);
  const out = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `scale(${s})` }}>
        <Lockup p={p} text={text} />
      </div>
    </AbsoluteFill>
  );
};

const contactLine = () => [timeline.contact.phone, timeline.contact.email, timeline.contact.site].filter(Boolean).join("   ·   ");

export const ClosingCard: React.FC<{ times?: number[] }> = ({ times = [2.4, 7.1] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [tagAt, ctaAt] = times.map((t) => t * fps);
  const contact = contactLine();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, textAlign: "center" }}>
      <div style={appear(frame, 0, 20)}>
        <Lockup scale={0.78} p={interpolate(frame, [2, 24], [0, 1], { ...clamp, easing: ease })} text={interpolate(frame, [14, 30], [0, 1], clamp)} />
      </div>
      <div style={{ ...appear(frame, tagAt, 16), color: "#fff", fontSize: 60, fontWeight: 700, lineHeight: 1.22, maxWidth: 1400, marginTop: 70 }}>
        Դարձրեք ձեր գործակալության աշխատանքը ավելի <span style={{ color: ACCENT }}>կազմակերպված և վերահսկելի</span>
      </div>
      <div style={{ ...appear(frame, ctaAt, 14), marginTop: 60, background: ACCENT, color: "#fff", fontWeight: 700, fontSize: 36, padding: "24px 48px", borderRadius: 18, boxShadow: "0 18px 50px rgba(255,92,22,.35)" }}>
        Գրանցվեք անհատական ցուցադրության համար
      </div>
      {contact ? <div style={{ ...appear(frame, ctaAt + 8, 14), marginTop: 36, color: "#c9ccd2", fontSize: 30 }}>{contact}</div> : null}
    </AbsoluteFill>
  );
};

const HOOK = ["Եթե ձեր լավագույն գործակալը վաղը հեռանա…", "նրա հեռախոսի մեջ քանի՞ հաճախորդ կմնա։"];
const HOOK_HOT = ["հեռանա", "քանի"];

/** Hook: on screen from frame 1, words follow the voice. `times` holds a [start, end] pair per line. */
export const HookText: React.FC<{ times?: number[]; lines?: string[]; hot?: string[]; lead?: number; size?: number }> = ({ times = [0.1, 2.9, 3.35, 5.85], lines = HOOK, hot: hotWords = HOOK_HOT, lead = 2, size = 78 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const parts = lines.map((line, li) => {
    const words = line.split(" ");
    const [a, b] = [times[li * 2], times[li * 2 + 1]];
    return words.map((w, wi) => {
      const at = li === 0 && wi < lead ? -1 : a + ((b - a) * wi) / words.length;
      const o = interpolate(t, [at, at + 0.18], [0.18, 1], clamp);
      const hot = hotWords.some((h) => w.startsWith(h));
      return (
        <span key={`${li}-${wi}`} style={{ opacity: o, color: hot ? ACCENT : "#fff" }}>
          {w}{" "}
        </span>
      );
    });
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 80px", fontFamily: FONT }}>
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.2, textAlign: "center", textShadow: "0 6px 40px rgba(0,0,0,.6)", letterSpacing: "-.005em" }}>
        {parts.map((p, i) => (
          <div key={i} style={{ marginTop: i ? 26 : 0, whiteSpace: size !== 78 ? "nowrap" : undefined }}>{p}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const ReelCta: React.FC<{ times?: number[]; tagline?: string }> = ({ times = [2.1, 6.0], tagline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [tagAt, ctaAt] = times.map((t) => t * fps);
  const contact = contactLine();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 90px", fontFamily: FONT, textAlign: "center" }}>
      <div style={appear(frame, 0, 20)}>
        <Lockup scale={0.72} p={interpolate(frame, [2, 24], [0, 1], { ...clamp, easing: ease })} text={interpolate(frame, [14, 30], [0, 1], clamp)} />
      </div>
      <div style={{ ...appear(frame, tagAt, 16), color: "#fff", fontSize: 66, fontWeight: 800, lineHeight: 1.2, marginTop: 90 }}>
        {tagline ? (
          <>
            {tagline.split("՝")[0]}՝ <span style={{ color: ACCENT }}>{tagline.split("՝")[1]}</span>
          </>
        ) : (
          <>
            Ձեր հաճախորդները, գույքերն ու գործարքները՝ <span style={{ color: ACCENT }}>մեկ համակարգում</span>
          </>
        )}
      </div>
      <div style={{ ...appear(frame, ctaAt, 14), marginTop: 80, background: ACCENT, color: "#fff", fontWeight: 800, fontSize: 52, padding: "28px 56px", borderRadius: 24, boxShadow: "0 18px 50px rgba(255,92,22,.35)" }}>
        Գրեք մեզ «ԴԵՄՈ»
      </div>
      {contact ? <div style={{ ...appear(frame, ctaAt + 8, 14), marginTop: 36, color: "#c9ccd2", fontSize: 32 }}>{contact}</div> : null}
      <div style={{ ...appear(frame, 20, 14, 0), position: "absolute", bottom: 360, color: "#a3a6ad", fontSize: 28 }}>Վաղ հասանելիություն · պիլոտային ծրագիր</div>
    </AbsoluteFill>
  );
};

/** Big centred statement (replaces the subtitle while on screen). */
export const Statement: React.FC<{ text: string; logo?: boolean }> = ({ text, logo }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const [head, tail] = text.split("՝");
  const out = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, opacity: out }}>
      <div style={{ color: "#fff", fontSize: 76, fontWeight: 800, textAlign: "center", lineHeight: 1.2, textShadow: "0 6px 40px rgba(0,0,0,.7)" }}>
        {logo ? (
          <div style={{ ...appear(frame, 0, 18), display: "flex", justifyContent: "center", marginBottom: 90 }}>
            <Lockup scale={0.62} p={interpolate(frame, [2, 24], [0, 1], { ...clamp, easing: ease })} text={interpolate(frame, [14, 30], [0, 1], clamp)} />
          </div>
        ) : null}
        <div style={appear(frame, logo ? 16 : 0, 16)}>{head}՝</div>
        <div style={{ ...appear(frame, logo ? 30 : 14, 16), color: ACCENT }}>{tail}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Section label: lower-left inside the UI window (demo) or above the phone (Reel). */
export const SceneTitle: React.FC<{ text: string; vertical?: boolean }> = ({ text, vertical }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const opacity = interpolate(frame, [0, 8, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], clamp);
  const x = interpolate(frame, [0, 14], [-14, 0], { ...clamp, easing: ease });
  const pill = (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: "rgba(13,14,16,.9)", padding: vertical ? "16px 30px 16px 22px" : "14px 28px 14px 20px", borderRadius: 16, boxShadow: "0 12px 40px rgba(0,0,0,.35)", transform: `translateX(${x}px)` }}>
      <div style={{ width: 8, height: vertical ? 44 : 38, background: ACCENT, borderRadius: 4 }} />
      <div style={{ color: "#fff", fontSize: vertical ? 50 : 42, fontWeight: 700 }}>{text}</div>
    </div>
  );
  if (vertical)
    return <AbsoluteFill style={{ alignItems: "center", paddingTop: 186, fontFamily: FONT, opacity }}>{pill}</AbsoluteFill>;
  const h = height * 0.78;
  const top = height * 0.045;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity }}>
      <div style={{ position: "absolute", left: width * 0.155 + 24, top: top + h - 92 }}>{pill}</div>
    </AbsoluteFill>
  );
};

export const HonestyTag: React.FC<{ text: string; vertical?: boolean }> = ({ text, vertical }) => {
  const { width, height } = useVideoConfig();
  const style: React.CSSProperties = vertical
    ? { position: "absolute", left: 0, right: 0, top: 286, textAlign: "center" }
    : { position: "absolute", right: width * 0.155 + 20, top: height * 0.045 + height * 0.78 - 54 };
  return (
    <div style={{ ...style, fontFamily: FONT }}>
      <span style={{ fontSize: vertical ? 24 : 19, color: "rgba(255,255,255,.82)", background: "rgba(13,14,16,.72)", padding: "7px 15px", borderRadius: 10 }}>{text}</span>
    </div>
  );
};

export type Cue = { start: number; end: number; text: string };

/** Subtitles are hidden while a full-screen text overlay already shows the words. */
export const Subtitles: React.FC<{ cues: Cue[]; vertical?: boolean; hidden: [number, number][] }> = ({ cues, vertical, hidden }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (hidden.some(([a, b]) => t >= a && t < b)) return null;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const o = interpolate(t, [cue.start, cue.start + 0.12, cue.end - 0.1, cue.end], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: vertical ? 470 : 46, fontFamily: FONT, opacity: o }}>
      <div style={{ maxWidth: vertical ? 940 : 1500, textAlign: "center", color: "#fff", fontSize: vertical ? 46 : 38, fontWeight: 600, lineHeight: 1.3, background: "rgba(13,14,16,.74)", padding: vertical ? "14px 28px" : "10px 26px", borderRadius: 14, whiteSpace: "pre-line" }}>
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};

/** Transition light from the AI transition clips, screened over the picture. */
export const Fx: React.FC<{ src: string; startFrom?: number; rate?: number; opacity?: number }> = ({ src, startFrom = 0, rate = 1, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const o = interpolate(frame, [0, 6, durationInFrames - 8, durationInFrames], [0, opacity, opacity, 0], clamp);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o }}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(startFrom * fps)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

/** Reel cover (1080×1920): headline in the 4:5 centre crop so it also reads in the profile grid. */
export const ReelCover: React.FC = () => (
  <AbsoluteFill style={{ background: INK, fontFamily: FONT }}>
    <Img src={staticFile("references/reel-cover-frame.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(13,14,16,.55) 0%, rgba(13,14,16,.78) 45%, rgba(13,14,16,.92) 100%)" }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 90px", textAlign: "center" }}>
      <div style={{ color: "#fff", fontSize: 92, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-.01em" }}>
        Քանի՞ հաճախորդ կմնա, եթե գործակալը <span style={{ color: ACCENT }}>հեռանա</span>
      </div>
      <div style={{ marginTop: 70 }}>
        <Lockup scale={0.6} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

/**
 * Ad countdown: a ring at the top that holds at 10, counts down from `start` to `end`,
 * then moves to the centre as a large "0" until `until`. Times are absolute seconds.
 */
export const Countdown: React.FC<{ start: number; end: number; until: number }> = ({ start, end, until }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  if (t >= until) return null;
  const total = end - start;
  const remaining = Math.max(0, Math.min(total, end - t));
  const n = Math.ceil(remaining - 1e-6);
  const p = remaining / total;
  const zoom = interpolate(t, [end, end + 0.25], [0, 1], { ...clamp, easing: ease });
  const r = 84;
  const c = 2 * Math.PI * r;
  const cy = interpolate(zoom, [0, 1], [380, 900]);
  const scale = interpolate(zoom, [0, 1], [1, 2.3]);
  const hot = n <= 3;
  const tick = t >= start && t < end ? 1 + 0.06 * Math.max(0, 1 - ((t - start) % 1) / 0.2) : 1;
  const out = interpolate(t, [until - 0.15, until], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: out }}>
      <AbsoluteFill style={{ background: INK, opacity: zoom }} />
      <div style={{ position: "absolute", left: width / 2 - 110, top: cy - 110, width: 220, height: 220, transform: `scale(${scale * tick})` }}>
        <svg width={220} height={220} style={{ position: "absolute", inset: 0 }}>
          <circle cx={110} cy={110} r={r} fill="rgba(13,14,16,.72)" stroke="rgba(255,255,255,.18)" strokeWidth={10} />
          <circle cx={110} cy={110} r={r} fill="none" stroke={ACCENT} strokeWidth={10} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 110 110)" />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: hot ? ACCENT : "#fff", fontSize: 92, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{n}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 506, textAlign: "center", color: "rgba(255,255,255,.75)", fontSize: 30, fontWeight: 600, letterSpacing: ".14em", opacity: 1 - zoom }}>ՎԱՅՐԿՅԱՆ</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", color: "#fff", fontSize: 64, fontWeight: 800, ...appear(frame, Math.round((end + 0.15) * fps), 10) }}>Ժամանակն ավարտվեց</div>
    </AbsoluteFill>
  );
};

/** Ad questions: numbered cards that appear with the voice; the current one is lit, the earlier ones dim. Times are relative to the scene. */
export const Questions: React.FC<{ items: string[]; at: number[]; until: number }> = ({ items, at, until }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const out = interpolate(t, [until - 0.2, until], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: "center", paddingTop: 640, opacity: out }}>
      {items.map((q, i) => {
        const shown = t >= at[i];
        const current = shown && (i === items.length - 1 || t < at[i + 1]);
        const a = appear(frame, Math.round(at[i] * fps), 12, 30);
        return (
          <div key={i} style={{ ...a, opacity: shown ? (a.opacity as number) * (current ? 1 : 0.5) : 0, width: 920, marginBottom: 34, display: "flex", alignItems: "center", gap: 30, background: current ? "rgba(13,14,16,.86)" : "rgba(13,14,16,.6)", borderRadius: 26, padding: "30px 36px", boxShadow: current ? "0 20px 60px rgba(0,0,0,.45), inset 0 0 0 2px rgba(255,92,22,.55)" : "none" }}>
            <div style={{ flex: "none", width: 84, height: 84, borderRadius: 42, background: current ? ACCENT : "rgba(255,255,255,.14)", color: "#fff", display: "grid", placeItems: "center", fontSize: 46, fontWeight: 800 }}>{i + 1}</div>
            <div style={{ color: "#fff", fontSize: 54, fontWeight: 750, lineHeight: 1.18 }}>{q}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export type Beat = {
  type: "title" | "stamp" | "bubble";
  at: number;
  dur: number;
  text?: string;
  lines?: string[];
  hot?: string[];
  /** title: when each line comes in (scene seconds); -1 = on screen from the first frame */
  times?: number[];
  sender?: string;
  time?: string;
  status?: string;
  statusAt?: number;
};

const spring = (frame: number, at: number, len: number) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });

/** Kinetic headline: lines rise in from a mask; words listed in `hot` are drawn in the accent colour. */
const BeatTitle: React.FC<{ beat: Beat; frame: number; fps: number }> = ({ beat, frame, fps }) => {
  const end = (beat.at + beat.dur) * fps;
  const out = interpolate(frame, [end - 8, end], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, opacity: out }}>
      {(beat.lines ?? []).map((line, i) => {
        const at = (beat.times?.[i] ?? beat.at) * fps;
        const p = at < 0 ? 1 : interpolate(frame, [at, at + 12], [0, 1], { ...clamp, easing: ease });
        return (
          <div key={i} style={{ overflow: "hidden", padding: "4px 20px" }}>
            <div style={{ transform: `translateY(${(1 - p) * 110}%)`, opacity: p, whiteSpace: "nowrap", color: "#fff", fontSize: 88, fontWeight: 800, lineHeight: 1.16, textShadow: "0 6px 40px rgba(0,0,0,.65)" }}>
              {line.split(" ").map((w, wi) => (
                <span key={wi} style={{ color: (beat.hot ?? []).some((h) => w.startsWith(h)) ? ACCENT : undefined }}>
                  {wi ? " " : ""}
                  {w}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** A rubber stamp that slams onto the picture. */
const BeatStamp: React.FC<{ beat: Beat; frame: number; fps: number }> = ({ beat, frame, fps }) => {
  const at = beat.at * fps;
  const end = (beat.at + beat.dur) * fps;
  const p = interpolate(frame, [at, at + 6], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const scale = interpolate(p, [0, 1], [2.4, 1]);
  const shake = frame >= at + 6 && frame < at + 12 ? Math.sin((frame - at) * 3) * 6 : 0;
  const flash = interpolate(frame, [at + 6, at + 14], [0.35, 0], clamp);
  const out = interpolate(frame, [end - 8, end], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, opacity: out }}>
      <AbsoluteFill style={{ background: "#fff", opacity: frame >= at + 6 ? flash : 0 }} />
      <div style={{ opacity: p, transform: `translate(${shake}px, ${shake / 2}px) rotate(-7deg) scale(${scale})`, border: `10px solid ${ACCENT}`, borderRadius: 28, padding: "26px 48px", background: "rgba(13,14,16,.55)", color: ACCENT, fontSize: 96, fontWeight: 900, letterSpacing: ".06em", whiteSpace: "nowrap", boxShadow: "0 30px 90px rgba(0,0,0,.5)" }}>
        {beat.text}
      </div>
    </AbsoluteFill>
  );
};

/** An incoming-message card (generic, no app branding); `status` shows later that nobody answered. */
const BeatBubble: React.FC<{ beat: Beat; frame: number; fps: number }> = ({ beat, frame, fps }) => {
  const at = beat.at * fps;
  const end = (beat.at + beat.dur) * fps;
  const p = spring(frame, at, 16);
  const out = interpolate(frame, [end - 8, end], [1, 0], clamp);
  const sAt = (beat.statusAt ?? 99) * fps;
  const s = spring(frame, sAt, 12);
  const dimCard = interpolate(frame, [sAt, sAt + 10], [1, 0.72], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", fontFamily: FONT, paddingTop: 430, opacity: out }}>
      <div style={{ width: 880, transform: `translateY(${(1 - p) * -160}px) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.4) * dimCard, background: "rgba(246,246,244,.94)", borderRadius: 40, padding: "30px 34px", boxShadow: "0 30px 90px rgba(0,0,0,.55)", display: "flex", gap: 26, alignItems: "flex-start" }}>
        <div style={{ flex: "none", width: 76, height: 76, borderRadius: 22, background: ACCENT, display: "grid", placeItems: "center" }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
          </svg>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#55585f", fontSize: 30, fontWeight: 600 }}>
            <span>{beat.sender}</span>
            <span>{beat.time}</span>
          </div>
          <div style={{ color: INK, fontSize: 42, fontWeight: 650, lineHeight: 1.25, marginTop: 8 }}>{beat.text}</div>
        </div>
      </div>
      {beat.status ? (
        <div style={{ marginTop: 26, opacity: s, transform: `scale(${0.7 + 0.3 * s})`, display: "flex", alignItems: "center", gap: 14, background: "rgba(13,14,16,.85)", border: "2px solid rgba(255,92,22,.7)", color: "#fff", fontSize: 36, fontWeight: 700, padding: "14px 28px", borderRadius: 999 }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="2.4" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {beat.status}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Scene-level kinetic beats (times are relative to the scene). */
export const Beats: React.FC<{ beats: Beat[] }> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {beats.map((b, i) => {
        const from = Math.max(0, b.at) * fps;
        const to = (b.at + b.dur) * fps;
        if (frame < from - (b.times?.some((x) => x < 0) ? from : 0) || frame >= to) return null;
        if (b.type === "stamp") return <BeatStamp key={i} beat={b} frame={frame} fps={fps} />;
        if (b.type === "bubble") return <BeatBubble key={i} beat={b} frame={frame} fps={fps} />;
        return <BeatTitle key={i} beat={b} frame={frame} fps={fps} />;
      })}
    </>
  );
};
