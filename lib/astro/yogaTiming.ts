// Which planets form each yoga/dosha — a yoga gives its results in the dashas of those planets.
import type { PlanetId } from "./constants";
import { lordOfHouse, type Chart } from "./engine";
import { favourablePeriods } from "./nadi";

export function yogaPlanets(key: string, chart: Chart): PlanetId[] {
  const p = chart.planets;
  const L = chart.lagna.sign;
  const H = (n: number) => lordOfHouse(L, n);
  if (key.startsWith("Gaja Kesari")) return ["Jupiter", "Moon"];
  if (key.startsWith("Budha-Aditya")) return ["Sun", "Mercury"];
  if (key.startsWith("Chandra-Mangala")) return ["Moon", "Mars"];
  if (key.startsWith("Ruchaka")) return ["Mars"];
  if (key.startsWith("Bhadra")) return ["Mercury"];
  if (key.startsWith("Hamsa")) return ["Jupiter"];
  if (key.startsWith("Malavya")) return ["Venus"];
  if (key.startsWith("Sasa")) return ["Saturn"];
  if (key.startsWith("Sunapha") || key.startsWith("Anapha") || key.startsWith("Durudhara") || key.startsWith("Kemadruma")) return ["Moon"];
  if (key.startsWith("Adhi")) return ["Mercury", "Jupiter", "Venus"];
  if (key.startsWith("Raja Yoga")) {
    const k = [1, 4, 7, 10].map(H), t = [1, 5, 9].map(H);
    const out = new Set<PlanetId>();
    for (const a of k) for (const b of t) if (a !== b && p[a].sign === p[b].sign) { out.add(a); out.add(b); }
    return [...out];
  }
  if (key.startsWith("Dhana")) return [...new Set([H(2), H(11), H(5), H(9)])];
  if (key.startsWith("Viparita")) return [...new Set([H(6), H(8), H(12)])];
  if (key.startsWith("Kuja")) return ["Mars"];
  if (key.startsWith("Kala Sarpa")) return ["Rahu", "Ketu"];
  if (key.startsWith("Neecha")) return (Object.keys(p) as PlanetId[]).filter((id) => p[id].dignity === "Debilitated" && id !== "Rahu" && id !== "Ketu");
  return [];
}

/** Next activation periods (main or sub-period ruled by a forming planet), from today. */
export function yogaActivation(key: string, chart: Chart, count = 3) {
  const planets = yogaPlanets(key, chart);
  if (!planets.length) return [];
  const now = new Date();
  return favourablePeriods(chart, planets, 0, 110)
    .filter((x) => x.end > now)
    .slice(0, count);
}
