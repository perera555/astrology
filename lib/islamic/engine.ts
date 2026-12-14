// Islamic-era astronomy-astrology ('ilm al-nujūm, 9th–15th c.): the Hijri calendar (Umm al-Qurā via ICU),
// planetary days and unequal planetary hours from true sunrise/sunset (al-Bīrūnī, Book of Instruction), the 28 lunar
// mansions (manāzil al-qamar, equal 12°51'26" divisions from 0° Aries as in Picatrix / Ghāyat al-Ḥakīm, judgements
// as transmitted by Agrippa II.33), and the yearly solar revolution (taḥwīl sinī al-mawālīd) with its Moon's mansion.
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import type { P7 } from "../hellenistic/engine";

const DAY = 86400000;
export const HIJRI_MONTHS = ["Muḥarram", "Ṣafar", "Rabī' al-Awwal", "Rabī' al-Thānī", "Jumādā al-Ūlā", "Jumādā al-Ākhira", "Rajab", "Sha'bān", "Ramaḍān", "Shawwāl", "Dhū al-Qa'da", "Dhū al-Ḥijja"];
export const MANSIONS: { name: string; agrippa: string; en: string; si: string }[] = [
  { name: "al-Sharaṭān", agrippa: "Alnath", en: "causes discords and journeys", si: "අසමගිය හා ගමන් ඇති කරයි" },
  { name: "al-Buṭayn", agrippa: "Allothaim", en: "conduces to finding treasures and retaining captives", si: "නිධන් සොයා ගැනීමට හා රඳවා ගැනීමට උපකාරී" },
  { name: "al-Thurayyā", agrippa: "Achaomazon", en: "profitable to sailors, huntsmen and alchemists", si: "නාවිකයන්, දඩයක්කරුවන් හා රසායනඥයන්ට ලාභදායී" },
  { name: "al-Dabarān", agrippa: "Aldebaram", en: "hinders buildings, wells and mines; begets discord", si: "ගොඩනැගිලි, ළිං හා පතල්වලට බාධා; අසමගිය උපදවයි" },
  { name: "al-Haq'a", agrippa: "Alchatay", en: "helps the return from a journey and the instruction of scholars; gives health and goodwill", si: "ගමනකින් ආපසු ඒමට හා ශිෂ්‍යයන්ගේ ඉගෙනීමට උපකාරී; සෞඛ්‍යය හා සද්භාවය දෙයි" },
  { name: "al-Han'a", agrippa: "Alhanna", en: "conduces to hunting and to the revenge of princes; destroys harvests", si: "දඩයමට හා පාලකයන්ගේ පළිගැනීමට; අස්වැන්න විනාශ කරයි" },
  { name: "al-Dhirā'", agrippa: "Aldimiach", en: "confers gain and friendship; profitable to lovers", si: "ලාභය හා මිත්‍රත්වය දෙයි; පෙම්වතුන්ට ලාභදායී" },
  { name: "al-Nathra", agrippa: "Alnaza", en: "causes love, friendship and the company of fellow travellers", si: "ආදරය, මිත්‍රත්වය හා සහ-ගමන්කරුවන්ගේ ඇසුර ඇති කරයි" },
  { name: "al-Ṭarf", agrippa: "Archaam", en: "hinders harvests and travellers; puts discord between people", si: "අස්වැන්නට හා ගමන්කරුවන්ට බාධා; මිනිසුන් අතර අසමගිය" },
  { name: "al-Jabha", agrippa: "Algelioche", en: "strengthens buildings; yields love, benevolence and help against enemies", si: "ගොඩනැගිලි ශක්තිමත් කරයි; ආදරය, කරුණාව හා සතුරන්ට එරෙහි උපකාර" },
  { name: "al-Zubra", agrippa: "Azobra", en: "good for voyages and gain by merchandise", si: "මුහුදු ගමන් හා වෙළඳාමෙන් ලාභයට හොඳයි" },
  { name: "al-Ṣarfa", agrippa: "Alzarpha", en: "gives prosperity to harvests and plantations; hinders seamen", si: "අස්වැන්න හා වගාවන්ට සමෘද්ධිය; නාවිකයන්ට බාධා" },
  { name: "al-'Awwā'", agrippa: "Alhaire", en: "prevails for benevolence, gain, voyages and harvests", si: "කරුණාව, ලාභය, ගමන් හා අස්වැන්නට බලවත්" },
  { name: "al-Simāk", agrippa: "Achureth", en: "causes love between married people and cures the sick; hinders land journeys", si: "විවාහකයන් අතර ආදරය හා රෝගීන් සුව කරයි; ගොඩබිම් ගමන්වලට බාධා" },
  { name: "al-Ghafr", agrippa: "Agrapha", en: "profitable for finding treasures; hinders travellers", si: "නිධන් සොයා ගැනීමට ලාභදායී; ගමන්කරුවන්ට බාධා" },
  { name: "al-Zubānā", agrippa: "Azubene", en: "hinders journeys, wedlock, harvests and merchandise", si: "ගමන්, විවාහය, අස්වැන්න හා වෙළඳාමට බාධා" },
  { name: "al-Iklīl", agrippa: "Alchil", en: "betters a bad fortune, makes love durable, strengthens buildings", si: "නරක වාසනාව යහපත් කරයි, ආදරය කල් පවත්වයි, ගොඩනැගිලි ශක්තිමත් කරයි" },
  { name: "al-Qalb", agrippa: "Alchas", en: "causes discord and conspiracy; helps buildings", si: "අසමගිය හා කුමන්ත්‍රණ ඇති කරයි; ගොඩනැගිලිවලට උපකාරී" },
  { name: "al-Shawla", agrippa: "Allatha", en: "helps besieging and taking towns", si: "නගර වටලා ගැනීමට උපකාරී" },
  { name: "al-Na'ā'im", agrippa: "Abnahaya", en: "helps taming wild beasts; destroys the wealth of partnerships", si: "වන සතුන් හීලෑ කිරීමට උපකාරී; හවුල්කාරිත්වයේ ධනය විනාශ කරයි" },
  { name: "al-Balda", agrippa: "Abeda", en: "good for harvests, gain, buildings and travellers", si: "අස්වැන්න, ලාභය, ගොඩනැගිලි හා ගමන්කරුවන්ට හොඳයි" },
  { name: "Sa'd al-Dhābiḥ", agrippa: "Sadahacha", en: "helps escape and the curing of diseases", si: "ගැලවීමට හා රෝග සුව කිරීමට උපකාරී" },
  { name: "Sa'd Bula'", agrippa: "Zabadola", en: "makes for liberty and the health of the sick", si: "නිදහසට හා රෝගීන්ගේ සෞඛ්‍යයට උපකාරී" },
  { name: "Sa'd al-Su'ūd", agrippa: "Sadabath", en: "prevails for the benevolence of married folk and the victory of soldiers", si: "විවාහකයන්ගේ කරුණාවට හා සොල්දාදුවන්ගේ ජයට බලවත්" },
  { name: "Sa'd al-Akhbiya", agrippa: "Sadalabra", en: "helps revenge and destroys enemies; confirms buildings", si: "සතුරන් පරාජය කිරීමට උපකාරී; ගොඩනැගිලි තහවුරු කරයි" },
  { name: "al-Fargh al-Awwal", agrippa: "Alpharg", en: "makes for the union and love of people", si: "මිනිසුන්ගේ එකමුතුව හා ආදරයට උපකාරී" },
  { name: "al-Fargh al-Thānī", agrippa: "Alcharya", en: "increases harvests, revenues and gain; heals infirmities; hinders buildings", si: "අස්වැන්න, ආදායම හා ලාභය වැඩි කරයි; රෝග සුව කරයි; ගොඩනැගිලිවලට බාධා" },
  { name: "Baṭn al-Ḥūt", agrippa: "Albotham", en: "increases harvests and merchandise; secures travellers; causes loss of treasures", si: "අස්වැන්න හා වෙළඳාම වැඩි කරයි; ගමන්කරුවන් ආරක්ෂා කරයි; නිධන් අහිමි කරයි" },
];
export const mansionOf = (lon: number) => Math.floor((((lon % 360) + 360) % 360) / (360 / 28));

