// Foreign travel / PR (permanent residence) — whether, which direction/country, and when.
import type { PlanetId } from "./constants";
import { houseFrom, lordOfHouse, type Chart } from "./engine";
import { favourablePeriods } from "./nadi";
import { ord } from "./readings";
import { PL_SI } from "../si/base";

export type Direction = "East" | "South" | "West" | "North";
/** Vedic sign directions: Mesha east, Vrishabha south, Mithuna west, Kataka north, repeating. */
export const signDirection = (sign: number): Direction => (["East", "South", "West", "North"] as const)[sign % 4];

export const DIRECTION_COUNTRIES: Record<Direction, string> = {
  East: "Malaysia, Singapore, Japan, South Korea and East Asia",
  South: "Australia, New Zealand and the Maldives",
  West: "the Middle East (Dubai, Qatar, Kuwait, Saudi Arabia), Europe and the United Kingdom",
  North: "India, Canada, Northern Europe and Russia",
};

export const PLANET_COUNTRIES: Partial<Record<PlanetId, string>> = {
  Rahu: "Western countries — USA, UK, Canada and Europe (Rahu rules far-away foreign lands)",
  Saturn: "cold or hard-working countries — Canada, Northern Europe, and labour opportunities in the Middle East",
  Jupiter: "countries known for education and good life — Australia, New Zealand, UK and Canada",
  Venus: "Europe (Italy, France), the Middle East and countries of beauty and comfort",
  Mars: "hot or desert countries — the Middle East — and technical, engineering or defence work abroad",
  Mercury: "business and IT hubs — Singapore, Dubai, the USA",
  Moon: "coastal and island countries — Australia, New Zealand, Maldives, Japan",
  Sun: "government or official postings — capital cities, diplomatic or state jobs abroad",
  Ketu: "spiritual or unusual destinations — India, Japan, Nordic countries",
};

const DIR_SI: Record<Direction, string> = { East: "නැගෙනහිර", South: "දකුණ", West: "බටහිර", North: "උතුර" };
const DIR_COUNTRIES_SI: Record<Direction, string> = {
  East: "මැලේසියාව, සිංගප්පූරුව, ජපානය, දකුණු කොරියාව සහ නැගෙනහිර ආසියාව",
  South: "ඕස්ට්‍රේලියාව, නවසීලන්තය සහ මාලදිවයින",
  West: "මැද පෙරදිග (ඩුබායි, කටාර්, කුවේට්, සෞදි අරාබිය), යුරෝපය සහ එක්සත් රාජධානිය",
  North: "ඉන්දියාව, කැනඩාව, උතුරු යුරෝපය සහ රුසියාව",
};
const PLANET_COUNTRIES_SI: Partial<Record<PlanetId, string>> = {
  Rahu: "බටහිර රටවල් — ඇමරිකාව, එක්සත් රාජධානිය, කැනඩාව සහ යුරෝපය (රාහු ඈත විදේශ රටවල් පාලනය කරයි)",
  Saturn: "සීතල හෝ වෙහෙස මහන්සි වී වැඩ කරන රටවල් — කැනඩාව, උතුරු යුරෝපය සහ මැද පෙරදිග රැකියා",
  Jupiter: "අධ්‍යාපනයට සහ යහපත් ජීවිතයට ප්‍රසිද්ධ රටවල් — ඕස්ට්‍රේලියාව, නවසීලන්තය, එක්සත් රාජධානිය සහ කැනඩාව",
  Venus: "යුරෝපය (ඉතාලිය, ප්‍රංශය), මැද පෙරදිග සහ අලංකාරයේ හා සුවපහසුවේ රටවල්",
  Mars: "උණුසුම් හෝ කාන්තාර රටවල් — මැද පෙරදිග — සහ විදේශයක තාක්ෂණික, ඉංජිනේරු හෝ ආරක්ෂක වැඩ",
  Mercury: "ව්‍යාපාරික සහ තොරතුරු තාක්ෂණ මධ්‍යස්ථාන — සිංගප්පූරුව, ඩුබායි, ඇමරිකාව",
  Moon: "වෙරළබඩ සහ දූපත් රටවල් — ඕස්ට්‍රේලියාව, නවසීලන්තය, මාලදිවයින, ජපානය",
  Sun: "රජයේ හෝ නිල පත්වීම් — අගනගර, රාජ්‍ය තාන්ත්‍රික හෝ රජයේ විදේශ රැකියා",
  Ketu: "ආධ්‍යාත්මික හෝ අසාමාන්‍ය ගමනාන්ත — ඉන්දියාව, ජපානය, නෝඩික් රටවල්",
};

