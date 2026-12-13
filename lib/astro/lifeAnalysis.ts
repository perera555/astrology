import { PLANETS, PLANET_IDS, type PlanetId } from "./constants";
import { houseFrom, lordOfHouse, type Chart, type Dignity } from "./engine";

/**
 * Life analysis in 20 categories. Every score is computed from explicit, listed chart factors
 * (house lord strength, karaka strength, occupants, Jupiter's aspect) — nothing is invented.
 * Text is [English, Sinhala].
 */
export interface LifeCategory {
  id: string;
  icon: string;
  name: [string, string];
  house: number;
  karakas: PlanetId[];
}

export const LIFE_CATEGORIES: LifeCategory[] = [
  { id: "self", icon: "🧍", name: ["Personality & body", "පෞරුෂය සහ ශරීරය"], house: 1, karakas: ["Sun"] },
  { id: "health", icon: "🩺", name: ["Health & immunity", "සෞඛ්‍යය සහ ප්‍රතිශක්තිය"], house: 6, karakas: ["Sun", "Mars"] },
  { id: "wealth", icon: "💰", name: ["Wealth & savings", "ධනය සහ ඉතිරිකිරීම්"], house: 2, karakas: ["Jupiter"] },
  { id: "speech", icon: "🗣️", name: ["Family & speech", "පවුල සහ කථනය"], house: 2, karakas: ["Mercury"] },
  { id: "siblings", icon: "👫", name: ["Siblings & courage", "සහෝදරයන් සහ ධෛර්යය"], house: 3, karakas: ["Mars"] },
  { id: "mother", icon: "🤱", name: ["Mother & home happiness", "මව සහ ගෘහ සතුට"], house: 4, karakas: ["Moon"] },
  { id: "property", icon: "🏠", name: ["Land, house & vehicles", "ඉඩම්, නිවාස සහ වාහන"], house: 4, karakas: ["Mars", "Venus"] },
  { id: "education", icon: "🎓", name: ["Education", "අධ්‍යාපනය"], house: 4, karakas: ["Mercury", "Jupiter"] },
  { id: "children", icon: "👶", name: ["Children", "දරුවන්"], house: 5, karakas: ["Jupiter"] },
  { id: "intellect", icon: "💡", name: ["Intelligence & creativity", "බුද්ධිය සහ නිර්මාණශීලිත්වය"], house: 5, karakas: ["Mercury"] },
  { id: "enemies", icon: "⚔️", name: ["Enemies, debts & disputes", "සතුරන්, ණය සහ ආරවුල්"], house: 6, karakas: ["Saturn", "Mars"] },
  { id: "marriage", icon: "💍", name: ["Marriage & spouse", "විවාහය සහ සහකරු"], house: 7, karakas: ["Venus"] },
  { id: "business", icon: "🤝", name: ["Partnerships & business", "හවුල් සහ ව්‍යාපාර"], house: 7, karakas: ["Mercury"] },
  { id: "longevity", icon: "⏳", name: ["Longevity & sudden events", "ආයුෂ සහ හදිසි සිදුවීම්"], house: 8, karakas: ["Saturn"] },
  { id: "fortune", icon: "🍀", name: ["Luck & religion", "වාසනාව සහ ආගම"], house: 9, karakas: ["Jupiter"] },
  { id: "father", icon: "👨", name: ["Father", "පියා"], house: 9, karakas: ["Sun"] },
  { id: "career", icon: "💼", name: ["Career & status", "රැකියාව සහ තත්ත්වය"], house: 10, karakas: ["Sun", "Saturn", "Mercury"] },
  { id: "gains", icon: "📈", name: ["Income, gains & friends", "ආදායම, ලාභ සහ මිතුරන්"], house: 11, karakas: ["Jupiter"] },
  { id: "foreign", icon: "✈️", name: ["Foreign travel & residence", "විදේශ ගමන් සහ පදිංචිය"], house: 12, karakas: ["Rahu", "Saturn"] },
  { id: "spiritual", icon: "🕉️", name: ["Spirituality & liberation", "අධ්‍යාත්මිකත්වය සහ මෝක්ෂය"], house: 12, karakas: ["Ketu", "Jupiter"] },
];

const DIG_BASE: Record<Dignity, number> = { Exalted: 100, "Own sign": 85, Friendly: 70, Neutral: 55, Enemy: 40, Debilitated: 20 };
const BENEFIC = new Set<PlanetId>(["Jupiter", "Venus", "Mercury", "Moon"]);
const UPACHAYA = [3, 6, 10, 11]; // houses where malefics do well

