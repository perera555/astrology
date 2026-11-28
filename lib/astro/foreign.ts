// Foreign travel / PR (permanent residence) — whether, which direction/country, and when.
import type { PlanetId } from "./constants";
import { houseFrom, lordOfHouse, type Chart } from "./engine";
import { favourablePeriods } from "./nadi";
import { ord } from "./readings";

export type Direction = "East" | "South" | "West" | "North";
/** Vedic sign directions: Mesha east, Vrishabha south, Mithuna west, Kataka north, repeating. */
export const signDirection = (sign: number): Direction => (["East", "South", "West", "North"] as const)[sign % 4];

export const DIRECTION_COUNTRIES: Record<Direction, string> = {
  East: "Malaysia, Singapore, Japan, South Korea and East Asia",
  South: "Australia, New Zealand and the Maldives",
  West: "the Middle East (Dubai, Qatar, Kuwait, Saudi Arabia), Europe and the United Kingdom",
  North: "India, Canada, Northern Europe and Russia",
};

export const PLANET_COUNTRIES: Partial<Record<PlanetId, string>> = {
  Rahu: "Western countries — USA, UK, Canada and Europe (Rahu rules far-away foreign lands)",
  Saturn: "cold or hard-working countries — Canada, Northern Europe, and labour opportunities in the Middle East",
  Jupiter: "countries known for education and good life — Australia, New Zealand, UK and Canada",
  Venus: "Europe (Italy, France), the Middle East and countries of beauty and comfort",
  Mars: "hot or desert countries — the Middle East — and technical, engineering or defence work abroad",
  Mercury: "business and IT hubs — Singapore, Dubai, the USA",
  Moon: "coastal and island countries — Australia, New Zealand, Maldives, Japan",
  Sun: "government or official postings — capital cities, diplomatic or state jobs abroad",
  Ketu: "spiritual or unusual destinations — India, Japan, Nordic countries",
};

export function foreignReading(chart: Chart) {
  const p = chart.planets;
  const L = chart.lagna.sign;
  const l12 = lordOfHouse(L, 12), l9 = lordOfHouse(L, 9), l4 = lordOfHouse(L, 4), l7 = lordOfHouse(L, 7);
  const factors: { good: boolean; text: string }[] = [];
  let score = 0;
  const add = (pts: number, text: string) => { score += pts; factors.push({ good: pts > 0, text }); };

  if ([12, 9, 7, 3].includes(p[l12].house)) add(2, `The 12th lord ${l12} sits in the ${ord(p[l12].house)} house — a classic sign of living abroad.`);
  if ([12, 9, 7, 4].includes(p.Rahu.house)) add(2, `Rahu in the ${ord(p.Rahu.house)} house strongly connects you to foreign lands.`);
  if (p.Moon.house === 12 || houseFrom(p.Moon.sign, p.Rahu.sign) === 1) add(1.5, "The Moon is linked to the 12th house or Rahu — the mind is drawn to foreign places.");
  if ([12, 6, 8].includes(p[l4].house)) add(2, `The 4th lord ${l4} (homeland) is in the ${ord(p[l4].house)} house — residence away from the birthplace (PR indication).`);
  const malefics4 = (["Saturn", "Rahu", "Ketu", "Mars"] as PlanetId[]).filter((id) => p[id].house === 4);
  if (malefics4.length) add(1.5, `${malefics4.join(", ")} in the 4th house loosens ties with the homeland.`);
  if (p[l9].house === 12 || p[l12].house === 9) add(1.5, "An exchange between the 9th and 12th houses gives long journeys and settlement abroad.");
  if (p[l7].house === 12 || p.Venus.house === 12) add(1, "The 7th lord / Venus in the 12th — the spouse or marriage may take you abroad.");
  const movable = Object.values(p).filter((x) => x.sign % 3 === 0).length;
  if (movable >= 5) add(1, `${movable} planets in movable (chara) signs — a life of travel and relocation.`);
  if (p.Saturn.house === 12) add(1, "Saturn in the 12th — long-term stay or work in a foreign country.");
  if (score === 0) add(-1, "No strong foreign-settlement combinations — travel is more likely to be short-term.");

  const verdict = score >= 5 ? "Strong chance of PR / permanent settlement abroad" : score >= 3 ? "Good chance of working or living abroad" : score >= 1 ? "Foreign travel likely; permanent settlement needs effort" : "Mostly short trips; you are likely to stay close to home";

  const dir12 = signDirection((L + 11) % 12);
  const dir9 = signDirection((L + 8) % 12);
  const lordDir = signDirection(p[l12].sign);
  const strongest: PlanetId = p.Rahu.house === 12 || p.Rahu.house === 9 ? "Rahu" : l12;
  const countries = [`Direction ${dir12} (12th house): ${DIRECTION_COUNTRIES[dir12]}.`];
  if (lordDir !== dir12) countries.push(`Direction ${lordDir} (where the 12th lord sits): ${DIRECTION_COUNTRIES[lordDir]}.`);
  if (dir9 !== dir12 && dir9 !== lordDir) countries.push(`Direction ${dir9} (9th house, long journeys): ${DIRECTION_COUNTRIES[dir9]}.`);
  if (PLANET_COUNTRIES[strongest]) countries.push(`${strongest} is the key planet, favouring ${PLANET_COUNTRIES[strongest]}.`);

  const periods = favourablePeriods(chart, [...new Set<PlanetId>(["Rahu", l12, l9, l4])], 16, 70);
  const now = new Date();
  const next = periods.find((x) => x.end > now);
  return { score, verdict, factors, countries, periods, next, direction: dir12 };
}
