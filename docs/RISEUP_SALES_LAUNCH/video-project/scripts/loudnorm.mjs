// Two-pass loudness normalisation for social video: -14 LUFS integrated, -1 dBTP peak.
// The picture is copied untouched; only the audio is re-encoded (AAC 320k).
//   node scripts/loudnorm.mjs <in.mp4> <out.mp4>
import { execFileSync, spawnSync } from "node:child_process";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("usage: node scripts/loudnorm.mjs <in.mp4> <out.mp4>");
  process.exit(1);
}
const target = "I=-14:TP=-1:LRA=11";
// ffmpeg prints the measurement on stderr.
const probe = spawnSync("ffmpeg", ["-hide_banner", "-i", input, "-af", `loudnorm=${target}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
const m = JSON.parse(probe.slice(probe.lastIndexOf("{"), probe.lastIndexOf("}") + 1));
const filter = `loudnorm=${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-c:v", "copy", "-af", filter, "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", output], { stdio: "inherit" });
console.log(`${output}: ${m.input_i} LUFS -> -14 LUFS`);
