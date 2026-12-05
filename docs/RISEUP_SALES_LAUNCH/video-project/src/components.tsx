import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import assets from "./generated/assets.json";
import timeline from "./timeline.json";

export const INK = "#0d0e10";
export const ACCENT = "#f2651c";
export const FONT = 'Inter, "Noto Sans Armenian", "DejaVu Sans", Arial, sans-serif';

const available = new Set<string>(assets.files);
export const hasAsset = (p?: string) => !!p && available.has(p);

export type Clip = {
  src: string;
  dur: number;
  kind: "ai" | "ui" | "ui-mobile";
  startFrom?: number;
  fallback?: string;
  optional?: boolean;
  dim?: number;
  overlay?: "logo" | "closing" | "hook" | "cta-reel";
};

const fade = (frame: number, total: number, len = 8) =>
  interpolate(frame, [0, len, total - len, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Dark charcoal backdrop with a restrained orange glow. Coded, not footage. */
export const Backdrop: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 60) * 4;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill
        style={{
          background: vertical
            ? `radial-gradient(ellipse 80% 40% at 50% ${78 + drift}%, rgba(242,101,28,.28), transparent 70%)`
            : `radial-gradient(ellipse 50% 60% at ${82 + drift}% 110%, rgba(242,101,28,.30), transparent 70%)`,
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,.03), transparent 40%)" }} />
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

const Media: React.FC<{ src: string; startFrom?: number; zoom?: boolean; fit?: "cover" | "contain" }> = ({ src, startFrom, zoom, fit = "cover" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const scale = zoom ? interpolate(frame, [0, durationInFrames], [1, 1.08], { easing: Easing.inOut(Easing.ease) }) : 1;
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: fit, objectPosition: "top left", transform: `scale(${scale})`, transformOrigin: "30% 20%" };
  if (/\.(png|jpe?g|webp)$/i.test(src)) return <Img src={staticFile(src)} style={style} />;
  return <OffthreadVideo src={staticFile(src)} startFrom={Math.round((startFrom ?? 0) * fps)} muted style={style} />;
};

/** Desktop UI recording framed as a floating window on the dark backdrop. */
const UiWindow: React.FC<{ src: string; startFrom?: number }> = ({ src, startFrom }) => {
  const { width, height } = useVideoConfig();
  // Leave the bottom band free for subtitles and the honesty tag.
  const h = height * 0.78;
  const w = Math.min(width * 0.86, h * 1.6);
  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: (width - w) / 2,
          top: height * 0.05,
          width: w,
          height: h,
          borderRadius: 24,
          overflow: "hidden",
          boxShadow: "0 40px 120px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08)",
          background: "#f6f6f4",
        }}
      >
        <Media src={src} startFrom={startFrom} zoom />
      </div>
    </AbsoluteFill>
  );
};

