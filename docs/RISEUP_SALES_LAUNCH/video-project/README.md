# video-project — Remotion template

Edits the RISEUP Revenue Desk demo video (1920×1080) and Instagram Reel (1080×1920) from the files in `../video-assets`.

```bash
npm install
npm run check        # what is present / missing, VO lengths vs. scene slots
npm run studio       # live preview in the browser
npm run render:demo  # refuses to run while required assets are missing
```

| File | Purpose |
|---|---|
| `src/timeline.json` | Scenes, clip order and durations, VO offsets, on-screen titles, contact details. **Edit timings here** after the real voiceover arrives. |
| `src/components.tsx` | Backdrop, UI window / phone frame, logo reveal, closing card, Reel hook and CTA, titles, subtitles, MISSING slate. |
| `src/Video.tsx` | Builds a video from the timeline. Subtitles are hidden while a full-screen text overlay is on screen. |
| `scripts/check-assets.mjs` | Scans assets, measures VO with ffprobe, parses `../demo-video-hy.srt` and `../reel-hy.srt` into `src/generated/assets.json`. |

Compositions: `DemoVideo`, `DemoVideoNoSubs`, `Reel`, `ReelNoSubs`.

Rules built in:
- A missing AI or VO file is never replaced by placeholder footage or voice: it shows a red MISSING slate, and the render scripts stop.
- A missing desktop screen recording may fall back to a real UI still from `references/ui-stills` (warning printed).
- Real-UI shots carry the tag «Իրական ինտերֆեյս · դեմո տվյալներ»; the Reel CTA carries «Վաղ հասանելիություն · պիլոտային ծրագիր».

If Remotion cannot find Chrome, add `--browser-executable=/path/to/chrome`.
