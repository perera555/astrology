// Tibetan elemental astrology (byung rtsis / nag rtsis) — year animal & element, Rabjung cycle,
// the personal elements (la, sog, lu, wangthang), the birth Mewa, obstacle years, and the
// Phugpa (Kālacakra) calendar date. Calculations follow standard published tables
// (P. Cornu, "Tibetan Astrology"; Tibet Journal 2012). Lungta and Parkha are not computed
// (lungta tables differ between sources; birth parkha needs the mother's age).
import { fixedFromIso, losar, tibetanFromFixed, type TibetanDate } from "./calendar";
import { nayin, yearBranch, yearStem } from "../eastern/lunar";

const mod = (x: number, n: number) => ((x % n) + n) % n;

export const T_ELEMENTS = [
  { en: "Wood", bo: "ཤིང", wy: "shing", si: "දැව", color: "#22c55e" },
  { en: "Fire", bo: "མེ", wy: "me", si: "ගින්න", color: "#ef4444" },
  { en: "Earth", bo: "ས", wy: "sa", si: "පස", color: "#eab308" },
  { en: "Iron", bo: "ལྕགས", wy: "lcags", si: "යකඩ", color: "#e5e7eb" },
  { en: "Water", bo: "ཆུ", wy: "chu", si: "ජලය", color: "#38bdf8" },
];
// Animals in branch order (Rat = 0). Tibetan uses Bird for Rooster and Sheep for Goat.
export const T_ANIMALS = [
  { en: "Mouse", bo: "བྱི་བ", wy: "byi ba", si: "මීයා" }, { en: "Ox", bo: "གླང", wy: "glang", si: "ගවයා" },
  { en: "Tiger", bo: "སྟག", wy: "stag", si: "කොටියා" }, { en: "Hare", bo: "ཡོས", wy: "yos", si: "හාවා" },
  { en: "Dragon", bo: "འབྲུག", wy: "'brug", si: "මකරා" }, { en: "Snake", bo: "སྦྲུལ", wy: "sbrul", si: "සර්පයා" },
  { en: "Horse", bo: "རྟ", wy: "rta", si: "අශ්වයා" }, { en: "Sheep", bo: "ལུག", wy: "lug", si: "බැටළුවා" },
  { en: "Monkey", bo: "སྤྲེལ", wy: "sprel", si: "වඳුරා" }, { en: "Bird", bo: "བྱ", wy: "bya", si: "කුරුල්ලා" },
  { en: "Dog", bo: "ཁྱི", wy: "khyi", si: "බල්ලා" }, { en: "Pig", bo: "ཕག", wy: "phag", si: "ඌරා" },
];
/** Life-force (sog) element of each animal. */
const SOG = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
const NAYIN_TO_T: Record<string, number> = { Wood: 0, Fire: 1, Earth: 2, Metal: 3, Water: 4 };

export const MEWA = [
  { n: 1, en: "White", bo: "དཀར", color: "#f8fafc", el: 4 },
  { n: 2, en: "Black", bo: "ནག", color: "#1f2937", el: 4 },
  { n: 3, en: "Blue", bo: "མཐིང", color: "#3b82f6", el: 0 },
  { n: 4, en: "Green", bo: "ལྗང", color: "#22c55e", el: 0 },
  { n: 5, en: "Yellow", bo: "སེར", color: "#eab308", el: 2 },
  { n: 6, en: "White", bo: "དཀར", color: "#f8fafc", el: 3 },
  { n: 7, en: "Red", bo: "དམར", color: "#ef4444", el: 1 },
  { n: 8, en: "White", bo: "དཀར", color: "#f8fafc", el: 3 },
  { n: 9, en: "Maroon", bo: "དམར་སྨུག", color: "#9f1239", el: 1 },
];
/** Year mewa (descends by one each year; 1999 = 1 White), for the Tibetan year starting at Losar. */
export const yearMewa = (y: number) => 1 + mod(1999 - y, 9);

