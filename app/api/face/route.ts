import Anthropic from "@anthropic-ai/sdk";
import { hgetall, hincr, expire } from "@/lib/server/store";

const PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
const MAX_BYTES = 4_500_000;

const SYSTEM = `You are a respectful practitioner of Samudrika Lakshana Shastra (Indian/Sri Lankan face and body reading, ලක්ෂණ ශාස්ත්‍රය) and classical physiognomy, giving a traditional, uplifting reading for spiritual reflection and entertainment.
From the photo(s) describe only traditional reading features: face shape, forehead, eyebrows, eyes, nose, lips, chin and jaw, ears, cheeks, and (if a body photo is given) posture, build proportions, hands and stature.
Strict rules:
- Never comment on or infer ethnicity, race, religion, caste, health conditions, disability, weight judgements, age-shaming or attractiveness ratings.
- Keep every statement kind, constructive and non-fatalistic; frame challenges as things to work on.
- Do not identify the person.
Return ONLY a JSON object, no other text:
{"isPerson": boolean,
 "features": [{"feature": "Forehead", "observation": "broad and high", "meaning": "..."}],
 "personality": "2-3 sentences",
 "future": {"career": "...", "love": "...", "wealth": "...", "family": "...", "luckyPeriod": "...", "advice": "..."},
 "planets": ["<1-3 planet names from: ${PLANETS.join(", ")}> that the traditional reading associates with features needing strengthening"]}
If no human face is visible, return {"isPerson": false}.`;

function img(data?: string) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(data ?? "");
  if (!m || m[2].length * 0.75 > MAX_BYTES) return null;
  return { type: "image" as const, source: { type: "base64" as const, media_type: m[1] as "image/jpeg", data: m[2] } };
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "Face reading is not enabled yet (the site owner must add the AI key)." }, { status: 503 });
  const { face, body, gender, consent } = (await request.json().catch(() => ({}))) as { face?: string; body?: string; gender?: string; consent?: boolean };
  if (!consent) return Response.json({ error: "Please confirm this is your photo or you have permission." }, { status: 400 });
  const f = img(face);
  if (!f) return Response.json({ error: "Please upload a clear face photo (JPG, PNG or WebP)." }, { status: 400 });
  const b = body ? img(body) : null;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = `face-rate:${ip}:${Math.floor(Date.now() / 3600000)}`;
  if (((await hgetall(rl)).count ?? 0) >= 8) return Response.json({ error: "Too many readings this hour — please try later." }, { status: 429 });
  await hincr(rl, "count");
  await expire(rl, 7200);

  try {
    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 6000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: SYSTEM,
      messages: [{ role: "user", content: [f, ...(b ? [b] : []), { type: "text", text: `Reading for a ${gender === "female" ? "lady" : gender === "male" ? "gentleman" : "person"}. ${b ? "The second image is a full-body photo." : "Only a face photo is provided."}` }] }],
    });
    if (response.stop_reason === "refusal") return Response.json({ error: "This photo could not be read. Please try a different photo." }, { status: 422 });
    const text = response.content.map((x) => (x.type === "text" ? x.text : "")).join("");
    const data = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    if (!data.isPerson) return Response.json({ error: "No face could be seen clearly. Please use a well-lit, front-facing photo." }, { status: 422 });
    data.planets = (Array.isArray(data.planets) ? data.planets : []).filter((p: string) => PLANETS.includes(p)).slice(0, 3);
    return Response.json(data);
  } catch (e) {
    console.error("face reading failed", e);
    return Response.json({ error: "Reading failed. Please try again." }, { status: 500 });
  }
}
