import { SIGNS, type PlanetId } from "../astro/constants";
import type { Chart } from "../astro/engine";

/**
 * Jaimini astrology (Jaimini Upadesa Sutras; BPHS ch. 32–33; K. N. Rao's Chara Dasha).
 * - Chara karakas: 7-karaka scheme (Sun..Saturn) ranked by degrees within the sign.
 * - Karakamsa: navamsa sign of the Atmakaraka.
 * - Arudha padas with the standard exception (1st/7th from the house → take the 10th from there).
 * - Rashi drishti (sign aspects).
 * - Chara Dasha per K. N. Rao: order from the Lagna, direct when the 9th sign is odd-footed.
 * Co-lords: Scorpio = Mars/Ketu, Aquarius = Saturn/Rahu, stronger lord chosen by documented rules.
 */
export const KARAKA_NAMES: [string, string, string][] = [
  ["AK", "Atmakaraka (soul)", "ආත්ම කාරක (ආත්මය)"],
  ["AmK", "Amatyakaraka (career, advisers)", "අමාත්‍ය කාරක (රැකියාව, උපදේශකයින්)"],
  ["BK", "Bhratrikaraka (siblings, guru)", "භ්‍රාතෘ කාරක (සහෝදරයන්, ගුරු)"],
  ["MK", "Matrikaraka (mother)", "මාතෘ කාරක (මව)"],
  ["PK", "Putrakaraka (children)", "පුත්‍ර කාරක (දරුවන්)"],
  ["GK", "Gnatikaraka (rivals, illness)", "ඥාති කාරක (විරුද්ධවාදීන්, රෝග)"],
  ["DK", "Darakaraka (spouse)", "දාර කාරක (සහකරු)"],
];
const SEVEN: PlanetId[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const ODD_FOOTED = [0, 1, 2, 6, 7, 8]; // Aries, Taurus, Gemini, Libra, Scorpio, Sagittarius (savya)

export function charaKarakas(chart: Chart) {
  return [...SEVEN]
    .sort((a, b) => chart.planets[b].degInSign - chart.planets[a].degInSign)
    .map((id, i) => ({ id, code: KARAKA_NAMES[i][0], name: [KARAKA_NAMES[i][1], KARAKA_NAMES[i][2]] as [string, string], deg: chart.planets[id].degInSign }));
}

/** Planets (incl. nodes) in a sign. */
const occupants = (chart: Chart, sign: number) => (Object.keys(chart.planets) as PlanetId[]).filter((p) => chart.planets[p].sign === sign);

/** Lord of a sign for Jaimini, resolving the Scorpio and Aquarius co-lords. */
export function jaiminiLord(chart: Chart, sign: number): PlanetId {
  const pair: [PlanetId, PlanetId] | null = sign === 7 ? ["Mars", "Ketu"] : sign === 10 ? ["Saturn", "Rahu"] : null;
  if (!pair) return SIGNS[sign].lord as PlanetId;
  const [a, b] = pair;
  const aIn = chart.planets[a].sign === sign, bIn = chart.planets[b].sign === sign;
  // Rule 1: if one co-lord occupies the sign and the other does not, the other (outside) is taken.
  if (aIn && !bIn) return b;
  if (bIn && !aIn) return a;
  // Rule 2: the co-lord conjoined with more planets is stronger.
  const na = occupants(chart, chart.planets[a].sign).length, nb = occupants(chart, chart.planets[b].sign).length;
  if (na !== nb) return na > nb ? a : b;
  // Rule 3 (fallback): the co-lord with more degrees in its sign.
  return chart.planets[a].degInSign >= chart.planets[b].degInSign ? a : b;
}

/** Arudha pada of a house (1..12), as a sign index. */
export function arudha(chart: Chart, house: number): number {
  const hSign = (chart.lagna.sign + house - 1) % 12;
  const lordSign = chart.planets[jaiminiLord(chart, hSign)].sign;
  const dist = (lordSign - hSign + 12) % 12; // 0 = lord in the house
  let pada = (lordSign + dist) % 12;
  const fromHouse = (pada - hSign + 12) % 12;
  if (fromHouse === 0 || fromHouse === 6) pada = (pada + 9) % 12; // 10th from there
  return pada;
}

/** Rashi drishti: movable → fixed (not adjacent), fixed → movable (not adjacent), dual → other duals. */
export function signAspects(sign: number): number[] {
  const mod = sign % 3; // 0 movable, 1 fixed, 2 dual
  const out: number[] = [];
  for (let s = 0; s < 12; s++) {
    if (s === sign) continue;
    const m = s % 3;
    const adjacent = (s - sign + 12) % 12 === 1 || (sign - s + 12) % 12 === 1;
    if (mod === 0 && m === 1 && !adjacent) out.push(s);
    else if (mod === 1 && m === 0 && !adjacent) out.push(s);
    else if (mod === 2 && m === 2) out.push(s);
  }
  return out;
}

export interface CharaPeriod { sign: number; years: number; start: Date; end: Date }

/** K. N. Rao's Chara Dasha: first cycle of 12 signs from the birth moment. */
export function charaDasha(chart: Chart): { direct: boolean; periods: CharaPeriod[] } {
  const L = chart.lagna.sign;
  const direct = ODD_FOOTED.includes((L + 8) % 12);
  const YEAR = 365.2425 * 86400000;
  let t = chart.utc.getTime();
  const periods: CharaPeriod[] = [];
  for (let i = 0; i < 12; i++) {
    const sign = direct ? (L + i) % 12 : (L - i + 12) % 12;
    const lordSign = chart.planets[jaiminiLord(chart, sign)].sign;
    const count = ODD_FOOTED.includes(sign) ? ((lordSign - sign + 12) % 12) + 1 : ((sign - lordSign + 12) % 12) + 1;
    const years = count - 1 === 0 ? 12 : count - 1;
    periods.push({ sign, years, start: new Date(t), end: new Date(t + years * YEAR) });
    t += years * YEAR;
  }
  return { direct, periods };
}

export function jaimini(chart: Chart) {
  const karakas = charaKarakas(chart);
  const ak = karakas[0].id;
  const karakamsa = chart.planets[ak].navamsaSign;
  const padas = Array.from({ length: 12 }, (_, i) => ({ house: i + 1, sign: arudha(chart, i + 1) }));
  return {
    karakas,
    ak,
    dk: karakas[6].id,
    karakamsa,
    inKarakamsa: (Object.keys(chart.planets) as PlanetId[]).filter((p) => chart.planets[p].navamsaSign === karakamsa),
    arudhaLagna: padas[0].sign,
    upapada: padas[11].sign,
    padas,
    chara: charaDasha(chart),
  };
}

/** Planets in the Karakamsa (navamsa of AK) — BPHS ch. 33, paraphrased. */
export const KARAKAMSA_TEXT: Record<PlanetId, [string, string]> = {
  Sun: ["Service of the state or of powerful people; leadership.", "රාජ්‍ය සේවය හෝ බලවතුන්ගේ සේවය; නායකත්වය."],
  Moon: ["Enjoyment, public life and learning; a comfortable life when strong.", "සැප, මහජන ජීවිතය සහ අධ්‍යාපනය; ශක්තිමත් නම් සුඛිත ජීවිතයක්."],
  Mars: ["Work with fire, metals, weapons or machines; courage.", "ගින්න, ලෝහ, ආයුධ හෝ යන්ත්‍ර සමඟ වැඩ; ධෛර්යය."],
  Mercury: ["Trade, arts, crafts, writing and scholarship.", "වෙළඳාම, කලා, ශිල්ප, ලේඛනය සහ විද්වත් බව."],
  Jupiter: ["Good deeds, sacred knowledge, teaching and counsel.", "යහපත් ක්‍රියා, ශුද්ධ දැනුම, ඉගැන්වීම සහ උපදෙස්."],
  Venus: ["Government or official position, arts and comforts; long life of pleasures.", "රජයේ හෝ නිල තනතුරු, කලා සහ සැප."],
  Saturn: ["Work that follows the family's line; renown through steady effort.", "පවුලේ සම්ප්‍රදායට අනුව රැකියාව; නොකඩවා උත්සාහයෙන් කීර්තිය."],
  Rahu: ["Skill with machines, medicines or poisons; unconventional work.", "යන්ත්‍ර, ඖෂධ හෝ විෂ පිළිබඳ දක්ෂතා; සාම්ප්‍රදායික නොවන රැකියා."],
  Ketu: ["Spiritual inclination, detachment, subtle knowledge.", "අධ්‍යාත්මික නැඹුරුව, නොඇලීම, සියුම් දැනුම."],
};
