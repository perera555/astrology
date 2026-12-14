// Renaissance / early-modern astrology (William Lilly, Christian Astrology 1647; J.-B. Morin, Astrologia Gallica 1661):
// Regiomontanus houses, Ptolemaic triplicities and terms, Lilly's table of essential dignities and accidental
// fortitudes/debilities, the four temperaments (Lilly/Gadbury method, simplified), Ptolemaic primary directions
// of planets to the Midheaven and Ascendant (zodiacal, ecliptic latitude ignored, Naibod key), and Morin's
// reading of the yearly solar revolution (which natal house the revolution's Ascendant falls in).
// Terms table: Skyscript (D. Houlding) table of essential dignities — the "Ptolemaic" terms used by Lilly.
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import { DOMICILE, SEVEN, type P7 } from "../hellenistic/engine";
import { faceLord } from "../medieval/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
export const NAIBOD = 0.98564733;

const EXALT: Partial<Record<P7, number>> = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 };
/** Ptolemy/Lilly triplicity lords [day, night] — Fire, Earth, Air, Water. */
export const PTOL_TRIP: [P7, P7][] = [["Sun", "Jupiter"], ["Venus", "Moon"], ["Saturn", "Mercury"], ["Mars", "Mars"]];
export const PTOL_TERMS: [P7, number][][] = [
  [["Jupiter", 6], ["Venus", 14], ["Mercury", 21], ["Mars", 26], ["Saturn", 30]],
  [["Venus", 8], ["Mercury", 15], ["Jupiter", 22], ["Saturn", 26], ["Mars", 30]],
  [["Mercury", 7], ["Jupiter", 13], ["Venus", 21], ["Saturn", 25], ["Mars", 30]],
  [["Mars", 6], ["Jupiter", 13], ["Mercury", 20], ["Venus", 27], ["Saturn", 30]],
  [["Saturn", 6], ["Mercury", 13], ["Venus", 19], ["Jupiter", 25], ["Mars", 30]],
  [["Mercury", 7], ["Venus", 13], ["Jupiter", 18], ["Saturn", 24], ["Mars", 30]],
  [["Saturn", 6], ["Venus", 11], ["Jupiter", 19], ["Mercury", 24], ["Mars", 30]],
  [["Mars", 6], ["Jupiter", 14], ["Venus", 21], ["Mercury", 27], ["Saturn", 30]],
  [["Jupiter", 8], ["Venus", 14], ["Mercury", 19], ["Saturn", 25], ["Mars", 30]],
  [["Venus", 6], ["Mercury", 12], ["Jupiter", 19], ["Mars", 25], ["Saturn", 30]],
  [["Saturn", 6], ["Mercury", 12], ["Venus", 20], ["Jupiter", 25], ["Mars", 30]],
  [["Venus", 8], ["Jupiter", 14], ["Mercury", 20], ["Mars", 26], ["Saturn", 30]],
];
export const ptolTerm = (lon: number): P7 => { const s = Math.floor(norm(lon) / 30), d = norm(lon) % 30; return PTOL_TERMS[s].find(([, e]) => d < e)![0]; };

export type Fort = [string, string, number];
export function lillyEssential(p: P7, lon: number, day: boolean): Fort[] {
  const s = Math.floor(norm(lon) / 30);
  const r: Fort[] = [];
  if (DOMICILE[s] === p) r.push(["In own house", "ස්වක්ෂේත්‍ර", 5]);
  if (EXALT[p] === s) r.push(["Exalted", "උච්ච", 4]);
  if (PTOL_TRIP[s % 4][day ? 0 : 1] === p) r.push(["Own triplicity", "ස්වකීය ත්‍රිකෝණය", 3]);
  if (ptolTerm(lon) === p) r.push(["Own term", "ස්වකීය සීමාව", 2]);
  if (faceLord(lon) === p) r.push(["Own face", "ස්වකීය මුහුණ", 1]);
  const dignified = r.length > 0;
  if (DOMICILE[(s + 6) % 12] === p) r.push(["Detriment", "හානිය", -5]);
  if (EXALT[p] !== undefined && (EXALT[p]! + 6) % 12 === s) r.push(["Fall", "නීච", -4]);
  if (!dignified) r.push(["Peregrine", "පෙරග්‍රින් (ගෞරවයක් නැත)", -5]);
  return r;
}

