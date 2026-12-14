// Written reading for modern Western astrology — houses (whole-sign from the Ascendant), their modern rulers,
// planets in them, natal aspects to the key planet of each life area, and a year-by-year timeline of Jupiter and
// Saturn transits to the natal Sun, Moon, Venus, Ascendant and Midheaven (10 years back and forward).
import { ASPECT_SI, PLANET_FUNCTION_SI, SIGN_STYLE_SI, SUN_SI, WHOUSE_SI, WMOON_SI, ASC_SI, W_BODY_SI, W_SIGN_SI } from "../si/western";
import { ASC_TEXT, ASPECT_TEXT, MOON_TEXT, PLANET_FUNCTION, SIGN_STYLE, SUN_TEXT, WHOUSE, W_SIGNS, computeWestern, tropical, type WBody } from "../western/engine";
import { MODERN_RULER } from "../evolutionary/engine";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";

type W = ReturnType<typeof computeWestern>;
const GOOD: WBody[] = ["Venus", "Jupiter"], HARD: WBody[] = ["Saturn", "Mars", "Pluto"];
const ASP: [string, number, number, string][] = [["conjunction", 0, 6, "යුතිය"], ["sextile", 60, 4, "ෂඩ්‍යංශය"], ["square", 90, 6, "කේන්ද්‍ර දෘෂ්ටිය"], ["trine", 120, 6, "ත්‍රිකෝණය"], ["opposition", 180, 6, "සප්තම දෘෂ්ටිය"]];
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const aspectOf = (a: number, b: number) => ASP.find(([, ang, orb]) => Math.abs(sep(a, b) - ang) <= orb);

