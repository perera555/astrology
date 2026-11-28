// නිමිති බැලීම — reading the omen of the moment a question is asked (Prashna Marga / Muhurta rules).
import { NAKSHATRAS, PLANETS, type PlanetId } from "./constants";
import { houseFrom, siderealLongitude, type Chart } from "./engine";
import { PRASHNA_TOPICS, judgePrashna } from "./prashna";
import * as Astronomy from "astronomy-engine";

const HORA_ORDER: PlanetId[] = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];
const WEEK_LORD: PlanetId[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
// Rahu Kalaya: which 1/8 part of daytime (1-based), by weekday Sun..Sat
const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];

/** Vedic day (sunrise to sunrise) around the moment: hora lord, Rahu Kalaya window, sunrise/sunset. */
export function momentTimes(now: Date, lat: number, lon: number, timezone: string) {
  const obs = new Astronomy.Observer(lat, lon, 0);
  const DAY = 86400000;
  let rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, new Date(now.getTime() - DAY), 1)?.date ?? new Date(now.getTime() - 6 * 3600000);
  const nextRise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, rise, 1.5)?.date;
  if (nextRise && nextRise.getTime() - rise.getTime() > 3600000 && nextRise <= now) rise = nextRise;
  const set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, rise, 1)?.date ?? new Date(rise.getTime() + 12 * 3600000);
  const rise2 = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, new Date(set.getTime()), 1)?.date ?? new Date(rise.getTime() + DAY);
  // weekday of the sunrise in local time
  const wdName = new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short" }).format(rise);
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wdName);
  const isDay = now < set;
  const len = isDay ? (set.getTime() - rise.getTime()) / 12 : (rise2.getTime() - set.getTime()) / 12;
  const idx = Math.floor((now.getTime() - (isDay ? rise : set).getTime()) / len);
  const horaNo = Math.min(23, (isDay ? 0 : 12) + Math.max(0, idx));
  const horaLord = HORA_ORDER[(HORA_ORDER.indexOf(WEEK_LORD[wd]) + horaNo) % 7];
  const part = (set.getTime() - rise.getTime()) / 8;
  const rkFrom = new Date(rise.getTime() + (RAHU_PART[wd] - 1) * part);
  const rkTo = new Date(rkFrom.getTime() + part);
  const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit" }).format(d);
  return { weekday: wd, horaLord, horaNo: horaNo + 1, inRahuKala: now >= rkFrom && now < rkTo, rahuKala: `${fmt(rkFrom)} – ${fmt(rkTo)}`, sunrise: fmt(rise), sunset: fmt(set) };
}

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

  // 4b. Hora (planetary hour) and Rahu Kalaya of the exact moment
  const mt = momentTimes(now, place.lat, place.lon, place.timezone);
  {
    const h = mt.horaLord;
    const friendly = h === base.houseLord || h === base.lagnaLord || BENEFIC.includes(h);
    const hg = friendly ? 1 : h === "Sun" ? 0 : -1;
    score += hg * 0.75;
    steps.push({
      title: [`Hora of the moment: ${h} (hour ${mt.horaNo} of the day · sunrise ${mt.sunrise}, sunset ${mt.sunset})`, `මොහොතේ හෝරාව: ${PLANETS[h].sinhala} හෝරාව (දිනයේ ${mt.horaNo} වන හෝරාව · හිරු උදාව ${mt.sunrise}, හිරු බැසීම ${mt.sunset})`],
      detail: h === base.houseLord
        ? ["The hour is ruled by the very planet of your matter — a strong omen that the question is \"alive\" now.", "හෝරාව පාලනය කරන්නේ ඔබේ කාරණයේම අධිපති ග්‍රහයා — ප්‍රශ්නය දැන් ක්‍රියාකාරී බවට ප්‍රබල නිමිත්තකි."]
        : friendly ? ["A benefic hour — the time of asking supports the matter.", "ශුභ හෝරාවකි — ප්‍රශ්නය ඇසූ වේලාව කාරණයට සහාය දෙයි."]
        : hg < 0 ? ["A malefic hour — obstacles or delay around the matter.", "පාප හෝරාවකි — කාරණය වටා බාධා හෝ ප්‍රමාද."] : ["A neutral hour (Sun) — depends on effort and authority.", "මධ්‍යස්ථ (රවි) හෝරාවකි — උත්සාහය සහ බලධාරීන් මත රඳා පවතී."],
      good: hg,
    });
    if (mt.inRahuKala) score -= 1;
    steps.push({
      title: [`Rahu Kalaya today: ${mt.rahuKala}`, `අද රාහු කාලය: ${mt.rahuKala}`],
      detail: mt.inRahuKala
        ? ["The question was asked INSIDE Rahu Kalaya — Sri Lankan tradition reads this as hindrance; ask again or begin the matter after this period.", "ප්‍රශ්නය ඇසුවේ රාහු කාලය තුළයි — ශ්‍රී ලාංකීය සම්ප්‍රදායට අනුව මෙය බාධාවකි; මෙම කාලයෙන් පසු නැවත අසන්න හෝ කාරණය ආරම්භ කරන්න."]
        : ["The question was asked outside Rahu Kalaya — no hindrance from this side. Avoid starting the matter during this window.", "ප්‍රශ්නය ඇසුවේ රාහු කාලයෙන් පිටතයි — මේ පැත්තෙන් බාධාවක් නැත. මෙම කාලය තුළ කාරණය ආරම්භ නොකරන්න."],
      good: mt.inRahuKala ? -1 : 0,
    });
  }

  // 5. Ithasala / Ishrafa (Tajika horary): is the asker's lord applying to an aspect with the matter's lord?
  {
    const a = base.lagnaLord, b = base.houseLord;
    if (a === b) {
      score += 1;
      steps.push({ title: ["Same lord for you and the matter", "ඔබටත් කාරණයටත් එකම අධිපති"], detail: ["Your own planet rules the matter — it is largely in your hands.", "කාරණය පාලනය කරන්නේ ඔබේම ග්‍රහයාය — එය බොහෝ දුරට ඔබේ අතේ ඇත."], good: 1 });
    } else {
      const sepAt = (t: Date) => { const d = Math.abs(((siderealLongitude(a, t) - siderealLongitude(b, t) + 540) % 360) - 180); return d; };
      const s0 = sepAt(now), s1 = sepAt(new Date(now.getTime() + 86400000));
      let found: { ang: number; orb0: number; orb1: number } | null = null;
      for (const ang of [0, 60, 90, 120, 180]) {
        const orb0 = Math.abs(s0 - ang), orb1 = Math.abs(s1 - ang);
        if (orb0 <= 12 && (!found || orb0 < found.orb0)) found = { ang, orb0, orb1 };
      }
      const AN: Record<number, [string, string]> = { 0: ["conjunction", "යුතිය"], 60: ["sextile", "ෂඩ්‍යංශය"], 90: ["square", "කේන්ද්‍ර දෘෂ්ටිය"], 120: ["trine", "ත්‍රිකෝණය"], 180: ["opposition", "සප්තම දෘෂ්ටිය"] };
      if (found && found.orb1 < found.orb0) {
        const hard = found.ang === 90 || found.ang === 180;
        score += hard ? 0.75 : 1.5;
        steps.push({
          title: [`Ithasala — ${a} is applying to ${b} (${AN[found.ang][0]})`, `ඉත්තසාල — ${PLANETS[a].sinhala} ${PLANETS[b].sinhala} වෙත ${AN[found.ang][1]} දෙසට ළඟා වෙමින්`],
          detail: hard
            ? ["The two planets are coming together — the matter will happen, but through effort or struggle.", "ග්‍රහයින් දෙදෙනා එකට පැමිණෙමින් සිටී — කාරණය සිදු වේ, නමුත් උත්සාහයෙන් හෝ අරගලයකින් පසුවයි."]
            : ["The two planets are coming together in harmony — the classic horary sign that the matter WILL happen.", "ග්‍රහයින් දෙදෙනා සමගියෙන් එකට පැමිණෙමින් සිටී — කාරණය සිදු වන බවට වන සම්භාව්‍ය ප්‍රශ්න ලකුණයි."],
          good: 1,
        });
      } else if (found) {
        score -= 1;
        steps.push({
          title: [`Ishrafa — ${a} is separating from ${b}`, `ඉශ්‍රාෆ — ${PLANETS[a].sinhala} ${PLANETS[b].sinhala} ගෙන් ඉවත් වෙමින්`],
          detail: ["The planets are moving apart — the chance has passed or the matter is ending; a new approach is needed.", "ග්‍රහයින් වෙන් වෙමින් සිටී — අවස්ථාව පසු කර ඇත හෝ කාරණය අවසන් වෙමින් පවතී; නව ප්‍රවේශයක් අවශ්‍යයි."],
          good: -1,
        });
      } else {
        steps.push({
          title: ["No direct link between you and the matter", "ඔබ සහ කාරණය අතර සෘජු සම්බන්ධයක් නැත"],
          detail: ["The matter may need a helper or middle person (a friend, agent or official) to come about.", "කාරණය සිදු වීමට උදව්කරුවෙක් හෝ මැදිහත්කරුවෙක් (මිතුරෙක්, නියෝජිතයෙක් හෝ නිලධාරියෙක්) අවශ්‍ය විය හැක."],
          good: 0,
        });
      }
    }
  }

  // 6. Number (Arudha) chosen by the asker, 1–108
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