export function foreignReading(chart: Chart, si = false) {
  const p = chart.planets;
  const L = chart.lagna.sign;
  const l12 = lordOfHouse(L, 12), l9 = lordOfHouse(L, 9), l4 = lordOfHouse(L, 4), l7 = lordOfHouse(L, 7);
  const factors: { good: boolean; text: string }[] = [];
  let score = 0;
  const add = (pts: number, en: string, sin: string) => { score += pts; factors.push({ good: pts > 0, text: si ? sin : en }); };
  const P = (id: PlanetId) => (si ? PL_SI[id] : id);

  if (p[l12].house === 1) add(1.5, `The 12th lord ${l12} sits in the lagna — classical sign of living in a foreign land.`, `12 වන අධිපති ${P(l12)} ලග්නයේ — විදේශ රටක ජීවත් වීමේ සම්භාව්‍ය ලකුණකි.`);
  if ([12, 9, 7, 3].includes(p[l12].house)) add(2, `The 12th lord ${l12} sits in the ${ord(p[l12].house)} house — a classic sign of living abroad.`, `12 වන අධිපති ${P(l12)} ${p[l12].house} වන භාවයේ — විදේශයක ජීවත් වීමේ සම්භාව්‍ය ලකුණකි.`);
  if ([12, 9, 7, 4].includes(p.Rahu.house)) add(2, `Rahu in the ${ord(p.Rahu.house)} house strongly connects you to foreign lands.`, `${p.Rahu.house} වන භාවයේ රාහු ඔබව විදේශ රටවලට ප්‍රබලව සම්බන්ධ කරයි.`);
  if (p.Moon.house === 12 || houseFrom(p.Moon.sign, p.Rahu.sign) === 1) add(1.5, "The Moon is linked to the 12th house or Rahu — the mind is drawn to foreign places.", "චන්ද්‍රයා 12 වන භාවයට හෝ රාහුට සම්බන්ධයි — මනස විදේශ ස්ථාන දෙසට ඇදී යයි.");
  if ([12, 6, 8].includes(p[l4].house)) add(2, `The 4th lord ${l4} (homeland) is in the ${ord(p[l4].house)} house — residence away from the birthplace (PR indication).`, `4 වන අධිපති ${P(l4)} (මව්බිම) ${p[l4].house} වන භාවයේ — උපන් බිමෙන් ඈත පදිංචිය (PR ලකුණ).`);
  const malefics4 = (["Saturn", "Rahu", "Ketu", "Mars"] as PlanetId[]).filter((id) => p[id].house === 4);
  if (malefics4.length) add(1.5, `${malefics4.join(", ")} in the 4th house loosens ties with the homeland.`, `4 වන භාවයේ ${malefics4.map(P).join(", ")} මව්බිම සමඟ බැඳීම් ලිහිල් කරයි.`);
  if (p[l4].sign === p.Rahu.sign || p[l4].sign === p.Ketu.sign) add(1.5, `The 4th lord ${l4} is joined with ${p[l4].sign === p.Rahu.sign ? "Rahu" : "Ketu"} — the homeland ties are cut; settlement abroad.`, `4 වන අධිපති ${P(l4)} ${p[l4].sign === p.Rahu.sign ? "රාහු" : "කේතු"} සමඟ — මව්බිම සමඟ බැඳීම් බිඳී විදේශ පදිංචිය.`);
  if (malefics4.length >= 2) add(1, "Two or more malefics in the 4th house — a strong sign of leaving the homeland.", "4 වන භාවයේ පාප ග්‍රහයින් දෙදෙනෙක් හෝ වැඩි — මව්බිම හැර යාමේ ප්‍රබල ලකුණකි.");
  if (L % 3 === 0) add(1, "Movable (chara) lagna — a life of movement and change of residence.", "චර ලග්නය — චලනයේ සහ පදිංචිය වෙනස් වීමේ ජීවිතයක්.");
  if (p.Moon.sign % 3 === 0) add(0.5, "Moon in a movable sign — the mind seeks new places.", "චර රාශියක සඳු — මනස නව ස්ථාන සොයයි.");
  if (p[l9].house === 12 || p[l12].house === 9) add(1.5, "An exchange between the 9th and 12th houses gives long journeys and settlement abroad.", "9 සහ 12 භාව අතර සම්බන්ධය දිගු ගමන් සහ විදේශ පදිංචිය ලබා දෙයි.");
  if (p[l7].house === 12 || p.Venus.house === 12) add(1, "The 7th lord / Venus in the 12th — the spouse or marriage may take you abroad.", "7 වන අධිපති / සිකුරු 12 වන භාවයේ — සහකරු/සහකාරිය හෝ විවාහය ඔබව විදේශගත කළ හැක.");
  const movable = Object.values(p).filter((x) => x.sign % 3 === 0).length;
  if (movable >= 5) add(1, `${movable} planets in movable (chara) signs — a life of travel and relocation.`, `ග්‍රහයින් ${movable}ක් චර රාශිවල — සංචාරයේ සහ පදිංචිය වෙනස් වීමේ ජීවිතයක්.`);
  if (p.Saturn.house === 12) add(1, "Saturn in the 12th — long-term stay or work in a foreign country.", "12 වන භාවයේ සෙනසුරු — විදේශ රටක දිගු කාලීන නැවතීම හෝ රැකියාව.");
  if (score === 0) add(-1, "No strong foreign-settlement combinations — travel is more likely to be short-term.", "ප්‍රබල විදේශ පදිංචි යෝග නැත — ගමන් කෙටි කාලීන වීමට ඉඩ වැඩියි.");

  const verdict = si
    ? score >= 6 ? "PR / ස්ථිර විදේශ පදිංචියට ප්‍රබල අවස්ථාවක්" : score >= 3 ? "විදේශයක වැඩ කිරීමට හෝ ජීවත් වීමට හොඳ අවස්ථාවක්" : score >= 1 ? "විදේශ ගමන් ඇති විය හැක; ස්ථිර පදිංචියට උත්සාහය අවශ්‍යයි" : "බොහෝ දුරට කෙටි ගමන්; ඔබ නිවස අසලම රැඳී සිටීමට ඉඩ වැඩියි"
    : score >= 6 ? "Strong chance of PR / permanent settlement abroad" : score >= 3 ? "Good chance of working or living abroad" : score >= 1 ? "Foreign travel likely; permanent settlement needs effort" : "Mostly short trips; you are likely to stay close to home";

  const dir12 = signDirection((L + 11) % 12);
  const dir9 = signDirection((L + 8) % 12);
  const lordDir = signDirection(p[l12].sign);
  const strongest: PlanetId = p.Rahu.house === 12 || p.Rahu.house === 9 ? "Rahu" : l12;
  const countries = si ? [`${DIR_SI[dir12]} දිශාව (12 වන භාවය): ${DIR_COUNTRIES_SI[dir12]}.`] : [`Direction ${dir12} (12th house): ${DIRECTION_COUNTRIES[dir12]}.`];
  if (lordDir !== dir12) countries.push(si ? `${DIR_SI[lordDir]} දිශාව (12 වන අධිපති සිටින තැන): ${DIR_COUNTRIES_SI[lordDir]}.` : `Direction ${lordDir} (where the 12th lord sits): ${DIRECTION_COUNTRIES[lordDir]}.`);
  if (dir9 !== dir12 && dir9 !== lordDir) countries.push(si ? `${DIR_SI[dir9]} දිශාව (9 වන භාවය, දිගු ගමන්): ${DIR_COUNTRIES_SI[dir9]}.` : `Direction ${dir9} (9th house, long journeys): ${DIRECTION_COUNTRIES[dir9]}.`);
  if (PLANET_COUNTRIES[strongest]) countries.push(si ? `ප්‍රධාන ග්‍රහයා ${PL_SI[strongest]} වන අතර එය ${PLANET_COUNTRIES_SI[strongest]} සඳහා වාසිදායකයි.` : `${strongest} is the key planet, favouring ${PLANET_COUNTRIES[strongest]}.`);

  const periods = favourablePeriods(chart, [...new Set<PlanetId>(["Rahu", "Saturn", l12, l9, l4])], 16, 95).filter((x) => x.strong || x.end > new Date());
  const upcoming = periods.filter((x) => x.end > new Date()).slice(0, 8);
  const pastStrong = periods.filter((x) => x.end <= new Date()).slice(-4);
  periods.length = 0;
  periods.push(...pastStrong, ...upcoming);
  const now = new Date();
  const next = periods.find((x) => x.end > now);
  // Rank individual countries
  const scores = new Map<string, number>();
  const bump = (list: string[], pts: number) => list.forEach((c, i) => scores.set(c, (scores.get(c) ?? 0) + pts - i * 0.1));
  bump(DIR_LIST[dir12], 3);
  bump(DIR_LIST[lordDir], 2);
  bump(DIR_LIST[dir9], 1);
  bump(PLANET_LIST[strongest] ?? [], 3);
  if (p.Rahu.house === 12 || p.Rahu.house === 9 || p.Rahu.house === 7) bump(PLANET_LIST.Rahu!, 1.5);
  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const name = (c: string) => (si ? COUNTRY_SI[c] ?? c : c);
  const best = ranked[0];
  const bestReason = si
    ? `12 වන භාවයේ ${DIR_SI[dir12]} දිශාව සහ ප්‍රධාන ග්‍රහයා ${PL_SI[strongest]} යන දෙකම මෙම රටට වඩාත්ම ගැළපේ.`
    : `Both the ${dir12} direction of your 12th house and your key planet ${strongest} point most strongly to this country.`;
  const significators = [...new Set<PlanetId>(["Rahu", "Saturn", l12, l9, l4])];
  return { significators, score, verdict, factors, countries, periods, next, direction: dir12, best: name(best), bestReason, others: ranked.slice(1, 7).map(name) };
}

