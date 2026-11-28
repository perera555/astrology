// Sinhala Nadi reading (parallel to lib/astro/nadi.ts) + favourable-period explanations + dosha remedy steps.
import { NAKSHATRAS, REMEDIES, SIGNS, type PlanetId } from "../astro/constants";
import { houseFrom, lordOfHouse, type Chart } from "../astro/engine";
import { connectedTo, type Kandam } from "../astro/nadi";
import { REMEDY_SI } from "../astro/remedies-si";
import { DIG_SI, HOUSES_SI, PL_SI, signSi } from "./base";
import { PIH_SI } from "./readings";

const COMBO_SI: Record<string, Partial<Record<PlanetId, string>>> = {
  career: {
    Sun: "රජය, පරිපාලනය, බලය හෝ පියාගේ පරම්පරාවට සම්බන්ධ වැඩ", Moon: "මහජනයා, සංචාරය, දියර, ආහාර, හෙද සේවය හෝ නිතර වෙනස් වන වැඩ",
    Mars: "තාක්ෂණික, ඉංජිනේරු, ඉඩම්, පොලිස්, ආරක්ෂක, ක්‍රීඩා හෝ ශල්‍ය වැඩ", Mercury: "ව්‍යාපාර, ගිණුම්, බැංකු, තොරතුරු තාක්ෂණය, ලේඛනය, ඉගැන්වීම හෝ වෙළඳාම",
    Jupiter: "ගෞරවනීය උපදේශන වැඩ — ඉගැන්වීම, නීතිය, මූල්‍ය, ආගම හෝ කළමනාකරණය", Venus: "කලාව, විලාසිතා, රූපලාවන්‍ය, ආගන්තුක සත්කාරය, වාහන, මූල්‍ය හෝ සුඛෝපභෝගී භාණ්ඩ",
    Rahu: "විදේශ සමාගම්, තාක්ෂණය, ගුවන් සේවා, ඉලෙක්ට්‍රොනික හෝ සාම්ප්‍රදායික නොවන ක්ෂේත්‍ර", Ketu: "පර්යේෂණ, ආධ්‍යාත්මික වැඩ, පරිගණක, වෛද්‍ය හෝ වෘත්තියේ බාධා සහ වෙනස්වීම්",
  },
  marriage: {
    Sun: "ගෞරවනීය පවුලක සහකරුවෙක්; අහංකාරය සමබර කළ යුතුයි", Moon: "චිත්තවේගී, රැකබලා ගන්නා සහකරුවෙක්; පවුලේ නිවසට ඇල්ම",
    Mars: "ආශාවෙන් පිරි ශක්තිමත් සබඳතාවක්; ඉවසීම ආරවුල් වළක්වයි", Mercury: "තරුණ, බුද්ධිමත්, කතාබහට දක්ෂ සහකරුවෙක්; මිත්‍රත්වය මත පදනම් වූ විවාහයක්",
    Jupiter: "සදාචාරවත්, ආගමික, ප්‍රඥාවන්ත සහකරුවෙක්; වැඩිහිටියන්ගේ ආශීර්වාදය ලත් විවාහයක්", Venus: "ලස්සන, ආදරණීය සහ කලාත්මක සහකාරිත්වයක්",
    Saturn: "යම් ප්‍රමාදයකින් පසු හෝ පරිණත, වගකීම් සහගත සහකරුවෙකු සමඟ විවාහය; කල් පවතින බැඳීමක්", Rahu: "වෙනත් සංස්කෘතියකින්, කුලයකින් හෝ රටකින් සහකරුවෙක්; සාම්ප්‍රදායික නොවන විවාහයක්",
    Ketu: "විවාහය තුළ ආධ්‍යාත්මික ඈත්වීමක් — සවිඥානිකව පෝෂණය කිරීම අවශ්‍යයි",
  },
  self: {
    Sun: "ශක්තිමත් ආත්මාභිමානය, බලධාරීන් සහ පියා සමඟ සම්බන්ධය", Moon: "කාරුණික, චිත්තවේගී සහ ජනප්‍රිය ස්වභාවය", Mars: "ධෛර්යය, තාක්ෂණික දක්ෂතා සහ ව්‍යවසායකත්වය",
    Mercury: "බුද්ධිය, හාස්‍යය සහ ව්‍යාපාරික ඥානය", Jupiter: "ප්‍රඥාව සහ ධර්මය", Venus: "කලාත්මක රසය සහ සුවපහසුවට ප්‍රියතාව", Saturn: "වගකීම, වෙහෙස මහන්සිය සහ ස්ථාවර කර්මය",
    Rahu: "විශාල අභිලාෂ සහ විදේශ හෝ අසාමාන්‍ය බලපෑම්", Ketu: "ආධ්‍යාත්මික ගැඹුර සහ ලෞකික ජීවිතයෙන් ඈත්වීම",
  },
  father: {
    Moon: "පියා කරුණාවන්ත සහ චිත්තවේගීයව සමීපයි", Mars: "පියා නිර්භීතයි, සමහරවිට තාක්ෂණික හෝ ඉඩම් සම්බන්ධ", Mercury: "පියා බුද්ධිමත්, සමහරවිට ව්‍යාපාරයක",
    Jupiter: "පියා ගෞරවනීය සහ ආගමිකයි", Venus: "පියා සුවපහසුවට සහ කලාවට ප්‍රියයි", Saturn: "පියා වෙහෙස මහන්සි වී වැඩ කළ අතර වගකීම්වලට මුහුණ දුන්නේය",
    Rahu: "පියාට විදේශ හෝ අසාමාන්‍ය සබඳතා ඇත", Ketu: "පියා ආධ්‍යාත්මික හෝ සමහර විට ඈත් වූ කෙනෙක්",
  },
  mother: {
    Sun: "මව ගෞරවනීය සහ ශක්තිමත් කැමැත්තක් ඇති කෙනෙක්", Mars: "මව ධෛර්ය සම්පන්න සහ ක්‍රියාශීලීයි", Mercury: "මව දක්ෂ සහ කතාබහට ප්‍රියයි",
    Jupiter: "මව ධාර්මික සහ ප්‍රඥාවන්තයි", Venus: "මව සුන්දර සහ කලාත්මකයි", Saturn: "මව විනයගරුක සහ වෙහෙස මහන්සි වී වැඩ කරන කෙනෙක්",
    Rahu: "මවට අසාමාන්‍ය හෝ විදේශ බැඳීම් ඇත", Ketu: "මව ආධ්‍යාත්මික සහ භක්තිමත්",
  },
};

