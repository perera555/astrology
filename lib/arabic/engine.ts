// Arabic astrology layer: the Lot of Fortune and the Lot of the Absent (sahm al-ghayb — "the lot of the unseen and
// religion") exactly as al-Bīrūnī's Book of Instruction §475–476 computes them, and the fifteen Behenian fixed stars
// of the Hermetic/Arabic tradition with their Arabic names and Ptolemy's planetary natures (Tetrabiblos I.9).
// Star longitudes: Swiss Ephemeris sefstars.txt at J2000.0, precessed at 50.29"/yr (≈0.01° accuracy over a century).
import * as Astronomy from "astronomy-engine";
import { computeWestern } from "../western/engine";
import type { BirthInput } from "../astro/engine";
import { DOMICILE, SEVEN, dignities, dignityScore, type P7 } from "../hellenistic/engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

export interface Star { id: string; arabic: string; meaning: [string, string]; lon2000: number; lat: number; nature: P7[]; tone: -1 | 0 | 1 }
export const BEHENIAN: Star[] = [
  { id: "Algol", arabic: "Ra's al-Ghūl", meaning: ["the demon's head", "භූතයාගේ හිස"], lon2000: 56.1682, lat: 22.43, nature: ["Saturn", "Jupiter"], tone: -1 },
  { id: "Pleiades (Alcyone)", arabic: "al-Thurayyā", meaning: ["the little many", "කුඩා රැස"], lon2000: 59.9929, lat: 4.05, nature: ["Moon", "Mars"], tone: 0 },
  { id: "Aldebaran", arabic: "al-Dabarān", meaning: ["the follower", "අනුගාමිකයා"], lon2000: 69.7903, lat: -5.47, nature: ["Mars"], tone: 0 },
  { id: "Capella", arabic: "al-'Ayyūq", meaning: ["the goat star", "එළු තාරකාව"], lon2000: 81.86, lat: 22.87, nature: ["Mars", "Mercury"], tone: 0 },
  { id: "Sirius", arabic: "al-Shi'rā", meaning: ["the shining one", "දිලිසෙන්නා"], lon2000: 104.0853, lat: -39.61, nature: ["Jupiter", "Mars"], tone: 1 },
  { id: "Procyon", arabic: "al-Shi'rā al-Shāmiyya", meaning: ["the northern Sirius", "උතුරු සිරියස්"], lon2000: 115.7875, lat: -16.02, nature: ["Mercury", "Mars"], tone: 0 },
  { id: "Regulus", arabic: "Qalb al-Asad", meaning: ["the heart of the lion", "සිංහයාගේ හදවත"], lon2000: 149.829, lat: 0.46, nature: ["Mars", "Jupiter"], tone: 1 },
  { id: "Alkaid", arabic: "Qā'id banāt na'sh", meaning: ["leader of the mourners", "වැලපෙන්නන්ගේ නායකයා"], lon2000: 176.9316, lat: 54.38, nature: ["Mars"], tone: -1 },
  { id: "Algorab", arabic: "al-Ghurāb", meaning: ["the crow", "කපුටා"], lon2000: 193.4476, lat: -12.2, nature: ["Mars", "Saturn"], tone: -1 },
  { id: "Spica", arabic: "al-Simāk al-A'zal", meaning: ["the unarmed one", "නිරායුධයා"], lon2000: 203.8361, lat: -2.05, nature: ["Venus", "Mars"], tone: 1 },
  { id: "Arcturus", arabic: "al-Simāk al-Rāmiḥ", meaning: ["the lance-bearer", "හෙල්ල දරන්නා"], lon2000: 204.2282, lat: 30.73, nature: ["Jupiter", "Mars"], tone: 1 },
  { id: "Alphecca", arabic: "al-Fakka", meaning: ["the broken ring", "කැඩුණු මුද්ද"], lon2000: 222.2877, lat: 44.32, nature: ["Venus", "Mercury"], tone: 1 },
  { id: "Antares", arabic: "Qalb al-'Aqrab", meaning: ["the heart of the scorpion", "ගෝනුස්සාගේ හදවත"], lon2000: 249.7534, lat: -4.57, nature: ["Mars", "Jupiter"], tone: -1 },
  { id: "Vega", arabic: "al-Nasr al-Wāqi'", meaning: ["the swooping eagle", "පහතට පියාසර කරන රාජාලියා"], lon2000: 285.3003, lat: 61.73, nature: ["Venus", "Mercury"], tone: 1 },
  { id: "Deneb Algedi", arabic: "Dhanab al-Jady", meaning: ["the tail of the goat", "එළුවාගේ වලිගය"], lon2000: 323.5344, lat: -2.6, nature: ["Saturn", "Jupiter"], tone: -1 },
];
export const starLon = (s: Star, d: Date) => norm(s.lon2000 + ((d.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86400000)) * (50.29 / 3600));

