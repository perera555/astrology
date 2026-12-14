// Written reading for Astrocartography — which planet lines run near the birthplace, the current home and major cities.
import type { WBody } from "../western/engine";
import { CITIES, linesNear, type Angle, type AstroCartoChart } from "../astrocarto/engine";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading } from "./types";

export const AC_P_SI: Record<WBody, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු", Uranus: "යුරේනස්", Neptune: "නෙප්චූන්", Pluto: "ප්ලූටෝ" };
export const ANGLE_TEXT: Record<Angle, Bi> = {
  ASC: ["rising line — it shapes your body, energy and how people see you there", "උදා රේඛාව — එහි ඔබේ ශරීරය, ශක්තිය හා අන් අය ඔබ දකින ආකාරය හැඩගස්වයි"],
  MC: ["Midheaven line — it shapes career, reputation and public life there", "මධ්‍ය අහස් රේඛාව — එහි වෘත්තිය, කීර්තිය හා සමාජ ජීවිතය හැඩගස්වයි"],
  DSC: ["setting line — it shapes partners, marriage and dealings with others there", "අස්ත රේඛාව — එහි සහකරුවන්, විවාහය හා අන් අය සමඟ ගනුදෙනු හැඩගස්වයි"],
  IC: ["IC line — it shapes home, family, property and inner peace there", "පාතාල රේඛාව — එහි නිවස, පවුල, දේපළ හා අභ්‍යන්තර සාමය හැඩගස්වයි"],
};
export const BODY_TEXT: Record<WBody, Bi> = {
  Sun: ["confidence, recognition and vitality", "ආත්ම විශ්වාසය, පිළිගැනීම හා ජීවශක්තිය"],
  Moon: ["feeling at home, emotional ties and public popularity", "නිවසක් ලෙස හැඟීම, හැඟීම්බර බැඳීම් හා ජනප්‍රියත්වය"],
  Mercury: ["learning, writing, trade and busy communication", "ඉගෙනීම, ලිවීම, වෙළඳාම හා කාර්යබහුල සන්නිවේදනය"],
  Venus: ["love, beauty, pleasure and easy friendships", "ආදරය, අලංකාරය, සතුට හා පහසු මිත්‍රත්වය"],
  Mars: ["drive and courage, but also conflict, accidents and stress", "උත්සාහය හා ධෛර්යය, නමුත් ගැටුම්, අනතුරු හා ආතතිය ද"],
  Jupiter: ["luck, growth, opportunity and generous people", "වාසනාව, වර්ධනය, අවස්ථා හා ත්‍යාගශීලී මිනිසුන්"],
  Saturn: ["hard work, responsibility, delays and loneliness — but lasting results", "වෙහෙස මහන්සිය, වගකීම, ප්‍රමාද හා හුදෙකලාව — නමුත් කල් පවතින ප්‍රතිඵල"],
  Uranus: ["sudden change, freedom and the unexpected", "හදිසි වෙනස්කම්, නිදහස හා අනපේක්ෂිත දේ"],
  Neptune: ["dreams, spirituality and art — but also confusion and deception", "සිහින, ආධ්‍යාත්මිකත්වය හා කලාව — නමුත් ව්‍යාකූලත්වය හා රැවටීම ද"],
  Pluto: ["power, intensity and deep transformation", "බලය, තීව්‍රතාව හා ගැඹුරු පරිවර්තනය"],
};
const BASE: Record<WBody, number> = { Sun: 0.6, Moon: 0.4, Mercury: 0.3, Venus: 1, Mars: -0.8, Jupiter: 1, Saturn: -0.8, Uranus: -0.4, Neptune: -0.5, Pluto: -0.5 };
/** How much a line (planet on an angle) counts for each life area. */
function weight(area: RArea, b: WBody, a: Angle): number {
  switch (area) {
    case "career": return a === "MC" ? (b === "Saturn" ? -0.3 : b === "Mars" ? 0.2 : BASE[b] + (b === "Sun" ? 0.4 : 0)) : 0;
    case "money": return b === "Jupiter" || b === "Venus" ? 1 : b === "Saturn" || b === "Pluto" ? -0.6 : 0;
    case "marriage": return a === "DSC" ? BASE[b] + (b === "Moon" ? 0.4 : 0) : b === "Venus" ? 0.6 : 0;
    case "health": return a === "ASC" ? BASE[b] : 0;
    case "family": return a === "IC" ? BASE[b] + (b === "Moon" ? 0.5 : 0) : 0;
    case "education": return b === "Mercury" ? 1 : b === "Jupiter" && (a === "MC" || a === "ASC") ? 0.8 : 0;
    case "spiritual": return b === "Neptune" || b === "Jupiter" ? 0.8 : b === "Moon" && a === "IC" ? 0.5 : 0;
    default: return BASE[b];
  }
}
const MAX = 800;
const placeScore = (c: AstroCartoChart, area: RArea, lat: number, lon: number) => linesNear(c, lat, lon, MAX).reduce((s, n) => s + weight(area, n.body, n.angle) * (1 - n.km / MAX), 0);

