// Combined analysis: each system gives its own verdict per life area using its own rules; we tally agreement.
import { BURJ, NUMBER_INFO, computePakistani } from "./pakistan/data";
import { ANIMALS, computeEastern, type Element } from "./eastern/engine";
import { computeWestern, type WBody } from "./western/engine";
import { computeChart, lordOfHouse, type BirthInput, type Chart } from "./astro/engine";
import { connectedTo } from "./astro/nadi";
import { foreignReading } from "./astro/foreign";
import { numerology } from "./astro/prashna";
import { fineWindows } from "./astro/dashaFine";
import type { PlanetId } from "./astro/constants";

export type Area = "career" | "marriage" | "money" | "health" | "foreign" | "education" | "family";
export const AREAS: { id: Area; en: string; si: string; icon: string }[] = [
  { id: "career", en: "Career & job", si: "වෘත්තිය සහ රැකියාව", icon: "💼" },
  { id: "marriage", en: "Marriage & love", si: "විවාහය සහ ආදරය", icon: "💍" },
  { id: "money", en: "Money & wealth", si: "මුදල් සහ ධනය", icon: "💰" },
  { id: "health", en: "Health", si: "සෞඛ්‍යය", icon: "🩺" },
  { id: "foreign", en: "Foreign / PR", si: "විදේශ / PR", icon: "✈️" },
  { id: "education", en: "Education", si: "අධ්‍යාපනය", icon: "🎓" },
  { id: "family", en: "Family & children", si: "පවුල සහ දරුවන්", icon: "👨‍👩‍👧" },
];

export interface Verdict { system: string; area: Area; v: 1 | 0 | -1; why: string }
export interface Extras {
  tarot?: { spreadId: string; yes: number; date: string };
  palm?: Record<string, string>;
}

const SPREAD_AREA: Record<string, Area> = { marriage: "marriage", career: "career", money: "money", health: "health", family: "family", education: "education", foreign: "foreign" };
const SIG: Record<Area, PlanetId[]> = {
  career: ["Saturn", "Sun"], marriage: ["Venus"], money: ["Jupiter"], health: ["Sun"], foreign: ["Rahu"], education: ["Mercury"], family: ["Jupiter", "Moon"],
};
const HOUSE: Record<Area, number[]> = { career: [10], marriage: [7], money: [2, 11], health: [1, 6], foreign: [12, 9], education: [4, 5], family: [4, 5] };
const BENEFIC: PlanetId[] = ["Jupiter", "Venus", "Mercury", "Moon"];
const MALEFIC: PlanetId[] = ["Saturn", "Mars", "Rahu", "Ketu", "Sun"];

