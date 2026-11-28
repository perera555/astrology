// Sinhala versions of the templated (chart-dependent) reading sentences.
import { NAKSHATRAS, SIGNS, type PlanetId } from "../astro/constants";
import { houseFrom, lordOfHouse, type Chart } from "../astro/engine";
import { transitReport, type YogaResult } from "../astro/readings";
import { DIG_SI, HOUSES_SI, PL_SI, ordSi, signSi } from "./base";

export function personalitySi(chart: Chart) {
  const sun = SIGNS[chart.planets.Sun.sign];
  const el: Record<string, string> = { Fire: "ගිනි", Earth: "පෘථිවි", Air: "වායු", Water: "ජල" };
  const q: Record<string, string> = { Movable: "චර", Fixed: "ස්ථිර", Dual: "උභය" };
  const ll = SIGNS[chart.lagna.sign].lord;
  const lp = chart.planets[ll];
  return {
    sun: `ඔබේ ඉරු ${sun.sinhala} රාශියේ සිටී — ඔබේ ආත්මය ${el[sun.element]} ගුණාංග, ${q[sun.quality]} ආකාරයෙන් ප්‍රකාශ කරයි.`,
    lagnaLord: `ඔබේ ලග්නාධිපති ${PL_SI[ll]} ${ordSi(lp.house)} භාවයේ (${HOUSES_SI[lp.house - 1].theme}) ${signSi(lp.sign)} රාශියේ ${DIG_SI[lp.dignity]}ව සිටී. ඔබේ ජීවන ශක්තිය ස්වභාවයෙන්ම ${HOUSES_SI[lp.house - 1].short} දෙසට ගලා යයි.`,
    nakExtra: (i: number) => `සංකේතය: ${NAKSHATRAS[i].symbol}. අධිපති දේවතාවා: ${NAKSHATRAS[i].deity}. අධිපති ග්‍රහයා: ${PL_SI[NAKSHATRAS[i].lord]}.`,
  };
}

export function houseLineSi(h: number, lord: PlanetId, lpHouse: number, dignity: keyof typeof DIG_SI, strong: boolean) {
  return `අධිපති ${PL_SI[lord]} ${ordSi(lpHouse)} භාවයේ (${DIG_SI[dignity]}). ${strong ? `මෙය ${HOUSES_SI[h - 1].short} සඳහා සහාය දෙයි — විශේෂයෙන් ${PL_SI[lord]} දශාවේදී ප්‍රතිඵල හොඳින් ගලා එයි.` : `${HOUSES_SI[h - 1].short} සම්බන්ධ කාරණාවලට ඉවසීම සහ උත්සාහය අවශ්‍යයි; ඒවා පරිණතභාවය සහ පිළියම් සමඟ යහපත් වේ.`}`;
}

export const dashaExtraSi = (lord: PlanetId, house: number, dignity: keyof typeof DIG_SI) =>
  `ඔබේ කේන්දරයේ ${PL_SI[lord]} ${ordSi(house)} භාවයේ (${HOUSES_SI[house - 1].short}) ${DIG_SI[dignity]}ව සිටින නිසා මෙම කාලය විශේෂයෙන් ${HOUSES_SI[house - 1].theme} සක්‍රිය කරයි.`;

export function transitSi(chart: Chart) {
  const tr = transitReport(chart);
  const s = tr.satFromMoon;
  let sadeSati = "සාඩේ සති (සත්වසර අපල) ක්‍රියාත්මක නැත.";
  if (s === 12) sadeSati = "සාඩේ සති ක්‍රියාත්මකයි — පළමු අදියර: සෙනසුරු ඔබේ චන්ද්‍ර රාශියෙන් 12 වැන්නේ. වියදම් සහ අභ්‍යන්තර නොසන්සුන්කම; මුදල් හොඳින් සැලසුම් කරන්න.";
  if (s === 1) sadeSati = "සාඩේ සති ක්‍රියාත්මකයි — උච්චතම අදියර: සෙනසුරු ඔබේ චන්ද්‍ර රාශිය මත. වෙහෙස මහන්සියේ, වගකීමේ සහ පරිණතභාවයේ කාලයකි. ඉවසීම කල් පවතින ප්‍රතිඵල ගෙන එයි.";
  if (s === 2) sadeSati = "සාඩේ සති ක්‍රියාත්මකයි — අවසාන අදියර: සෙනසුරු ඔබේ චන්ද්‍ර රාශියෙන් 2 වැන්නේ. පවුලේ සහ මූල්‍ය කාරණා ක්‍රමයෙන් ස්ථාවර වේ.";
  const ashtama = s === 8 ? "අෂ්ටම ශනි — සෙනසුරු චන්ද්‍රයාගෙන් 8 වැන්නේ: සෞඛ්‍යය ගැන සැලකිලිමත් වී අවදානම් තීරණ වළකින්න." : s === 4 ? "අර්ධාෂ්ටම ශනි — සෙනසුරු චන්ද්‍රයාගෙන් 4 වැන්නේ: ගෘහ සහ දේපළ කාරණා ගැන සැලකිලිමත් වන්න." : null;
  const j = tr.jupFromMoon;
  const jup = [2, 5, 7, 9, 11].includes(j)
    ? `ගුරු ඔබේ චන්ද්‍රයාගෙන් ${ordSi(j)} ස්ථානයේ ගමන් කරයි — ${HOUSES_SI[j - 1].short} සහ වාසනාව සඳහා වාසිදායක කාලයකි.`
    : `ගුරු ඔබේ චන්ද්‍රයාගෙන් ${ordSi(j)} ස්ථානයේ ගමන් කරයි — මධ්‍යස්ථ කාලයකි; ${HOUSES_SI[j - 1].short} ගැන ඉවසීමෙන් අවධානය යොමු කරන්න.`;
  return { ...tr, sadeSati, ashtama, jup, running: [12, 1, 2].includes(s) };
}

