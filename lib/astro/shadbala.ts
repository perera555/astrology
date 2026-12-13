import * as Astronomy from "astronomy-engine";
import { FRIENDS, SIGNS, type PlanetId } from "./constants";
import type { Chart } from "./engine";
import { midheaven } from "./bhava";
import { vargaSign, type VargaId } from "./varga";

/**
 * Shadbala (six-fold strength) — Brihat Parashara Hora Shastra ch. 27. Values in virupas
 * (60 virupas = 1 rupa). Implemented components:
 *  Sthana: Uchcha, Saptavargaja (compound friendship), Ojayugma, Kendradi, Drekkana
 *  Dig, Kala: Natonnata, Paksha, Tribhaga, Vara, Hora, Ayana
 *  Chesta: Sun = Ayana, Moon = Paksha, others by the synodic (seeghra) angle
 *  Naisargika, Drik (sphuta drishti with special aspects)
 * Not included (documented): Abda and Masa bala (need a creation-epoch ahargana), Yuddha bala.
 * Mercury is treated as a benefic, the Moon as a benefic.
 */
export type SbPlanet = "Sun" | "Moon" | "Mars" | "Mercury" | "Jupiter" | "Venus" | "Saturn";
export const SB_PLANETS: SbPlanet[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
export const REQUIRED: Record<SbPlanet, number> = { Sun: 390, Moon: 360, Mars: 300, Mercury: 420, Jupiter: 390, Venus: 330, Saturn: 300 };
const NAISARGIKA: Record<SbPlanet, number> = { Sun: 60, Moon: 51.43, Venus: 42.86, Jupiter: 34.29, Mercury: 25.71, Mars: 17.14, Saturn: 8.57 };
const EXALT: Record<SbPlanet, number> = { Sun: 10, Moon: 33, Mars: 298, Mercury: 165, Jupiter: 95, Venus: 357, Saturn: 200 };
// Moolatrikona: [sign, fromDeg, toDeg]
const MOOLA: Record<SbPlanet, [number, number, number]> = { Sun: [4, 0, 20], Moon: [1, 3, 30], Mars: [0, 0, 12], Mercury: [5, 15, 20], Jupiter: [8, 0, 10], Venus: [6, 0, 15], Saturn: [10, 0, 20] };
const OWN: Record<SbPlanet, number[]> = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
const SAPTA_VARGAS: VargaId[] = ["D1", "D2", "D3", "D7", "D9", "D12", "D30"];
const BENEFIC = new Set<SbPlanet>(["Moon", "Mercury", "Jupiter", "Venus"]);
const CHALDEAN: SbPlanet[] = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"];
const DAY_LORD: SbPlanet[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

const norm = (x: number) => ((x % 360) + 360) % 360;
const dist = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180); // 0..180

export interface ShadbalaRow {
  id: SbPlanet;
  sthana: number; dig: number; kala: number; chesta: number; naisargika: number; drik: number;
  total: number; rupas: number; required: number; ratio: number;
  parts: Record<string, number>;
}

function naturalRel(a: SbPlanet, b: SbPlanet): 1 | 0 | -1 {
  const f = FRIENDS[a];
  return f.friends.includes(b) ? 1 : f.enemies.includes(b) ? -1 : 0;
}

/** Sphuta drishti (BPHS) of an aspecting planet at angle d = aspected − aspecting. */
export function drishti(planet: SbPlanet, d: number): number {
  d = norm(d);
  let v = 0;
  if (d >= 30 && d < 60) v = (d - 30) / 2;
  else if (d >= 60 && d < 90) v = d - 60 + 15;
  else if (d >= 90 && d < 120) v = (120 - d) / 2 + 30;
  else if (d >= 120 && d < 150) v = 150 - d;
  else if (d >= 150 && d < 180) v = (d - 150) * 2;
  else if (d >= 180 && d < 300) v = (300 - d) / 2;
  if (planet === "Mars" && ((d >= 90 && d < 120) || (d >= 210 && d < 240))) v += 15;
  if (planet === "Jupiter" && ((d >= 120 && d < 150) || (d >= 240 && d < 270))) v += 30;
  if (planet === "Saturn" && ((d >= 60 && d < 90) || (d >= 270 && d < 300))) v += 45;
  return v;
}

export function shadbala(chart: Chart): ShadbalaRow[] {
  const t = chart.utc;
  const obs = new Astronomy.Observer(chart.input.lat, chart.input.lon, 0);
  const lon = (p: SbPlanet) => chart.planets[p].longitude;
  const sunLon = lon("Sun"), moonLon = lon("Moon");

  // Sunrise / sunset around birth
  let rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, new Date(t.getTime() - 86400000), 1)?.date ?? t;
  if (rise.getTime() > t.getTime()) rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, new Date(t.getTime() - 2 * 86400000), 1)?.date ?? t;
  const set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, rise, 1)?.date ?? t;
  const isDay = t.getTime() < set.getTime();
  const nextRise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, set, 1)?.date ?? t;
  // Vedic weekday runs sunrise to sunrise: take the weekday of the last sunrise before birth.
  const wdName = new Intl.DateTimeFormat("en-US", { timeZone: chart.input.timezone, weekday: "short" }).format(rise);
  const vedicWeekday = Math.max(0, ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wdName));
  const varaLord = DAY_LORD[vedicWeekday];
  const horaIdx = Math.floor((t.getTime() - rise.getTime()) / 3600000);
  const horaLord = CHALDEAN[(CHALDEAN.indexOf(varaLord) + horaIdx) % 7];
  const part = isDay
    ? Math.min(2, Math.floor(((t.getTime() - rise.getTime()) / (set.getTime() - rise.getTime())) * 3))
    : Math.min(2, Math.floor(((t.getTime() - set.getTime()) / (nextRise.getTime() - set.getTime())) * 3));
  const tribhagaLord = isDay ? (["Mercury", "Sun", "Saturn"] as SbPlanet[])[part] : (["Moon", "Venus", "Mars"] as SbPlanet[])[part];

  const ha = Astronomy.HourAngle(Astronomy.Body.Sun, t, obs); // 0 = noon, 12 = midnight
  const fromMidnight = Math.abs(12 - ha); // 0 at midnight … 12 at noon
  const elong = dist(moonLon, sunLon);
  const asc = chart.lagna.longitude, mc = midheaven(chart);
  const DIG_POINT: Record<SbPlanet, number> = { Jupiter: asc, Mercury: asc, Sun: mc, Mars: mc, Saturn: norm(asc + 180), Moon: norm(mc + 180), Venus: norm(mc + 180) };
  const BODY: Record<SbPlanet, Astronomy.Body> = { Sun: Astronomy.Body.Sun, Moon: Astronomy.Body.Moon, Mars: Astronomy.Body.Mars, Mercury: Astronomy.Body.Mercury, Jupiter: Astronomy.Body.Jupiter, Venus: Astronomy.Body.Venus, Saturn: Astronomy.Body.Saturn };
  const decl = (p: SbPlanet) => Astronomy.Equator(BODY[p], t, obs, true, true).dec;
  const helio = (b: Astronomy.Body) => Astronomy.Ecliptic(Astronomy.HelioVector(b, t)).elon;
  const earthHelio = helio(Astronomy.Body.Earth);

  // temporal friendship from rasi positions
  const signOf = (p: SbPlanet) => chart.planets[p].sign;
  const compound = (a: SbPlanet, b: SbPlanet) => {
    const h = ((signOf(b) - signOf(a) + 12) % 12) + 1;
    const temporal = [2, 3, 4, 10, 11, 12].includes(h) ? 1 : -1;
    return naturalRel(a, b) + temporal; // 2 adhimitra, 1 mitra, 0 sama, -1 shatru, -2 adhishatru
  };
  const COMPOUND_V: Record<number, number> = { 2: 20, 1: 15, 0: 10, [-1]: 4, [-2]: 2 };

  const ayana = (p: SbPlanet) => {
    const d = decl(p);
    const v = p === "Moon" || p === "Saturn" ? ((24 - d) / 48) * 60 : p === "Mercury" ? ((24 + Math.abs(d)) / 48) * 60 : ((24 + d) / 48) * 60;
    return Math.max(0, Math.min(60, v)) * (p === "Sun" ? 2 : 1);
  };
  const paksha = (p: SbPlanet) => {
    const ben = elong / 3;
    const v = BENEFIC.has(p) ? ben : 60 - ben;
    return p === "Moon" ? v * 2 : v;
  };

  return SB_PLANETS.map((p) => {
    const L = lon(p);
    const sign = Math.floor(L / 30), deg = L - sign * 30;
    const parts: Record<string, number> = {};

    parts.uchcha = dist(L, norm(EXALT[p] + 180)) / 3;
    let sv = 0;
    for (const v of SAPTA_VARGAS) {
      const s = vargaSign(L, v);
      const [ms, a, b] = MOOLA[p];
      if (v === "D1" && s === ms && deg >= a && deg < b) sv += 45;
      else if (OWN[p].includes(s)) sv += 30;
      else {
        const lord = SIGNS[s].lord as SbPlanet;
        sv += COMPOUND_V[compound(p, lord)] ?? 10;
      }
    }
    parts.saptavargaja = sv;
    const femaleLike = p === "Moon" || p === "Venus";
    const navSign = vargaSign(L, "D9");
    parts.ojayugma = ((sign % 2 === 1) === femaleLike ? 15 : 0) + ((navSign % 2 === 1) === femaleLike ? 15 : 0);
    const house = chart.planets[p].house;
    parts.kendradi = [1, 4, 7, 10].includes(house) ? 60 : [2, 5, 8, 11].includes(house) ? 30 : 15;
    const dk = Math.floor(deg / 10);
    const drekkanaWant = ["Sun", "Mars", "Jupiter"].includes(p) ? 0 : ["Mercury", "Saturn"].includes(p) ? 1 : 2;
    parts.drekkana = dk === drekkanaWant ? 15 : 0;
    const sthana = parts.uchcha + parts.saptavargaja + parts.ojayugma + parts.kendradi + parts.drekkana;

    const dig = dist(L, norm(DIG_POINT[p] + 180)) / 3;
    parts.dig = dig;

    parts.natonnata = p === "Mercury" ? 60 : ["Moon", "Mars", "Saturn"].includes(p) ? (60 * (12 - fromMidnight)) / 12 : (60 * fromMidnight) / 12;
    parts.paksha = paksha(p);
    parts.tribhaga = p === "Jupiter" || p === tribhagaLord ? 60 : 0;
    parts.vara = p === varaLord ? 45 : 0;
    parts.hora = p === horaLord ? 60 : 0;
    parts.ayana = ayana(p);
    const kala = parts.natonnata + parts.paksha + parts.tribhaga + parts.vara + parts.hora + parts.ayana;

    let chesta: number;
    if (p === "Sun") chesta = parts.ayana;
    else if (p === "Moon") chesta = parts.paksha;
    else if (p === "Mercury" || p === "Venus") chesta = (180 - dist(helio(BODY[p]), earthHelio)) / 3;
    else chesta = dist(L, sunLon) / 3;
    parts.chesta = chesta;

    let drikSum = 0;
    for (const q of SB_PLANETS) {
      if (q === p) continue;
      const v = drishti(q, L - lon(q));
      drikSum += BENEFIC.has(q) ? v : -v;
    }
    const drik = drikSum / 4;
    parts.drik = drik;

    const naisargika = NAISARGIKA[p];
    const total = sthana + dig + kala + chesta + naisargika + drik;
    return {
      id: p, sthana, dig, kala, chesta, naisargika, drik, total,
      rupas: total / 60, required: REQUIRED[p], ratio: total / REQUIRED[p], parts,
    };
  });
}
