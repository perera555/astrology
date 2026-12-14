// Evolutionary astrology (Jeffrey Wolf Green, 1985 "Pluto: The Evolutionary Journey of the Soul"; Steven Forrest):
// Pluto (soul's core desire), the Pluto Polarity Point (opposite sign & house), the lunar nodes (South = past,
// North = growth), the planetary rulers of the nodes, Pluto aspecting the nodes ("skipped steps"), and
// outer-planet transits to these points. Houses: Porphyry (quadrants trisected), a modern-era quadrant system.
// This is a 20th-century psychological/spiritual school, not an ancient tradition.
import * as Astronomy from "astronomy-engine";
import { computeWestern, type WBody } from "../western/engine";
import type { BirthInput } from "../astro/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
/** Modern rulers (Scorpio = Pluto, Aquarius = Uranus, Pisces = Neptune), as used by J. W. Green. */
export const MODERN_RULER: WBody[] = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Pluto", "Jupiter", "Saturn", "Uranus", "Neptune"];

export function porphyry(asc: number, mc: number): number[] {
  const c = new Array<number>(12);
  const q1 = norm(asc - mc); // MC → Asc (houses 10, 11, 12)
  const q2 = 180 - q1; // Asc → IC (houses 1, 2, 3)
  c[9] = mc; c[10] = norm(mc + q1 / 3); c[11] = norm(mc + (2 * q1) / 3);
  c[0] = asc; c[1] = norm(asc + q2 / 3); c[2] = norm(asc + (2 * q2) / 3);
  for (const i of [9, 10, 11, 0, 1, 2]) c[(i + 6) % 12] = norm(c[i] + 180);
  return c;
}
export const houseIn = (lon: number, cusps: number[]) => {
  for (let i = 0; i < 12; i++) if (norm(lon - cusps[i]) < norm(cusps[(i + 1) % 12] - cusps[i])) return i + 1;
  return 1;
};
export const meanNode = (d: Date) => { const T = (d.getTime() / 86400000 + 2440587.5 - 2451545) / 36525; return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T); };

const ASPECTS: [string, number, number][] = [["conjunction", 0, 8], ["opposition", 180, 8], ["square", 90, 7], ["trine", 120, 6], ["sextile", 60, 4]];
export const aspectOf = (a: number, b: number) => { const s = sep(a, b); for (const [n, ang, orb] of ASPECTS) if (Math.abs(s - ang) <= orb) return { name: n, orb: Math.abs(s - ang) }; return null; };

function tropical(body: WBody, date: Date) {
  if (body === "Sun") return Astronomy.SunPosition(date).elon;
  if (body === "Moon") return Astronomy.EclipticGeoMoon(date).lon;
  return Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], date, true)).elon;
}

export function evolutionaryChart(input: BirthInput) {
  const w = computeWestern(input);
  const cusps = porphyry(w.asc, w.mc);
  const pos = Object.fromEntries(w.points.map((p) => [p.id, p.lon])) as Record<WBody, number>;
  const nn = meanNode(w.utc), sn = norm(nn + 180);
  const mk = (lon: number) => ({ lon, sign: Math.floor(lon / 30), house: houseIn(lon, cusps) });
  const pluto = mk(pos.Pluto);
  const ppp = { sign: (pluto.sign + 6) % 12, house: ((pluto.house + 5) % 12) + 1 };
  const south = mk(sn), north = mk(nn);
  const snRuler = MODERN_RULER[south.sign], nnRuler = MODERN_RULER[north.sign];
  const plutoToNodes = aspectOf(pos.Pluto, nn);
  /** Skipped steps (Green): Pluto square the nodal axis. */
  const skipped = plutoToNodes?.name === "square";
  const plutoAspects = w.points.filter((p) => p.id !== "Pluto").map((p) => ({ id: p.id, asp: aspectOf(pos.Pluto, p.lon) })).filter((x) => x.asp) as { id: WBody; asp: { name: string; orb: number } }[];
  return {
    utc: w.utc, asc: w.asc, mc: w.mc, cusps, points: w.points.map((p) => ({ ...p, house: houseIn(p.lon, cusps) })),
    pluto, ppp, south, north, snRuler, nnRuler, snRulerAt: mk(pos[snRuler]), nnRulerAt: mk(pos[nnRuler]),
    plutoToNodes, skipped, plutoAspects, birthYear: Number(input.date.slice(0, 4)),
  };
}
export type EvolutionaryChart = ReturnType<typeof evolutionaryChart>;

export interface TransitHit { planet: WBody | "Node"; target: string; aspect: string; orb: number }
/** Saturn, Uranus, Neptune and Pluto transits (orb 2°) to natal Pluto, the nodes, Sun, Moon, Asc and MC at a date. */
export function transitsAt(c: EvolutionaryChart, d: Date): TransitHit[] {
  const targets: [string, number][] = [["Pluto", c.pluto.lon], ["North Node", c.north.lon], ["South Node", c.south.lon], ["Sun", c.points.find((p) => p.id === "Sun")!.lon], ["Moon", c.points.find((p) => p.id === "Moon")!.lon], ["Asc", c.asc], ["MC", c.mc]];
  const hits: TransitHit[] = [];
  for (const planet of ["Saturn", "Uranus", "Neptune", "Pluto"] as WBody[]) {
    const lon = tropical(planet, d);
    for (const [t, tl] of targets) {
      if (planet === "Pluto" && t === "Pluto") continue;
      const s = sep(lon, tl);
      for (const [name, ang] of [["conjunction", 0], ["opposition", 180], ["square", 90]] as [string, number][])
        if (Math.abs(s - ang) <= 2) hits.push({ planet, target: t, aspect: name, orb: Math.abs(s - ang) });
    }
  }
  // nodal return / reversal of the transiting mean node
  const tn = meanNode(d);
  if (sep(tn, c.north.lon) <= 3) hits.push({ planet: "Node", target: "North Node", aspect: "nodal return", orb: sep(tn, c.north.lon) });
  if (sep(tn, c.south.lon) <= 3) hits.push({ planet: "Node", target: "South Node", aspect: "nodal reversal", orb: sep(tn, c.south.lon) });
  return hits.sort((a, b) => a.orb - b.orb);
}