export function westernReading(w: W, birthYear: number, now: number): SystemReading {
  const pt = (id: WBody) => w.points.find((p) => p.id === id)!;
  const inH = (h: number) => w.points.filter((p) => p.house === h);
  const signOf = (h: number) => (w.ascSign + h - 1) % 12;
  const ruler = (h: number) => MODERN_RULER[signOf(h)];
  const planetLine = (p: ReturnType<typeof pt>): Bi => [`${p.id} in ${W_SIGNS[p.sign].name} expresses ${PLANET_FUNCTION[p.id]} ${SIGN_STYLE[p.sign]}`, `${W_SIGN_SI[p.sign]} හි ${W_BODY_SI[p.id]} ${PLANET_FUNCTION_SI[p.id]} ${SIGN_STYLE_SI[p.sign]} ප්‍රකාශ කරයි`];
  const houseText = (h: number): Bi[] => {
    const r = ruler(h), rp = pt(r), occ = inH(h);
    return [
      bi(`House ${h} — ${WHOUSE[h - 1]} — begins in ${W_SIGNS[signOf(h)].name}. ${occ.length ? `It holds ${occ.map((p) => planetLine(p)[0]).join("; ")}.` : "No planet is here, so its ruler tells the story."}`, `${h} වැනි භාවය — ${WHOUSE_SI[h - 1]} — ${W_SIGN_SI[signOf(h)]} රාශියෙන් ආරම්භ වේ. ${occ.length ? `එහි ${occ.map((p) => planetLine(p)[1]).join("; ")}.` : "මෙහි ග්‍රහයෙකු නැති බැවින් එහි අධිපතියා කතාව කියයි."}`),
      bi(`Its ruler ${r} sits in house ${rp.house} (${WHOUSE[rp.house - 1]}) — so these matters are tied to that part of life.`, `එහි අධිපති ${W_BODY_SI[r]} ${rp.house} වැනි භාවයේ (${WHOUSE_SI[rp.house - 1]}) සිටී — එබැවින් මෙම කාරණා ජීවිතයේ එම අංශයට බැඳී ඇත.`),
    ];
  };
  const aspectsTo = (id: WBody): Bi[] => w.aspects.filter((a) => a.a === id || a.b === id).slice(0, 3).map((a) => {
    const o = a.a === id ? a.b : a.a;
    return bi(`${id} ${a.type.toLowerCase()} ${o} (orb ${a.orb.toFixed(1)}°): they ${ASPECT_TEXT[a.type]} — ${PLANET_FUNCTION[id]} meets ${PLANET_FUNCTION[o]}.`, `${W_BODY_SI[id]} ${ASPECT_SI[a.type][0]} ${W_BODY_SI[o]} (${a.orb.toFixed(1)}°): ඔවුන් ${ASPECT_SI[a.type][1]} — ${PLANET_FUNCTION_SI[id]} හා ${PLANET_FUNCTION_SI[o]} හමු වේ.`);
  });
  const score = (hs: number[], key: WBody) => {
    let s = hs.reduce((a, h) => a + inH(h).filter((p) => GOOD.includes(p.id)).length - inH(h).filter((p) => HARD.includes(p.id)).length * 0.75, 0);
    for (const a of w.aspects.filter((x) => x.a === key || x.b === key)) {
      const o = a.a === key ? a.b : a.a, soft = a.type === "Trine" || a.type === "Sextile", hard = a.type === "Square" || a.type === "Opposition";
      if (GOOD.includes(o)) s += hard ? 0.25 : 0.75; else if (HARD.includes(o)) s += soft ? 0.25 : hard ? -0.75 : -0.25; else s += soft ? 0.25 : hard ? -0.25 : 0;
    }
    return scoreOf(s, 1, -1);
  };
  const area = (a: RArea, hs: number[], key: WBody, extra: Bi[] = []): AreaReading => ({ area: a, score: score(hs, key), text: [...hs.flatMap(houseText), bi(`Key planet: ${key} in house ${pt(key).house} — ${planetLine(pt(key))[0]}.`, `ප්‍රධාන ග්‍රහයා: ${pt(key).house} වැනි භාවයේ ${W_BODY_SI[key]} — ${planetLine(pt(key))[1]}.`), ...aspectsTo(key), ...extra], why: [] });

  const sun = pt("Sun"), moon = pt("Moon");
  const el = Object.entries(w.elements).sort((a, b) => b[1] - a[1]);
  const EL_SI: Record<string, string> = { Fire: "ගිනි", Earth: "පෘථිවි", Air: "වායු", Water: "ජල" };
  const areas: AreaReading[] = [
    { area: "personality", score: 0, why: [], text: [
      bi(SUN_TEXT[sun.sign], SUN_SI[sun.sign]), bi(MOON_TEXT[moon.sign], WMOON_SI[moon.sign]), bi(ASC_TEXT[w.ascSign], ASC_SI[w.ascSign]),
      bi(`Your strongest element is ${el[0][0]} and the weakest ${el.at(-1)![0]}: ${el[0][0] === "Fire" ? "enthusiasm and courage lead" : el[0][0] === "Earth" ? "practical sense and patience lead" : el[0][0] === "Air" ? "ideas and communication lead" : "feelings and intuition lead"}; consciously develop ${el.at(-1)![0] === "Fire" ? "initiative" : el.at(-1)![0] === "Earth" ? "routine and follow-through" : el.at(-1)![0] === "Air" ? "detachment and talking things through" : "emotional openness"}.`, `ඔබේ ප්‍රබලම මූලද්‍රව්‍යය ${EL_SI[el[0][0]]}, දුර්වලම ${EL_SI[el.at(-1)![0]]}: ${el[0][0] === "Fire" ? "උද්යෝගය හා ධෛර්යය ඉදිරියෙන්" : el[0][0] === "Earth" ? "ප්‍රායෝගික බුද්ධිය හා ඉවසීම ඉදිරියෙන්" : el[0][0] === "Air" ? "අදහස් හා සන්නිවේදනය ඉදිරියෙන්" : "හැඟීම් හා අන්තර් ඥානය ඉදිරියෙන්"}; ${el.at(-1)![0] === "Fire" ? "මුලපිරීම" : el.at(-1)![0] === "Earth" ? "චර්යාව හා අවසානය දක්වා කිරීම" : el.at(-1)![0] === "Air" ? "දුරස්ථභාවය හා කතා කර විසඳීම" : "හැඟීම් විවෘතව ප්‍රකාශ කිරීම"} දැනුවත්ව වර්ධනය කරන්න.`),
    ] },
    area("career", [10], "Saturn", [bi(`Your Midheaven is in ${W_SIGNS[Math.floor(w.mc / 30)].name}: in your public and working life you act ${SIGN_STYLE[Math.floor(w.mc / 30)]}.`, `ඔබේ මධ්‍ය අහස ${W_SIGN_SI[Math.floor(w.mc / 30)]} හි: වැඩේදී ඔබ ${SIGN_STYLE_SI[Math.floor(w.mc / 30)]} ක්‍රියා කරන අයෙකු ලෙස පෙනේ.`)]),
    area("money", [2, 8], "Jupiter"),
    area("marriage", [7], "Venus"),
    area("health", [6], "Mars", [bi("Astrology shows tendencies only — please see a doctor for any health concern.", "ජ්‍යොතිෂය නැඹුරු පමණක් පෙන්වයි — ඕනෑම සෞඛ්‍ය ගැටලුවකට වෛද්‍යවරයෙකු හමුවන්න.")]),
    area("family", [4, 5], "Moon"),
    area("education", [3, 9], "Mercury"),
    area("spiritual", [12], "Neptune"),
  ];

  // Timeline: Jupiter and Saturn on 1 July each year vs natal points (incl. Jupiter/Saturn returns).
  const targets: [string, string, number][] = [["Sun", "සූර්යයා", sun.lon], ["Moon", "චන්ද්‍රයා", moon.lon], ["Venus", "සිකුරු", pt("Venus").lon], ["Ascendant", "ලග්නය", w.asc], ["Midheaven", "මධ්‍ය අහස", w.mc], ["natal Saturn", "උපන් සෙනසුරු", pt("Saturn").lon], ["natal Jupiter", "උපන් ගුරු", pt("Jupiter").lon]];
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < birthYear) continue;
    const d = new Date(Date.UTC(y, 6, 1));
    const hits: { en: string; si: string; v: number }[] = [];
    for (const body of ["Jupiter", "Saturn"] as const) {
      const lon = tropical(body, d);
      for (const [en, si, t] of targets) {
        if ((body === "Jupiter" && en === "natal Saturn") || (body === "Saturn" && en === "natal Jupiter")) continue;
        const a = aspectOf(lon, t);
        if (!a || (a[0] === "sextile")) continue;
        const ret = (body === "Saturn" && en === "natal Saturn") || (body === "Jupiter" && en === "natal Jupiter");
        const v = body === "Jupiter" ? (a[0] === "square" || a[0] === "opposition" ? 0.25 : 1) : a[0] === "trine" ? 0.5 : -1;
        hits.push({ en: `${body} ${ret && a[0] === "conjunction" ? "return" : `${a[0]} ${en}`}`, si: `${body === "Jupiter" ? "ගුරු" : "සෙනසුරු"} ${ret && a[0] === "conjunction" ? "ආපසු පැමිණීම" : `${si} ${a[3]}`}`, v });
      }
    }
    const s = hits.reduce((a, h) => a + h.v, 0);
    timing.push({
      when: bi(`${y} · Jupiter ${W_SIGNS[Math.floor(tropical("Jupiter", d) / 30)].name} · Saturn ${W_SIGNS[Math.floor(tropical("Saturn", d) / 30)].name}`, `${y} · ගුරු ${W_SIGN_SI[Math.floor(tropical("Jupiter", d) / 30)]} · සෙනසුරු ${W_SIGN_SI[Math.floor(tropical("Saturn", d) / 30)]}`),
      text: bi(hits.length ? `${hits.map((h) => h.en).join("; ")}. ${s > 0.5 ? "Jupiter's support dominates — expansion, opportunities and good luck." : s < -0.5 ? "Saturn's tests dominate — hard work, responsibility and restructuring; results come later." : "Mixed influences — progress with some effort."}` : "No major Jupiter or Saturn contact with your key points — a steady, ordinary year.", hits.length ? `${hits.map((h) => h.si).join("; ")}. ${s > 0.5 ? "ගුරුගේ සහාය ප්‍රමුඛයි — ව්‍යාප්තිය, අවස්ථා හා වාසනාව." : s < -0.5 ? "සෙනසුරුගේ පරීක්ෂා ප්‍රමුඛයි — වෙහෙස, වගකීම හා ප්‍රතිසංස්කරණය; ප්‍රතිඵල පසුව." : "මිශ්‍ර බලපෑම් — යම් උත්සාහයක් සමඟ දියුණුව."}` : "ඔබේ ප්‍රධාන ලක්ෂ්‍ය සමඟ ගුරු හෝ සෙනසුරු ප්‍රධාන සම්බන්ධයක් නැත — ස්ථාවර, සාමාන්‍ය වසරකි."),
      score: scoreOf(s, 0.75, -0.75), current: y === now, past: y < now,
    });
  }

  const hardSaturn = w.aspects.filter((a) => (a.a === "Saturn" || a.b === "Saturn") && (a.type === "Square" || a.type === "Opposition")).length;
  return {
    id: "western",
    name: bi("Western astrology", "බටහිර ජ්‍යොතිෂය"),
    overview: [
      bi(`Modern Western astrology uses the tropical zodiac (tied to the seasons). Your Sun is in ${W_SIGNS[sun.sign].name}, Moon in ${W_SIGNS[moon.sign].name} and Ascendant in ${W_SIGNS[w.ascSign].name} — the core self, the emotional self and the way you meet the world.`, `නූතන බටහිර ජ්‍යොතිෂය සායන රාශි චක්‍රය (ඍතු සමඟ බැඳී) භාවිත කරයි. ඔබේ සූර්යයා ${W_SIGN_SI[sun.sign]}, චන්ද්‍රයා ${W_SIGN_SI[moon.sign]}, ලග්නය ${W_SIGN_SI[w.ascSign]} — මූලික ආත්මය, හැඟීම්බර ආත්මය හා ඔබ ලෝකයට මුහුණ දෙන ආකාරය.`),
      bi(`Each life area below is read from its house (whole-sign from the Ascendant), the modern ruler of that house, the planets in it and the aspects to its key planet. The timeline follows Jupiter (growth) and Saturn (tests and maturity) across your key points.`, `පහත සෑම ජීවන අංශයක්ම එහි භාවය, එම භාවයේ නූතන අධිපතියා, එහි ග්‍රහයින් හා එහි ප්‍රධාන ග්‍රහයාට දෘෂ්ටි අනුව කියවයි. කාල රේඛාව ඔබේ ප්‍රධාන ලක්ෂ්‍ය හරහා ගුරු (වර්ධනය) හා සෙනසුරු (පරීක්ෂා හා පරිණතභාවය) අනුගමනය කරයි.`),
    ],
    areas,
    timing,
    advice: [
      bi("Start big projects when Jupiter makes a conjunction or trine to your Sun, Ascendant or Midheaven (marked green in the timeline).", "ගුරු ඔබේ සූර්යයා, ලග්නය හෝ මධ්‍ය අහසට යුතිය හෝ ත්‍රිකෝණය සාදන විට විශාල ව්‍යාපෘති ආරම්භ කරන්න (කාල රේඛාවේ කොළ පැහැයෙන්)."),
      bi("In Saturn years, simplify, commit and build slowly — what you build then lasts.", "සෙනසුරු වසරවල සරල කරන්න, කැපවී සෙමින් ගොඩනගන්න — එවිට ගොඩනගන දේ කල් පවතී."),
    ],
    remedies: [
      ...(hardSaturn ? [bi("Saturn under tension in your chart: regular routines, patience with elders and service to people in need turn its pressure into strength.", "ඔබේ කේන්දරයේ ආතතියට ලක් වූ සෙනසුරු: නිතිපතා චර්යාව, වැඩිහිටියන් සමඟ ඉවසීම හා අසරණයින්ට සේවය එහි පීඩනය ශක්තියක් බවට පත් කරයි.")] : []),
      bi("Western astrology's remedy is awareness: know your weaker element and build it through habits — exercise for Fire, routine for Earth, learning for Air, rest and art for Water.", "බටහිර ජ්‍යොතිෂයේ පිළියම දැනුවත්භාවයයි: ඔබේ දුර්වල මූලද්‍රව්‍යය දැනගෙන පුරුදු මගින් ගොඩනගන්න — ගින්නට ව්‍යායාම, පෘථිවියට චර්යාව, වායුවට ඉගෙනීම, ජලයට විවේකය හා කලාව."),
    ],
    method: bi("Tropical zodiac (astronomy-engine), whole-sign houses from the Ascendant, modern rulers, major aspects with standard orbs; timeline = Jupiter/Saturn positions on 1 July each year against natal Sun, Moon, Venus, Ascendant, Midheaven and their own natal places (orb 6°, sextiles ignored).", "සායන රාශි චක්‍රය, සම්පූර්ණ-රාශි භාව, නූතන අධිපතීන්, ප්‍රධාන දෘෂ්ටි; කාල රේඛාව = ගුරු/සෙනසුරු ගෝචර."),
  };
}
