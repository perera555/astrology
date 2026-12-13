import * as Astronomy from "astronomy-engine";
import { SIGNS, type PlanetId } from "../astro/constants";
import { computeChart, lahiriAyanamsa, siderealLongitude, type Chart } from "../astro/engine";

/**
 * Tajika (Varshaphal) — Indo-Persian annual chart (Neelakantha's Tajika Neelakanthi).
 * - Varsha pravesha: the moment the SIDEREAL Sun returns to its natal longitude.
 * - Muntha: natal Lagna sign + completed years.
 * - Office-bearers (adhikaris): Muntha lord, natal Lagna lord, annual Lagna lord, Dina-ratri pati.
 *   (Tri-rashi pati and Pancha-vargiya bala for choosing the single year lord are not implemented yet.)
 * - Tajika aspects with deeptamsha orbs; Ithasala (applying) / Ishrafa (separating).
 * - Sahams (Punya, Vidya, Vivaha) with the "add 30°" rule.
 * - Mudda Dasha (Varsha Vimshottari, 360 days).
 */
const norm = (x: number) => ((x % 360) + 360) % 360;
const SEVEN: PlanetId[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
export const ORB: Record<string, number> = { Sun: 15, Moon: 12, Mars: 8, Mercury: 7, Jupiter: 9, Venus: 7, Saturn: 9 };
const ASPECTS: { angle: number; kind: "friendly" | "inimical"; name: [string, string] }[] = [
  { angle: 0, kind: "inimical", name: ["Conjunction", "යුතිය"] },
  { angle: 60, kind: "friendly", name: ["Sextile (3/11)", "3/11 දෘෂ්ටිය"] },
  { angle: 90, kind: "inimical", name: ["Square (4/10)", "4/10 දෘෂ්ටිය"] },
  { angle: 120, kind: "friendly", name: ["Trine (5/9)", "5/9 දෘෂ්ටිය"] },
  { angle: 180, kind: "inimical", name: ["Opposition (1/7)", "1/7 දෘෂ්ටිය"] },
];

/** Exact moment the sidereal Sun returns to `natalSid` in (approximately) Gregorian year `year`. */
export function solarReturnSidereal(natalSid: number, year: number, birthMonthIdx: number): Date {
  let guess = new Date(Date.UTC(year, birthMonthIdx, 1) - 20 * 86400000);
  let found = guess;
  for (let i = 0; i < 3; i++) {
    const target = norm(natalSid + lahiriAyanamsa(found));
    const r = Astronomy.SearchSunLongitude(target, guess, 60);
    if (!r) break;
    found = r.date;
    guess = new Date(found.getTime() - 5 * 86400000);
  }
  return found;
}

function localStrings(d: Date, tz: string) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const g = (k: string) => p.find((x) => x.type === k)!.value;
  return { date: `${g("year")}-${g("month")}-${g("day")}`, time: `${g("hour")}:${g("minute")}` };
}

export interface TajikaAspect { a: PlanetId; b: PlanetId; name: [string, string]; kind: "friendly" | "inimical"; orb: number; applying: boolean }

function tajikaAspects(chart: Chart, later: Chart): TajikaAspect[] {
  const out: TajikaAspect[] = [];
  for (let i = 0; i < SEVEN.length; i++)
    for (let j = i + 1; j < SEVEN.length; j++) {
      const a = SEVEN[i], b = SEVEN[j];
      const sep = Math.abs(((chart.planets[a].longitude - chart.planets[b].longitude + 540) % 360) - 180);
      const allowed = (ORB[a] + ORB[b]) / 2;
      for (const asp of ASPECTS) {
        const orb = Math.abs(sep - asp.angle);
        if (orb <= allowed) {
          const sep2 = Math.abs(((later.planets[a].longitude - later.planets[b].longitude + 540) % 360) - 180);
          out.push({ a, b, name: asp.name, kind: asp.kind, orb, applying: Math.abs(sep2 - asp.angle) < orb });
        }
      }
    }
  return out.sort((x, y) => x.orb - y.orb);
}