/** Day rulers Sunday…Saturday and the Chaldean sequence for planetary hours. */
const WEEKDAY: P7[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const CHALDEAN: P7[] = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"];

export function hijri(d: Date, timeZone: string) {
  const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(d);
  const g = (t: string) => Number(f.find((x) => x.type === t)?.value.replace(/\D/g, ""));
  return { year: g("year"), month: g("month"), day: g("day") };
}

/** Planetary day (sunrise to sunrise) and unequal planetary hour at a moment and place. */
export function planetaryHour(utc: Date, lat: number, lon: number) {
  const obs = new Astronomy.Observer(lat, lon, 0);
  const rise = (from: Date) => Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, from, 2)?.date ?? null;
  const set = (from: Date) => Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, from, 2)?.date ?? null;
  let r0 = rise(new Date(utc.getTime() - DAY));
  if (!r0) return null;
  // find the latest sunrise not after the birth moment
  for (let k = 0; k < 3; k++) { const nx = rise(new Date(r0.getTime() + 60000)); if (nx && nx <= utc) r0 = nx; else break; }
  const s0 = set(r0), r1 = rise(new Date(r0.getTime() + 60000));
  if (!s0 || !r1) return null;
  const lonOffsetMs = (lon / 15) * 3600000; // local mean time gives the civil weekday of the sunrise
  const weekday = new Date(r0.getTime() + lonOffsetMs).getUTCDay();
  const dayRuler = WEEKDAY[weekday];
  const isDay = utc < s0;
  const [a, b] = isDay ? [r0, s0] : [s0, r1];
  const idx = Math.min(11, Math.floor(((utc.getTime() - a.getTime()) / (b.getTime() - a.getTime())) * 12));
  const hourNo = (isDay ? 0 : 12) + idx; // 0..23 from sunrise
  const hourRuler = CHALDEAN[(CHALDEAN.indexOf(dayRuler) + hourNo) % 7];
  return { sunrise: r0, sunset: s0, nextSunrise: r1, weekday, dayRuler, isDay, hourNo: hourNo + 1, hourRuler, hourLengthMin: (b.getTime() - a.getTime()) / 12 / 60000 };
}

export function islamicChart(input: BirthInput) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const moon = Astronomy.EclipticGeoMoon(utc).lon;
  const sun = Astronomy.SunPosition(utc).elon;
  const ph = planetaryHour(utc, input.lat, input.lon);
  return { utc, lat: input.lat, lon: input.lon, tz: input.timezone, moon, sun, mansion: mansionOf(moon), hijri: hijri(utc, input.timezone), hour: ph, waxing: ((moon - sun + 360) % 360) < 180, birthYear: Number(input.date.slice(0, 4)) };
}
export type IslamicChart = ReturnType<typeof islamicChart>;

/** Solar revolution of a year: moment, the Moon's mansion, and the planetary day/hour at the birthplace. */
export function revolution(c: IslamicChart, year: number) {
  const t = Astronomy.SearchSunLongitude(c.sun, new Date(Date.UTC(year, c.utc.getUTCMonth(), c.utc.getUTCDate()) - 4 * DAY), 10)!.date;
  const moon = Astronomy.EclipticGeoMoon(t).lon;
  return { date: t, moon, mansion: mansionOf(moon), hijri: hijri(t, c.tz), hour: planetaryHour(t, c.lat, c.lon) };
}
