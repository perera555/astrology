import * as Astronomy from "astronomy-engine";
import { DASHA_ORDER, DASHA_YEARS, NAKSHATRAS, PLANET_IDS, SIGNS, type PlanetId } from "../astro/constants";
import { buildDashas, lahiriAyanamsa, localToUtc, siderealLongitude, type BirthInput, type DashaPeriod } from "../astro/engine";

/**
 * Krishnamurti Paddhati (KP) — Prof. K. S. Krishnamurti's stellar system.
 * - KP ayanamsa: Lahiri shifted so that it equals 22°21′50″ (22.363889°) at 1900 Jan 0.5
 *   (the Krishnamurti epoch value used by Swiss Ephemeris SE_SIDM_KRISHNAMURTI). Pending Swiss Ephemeris cross-check.
 * - Placidus house cusps (time-trisection of semi-arcs).
 * - Sign lord / star lord / sub lord / sub-sub lord: each nakshatra divided in Vimshottari proportions.
 * - Four-level significators and cuspal sub lords; ruling planets.
 */
const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const NAK = 360 / 27;

const KP_EPOCH = new Date(Date.UTC(1899, 11, 31, 12)); // JD 2415020.0
const KP_OFFSET = lahiriAyanamsa(KP_EPOCH) - 22.363889;
export const kpAyanamsa = (d: Date) => lahiriAyanamsa(d) - KP_OFFSET;

/** Sign, star and sub lords of a sidereal longitude (recursive Vimshottari division). */
export function kpLords(lon: number) {
  lon = norm(lon);
  const nk = Math.floor(lon / NAK);
  const star = NAKSHATRAS[nk].lord as PlanetId;
  const divide = (from: number, span: number, startLord: PlanetId, x: number) => {
    let i = DASHA_ORDER.indexOf(startLord);
    let s = from;
    for (let k = 0; k < 9; k++) {
      const lord = DASHA_ORDER[(i + k) % 9] as PlanetId;
      const len = (span * DASHA_YEARS[lord]) / 120;
      if (x < s + len || k === 8) return { lord, from: s, span: len };
      s += len;
    }
    return { lord: startLord, from, span };
  };
  const sub = divide(nk * NAK, NAK, star, lon);
  const subsub = divide(sub.from, sub.span, sub.lord, lon);
  return { sign: SIGNS[Math.floor(lon / 30)].lord as PlanetId, star, sub: sub.lord, subsub: subsub.lord, nakshatra: nk };
}

/** All KP sub boundaries (for validation): 243 nakshatra subs, split at sign edges → 249. */
export function subTable() {
  const out: { from: number; to: number; star: PlanetId; sub: PlanetId }[] = [];
  for (let nk = 0; nk < 27; nk++) {
    const star = NAKSHATRAS[nk].lord as PlanetId;
    let s = nk * NAK;
    const i = DASHA_ORDER.indexOf(star);
    for (let k = 0; k < 9; k++) {
      const lord = DASHA_ORDER[(i + k) % 9] as PlanetId;
      const e = s + (NAK * DASHA_YEARS[lord]) / 120;
      const edge = Math.ceil(s / 30 + 1e-9) * 30;
      if (edge < e - 1e-9 && edge > s + 1e-9) { out.push({ from: s, to: edge, star, sub: lord }); out.push({ from: edge, to: e, star, sub: lord }); }
      else out.push({ from: s, to: e, star, sub: lord });
      s = e;
    }
  }
  return out;
}

/** Placidus cusps (tropical), index 0 = 1st house. */
export function placidus(utc: Date, lat: number, lon: number): number[] {
  const ramc = norm(Astronomy.SiderealTime(utc) * 15 + lon);
  const eps = rad(Astronomy.e_tilt(Astronomy.MakeTime(utc)).tobl);
  const phi = rad(lat);
  const lonFromRA = (ra: number) => norm(deg(Math.atan2(Math.sin(rad(ra)), Math.cos(rad(ra)) * Math.cos(eps))));
  const dsa = (lam: number) => {
    const dec = Math.asin(Math.sin(eps) * Math.sin(rad(lam)));
    const x = -Math.tan(phi) * Math.tan(dec);
    return deg(Math.acos(Math.max(-1, Math.min(1, x))));
  };
  const mc = lonFromRA(ramc);
  const asc = norm(deg(Math.atan2(Math.cos(rad(ramc)), -(Math.sin(rad(ramc)) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)))));
  const solve = (f: number, above: boolean) => {
    let ra = norm(ramc + (above ? f * 90 : 180 - f * 90));
    for (let i = 0; i < 30; i++) {
      const lam = lonFromRA(ra);
      const d = dsa(lam);
      ra = above ? norm(ramc + f * d) : norm(ramc + 180 - f * (180 - d));
    }
    return lonFromRA(ra);
  };
  const c11 = solve(1 / 3, true), c12 = solve(2 / 3, true);
  const c2 = solve(2 / 3, false), c3 = solve(1 / 3, false);
  const cusps = [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
  return cusps;
}

