// Medieval astrology (Perso-Arabic & Latin, c. 750–1500: Māshā'allāh, Abū Ma'shar, al-Qabīṣī, Bonatti):
// Alcabitius (semi-arc) houses, five essential dignities with the medieval point values
// (domicile 5, exaltation 4, triplicity 3, term 2, face 1; detriment −5, fall −4, peregrine −5),
// accidental dignities, the prenatal syzygy, the Almuten Figuris and the Firdaria time-lords
// (Abū Ma'shar's order — the nodes come last in both day and night charts).
// The dignity tables are classical; the almuten uses only the essential-dignity sum over the five
// hylegical places (Sun, Moon, Ascendant, Lot of Fortune, prenatal syzygy).
import * as Astronomy from "astronomy-engine";
import { computeWestern } from "../western/engine";
import type { BirthInput } from "../astro/engine";
import { DOMICILE, SEVEN, TRIPLICITY, boundLord, type P7 } from "../hellenistic/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const YEAR_MS = 365.25 * 86400000;

const EXALT: Partial<Record<P7, number>> = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 };
/** Chaldean order (descending speed) — faces and Firdaria sub-periods follow it. */
export const CHALDEAN: P7[] = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"];
const FACE_START = 2; // Aries 0–10° = Mars
export const faceLord = (lon: number): P7 => CHALDEAN[(FACE_START + Math.floor(norm(lon) / 10)) % 7];

export type EssTag = "domicile" | "exaltation" | "triplicity" | "term" | "face" | "detriment" | "fall" | "peregrine";
export const ESS_POINTS: Record<EssTag, number> = { domicile: 5, exaltation: 4, triplicity: 3, term: 2, face: 1, detriment: -5, fall: -4, peregrine: -5 };

/** Which planets hold which dignity at a degree (used for almuten). */
export function dignitiesAt(lon: number, day: boolean): Record<P7, number> {
  const s = Math.floor(norm(lon) / 30);
  const r = Object.fromEntries(SEVEN.map((p) => [p, 0])) as Record<P7, number>;
  r[DOMICILE[s]] += 5;
  for (const p of SEVEN) if (EXALT[p] === s) r[p] += 4;
  r[TRIPLICITY[s % 4][day ? 0 : 1]] += 3;
  r[boundLord(lon)] += 2;
  r[faceLord(lon)] += 1;
  return r;
}

export function essential(p: P7, lon: number, day: boolean): EssTag[] {
  const s = Math.floor(norm(lon) / 30);
  const t: EssTag[] = [];
  if (DOMICILE[s] === p) t.push("domicile");
  if (EXALT[p] === s) t.push("exaltation");
  const tr = TRIPLICITY[s % 4];
  if ((day ? tr[0] : tr[1]) === p || tr[2] === p) t.push("triplicity");
  if (boundLord(lon) === p) t.push("term");
  if (faceLord(lon) === p) t.push("face");
  if (DOMICILE[(s + 6) % 12] === p) t.push("detriment");
  if (EXALT[p] !== undefined && (EXALT[p]! + 6) % 12 === s) t.push("fall");
  if (!t.some((x) => x !== "detriment" && x !== "fall")) t.push("peregrine");
  return t;
}

/** Alcabitius houses: trisect the diurnal / nocturnal semi-arc of the Ascendant degree in right ascension. */
export function alcabitius(asc: number, ramcDeg: number, epsDeg: number): number[] {
  const e = rad(epsDeg);
  const raOf = (lon: number) => norm(deg(Math.atan2(Math.sin(rad(lon)) * Math.cos(e), Math.cos(rad(lon)))));
  const lonOf = (ra: number) => norm(deg(Math.atan2(Math.sin(rad(ra)), Math.cos(rad(ra)) * Math.cos(e))));
  const raAsc = raOf(asc);
  const dsa = norm(raAsc - ramcDeg);
  const nsa = 180 - dsa;
  const c = new Array<number>(12);
  c[0] = asc;
  c[9] = lonOf(ramcDeg);
  c[10] = lonOf(ramcDeg + dsa / 3);
  c[11] = lonOf(ramcDeg + (2 * dsa) / 3);
  c[1] = lonOf(raAsc + nsa / 3);
  c[2] = lonOf(raAsc + (2 * nsa) / 3);
  for (const i of [0, 1, 2, 9, 10, 11]) c[(i + 6) % 12] = norm(c[i] + 180);
  c[3] = norm(c[9] + 180);
  return c;
}
export const houseOf = (lon: number, cusps: number[]) => {
  for (let i = 0; i < 12; i++) {
    const a = cusps[i], b = cusps[(i + 1) % 12];
    if (norm(lon - a) < norm(b - a)) return i + 1;
  }
  return 1;
};

/** Lilly-style accidental dignity by house (medieval sources rank angles > succedents > cadents similarly). */
const HOUSE_ACC = [5, 3, 1, 4, 3, -2, 4, -2, 2, 5, 4, -5];

