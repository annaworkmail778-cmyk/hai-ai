import React from "react";
import { Composition } from "remotion";
import timeline from "./timeline.json";
import { Video, totalSeconds } from "./Video";
import { ReelCover } from "./components";

const fps = timeline.fps;

export const Root: React.FC = () => (
  <>
    <Composition id="DemoVideo" component={Video} defaultProps={{ video: "demo" as const, subtitles: true }} durationInFrames={Math.round(totalSeconds("demo") * fps)} fps={fps} width={timeline.demo.width} height={timeline.demo.height} />
    <Composition id="DemoVideoNoSubs" component={Video} defaultProps={{ video: "demo" as const, subtitles: false }} durationInFrames={Math.round(totalSeconds("demo") * fps)} fps={fps} width={timeline.demo.width} height={timeline.demo.height} />
    <Composition id="Reel" component={Video} defaultProps={{ video: "reel" as const, subtitles: true }} durationInFrames={Math.round(totalSeconds("reel") * fps)} fps={fps} width={timeline.reel.width} height={timeline.reel.height} />
    <Composition id="ReelNoSubs" component={Video} defaultProps={{ video: "reel" as const, subtitles: false }} durationInFrames={Math.round(totalSeconds("reel") * fps)} fps={fps} width={timeline.reel.width} height={timeline.reel.height} />
    <Composition id="AdA" component={Video} defaultProps={{ video: "adA" as const, subtitles: true }} durationInFrames={Math.round(totalSeconds("adA") * fps)} fps={fps} width={timeline.adA.width} height={timeline.adA.height} />
    <Composition id="AdANoSubs" component={Video} defaultProps={{ video: "adA" as const, subtitles: false }} durationInFrames={Math.round(totalSeconds("adA") * fps)} fps={fps} width={timeline.adA.width} height={timeline.adA.height} />
    <Composition id="AdB" component={Video} defaultProps={{ video: "adB" as const, subtitles: true }} durationInFrames={Math.round(totalSeconds("adB") * fps)} fps={fps} width={timeline.adB.width} height={timeline.adB.height} />
    <Composition id="AdBNoSubs" component={Video} defaultProps={{ video: "adB" as const, subtitles: false }} durationInFrames={Math.round(totalSeconds("adB") * fps)} fps={fps} width={timeline.adB.width} height={timeline.adB.height} />
    <Composition id="ReelCover" component={ReelCover} durationInFrames={1} fps={fps} width={1080} height={1920} />
  </>
);
