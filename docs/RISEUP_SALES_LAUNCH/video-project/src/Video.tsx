import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import assets from "./generated/assets.json";
import timeline from "./timeline.json";
import { Clip, ClipView, ClosingCard, HonestyTag, HookText, LogoReveal, ReelCta, SceneTitle, Subtitles, hasAsset, INK } from "./components";

export type VideoName = "demo" | "reel";
export type VideoProps = { video: VideoName; subtitles: boolean };

const overlays = { logo: LogoReveal, closing: ClosingCard, hook: HookText, "cta-reel": ReelCta } as const;

export const totalSeconds = (name: VideoName) => {
  const scenes = timeline[name].scenes;
  const last = scenes[scenes.length - 1];
  return last.start + last.dur;
};

const TEXT_OVERLAYS = new Set(["hook", "closing", "cta-reel"]);
const textOverlayRanges = (name: VideoName) =>
  timeline[name].scenes.flatMap((scene) => {
    let t = scene.start;
    return (scene.clips as Clip[]).flatMap((clip) => {
      const range: [number, number] = [t, t + clip.dur];
      t += clip.dur;
      return clip.overlay && TEXT_OVERLAYS.has(clip.overlay) ? [range] : [];
    });
  });

export const Video: React.FC<VideoProps> = ({ video, subtitles }) => {
  const { fps } = useVideoConfig();
  const config = timeline[video];
  const vertical = video === "reel";
  const f = (s: number) => Math.round(s * fps);
  const music = timeline.music;

  return (
    <AbsoluteFill style={{ background: INK }}>
      {config.scenes.map((scene) => {
        let offset = 0;
        return (
          <Sequence key={scene.id} from={f(scene.start)} durationInFrames={f(scene.dur)} name={scene.id}>
            {(scene.clips as Clip[]).map((clip, i) => {
              const from = f(offset);
              offset += clip.dur;
              const Overlay = clip.overlay ? overlays[clip.overlay] : null;
              const isUi = clip.kind !== "ai" && (hasAsset(clip.src) || hasAsset(clip.fallback));
              return (
                <Sequence key={i} from={from} durationInFrames={f(clip.dur)} name={clip.src.split("/").pop()}>
                  <ClipView clip={clip} vertical={vertical} />
                  {Overlay ? <Overlay /> : null}
                  {isUi ? <HonestyTag text={config.honestyTag} vertical={vertical} /> : null}
                </Sequence>
              );
            })}
            {"title" in scene && scene.title ? (
              <Sequence from={f(scene.title.at)} durationInFrames={f(scene.title.dur)} name="title">
                <SceneTitle text={scene.title.text} vertical={vertical} />
              </Sequence>
            ) : null}
            {hasAsset(scene.vo.src) ? (
              <Sequence from={f(scene.vo.at)} name="voiceover">
                <Audio src={staticFile(scene.vo.src)} />
              </Sequence>
            ) : null}
          </Sequence>
        );
      })}
      {hasAsset(music.src) ? <Audio src={staticFile(music.src)} volume={music.duckedVolume} /> : null}
      {subtitles ? <Subtitles cues={assets.subtitles[video]} vertical={vertical} hidden={textOverlayRanges(video)} /> : null}
    </AbsoluteFill>
  );
};