function combo(chart: Chart, base: PlanetId, key: string) {
  const conn = connectedTo(chart, base);
  return { conn, parts: conn.map((c) => COMBO_SI[key][c.id]).filter(Boolean) as string[] };
}

function houseSummarySi(chart: Chart, h: number) {
  const L = chart.lagna.sign;
  const sign = (L + h - 1) % 12;
  const lord = lordOfHouse(L, h);
  const lp = chart.planets[lord];
  const occ = Object.values(chart.planets).filter((p) => p.house === h);
  const strength = lp.dignity === "Exalted" || lp.dignity === "Own sign" ? "ශක්තිමත්ව සිටී" : lp.dignity === "Debilitated" || [6, 8, 12].includes(lp.house) ? "පීඩනයට ලක්ව සිටී" : "මධ්‍යස්ථව සිටී";
  const occText = occ.length
    ? `${occ.map((o) => PL_SI[o.id]).join(", ")} මෙම භාවයේ සිටී: ${occ.map((o) => PIH_SI[o.id][h - 1]).join(" ")}`
    : "මෙම භාවයේ ග්‍රහයින් නැති බැවින් ප්‍රතිඵල ප්‍රධාන වශයෙන් අධිපතියා මත රඳා පවතී.";
  return `${h} වන භාවය ${signSi(sign)} රාශිය වන අතර එහි අධිපති ${PL_SI[lord]} ${lp.house} වන භාවයේ (${HOUSES_SI[lp.house - 1].short}) ${strength}. ${occText}`;
}

