/*
 * Reel maker: draws a vertical 1080×1920 slideshow of a listing's photos on a canvas (slow pan and zoom, crossfades,
 * the listing facts on screen, the agent's contact card at the end) and records it with the browser's MediaRecorder,
 * optionally with a voice-over. Everything runs in the browser: nothing is uploaded.
 */
export const REEL_W = 1080;
export const REEL_H = 1920;
const FPS = 30;

export interface ReelCaption { big: string; small?: string }
export interface ReelData {
  photos: string[];
  captions: ReelCaption[];
  ref: string;
  company: { name: string; logo?: string };
  agent?: { name: string; role: string; phone: string; photo?: string; initials: string; color: string };
  cta: string;
}
export interface ReelAssets { photos: HTMLImageElement[]; logo?: HTMLImageElement; agentPhoto?: HTMLImageElement }
export interface ReelTiming { n: number; slide: number; fade: number; outro: number; total: number }

const FONT = `Inter, "Noto Sans Armenian", ui-sans-serif, system-ui, sans-serif`;
const GOLD = "#f3c35b";

export function reelTiming(n: number, audioSec?: number, withOutro = true): ReelTiming {
  const outro = withOutro ? 3.6 : 0.6;
  const fade = 0.5;
  let slide = 2.8;
  if (audioSec && n) slide = Math.min(6, Math.max(2.2, (audioSec + 0.8 - outro) / n));
  const total = Math.max(n * slide + outro, audioSec ? audioSec + 0.6 : 0);
  return { n, slide, fade, outro: total - n * slide, total };
}

function loadImage(src: string): Promise<HTMLImageElement | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(undefined);
    img.src = src;
  });
}

export async function loadReelAssets(d: ReelData): Promise<ReelAssets> {
  await Promise.all([document.fonts.load(`700 80px Inter`), document.fonts.load(`700 80px "Noto Sans Armenian"`), document.fonts.load(`500 40px "Noto Sans Armenian"`)]).catch(() => undefined);
  const [photos, logo, agentPhoto] = await Promise.all([
    Promise.all(d.photos.map(loadImage)),
    d.company.logo ? loadImage(d.company.logo) : Promise.resolve(undefined),
    d.agent?.photo ? loadImage(d.agent.photo) : Promise.resolve(undefined),
  ]);
  return { photos: photos.filter((x): x is HTMLImageElement => !!x), logo, agentPhoto };
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines = 3): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width <= maxW || !cur) cur = next;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s+\S*$/, "")}…`; }
  return lines;
}

/** Photo i, cover-fitted, slowly panning (alternating direction) and zooming over progress p (0…1). */
function drawPhoto(ctx: CanvasRenderingContext2D, img: HTMLImageElement, i: number, p: number) {
  const zoom = 1.04 + 0.07 * p;
  const s = Math.max(REEL_W / img.naturalWidth, REEL_H / img.naturalHeight) * zoom;
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  const dir = i % 2 ? p : 1 - p;
  const x = -(w - REEL_W) * (0.25 + 0.5 * dir);
  const y = -(h - REEL_H) * (0.5 + (i % 3 === 1 ? 0.2 * (p - 0.5) : 0));
  ctx.drawImage(img, x, y, w, h);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLogoBadge(ctx: CanvasRenderingContext2D, d: ReelData, a: ReelAssets, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const x = 64, y = 112, size = 92;
  if (a.logo) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.clip();
    const s = Math.min(size / a.logo.naturalWidth, size / a.logo.naturalHeight) * 0.86;
    ctx.drawImage(a.logo, x + (size - a.logo.naturalWidth * s) / 2, y + (size - a.logo.naturalHeight * s) / 2, a.logo.naturalWidth * s, a.logo.naturalHeight * s);
    ctx.restore();
  }
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16;
  ctx.font = `700 44px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText(d.company.name, a.logo ? x + size + 24 : x, y + size / 2);
  ctx.restore();
}

function drawProgress(ctx: CanvasRenderingContext2D, t: number, tm: ReelTiming) {
  const n = tm.n, gap = 10, x0 = 64, w = REEL_W - 128, seg = (w - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const p = clamp((t - i * tm.slide) / tm.slide);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    roundRect(ctx, x0 + i * (seg + gap), 64, seg, 7, 3.5); ctx.fill();
    if (p > 0) { ctx.fillStyle = "#fff"; roundRect(ctx, x0 + i * (seg + gap), 64, seg * p, 7, 3.5); ctx.fill(); }
  }
}

