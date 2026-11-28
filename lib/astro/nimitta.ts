// නිමිති බැලීම — reading the omen of the moment a question is asked (Prashna Marga / Muhurta rules).
import { NAKSHATRAS, PLANETS, type PlanetId } from "./constants";
import { houseFrom, type Chart } from "./engine";
import { PRASHNA_TOPICS, judgePrashna } from "./prashna";

type T2 = [string, string];

// Classical nakshatra natures (Muhurta texts)
const NAK_NATURE: Record<number, { kind: T2; effect: T2; score: number }> = {};
const set = (idx: number[], kind: T2, effect: T2, score: number) => idx.forEach((i) => (NAK_NATURE[i] = { kind, effect, score }));
set([3, 11, 20, 25], ["Fixed (Dhruva)", "ධ්‍රුව (ස්ථිර)"], ["lasting, permanent results — good for land, marriage, settlement", "කල් පවතින, ස්ථිර ප්‍රතිඵල — ඉඩම්, විවාහ, පදිංචිය සඳහා යහපත්"], 1);
set([6, 14, 21, 22, 23], ["Movable (Chara)", "චර"], ["movement and change — good for travel, vehicles, going abroad", "චලනය සහ වෙනස — ගමන්, වාහන, විදේශගත වීම සඳහා යහපත්"], 0.5);
set([0, 7, 12], ["Quick (Kshipra)", "ක්ෂිප්‍ර (ඉක්මන්)"], ["quick results — business, medicine, learning", "ඉක්මන් ප්‍රතිඵල — ව්‍යාපාර, ප්‍රතිකාර, ඉගෙනීම"], 1);
set([4, 13, 16, 26], ["Soft (Mridu)", "මෘදු"], ["gentle, friendly results — love, friendship, arts", "මෘදු, මිත්‍රශීලී ප්‍රතිඵල — ආදරය, මිත්‍රත්වය, කලාව"], 1);
set([5, 8, 17, 18], ["Sharp (Tikshna)", "තීක්ෂ්ණ"], ["harsh, cutting energy — separation or struggle before success", "රළු, කපා දමන ශක්තිය — සාර්ථකත්වයට පෙර වෙන්වීම් හෝ අරගල"], -1);
set([1, 9, 10, 19, 24], ["Fierce (Ugra)", "උග්‍ර"], ["fierce energy — obstacles, quarrels; patience needed", "උග්‍ර ශක්තිය — බාධා, ආරවුල්; ඉවසීම අවශ්‍යයි"], -1);
set([2, 15], ["Mixed (Mishra)", "මිශ්‍ර"], ["mixed results — partly good, partly difficult", "මිශ්‍ර ප්‍රතිඵල — කොටසක් සුබ, කොටසක් අපහසු"], 0);

// Tithi groups: Nanda 1,6,11 · Bhadra 2,7,12 · Jaya 3,8,13 · Rikta 4,9,14 · Purna 5,10,15
const TITHI_GROUP: [T2, T2, number][] = [
  [["Nanda", "නන්දා"], ["joy — good beginnings", "සතුට — යහපත් ආරම්භ"], 1],
  [["Bhadra", "භද්‍රා"], ["well-being — good for steady work", "යහපැවැත්ම — ස්ථාවර වැඩ සඳහා යහපත්"], 1],
  [["Jaya", "ජයා"], ["victory — good for competition and disputes", "ජයග්‍රහණය — තරඟ සහ ආරවුල් සඳහා යහපත්"], 1],
  [["Rikta", "රික්තා"], ["empty — matters tend to stay incomplete", "හිස් — කාරණා අසම්පූර්ණව පැවතීමට ඉඩ ඇත"], -1.5],
  [["Purna", "පූර්ණා"], ["full — completion and fulfilment", "පූර්ණ — සම්පූර්ණ වීම සහ ඉටුවීම"], 1.5],
];

const BENEFIC: PlanetId[] = ["Jupiter", "Venus", "Mercury", "Moon"];

export interface NimittaStep { title: T2; detail: T2; good: number }

