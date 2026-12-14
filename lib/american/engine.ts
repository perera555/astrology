// American (modern Western) astrology: sun-sign forecast, transits, secondary progressions, synastry & composite.
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import { computeWestern, type WBody } from "../western/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const DAY = 86400000;

function tropical(body: WBody, date: Date) {
  if (body === "Sun") return Astronomy.SunPosition(date).elon;
  if (body === "Moon") return Astronomy.EclipticGeoMoon(date).lon;
  return Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], date, true)).elon;
}

export const ASPECTS = [
  { type: "Conjunction", angle: 0, good: 0 },
  { type: "Sextile", angle: 60, good: 1 },
  { type: "Square", angle: 90, good: -1 },
  { type: "Trine", angle: 120, good: 1 },
  { type: "Opposition", angle: 180, good: -1 },
] as const;
export type AspectType = (typeof ASPECTS)[number]["type"];

// ---------- 1. Sun-sign forecast (birth date only) ----------
export function sunSignOf(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return Math.floor(tropical("Sun", new Date(Date.UTC(y, m - 1, d, 12))) / 30);
}
export function sunSignForecast(date: string, now = new Date()) {
  const sign = sunSignOf(date);
  const bodies: WBody[] = ["Mars", "Venus", "Mercury", "Jupiter", "Saturn"];
  return {
    sign,
    items: bodies.map((b) => {
      const s = Math.floor(tropical(b, now) / 30);
      return { body: b, sign: s, house: ((s - sign + 12) % 12) + 1 };
    }),
  };
}

// ---------- 2. Transits with exact dates ----------
export const NATAL_POINTS = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Asc", "MC"] as const;
export type NatalPoint = (typeof NATAL_POINTS)[number];
export const TRANSITERS: WBody[] = ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Mars"];

export interface TransitHit { transiter: WBody; natal: NatalPoint; type: AspectType; good: number; start: Date; exact: Date; end: Date }

export function transits(input: BirthInput, days = 365, now = new Date()): TransitHit[] {
  const w = computeWestern(input);
  const natal: Record<NatalPoint, number> = { Asc: w.asc, MC: w.mc } as Record<NatalPoint, number>;
  w.points.forEach((p) => { if ((NATAL_POINTS as readonly string[]).includes(p.id)) natal[p.id as NatalPoint] = p.lon; });
  const step = 2;
  const hits: TransitHit[] = [];
  const open = new Map<string, TransitHit & { best: number }>();
  for (let d = 0; d <= days; d += step) {
    const t = new Date(now.getTime() + d * DAY);
    const seen = new Set<string>();
    for (const tb of TRANSITERS) {
      const lon = tropical(tb, t);
      const orbMax = tb === "Mars" ? 1.5 : 1;
      for (const np of NATAL_POINTS) {
        if (tb === np) continue;
        for (const a of ASPECTS) {
          const orb = Math.abs(sep(lon, natal[np]) - a.angle);
          if (orb > orbMax) continue;
          const key = `${tb}|${np}|${a.type}`;
          seen.add(key);
          const cur = open.get(key);
          if (!cur) open.set(key, { transiter: tb, natal: np, type: a.type, good: a.good, start: t, exact: t, end: t, best: orb });
          else { cur.end = t; if (orb < cur.best) { cur.best = orb; cur.exact = t; } }
        }
      }
    }
    for (const [k, v] of open) if (!seen.has(k)) { hits.push(v); open.delete(k); }
  }
  for (const v of open.values()) hits.push(v);
  return hits.sort((a, b) => a.exact.getTime() - b.exact.getTime());
}

// ---------- 3. Secondary progressions (a day for a year) ----------
export const MOON_PHASES = ["New", "Crescent", "First Quarter", "Gibbous", "Full", "Disseminating", "Last Quarter", "Balsamic"] as const;
export function progressions(input: BirthInput, years = 10, now = new Date()) {
  const birth = localToUtc(input.date, input.time, input.timezone);
  const progAt = (when: Date) => new Date(birth.getTime() + ((when.getTime() - birth.getTime()) / (365.2425 * DAY)) * DAY);
  const p = progAt(now);
  const sun = tropical("Sun", p), moon = tropical("Moon", p);
  const phase = Math.floor(norm(moon - sun) / 45);
  const changes: { date: Date; sign: number }[] = [];
  let last = Math.floor(moon / 30);
  for (let m = 1; m <= years * 12; m++) {
    const when = new Date(now.getTime() + m * 30.44 * DAY);
    const s = Math.floor(tropical("Moon", progAt(when)) / 30);
    if (s !== last) { changes.push({ date: when, sign: s }); last = s; }
  }
  const age = (now.getTime() - birth.getTime()) / (365.2425 * DAY);
  return { sunSign: Math.floor(sun / 30), moonSign: Math.floor(moon / 30), sunDeg: sun % 30, moonDeg: moon % 30, phase, changes, age };
}

/** Secondary-progressed longitude of a body for a given real date ("a day for a year"). */
export function progressedLon(input: BirthInput, body: WBody, when: Date) {
  const birth = localToUtc(input.date, input.time, input.timezone);
  return tropical(body, new Date(birth.getTime() + ((when.getTime() - birth.getTime()) / (365.2425 * DAY)) * DAY));
}

// ---------- 4. Synastry & composite ----------
const SYN_POINTS: (WBody | "Asc")[] = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Saturn", "Asc"];
export interface SynAspect { a: WBody | "Asc"; b: WBody | "Asc"; type: AspectType; good: number; orb: number }

export function synastry(p1: BirthInput, p2: BirthInput) {
  const w1 = computeWestern(p1), w2 = computeWestern(p2);
  const lon = (w: ReturnType<typeof computeWestern>, id: WBody | "Asc") => (id === "Asc" ? w.asc : w.points.find((x) => x.id === id)!.lon);
  const list: SynAspect[] = [];
  for (const a of SYN_POINTS) for (const b of SYN_POINTS) {
    if (a === "Saturn" && b === "Saturn") continue;
    const s = sep(lon(w1, a), lon(w2, b));
    for (const asp of ASPECTS) {
      const orbMax = a === "Sun" || a === "Moon" || b === "Sun" || b === "Moon" ? 8 : 6;
      const orb = Math.abs(s - asp.angle);
      if (orb <= orbMax) list.push({ a, b, type: asp.type, good: asp.type === "Conjunction" ? (a === "Saturn" || b === "Saturn" ? 0 : 1) : asp.good, orb });
    }
  }
  list.sort((x, y) => x.orb - y.orb);
  const harmonious = list.filter((x) => x.good > 0).length;
  const challenging = list.filter((x) => x.good < 0).length;
  // Composite: midpoints (shorter arc)
  const mid = (x: number, y: number) => { const d = norm(y - x); return norm(d > 180 ? x + (d - 360) / 2 : x + d / 2); };
  const composite = (["Sun", "Moon", "Venus", "Mars"] as WBody[]).map((id) => ({ id, sign: Math.floor(mid(lon(w1, id), lon(w2, id)) / 30) }));
  const compAsc = Math.floor(mid(w1.asc, w2.asc) / 30);
  return { list, harmonious, challenging, composite, compAsc, sun1: w1.points[0].sign, sun2: w2.points[0].sign };
}
