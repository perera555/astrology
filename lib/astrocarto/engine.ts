// Astrocartography (Jim Lewis, 1976): the places on Earth where each natal planet was on one of the four angles at the
// moment of birth. MC line: the planet culminated (local sidereal time = its right ascension); IC: anti-culmination;
// ASC/DSC lines: it was rising/setting, from cos H0 = −tan φ · tan δ. Geocentric apparent RA/Dec of date, no refraction.
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import { W_BODIES, type WBody } from "../western/engine";

const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI;
export const wrap180 = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
export type Angle = "MC" | "IC" | "ASC" | "DSC";
export const ANGLES: Angle[] = ["ASC", "MC", "DSC", "IC"];

/** Apparent geocentric right ascension and declination of date, in degrees. */
export function raDec(body: WBody, t: Date) {
  const time = Astronomy.MakeTime(t);
  const v = body === "Moon" ? Astronomy.GeoMoon(time) : Astronomy.GeoVector(Astronomy.Body[body], time, true);
  const eq = Astronomy.EquatorFromVector(Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(time), v));
  return { ra: eq.ra * 15, dec: eq.dec };
}

export interface PlanetLines { body: WBody; ra: number; dec: number; mc: number; ic: number; asc: [number, number][]; dsc: [number, number][] }

/** Longitude of the planet's ASC or DSC line at latitude `lat` (null where it is circumpolar). */
export function horizonLon(ra: number, dec: number, gast: number, lat: number, which: "ASC" | "DSC") {
  const c = -Math.tan(rad(lat)) * Math.tan(rad(dec));
  if (Math.abs(c) > 1) return null;
  const h0 = deg(Math.acos(c));
  return wrap180(which === "ASC" ? ra - h0 - gast : ra + h0 - gast);
}

export function astroCartoChart(input: BirthInput) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const gast = Astronomy.SiderealTime(utc) * 15;
  const lines: PlanetLines[] = W_BODIES.map((body) => {
    const { ra, dec } = raDec(body, utc);
    const asc: [number, number][] = [], dsc: [number, number][] = [];
    for (let lat = -80; lat <= 80; lat += 1) {
      const a = horizonLon(ra, dec, gast, lat, "ASC"), d = horizonLon(ra, dec, gast, lat, "DSC");
      if (a !== null) asc.push([a, lat]);
      if (d !== null) dsc.push([d, lat]);
    }
    return { body, ra, dec, mc: wrap180(ra - gast), ic: wrap180(ra - gast + 180), asc, dsc };
  });
  return { utc, gast, lines, birth: { place: input.place, lat: input.lat, lon: input.lon } };
}
export type AstroCartoChart = ReturnType<typeof astroCartoChart>;

/** East–west distance (km, along the parallel) from a place to each planet's four lines; nearest first. */
export function linesNear(c: AstroCartoChart, lat: number, lon: number, maxKm = 800) {
  const km = (dLon: number) => Math.abs(wrap180(dLon)) * 111.32 * Math.cos(rad(lat));
  const out: { body: WBody; angle: Angle; km: number }[] = [];
  for (const l of c.lines) {
    const cand: [Angle, number | null][] = [["MC", l.mc], ["IC", l.ic], ["ASC", horizonLon(l.ra, l.dec, c.gast, lat, "ASC")], ["DSC", horizonLon(l.ra, l.dec, c.gast, lat, "DSC")]];
    for (const [angle, x] of cand) if (x !== null && km(x - lon) <= maxKm) out.push({ body: l.body, angle, km: Math.round(km(x - lon)) });
  }
  return out.sort((a, b) => a.km - b.km);
}

/** Major cities (approximate centre coordinates), weighted to where Sri Lankans live, work and study. */
export const CITIES: [string, string, number, number][] = [
  ["Colombo", "කොළඹ", 6.93, 79.85], ["Kandy", "මහනුවර", 7.29, 80.63], ["Jaffna", "යාපනය", 9.66, 80.01], ["Malé", "මාලේ", 4.18, 73.51],
  ["Chennai", "චෙන්නායි", 13.08, 80.27], ["Bengaluru", "බෙංගළුරු", 12.97, 77.59], ["Mumbai", "මුම්බායි", 19.08, 72.88], ["New Delhi", "නව දිල්ලිය", 28.61, 77.21],
  ["Dubai", "ඩුබායි", 25.2, 55.27], ["Abu Dhabi", "අබුඩාබි", 24.45, 54.38], ["Doha", "දෝහා", 25.29, 51.53], ["Kuwait City", "කුවේට්", 29.38, 47.99],
  ["Riyadh", "රියාද්", 24.71, 46.68], ["Jeddah", "ජිද්දා", 21.49, 39.19], ["Muscat", "මස්කට්", 23.59, 58.41], ["Tel Aviv", "ටෙල් අවිව්", 32.09, 34.78],
  ["Singapore", "සිංගප්පූරුව", 1.35, 103.82], ["Kuala Lumpur", "ක්වාලාලම්පූර්", 3.14, 101.69], ["Bangkok", "බැංකොක්", 13.76, 100.5], ["Hong Kong", "හොංකොං", 22.32, 114.17],
  ["Shanghai", "ෂැංහයි", 31.23, 121.47], ["Seoul", "සෝල්", 37.57, 126.98], ["Tokyo", "ටෝකියෝ", 35.68, 139.69], ["Osaka", "ඔසාකා", 34.69, 135.5],
  ["Sydney", "සිඩ්නි", -33.87, 151.21], ["Melbourne", "මෙල්බර්න්", -37.81, 144.96], ["Perth", "පර්ත්", -31.95, 115.86], ["Brisbane", "බ්‍රිස්බේන්", -27.47, 153.03],
  ["Auckland", "ඕක්ලන්ඩ්", -36.85, 174.76], ["London", "ලන්ඩන්", 51.51, -0.13], ["Paris", "පැරිස්", 48.86, 2.35], ["Rome", "රෝමය", 41.9, 12.5],
  ["Milan", "මිලාන්", 45.46, 9.19], ["Naples", "නේපල්ස්", 40.85, 14.27], ["Berlin", "බර්ලින්", 52.52, 13.41], ["Zurich", "සූරිච්", 47.38, 8.54],
  ["Stockholm", "ස්ටොක්හෝම්", 59.33, 18.07], ["Oslo", "ඔස්ලෝ", 59.91, 10.75], ["Nicosia", "නිකෝසියා", 35.19, 33.38], ["Athens", "ඇතන්ස්", 37.98, 23.73],
  ["Toronto", "ටොරොන්ටෝ", 43.65, -79.38], ["Vancouver", "වැන්කුවර්", 49.28, -123.12], ["New York", "නිව් යෝර්ක්", 40.71, -74.01], ["Los Angeles", "ලොස් ඇන්ජලීස්", 34.05, -118.24],
  ["Chicago", "චිකාගෝ", 41.88, -87.63], ["Houston", "හියුස්ටන්", 29.76, -95.37], ["São Paulo", "සාඕ පාවුලෝ", -23.55, -46.63], ["Johannesburg", "ජොහැන්නස්බර්ග්", -26.2, 28.05],
  ["Nairobi", "නයිරෝබි", -1.29, 36.82], ["Cairo", "කයිරෝ", 30.04, 31.24], ["Moscow", "මොස්කව්", 55.76, 37.62], ["Istanbul", "ඉස්තාන්බුල්", 41.01, 28.98],
];
