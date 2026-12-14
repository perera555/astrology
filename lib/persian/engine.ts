// Persian astrology layer (Sasanian → Abbasid Persian tradition: Māshā'allāh, Abū Ma'shar's "Book of Religions and
// Dynasties"): the Solar Hijri (Jalali) calendar with the Zoroastrian month and day (yazata) names, the great
// Jupiter–Saturn conjunctions and their triplicity, and the yearly Nowruz (vernal equinox) chart — the
// "revolution of the year of the world" — set against the nativity.
// Jalali calendar computed astronomically: 1 Farvardin is the day (Iran time, meridian 52.5°E) on which the
// vernal equinox falls before true noon; otherwise the following day.
import * as Astronomy from "astronomy-engine";
import { computeWestern } from "../western/engine";
import type { BirthInput } from "../astro/engine";
import { DOMICILE, SEVEN, dignities, dignityScore, type P7 } from "../hellenistic/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const DAY = 86400000;
const IRAN_MS = 3.5 * 3600000; // UTC+3:30 (52.5°E)

/** Zoroastrian (Avestan) day names 1–30, with their yazata meaning. */
export const ZDAYS: [string, string, string][] = [
  ["Hormozd", "Ahura Mazda — wisdom", "අහුර මස්ද — ප්‍රඥාව"], ["Bahman", "Good Mind", "යහපත් මනස"], ["Ordibehesht", "Best Truth / order", "උතුම් සත්‍යය"],
  ["Shahrivar", "Desirable Dominion", "යහපත් බලය"], ["Sepandarmaz", "Holy Devotion — the Earth", "පූජනීය භක්තිය — පොළොව"], ["Khordad", "Wholeness — water", "සම්පූර්ණත්වය — ජලය"],
  ["Amordad", "Immortality — plants", "අමරණීයත්වය — ශාක"], ["Dey-be-Azar", "the Creator (before Fire)", "මැවුම්කරු"], ["Azar", "Fire", "ගින්න"],
  ["Aban", "the Waters", "ජලය"], ["Khorshid", "the Sun", "සූර්යයා"], ["Mah", "the Moon", "චන්ද්‍රයා"],
  ["Tir", "Tishtrya, the rain-star", "වැසි තාරකාව"], ["Gosh", "the soul of cattle — care for creatures", "සතුන් රැකීම"], ["Dey-be-Mehr", "the Creator (before Mithra)", "මැවුම්කරු"],
  ["Mehr", "Mithra — covenant and friendship", "මිත්‍ර — ගිවිසුම හා මිත්‍රත්වය"], ["Sorush", "Obedience and prayer", "කීකරුකම හා යාච්ඤාව"], ["Rashn", "Justice", "යුක්තිය"],
  ["Farvardin", "the Fravashis — guardian spirits of the ancestors", "මුතුන්මිත්තන්ගේ ආරක්ෂක ආත්ම"], ["Bahram", "Victory", "ජයග්‍රහණය"], ["Ram", "Peace and joy", "සාමය හා සතුට"],
  ["Bad", "the Wind", "සුළඟ"], ["Dey-be-Din", "the Creator (before Religion)", "මැවුම්කරු"], ["Din", "Religion / conscience", "ආගම / හෘදය සාක්ෂිය"],
  ["Ard", "Ashi — blessings and reward", "ආශීර්වාද හා විපාක"], ["Ashtad", "Rectitude", "නිවැරදි බව"], ["Asman", "the Sky", "අහස"],
  ["Zamyad", "the Earth", "පොළොව"], ["Mantresepand", "the Holy Word", "පූජනීය වචනය"], ["Anaram", "Endless Light", "අනන්ත ආලෝකය"],
];
export const JMONTHS = ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"];

/** UTC moment of the March equinox of a Gregorian year. */
export const marchEquinox = (y: number) => Astronomy.Seasons(y).mar_equinox.date;
/** Gregorian UTC midnight (as a Date) of 1 Farvardin in Gregorian year y. */
export function nowruzDay(y: number) {
  const eq = marchEquinox(y);
  const local = new Date(eq.getTime() + IRAN_MS); // Iran clock time as UTC fields
  const day = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  return new Date(local.getUTCHours() < 12 ? day : day + DAY);
}
/** Jalali date for a civil date given as UTC-midnight milliseconds. */
export function jalali(dateUtcMidnight: number) {
  const gy = new Date(dateUtcMidnight).getUTCFullYear();
  let start = nowruzDay(gy).getTime(), jy = gy - 621;
  if (dateUtcMidnight < start) { start = nowruzDay(gy - 1).getTime(); jy--; }
  const doy = Math.round((dateUtcMidnight - start) / DAY); // 0-based
  const month = doy < 186 ? Math.floor(doy / 31) : 6 + Math.floor((doy - 186) / 30);
  const day = doy < 186 ? (doy % 31) + 1 : ((doy - 186) % 30) + 1;
  return { year: jy, month: month + 1, day };
}

