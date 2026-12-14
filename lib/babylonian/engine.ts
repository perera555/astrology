// Babylonian astrology (Late Babylonian period, c. 500–100 BCE; the earliest birth horoscopes c. 410 BCE):
// a SIDEREAL zodiac of twelve 30° signs with Akkadian/Sumerian names, the planets as stars of the gods
// (Šamaš, Sîn, Marduk, Ištar, Ninurta, Nabû, Nergal), planetary visibility at birth, the dodecatemoria
// ("micro-zodiac" of 2½° parts) and eclipses — the great omens of Enūma Anu Enlil.
// Zodiac: P. Huber's Babylonian ayanamsa (Swiss Ephemeris SE_SIDM_BABYL_HUBER): 24.73362° at 2000-01-01 0h UT,
// +0.0139687°/yr (matches Swiss Ephemeris to < 0.001° for 1900–2050).
// Visibility uses simple elongation thresholds (approximate arcus visionis) — an approximation, not a full
// heliacal-visibility model. This is a reconstructed historical system.
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import type { P7 } from "../hellenistic/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const YEAR = 365.25 * 86400000;
export const ayanamsaHuber = (d: Date) => 24.73362 + ((d.getTime() - Date.UTC(2000, 0, 1)) / YEAR) * 0.0139687;

export const BAB_SIGNS: { akk: string; en: string; si: string; mod: string }[] = [
  { akk: "LU.ḪUN.GA", en: "the Hired Man", si: "කුලී මිනිසා", mod: "Aries" },
  { akk: "GU4.AN.NA", en: "the Bull of Heaven", si: "ස්වර්ගයේ ගවයා", mod: "Taurus" },
  { akk: "MAŠ.TAB.BA.GAL.GAL", en: "the Great Twins", si: "මහා නිවුන්නු", mod: "Gemini" },
  { akk: "AL.LUL", en: "the Crab", si: "කකුළුවා", mod: "Cancer" },
  { akk: "UR.GU.LA", en: "the Lion", si: "සිංහයා", mod: "Leo" },
  { akk: "AB.SÍN", en: "the Furrow", si: "සීසාන ලද පොළොව", mod: "Virgo" },
  { akk: "ZI.BA.AN.NA", en: "the Scales", si: "තරාදිය", mod: "Libra" },
  { akk: "GÍR.TAB", en: "the Scorpion", si: "ගෝනුස්සා", mod: "Scorpio" },
  { akk: "PA.BIL.SAG", en: "Pabilsag (the archer god)", si: "පබිල්සග් (දුනුවායා)", mod: "Sagittarius" },
  { akk: "SUḪUR.MAŠ", en: "the Goat-Fish", si: "එළු-මාළුවා", mod: "Capricorn" },
  { akk: "GU.LA", en: "the Great One", si: "මහා තැනැත්තා", mod: "Aquarius" },
  { akk: "KUN.MEŠ", en: "the Tails", si: "වලිග", mod: "Pisces" },
];
export const GODS: Record<P7, { god: string; en: string; si: string; tone: -1 | 0 | 1; arcus: number }> = {
  Sun: { god: "Šamaš", en: "god of justice and truth", si: "යුක්තිය හා සත්‍යයේ දෙවියා", tone: 0, arcus: 0 },
  Moon: { god: "Sîn", en: "the Moon god, lord of the calendar and wisdom", si: "චන්ද්‍ර දෙවියා, දින දර්ශනයේ හා ප්‍රඥාවේ අධිපති", tone: 0, arcus: 0 },
  Jupiter: { god: "Marduk", en: "king of the gods — kingship and prosperity", si: "දෙවිවරුන්ගේ රජු — රාජත්වය හා සමෘද්ධිය", tone: 1, arcus: 10 },
  Venus: { god: "Ištar", en: "goddess of love and war", si: "ආදරයේ හා යුද්ධයේ දේවිය", tone: 1, arcus: 6 },
  Saturn: { god: "Ninurta (Kayyamānu, 'the steady one')", en: "the steady star — endurance and justice", si: "ස්ථාවර තාරකාව — ඉවසීම හා යුක්තිය", tone: -1, arcus: 12 },
  Mercury: { god: "Nabû", en: "god of scribes and wisdom", si: "ලේඛකයන්ගේ හා ප්‍රඥාවේ දෙවියා", tone: 0, arcus: 12 },
  Mars: { god: "Nergal", en: "god of plague, war and the underworld", si: "වසංගත, යුද්ධ හා පාතාලයේ දෙවියා", tone: -1, arcus: 15 },
};
const SEVEN: P7[] = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"];

function tropical(body: P7, date: Date) {
  if (body === "Sun") return Astronomy.SunPosition(date).elon;
  if (body === "Moon") return Astronomy.EclipticGeoMoon(date).lon;
  return Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], date, true)).elon;
}
export const sidereal = (body: P7, d: Date) => norm(tropical(body, d) - ayanamsaHuber(d));
/** Dodecatemorion: each sign split into twelve 2½° parts, assigned to the signs in order from the sign itself. */
export const dodecatemorion = (lon: number) => norm(Math.floor(lon / 30) * 30 + (lon % 30) * 12);

export interface Eclipse { kind: "lunar" | "solar"; type: string; date: Date; lon: number; sign: number }
/** Lunar and global solar eclipses between two dates, with the Babylonian sidereal position of the eclipsed light. */
export function eclipses(from: Date, to: Date): Eclipse[] {
  const out: Eclipse[] = [];
  let l = Astronomy.SearchLunarEclipse(from);
  while (l.peak.date < to) {
    const lon = sidereal("Moon", l.peak.date);
    out.push({ kind: "lunar", type: l.kind, date: l.peak.date, lon, sign: Math.floor(lon / 30) });
    l = Astronomy.NextLunarEclipse(l.peak);
  }
  let s = Astronomy.SearchGlobalSolarEclipse(from);
  while (s.peak.date < to) {
    const lon = sidereal("Sun", s.peak.date);
    out.push({ kind: "solar", type: s.kind, date: s.peak.date, lon, sign: Math.floor(lon / 30) });
    s = Astronomy.NextGlobalSolarEclipse(s.peak);
  }
  return out.sort((a, b) => +a.date - +b.date);
}

export function babylonianChart(input: BirthInput) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const sun = tropical("Sun", utc);
  const planets = SEVEN.map((id) => {
    const lon = sidereal(id, utc);
    const elong = id === "Sun" ? 0 : sep(tropical(id, utc), sun);
    const visible = id === "Sun" || id === "Moon" ? true : elong > GODS[id].arcus;
    const morning = id !== "Sun" && id !== "Moon" && norm(tropical(id, utc) - sun) > 180;
    return { id, lon, sign: Math.floor(lon / 30), deg: lon % 30, elong, visible, morning, dodec: Math.floor(dodecatemorion(lon) / 30) };
  });
  const moonAge = norm(tropical("Moon", utc) - sun) / (360 / 29.530589);
  const around = eclipses(new Date(utc.getTime() - 0.5 * YEAR), new Date(utc.getTime() + 0.5 * YEAR));
  return { utc, planets, moonAge, waxing: moonAge < 14.77, ayanamsa: ayanamsaHuber(utc), birthEclipses: around, birthYear: Number(input.date.slice(0, 4)) };
}
export type BabylonianChart = ReturnType<typeof babylonianChart>;