const DIR_LIST: Record<Direction, string[]> = {
  East: ["Singapore", "Malaysia", "Japan", "South Korea"],
  South: ["Australia", "New Zealand", "Maldives"],
  West: ["United Arab Emirates (Dubai)", "United Kingdom", "Qatar", "Kuwait", "Saudi Arabia", "Italy", "Germany", "France"],
  North: ["Canada", "India", "Norway", "Russia"],
};
const PLANET_LIST: Partial<Record<PlanetId, string[]>> = {
  Rahu: ["United States", "United Kingdom", "Canada", "Germany"],
  Saturn: ["Canada", "Kuwait", "Saudi Arabia", "Qatar", "Norway"],
  Jupiter: ["Australia", "New Zealand", "United Kingdom", "Canada"],
  Venus: ["Italy", "France", "United Arab Emirates (Dubai)"],
  Mars: ["United Arab Emirates (Dubai)", "Qatar", "Saudi Arabia", "Kuwait"],
  Mercury: ["Singapore", "United Arab Emirates (Dubai)", "United States"],
  Moon: ["Australia", "New Zealand", "Maldives", "Japan"],
  Sun: ["United Kingdom", "United States", "India"],
  Ketu: ["India", "Japan", "Norway"],
};
const COUNTRY_SI: Record<string, string> = {
  Singapore: "සිංගප්පූරුව", Malaysia: "මැලේසියාව", Japan: "ජපානය", "South Korea": "දකුණු කොරියාව", Australia: "ඕස්ට්‍රේලියාව", "New Zealand": "නවසීලන්තය",
  Maldives: "මාලදිවයින", "United Arab Emirates (Dubai)": "එක්සත් අරාබි එමීර් රාජ්‍යය (ඩුබායි)", "United Kingdom": "එක්සත් රාජධානිය (එංගලන්තය)", Qatar: "කටාර්",
  Kuwait: "කුවේට්", "Saudi Arabia": "සෞදි අරාබිය", Italy: "ඉතාලිය", Germany: "ජර්මනිය", France: "ප්‍රංශය", Canada: "කැනඩාව", India: "ඉන්දියාව",
  Norway: "නෝර්වේ", Russia: "රුසියාව", "United States": "ඇමරිකා එක්සත් ජනපදය",
};