function lonOf(body: "Jupiter" | "Saturn", d: Date) { return Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], d, true)).elon; }
const jsDiff = (d: Date) => ((lonOf("Jupiter", d) - lonOf("Saturn", d) + 540) % 360) - 180;
/** Great (Jupiter–Saturn) conjunctions in geocentric longitude between two dates (ignores retrograde triple passes within 120 days). */
export function greatConjunctions(from: Date, to: Date) {
  const out: { date: Date; lon: number }[] = [];
  const step = 20 * DAY;
  let t = from.getTime(), prev = jsDiff(from);
  while (t < to.getTime()) {
    const t2 = t + step, cur = jsDiff(new Date(t2));
    if (prev < 0 && cur >= 0 && cur - prev < 90) {
      let a = t, b = t2;
      for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (jsDiff(new Date(m)) < 0) a = m; else b = m; }
      const date = new Date((a + b) / 2);
      if (!out.length || date.getTime() - out[out.length - 1].date.getTime() > 400 * DAY) out.push({ date, lon: lonOf("Saturn", date) });
    }
    t = t2; prev = cur;
  }
  return out;
}
export const ELEMENT = [["Fire", "ගිනි"], ["Earth", "පෘථිවි"], ["Air", "වායු"], ["Water", "ජල"]] as const;

export function ascAt(utc: Date, lat: number, lon: number) {
  const ramc = ((Astronomy.SiderealTime(utc) * 15 + lon) * Math.PI) / 180;
  const eps = (Astronomy.e_tilt(Astronomy.MakeTime(utc)).tobl * Math.PI) / 180;
  return norm((Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan((lat * Math.PI) / 180) * Math.sin(eps))) * 180) / Math.PI);
}

export function persianChart(input: BirthInput) {
  const w = computeWestern(input);
  const [y, m, d] = input.date.split("-").map(Number);
  const j = jalali(Date.UTC(y, m - 1, d));
  const pos = Object.fromEntries(w.points.filter((p) => (SEVEN as string[]).includes(p.id)).map((p) => [p.id, p])) as Record<P7, (typeof w.points)[number]>;
  const day = norm(pos.Sun.lon - w.asc) > 180;
  const planets = SEVEN.map((id) => { const tags = dignities(id, pos[id].lon, day); return { id, lon: pos[id].lon, sign: pos[id].sign, house: pos[id].house, tags, score: dignityScore(tags) + ([1, 4, 7, 10].includes(pos[id].house) ? 2 : [6, 8, 12].includes(pos[id].house) ? -2 : 0) }; });
  const gcs = greatConjunctions(new Date(w.utc.getTime() - 22 * 365.25 * DAY), new Date(w.utc.getTime() + 22 * 365.25 * DAY));
  const before = [...gcs].reverse().find((g) => g.date < w.utc)!;
  const after = gcs.find((g) => g.date >= w.utc) ?? null;
  return { utc: w.utc, lat: input.lat, lon: input.lon, asc: w.asc, ascSign: w.ascSign, mc: w.mc, day, planets, jalali: j, zday: ZDAYS[j.day - 1], zmonth: ZDAYS[[19, 3, 6, 13, 7, 4, 16, 10, 9, 8, 2, 5][j.month - 1] - 1], gcBefore: { ...before, sign: Math.floor(before.lon / 30), element: Math.floor(before.lon / 30) % 4 }, gcAfter: after && { ...after, sign: Math.floor(after.lon / 30) }, birthYear: y };
}
export type PersianChart = ReturnType<typeof persianChart>;

/** The Nowruz (Aries ingress) chart of a year at the native's birthplace, read against the nativity. */
export function nowruzChart(c: PersianChart, year: number) {
  const eq = marchEquinox(year);
  const asc = ascAt(eq, c.lat, c.lon);
  const sign = Math.floor(asc / 30);
  const lord = DOMICILE[sign];
  return { equinox: eq, asc, sign, lord, natalHouse: ((sign - c.ascSign + 12) % 12) + 1, lordNatal: c.planets.find((p) => p.id === lord)! };
}
