// Hellenistic astrology (1st c. BCE – 7th c. CE): sect, whole-sign houses, domicile/exaltation,
// Dorothean triplicity lords, Egyptian bounds, planetary joys, the seven Hermetic Lots (Paulus
// Alexandrinus), annual profections and Zodiacal Releasing (Vettius Valens, Anthology IV) as
// reconstructed by R. Schmidt and C. Brennan: 360-day years, 30-day months, Capricorn = 27,
// level-2 "loosing of the bond" jumps to the sign opposite the period's starting sign.
// This is a reconstructed historical system — not an unbroken living tradition.
import { computeWestern } from "../western/engine";
import type { BirthInput } from "../astro/engine";

export type P7 = "Sun" | "Moon" | "Mercury" | "Venus" | "Mars" | "Jupiter" | "Saturn";
export const SEVEN: P7[] = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"];
const norm = (x: number) => ((x % 360) + 360) % 360;
const DAY_MS = 86400000;

export const SIGN_NAMES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const SIGN_GREEK = ["Krios", "Tauros", "Didymoi", "Karkinos", "Leōn", "Parthenos", "Zygos", "Skorpios", "Toxotēs", "Aigokerōs", "Hydrochoos", "Ichthyes"];
export const SIGN_SI = ["මේෂ", "වෘෂභ", "මිථුන", "කටක", "සිංහ", "කන්‍යා", "තුලා", "වෘශ්චික", "ධනු", "මකර", "කුම්භ", "මීන"];
export const DOMICILE: P7[] = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
const EXALT: Partial<Record<P7, number>> = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 };
/** Dorothean triplicity lords [day, night, participating] by element (Fire, Earth, Air, Water). */
export const TRIPLICITY: P7[][] = [["Sun", "Jupiter", "Saturn"], ["Venus", "Moon", "Mars"], ["Saturn", "Mercury", "Jupiter"], ["Venus", "Mars", "Moon"]];
/** Egyptian bounds: [lord, end degree] per sign. */
export const BOUNDS: [P7, number][][] = [
  [["Jupiter", 6], ["Venus", 12], ["Mercury", 20], ["Mars", 25], ["Saturn", 30]],
  [["Venus", 8], ["Mercury", 14], ["Jupiter", 22], ["Saturn", 27], ["Mars", 30]],
  [["Mercury", 6], ["Jupiter", 12], ["Venus", 17], ["Mars", 24], ["Saturn", 30]],
  [["Mars", 7], ["Venus", 13], ["Mercury", 19], ["Jupiter", 26], ["Saturn", 30]],
  [["Jupiter", 6], ["Venus", 11], ["Saturn", 18], ["Mercury", 24], ["Mars", 30]],
  [["Mercury", 7], ["Venus", 17], ["Jupiter", 21], ["Mars", 28], ["Saturn", 30]],
  [["Saturn", 6], ["Mercury", 14], ["Jupiter", 21], ["Venus", 28], ["Mars", 30]],
  [["Mars", 7], ["Venus", 11], ["Mercury", 19], ["Jupiter", 24], ["Saturn", 30]],
  [["Jupiter", 12], ["Venus", 17], ["Mercury", 21], ["Saturn", 26], ["Mars", 30]],
  [["Mercury", 7], ["Jupiter", 14], ["Venus", 22], ["Saturn", 26], ["Mars", 30]],
  [["Mercury", 7], ["Venus", 13], ["Jupiter", 20], ["Mars", 25], ["Saturn", 30]],
  [["Venus", 12], ["Jupiter", 16], ["Mercury", 19], ["Mars", 28], ["Saturn", 30]],
];
export const JOY: Record<P7, number> = { Mercury: 1, Moon: 3, Venus: 5, Mars: 6, Sun: 9, Jupiter: 11, Saturn: 12 };
/** Minor years of the sign's domicile lord, used by Zodiacal Releasing (Capricorn 27, Aquarius 30). */
export const ZR_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];