function drawCaption(ctx: CanvasRenderingContext2D, c: ReelCaption, u: number) {
  const k = ease((u - 0.12) / 0.4);
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha = k;
  ctx.translate(0, (1 - k) * 50);
  ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 24;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  // Long text (a listing title) gets a smaller size so it fits in three lines.
  let bigSize = 104;
  ctx.font = `800 ${bigSize}px ${FONT}`;
  let big = wrap(ctx, c.big, REEL_W - 140, 9);
  if (big.length > 2) { bigSize = 76; ctx.font = `800 ${bigSize}px ${FONT}`; big = wrap(ctx, c.big, REEL_W - 140, 3); }
  const lh = Math.round(bigSize * 1.08);
  ctx.font = `500 50px ${FONT}`;
  const small = c.small ? wrap(ctx, c.small, REEL_W - 140, 3) : [];
  let y = REEL_H - 260 - small.length * 66 - (big.length - 1) * lh;
  ctx.fillStyle = GOLD; ctx.shadowBlur = 0;
  roundRect(ctx, 70, y - 150, 120, 12, 6); ctx.fill();
  ctx.shadowBlur = 24; ctx.fillStyle = "#fff";
  ctx.font = `800 ${bigSize}px ${FONT}`;
  for (const l of big) { ctx.fillText(l, 70, y); y += lh; }
  ctx.font = `500 50px ${FONT}`;
  y += 6;
  for (const l of small) { ctx.fillText(l, 70, y); y += 66; }
  ctx.restore();
}

