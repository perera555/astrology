import Anthropic from "@anthropic-ai/sdk";
import { createHash } from "crypto";
import { getJSON, hgetall, hincr, setJSON, expire } from "@/lib/server/store";

const LANG_NAMES: Record<string, string> = {
  si: "Sinhala (සිංහල) in Sinhala script",
  sl: "Singlish — the Sinhala language written in English/Latin letters, the casual way Sri Lankans type on phones (e.g. 'Oyage handahana anuwa, oya hari dhairya sampanna kenek')",
  ta: "Tamil (தமிழ்) in Tamil script",
  ml: "Malayalam (മലയാളം) in Malayalam script, using the astrology terms used in Kerala (e.g. ജാതകം, ദശ, പൊരുത്തം)",
};
const MAX_TEXTS = 40;
const MAX_LEN = 2500;
const HOURLY_LIMIT = 600; // new (uncached) texts per IP per hour

const key = (lang: string, text: string) => `tr:${lang}:${createHash("sha1").update(text).digest("hex")}`;

const SYSTEM = `You are an expert translator of Vedic, Sri Lankan, Western and tarot astrology content.
Translate each input string into the requested language using natural, respectful, easy-to-read language that a Sri Lankan reader would use.
Keep astrological terms recognisable (e.g. lagna, nakshatra, dasha, kandam), keep numbers, degrees, dates, emoji and planet glyphs unchanged.
Return ONLY a JSON array of translated strings, same length and order as the input array. No commentary.`;

export async function POST(request: Request) {
  const { lang, texts } = (await request.json().catch(() => ({}))) as { lang?: string; texts?: unknown };
  if (!lang || !LANG_NAMES[lang] || !Array.isArray(texts)) return Response.json({ error: "bad request" }, { status: 400 });
  const list = texts.slice(0, MAX_TEXTS).map((t) => String(t).slice(0, MAX_LEN));

  const cached = await Promise.all(list.map((t) => getJSON<string | null>(key(lang, t), null)));
  const missingIdx = list.map((_, i) => i).filter((i) => cached[i] === null);

  if (missingIdx.length && process.env.ANTHROPIC_API_KEY) {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = `tr-rate:${ip}:${Math.floor(Date.now() / 3600000)}`;
    const used = (await hgetall(rl)).count ?? 0;
    if (used + missingIdx.length <= HOURLY_LIMIT) {
      await hincr(rl, "count", missingIdx.length);
      await expire(rl, 7200);
      try {
        const client = new Anthropic();
        const input = missingIdx.map((i) => list[i]);
        const response = await client.beta.messages.create({
          model: "claude-opus-5-5",
          max_tokens: 16000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: "low" },
          system: SYSTEM,
          messages: [{ role: "user", content: `Target language: ${LANG_NAMES[lang]}\n\n${JSON.stringify(input)}` }],
        });
        if (response.stop_reason !== "refusal") {
          const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
          const json = text.slice(text.indexOf("["), text.lastIndexOf("]") + 1);
          const out = JSON.parse(json) as unknown[];
          if (Array.isArray(out) && out.length === input.length) {
            await Promise.all(
              missingIdx.map((i, k) => {
                const v = String(out[k] ?? "");
                if (!v) return null;
                cached[i] = v;
                return setJSON(key(lang, list[i]), v);
              }),
            );
          }
        }
      } catch (e) {
        console.error("translate failed", e);
      }
    }
  }
  return Response.json({ translations: cached, enabled: Boolean(process.env.ANTHROPIC_API_KEY) });
}