export const boundLord = (lon: number) => { const s = Math.floor(norm(lon) / 30), d = norm(lon) % 30; return BOUNDS[s].find(([, end]) => d < end)![0]; };

export type DignityTag = "domicile" | "exaltation" | "triplicity" | "bound" | "detriment" | "fall";
export function dignities(p: P7, lon: number, day: boolean): DignityTag[] {
  const s = Math.floor(norm(lon) / 30);
  const t: DignityTag[] = [];
  if (DOMICILE[s] === p) t.push("domicile");
  if (EXALT[p] === s) t.push("exaltation");
  const tr = TRIPLICITY[s % 4];
  if ((day ? tr[0] : tr[1]) === p || tr[2] === p) t.push("triplicity");
  if (boundLord(lon) === p) t.push("bound");
  if (DOMICILE[(s + 6) % 12] === p) t.push("detriment");
  if (EXALT[p] !== undefined && (EXALT[p]! + 6) % 12 === s) t.push("fall");
  return t;
}
export const dignityScore = (t: DignityTag[]) => t.reduce((a, x) => a + ({ domicile: 5, exaltation: 4, triplicity: 3, bound: 2, detriment: -5, fall: -4 }[x]), 0);

export interface Lot { id: string; name: [string, string]; lon: number; sign: number; house: number; lord: P7 }
export interface ZRPeriod { level: 1 | 2; sign: number; start: Date; end: Date; peak: 0 | 1 | 2; lb?: boolean }

/** Zodiacal Releasing level-1 periods from a lot sign, covering `years` of life, with level-2 subperiods. */
export function zodiacalReleasing(startSign: number, birth: Date, fortuneSign: number, years = 100) {
  const end = birth.getTime() + years * 365.25 * DAY_MS;
  const peakOf = (s: number): 0 | 1 | 2 => { const d = (s - fortuneSign + 12) % 12; return d === 9 ? 2 : d === 0 || d === 3 || d === 6 ? 1 : 0; };
  const l1: (ZRPeriod & { subs: ZRPeriod[] })[] = [];
  let t = birth.getTime();
  let s = startSign;
  while (t < end) {
    const len = ZR_YEARS[s] * 360 * DAY_MS;
    const subs: ZRPeriod[] = [];
    let u = t, ss = s, steps = 0, lb = false;
    while (u < t + len) {
      const l = Math.min(ZR_YEARS[ss] * 30 * DAY_MS, t + len - u);
      subs.push({ level: 2, sign: ss, start: new Date(u), end: new Date(u + l), peak: peakOf(ss), lb });
      lb = false;
      u += l;
      steps++;
      ss = (ss + 1) % 12;
      if (steps === 12) { ss = (s + 6) % 12; lb = true; } // loosing of the bond
    }
    l1.push({ level: 1, sign: s, start: new Date(t), end: new Date(t + len), peak: peakOf(s), subs });
    t += len;
    s = (s + 1) % 12;
  }
  return l1;
}