/** Regiomontanus cusps: equator divided into 30° arcs from the MC, projected with the pole of each house. */
export function regiomontanus(ramcDeg: number, epsDeg: number, lat: number): number[] {
  const e = rad(epsDeg);
  const cusp = (R: number, pole: number) => norm(deg(Math.atan2(Math.sin(rad(R)), Math.cos(rad(R)) * Math.cos(e) - Math.tan(pole) * Math.sin(e))));
  const pole = (A: number) => Math.atan(Math.tan(rad(lat)) * Math.sin(rad(A)));
  const c = new Array<number>(12);
  c[9] = cusp(ramcDeg, 0);
  c[10] = cusp(ramcDeg + 30, pole(30));
  c[11] = cusp(ramcDeg + 60, pole(60));
  c[0] = cusp(ramcDeg + 90, rad(lat));
  c[1] = cusp(ramcDeg + 120, pole(60));
  c[2] = cusp(ramcDeg + 150, pole(30));
  for (const i of [9, 10, 11, 0, 1, 2]) c[(i + 6) % 12] = norm(c[i] + 180);
  return c;
}
export const houseIn = (lon: number, cusps: number[]) => {
  for (let i = 0; i < 12; i++) if (norm(lon - cusps[i]) < norm(cusps[(i + 1) % 12] - cusps[i])) return i + 1;
  return 1;
};

function tropical(body: P7, date: Date) {
  if (body === "Sun") return Astronomy.SunPosition(date).elon;
  if (body === "Moon") return Astronomy.EclipticGeoMoon(date).lon;
  return Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], date, true)).elon;
}
const MEAN_SPEED: Record<P7, number> = { Sun: 0.9856, Moon: 13.1764, Mercury: 1.383, Venus: 1.2, Mars: 0.524, Jupiter: 0.083, Saturn: 0.0335 };
const HOUSE_FORT = [5, 3, 1, 4, 3, -2, 4, -2, 2, 5, 4, -5];
/** Ecliptic longitudes of three of Lilly's fixed stars at J2000, precessed at 50.29"/yr. */
const STARS: [string, string, number, number][] = [["Cor Leonis (Regulus)", "රෙගුලස්", 149.83, 6], ["Spica", "ස්පයිකා", 203.84, 5], ["Caput Algol", "ඇල්ගෝල්", 56.17, -5]];

export function ascAt(utc: Date, lat: number, lon: number) {
  const ramc = rad(norm(Astronomy.SiderealTime(utc) * 15 + lon));
  const eps = rad(Astronomy.e_tilt(Astronomy.MakeTime(utc)).tobl);
  return { asc: norm(deg(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(rad(lat)) * Math.sin(eps))))), ramcDeg: deg(ramc), epsDeg: deg(eps) };
}

type Q = "hot" | "cold" | "moist" | "dry";
const SIGN_Q = (s: number): [Q, Q] => (([["hot", "dry"], ["cold", "dry"], ["hot", "moist"], ["cold", "moist"]] as [Q, Q][])[s % 4]);
const PLANET_Q: Record<P7, [Q, Q]> = { Sun: ["hot", "dry"], Moon: ["cold", "moist"], Mercury: ["cold", "dry"], Venus: ["cold", "moist"], Mars: ["hot", "dry"], Jupiter: ["hot", "moist"], Saturn: ["cold", "dry"] };
export const TEMPERAMENT: Record<string, [string, string]> = { "hot-dry": ["Choleric", "පිත්ත (කෝලරික්)"], "hot-moist": ["Sanguine", "රුධිර (සැංගුයින්)"], "cold-dry": ["Melancholic", "වාත/කළු පිත (මෙලන්කොලික්)"], "cold-moist": ["Phlegmatic", "සෙම් (ෆ්ලෙග්මැටික්)"] };

export interface Direction { promissor: string; promissorSi: string; angle: "MC" | "Asc"; arc: number; age: number; date: Date; nature: 1 | 0 | -1 }

