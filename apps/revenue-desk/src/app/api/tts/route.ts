/* AI voice-over for reels through ElevenLabs text to speech.
   The API key stays on the server: set ELEVENLABS_API_KEY in .env.local (never committed).
   Optional: ELEVENLABS_VOICE_ID (default voice), ELEVENLABS_MODEL (default eleven_v3, which speaks Armenian). */
import { connection } from "next/server";

const API = process.env.ELEVENLABS_API_BASE ?? "https://api.elevenlabs.io";
const MODEL = process.env.ELEVENLABS_MODEL ?? "eleven_v3";
const FALLBACK_VOICE = "JBFqnCBsd6RMkjVDRZzb";
const MAX_CHARS = 1500;
const LANGS = new Set(["hy", "ru", "en"]);

const key = () => process.env.ELEVENLABS_API_KEY?.trim() || "";

/** Whether the voice is set up, and the voices of the account to choose from. */
export async function GET() {
  await connection();
  if (!key()) return Response.json({ configured: false, voices: [] });
  let voices: { id: string; name: string; library: boolean }[] = [];
  try {
    const r = await fetch(`${API}/v2/voices?page_size=100`, { headers: { "xi-api-key": key() }, cache: "no-store" });
    if (r.ok) {
      const j = (await r.json()) as { voices?: { voice_id: string; name: string; category?: string; is_owner?: boolean; sharing?: { original_voice_id?: string | null } | null }[] };
      // Voices copied from the Voice Library can be used through the API on paid plans only:
      // list ElevenLabs' standard (premade) voices first, the library ones after them, marked.
      voices = (j.voices ?? [])
        .map((v) => ({ id: v.voice_id, name: v.name, library: !!v.sharing?.original_voice_id || (v.category !== "premade" && v.is_owner === false) }))
        .sort((a, b) => Number(a.library) - Number(b.library));
    }
  } catch { /* the voice list is optional */ }
  return Response.json({ configured: true, voices, defaultVoice: process.env.ELEVENLABS_VOICE_ID || voices.find((v) => !v.library)?.id || voices[0]?.id || FALLBACK_VOICE });
}

/** Speak the reel script: returns MP3 audio. */
export async function POST(req: Request) {
  if (!key()) return Response.json({ error: "not_configured" }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { text?: unknown; lang?: unknown; voice?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const lang = typeof body?.lang === "string" && LANGS.has(body.lang) ? body.lang : "hy";
  const voice = typeof body?.voice === "string" && /^[A-Za-z0-9]{8,40}$/.test(body.voice) ? body.voice : process.env.ELEVENLABS_VOICE_ID || FALLBACK_VOICE;
  if (!text) return Response.json({ error: "empty" }, { status: 400 });
  if (text.length > MAX_CHARS) return Response.json({ error: "too_long" }, { status: 413 });

  const r = await fetch(`${API}/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key(), "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: MODEL, language_code: lang }),
    cache: "no-store",
  });
  if (!r.ok) {
    // Pass on the service's reason (quota, bad key, unknown voice) without the key.
    const detail = await r.text().catch(() => "");
    let message = "";
    try { const j = JSON.parse(detail); message = j?.detail?.message ?? j?.detail?.status ?? (typeof j?.detail === "string" ? j.detail : ""); } catch { message = detail.slice(0, 200); }
    const library = /library voices/i.test(message);
    return Response.json({ error: library ? "library_voice" : "service", status: r.status, message }, { status: 502 });
  }
  return new Response(r.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
