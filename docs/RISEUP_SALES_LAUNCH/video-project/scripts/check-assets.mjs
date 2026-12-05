// Scans ../video-assets against src/timeline.json, writes the SRT files from the timeline cues and writes
// src/generated/assets.json (read by the compositions). Prints what is present,
// what falls back to a real UI still, and what is missing.
//
//   node scripts/check-assets.mjs                 report only (used before `studio`)
//   node scripts/check-assets.mjs --strict demo   exit 1 if anything required for the
//                                                 demo video is missing (used before render)
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assetsDir = resolve(root, "../video-assets");
const kitDir = resolve(root, "..");
const timeline = JSON.parse(readFileSync(join(root, "src/timeline.json"), "utf8"));

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const only = args.find((a) => a === "demo" || a === "reel");

const has = (p) => existsSync(join(assetsDir, p));
const duration = (p) => {
  try {
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(assetsDir, p)], { encoding: "utf8" });
    return Number.parseFloat(out) || null;
  } catch {
    return null;
  }
};

const srtTime = (t) => {
  const ms = Math.round(t * 1000);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
// Subtitle cues live in timeline.json, relative to each scene's voiceover start.
const buildCues = (video) =>
  video.scenes.flatMap((scene) => (scene.cues ?? []).map(([a, b, text]) => ({ start: +(scene.start + scene.vo.at + a).toFixed(3), end: +(scene.start + scene.vo.at + b).toFixed(3), text })));
const writeSrt = (file, cues) =>
  writeFileSync(join(kitDir, file), cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n"));

const files = new Set();
const durations = {};
const problems = [];
const warnings = [];

for (const name of ["demo", "reel"]) {
  const video = timeline[name];
  const required = !only || only === name;
  console.log(`\n== ${name.toUpperCase()} (${video.width}×${video.height}) ==`);
  for (const scene of video.scenes) {
    console.log(`\n  ${scene.id}  ${scene.start}s → ${+(scene.start + scene.dur).toFixed(2)}s`);
    if (has(scene.vo.src)) {
      files.add(scene.vo.src);
      const d = duration(scene.vo.src);
      durations[scene.vo.src] = d;
      const room = scene.dur - scene.vo.at;
      const flag = d && d > room ? `  ⚠ longer than the scene leaves (${room.toFixed(1)}s): lengthen the scene` : "";
      console.log(`    ✓ VO   ${scene.vo.src}${d ? ` (${d.toFixed(2)}s)` : ""}${flag}`);
      if (flag) warnings.push(`${scene.vo.src} is ${d.toFixed(2)}s, scene ${scene.id} leaves ${room.toFixed(1)}s`);
    } else {
      console.log(`    ✗ VO   ${scene.vo.src}`);
      if (required) problems.push(scene.vo.src);
    }
    for (const clip of scene.clips) {
      if (has(clip.src)) {
        files.add(clip.src);
        const len = durations[clip.src] ?? (durations[clip.src] = duration(clip.src));
        const need = (clip.startFrom ?? 0) + (clip.dur + timeline.crossfade) * (clip.rate ?? 1);
        const short = len && need > len + 0.01 ? `  ⚠ needs ${need.toFixed(2)}s of a ${len.toFixed(2)}s file: lower "rate" or "dur"` : "";
        if (short) warnings.push(`${clip.src} too short for its slot in ${scene.id}`);
        console.log(`    ✓ ${clip.kind.padEnd(9)} ${clip.src}${clip.startFrom != null ? ` @${clip.startFrom}s` : ""}${short}`);
      } else if (clip.fallback && has(clip.fallback)) {
        files.add(clip.fallback);
        console.log(`    ~ ${clip.kind.padEnd(9)} ${clip.src}  → using real UI still ${clip.fallback}`);
        warnings.push(`${clip.src} missing, real UI still used instead`);
      } else if (clip.optional) {
        console.log(`    · ${clip.kind.padEnd(9)} ${clip.src}  (optional: coded backdrop used)`);
      } else {
        console.log(`    ✗ ${clip.kind.padEnd(9)} ${clip.src}`);
        if (required) problems.push(clip.src);
      }
    }
  }
}

for (const fx of [...(timeline.demo.fx ?? []), ...(timeline.reel.fx ?? [])]) if (has(fx.src)) files.add(fx.src);
for (const p of ["logos/riseup-r-on-dark.png", "logos/riseup-r-on-light.png", timeline.music.src]) {
  if (has(p)) files.add(p);
  else if (p === timeline.music.src) warnings.push(`no music bed at ${p} (video will have voice only)`);
}

const subtitles = { demo: buildCues(timeline.demo), reel: buildCues(timeline.reel) };
writeSrt(timeline.demo.subtitles, subtitles.demo);
writeSrt(timeline.reel.subtitles, subtitles.reel);
mkdirSync(join(root, "src/generated"), { recursive: true });
writeFileSync(join(root, "src/generated/assets.json"), JSON.stringify({ files: [...files].sort(), durations, subtitles }, null, 2));

console.log(`\nSubtitles: demo ${subtitles.demo.length} cues, reel ${subtitles.reel.length} cues (written to ../${timeline.demo.subtitles} and ../${timeline.reel.subtitles}).`);
if (warnings.length) console.log(`\nWarnings:\n  - ${warnings.join("\n  - ")}`);
if (problems.length) {
  console.log(`\nMissing (${problems.length}). Missing items render as a red "MISSING" slate, never as placeholder footage:\n  - ${problems.join("\n  - ")}`);
  if (strict) {
    console.error(`\nRefusing to render a final video with missing assets. Add them (see ../video-assets/README.md) and run again.`);
    process.exit(1);
  }
} else {
  console.log("\nAll required assets are present.");
}