export function combinedAnalysis(input: BirthInput, extras: Extras, si: boolean) {
  const T = (en: string, s: string) => (si ? s : en);
  const v: Verdict[] = [];
  const chart: Chart = computeChart(input);
  const p = chart.planets;
  const L = chart.lagna.sign;

  // 1) Sri Lankan / Indian (Vedic): strength of the house lords + occupants
  const strength = (id: PlanetId) => {
    const x = p[id];
    let s = { Exalted: 2, "Own sign": 1.5, Friendly: 1, Neutral: 0.5, Enemy: -0.5, Debilitated: -1.5 }[x.dignity];
    if ([1, 4, 5, 7, 9, 10, 11].includes(x.house)) s += 0.5;
    if ([6, 8, 12].includes(x.house)) s -= 1;
    if (x.combust) s -= 0.5;
    return s;
  };
  for (const a of ["career", "marriage", "money", "health", "education", "family"] as Area[]) {
    let s = 0;
    const lords = HOUSE[a].map((h) => lordOfHouse(L, h));
    lords.forEach((l) => (s += strength(l)));
    const occ = Object.values(p).filter((x) => HOUSE[a].includes(x.house));
    occ.forEach((o) => (s += BENEFIC.includes(o.id) ? 0.7 : MALEFIC.includes(o.id) && !(a === "health" && false) ? -0.4 : 0));
    s = s / lords.length;
    const vv = s >= 1 ? 1 : s <= 0 ? -1 : 0;
    v.push({ system: T("Sri Lankan / Indian (Vedic)", "ශ්‍රී ලාංකේය / ඉන්දියානු (වෛදික)"), area: a, v: vv, why: T(`Lord(s) of house ${HOUSE[a].join(" & ")}: ${lords.join(", ")} — ${vv > 0 ? "strong" : vv < 0 ? "weak" : "average"}${occ.length ? `; occupants ${occ.map((o) => o.id).join(", ")}` : ""}.`, `භාව ${HOUSE[a].join(" සහ ")} අධිපති: ${lords.join(", ")} — ${vv > 0 ? "ශක්තිමත්" : vv < 0 ? "දුර්වල" : "මධ්‍යස්ථ"}${occ.length ? `; එහි ${occ.map((o) => o.id).join(", ")}` : ""}.`) });
  }
  const fr = foreignReading(chart, si);
  v.push({ system: T("Sri Lankan / Indian (Vedic)", "ශ්‍රී ලාංකේය / ඉන්දියානු (වෛදික)"), area: "foreign", v: fr.score >= 4 ? 1 : fr.score >= 1.5 ? 0 : -1, why: fr.verdict });

  // 2) Nadi (Bhrigu Nandi): karaka planet and its connections
  for (const a of AREAS.map((x) => x.id)) {
    const k = a === "marriage" ? (input.gender === "female" ? "Mars" : "Venus") : SIG[a][0];
    const conn = connectedTo(chart, k);
    const good = conn.filter((c) => BENEFIC.includes(c.id)).length;
    const bad = conn.filter((c) => ["Saturn", "Rahu", "Ketu"].includes(c.id)).length;
    const dig = strength(k);
    let s = dig + good * 0.5 - bad * 0.4;
    if (a === "foreign") s = conn.length >= 2 || [12, 9, 4, 7].includes(p.Rahu.house) ? 1.5 : 0.3;
    if (a === "career") s += conn.length ? 0.5 : 0; // Saturn connected = defined career path
    const vv = s >= 1 ? 1 : s <= 0 ? -1 : 0;
    v.push({ system: T("Nadi (Bhrigu Nandi)", "නාඩි (භෘගු නන්දි)"), area: a, v: vv, why: T(`Karaka ${k}${conn.length ? ` connected with ${conn.map((c) => c.id).join(", ")}` : " stands alone"}.`, `කාරක ${k}${conn.length ? ` — ${conn.map((c) => c.id).join(", ")} සමඟ සම්බන්ධයි` : " — තනිව සිටී"}.`) });
  }

  // 3) Western (Greek): aspects to the significator
  const w = computeWestern(input);
  const WSIG: Record<Area, WBody> = { career: "Saturn", marriage: "Venus", money: "Jupiter", health: "Sun", foreign: "Jupiter", education: "Mercury", family: "Moon" };
  for (const a of AREAS.map((x) => x.id)) {
    const body = WSIG[a];
    const asp = w.aspects.filter((x) => x.a === body || x.b === body);
    const soft = asp.filter((x) => x.type === "Trine" || x.type === "Sextile").length;
    const hard = asp.filter((x) => x.type === "Square" || x.type === "Opposition").length;
    let s = soft - hard;
    if (a === "foreign") s += w.points.filter((x) => x.house === 9).length ? 1 : 0;
    if (a === "career") s += w.points.filter((x) => x.house === 10).length ? 0.5 : 0;
    const vv = s > 0 ? 1 : s < 0 ? -1 : 0;
    v.push({ system: T("Western (Greek)", "බටහිර (ග්‍රීක)"), area: a, v: vv, why: T(`${body}: ${soft} harmonious and ${hard} tense aspects.`, `${body}: සුබ දෘෂ්ටි ${soft}ක්, ආතති දෘෂ්ටි ${hard}ක්.`) });
  }

  // 4) Chinese: element balance + this year's relation
  const e = computeEastern(input);
  const A = ANIMALS[e.animal];
  const y = new Date().getUTCFullYear();
  const yb = (((y - 4) % 12) + 12) % 12;
  const yearV: 1 | 0 | -1 = A.best.includes(yb) ? 1 : yb === e.animal || A.clash === yb ? -1 : 0;
  const el = (x: Element) => e.count[x];
  const CH: Record<Area, [number, string, string]> = {
    career: [el("Wood") + el("Fire"), "Wood + Fire (growth & drive)", "දැව + ගිනි (වර්ධනය සහ උත්සාහය)"],
    money: [el("Metal") + el("Earth"), "Metal + Earth (wealth & stability)", "ලෝහ + පෘථිවි (ධනය සහ ස්ථාවරත්වය)"],
    marriage: [el("Water") + el("Wood"), "Water + Wood (feeling & kindness)", "ජල + දැව (හැඟීම් සහ කරුණාව)"],
    health: [Math.min(...(Object.values(e.count) as number[])) > 0 ? 3 : 1, "all five elements present", "මූලද්‍රව්‍ය පහම පැවතීම"],
    foreign: [el("Water") + el("Metal"), "Water + Metal (movement)", "ජල + ලෝහ (චලනය)"],
    education: [el("Water") + el("Wood"), "Water + Wood (wisdom & growth)", "ජල + දැව (ප්‍රඥාව සහ වර්ධනය)"],
    family: [el("Earth") + el("Water"), "Earth + Water (home & care)", "පෘථිවි + ජල (නිවස සහ රැකවරණය)"],
  };
  for (const a of AREAS.map((x) => x.id)) {
    const [n, en, s] = CH[a];
    const base = n >= 3 ? 1 : n <= 1 ? -1 : 0;
    const vv = (Math.max(-1, Math.min(1, base + (yearV !== 0 && (a === "career" || a === "marriage" || a === "foreign") ? yearV : 0))) as 1 | 0 | -1);
    v.push({ system: T("Chinese (BaZi)", "චීන (BaZi)"), area: a, v: vv, why: T(`${en}: ${n} of 8 characters${yearV ? `; ${y} is ${yearV > 0 ? "a harmonious" : "a testing"} year for the ${A.name}` : ""}.`, `${s}: අක්ෂර 8න් ${n}ක්${yearV ? `; ${y} ${A.name} සඳහා ${yearV > 0 ? "සුබ" : "පරීක්ෂණකාරී"} වසරකි` : ""}.`) });
  }

  // 5) Pakistani (Ilm-e-Nujoom): ruling planet of the Burj + name number
  const pk = computePakistani(input);
  const B = BURJ[pk.burj];
  const ruler = B.vedic;
  const rs = strength(ruler);
  const pkV: 1 | 0 | -1 = rs >= 1 ? 1 : rs <= 0 ? -1 : 0;
  for (const a of ["career", "money", "health"] as Area[]) {
    v.push({ system: T("Pakistani (Ilm-e-Nujoom)", "පාකිස්තාන (ඉල්ම්-එ-නුජූම්)"), area: a, v: pkV, why: T(`Burj ${B.name}, ruler ${B.planet} is ${pkV > 0 ? "strong" : pkV < 0 ? "weak" : "average"}.`, `බුර්ජ් ${B.name}, අධිපති ${B.planet} ${pkV > 0 ? "ශක්තිමත්" : pkV < 0 ? "දුර්වල" : "මධ්‍යස්ථ"}.`) });
  }
  const nn = pk.name.number;
  v.push({ system: T("Pakistani (Ilm-e-Nujoom)", "පාකිස්තාන (ඉල්ම්-එ-නුජූම්)"), area: "marriage", v: [2, 6].includes(nn) ? 1 : [7, 8].includes(nn) ? -1 : 0, why: T(`Name number ${nn} (${NUMBER_INFO[nn].planet}).`, `නාම අංකය ${nn} (${NUMBER_INFO[nn].planet}).`) });

  // 6) Numerology: this year's personal year
  const num = numerology(input.date);
  const py = num.years[0].num;
  const PY: Record<number, Partial<Record<Area, 1 | -1>>> = {
    1: { career: 1 }, 2: { marriage: 1 }, 3: { education: 1, family: 1 }, 4: { money: 1, health: -1 }, 5: { foreign: 1, career: 1 },
    6: { family: 1, marriage: 1 }, 7: { education: 1, money: -1 }, 8: { money: 1, career: 1 }, 9: { marriage: -1, health: 1 },
  };
  for (const [a, val] of Object.entries(PY[py] ?? {}) as [Area, 1 | -1][]) {
    v.push({ system: T("Numerology", "සංඛ්‍යා ශාස්ත්‍රය"), area: a, v: val, why: T(`Personal year ${py} in ${num.years[0].year}.`, `${num.years[0].year} පුද්ගලික වසර ${py}.`) });
  }

  // 7) Tarot (last reading on this device)
  if (extras.tarot && SPREAD_AREA[extras.tarot.spreadId]) {
    const t = extras.tarot;
    v.push({ system: T("Tarot (your last reading)", "ටැරෝ (ඔබේ අවසාන කියවීම)"), area: SPREAD_AREA[t.spreadId], v: t.yes > 0.5 ? 1 : t.yes < -0.5 ? -1 : 0, why: T(`Cards drawn on ${t.date}.`, `${t.date} දින ඇදි කාඩ්පත්.`) });
  }

  // 8) Palm (Samudrika) if saved
  if (extras.palm) {
    const pm = extras.palm;
    const add = (a: Area, val: 1 | 0 | -1, en: string, s: string) => v.push({ system: T("Palm (Samudrika)", "අත්ල (සාමුද්‍රිකා)"), area: a, v: val, why: T(en, s) });
    if (pm.fate) add("career", ["deep", "life", "base"].includes(pm.fate) ? 1 : pm.fate === "broken" ? -1 : 0, `Fate line: ${pm.fate}.`, `භාග්‍ය රේඛාව: ${pm.fate}.`);
    if (pm.heart) add("marriage", ["curved", "jupiter", "between"].includes(pm.heart) ? 1 : pm.heart === "chained" ? -1 : 0, `Heart line: ${pm.heart}.`, `හෘද රේඛාව: ${pm.heart}.`);
    if (pm.life) add("health", ["long", "wide", "double"].includes(pm.life) ? 1 : ["broken", "short"].includes(pm.life) ? -1 : 0, `Life line: ${pm.life}.`, `ආයු රේඛාව: ${pm.life}.`);
    if (pm.sun) add("money", pm.sun === "clear" ? 1 : pm.sun === "none" ? -1 : 0, `Sun line: ${pm.sun}.`, `සූර්ය රේඛාව: ${pm.sun}.`);
    if (pm.head) add("education", ["long", "forked", "curved"].includes(pm.head) ? 1 : pm.head === "wavy" ? -1 : 0, `Head line: ${pm.head}.`, `ශීර්ෂ රේඛාව: ${pm.head}.`);
  }

  // Tally per area
  const tally = AREAS.map((a) => {
    const rows = v.filter((x) => x.area === a.id);
    const pos = rows.filter((x) => x.v > 0).length, neg = rows.filter((x) => x.v < 0).length, neu = rows.length - pos - neg;
    const net = pos - neg;
    const result = net >= 2 ? "strong" : net <= -2 ? "challenging" : "mixed";
    return { area: a, rows, pos, neg, neu, result };
  });

  // Timing for each area (Vedic pratyantar windows)
  const AREA_PLANETS: Record<Area, PlanetId[]> = {
    career: ["Saturn", lordOfHouse(L, 10)], marriage: [input.gender === "female" ? "Mars" : "Venus", lordOfHouse(L, 7)], money: ["Jupiter", lordOfHouse(L, 2), lordOfHouse(L, 11)],
    health: [lordOfHouse(L, 1), "Sun"], foreign: fr.significators, education: ["Mercury", lordOfHouse(L, 4), lordOfHouse(L, 5)], family: ["Jupiter", lordOfHouse(L, 5)],
  };
  const timing = Object.fromEntries(AREAS.map((a) => [a.id, fineWindows(chart, [...new Set(AREA_PLANETS[a.id])], 36).filter((x) => x.hits >= 2).slice(0, 2)])) as Record<Area, ReturnType<typeof fineWindows>>;

  // Most commonly weak planet for the main remedy
  const weakest = (Object.keys(p) as PlanetId[]).sort((a, b) => strength(a) - strength(b))[0];

  const systems = [...new Set(v.map((x) => x.system))];
  return { chart, verdicts: v, tally, timing, weakest, systems, facts: { lagna: chart.lagna.sign, moonNak: p.Moon.nakshatra, western: w, eastern: e, pakistani: { ...pk, burj: B }, numerology: num } };
}