export function readNimitta(topicId: string, place: { place: string; lat: number; lon: number; timezone: string }, number: number | null, now = new Date()) {
  const base = judgePrashna(topicId, place, now);
  const chart: Chart = base.chart;
  const p = chart.planets;
  const steps: NimittaStep[] = [];
  let score = base.score;

  // 1. Prashna lagna (moment chart) — from the classical horary judgement
  steps.push({
    title: ["Prashna lagna (chart of this moment)", "ප්‍රශ්න ලග්නය (මෙම මොහොතේ කේන්දරය)"],
    detail: [`The chart of the moment gives a base verdict of ${base.verdict}.`, `මෙම මොහොතේ කේන්දරය මූලික වශයෙන් ${({ YES: "ඔව්", NO: "නැත", DELAYED: "ප්‍රමාද වී" } as Record<string, string>)[base.verdict]} පෙන්වයි.`],
    good: base.verdict === "YES" ? 1 : base.verdict === "NO" ? -1 : 0,
  });

  // 2. Nakshatra of the moment
  const nk = p.Moon.nakshatra;
  const nn = NAK_NATURE[nk];
  score += nn.score;
  steps.push({
    title: [`Nakshatra of the moment: ${NAKSHATRAS[nk].name} — ${nn.kind[0]}`, `මොහොතේ නැකත: ${NAKSHATRAS[nk].sinhala} — ${nn.kind[1]}`],
    detail: [`This star brings ${nn.effect[0]}.`, `මෙම නැකත ${nn.effect[1]} ගෙන එයි.`],
    good: Math.sign(nn.score),
  });

  // 3. Tithi
  const elong = ((p.Moon.longitude - p.Sun.longitude) % 360 + 360) % 360;
  const tithiNo = Math.floor(elong / 12) % 15; // 0..14 within the paksha
  const g = TITHI_GROUP[tithiNo % 5];
  const waxing = elong < 180;
  score += g[2] + (waxing ? 0.5 : -0.5);
  steps.push({
    title: [`Tithi: ${chart.panchanga.tithi} (${g[0][0]})`, `තිථිය: ${waxing ? "පුර" : "අව"} පක්ෂයේ ${tithiNo + 1} වන තිථිය (${g[0][1]})`],
    detail: [`${g[1][0]}; the Moon is ${waxing ? "waxing — matters grow" : "waning — matters slow down"}.`, `${g[1][1]}; චන්ද්‍රයා ${waxing ? "වැඩෙමින් — කාරණා වර්ධනය වේ" : "අඩු වෙමින් — කාරණා මන්දගාමී වේ"}.`],
    good: Math.sign(g[2]),
  });

  // 4. Weekday lord
  const WEEK: PlanetId[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const wl = WEEK[chart.panchanga.weekday];
  const wGood = BENEFIC.includes(wl) ? 1 : wl === "Sun" ? 0 : -1;
  score += wGood * 0.5;
  steps.push({
    title: [`Weekday lord: ${wl}`, `වාර අධිපති: ${PLANETS[wl].sinhala}`],
    detail: wGood > 0 ? ["A benefic day — the matter is supported.", "ශුභ ග්‍රහයෙකුගේ දිනයකි — කාරණයට සහාය ලැබේ."] : wGood < 0 ? ["A malefic day — expect effort and delay.", "පාප ග්‍රහයෙකුගේ දිනයකි — උත්සාහය සහ ප්‍රමාද අපේක්ෂා කරන්න."] : ["A neutral day.", "මධ්‍යස්ථ දිනයකි."],
    good: wGood,
  });

  // 5. Number (Arudha) chosen by the asker, 1–108
  let arudha: number | null = null;
  if (number && number >= 1 && number <= 108) {
    arudha = Math.floor((number - 1) / 9) % 12;
    const fromLagna = houseFrom(chart.lagna.sign, arudha);
    const occ = Object.values(p).filter((x) => x.sign === arudha);
    const benOcc = occ.filter((x) => BENEFIC.includes(x.id)).length - occ.filter((x) => !BENEFIC.includes(x.id) && x.id !== "Sun").length;
    const posGood = [1, 4, 5, 7, 9, 10, 11].includes(fromLagna) ? 1 : [6, 8, 12].includes(fromLagna) ? -1 : 0;
    const a = posGood + Math.sign(benOcc) * 0.5;
    score += a;
    steps.push({
      title: [`Number ${number} → Arudha sign ${arudha + 1}`, `අංකය ${number} → ආරූඪ රාශිය ${arudha + 1}`],
      detail: [`The Arudha falls in house ${fromLagna} from the Prashna lagna${occ.length ? ` with ${occ.map((x) => x.id).join(", ")}` : ""} — ${a > 0 ? "favourable" : a < 0 ? "unfavourable" : "neutral"}.`, `ආරූඪය ප්‍රශ්න ලග්නයේ සිට ${fromLagna} වන භාවයේ${occ.length ? `, එහි ${occ.map((x) => PLANETS[x.id].sinhala).join(", ")}` : ""} — ${a > 0 ? "සුබයි" : a < 0 ? "අසුබයි" : "මධ්‍යස්ථයි"}.`],
      good: Math.sign(a),
    });
  }

  const verdict: "YES" | "NO" | "DELAYED" = score >= 3 ? "YES" : score <= 0 ? "NO" : "DELAYED";
  const topic = PRASHNA_TOPICS.find((t) => t.id === topicId)!;

  // Estimated time window (Prashna rule: movable lagna = quick, dual = medium, fixed = slow)
  const quality = chart.lagna.sign % 3; // 0 movable, 1 fixed, 2 dual
  let months = quality === 0 ? 1.5 : quality === 2 ? 3 : 6;
  if (nn.kind[0].startsWith("Quick")) months *= 0.6;
  if (nn.kind[0].startsWith("Fixed")) months *= 1.3;
  if (nn.score < 0) months *= 1.5;
  if (!waxing) months += 1;
  if (verdict === "DELAYED") months *= 1.8;
  const from = new Date(now.getTime() + months * 0.6 * 30.44 * 86400000);
  const to = new Date(now.getTime() + months * 1.4 * 30.44 * 86400000);

  const good = steps.filter((s) => s.good > 0), bad = steps.filter((s) => s.good < 0);
  const mf = (d: Date, si: boolean) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { month: "long", year: "numeric" });
  const explanation = (si: boolean, question: string) => {
    const q = question.trim() ? (si ? `“${question.trim()}” යන ඔබේ ප්‍රශ්නයට` : `For your question “${question.trim()}”`) : si ? "ඔබේ ප්‍රශ්නයට" : "For your question";
    if (si) {
      const parts = [
        `${q} මෙම මොහොතේ නිමිති ${good.length}ක් සුබ සහ ${bad.length}ක් අසුබ ලෙස පෙනේ.`,
        good.length ? `සුබ කරුණු: ${good.map((s) => s.title[1]).join("; ")}.` : "",
        bad.length ? `බාධා: ${bad.map((s) => s.title[1]).join("; ")}.` : "",
        verdict === "YES" ? `එබැවින් කාරණය සාර්ථක වීමට ඉඩ වැඩියි. බොහෝ විට ${mf(from, true)} සිට ${mf(to, true)} අතර කාලයේ ප්‍රතිඵල ලැබේ.`
          : verdict === "NO" ? `එබැවින් මෙම මොහොතේ නිමිති අනුව කාරණය ඉක්මනින් සාර්ථක වීමට ඉඩ අඩුයි. වෙනත් ක්‍රමයක් සලකා බලන්න, පිළියම් කර, ${mf(to, true)} පමණ නැවත විමසන්න.`
          : `එබැවින් කාරණය සිදු විය හැකි නමුත් ප්‍රමාදයකින් සහ උත්සාහයෙන් පසුවයි — බොහෝ විට ${mf(from, true)} සිට ${mf(to, true)} අතර.`,
        `ප්‍රධාන පිළියම: කාරණයේ අධිපති ${PLANETS[base.houseLord].sinhala} ශක්තිමත් කරන්න (පහත බලන්න).`,
      ];
      return parts.filter(Boolean).join(" ");
    }
    const parts = [
      `${q}, the omens of this moment show ${good.length} favourable and ${bad.length} unfavourable signs.`,
      good.length ? `In favour: ${good.map((s) => s.title[0]).join("; ")}.` : "",
      bad.length ? `Obstacles: ${bad.map((s) => s.title[0]).join("; ")}.` : "",
      verdict === "YES" ? `So the matter is likely to succeed, most likely between ${mf(from, false)} and ${mf(to, false)}.`
        : verdict === "NO" ? `So by the omens of this moment the matter is unlikely to succeed soon. Consider another way, do the remedies, and ask again around ${mf(to, false)}.`
        : `So it can happen, but after delay and effort — most likely between ${mf(from, false)} and ${mf(to, false)}.`,
      `Main remedy: strengthen ${base.houseLord}, lord of the matter (see below).`,
    ];
    return parts.filter(Boolean).join(" ");
  };

  return { base, chart, steps, score, verdict, arudha, topic, houseLord: base.houseLord, lagnaLord: base.lagnaLord, timing: base.timing, from, to, explanation };
}
