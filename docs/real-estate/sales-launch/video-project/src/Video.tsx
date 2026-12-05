import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import assets from "./generated/assets.json";
import timeline from "./timeline.json";
import { Beat, Beats, Clip, ClipView, ClosingCard, Countdown, Cue, Fx, Questions, HonestyTag, HookText, INK, LogoReveal, ReelCta, SceneTitle, Statement, Subtitles, hasAsset } from "./components";

export type VideoName = "demo" | "reel" | "adA" | "adB";
export type VideoProps = { video: VideoName; subtitles: boolean };

type Scene = {
  id: string;
  start: number;
  dur: number;
  vo: { src: string; at: number };
  cues: [number, number, string][];
  clips: Clip[];
  title?: { text: string; at: number; dur: number };
  statement?: { text: string; at: number; dur: number; logo?: boolean };
  questions?: { items: string[]; at: number[]; until: number };
  beats?: Beat[];
};
type Config = { width: number; height: number; honestyTag: string; fx?: { src: string; at: number; dur: number; startFrom?: number; rate?: number; opacity?: number }[]; scenes: Scene[]; countdown?: { start: number; end: number; until: number } };

const config = (name: VideoName) => timeline[name] as unknown as Config;

export const totalSeconds = (name: VideoName) => {
  const scenes = config(name).scenes;
  const last = scenes[scenes.length - 1];
  return last.start + last.dur;
};

/** All clips on one absolute timeline. Each clip runs `crossfade` past its end so the next can dissolve over it. */
const flatClips = (name: VideoName) =>
  config(name).scenes.flatMap((scene) => {
    let t = scene.start;
    return scene.clips.map((clip) => {
      const start = t;
      t += clip.dur;
      return { clip, start };
    });
  });

const TEXT_OVERLAYS = new Set(["hook", "closing", "cta-reel"]);
const hiddenRanges = (name: VideoName): [number, number][] => [
  ...flatClips(name)
    .filter(({ clip }) => clip.overlay && TEXT_OVERLAYS.has(clip.overlay))
    .map(({ clip, start }) => [start, start + clip.dur] as [number, number]),
  ...config(name).scenes.flatMap((s) => (s.beats ?? []).map((b) => [s.start + Math.max(0, b.at), s.start + b.at + b.dur] as [number, number])),
  ...config(name).scenes.filter((s) => s.questions).map((s) => [s.start + s.questions!.at[0], s.start + s.questions!.until] as [number, number]),
  ...config(name).scenes.filter((s) => s.statement).map((s) => [s.start + s.statement!.at, s.start + s.statement!.at + s.statement!.dur] as [number, number]),
];

const Overlay: React.FC<{ clip: Clip }> = ({ clip }) => {
  if (clip.overlay === "logo") return <LogoReveal />;
  if (clip.overlay === "closing") return <ClosingCard times={clip.overlayTimes} />;
  if (clip.overlay === "hook") return <HookText times={clip.overlayTimes} lines={clip.lines} hot={clip.hot} lead={clip.lead} size={clip.size} />;
  if (clip.overlay === "cta-reel") return <ReelCta times={clip.overlayTimes} tagline={clip.tagline} />;
  return null;
};

const FadeOut: React.FC<{ seconds: number }> = ({ seconds }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const o = interpolate(frame, [durationInFrames - seconds * fps, durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: INK, opacity: o }} />;
};

export const Video: React.FC<VideoProps> = ({ video, subtitles }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const cfg = config(video);
  const vertical = video !== "demo";
  const f = (s: number) => Math.round(s * fps);
  const xf = f(timeline.crossfade);
  const clips = flatClips(video);
  const music = timeline.music;
  const cues: Cue[] = assets.subtitles[video];

  return (
    <AbsoluteFill style={{ background: INK }}>
      {clips.map(({ clip, start }, i) => {
        const next = clips[i + 1];
        const tail = next && !next.clip.cut ? xf : 0;
        const fadeIn = i === 0 || clip.cut ? 0 : xf;
        const isUi = clip.kind !== "ai" && (hasAsset(clip.src) || hasAsset(clip.fallback));
        return (
          <Sequence key={i} from={f(start)} durationInFrames={f(clip.dur) + tail} name={`${clip.src.split("/").pop()} @${start}s`}>
            <ClipView clip={clip} vertical={vertical} fadeIn={fadeIn} />
            <Overlay clip={clip} />
            {isUi ? <HonestyTag text={cfg.honestyTag} vertical={vertical} /> : null}
            {clip.label ? (
              <Sequence from={4} durationInFrames={f(clip.dur) - 4}>
                <SceneTitle text={clip.label} vertical />
              </Sequence>
            ) : null}
          </Sequence>
        );
      })}
      {(cfg.fx ?? []).filter((x) => hasAsset(x.src)).map((x, i) => (
        <Sequence key={`fx${i}`} from={f(x.at)} durationInFrames={f(x.dur)} name="transition fx">
          <Fx src={x.src} startFrom={x.startFrom} rate={x.rate} opacity={x.opacity} />
        </Sequence>
      ))}
      {cfg.scenes.map((scene) => (
        <Sequence key={scene.id} from={f(scene.start)} durationInFrames={f(scene.dur)} name={scene.id}>
          {scene.title ? (
            <Sequence from={f(scene.title.at)} durationInFrames={f(scene.title.dur)} name="title">
              <SceneTitle text={scene.title.text} vertical={vertical} />
            </Sequence>
          ) : null}
          {scene.beats ? <Beats beats={scene.beats} /> : null}
          {scene.questions ? (
            <Sequence from={0} durationInFrames={f(scene.questions.until)} name="questions">
              <Questions {...scene.questions} />
            </Sequence>
          ) : null}
          {scene.statement ? (
            <Sequence from={f(scene.statement.at)} durationInFrames={f(scene.statement.dur)} name="statement">
              <Statement text={scene.statement.text} logo={scene.statement.logo} />
            </Sequence>
          ) : null}
          {hasAsset(scene.vo.src) ? (
            <Sequence from={f(scene.vo.at)} name="voiceover">
              <Audio src={staticFile(scene.vo.src)} />
            </Sequence>
          ) : null}
        </Sequence>
      ))}
      {cfg.countdown ? <Countdown {...cfg.countdown} /> : null}
      {subtitles ? <Subtitles cues={cues} vertical={vertical} hidden={hiddenRanges(video)} /> : null}
      {hasAsset(music.src) ? (
        <Audio
          src={staticFile(music.src)}
          volume={(fr) => music.volume * interpolate(fr, [0, 15, durationInFrames - f(music.fadeOut), durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      ) : null}
      <FadeOut seconds={vertical ? 0.3 : 0.6} />
    </AbsoluteFill>
  );
};