const TITLES: [string, string][] = [
  ["පොදු කාණ්ඩය", "සමස්ත ජීවිතය"], ["ධන කාණ්ඩය", "ධනය, පවුල, අධ්‍යාපනය සහ කතාව"], ["සහෝදර කාණ්ඩය", "සහෝදරයන්, ධෛර්යය සහ උත්සාහය"],
  ["මාතෘ කාණ්ඩය", "මව, නිවස, දේපළ සහ වාහන"], ["පුත්‍ර කාණ්ඩය", "දරුවන්, බුද්ධිය සහ පෙර පින"], ["රෝග ශත්‍රු කාණ්ඩය", "සෞඛ්‍යය, සතුරන්, ණය සහ නඩු"],
  ["විවාහ කාණ්ඩය", "විවාහය සහ සහකරු/සහකාරිය"], ["ආයු කාණ්ඩය", "ආයුෂ, බාධා සහ පරිවර්තනය"], ["පිතෘ කාණ්ඩය", "පියා, වාසනාව සහ ධර්මය"],
  ["කර්ම කාණ්ඩය", "රැකියාව සහ වෘත්තිය"], ["ලාභ කාණ්ඩය", "ලාභ, මිතුරන් සහ පැතුම් ඉටුවීම"], ["ව්‍යය මෝක්ෂ කාණ්ඩය", "වියදම්, විදේශ ගමන් සහ විමුක්තිය"],
  ["ශාන්ති කාණ්ඩය", "පෙර කර්මය සහ පිළියම්"], ["දීක්ෂා කාණ්ඩය", "මන්ත්‍ර දීක්ෂාව සහ ආරක්ෂාව"],
];

