import * as Astronomy from "astronomy-engine";
import {
  DASHA_ORDER,
  DASHA_YEARS,
  EXALTATION,
  FRIENDS,
  KARANAS_MOVABLE,
  NAKSHATRAS,
  PLANET_IDS,
  SIGNS,
  TITHIS,
  WEEKDAYS,
  YOGAS_27,
  type PlanetId,
} from "./constants";

export interface BirthInput {
  name: string;
  gender: "male" | "female" | "other";
  date: string; // YYYY-MM-DD (local)
  time: string; // HH:mm (local)
  place: string;
  lat: number;
  lon: number;
  timezone: string; // IANA
}

export type Dignity = "Exalted" | "Debilitated" | "Own sign" | "Friendly" | "Enemy" | "Neutral";

export interface PlanetPosition {
  id: PlanetId;
  longitude: number; // sidereal 0..360
  sign: number;
  degInSign: number;
  nakshatra: number;
  pada: number;
  house: number; // whole sign from lagna, 1..12
  retrograde: boolean;
  navamsaSign: number;
  dignity: Dignity;
  combust: boolean;
}

export interface DashaPeriod {
  lord: PlanetId;
  start: Date;
  end: Date;
  sub: { lord: PlanetId; start: Date; end: Date }[];
}

export interface Chart {
  input: BirthInput;
  utc: Date;
  ayanamsa: number;
  lagna: { longitude: number; sign: number; degInSign: number; nakshatra: number; pada: number; navamsaSign: number };
  planets: Record<PlanetId, PlanetPosition>;
  dashas: DashaPeriod[];
  panchanga: { weekday: number; tithi: string; paksha: "Shukla" | "Krishna"; yoga: string; karana: string };
}

const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Convert a local wall-clock time in an IANA zone to a UTC Date (handles historical DST via Intl). */
export function localToUtc(date: string, time: string, timeZone: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const asUtc = Date.UTC(y, m - 1, d, hh, mm);
  const offsetAt = (ts: number) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(new Date(ts));
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const wall = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
    return wall - ts;
  };
  let guess = asUtc - offsetAt(asUtc);
  guess = asUtc - offsetAt(guess);
  return new Date(guess);
}

/** Lahiri (Chitrapaksha) ayanamsa in degrees. */
export function lahiriAyanamsa(date: Date): number {
  const T = (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
  // 23°51'25.5" at J2000, precession ~50.2875"/yr with small quadratic term
  return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
}

function tropicalLongitude(id: PlanetId, date: Date): number {
  switch (id) {
    case "Sun":
      return Astronomy.SunPosition(date).elon;
    case "Moon":
      return Astronomy.EclipticGeoMoon(date).lon;
    case "Rahu": {
      const T = (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
      return norm(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
    }
    case "Ketu":
      return norm(tropicalLongitude("Rahu", date) + 180);
    default: {
      const body = Astronomy.Body[id as "Mars"];
      return Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon;
    }
  }
}

export function siderealLongitude(id: PlanetId, date: Date): number {
  return norm(tropicalLongitude(id, date) - lahiriAyanamsa(date));
}

function ascendant(date: Date, lat: number, lon: number): number {
  const gast = Astronomy.SiderealTime(date); // hours
  const ramc = rad(norm(gast * 15 + lon));
  const eps = rad(Astronomy.e_tilt(Astronomy.MakeTime(date)).tobl);
  const phi = rad(lat);
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)));
  return norm(deg(asc));
}

export const navamsaOf = (lon: number) => Math.floor(lon / (30 / 9)) % 12;
export const nakshatraOf = (lon: number) => Math.floor(lon / (360 / 27));
export const padaOf = (lon: number) => Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;

export function dignityOf(id: PlanetId, sign: number): Dignity {
  const ex = EXALTATION[id];
  if (ex !== undefined) {
    if (ex === sign) return "Exalted";
    if ((ex + 6) % 12 === sign) return "Debilitated";
  }
  if (id === "Rahu" || id === "Ketu") return "Neutral";
  const lord = SIGNS[sign].lord;
  if (lord === id) return "Own sign";
  const rel = FRIENDS[id];
  if (rel.friends.includes(lord)) return "Friendly";
  if (rel.enemies.includes(lord)) return "Enemy";
  return "Neutral";
}

const COMBUST_ORB: Partial<Record<PlanetId, number>> = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };

function addYears(d: Date, years: number) {
  return new Date(d.getTime() + years * 365.2425 * 86400000);
}

export function buildDashas(moonLon: number, birth: Date): DashaPeriod[] {
  const span = 360 / 27;
  const nk = nakshatraOf(moonLon);
  const startLord = NAKSHATRAS[nk].lord;
  const fractionLeft = 1 - (moonLon % span) / span;
  let idx = DASHA_ORDER.indexOf(startLord);
  // Start the first dasha at its theoretical beginning (before birth)
  let cursor = addYears(birth, -(1 - fractionLeft) * DASHA_YEARS[startLord]);
  const out: DashaPeriod[] = [];
  for (let k = 0; k < 10; k++) {
    const lord = DASHA_ORDER[idx % 9];
    const years = DASHA_YEARS[lord];
    const start = cursor;
    const end = addYears(start, years);
    const sub: DashaPeriod["sub"] = [];
    let sc = start;
    for (let j = 0; j < 9; j++) {
      const sl = DASHA_ORDER[(idx + j) % 9];
      const sy = (years * DASHA_YEARS[sl]) / 120;
      const se = addYears(sc, sy);
      sub.push({ lord: sl, start: sc, end: se });
      sc = se;
    }
    out.push({ lord, start: k === 0 ? birth : start, end, sub: k === 0 ? sub.filter((s) => s.end > birth) : sub });
    cursor = end;
    idx++;
  }
  return out;
}