/** Saham = A − B + Asc (day) or B − A + Asc (night); add 30° if the Asc is not between B and A (counting forward). */
function saham(a: number, b: number, asc: number, day: boolean): number {
  const [from, to] = day ? [b, a] : [a, b];
  let v = norm(to - from + asc);
  const span = norm(to - from), ascPos = norm(asc - from);
  if (!(ascPos > 0 && ascPos < span)) v = norm(v + 30);
  return v;
}

const MUDDA_ORDER: PlanetId[] = ["Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury", "Ketu", "Venus"];
const MUDDA_DAYS: Record<string, number> = { Sun: 18, Moon: 30, Mars: 21, Rahu: 54, Jupiter: 48, Saturn: 57, Mercury: 51, Ketu: 21, Venus: 60 };

export function varshaphal(natal: Chart, year: number) {
  const [by, bm] = natal.input.date.split("-").map(Number);
  const age = year - by; // completed years at this return
  const moment = solarReturnSidereal(natal.planets.Sun.longitude, year, bm - 1);
  const ls = localStrings(moment, natal.input.timezone);
  const annual = computeChart({ ...natal.input, name: `${natal.input.name} ${year}`, date: ls.date, time: ls.time });
  const later = computeChart({ ...natal.input, ...localStrings(new Date(moment.getTime() + 86400000), natal.input.timezone) });

  const munthaSign = (natal.lagna.sign + age) % 12;
  const munthaHouse = ((munthaSign - annual.lagna.sign + 12) % 12) + 1;
  const obs = new Astronomy.Observer(natal.input.lat, natal.input.lon, 0);
  const eq = Astronomy.Equator(Astronomy.Body.Sun, moment, obs, true, true);
  const day = Astronomy.Horizon(moment, obs, eq.ra, eq.dec).altitude > 0; // Sun above the horizon
  const adhikaris: { role: [string, string]; planet: PlanetId }[] = [
    { role: ["Muntha lord", "මුන්තා අධිපති"], planet: SIGNS[munthaSign].lord as PlanetId },
    { role: ["Birth Lagna lord", "උපන් ලග්නාධිපති"], planet: SIGNS[natal.lagna.sign].lord as PlanetId },
    { role: ["Annual Lagna lord", "වර්ෂ ලග්නාධිපති"], planet: SIGNS[annual.lagna.sign].lord as PlanetId },
    { role: [day ? "Day lord (Sun's sign lord)" : "Night lord (Moon's sign lord)", day ? "දිවා අධිපති (රවි රාශි අධිපති)" : "රාත්‍රී අධිපති (චන්ද්‍ර රාශි අධිපති)"], planet: SIGNS[day ? annual.planets.Sun.sign : annual.planets.Moon.sign].lord as PlanetId },
  ];
  const aspects = tajikaAspects(annual, later);
  const asc = annual.lagna.longitude;
  const P = (p: PlanetId) => annual.planets[p].longitude;
  const sahams = [
    { name: ["Punya (fortune)", "පුණ්‍ය සහම්"] as [string, string], lon: saham(P("Moon"), P("Sun"), asc, day) },
    { name: ["Vidya (learning)", "විද්‍යා සහම්"] as [string, string], lon: saham(P("Sun"), P("Moon"), asc, day) },
    { name: ["Vivaha (marriage)", "විවාහ සහම්"] as [string, string], lon: saham(P("Venus"), P("Saturn"), asc, day) },
  ];
  // Mudda dasha: (birth star count from Ashwini + age − 2) mod 9
  const n = natal.planets.Moon.nakshatra + 1;
  const rem = (((n + age - 2) % 9) + 9) % 9;
  const startIdx = rem === 0 ? 8 : rem - 1;
  let t = moment.getTime();
  const mudda = Array.from({ length: 9 }, (_, i) => {
    const lord = MUDDA_ORDER[(startIdx + i) % 9];
    const start = new Date(t);
    t += MUDDA_DAYS[lord] * 86400000;
    return { lord, days: MUDDA_DAYS[lord], start, end: new Date(t) };
  });
  return { year, age, moment, annual, munthaSign, munthaHouse, day, adhikaris, aspects, sahams, mudda };
}

export { siderealLongitude };