/** Mobile UI recording (390×844) inside a simple phone outline for the Reel. */
const PhoneFrame: React.FC<{ src: string; startFrom?: number }> = ({ src, startFrom }) => {
  const { width, height } = useVideoConfig();
  const w = width * 0.74;
  const h = w * (844 / 390);
  return (
    <AbsoluteFill>
      <Backdrop vertical />
      <div
        style={{
          position: "absolute",
          left: (width - w) / 2,
          top: (height - h) / 2 - 40,
          width: w,
          height: h,
          borderRadius: 64,
          padding: 14,
          background: "#1c1d21",
          boxShadow: "0 40px 120px rgba(0,0,0,.6), 0 0 0 2px rgba(255,255,255,.08)",
        }}
      >
        <div style={{ width: "100%", height: "100%", borderRadius: 52, overflow: "hidden", background: "#f6f6f4" }}>
          <Media src={src} startFrom={startFrom} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ClipView: React.FC<{ clip: Clip; vertical?: boolean }> = ({ clip, vertical }) => {
  const { durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const src = hasAsset(clip.src) ? clip.src : hasAsset(clip.fallback) ? clip.fallback! : null;
  let body: React.ReactNode;
  if (!src) body = clip.optional ? <Backdrop vertical={vertical} /> : <MissingSlate path={clip.src} kind={clip.kind === "ai" ? "AI B-roll" : "Screen recording"} />;
  else if (clip.kind === "ui") body = <UiWindow src={src} startFrom={src === clip.src ? clip.startFrom : undefined} />;
  else if (clip.kind === "ui-mobile") body = <PhoneFrame src={src} startFrom={clip.startFrom} />;
  else body = <Media src={src} startFrom={clip.startFrom} />;
  return (
    <AbsoluteFill style={{ opacity: fade(frame, durationInFrames, 6), background: INK }}>
      {body}
      {clip.dim ? <AbsoluteFill style={{ background: `rgba(13,14,16,${clip.dim})` }} /> : null}
    </AbsoluteFill>
  );
};

export const Mark: React.FC<{ size: number; draw?: number }> = ({ size, draw = 1 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: "#1c1d21", display: "grid", placeItems: "center", boxShadow: "0 0 0 1px rgba(255,255,255,.08)" }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
      <path d="M5 18 12 6l7 12" fill="none" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    </svg>
  </div>
);

export const Lockup: React.FC<{ scale?: number; draw?: number }> = ({ scale = 1, draw = 1 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 28 * scale, fontFamily: FONT }}>
    <Mark size={120 * scale} draw={draw} />
    <div style={{ color: "#fff", lineHeight: 1.05 }}>
      <div style={{ fontSize: 64 * scale, fontWeight: 800, letterSpacing: ".14em" }}>RISEUP</div>
      <div style={{ fontSize: 40 * scale, fontWeight: 500, color: "#c9ccd2" }}>Revenue Desk</div>
    </div>
  </div>
);

export const LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(frame, [0, 24], [0.92, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const draw = interpolate(frame, [4, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: fade(frame, durationInFrames, 10) }}>
      <div style={{ transform: `scale(${s})` }}>
        <Lockup draw={draw} />
      </div>
    </AbsoluteFill>
  );
};

const contactLine = () => [timeline.contact.phone, timeline.contact.email, timeline.contact.site].filter(Boolean).join("   ·   ");

export const ClosingCard: React.FC = () => {
  const frame = useCurrentFrame();
  const appear = (d: number) => ({
    opacity: interpolate(frame, [d, d + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    transform: `translateY(${interpolate(frame, [d, d + 15], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
  });
  const contact = contactLine();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, textAlign: "center" }}>
      <div style={appear(0)}>
        <Lockup scale={0.8} draw={interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" })} />
      </div>
      <div style={{ ...appear(40), color: "#fff", fontSize: 58, fontWeight: 700, lineHeight: 1.2, maxWidth: 1400, marginTop: 64 }}>
        Դարձրեք ձեր գործակալության աշխատանքը ավելի <span style={{ color: ACCENT }}>կազմակերպված և վերահսկելի</span>
      </div>
      <div style={{ ...appear(150), marginTop: 56, background: ACCENT, color: "#fff", fontWeight: 700, fontSize: 34, padding: "22px 44px", borderRadius: 18 }}>
        Գրանցվեք անհատական ցուցադրության համար
      </div>
      {contact ? <div style={{ ...appear(170), marginTop: 36, color: "#c9ccd2", fontSize: 28 }}>{contact}</div> : null}
    </AbsoluteFill>
  );
};

export const HookText: React.FC = () => {
  const frame = useCurrentFrame();
  const words = "Եթե ձեր լավագույն գործակալը վաղը հեռանա, նրա հեռախոսի մեջ քանի՞ ձեր հաճախորդ կմնա".split(" ");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 80px", fontFamily: FONT }}>
      <div style={{ color: "#fff", fontSize: 76, fontWeight: 800, lineHeight: 1.18, textAlign: "center" }}>
        {words.map((w, i) => (
          <span key={i} style={{ opacity: i < 3 ? 1 : interpolate(frame, [i * 3, i * 3 + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), color: w.startsWith("հեռանա") ? ACCENT : "#fff" }}>
            {w}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const ReelCta: React.FC = () => {
  const frame = useCurrentFrame();
  const appear = (d: number) => ({ opacity: interpolate(frame, [d, d + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) });
  const contact = contactLine();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 90px", fontFamily: FONT, textAlign: "center" }}>
      <div style={appear(0)}>
        <Lockup scale={0.75} draw={interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" })} />
      </div>
      <div style={{ ...appear(45), color: "#fff", fontSize: 64, fontWeight: 800, lineHeight: 1.2, marginTop: 80 }}>
        Ձեր հաճախորդները, գույքերն ու գործարքները՝ <span style={{ color: ACCENT }}>մեկ համակարգում</span>
      </div>
      <div style={{ ...appear(150), marginTop: 70, background: ACCENT, color: "#fff", fontWeight: 800, fontSize: 48, padding: "26px 52px", borderRadius: 22 }}>
        Գրեք մեզ «ԴԵՄՈ»
      </div>
      {contact ? <div style={{ ...appear(160), marginTop: 36, color: "#c9ccd2", fontSize: 30 }}>{contact}</div> : null}
      <div style={{ ...appear(30), position: "absolute", bottom: 340, color: "#a3a6ad", fontSize: 28 }}>Վաղ հասանելիություն · պիլոտային ծրագիր</div>
    </AbsoluteFill>
  );
};

export const SceneTitle: React.FC<{ text: string; vertical?: boolean }> = ({ text, vertical }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "flex-start", padding: vertical ? "280px 70px" : "90px 150px", fontFamily: FONT, opacity: fade(frame, durationInFrames, 8) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(13,14,16,.86)", padding: "14px 26px 14px 18px", borderRadius: 16, boxShadow: "0 12px 40px rgba(0,0,0,.35)" }}>
        <div style={{ width: 8, height: 40, background: ACCENT, borderRadius: 4 }} />
        <div style={{ color: "#fff", fontSize: vertical ? 56 : 46, fontWeight: 700 }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

export const HonestyTag: React.FC<{ text: string; vertical?: boolean }> = ({ text, vertical }) => (
  <div style={{ position: "absolute", right: vertical ? 60 : 48, bottom: vertical ? 300 : 36, fontFamily: FONT, fontSize: vertical ? 24 : 20, color: "rgba(255,255,255,.7)", background: "rgba(13,14,16,.55)", padding: "8px 16px", borderRadius: 10 }}>
    {text}
  </div>
);

/** Subtitles are hidden while a full-screen text overlay (hook, closing card, CTA) already shows the words. */
export const Subtitles: React.FC<{ cues: { start: number; end: number; text: string }[]; vertical?: boolean; hidden: [number, number][] }> = ({ cues, vertical, hidden }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cue = hidden.some(([a, b]) => t >= a && t < b) ? undefined : cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: vertical ? 420 : 64, fontFamily: FONT }}>
      <div style={{ maxWidth: vertical ? 920 : 1500, textAlign: "center", color: "#fff", fontSize: vertical ? 44 : 38, fontWeight: 600, lineHeight: 1.3, background: "rgba(13,14,16,.62)", padding: "10px 24px", borderRadius: 12, whiteSpace: "pre-line" }}>
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};