/** Relationship of element a to element b in the Tibetan scheme. */
export function relation(a: number, b: number): "same" | "mother" | "son" | "enemy" | "friend" {
  if (a === b) return "same";
  if (mod(b + 1, 5) === a) return "mother"; // b produces a (b is a's mother)
  if (mod(a + 1, 5) === b) return "son"; // a produces b
  if (mod(b + 2, 5) === a) return "enemy"; // b controls a
  return "friend"; // a controls b (a is b's "enemy", b is a's "friend"/wealth)
}

export interface Elements { la: number; sog: number; lu: number; wangthang: number }

export function yearElements(y: number): Elements & { stem: number; branch: number; male: boolean; nayin: string } {
  const stem = yearStem(y), branch = yearBranch(y);
  const sog = SOG[branch];
  const n = nayin(stem, branch);
  return { stem, branch, male: stem % 2 === 0, sog, la: mod(sog - 1, 5), lu: NAYIN_TO_T[n.element], wangthang: Math.floor(stem / 2), nayin: n.name };
}

export function rabjung(y: number) {
  return { cycle: Math.floor((y - 1027) / 60) + 1, year: mod(y - 1027, 60) + 1 };
}

export function tibetanChart(date: string, gender: "male" | "female" | "other") {
  const g = Number(date.slice(0, 4));
  // The animal year begins at Losar.
  const y = date < losar(g) ? g - 1 : g;
  const td: TibetanDate = tibetanFromFixed(fixedFromIso(date));
  const el = yearElements(y);
  const mewa = yearMewa(y);
  return { tibYearStart: y, losarDate: losar(y), td, ...el, mewa, rabjung: rabjung(y), gender };
}
export type TibetanChart = ReturnType<typeof tibetanChart>;

/** A Gregorian year read against the birth chart. */
export function yearReading(c: TibetanChart, y: number) {
  const ye = yearElements(y);
  const age = y - c.tibYearStart + 1; // Tibetan age counts the birth year as 1
  const keys: (keyof Elements)[] = ["la", "sog", "lu", "wangthang"];
  const rel = Object.fromEntries(keys.map((k) => [k, relation(c[k], ye[k])])) as Record<keyof Elements, ReturnType<typeof relation>>;
  const score = keys.reduce((s, k) => s + ({ mother: 2, same: 1, friend: 1, son: -1, enemy: -2 }[rel[k]]), 0);
  return {
    year: y, ...ye, age, mewa: yearMewa(y), rel, score,
    lokhag: ye.branch === c.branch, // own-animal year — obstacle year (lo skag)
    dunzur: mod(ye.branch - c.branch, 12) === 6, // 7th-sign year — opposition (gdong zur)
  };
}

export const REL_TEXT: Record<string, [string, string]> = {
  mother: ["mother (supports you — very good)", "මව (ඔබට සහාය — ඉතා හොඳයි)"],
  same: ["same / friend (stable)", "සමාන (ස්ථාවර)"],
  friend: ["you control it (gain with effort)", "ඔබ පාලනය කරයි (උත්සාහයෙන් ලාභ)"],
  son: ["son (drains you — tiring)", "පුත්‍රයා (ඔබව වෙහෙසයි)"],
  enemy: ["enemy (controls you — obstacles)", "සතුරා (ඔබව පාලනය කරයි — බාධා)"],
};

export const ELEMENT_ROLE: Record<keyof Elements, [string, string, string]> = {
  la: ["La (bla) — soul / vitality", "ලා — ආත්මය / ජීව ශක්තිය", "Your inner strength and spirit. When weak: anxiety, loss of confidence."],
  sog: ["Sog (srog) — life force", "සොග් — ජීවන බලය", "Your life force and longevity — the most important element."],
  lu: ["Lu (lus) — body / health", "ලූ — ශරීරය / සෞඛ්‍යය", "Your body and physical health."],
  wangthang: ["Wangthang (dbang thang) — power / fortune", "වංතං — බලය / වාසනාව", "Your personal power, success and influence."],
};