export interface FirdarPeriod { lord: P7 | "North Node" | "South Node"; start: Date; end: Date; subs: { lord: P7; start: Date; end: Date }[] }
const FIRDAR_YEARS: Record<string, number> = { Sun: 10, Venus: 8, Mercury: 13, Moon: 9, Saturn: 11, Jupiter: 12, Mars: 7, "North Node": 3, "South Node": 2 };
const DAY_ORDER = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars", "North Node", "South Node"] as const;
const NIGHT_ORDER = ["Moon", "Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "North Node", "South Node"] as const;

/** Firdaria for `cycles` × 75 years (Abū Ma'shar): each planetary firdar split into 7 equal parts in Chaldean order from its lord. */
export function firdaria(birth: Date, day: boolean, cycles = 2): FirdarPeriod[] {
  const out: FirdarPeriod[] = [];
  let t = birth.getTime();
  for (let c = 0; c < cycles; c++)
    for (const lord of day ? DAY_ORDER : NIGHT_ORDER) {
      const len = FIRDAR_YEARS[lord] * YEAR_MS;
      const subs: FirdarPeriod["subs"] = [];
      if (lord !== "North Node" && lord !== "South Node") {
        const i0 = CHALDEAN.indexOf(lord as P7);
        for (let k = 0; k < 7; k++) subs.push({ lord: CHALDEAN[(i0 + k) % 7], start: new Date(t + (k * len) / 7), end: new Date(t + ((k + 1) * len) / 7) });
      }
      out.push({ lord, start: new Date(t), end: new Date(t + len), subs });
      t += len;
    }
  return out;
}
export function firdarAt(f: FirdarPeriod[], d: Date) {
  const major = f.find((p) => p.start <= d && p.end > d) ?? null;
  return { major, sub: major?.subs.find((s) => s.start <= d && s.end > d) ?? null };
}

/** The last new or full moon before birth and its degree (Moon's degree at a full moon). */
export function prenatalSyzygy(utc: Date) {
  const from = new Date(utc.getTime() - 31 * 86400000);
  const cands: { kind: "new" | "full"; date: Date }[] = [];
  for (const [kind, ph] of [["new", 0], ["full", 180]] as const) {
    let t = from;
    for (let k = 0; k < 3; k++) {
      const r = Astronomy.SearchMoonPhase(ph, t, 40);
      if (!r || r.date >= utc) break;
      cands.push({ kind, date: r.date });
      t = new Date(r.date.getTime() + 86400000);
    }
  }
  const last = cands.sort((a, b) => +b.date - +a.date)[0];
  const lon = last.kind === "new" ? Astronomy.SunPosition(last.date).elon : Astronomy.EclipticGeoMoon(last.date).lon;
  return { ...last, lon };
}

export function medievalChart(input: BirthInput) {
  const w = computeWestern(input);
  const pos = Object.fromEntries(w.points.filter((p) => (SEVEN as string[]).includes(p.id)).map((p) => [p.id, p])) as Record<P7, (typeof w.points)[number]>;
  const day = norm(pos.Sun.lon - w.asc) > 180;
  const cusps = alcabitius(w.asc, w.ramcDeg, w.epsDeg);
  const fortune = norm(w.asc + (day ? pos.Moon.lon - pos.Sun.lon : pos.Sun.lon - pos.Moon.lon));
  const syzygy = prenatalSyzygy(w.utc);

  const planets = SEVEN.map((id) => {
    const p = pos[id];
    const tags = essential(id, p.lon, day);
    const ess = tags.reduce((a, t) => a + ESS_POINTS[t], 0);
    const house = houseOf(p.lon, cusps);
    const acc: [string, string, number][] = [[`house ${house}`, `${house} භාවය`, HOUSE_ACC[house - 1]]];
    if (id !== "Sun" && id !== "Moon") acc.push(p.retro ? ["retrograde", "වක්‍ර", -5] : ["direct", "ඍජු", 4]);
    if (id !== "Sun") {
      const d = Math.abs(((p.lon - pos.Sun.lon + 540) % 360) - 180);
      if (d <= 17 / 60) acc.push(["cazimi (heart of the Sun)", "කසිමි (ඉරුගේ හදවතේ)", 5]);
      else if (d <= 8.5) acc.push(["combust", "අස්තංගත", -5]);
      else if (d <= 17) acc.push(["under the Sun's beams", "ඉරු කිරණ යට", -4]);
    }
    const accScore = acc.reduce((a, x) => a + x[2], 0);
    return { id, lon: p.lon, sign: p.sign, deg: p.deg, retro: p.retro, house, tags, ess, acc, accScore, total: ess + accScore, face: faceLord(p.lon), term: boundLord(p.lon) };
  });

  const places: { id: string; name: [string, string]; lon: number }[] = [
    { id: "sun", name: ["Sun", "ඉරු"], lon: pos.Sun.lon },
    { id: "moon", name: ["Moon", "සඳු"], lon: pos.Moon.lon },
    { id: "asc", name: ["Ascendant", "ලග්නය"], lon: w.asc },
    { id: "fortune", name: ["Lot of Fortune", "භාග්‍ය ලක්ෂ්‍යය"], lon: fortune },
    { id: "syzygy", name: [`Prenatal ${syzygy.kind} moon`, syzygy.kind === "new" ? "පූර්ව-උපත් අමාවක" : "පූර්ව-උපත් පසළොස්වක"], lon: syzygy.lon },
  ];
  const almutenTable = places.map((pl) => ({ ...pl, scores: dignitiesAt(pl.lon, day) }));
  const totals = Object.fromEntries(SEVEN.map((p) => [p, almutenTable.reduce((a, r) => a + r.scores[p], 0)])) as Record<P7, number>;
  const almuten = [...SEVEN].sort((a, b) => totals[b] - totals[a] || planets.find((x) => x.id === b)!.total - planets.find((x) => x.id === a)!.total)[0];
  const fird = firdaria(w.utc, day);

  return { utc: w.utc, asc: w.asc, ascSign: w.ascSign, mc: w.mc, day, cusps, planets, fortune, syzygy, almutenTable, almutenTotals: totals, almuten, firdaria: fird, birthYear: Number(input.date.slice(0, 4)) };
}
export type MedievalChart = ReturnType<typeof medievalChart>;
