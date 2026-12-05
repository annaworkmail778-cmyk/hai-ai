// Scans ../video-assets against src/timeline.json, parses the SRT files and writes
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

const toSec = (t) => {
  const [h, m, rest] = t.split(":");
  const [s, ms] = rest.split(",");
  return +h * 3600 + +m * 60 + +s + +ms / 1000;
};
const parseSrt = (file) => {
  const path = join(kitDir, file);
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8")
    .replace(/\r/g, "")
    .trim()
    .split(/\n\n+/)
    .map((block) => {
      const lines = block.split("\n");
      const time = lines.find((l) => l.includes("-->"));
      if (!time) return null;
      const [a, b] = time.split("-->").map((x) => toSec(x.trim()));
      return { start: a, end: b, text: lines.slice(lines.indexOf(time) + 1).join("\n") };
    })
    .filter(Boolean);
};

const files = new Set();
const durations = {};
const problems = [];
const warnings = [];

for (const name of ["demo", "reel"]) {
  const video = timeline[name];
  const required = !only || only === name;
  console.log(`\n== ${name.toUpperCase()} (${video.width}×${video.height}) ==`);
  for (const scene of video.scenes) {
    console.log(`\n  ${scene.id}  ${scene.start}s → ${scene.start + scene.dur}s`);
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
        console.log(`    ✓ ${clip.kind.padEnd(9)} ${clip.src}`);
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

for (const p of ["logos/riseup-mark-transparent.svg", timeline.music.src]) {
  if (has(p)) files.add(p);
  else if (p === timeline.music.src) warnings.push(`no music bed at ${p} (video will have voice only)`);
}

const subtitles = { demo: parseSrt(timeline.demo.subtitles), reel: parseSrt(timeline.reel.subtitles) };
mkdirSync(join(root, "src/generated"), { recursive: true });
writeFileSync(join(root, "src/generated/assets.json"), JSON.stringify({ files: [...files].sort(), durations, subtitles }, null, 2));

console.log(`\nSubtitles: demo ${subtitles.demo.length} cues, reel ${subtitles.reel.length} cues (timings are estimates until synced to the real VO).`);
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
