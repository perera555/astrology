import * as Astronomy from "astronomy-engine";
import { PLANET_IDS, type PlanetId } from "./constants";
import type { Chart } from "./engine";

/**
 * Sripati bhava (house) system: Lagna = 1st bhava madhya, MC = 10th; each quadrant is trisected.
 * Bhava sandhi (boundary) = midpoint between consecutive madhyas. All values sidereal (Lahiri).
 */
const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function midheaven(chart: Chart): number {
  const gast = Astronomy.SiderealTime(chart.utc);
  const ramc = rad(norm(gast * 15 + chart.input.lon));
  const eps = rad(Astronomy.e_tilt(Astronomy.MakeTime(chart.utc)).tobl);
  const mcTropical = norm(deg(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps))));
  return norm(mcTropical - chart.ayanamsa);
}

export interface BhavaResult {
  madhya: number[]; // 12 cusp midpoints, index 0 = 1st bhava
  sandhi: number[]; // sandhi[i] = start of bhava i+1
  placement: Record<PlanetId, number>; // bhava number 1..12
  shifted: { id: PlanetId; rasiHouse: number; bhava: number }[];
}

export function sripatiBhava(chart: Chart): BhavaResult {
  const asc = chart.lagna.longitude;
  const mc = midheaven(chart);
  const ic = norm(mc + 180);
  const dsc = norm(asc + 180);
  const madhya: number[] = new Array(12);
  const fill = (fromIdx: number, from: number, to: number) => {
    const arc = norm(to - from);
    madhya[fromIdx] = from;
    madhya[(fromIdx + 1) % 12] = norm(from + arc / 3);
    madhya[(fromIdx + 2) % 12] = norm(from + (2 * arc) / 3);
  };
  fill(0, asc, ic); // 1, 2, 3
  fill(3, ic, dsc); // 4, 5, 6
  fill(6, dsc, mc); // 7, 8, 9
  fill(9, mc, asc); // 10, 11, 12
  const sandhi = madhya.map((m, i) => {
    const prev = madhya[(i + 11) % 12];
    return norm(prev + norm(m - prev) / 2);
  });
  const placement = {} as Record<PlanetId, number>;
  for (const id of PLANET_IDS) {
    const lon = chart.planets[id].longitude;
    let b = 12;
    for (let i = 0; i < 12; i++) {
      const start = sandhi[i];
      const end = sandhi[(i + 1) % 12];
      if (norm(lon - start) < norm(end - start)) { b = i + 1; break; }
    }
    placement[id] = b;
  }
  const shifted = PLANET_IDS.filter((id) => placement[id] !== chart.planets[id].house).map((id) => ({ id, rasiHouse: chart.planets[id].house, bhava: placement[id] }));
  return { madhya, sandhi, placement, shifted };
}