export function astroCartoReading(c: AstroCartoChart, home: { place: string; lat: number; lon: number }): SystemReading {
  const describe = (lat: number, lon: number): Bi[] =>
    linesNear(c, lat, lon, MAX).slice(0, 4).map((n) => bi(`${n.body} ${n.angle} line, ${n.km} km away: the ${ANGLE_TEXT[n.angle][0]}, bringing ${BODY_TEXT[n.body][0]}.`, `${AC_P_SI[n.body]} ${n.angle} රේඛාව, කි.මී. ${n.km} දුරින්: ${ANGLE_TEXT[n.angle][1]}, ${BODY_TEXT[n.body][1]} ගෙන එයි.`));
  const rank = (area: RArea) => CITIES.map(([en, si, lat, lon]) => ({ en, si, s: placeScore(c, area, lat, lon), top: linesNear(c, lat, lon, MAX).find((n) => weight(area, n.body, n.angle) !== 0) })).filter((x) => x.top);
  const area = (a: RArea, lead: Bi): AreaReading => {
    const r = rank(a), best = [...r].filter((x) => x.s > 0.15).sort((x, y) => y.s - x.s).slice(0, 4), worst = [...r].filter((x) => x.s < -0.15).sort((x, y) => x.s - y.s).slice(0, 3);
    const hs = placeScore(c, a, home.lat, home.lon);
    const fmt = (xs: typeof r, si: boolean) => xs.map((x) => `${si ? x.si : x.en} (${si ? AC_P_SI[x.top!.body] : x.top!.body} ${x.top!.angle})`).join(", ");
    return {
      area: a, score: scoreOf(hs, 0.3, -0.3),
      text: [
        lead,
        bi(`Where you are now (${home.place}): ${hs > 0.3 ? "a supportive place for this" : hs < -0.3 ? "a demanding place for this — handle it with care" : "neutral — no strong line for this"}.`, `ඔබ දැන් සිටින තැන (${home.place}): ${hs > 0.3 ? "මේ සඳහා සහායක ස්ථානයකි" : hs < -0.3 ? "මේ සඳහා අභියෝගාත්මක ස්ථානයකි — ප්‍රවේශමෙන් කටයුතු කරන්න" : "මධ්‍යස්ථයි — මේ සඳහා ප්‍රබල රේඛාවක් නැත"}.`),
        best.length ? bi(`Best cities for this: ${fmt(best, false)}.`, `මේ සඳහා හොඳම නගර: ${fmt(best, true)}.`) : bi("None of the listed major cities lies on a strongly helpful line for this — check the map for other places.", "ලැයිස්තුගත ප්‍රධාන නගර කිසිවක් මේ සඳහා ප්‍රබල සහායක රේඛාවක නැත — වෙනත් ස්ථාන සඳහා සිතියම බලන්න."),
        ...(worst.length ? [bi(`Be careful in: ${fmt(worst, false)}.`, `ප්‍රවේශම් විය යුතු ස්ථාන: ${fmt(worst, true)}.`)] : []),
      ],
      why: [],
    };
  };

  const birthNear = linesNear(c, c.birth.lat, c.birth.lon, MAX);
  const areas: AreaReading[] = [
    { area: "personality", score: scoreOf(placeScore(c, "personality", c.birth.lat, c.birth.lon), 0.3, -0.3), why: [], text: [
      bi(`Your birthplace, ${c.birth.place}, ${birthNear.length ? "lies near these lines — they coloured your early life:" : "lies far from all planet lines — a neutral start, with no single planet dominating where you grew up."}`, `ඔබේ උපන් ස්ථානය, ${c.birth.place}, ${birthNear.length ? "මෙම රේඛා අසල පිහිටයි — ඒවා ඔබේ මුල් ජීවිතයට බලපෑවේය:" : "සියලු ග්‍රහ රේඛාවලින් දුරින් පිහිටයි — එක් ග්‍රහයෙකු ආධිපත්‍යය නොදරන මධ්‍යස්ථ ආරම්භයකි."}`),
      ...describe(c.birth.lat, c.birth.lon),
      ...(home.lat !== c.birth.lat || home.lon !== c.birth.lon ? [bi(`Where you live now, ${home.place}:`, `ඔබ දැන් ජීවත් වන ${home.place}:`), ...(describe(home.lat, home.lon).length ? describe(home.lat, home.lon) : [bi("no planet line within 800 km — life there runs on your birth chart as it is.", "කි.මී. 800 ක් ඇතුළත ග්‍රහ රේඛා නැත — එහි ජීවිතය ඔබේ උපන් කේන්දරය අනුව ම ගලා යයි.")])] : []),
    ] },
    area("career", bi("Career is shown by the Midheaven (MC) lines: a Sun, Jupiter or Venus MC line is where recognition and success come most easily.", "වෘත්තිය පෙන්වන්නේ මධ්‍ය අහස් (MC) රේඛාවලිනි: ඉරු, ගුරු හෝ සිකුරු MC රේඛාවක් පිළිගැනීම හා සාර්ථකත්වය පහසුවෙන් ලැබෙන තැනයි.")),
    area("money", bi("Money follows Jupiter and Venus lines (growth, gifts, good deals); Saturn and Pluto lines make income slower and harder.", "මුදල් ගුරු හා සිකුරු රේඛා අනුගමනය කරයි (වර්ධනය, තෑගි, හොඳ ගනුදෙනු); සෙනසුරු හා ප්ලූටෝ රේඛා ආදායම මන්දගාමී හා අපහසු කරයි.")),
    area("marriage", bi("Partnership is shown by the setting (DSC) lines and by Venus: here you are most likely to meet a partner or strengthen a marriage.", "සහකාරිත්වය පෙන්වන්නේ අස්ත (DSC) රේඛා හා සිකුරු මගිනි: සහකරුවෙකු හමුවීමට හෝ විවාහය ශක්තිමත් කිරීමට වඩාත් ඉඩ ඇත්තේ මෙහිය.")),
    area("health", bi("Health and vitality are shown by the rising (ASC) lines: Sun and Jupiter lift energy; Mars, Saturn and Neptune rising lines ask for more care.", "සෞඛ්‍යය හා ජීවශක්තිය පෙන්වන්නේ උදා (ASC) රේඛාවලිනි: ඉරු හා ගුරු ශක්තිය වැඩි කරයි; කුජ, සෙනසුරු හා නෙප්චූන් උදා රේඛා වැඩි සැලකිල්ලක් ඉල්ලයි.")),
    area("family", bi("Home and family are shown by the IC lines: a Moon, Venus or Jupiter IC line is where you can settle, buy property and feel at peace.", "නිවස හා පවුල පෙන්වන්නේ IC රේඛාවලිනි: සඳු, සිකුරු හෝ ගුරු IC රේඛාවක් පදිංචි වීමට, දේපළ මිලදී ගැනීමට හා සාමයෙන් සිටීමට හොඳ තැනයි.")),
    area("education", bi("Study abroad: Mercury lines sharpen the mind; Jupiter on the MC or ASC favours universities and teachers.", "විදේශ අධ්‍යාපනය: බුධ රේඛා මනස තියුණු කරයි; MC හෝ ASC මත ගුරු විශ්වවිද්‍යාල හා ගුරුවරුන්ට හිතකරයි.")),
    area("spiritual", bi("Spiritual growth: Neptune and Jupiter lines deepen faith and meditation; a Moon IC line brings inner calm.", "ආධ්‍යාත්මික වර්ධනය: නෙප්චූන් හා ගුරු රේඛා ඇදහිල්ල හා භාවනාව ගැඹුරු කරයි; සඳු IC රේඛාවක් අභ්‍යන්තර සන්සුන්කම ගෙනෙයි.")),
  ];
  const overall = CITIES.map(([en, si, lat, lon]) => ({ en, si, s: placeScore(c, "foreign", lat, lon) })).sort((a, b) => b.s - a.s);
  areas.push({ area: "foreign", score: scoreOf(overall[0].s, 0.5, -0.5), why: [], text: [
    bi(`Overall best of the ${CITIES.length} major cities checked: ${overall.slice(0, 5).map((x) => x.en).join(", ")}.`, `පරීක්ෂා කළ ප්‍රධාන නගර ${CITIES.length} න් හොඳම: ${overall.slice(0, 5).map((x) => x.si).join(", ")}.`),
    bi(`Most demanding: ${overall.slice(-3).reverse().map((x) => x.en).join(", ")} — not forbidden, but expect more effort there.`, `වඩාත් අභියෝගාත්මක: ${overall.slice(-3).reverse().map((x) => x.si).join(", ")} — තහනම් නොවේ, නමුත් එහි වැඩි උත්සාහයක් අපේක්ෂා කරන්න.`),
  ] });

  return {
    id: "astrocarto",
    name: bi("Astrocartography", "ඇස්ට්‍රෝකාටෝග්‍රැෆි (ග්‍රහ සිතියම)"),
    overview: [
      bi("At the moment of your birth, every planet was rising, culminating, setting or at the lowest point somewhere on Earth. Astrocartography draws those places as lines on the world map. Living or travelling near a line (within about 800 km) brings that planet's themes to the front of your life.", "ඔබ උපන් මොහොතේ, සෑම ග්‍රහයෙක්ම පෘථිවියේ කොතැනක හෝ උදා වෙමින්, මුදුනේ, අස්ත වෙමින් හෝ පහළම ස්ථානයේ විය. ඇස්ට්‍රෝකාටෝග්‍රැෆි එම ස්ථාන ලෝක සිතියමේ රේඛා ලෙස අඳියි. රේඛාවක් අසල (කි.මී. 800 පමණ ඇතුළත) ජීවත් වීම හෝ ගමන් කිරීම එම ග්‍රහයාගේ තේමා ඔබේ ජීවිතයේ ඉදිරියට ගෙන එයි."),
      bi("A modern technique (Jim Lewis, 1970s). A place does not change your birth chart — it changes which parts of it are emphasised.", "නූතන ක්‍රමයකි (ජිම් ලුවිස්, 1970 ගණන්). ස්ථානයක් ඔබේ උපන් කේන්දරය වෙනස් නොකරයි — එහි කුමන කොටස් අවධාරණය වේද යන්න වෙනස් කරයි."),
    ],
    areas,
    timing: [],
    advice: [
      bi(`For a job or study move, first look at ${overall.slice(0, 3).map((x) => x.en).join(", ")}; check the map for smaller towns along the Jupiter and Venus lines.`, `රැකියාවක් හෝ අධ්‍යාපනය සඳහා ගමනකට පළමුව ${overall.slice(0, 3).map((x) => x.si).join(", ")} බලන්න; ගුරු හා සිකුරු රේඛා දිගේ කුඩා නගර සඳහා සිතියම බලන්න.`),
      bi("A short holiday on a Venus or Jupiter line is a good way to test a place before moving there.", "සිකුරු හෝ ගුරු රේඛාවක කෙටි නිවාඩුවක් එහි පදිංචියට පෙර ස්ථානයක් පරීක්ෂා කිරීමට හොඳ ක්‍රමයකි."),
      bi("Visa, money, family and safety come first; use the map as one more view, not the only reason to move.", "වීසා, මුදල්, පවුල හා ආරක්ෂාව පළමුවෙනි; සිතියම තවත් එක් දැක්මක් ලෙස භාවිත කරන්න, පදිංචියට එකම හේතුව ලෙස නොවේ."),
    ],
    remedies: [
      bi("If you must live on a Mars or Saturn line, keep a calm daily routine, avoid risky driving and arguments, and stay in regular contact with family at home.", "ඔබට කුජ හෝ සෙනසුරු රේඛාවක ජීවත් වීමට සිදු වුවහොත්, සන්සුන් දෛනික චර්යාවක් පවත්වන්න, අවදානම් රිය පැදවීම හා වාද වළක්වන්න, ගෙදර පවුල සමඟ නිතර සම්බන්ධව සිටින්න."),
      bi("Before going abroad, a Sri Lankan custom is to seek blessings at a temple or devale and do a small dana — a good-hearted start for the journey.", "විදේශ ගමනකට පෙර පන්සලක හෝ දේවාලයක ආශීර්වාද ලබාගෙන කුඩා දානයක් දීම ශ්‍රී ලාංකික සිරිතකි — ගමනට යහපත් ආරම්භයකි."),
    ],
    method: bi("Geocentric apparent right ascension and declination of date (astronomy-engine) and Greenwich apparent sidereal time at birth. MC line: LST = RA; IC: +180°; ASC/DSC: hour angle H₀ with cos H₀ = −tan φ·tan δ (no refraction). Distances are east–west along the parallel; orb 800 km. City coordinates are approximate centres.", "භූකේන්ද්‍රීය දෘශ්‍ය දකුණු ආරෝහණය හා ක්‍රාන්තිය, උපතේ ග්‍රිනිච් තාරකා කාලය. MC: LST = RA; IC: +180°; ASC/DSC: cos H₀ = −tan φ·tan δ. දුර නැගෙනහිර–බටහිර දිශාවට; කක්ෂය කි.මී. 800."),
  };
}