export function renaissanceChart(input: BirthInput) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const { asc, ramcDeg, epsDeg } = ascAt(utc, input.lat, input.lon);
  const cusps = regiomontanus(ramcDeg, epsDeg, input.lat);
  const mc = cusps[9];
  const year = utc.getUTCFullYear() + utc.getUTCMonth() / 12;
  const pos = Object.fromEntries(SEVEN.map((p) => [p, tropical(p, utc)])) as Record<P7, number>;
  const speed = Object.fromEntries(SEVEN.map((p) => { let d = tropical(p, new Date(+utc + 43200000)) - tropical(p, new Date(+utc - 43200000)); if (d > 180) d -= 360; if (d < -180) d += 360; return [p, d]; })) as Record<P7, number>;
  const day = norm(pos.Sun - asc) > 180;
  const T = (+utc - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400000);
  const node = norm(125.0445479 - 1934.1362891 * T);

  const planets = SEVEN.map((id) => {
    const lon = pos[id];
    const ess = lillyEssential(id, lon, day);
    const house = houseIn(lon, cusps);
    const acc: Fort[] = [[`In the ${house}th house`, `${house} භාවයේ`, HOUSE_FORT[house - 1]]];
    if (id !== "Sun" && id !== "Moon") acc.push(speed[id] < 0 ? ["Retrograde", "වක්‍ර", -5] : ["Direct", "ඍජු", 4]);
    acc.push(Math.abs(speed[id]) > MEAN_SPEED[id] ? ["Swift in motion", "වේගවත් ගමන", 2] : ["Slow in motion", "මන්දගාමී ගමන", -2]);
    if (id !== "Sun") {
      const elong = norm(lon - pos.Sun); // < 180: east of the Sun (rises after it) = occidental
      const oriental = elong > 180;
      if (id === "Moon") acc.push(elong < 180 ? ["Increasing in light", "ආලෝකය වැඩිවෙමින්", 2] : ["Decreasing in light", "ආලෝකය අඩුවෙමින්", -2]);
      else if (id === "Mercury" || id === "Venus") acc.push(oriental ? ["Oriental", "පෙරදිග", -2] : ["Occidental", "අපරදිග", 2]);
      else acc.push(oriental ? ["Oriental", "පෙරදිග", 2] : ["Occidental", "අපරදිග", -2]);
      const d = sep(lon, pos.Sun);
      if (d <= 17 / 60) acc.push(["Cazimi", "කසිමි", 5]);
      else if (d <= 8.5) acc.push(["Combust", "අස්තංගත", -5]);
      else if (d <= 17) acc.push(["Under the Sun's beams", "ඉරු කිරණ යට", -4]);
      else acc.push(["Free from combustion", "අස්තංගත නොවූ", 5]);
    }
    for (const o of SEVEN) {
      if (o === id) continue;
      const a = sep(lon, pos[o]);
      const ben = o === "Jupiter" || o === "Venus", mal = o === "Mars" || o === "Saturn";
      if (!ben && !mal) continue;
      if (a < 1) acc.push([`Partile conjunction ${o}`, `${o} සමඟ නිවැරදි යුතිය`, ben ? 5 : -5]);
      else if (Math.abs(a - 120) < 1 && ben) acc.push([`Partile trine ${o}`, `${o} සමඟ නිවැරදි ත්‍රිකෝණය`, 4]);
      else if (Math.abs(a - 60) < 1 && ben) acc.push([`Partile sextile ${o}`, `${o} සමඟ නිවැරදි ෂෂ්ඨකය`, 3]);
      else if (Math.abs(a - 180) < 1 && mal) acc.push([`Partile opposition ${o}`, `${o} සමඟ නිවැරදි ප්‍රතියුතිය`, -4]);
      else if (Math.abs(a - 90) < 1 && mal) acc.push([`Partile square ${o}`, `${o} සමඟ නිවැරදි චතුරස්‍රය`, -3]);
    }
    if (sep(lon, node) < 1) acc.push(["Partile with the Dragon's Head", "රාහු සමඟ නිවැරදි යුතිය", 4]);
    if (sep(lon, node + 180) < 1) acc.push(["Partile with the Dragon's Tail", "කේතු සමඟ නිවැරදි යුතිය", -4]);
    for (const [n, nsi, l0, v] of STARS) {
      const sl = l0 + (year - 2000) * 0.013969;
      if (sep(lon, sl) < 5) acc.push([`Near ${n}`, `${nsi} තාරකාව ළඟ`, v]);
    }
    const essScore = ess.reduce((a, x) => a + x[2], 0), accScore = acc.reduce((a, x) => a + x[2], 0);
    return { id, lon, sign: Math.floor(lon / 30), deg: lon % 30, retro: speed[id] < 0, speed: speed[id], house, ess, acc, essScore, accScore, total: essScore + accScore };
  });
  const P = Object.fromEntries(planets.map((p) => [p.id, p])) as Record<P7, (typeof planets)[number]>;

  // Temperament (simplified Lilly/Gadbury): Asc sign, Asc lord (nature and sign), planets in the 1st, Moon sign, Moon phase, season.
  const ascLord = DOMICILE[Math.floor(asc / 30)];
  const moonPhase = Math.floor(norm(pos.Moon - pos.Sun) / 90);
  const factors: { name: [string, string]; q: [Q, Q] }[] = [
    { name: ["Ascendant sign", "ලග්න රාශිය"], q: SIGN_Q(Math.floor(asc / 30)) },
    { name: [`Ascendant lord ${ascLord}`, `ලග්නාධිපති`], q: PLANET_Q[ascLord] },
    { name: ["Sign of the Ascendant lord", "ලග්නාධිපතිගේ රාශිය"], q: SIGN_Q(P[ascLord].sign) },
    ...planets.filter((p) => p.house === 1).map((p) => ({ name: [`${p.id} in the 1st`, `1 භාවයේ ග්‍රහයා`] as [string, string], q: PLANET_Q[p.id] })),
    { name: ["Moon's sign", "සඳුගේ රාශිය"], q: SIGN_Q(P.Moon.sign) },
    { name: ["Moon's phase", "චන්ද්‍ර කලාව"], q: ([["hot", "moist"], ["hot", "dry"], ["cold", "dry"], ["cold", "moist"]] as [Q, Q][])[moonPhase] },
    { name: ["Season (Sun's quarter)", "ඍතුව (ඉරුගේ කාර්තුව)"], q: ([["hot", "moist"], ["hot", "dry"], ["cold", "dry"], ["cold", "moist"]] as [Q, Q][])[Math.floor(pos.Sun / 90)] },
  ];
  const tally = { hot: 0, cold: 0, moist: 0, dry: 0 } as Record<Q, number>;
  for (const f of factors) for (const q of f.q) tally[q]++;
  const temp = `${tally.hot >= tally.cold ? "hot" : "cold"}-${tally.dry >= tally.moist ? "dry" : "moist"}`;

  // Primary directions (zodiacal, Ptolemaic) of planets and their oppositions to MC and Asc.
  const e = rad(epsDeg), phi = rad(input.lat);
  const ra = (l: number) => norm(deg(Math.atan2(Math.sin(rad(l)) * Math.cos(e), Math.cos(rad(l)))));
  const dec = (l: number) => Math.asin(Math.sin(e) * Math.sin(rad(l)));
  const oa = (l: number) => { const x = Math.tan(phi) * Math.tan(dec(l)); return Math.abs(x) >= 1 ? NaN : norm(ra(l) - deg(Math.asin(x))); };
  const directions: Direction[] = [];
  const P_SI: Record<P7, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
  for (const p of SEVEN)
    for (const opp of [false, true]) {
      const l = norm(pos[p] + (opp ? 180 : 0));
      const nature: 1 | 0 | -1 = opp ? (p === "Jupiter" || p === "Venus" ? 0 : -1) : p === "Jupiter" || p === "Venus" ? 1 : p === "Mars" || p === "Saturn" ? -1 : 0;
      for (const [angle, arc] of [["MC", norm(ra(l) - ramcDeg)], ["Asc", norm(oa(l) - norm(ramcDeg + 90))]] as ["MC" | "Asc", number][]) {
        if (!Number.isFinite(arc) || arc > 100 || arc < 0.05) continue;
        const age = arc / NAIBOD;
        directions.push({ promissor: `${opp ? "Opposition of " : ""}${p}`, promissorSi: `${P_SI[p]}${opp ? " ප්‍රතියුතිය" : ""}`, angle, arc, age, date: new Date(+utc + age * 365.25 * 86400000), nature });
      }
    }
  directions.sort((a, b) => a.arc - b.arc);

  return { utc, lat: input.lat, lon: input.lon, asc, mc, cusps, day, planets, ascLord, factors, tally, temperament: temp, directions, sunLon: pos.Sun, birthYear: utc.getUTCFullYear() };
}
export type RenaissanceChart = ReturnType<typeof renaissanceChart>;

/** Solar revolution for a calendar year at the birthplace: moment, its Ascendant and the natal house that Ascendant falls in (Morin). */
export function solarRevolution(c: RenaissanceChart, year: number) {
  const guess = new Date(Date.UTC(year, c.utc.getUTCMonth(), c.utc.getUTCDate()) - 4 * 86400000);
  const t = Astronomy.SearchSunLongitude(c.sunLon, guess, 10)!.date;
  const { asc } = ascAt(t, c.lat, c.lon);
  const moon = Astronomy.EclipticGeoMoon(t).lon;
  return { date: t, asc, ascSign: Math.floor(asc / 30), natalHouse: houseIn(asc, c.cusps), moon, moonNatalHouse: houseIn(moon, c.cusps) };
}