const YOGA_SI: Record<string, [string, string]> = {
  "Gaja Kesari Yoga": ["ගජ කේසරී යෝගය", "ගුරු චන්ද්‍රයාගෙන් කේන්ද්‍රයක (1/4/7/10) — ඇතා-සිංහ යෝගය. ප්‍රඥාව, කීර්තිය, ධනය, ගෞරවය සහ සතුරන් ජය ගැනීමේ හැකියාව දෙයි."],
  "Budha-Aditya Yoga": ["බුධාදිත්‍ය යෝගය", "ඉරු සහ බුධ එකට — දීප්තිමත් බුද්ධිය, සන්නිවේදනයේ, ඉගෙනීමේ සහ පරිපාලනයේ දක්ෂතාව."],
  "Chandra-Mangala Yoga": ["චන්ද්‍ර මංගල යෝගය", "සඳු සහ කුජ එකට — ශක්තිමත් උපයන හැකියාව, ව්‍යවසායකත්වය සහ ව්‍යාපාරික ඥානය."],
  "Sunapha Yoga": ["සුනඵා යෝගය", "චන්ද්‍රයාගෙන් 2 වැන්නේ ග්‍රහයින් — ස්වයං උපයාගත් ධනය, බුද්ධිය සහ හොඳ කීර්තිය."],
  "Anapha Yoga": ["අනඵා යෝගය", "චන්ද්‍රයාගෙන් 12 වැන්නේ ග්‍රහයින් — හොඳ සෞඛ්‍යය, ආකර්ෂණය, ප්‍රසන්න පෞරුෂය සහ සුවපහසුව."],
  "Durudhara Yoga": ["දුරුධරා යෝගය", "චන්ද්‍රයාගේ දෙපසම ග්‍රහයින් — ධනය, වාහන, ත්‍යාගශීලීත්වය සහ බොහෝ සුවපහසුකම්."],
  "Adhi Yoga": ["අධි යෝගය", "චන්ද්‍රයාගෙන් 6, 7, 8 ස්ථානවල ශුභ ග්‍රහයින් — නායකත්වය, ධනය සහ දිගු, නිරෝගී ජීවිතයක්."],
  "Dhana Yoga": ["ධන යෝගය", "ධන භාවාධිපතීන් (2, 5, 9, 11) එක්වීම — ධනය රැස් කිරීමේ ප්‍රබල හැකියාව."],
  "Viparita Raja Yoga": ["විපරීත රාජ යෝගය", "6, 8 හෝ 12 අධිපතියෙක් වෙනත් දුස්ථානයක — විපත්තියෙන් සාර්ථකත්වය; අර්බුදවලින් පසු වඩාත් ශක්තිමත්ව නැගී සිටීම."],
  "Kala Sarpa Yoga": ["කාල සර්ප යෝගය", "ග්‍රහයින් සත්දෙනාම රාහු-කේතු අතර — තීව්‍ර කර්ම අවධානය, අරගලයෙන් පසු හදිසි නැගීම. නාග පූජා සහ රාහු-කේතු ශාන්ති සාම්ප්‍රදායික පිළියම් වේ."],
};