export function hellenisticChart(input: BirthInput) {
  const w = computeWestern(input);
  const asc = w.asc;
  const ascSign = Math.floor(asc / 30);
  const pos = Object.fromEntries(w.points.filter((p) => (SEVEN as string[]).includes(p.id)).map((p) => [p.id, p.lon])) as Record<P7, number>;
  const day = norm(pos.Sun - asc) > 180; // Sun above the horizon (in the upper hemisphere)
  const house = (lon: number) => ((Math.floor(norm(lon) / 30) - ascSign + 12) % 12) + 1;
  const planets = SEVEN.map((p) => {
    const lon = pos[p];
    const tags = dignities(p, lon, day);
    const inSect = p === "Sun" || p === "Jupiter" || p === "Saturn" ? day : p === "Moon" || p === "Venus" || p === "Mars" ? !day : (norm(pos.Mercury - pos.Sun) > 180) === day; // Mercury: morning star = day
    return { id: p, lon, sign: Math.floor(lon / 30), deg: lon % 30, house: house(lon), tags, score: dignityScore(tags), joy: JOY[p] === house(lon), inSect, retro: w.points.find((x) => x.id === p)!.retro, bound: boundLord(lon) };
  });
  const lot = (dayA: number, dayB: number) => norm(asc + (day ? dayA - dayB : dayB - dayA));
  const fortune = lot(pos.Moon, pos.Sun);
  const spirit = lot(pos.Sun, pos.Moon);
  const mk = (id: string, name: [string, string], lon: number): Lot => ({ id, name, lon, sign: Math.floor(lon / 30), house: house(lon), lord: DOMICILE[Math.floor(lon / 30)] });
  const lots: Lot[] = [
    mk("fortune", ["Fortune (Tychē) — body, wealth, circumstances", "භාග්‍යය (ටයිකේ) — ශරීරය, ධනය, තත්ත්වයන්"], fortune),
    mk("spirit", ["Spirit (Daimōn) — mind, career, chosen actions", "ආත්මය (ඩයිමෝන්) — මනස, වෘත්තිය, තෝරාගත් ක්‍රියා"], spirit),
    mk("eros", ["Eros — desire and love", "ඊරෝස් — ආශාව සහ ආදරය"], lot(pos.Venus, spirit)),
    mk("necessity", ["Necessity (Anankē) — constraints and struggles", "අවශ්‍යතාව (අනන්කේ) — සීමා සහ අරගල"], lot(fortune, pos.Mercury)),
    mk("courage", ["Courage (Tolma) — boldness and daring", "ධෛර්යය (ටොල්මා) — නිර්භීත බව"], lot(fortune, pos.Mars)),
    mk("victory", ["Victory (Nikē) — success and faith", "ජයග්‍රහණය (නිකේ) — සාර්ථකත්වය සහ ඇදහිල්ල"], lot(pos.Jupiter, spirit)),
    mk("nemesis", ["Nemesis — hidden enemies, endings", "නෙමිසිස් — සැඟවුණු සතුරන්, අවසාන"], lot(fortune, pos.Saturn)),
  ];
  const utc = w.utc;
  const zrSpirit = zodiacalReleasing(lots[1].sign, utc, lots[0].sign);
  const zrFortune = zodiacalReleasing(lots[0].sign, utc, lots[0].sign);
  const sectBenefic: P7 = day ? "Jupiter" : "Venus";
  const sectMalefic: P7 = day ? "Saturn" : "Mars"; // the milder malefic
  const contraryMalefic: P7 = day ? "Mars" : "Saturn"; // the more difficult one
  const sectLight: P7 = day ? "Sun" : "Moon";
  const tripLords = TRIPLICITY[Math.floor(pos[sectLight] / 30) % 4];
  const lifeTriplicity: P7[] = day ? [tripLords[0], tripLords[1], tripLords[2]] : [tripLords[1], tripLords[0], tripLords[2]];
  return { utc, asc, ascSign, mc: w.mc, day, planets, lots, zrSpirit, zrFortune, sectBenefic, sectMalefic, contraryMalefic, sectLight, lifeTriplicity, birthYear: Number(input.date.slice(0, 4)) };
}
export type HellenisticChart = ReturnType<typeof hellenisticChart>;

/** Annual profection for a completed age: sign, house and Lord of the Year. */
export function profection(c: HellenisticChart, age: number) {
  const sign = (c.ascSign + age) % 12;
  return { age, sign, house: (age % 12) + 1, lord: DOMICILE[sign] };
}

/** Level-1 and level-2 Zodiacal Releasing periods running at a date. */
export function zrAt(l1: ReturnType<typeof zodiacalReleasing>, d: Date) {
  const a = l1.find((p) => p.start <= d && p.end > d) ?? null;
  const b = a?.subs.find((p) => p.start <= d && p.end > d) ?? null;
  return { l1: a, l2: b };
}
