import Anthropic from "@anthropic-ai/sdk";
import { hgetall, hincr, expire } from "@/lib/server/store";

const PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];

const SYSTEM = `You read photos of existing Vedic / Sri Lankan horoscopes (kendaraya / හඳහන / ஜாதகம்) — handwritten, printed or palm-leaf — in Sinhala, Tamil or English.
Sri Lankan and North-Indian charts are diamond charts with the Lagna (ascendant) at the top centre and houses running anti-clockwise; numbers written in a house are usually the sign number (1 = Mesha/Aries … 12 = Meena/Pisces). South-Indian charts are 4x4 grids with fixed signs (Pisces top-left, then Aries, Taurus, Gemini along the top, moving clockwise); the Lagna is marked by a diagonal line or "La/Lg/ල/ல".
Planet abbreviations you may see: Sinhala ර/ඉරු (Sun), ච/සඳු (Moon), කු (Mars), බු (Mercury), ගු (Jupiter), සි/ශු (Venus), ශ/සෙ (Saturn), රා (Rahu), කේ (Ketu); Tamil சூ, ச/சந், செ, பு, கு, சு, சனி/ச, ரா, கே; English Su Mo Ma Me Ju Ve Sa Ra Ke.
Return ONLY JSON, no other text:
{"isHoroscope": boolean,
 "lagnaSign": <1-12 or null>,
 "planets": {"Sun": <1-12 or null>, "Moon": ..., "Mars": ..., "Mercury": ..., "Jupiter": ..., "Venus": ..., "Saturn": ..., "Rahu": ..., "Ketu": ...},
 "birth": {"name": "<or null>", "date": "<YYYY-MM-DD or null>", "time": "<HH:mm 24h local or null>", "place": "<town or null>"},
 "nakshatra": "<birth nakshatra / nekatha name or null>",
 "confidence": "high" | "medium" | "low",
 "note": "<one sentence on what was read and anything unclear>"}
Use null for anything you cannot read. Never guess birth details.`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "Reading uploaded horoscopes is not enabled yet (the site owner must add the AI key). Please enter birth details instead." }, { status: 503 });
  const { image } = (await request.json().catch(() => ({}))) as { image?: string };
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image ?? "");
  if (!m || m[2].length * 0.75 > 4_500_000) return Response.json({ error: "Please upload a clear JPG, PNG or WebP photo of the horoscope." }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = `hread-rate:${ip}:${Math.floor(Date.now() / 3600000)}`;
  if (((await hgetall(rl)).count ?? 0) >= 10) return Response.json({ error: "Too many uploads this hour — please try later." }, { status: 429 });
  await hincr(rl, "count");
  await expire(rl, 7200);

  try {
    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "high" },
      system: SYSTEM,
      messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: m[1] as "image/jpeg", data: m[2] } }, { type: "text", text: "Read this horoscope." }] }],
    });
    if (response.stop_reason === "refusal") return Response.json({ error: "This image could not be read." }, { status: 422 });
    const text = response.content.map((x) => (x.type === "text" ? x.text : "")).join("");
    const d = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    if (!d.isHoroscope) return Response.json({ error: d.note || "This does not look like a horoscope chart." }, { status: 422 });
    const sign = (v: unknown) => (typeof v === "number" && v >= 1 && v <= 12 ? v - 1 : null);
    const planets: Record<string, number> = {};
    for (const p of PLANETS) {
      const s = sign(d.planets?.[p]);
      if (s !== null) planets[p] = s;
    }
    const b = d.birth ?? {};
    return Response.json({
      lagnaSign: sign(d.lagnaSign),
      planets,
      birth: {
        name: typeof b.name === "string" ? b.name.slice(0, 80) : null,
        date: /^\d{4}-\d{2}-\d{2}$/.test(b.date ?? "") ? b.date : null,
        time: /^\d{2}:\d{2}$/.test(b.time ?? "") ? b.time : null,
        place: typeof b.place === "string" ? b.place.slice(0, 80) : null,
      },
      nakshatra: typeof d.nakshatra === "string" ? d.nakshatra.slice(0, 40) : null,
      confidence: ["high", "medium", "low"].includes(d.confidence) ? d.confidence : "low",
      note: String(d.note ?? "").slice(0, 300),
    });
  } catch (e) {
    console.error("horoscope read failed", e);
    return Response.json({ error: "Could not read the horoscope. Please try a clearer photo." }, { status: 500 });
  }
}