export function yogaSi(y: YogaResult, chart: Chart): { name: string; description: string } {
  if (YOGA_SI[y.name]) return { name: YOGA_SI[y.name][0], description: YOGA_SI[y.name][1] };
  const p = chart.planets;
  if (y.name.includes("Pancha Mahapurusha")) {
    const names: Record<string, [PlanetId, string]> = { Ruchaka: ["Mars", "රුචක"], Bhadra: ["Mercury", "භද්‍ර"], Hamsa: ["Jupiter", "හංස"], Malavya: ["Venus", "මාලව්‍ය"], Sasa: ["Saturn", "ශශ"] };
    const key = Object.keys(names).find((k) => y.name.startsWith(k))!;
    const [pl, si] = names[key];
    return { name: `${si} යෝගය (පංච මහා පුරුෂ)`, description: `${PL_SI[pl]} ස්වක්ෂේත්‍ර හෝ උච්ච රාශියේ ලග්නයෙන් කේන්ද්‍රයක — මහා පුරුෂ යෝග පහෙන් එකකි; විශිෂ්ට ගුණාංග ලබා දෙයි.` };
  }
  if (y.name.startsWith("Kemadruma")) return { name: "කේමද්‍රුම යෝගය", description: "චන්ද්‍රයා අසල ග්‍රහයින් නැත — තනිකමේ හෝ මූල්‍ය ඉහළ පහළ යාම්වල කාල. සඳුදා පිළිවෙත් සහ මවට ගෞරවය මගින් චන්ද්‍රයා ශක්තිමත් කරන්න. කේන්ද්‍රවල ග්‍රහයින් සිටී නම් මෙය බොහෝ දුරට අවලංගු වේ (කේමද්‍රුම භංගය)." };
  if (y.name.startsWith("Raja Yoga")) return { name: "රාජ යෝගය (කේන්ද්‍ර-ත්‍රිකෝණ)", description: "කේන්ද්‍රාධිපතියෙක් සහ ත්‍රිකෝණාධිපතියෙක් එක්වීම — බලය, තත්ත්වය, සාර්ථකත්වය සහ රාජ අනුග්‍රහය, විශේෂයෙන් ඔවුන්ගේ දශාවලදී." };
  if (y.name.startsWith("Kuja Dosha")) {
    const fm = houseFrom(p.Moon.sign, p.Mars.sign);
    return { name: "කුජ දෝෂය (මංගල දෝෂය)", description: `කුජ ලග්නයෙන් ${ordSi(p.Mars.house)} සහ චන්ද්‍රයාගෙන් ${ordSi(fm)} ස්ථානයේ. කුජ දෝෂය 1, 2, 4, 7, 8, 12 භාවවලින් පරීක්ෂා කරන අතර විවාහ පොරොන්දම් ගැළපීමට බලපායි.${p.Mars.dignity === "Own sign" || p.Mars.dignity === "Exalted" ? " කුජ ස්වක්ෂේත්‍ර/උච්ච නිසා දෝෂය සැලකිය යුතු ලෙස අඩු වේ." : ""} සමාන කුජ පිහිටීමක් ඇති සහකරුවෙකු සමඟ ගළපන්න.` };
  }
  if (y.name.startsWith("Neecha")) {
    const list = (Object.keys(p) as PlanetId[]).filter((id) => p[id].dignity === "Debilitated" && id !== "Rahu" && id !== "Ketu");
    return { name: "නීච ග්‍රහයින්", description: `${list.map((x) => PL_SI[x]).join(", ") || "නැත"} නීච වී ඇත — මෙම ජීවිත අංශවලට සවිඥානික උත්සාහය අවශ්‍යයි. පහත පිළියම් බලන්න.` };
  }
  return { name: y.name, description: y.description };
}

export function karmaReasonsSi(chart: Chart, id: PlanetId, now = new Date()): string[] {
  const p = chart.planets[id];
  const r: string[] = [];
  if (p.dignity === "Debilitated") r.push("නීච වී ඇත");
  if (p.combust) r.push("ඉරු සමඟ අස්තංගත");
  if ([6, 8, 12].includes(p.house) && id !== "Rahu" && id !== "Ketu") r.push(`${ordSi(p.house)} භාවයේ (දුස්ථාන)`);
  if (p.dignity === "Enemy") r.push("ශත්‍රු ක්ෂේත්‍රයේ");
  const md = chart.dashas.find((d) => d.start <= now && d.end > now);
  if (md?.lord === id) r.push("වර්තමාන මහා දශාවේ අධිපති");
  const ad = md?.sub.find((s) => s.start <= now && s.end > now);
  if (ad?.lord === id && md?.lord !== id) r.push("වර්තමාන අන්තර් දශාවේ අධිපති");
  if (id === "Rahu" || id === "Ketu") r.push("රාහු-කේතු අක්ෂය (කර්ම ග්‍රන්ථි) — සෑම කේන්දරයකම ඇත");
  return r;
}

export { lordOfHouse };