function drawOutro(ctx: CanvasRenderingContext2D, d: ReelData, a: ReelAssets, u: number) {
  const k = ease(u / 0.7);
  ctx.save();
  ctx.fillStyle = `rgba(12,14,18,${0.72 * k + 0.1})`;
  ctx.fillRect(0, 0, REEL_W, REEL_H);
  ctx.globalAlpha = k;
  ctx.translate(0, (1 - k) * 60);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  let y = 430;
  if (a.logo) {
    const size = 170;
    ctx.save(); ctx.beginPath(); ctx.arc(REEL_W / 2, y, size / 2, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.clip();
    const s = Math.min(size / a.logo.naturalWidth, size / a.logo.naturalHeight) * 0.86;
    ctx.drawImage(a.logo, REEL_W / 2 - (a.logo.naturalWidth * s) / 2, y - (a.logo.naturalHeight * s) / 2, a.logo.naturalWidth * s, a.logo.naturalHeight * s);
    ctx.restore();
    y += 150;
  }
  ctx.font = `700 58px ${FONT}`;
  ctx.fillText(d.company.name, REEL_W / 2, y);
  y += 160;
  if (d.agent) {
    const r = 150;
    ctx.save();
    ctx.beginPath(); ctx.arc(REEL_W / 2, y + r, r, 0, Math.PI * 2); ctx.closePath();
    if (a.agentPhoto) {
      ctx.clip();
      const s = Math.max((2 * r) / a.agentPhoto.naturalWidth, (2 * r) / a.agentPhoto.naturalHeight);
      ctx.drawImage(a.agentPhoto, REEL_W / 2 - (a.agentPhoto.naturalWidth * s) / 2, y + r - (a.agentPhoto.naturalHeight * s) / 2, a.agentPhoto.naturalWidth * s, a.agentPhoto.naturalHeight * s);
    } else {
      ctx.fillStyle = d.agent.color; ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `700 110px ${FONT}`; ctx.textBaseline = "middle"; ctx.fillText(d.agent.initials, REEL_W / 2, y + r + 6); ctx.textBaseline = "alphabetic";
    }
    ctx.restore();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(REEL_W / 2, y + r, r + 6, 0, Math.PI * 2); ctx.stroke();
    y += 2 * r + 110;
    ctx.fillStyle = "#fff"; ctx.font = `700 68px ${FONT}`; ctx.fillText(d.agent.name, REEL_W / 2, y);
    y += 64;
    ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = `500 42px ${FONT}`; ctx.fillText(d.agent.role, REEL_W / 2, y);
    y += 120;
    ctx.font = `800 76px ${FONT}`;
    const pw = ctx.measureText(d.agent.phone).width + 110;
    ctx.fillStyle = GOLD; roundRect(ctx, REEL_W / 2 - pw / 2, y - 82, pw, 124, 62); ctx.fill();
    ctx.fillStyle = "#16181d"; ctx.fillText(d.agent.phone, REEL_W / 2, y + 4);
    y += 150;
  }
  ctx.fillStyle = "#fff"; ctx.font = `600 50px ${FONT}`;
  for (const l of wrap(ctx, d.cta, REEL_W - 160, 2)) { ctx.fillText(l, REEL_W / 2, y); y += 64; }
  ctx.restore();
}

/** Draws the frame at time t (seconds). */
export function drawReelFrame(ctx: CanvasRenderingContext2D, t: number, d: ReelData, a: ReelAssets, tm: ReelTiming) {
  const { n, slide, fade } = tm;
  ctx.save();
  ctx.fillStyle = "#0c0e12";
  ctx.fillRect(0, 0, REEL_W, REEL_H);
  if (!n) { ctx.restore(); return; }
  const span = slide + fade;
  const i = Math.min(n - 1, Math.floor(t / slide));
  const pOf = (j: number) => clamp((t - j * slide) / span);
  drawPhoto(ctx, a.photos[i], i, pOf(i));
  // Crossfade into the next photo during the last `fade` seconds of a slide.
  const into = t - (i + 1) * slide + fade;
  if (i + 1 < n && into > 0) { ctx.globalAlpha = clamp(into / fade); drawPhoto(ctx, a.photos[i + 1], i + 1, pOf(i + 1)); ctx.globalAlpha = 1; }

  const top = ctx.createLinearGradient(0, 0, 0, 420);
  top.addColorStop(0, "rgba(0,0,0,.55)"); top.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = top; ctx.fillRect(0, 0, REEL_W, 420);
  const bottom = ctx.createLinearGradient(0, REEL_H - 900, 0, REEL_H);
  bottom.addColorStop(0, "rgba(0,0,0,0)"); bottom.addColorStop(1, "rgba(0,0,0,.78)");
  ctx.fillStyle = bottom; ctx.fillRect(0, REEL_H - 900, REEL_W, 900);

  const outroStart = n * slide;
  if (t < outroStart) {
    drawProgress(ctx, t, tm);
    drawLogoBadge(ctx, d, a, 1);
    if (d.captions.length) drawCaption(ctx, d.captions[i % d.captions.length], (t - i * slide) / slide);
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = `500 34px ${FONT}`; ctx.textAlign = "right";
    ctx.fillText(d.ref, REEL_W - 64, REEL_H - 120);
    ctx.restore();
  } else {
    drawOutro(ctx, d, a, (t - outroStart) / Math.max(0.1, tm.outro));
  }
  ctx.restore();
}

/** Best recording format the browser offers: H.264 MP4 (accepted by Instagram and TikTok) first, then WebM. */
export function pickMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc1", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m));
}

/** Records the reel in real time (it takes as long as the video). The tab must stay visible while it runs. */
export async function recordReel(canvas: HTMLCanvasElement, draw: (t: number) => void, total: number, audio: AudioBuffer | undefined, onProgress: (p: number) => void, signal?: { cancelled: boolean }) {
  const mime = pickMime();
  if (!mime) throw new Error("no-recorder");
  const video = canvas.captureStream(FPS);
  const tracks: MediaStreamTrack[] = [...video.getVideoTracks()];
  let ac: AudioContext | undefined;
  let src: AudioBufferSourceNode | undefined;
  if (audio) {
    ac = new AudioContext();
    await ac.resume();
    const dest = ac.createMediaStreamDestination();
    src = ac.createBufferSource();
    src.buffer = audio;
    src.connect(dest);
    tracks.push(...dest.stream.getAudioTracks());
  }
  const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: 10_000_000, audioBitsPerSecond: 160_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise<void>((r) => { rec.onstop = () => r(); });
  draw(0);
  rec.start(500);
  const t0 = performance.now();
  src?.start();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      draw(Math.min(t, total));
      onProgress(clamp(t / total));
      if (t >= total || signal?.cancelled) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await new Promise((r) => setTimeout(r, 200));
  rec.stop();
  await stopped;
  tracks.forEach((tr) => tr.stop());
  await ac?.close();
  return { blob: new Blob(chunks, { type: mime.split(";")[0] }), ext: mime.startsWith("video/mp4") ? "mp4" : "webm", aac: mime.includes("mp4a") };
}