export function buildNadiReadingSi(chart: Chart): Kandam[] {
  const p = chart.planets;
  const fem = chart.input.gender === "female";
  const selfK: PlanetId = fem ? "Venus" : "Jupiter";
  const spouseK: PlanetId = fem ? "Mars" : "Venus";
  const nk = NAKSHATRAS[p.Moon.nakshatra];
  const lagna = SIGNS[chart.lagna.sign];
  const self = combo(chart, selfK, "self");
  const career = combo(chart, "Saturn", "career");
  const marriage = combo(chart, spouseK, "marriage");
  const father = combo(chart, "Sun", "father");
  const mother = combo(chart, "Moon", "mother");
  const weak = (Object.keys(p) as PlanetId[]).filter((id) => p[id].dignity === "Debilitated" || p[id].combust || ([6, 8, 12].includes(p[id].house) && id !== "Rahu" && id !== "Ketu"));
  const list = (c: { id: PlanetId }[]) => c.map((x) => PL_SI[x.id]).join(", ");
  const K = (n: number, paragraphs: string[]): Kandam => ({ n, title: TITLES[n - 1][0], subtitle: TITLES[n - 1][1], paragraphs });

  return [
    K(1, [
      `මෙම නාඩි පත්‍රය ${fem ? "කාන්තාවකට" : "පුරුෂයෙකුට"} අයත් වේ — ${lagna.sinhala} ලග්නය, චන්ද්‍රයා ${nk.sinhala} නැකතේ ${p.Moon.pada} වන පාදයේ, නැකත් අධිපති ${PL_SI[nk.lord]}.`,
      `ඔබේ නාඩිය ${nk.nadi}, ගණය ${nk.gana}, යෝනිය ${nk.yoni} — මේවා විවාහ පොරොන්දම් ගැළපීමේදී සහ ආයුර්වේද ශරීර ප්‍රකෘතියේදී භාවිත වේ.`,
      `භෘගු නන්දි නාඩියේ ${PL_SI[selfK]} උපන් තැනැත්තා නියෝජනය කරයි (${fem ? "කාන්තාවන්ට සිකුරු" : "පිරිමින්ට ගුරු"}). ඔබේ ${PL_SI[selfK]} ${signSi(p[selfK].sign)} රාශියේ ${DIG_SI[p[selfK].dignity]}ව සිටී. ${self.parts.length ? `එය ${list(self.conn)} සමඟ සම්බන්ධ වී ${self.parts.join("; ")} ලබා දෙයි.` : "එය තනිව සිටීම ස්වයං නිර්මිත, ස්වාධීන ජීවන මාර්ගයක් පෙන්වයි."}`,
      houseSummarySi(chart, 1),
    ]),
    K(2, [houseSummarySi(chart, 2), `බුධ (අධ්‍යාපනය) ${p.Mercury.house} වන භාවයේද ගුරු (ප්‍රඥාව) ${p.Jupiter.house} වන භාවයේද සිටී. ${[1, 4, 5, 9, 10].includes(p.Mercury.house) ? "අධ්‍යාපනය හොඳින් ඉදිරියට යන අතර මනස තියුණුයි." : "අධ්‍යාපනය සාම්ප්‍රදායික නොවන මාර්ගයක් ගත හැක; නොපසුබට උත්සාහයෙන් සුදුසුකම් ලැබේ."}`]),
    K(3, [houseSummarySi(chart, 3), `සහෝදරයන්ගේ සහ ධෛර්යයේ කාරක කුජ ${p.Mars.house} වන භාවයේ ${DIG_SI[p.Mars.dignity]}ව සිටී.`]),
    K(4, [houseSummarySi(chart, 4), mother.parts.length ? `සඳු (මව) ${list(mother.conn)} සමඟ සම්බන්ධයි: ${mother.parts.join("; ")}.` : "සඳු තනිව සිටී — මව ස්වයංපෝෂිත සහ ස්වාධීනයි.", `සිකුරු (වාහන, සුවපහසුව) ${p.Venus.house} වන භාවයේද කුජ (ඉඩම්) ${p.Mars.house} වන භාවයේද සිටී.`]),
    K(5, [houseSummarySi(chart, 5), `දරුවන්ගේ කාරක ගුරු ${signSi(p.Jupiter.sign)} රාශියේ ${DIG_SI[p.Jupiter.dignity]}ව සිටී. ${[1, 5, 9, 11, 2].includes(p.Jupiter.house) ? "දරු සම්පත සඳහා ආශීර්වාද හොඳයි." : "දරු සම්පත සඳහා ආශීර්වාද යාච්ඤාව සහ ඉවසීම තුළින් ලැබේ; සන්තාන ගෝපාල පූජාව සාම්ප්‍රදායිකයි."}`]),
    K(6, [houseSummarySi(chart, 6), p.Saturn.house === 6 || p.Mars.house === 6 || p.Rahu.house === 6 ? "6 වන භාවයේ පාප ග්‍රහයෙක් සිටීම සතුරන් සහ රෝග ජය ගැනීමේ බලය දෙයි." : `සමබර ජීවන රටාවක් පවත්වා ගන්න; ඔබේ නාඩිය (${nk.nadi}) අනුව ආහාර මගින් එම දෝෂය සමබර කරන්න.`]),
    K(7, [
      houseSummarySi(chart, 7),
      `භෘගු නන්දි නාඩියේ සහකරු/සහකාරිය ${PL_SI[spouseK]} මගින් කියවේ (${fem ? "කාන්තාවන්ට කුජ" : "පිරිමින්ට සිකුරු"}). ${PL_SI[spouseK]} ${signSi(p[spouseK].sign)} රාශියේ ${DIG_SI[p[spouseK].dignity]}ව සිටී. ${marriage.parts.length ? `එහි සම්බන්ධතා පෙන්වන්නේ ${marriage.parts.join("; ")}.` : "සම්බන්ධතා නැති නිසා විවාහය පෞද්ගලික තේරීමකින් සිදු වේ."}`,
      connectedTo(chart, spouseK).some((c) => c.id === "Saturn") ? "සෙනසුරු සම්බන්ධය නිසා වයස අවුරුදු 27–30න් පසු විවාහය වඩාත් ස්ථාවර ප්‍රතිඵල දෙයි." : "විවාහ කාරකයාට ප්‍රබල ප්‍රමාද කරුණු නැත.",
    ]),
    K(8, [houseSummarySi(chart, 8), `ආයුෂයේ කාරක සෙනසුරු ${p.Saturn.house} වන භාවයේ ${DIG_SI[p.Saturn.dignity]}ව සිටී. සාම්ප්‍රදායික නාඩි කියන්නන් කිසිවිටෙක මරණ කාලය ප්‍රකාශ නොකරයි; මෙම කාණ්ඩය ඔරොත්තු දීමේ හැකියාව සහ සැලකිලිමත් විය යුතු කාල සඳහා කියවේ.`]),
    K(9, [houseSummarySi(chart, 9), father.parts.length ? `ඉරු (පියා) ${list(father.conn)} සමඟ සම්බන්ධයි: ${father.parts.join("; ")}.` : "ඉරු තනිව සිටී — පියා ස්වාධීන සහ ස්වයං නිර්මිත කෙනෙක්."]),
    K(10, [
      houseSummarySi(chart, 10),
      `භෘගු නන්දි නාඩියේ සෙනසුරු කර්ම කාරකයාය. ඔබේ සෙනසුරු ${signSi(p.Saturn.sign)} රාශියේ ${DIG_SI[p.Saturn.dignity]}ව සිටී. ${career.parts.length ? `එහි සම්බන්ධතා පෙන්වන්නේ ${career.parts.join("; ")}.` : "සෙනසුරු තනිව සිටී — ස්ථාවර උත්සාහයෙන් ස්වයං නිර්මිත වෘත්තියක්."}`,
      p.Saturn.retrograde ? "සෙනසුරු වක්‍ර නිසා වෘත්තීය වෙනස්වීම් සහ පෙර ක්ෂේත්‍රවලට නැවත යාම් ඇති විය හැක." : "සෙනසුරු සෘජු ගමනේ නිසා දිශාවක් තේරූ පසු ස්ථාවර ප්‍රගතියක් ලැබේ.",
    ]),
    K(11, [houseSummarySi(chart, 11)]),
    K(12, [houseSummarySi(chart, 12), `${p.Rahu.house === 12 || p.Rahu.house === 9 || p.Moon.house === 12 || houseFrom(p.Moon.sign, p.Rahu.sign) === 12 ? "විදේශ ගමන් හෝ පදිංචිය සඳහා ප්‍රබල ලකුණු." : "විදේශ ගමන් ප්‍රධාන වශයෙන් රැකියාව හෝ වන්දනා හරහා ලැබේ."} ${p.Ketu.house} වන භාවයේ කේතු ආත්මය විමුක්තිය සොයන තැන පෙන්වයි.`]),
    K(13, weak.length
      ? [`පහත ග්‍රහයින් පෙර භවයන්ගේ කර්ම බර දරයි (නීච, අස්තංගත හෝ දුස්ථානයක): ${weak.map((x) => PL_SI[x]).join(", ")}. සාම්ප්‍රදායික පිළියම් (පරිහාර):`,
         ...weak.map((id) => `${PL_SI[id]} — ${REMEDY_SI[id].day} දිනවල ${REMEDY_SI[id].deity} වන්දනා කරන්න; “${REMEDIES[id].mantra}” 108 වරක් ජප කරන්න; ${REMEDY_SI[id].charity}. මැණික: ${REMEDY_SI[id].gem} (පළඳීමට පෙර ජ්‍යොතිෂවේදියෙකුගෙන් විමසන්න).`)]
      : ["ප්‍රධාන දෝෂ දක්නට නැත. නිතිපතා බෝධි පූජා සහ නවග්‍රහ වන්දනා ඔබේ කේන්දරයේ ආශීර්වාද පවත්වා ගනී."]),
    K(14, [
      `ඔබේ නැකත් දේවතාවා ${nk.deity} වේ. මෙම දේවතාවා සහ නැකත් අධිපති ${PL_SI[nk.lord]} වන්දනා කිරීම ආරක්ෂාව ගෙන එයි. නිර්දේශිත මන්ත්‍රය: “${REMEDIES[nk.lord].mantra}”.`,
      `ඔබේ ලග්නාධිපති ${PL_SI[lagna.lord]} ජීවිත කාලය පුරා ඔබේ ආරක්ෂකයාය — ${REMEDY_SI[lagna.lord].day} දිනවල එය ශක්තිමත් කරන්න.`,
    ]),
  ];
}

