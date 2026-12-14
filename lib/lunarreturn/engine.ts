// Lunar Return: the chart for the moment the transiting Moon comes back to its exact natal (tropical) longitude —
// about every 27.3 days. Cast for the place where the person is at that moment; whole-sign houses from the
// return Ascendant (as on the Western page). The Moon's longitude is from astronomy-engine (true equinox of date).
import * as Astronomy from "astronomy-engine";
import type { BirthInput } from "../astro/engine";
import { computeWestern, tropical, W_BODIES, type WBody } from "../western/engine";
import { ascAt } from "../renaissance/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const DAY = 86400000;
const MEAN_SPEED = 13.176; // °/day, only a starting step — the search converges on the true position
const moonLon = (d: Date) => Astronomy.EclipticGeoMoon(d).lon;

export interface LRPlace { place: string; lat: number; lon: number; timezone: string }

/** First instant at or after `from` when the Moon's tropical longitude equals `target`. */
export function moonReturnAfter(target: number, from: Date): Date {
  let t = from.getTime() + (norm(target - moonLon(from)) / MEAN_SPEED) * DAY;
  for (let i = 0; i < 12; i++) {
    const d = ((target - moonLon(new Date(t)) + 540) % 360) - 180;
    t += (d / MEAN_SPEED) * DAY;
    if (Math.abs(d) < 1e-7) break;
  }
  return new Date(t);
}

export interface LRPoint { id: WBody; lon: number; sign: number; house: number }
export interface LunarReturn {
  t: Date; asc: number; ascSign: number; mc: number; points: LRPoint[];
  moonHouse: number; angular: WBody[]; ascInNatalHouse: number;
}

export function returnChart(t: Date, at: LRPlace, natalAscSign: number): LunarReturn {
  const { asc, ramcDeg, epsDeg } = ascAt(t, at.lat, at.lon);
  const r = (ramcDeg * Math.PI) / 180, e = (epsDeg * Math.PI) / 180;
  const mc = norm((Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) * 180) / Math.PI);
  const ascSign = Math.floor(asc / 30);
  const points = W_BODIES.map((id) => { const lon = tropical(id, t), sign = Math.floor(lon / 30); return { id, lon, sign, house: ((sign - ascSign + 12) % 12) + 1 }; });
  return {
    t, asc, ascSign, mc, points,
    moonHouse: points.find((p) => p.id === "Moon")!.house,
    angular: points.filter((p) => [1, 4, 7, 10].includes(p.house)).map((p) => p.id),
    ascInNatalHouse: ((ascSign - natalAscSign + 12) % 12) + 1,
  };
}

/** Natal chart plus the lunar returns from `back` before to `fwd` after `now`; `current` = the one in force now. */
export function lunarReturnChart(input: BirthInput, at: LRPlace, now: Date, back = 6, fwd = 12) {
  const natal = computeWestern(input);
  const target = natal.points.find((p) => p.id === "Moon")!.lon;
  let t = moonReturnAfter(target, new Date(now.getTime() - (back + 1) * 27.4 * DAY));
  const all: LunarReturn[] = [];
  while (all.length < back + fwd + 2) { all.push(returnChart(t, at, natal.ascSign)); t = moonReturnAfter(target, new Date(t.getTime() + 20 * DAY)); }
  const cur = all.findLastIndex((r) => r.t.getTime() <= now.getTime());
  const returns = all.slice(Math.max(0, cur - back), cur + fwd + 1);
  return { natal, natalMoon: target, at, returns, current: returns.findIndex((r) => r === all[cur]) };
}
export type LunarReturnChart = ReturnType<typeof lunarReturnChart>;