export function computeChart(input: BirthInput): Chart {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const ayanamsa = lahiriAyanamsa(utc);
  const lagnaLon = norm(ascendant(utc, input.lat, input.lon) - ayanamsa);
  const lagnaSign = Math.floor(lagnaLon / 30);
  const tomorrow = new Date(utc.getTime() + 86400000);
  const sunLon = siderealLongitude("Sun", utc);

  const planets = {} as Record<PlanetId, PlanetPosition>;
  for (const id of PLANET_IDS) {
    const lon = siderealLongitude(id, utc);
    const next = siderealLongitude(id, tomorrow);
    let delta = next - lon;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const sign = Math.floor(lon / 30);
    const sep = Math.abs(((lon - sunLon + 540) % 360) - 180);
    const orb = COMBUST_ORB[id];
    planets[id] = {
      id,
      longitude: lon,
      sign,
      degInSign: lon % 30,
      nakshatra: nakshatraOf(lon),
      pada: padaOf(lon),
      house: ((sign - lagnaSign + 12) % 12) + 1,
      retrograde: id === "Rahu" || id === "Ketu" ? true : delta < 0,
      navamsaSign: navamsaOf(lon),
      dignity: dignityOf(id, sign),
      combust: orb !== undefined && sep < orb,
    };
  }

  const moonLon = planets.Moon.longitude;
  const elong = norm(moonLon - sunLon);
  const tithiNum = Math.floor(elong / 12); // 0..29
  const paksha = tithiNum < 15 ? "Shukla" : "Krishna";
  const tithiName =
    tithiNum === 14 ? "Purnima (Full Moon)" : tithiNum === 29 ? "Amavasya (New Moon)" : TITHIS[tithiNum % 15];
  const karanaNum = Math.floor(elong / 6); // 0..59
  const karana =
    karanaNum === 0 ? "Kimstughna" : karanaNum >= 57 ? ["Shakuni", "Chatushpada", "Naga"][karanaNum - 57] : KARANAS_MOVABLE[(karanaNum - 1) % 7];
  const yoga = YOGAS_27[Math.floor(norm(moonLon + sunLon) / (360 / 27))];
  const [y, m, d] = input.date.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

  return {
    input,
    utc,
    ayanamsa,
    lagna: {
      longitude: lagnaLon,
      sign: lagnaSign,
      degInSign: lagnaLon % 30,
      nakshatra: nakshatraOf(lagnaLon),
      pada: padaOf(lagnaLon),
      navamsaSign: navamsaOf(lagnaLon),
    },
    planets,
    dashas: buildDashas(moonLon, utc),
    panchanga: { weekday, tithi: `${paksha} ${tithiName}`, paksha, yoga, karana },
  };
}

/**
 * Build a chart from positions read off an existing (uploaded) horoscope.
 * Planets keep the computed degree when the sign matches; otherwise they are placed mid-sign.
 */
export function chartFromPositions(base: Chart, lagnaSign: number | null, signs: Partial<Record<PlanetId, number>>): Chart & { approximate: boolean } {
  const L = lagnaSign ?? base.lagna.sign;
  const lagnaLon = lagnaSign !== null && lagnaSign !== base.lagna.sign ? L * 30 + 15 : base.lagna.longitude;
  let approximate = lagnaSign !== null && lagnaSign !== base.lagna.sign;
  const planets = {} as Record<PlanetId, PlanetPosition>;
  for (const id of PLANET_IDS) {
    const p = base.planets[id];
    const want = signs[id];
    const lon = want !== undefined && want !== p.sign ? want * 30 + 15 : p.longitude;
    if (lon !== p.longitude) approximate = true;
    const sign = Math.floor(lon / 30);
    planets[id] = { ...p, longitude: lon, sign, degInSign: lon % 30, nakshatra: nakshatraOf(lon), pada: padaOf(lon), navamsaSign: navamsaOf(lon), dignity: dignityOf(id, sign), house: ((sign - L + 12) % 12) + 1 };
  }
  return {
    ...base,
    lagna: { longitude: lagnaLon, sign: L, degInSign: lagnaLon % 30, nakshatra: nakshatraOf(lagnaLon), pada: padaOf(lagnaLon), navamsaSign: navamsaOf(lagnaLon) },
    planets,
    dashas: approximate ? buildDashas(planets.Moon.longitude, base.utc) : base.dashas,
    approximate,
  };
}

/** Current transit (gochara) positions. */
export function currentTransits(now = new Date()) {
  const out = {} as Record<PlanetId, { longitude: number; sign: number }>;
  for (const id of PLANET_IDS) {
    const lon = siderealLongitude(id, now);
    out[id] = { longitude: lon, sign: Math.floor(lon / 30) };
  }
  return out;
}

export function formatDeg(x: number) {
  const d = Math.floor(x);
  const mFloat = (x - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.floor((mFloat - m) * 60);
  return `${d}°${String(m).padStart(2, "0")}′${String(s).padStart(2, "0")}″`;
}

export const houseFrom = (fromSign: number, toSign: number) => ((toSign - fromSign + 12) % 12) + 1;
export const lordOfHouse = (lagnaSign: number, house: number) => SIGNS[(lagnaSign + house - 1) % 12].lord;
export { WEEKDAYS };
