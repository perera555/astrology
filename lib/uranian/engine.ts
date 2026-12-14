// Uranian astrology (Hamburg School — Alfred Witte, Friedrich Sieggrün, Ludwig Rudolph, from 1920s):
// the 90° dial, midpoints, planetary pictures (A + B − C = D, shown as A/B = C), personal points
// (Aries Point, MC, Ascendant, Sun, Moon, Node) and solar-arc directions.
// The eight Trans-Neptunian Points are HYPOTHETICAL bodies; their positions come from Keplerian orbits using the
// Witte/Sieggrün elements (refined by J. Neely) published in the Swiss Ephemeris file seorbel.txt
// (epoch & equinox J1900), precessed to the equinox of date and made geocentric with astronomy-engine's Earth.
import * as Astronomy from "astronomy-engine";
import { computeWestern } from "../western/engine";
import type { BirthInput } from "../astro/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const JD_UNIX = 2440587.5;
const jd = (d: Date) => d.getTime() / 86400000 + JD_UNIX;

export type TNP = "Cupido" | "Hades" | "Zeus" | "Kronos" | "Apollon" | "Admetos" | "Vulkanus" | "Poseidon";
/** [mean anomaly at J1900, semi-axis AU, e, arg. perihelion, node, inclination] — seorbel.txt #1–#8. */
export const TNP_ELEMENTS: Record<TNP, [number, number, number, number, number, number]> = {
  Cupido: [163.7409, 40.99837, 0.0046, 171.4333, 129.8325, 1.0833],
  Hades: [27.6496, 50.66744, 0.00245, 148.1796, 161.3339, 1.05],
  Zeus: [165.1232, 59.21436, 0.0012, 299.044, 0, 0],
  Kronos: [169.0193, 64.8169, 0.00305, 208.8801, 0, 0],
  Apollon: [138.0533, 70.29949, 0, 0, 0, 0],
  Admetos: [351.335, 73.62765, 0, 0, 0, 0],
  Vulkanus: [55.8983, 77.25568, 0, 0, 0, 0],
  Poseidon: [165.5163, 83.66907, 0, 0, 0, 0],
};
export const TNPS = Object.keys(TNP_ELEMENTS) as TNP[];
const GAUSS_DEG = 0.9856076686; // k in degrees/day for a in AU

/** Geocentric tropical longitude of a Trans-Neptunian Point. */
export function tnpLongitude(body: TNP, date: Date) {
  const [M0, a, e, w, node, inc] = TNP_ELEMENTS[body];
  const d = jd(date) - 2415020.0; // days since J1900
  const M = rad(norm(M0 + (GAUSS_DEG / Math.pow(a, 1.5)) * d));
  let E = M;
  for (let k = 0; k < 10; k++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const v = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
  const r = a * (1 - e * Math.cos(E));
  const u = v + rad(w), O = rad(node), i = rad(inc);
  let x = r * (Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(i));
  let y = r * (Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(i));
  // precession in longitude from the J1900 equinox to the equinox of date (IAU 1976 general precession)
  const T = (jd(date) - 2451545.0) / 36525;
  const pA = (T: number) => 5028.796195 * T + 1.1054348 * T * T;
  const dl = rad((pA(T) - pA(-1)) / 3600);
  [x, y] = [x * Math.cos(dl) - y * Math.sin(dl), x * Math.sin(dl) + y * Math.cos(dl)];
  const earth = Astronomy.Ecliptic(Astronomy.HelioVector(Astronomy.Body.Earth, date)).vec;
  return norm(deg(Math.atan2(y - earth.y, x - earth.x)));
}

export interface Factor { id: string; lon: number; personal?: boolean }
export const dial90 = (lon: number) => ((lon % 90) + 90) % 90;
const d90 = (a: number, b: number) => { const x = Math.abs(dial90(a) - dial90(b)); return Math.min(x, 90 - x); };

export interface Picture { a: string; b: string; c: string; orb: number }
/** Planetary pictures A/B = C on the 90° dial (C conjunct, square or opposite the A/B midpoint). */
export function pictures(factors: Factor[], orb = 1): Picture[] {
  const out: Picture[] = [];
  for (let i = 0; i < factors.length; i++)
    for (let j = i + 1; j < factors.length; j++) {
      const mp = (factors[i].lon + factors[j].lon) / 2;
      for (const c of factors) {
        if (c === factors[i] || c === factors[j]) continue;
        const o = d90(mp, c.lon);
        if (o <= orb) out.push({ a: factors[i].id, b: factors[j].id, c: c.id, orb: o });
      }
    }
  return out.sort((x, y) => x.orb - y.orb);
}

export function uranianChart(input: BirthInput) {
  const w = computeWestern(input);
  const T = (jd(w.utc) - 2451545.0) / 36525;
  const meanNode = norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);
  const factors: Factor[] = [
    { id: "Aries Point", lon: 0, personal: true },
    { id: "MC", lon: w.mc, personal: true },
    { id: "Asc", lon: w.asc, personal: true },
    { id: "Node", lon: meanNode, personal: true },
    ...w.points.map((p) => ({ id: p.id as string, lon: p.lon, personal: p.id === "Sun" || p.id === "Moon" })),
    ...TNPS.map((t) => ({ id: t, lon: tnpLongitude(t, w.utc) })),
  ];
  const pics = pictures(factors, 1);
  const sunAt = (d: Date) => Astronomy.SunPosition(d).elon;
  const sun0 = sunAt(w.utc);
  /** Solar arc at an age in years: secondary-progressed Sun minus natal Sun (one day for a year). */
  const solarArc = (age: number) => norm(sunAt(new Date(w.utc.getTime() + age * 86400000)) - sun0);
  return { utc: w.utc, asc: w.asc, mc: w.mc, factors, pictures: pics, solarArc, birthYear: Number(input.date.slice(0, 4)), birthMs: w.utc.getTime() };
}
export type UranianChart = ReturnType<typeof uranianChart>;

export interface SAHit { directed: string; natal: string; orb: number }
/** Solar-arc directed factors contacting natal factors or midpoints on the 90° dial (orb 1°). */
export function solarArcHits(c: UranianChart, arc: number, orb = 1): SAHit[] {
  const hits: SAHit[] = [];
  for (const f of c.factors) {
    if (f.id === "Aries Point") continue;
    const dl = f.lon + arc;
    for (const n of c.factors) { const o = d90(dl, n.lon); if (o <= orb) hits.push({ directed: f.id, natal: n.id, orb: o }); }
    for (let i = 0; i < c.factors.length; i++)
      for (let j = i + 1; j < c.factors.length; j++) {
        if (!c.factors[i].personal && !c.factors[j].personal) continue; // only personal midpoints, as the Hamburg School stresses
        const o = d90(dl, (c.factors[i].lon + c.factors[j].lon) / 2);
        if (o <= orb / 2) hits.push({ directed: f.id, natal: `${c.factors[i].id}/${c.factors[j].id}`, orb: o });
      }
  }
  return hits.sort((a, b) => a.orb - b.orb);
}