/** Same rule set as the Planet Strength panel (dignity + house + combust + retrograde). */
export function strengthOf(chart: Chart, id: PlanetId): number {
  const p = chart.planets[id];
  let s = DIG_BASE[p.dignity];
  if ([1, 4, 5, 7, 9, 10].includes(p.house)) s += 10;
  if ([6, 8, 12].includes(p.house)) s -= 10;
  if (p.combust) s -= 15;
  if (p.retrograde && !["Rahu", "Ketu", "Sun", "Moon"].includes(id)) s += 5;
  return Math.max(5, Math.min(100, s));
}

export interface LifeFactor { text: [string, string]; effect: number }
export interface LifePeriod { lord: PlanetId; sub: PlanetId; start: Date; end: Date }
export interface LifeResult {
  cat: LifeCategory;
  score: number; // 0..100
  stars: number; // 1..5
  lord: PlanetId;
  factors: LifeFactor[];
  periods: LifePeriod[];
}

const SI_PL = (id: PlanetId) => PLANETS[id].sinhala;

export function lifeAnalysis(chart: Chart, ref = new Date(), spanYears = 10): LifeResult[] {
  const L = chart.lagna.sign;
  const from = new Date(ref.getTime() - spanYears * 365.25 * 864e5);
  const to = new Date(ref.getTime() + spanYears * 365.25 * 864e5);

  return LIFE_CATEGORIES.map((cat) => {
    const houseSign = (L + cat.house - 1) % 12;
    const lord = lordOfHouse(L, cat.house);
    const factors: LifeFactor[] = [];

    const ls = strengthOf(chart, lord);
    const lp = chart.planets[lord];
    factors.push({
      effect: (ls - 55) / 3,
      text: [
        `House ${cat.house} lord ${lord} is ${lp.dignity.toLowerCase()} in house ${lp.house} — strength ${ls}%.`,
        `${cat.house} වන භාවාධිපති ${SI_PL(lord)} ${lp.house} වන භාවයේ — බලය ${ls}%.`,
      ],
    });

    const ks = cat.karakas.map((k) => strengthOf(chart, k));
    const kAvg = Math.round(ks.reduce((a, b) => a + b, 0) / ks.length);
    factors.push({
      effect: (kAvg - 55) / 4,
      text: [
        `Karaka ${cat.karakas.join(", ")}: average strength ${kAvg}%.`,
        `කාරක ${cat.karakas.map(SI_PL).join(", ")}: සාමාන්‍ය බලය ${kAvg}%.`,
      ],
    });

    const occupants = PLANET_IDS.filter((id) => chart.planets[id].house === cat.house);
    for (const o of occupants) {
      const good = BENEFIC.has(o) || UPACHAYA.includes(cat.house);
      factors.push({
        effect: good ? 6 : -6,
        text: [
          `${o} sits in house ${cat.house} — ${good ? "supports" : "pressures"} this area.`,
          `${SI_PL(o)} ${cat.house} වන භාවයේ — ${good ? "මෙම ක්ෂේත්‍රයට සහාය වේ" : "මෙම ක්ෂේත්‍රයට පීඩනයක්"}.`,
        ],
      });
    }

    const jh = houseFrom(chart.planets.Jupiter.sign, houseSign);
    if ([5, 7, 9].includes(jh)) {
      factors.push({ effect: 7, text: ["Jupiter aspects this house — protection and growth.", "ගුරු මෙම භාවය දෘෂ්ටි කරයි — ආරක්ෂාව සහ වර්ධනය."] });
    }
    const sh = houseFrom(chart.planets.Saturn.sign, houseSign);
    if ([3, 7, 10].includes(sh) && !UPACHAYA.includes(cat.house)) {
      factors.push({ effect: -5, text: ["Saturn aspects this house — delays, results come slowly.", "සෙනසුරු මෙම භාවය දෘෂ්ටි කරයි — ප්‍රමාද, ප්‍රතිඵල සෙමින්."] });
    }

    const score = Math.round(Math.max(0, Math.min(100, 55 + factors.reduce((a, f) => a + f.effect, 0))));
    const stars = Math.max(1, Math.min(5, Math.round(score / 20)));

    const related = new Set<PlanetId>([lord, ...cat.karakas, ...occupants]);
    const periods: LifePeriod[] = [];
    for (const md of chart.dashas) {
      for (const s of md.sub) {
        if (s.end < from || s.start > to) continue;
        if (related.has(md.lord) && related.has(s.lord)) periods.push({ lord: md.lord, sub: s.lord, start: s.start, end: s.end });
      }
    }
    return { cat, score, stars, lord, factors, periods };
  });
}