export interface KpChart {
  ayanamsa: number;
  cusps: number[]; // sidereal (KP)
  planets: Record<PlanetId, { lon: number; house: number; lords: ReturnType<typeof kpLords> }>;
  cuspLords: ReturnType<typeof kpLords>[];
  significators: { house: number; levels: [PlanetId[], PlanetId[], PlanetId[], PlanetId[]] }[];
  planetHouses: Record<PlanetId, number[]>;
  /** Vimshottari dasha from the Moon's KP longitude. */
  dashas: DashaPeriod[];
  utc: Date;
}

const houseOf = (cusps: number[], lon: number) => {
  for (let i = 0; i < 12; i++) {
    const a = cusps[i], b = cusps[(i + 1) % 12];
    if (norm(lon - a) < norm(b - a)) return i + 1;
  }
  return 12;
};

export function kpChart(input: BirthInput): KpChart {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const ay = kpAyanamsa(utc);
  const lah = lahiriAyanamsa(utc);
  const cusps = placidus(utc, input.lat, input.lon).map((c) => norm(c - ay));
  const planets = {} as KpChart["planets"];
  for (const id of PLANET_IDS) {
    const lon = norm(siderealLongitude(id, utc) + lah - ay); // tropical − KP ayanamsa
    planets[id] = { lon, house: houseOf(cusps, lon), lords: kpLords(lon) };
  }
  const cuspLords = cusps.map((c) => kpLords(c));
  const owners = (p: PlanetId) => cusps.map((c, i) => (SIGNS[Math.floor(c / 30)].lord === p ? i + 1 : 0)).filter(Boolean);
  // Houses signified by a planet: its occupation + ownership, and those of its star lord.
  const planetHouses = {} as Record<PlanetId, number[]>;
  for (const id of PLANET_IDS) {
    const sl = planets[id].lords.star;
    const set = new Set<number>([planets[sl].house, ...owners(sl), planets[id].house, ...owners(id)]);
    planetHouses[id] = [...set].sort((a, b) => a - b);
  }
  const significators = Array.from({ length: 12 }, (_, i) => {
    const h = i + 1;
    const occ = PLANET_IDS.filter((p) => planets[p].house === h);
    const lord = SIGNS[Math.floor(cusps[i] / 30)].lord as PlanetId;
    const inStar = (set: PlanetId[]) => PLANET_IDS.filter((p) => set.includes(planets[p].lords.star));
    return { house: h, levels: [inStar(occ), occ, inStar([lord]), [lord]] as [PlanetId[], PlanetId[], PlanetId[], PlanetId[]] };
  });
  return { ayanamsa: ay, cusps, planets, cuspLords, significators, planetHouses, dashas: buildDashas(planets.Moon.lon, utc), utc };
}

/** Ruling planets at a moment and place (used to confirm timing in KP). */
export function rulingPlanets(now: Date, lat: number, lon: number, timezone: string) {
  const ay = kpAyanamsa(now);
  const asc = norm(placidus(now, lat, lon)[0] - ay);
  const moon = norm(siderealLongitude("Moon", now) + lahiriAyanamsa(now) - ay);
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short" }).format(now));
  const DAY: PlanetId[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const a = kpLords(asc), m = kpLords(moon);
  return { lagnaSign: a.sign, lagnaStar: a.star, lagnaSub: a.sub, moonSign: m.sign, moonStar: m.star, day: DAY[Math.max(0, wd)] };
}

/** KP promise check: cuspal sub lord signifying the required houses. */
export const KP_EVENTS: { id: string; name: [string, string]; cusp: number; good: number[]; bad: number[] }[] = [
  { id: "marriage", name: ["Marriage", "විවාහය"], cusp: 7, good: [2, 7, 11], bad: [1, 6, 10] },
  { id: "career", name: ["Job / career", "රැකියාව"], cusp: 10, good: [2, 6, 10, 11], bad: [5, 8, 12] },
  { id: "children", name: ["Children", "දරුවන්"], cusp: 5, good: [2, 5, 11], bad: [1, 4, 10] },
  { id: "foreign", name: ["Foreign travel / settlement", "විදේශ ගමන් / පදිංචිය"], cusp: 12, good: [3, 9, 12], bad: [2, 4, 11] },
  { id: "property", name: ["House / property", "නිවස / දේපළ"], cusp: 4, good: [4, 11, 12], bad: [3, 5, 10] },
  { id: "education", name: ["Higher education", "උසස් අධ්‍යාපනය"], cusp: 9, good: [4, 9, 11], bad: [3, 8, 12] },
];

export function kpPromise(k: KpChart) {
  return KP_EVENTS.map((e) => {
    const sub = k.cuspLords[e.cusp - 1].sub;
    const sig = k.planetHouses[sub];
    const good = e.good.filter((h) => sig.includes(h));
    const bad = e.bad.filter((h) => sig.includes(h));
    return { ...e, sub, sig, good, badHits: bad, promised: good.length >= 2 && good.length > bad.length };
  });
}