export interface StarContact { star: Star; point: string; orb: number }

export function arabicChart(input: BirthInput) {
  const w = computeWestern(input);
  const pos = Object.fromEntries(w.points.filter((p) => (SEVEN as string[]).includes(p.id)).map((p) => [p.id, p])) as Record<P7, (typeof w.points)[number]>;
  const day = norm(pos.Sun.lon - w.asc) > 180;
  // al-Bīrūnī §475: Fortune = from Sun to Moon, cast from the Ascendant; nocturnal births interchange Sun and Moon.
  const fortune = norm(w.asc + (day ? pos.Moon.lon - pos.Sun.lon : pos.Sun.lon - pos.Moon.lon));
  const absent = norm(w.asc + (day ? pos.Sun.lon - pos.Moon.lon : pos.Moon.lon - pos.Sun.lon));
  const planets = SEVEN.map((id) => { const tags = dignities(id, pos[id].lon, day); return { id, lon: pos[id].lon, sign: pos[id].sign, house: pos[id].house, tags, score: dignityScore(tags) + ([1, 4, 7, 10].includes(pos[id].house) ? 2 : [6, 8, 12].includes(pos[id].house) ? -2 : 0) }; });
  const points: [string, number][] = [...planets.map((p) => [p.id, p.lon] as [string, number]), ["Asc", w.asc], ["MC", w.mc], ["Fortune", fortune], ["Absent", absent]];
  const contacts: StarContact[] = [];
  for (const s of BEHENIAN) { const sl = starLon(s, w.utc); for (const [pt, l] of points) { const o = sep(sl, l); if (o <= (pt === "Asc" || pt === "MC" ? 2 : 1.5)) contacts.push({ star: s, point: pt, orb: o }); } }
  contacts.sort((a, b) => a.orb - b.orb);
  const house = (lon: number) => ((Math.floor(lon / 30) - w.ascSign + 12) % 12) + 1;
  return { utc: w.utc, asc: w.asc, ascSign: w.ascSign, mc: w.mc, day, planets, fortune, absent, fortuneHouse: house(fortune), absentHouse: house(absent), fortuneLord: DOMICILE[Math.floor(fortune / 30)], absentLord: DOMICILE[Math.floor(absent / 30)], contacts, birthYear: Number(input.date.slice(0, 4)) };
}
export type ArabicChart = ReturnType<typeof arabicChart>;

export const slowLon = (body: "Jupiter" | "Saturn", d: Date) => Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], d, true)).elon;
/** Jupiter and Saturn transits (conjunction/opposition, orb 3°) over Fortune, the Absent lot and star-touched points during a year. */
export function lotTransits(c: ArabicChart, year: number) {
  const targets: [string, number][] = [["Fortune", c.fortune], ["Absent", c.absent], ...c.contacts.map((k) => [`${k.point} (on ${k.star.id})`, starLon(k.star, c.utc)] as [string, number])];
  const hits = new Map<string, { planet: "Jupiter" | "Saturn"; target: string; aspect: string }>();
  for (let m = 0; m < 12; m += 2) {
    const d = new Date(Date.UTC(year, m, 15));
    for (const planet of ["Jupiter", "Saturn"] as const) {
      const l = slowLon(planet, d);
      for (const [t, tl] of targets) {
        const s = sep(l, tl);
        if (s <= 3) hits.set(`${planet}-${t}-c`, { planet, target: t, aspect: "conjunction" });
        else if (Math.abs(s - 180) <= 3) hits.set(`${planet}-${t}-o`, { planet, target: t, aspect: "opposition" });
      }
    }
  }
  return [...hits.values()];
}