/** Why a dasha period is favourable for a topic. */
export function explainPeriod(chart: Chart, md: PlanetId, ad: PlanetId, si: boolean) {
  const L = chart.lagna.sign;
  const rules = (id: PlanetId) => Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => lordOfHouse(L, h) === id);
  const one = (id: PlanetId) => {
    const p = chart.planets[id];
    const r = rules(id);
    if (si) return `${PL_SI[id]}${r.length ? ` (${r.join(", ")} භාවවල අධිපති)` : ""} ${p.house} වන භාවයේ ${DIG_SI[p.dignity]}ව — ${HOUSES_SI[p.house - 1].short} සක්‍රිය කරයි`;
    return `${id}${r.length ? ` (lord of house ${r.join(", ")})` : ""} sits in house ${p.house}, ${p.dignity.toLowerCase()} — it activates ${["the self", "wealth & family", "courage & siblings", "home & mother", "children & intellect", "health & obstacles", "marriage & partnership", "transformation", "fortune & dharma", "career", "gains", "foreign lands & moksha"][p.house - 1]}`;
  };
  return si ? `මහා දශාව: ${one(md)}. අන්තර් දශාව: ${one(ad)}.` : `Main period: ${one(md)}. Sub-period: ${one(ad)}.`;
}

/** Step-by-step remedies for doshas. */
export function doshaSteps(name: string, chart: Chart, si: boolean): string[] {
  const deb = (Object.keys(chart.planets) as PlanetId[]).filter((id) => chart.planets[id].dignity === "Debilitated" && id !== "Rahu" && id !== "Ketu");
  if (name.startsWith("Kuja")) return si
    ? ["පොරොන්දම් ගැළපීමේදී කුජ දෝෂ ඇති සහකරුවෙකු සමඟ ගළපන්න — දෝෂ දෙක එකිනෙක සමනය වේ.", "අඟහරුවාදා කතරගම දෙවියන්ට (ස්කන්ද කුමාරයාට) පූජා පවත්වන්න.", `“${REMEDIES.Mars.mantra}” මන්ත්‍රය අඟහරුවාදා 108 වරක් ජප කරන්න.`, "රතු පරිප්පු, රතු රෙදි දන් දෙන්න; හැකි නම් ලේ දන් දෙන්න.", "කෝපය පාලනය කර සහෝදරයන් සමඟ සමගියෙන් සිටින්න.", "විවාහයට පෙර කුජ ශාන්ති කර්මයක් කරවා ගන්න."]
    : ["In marriage matching, match with a partner who also has Kuja dosha — the doshas cancel.", "Worship God Kataragama (Skanda) on Tuesdays.", `Chant “${REMEDIES.Mars.mantra}” 108 times on Tuesdays.`, "Donate red lentils and red cloth; donate blood if you can.", "Control anger and keep harmony with siblings.", "Perform a Kuja shanti ritual before marriage."];
  if (name.startsWith("Kala Sarpa")) return si
    ? ["නාග පූජාවක් හෝ නාගදීප වන්දනාවක් කරන්න.", "රාහු-කේතු ශාන්ති කර්මයක් කරවා ගන්න.", "සඳුදා “ඕම් නමඃ ශිවාය” 108 වරක් ජප කරන්න.", "සර්පයින්ට කිසිදා හානි නොකරන්න.", "නිවසේ පිරිත් සජ්ඣායනා කරවා ගන්න."]
    : ["Perform a Naga puja or a pilgrimage to Nagadeepa.", "Have a Rahu–Ketu shanti ritual performed.", "Chant “Om Namah Shivaya” 108 times on Mondays.", "Never harm snakes.", "Hold a pirith chanting at home."];
  if (name.startsWith("Kemadruma")) return si
    ? ["සඳුදා උපවාසය හෝ පත්තිනි දේවියට පූජා.", "මවට ගෞරවයෙන් සේවය කරන්න.", "කිරි, සහල් හෝ සුදු රෙදි දන් දෙන්න.", "පොහොය දිනවල සිල් සමාදන් වන්න.", "ජ්‍යොතිෂවේදියෙකුගේ උපදෙස් සමඟ මුතු පළඳින්න."]
    : ["Fast on Mondays or offer to Goddess Pattini.", "Serve and respect your mother.", "Donate milk, rice or white cloth.", "Observe sil on Poya days.", "Wear a pearl only with an astrologer's advice."];
  if (name.startsWith("Neecha")) return deb.flatMap((id) => si
    ? [`${PL_SI[id]}: ${REMEDY_SI[id].day} දිනවල ${REMEDY_SI[id].deity} වන්දනා කරන්න; “${REMEDIES[id].mantra}” 108 වරක්; ${REMEDY_SI[id].charity}.`]
    : [`${id}: worship ${REMEDIES[id].deity} on ${REMEDIES[id].day}s; chant “${REMEDIES[id].mantra}” 108 times; ${REMEDIES[id].charity}.`]);
  return [];
}

export const SADE_SATI_STEPS = {
  si: ["සෙනසුරාදා බෝධි පූජාවක් පවත්වන්න.", "සෙනසුරාදා තල තෙල් පහනක් දල්වන්න.", "වැඩිහිටියන්ට, කම්කරුවන්ට සහ අසරණයන්ට සේවය කරන්න.", `“${REMEDIES.Saturn.mantra}” 108 වරක් ජප කරන්න.`, "පිරිත් හෝ හනුමාන් චාලිසා ශ්‍රවණය කරන්න; ඉවසීමෙන් වෙහෙස මහන්සි වී වැඩ කරන්න."],
  en: ["Hold a Bodhi puja on Saturdays.", "Light a sesame-oil lamp on Saturdays.", "Serve elders, labourers and the needy.", `Chant “${REMEDIES.Saturn.mantra}” 108 times.`, "Listen to pirith or Hanuman Chalisa; work hard with patience."],
};
