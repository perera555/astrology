import Anthropic from "@anthropic-ai/sdk";
import { PALM_FEATURES } from "@/lib/palm/data";
import { hgetall, hincr, expire } from "@/lib/server/store";

const MAX_BYTES = 4_500_000;
const HOURLY_LIMIT = 10;

const SPEC = PALM_FEATURES.map(
  (f) => `- "${f.id}" (${f.title}: ${f.hint}) — one of: ${f.options.map((o) => `"${o.id}" = ${o.label}`).join("; ")}`,
).join("\n");

const SYSTEM = `You are an experienced palmist (Hasta Samudrika Shastra and Western chiromancy).
You will receive a photo of a person's palm. Look carefully at the hand shape, the major lines, the mounts, the marriage lines and the thumb.
For each feature choose the single option id that best matches what is visible. If a feature cannot be seen clearly, choose your best estimate and list it in "uncertain".
Return ONLY a JSON object of this form, with no other text:
{"isPalm": boolean, "selections": {"<featureId>": "<optionId>", ...}, "uncertain": ["<featureId>", ...], "note": "<one short sentence about photo quality or what you observed>"}
If the image is not a human palm, return {"isPalm": false, "selections": {}, "uncertain": [], "note": "<why>"}.

Features and allowed option ids:
${SPEC}`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "Automatic palm analysis is not enabled yet. Please choose the options manually." }, { status: 503 });
  }
  const { image, gender } = (await request.json().catch(() => ({}))) as { image?: string; gender?: string };
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image ?? "");
  if (!m) return Response.json({ error: "Please upload a JPG, PNG or WebP photo." }, { status: 400 });
  if (m[2].length * 0.75 > MAX_BYTES) return Response.json({ error: "Photo is too large." }, { status: 413 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = `palm-rate:${ip}:${Math.floor(Date.now() / 3600000)}`;
  if (((await hgetall(rl)).count ?? 0) >= HOURLY_LIMIT) return Response.json({ error: "Too many photos this hour — please try again later." }, { status: 429 });
  await hincr(rl, "count");
  await expire(rl, 7200);

  try {
    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: m[1] as "image/jpeg", data: m[2] } },
            { type: "text", text: `This is the ${gender === "female" ? "left hand of a lady" : "right hand of a gentleman"}. Analyse the palm.` },
          ],
        },
      ],
    });
    if (response.stop_reason === "refusal") return Response.json({ error: "The photo could not be analysed. Please choose the options manually." }, { status: 422 });
    const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as {
      isPalm?: boolean;
      selections?: Record<string, string>;
      uncertain?: string[];
      note?: string;
    };
    if (!parsed.isPalm) return Response.json({ error: parsed.note || "This does not look like a palm photo." }, { status: 422 });
    const selections: Record<string, string> = {};
    for (const f of PALM_FEATURES) {
      const v = parsed.selections?.[f.id];
      if (v && f.options.some((o) => o.id === v)) selections[f.id] = v;
    }
    const uncertain = (parsed.uncertain ?? []).filter((u) => PALM_FEATURES.some((f) => f.id === u));
    return Response.json({ selections, uncertain, note: String(parsed.note ?? "").slice(0, 300) });
  } catch (e) {
    console.error("palm analysis failed", e);
    return Response.json({ error: "Analysis failed. Please try again or choose the options manually." }, { status: 500 });
  }
}
