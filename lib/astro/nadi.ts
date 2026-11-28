// Nadi-style reading based on Bhrigu Nandi Nadi (BNN) principles and the traditional Kandam (chapter) structure.
// Real Nadi readings are done from palm-leaf manuscripts located via the thumb impression;
// this module derives an equivalent chapter-wise reading from the birth chart.
import { HOUSES, NAKSHATRAS, PLANETS, REMEDIES, SIGNS, type PlanetId } from "./constants";
import { houseFrom, lordOfHouse, type Chart } from "./engine";
import { ord, PLANET_IN_HOUSE } from "./readings";

/** In BNN a planet is "connected" to another if it is in the same sign, 2nd, 12th, 5th, 9th or 7th from it. */
export function connectedTo(chart: Chart, base: PlanetId): { id: PlanetId; relation: string }[] {
  const out: { id: PlanetId; relation: string }[] = [];
  const b = chart.planets[base].sign;
  for (const p of Object.values(chart.planets)) {
    if (p.id === base) continue;
    const h = houseFrom(b, p.sign);
    const rel =
      h === 1 ? "conjunct" : h === 2 ? "in front (2nd)" : h === 12 ? "behind (12th)" : h === 5 || h === 9 ? "in trine" : h === 7 ? "opposite" : null;
    if (rel) out.push({ id: p.id, relation: rel });
  }
  return out;
}

// Combination texts: [significator][connecting planet]
const COMBO: Record<string, Partial<Record<PlanetId, string>>> = {
  career: {
    Sun: "work linked to government, administration, authority or the father's line",
    Moon: "work involving the public, travel, liquids, food, nursing or frequent changes",
    Mars: "technical, engineering, land, police, defence, sports or surgical work",
    Mercury: "business, accounts, banking, IT, writing, teaching or trade",
    Jupiter: "respected advisory work — teaching, law, finance, religion or management",
    Venus: "arts, fashion, beauty, hospitality, vehicles, finance or luxury goods",
    Rahu: "foreign companies, technology, aviation, electronics or unconventional fields",
    Ketu: "research, spiritual work, computing, medicine or breaks and changes in career",
  },
  marriage: {
    Sun: "a spouse from a respected, dignified family; ego balance is needed",
    Moon: "an emotional, caring spouse; attachment to the family home",
    Mars: "a passionate, energetic relationship; patience prevents quarrels",
    Mercury: "a youthful, intelligent and talkative spouse; friendship-based marriage",
    Jupiter: "a virtuous, religious and wise spouse; marriage blessed by elders",
    Venus: "a beautiful, loving and artistic partnership",
    Saturn: "marriage after some delay or with a mature, responsible partner; a lasting bond",
    Rahu: "a spouse of different culture, caste or country; an unconventional marriage",
    Ketu: "spiritual detachment within marriage — conscious nurturing is needed",
  },
  self: {
    Sun: "strong self-respect, connection to authority and the father",
    Moon: "a kind, emotional and popular nature",
    Mars: "courage, technical skill and enterprising nature",
    Mercury: "intelligence, wit and business sense",
    Venus: "artistic taste and pleasure in comforts",
    Saturn: "responsibility, hard work and steady karma",
    Rahu: "large ambitions and foreign or unusual influences",
    Ketu: "spiritual depth and detachment from material life",
  },
  father: {
    Moon: "the father is caring and emotionally close", Mars: "the father is bold, perhaps technical or connected to land",
    Mercury: "the father is intelligent, perhaps in business", Jupiter: "the father is respected and religious",
    Venus: "the father enjoys comforts and arts", Saturn: "the father worked hard and faced responsibilities",
    Rahu: "the father has foreign or unusual connections", Ketu: "the father is spiritual or distant at times",
  },
  mother: {
    Sun: "the mother is dignified and strong-willed", Mars: "the mother is courageous and active",
    Mercury: "the mother is clever and talkative", Jupiter: "the mother is pious and wise",
    Venus: "the mother is graceful and artistic", Saturn: "the mother is disciplined and hardworking",
    Rahu: "the mother has unusual or foreign ties", Ketu: "the mother is spiritual and devoted",
  },
};

function comboText(chart: Chart, base: PlanetId, key: keyof typeof COMBO) {
  const conn = connectedTo(chart, base);
  const parts = conn.map((c) => COMBO[key][c.id]).filter(Boolean) as string[];
  return { conn, parts };
}

export interface ThumbPattern {
  id: string;
  name: string;
  tamil: string;
  meaning: string;
}

export const THUMB_PATTERNS: ThumbPattern[] = [
  { id: "shankha", name: "Loop (Shankha / conch)", tamil: "Sangu", meaning: "A flowing loop — adaptable, sociable and harmonious. You go with the flow and work well with people. Nadi texts link the conch to fame and sacred speech." },
  { id: "chakra", name: "Whorl (Chakra / wheel)", tamil: "Chakram", meaning: "Concentric circles — independent, determined and individualistic. A sign of strong will and leadership, often linked to royal (Vishnu) protection." },
  { id: "arch", name: "Arch (Parvata / mountain)", tamil: "Malai", meaning: "A tented arch — practical, reliable and grounded. Steady effort and material stability; slower to open up but loyal." },
  { id: "double", name: "Double loop (Twin / Yugma)", tamil: "Iratai", meaning: "Two interlocking loops — sees both sides, diplomatic but sometimes indecisive. Good for counselling and mediation." },
  { id: "peacock", name: "Peacock's eye (Mayura)", tamil: "Mayil", meaning: "A loop with an inner whorl — highly lucky, protected and artistic; a rare and auspicious impression." },
  { id: "unknown", name: "I'm not sure", tamil: "—", meaning: "No problem. In Nadi tradition the thumb only locates the leaf bundle; your chapter readings below are calculated from your birth chart." },
];

export interface NadiTopic {
  id: string;
  name: string;
  icon: string;
  kandams: number[];
  periodPlanets: (chart: Chart) => PlanetId[];
  periodLabel: string;
}

export const NADI_TOPICS: NadiTopic[] = [
  { id: "all", name: "Whole Life", icon: "🌟", kandams: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], periodPlanets: (c) => [lordOfHouse(c.lagna.sign, 9), lordOfHouse(c.lagna.sign, 10), lordOfHouse(c.lagna.sign, 11)], periodLabel: "Most fortunate periods" },
  { id: "marriage", name: "Marriage & Love", icon: "💍", kandams: [7, 2, 5, 11], periodPlanets: (c) => [c.input.gender === "female" ? "Mars" : "Venus", lordOfHouse(c.lagna.sign, 7), lordOfHouse(c.lagna.sign, 2)], periodLabel: "Likely marriage periods" },
  { id: "career", name: "Job & Career", icon: "💼", kandams: [10, 6, 2, 11], periodPlanets: (c) => ["Saturn", lordOfHouse(c.lagna.sign, 10), lordOfHouse(c.lagna.sign, 6)], periodLabel: "Job, promotion & career-change periods" },
  { id: "money", name: "Money & Wealth", icon: "💰", kandams: [2, 11, 12], periodPlanets: (c) => ["Jupiter", lordOfHouse(c.lagna.sign, 2), lordOfHouse(c.lagna.sign, 11)], periodLabel: "Wealth-building periods" },
  { id: "health", name: "Health", icon: "🩺", kandams: [1, 6, 8, 13], periodPlanets: (c) => [lordOfHouse(c.lagna.sign, 1), "Sun"], periodLabel: "Periods of strong vitality" },
  { id: "family", name: "Family & Children", icon: "👨‍👩‍👧", kandams: [4, 5, 9, 3], periodPlanets: (c) => ["Jupiter", lordOfHouse(c.lagna.sign, 5)], periodLabel: "Periods favourable for children & family" },
  { id: "education", name: "Education", icon: "🎓", kandams: [2, 4, 5, 9], periodPlanets: (c) => ["Mercury", lordOfHouse(c.lagna.sign, 4), lordOfHouse(c.lagna.sign, 5)], periodLabel: "Periods favourable for study" },
  { id: "foreign", name: "Foreign Travel", icon: "✈️", kandams: [12, 9, 3], periodPlanets: (c) => ["Rahu", lordOfHouse(c.lagna.sign, 12), lordOfHouse(c.lagna.sign, 9)], periodLabel: "Likely periods for going abroad" },
  { id: "remedies", name: "Remedies (Pariharam)", icon: "🪔", kandams: [13, 14], periodPlanets: () => [], periodLabel: "" },
];

/** Antardasha periods ruled by the given planets (either as maha- or sub-lord) within an age range. */
export function favourablePeriods(chart: Chart, planets: PlanetId[], fromAge = 18, toAge = 70) {
  const birth = chart.utc.getTime();
  const yr = 365.2425 * 86400000;
  const set = new Set(planets);
  const out: { md: PlanetId; ad: PlanetId; start: Date; end: Date; age: number; strong: boolean }[] = [];
  for (const md of chart.dashas) {
    for (const ad of md.sub) {
      const age = (ad.start.getTime() - birth) / yr;
      if (age < fromAge || age > toAge) continue;
      const hit = set.has(md.lord) || set.has(ad.lord);
      if (hit) out.push({ md: md.lord, ad: ad.lord, start: ad.start, end: ad.end, age, strong: set.has(md.lord) && set.has(ad.lord) });
    }
  }
  return out.filter((p) => set.has(p.ad)).slice(0, 12);
}

export interface Kandam {
  n: number;
  title: string;
  subtitle: string;
  paragraphs: string[];
}

function houseSummary(chart: Chart, h: number) {
  const L = chart.lagna.sign;
  const sign = SIGNS[(L + h - 1) % 12];
  const lord = lordOfHouse(L, h);
  const lp = chart.planets[lord];
  const occupants = Object.values(chart.planets).filter((p) => p.house === h);
  const strength =
    lp.dignity === "Exalted" || lp.dignity === "Own sign"
      ? "strong"
      : lp.dignity === "Debilitated" || [6, 8, 12].includes(lp.house)
        ? "under pressure"
        : "moderately placed";
  const occ = occupants.length
    ? `${occupants.map((o) => o.id).join(", ")} ${occupants.length > 1 ? "occupy" : "occupies"} this house: ${occupants.map((o) => PLANET_IN_HOUSE[o.id][h - 1]).join(" ")}`
    : `No planets occupy this house, so its results depend mainly on its lord.`;
  return `The ${ord(h)} house is ${sign.sanskrit} (${sign.name}), ruled by ${lord}, which sits in the ${ord(lp.house)} house (${HOUSES[lp.house - 1].short}) and is ${strength}. ${occ}`;
}

export function buildNadiReading(chart: Chart): Kandam[] {
  const p = chart.planets;
  const g = chart.input.gender;
  const selfKaraka: PlanetId = g === "female" ? "Venus" : "Jupiter";
  const spouseKaraka: PlanetId = g === "female" ? "Mars" : "Venus";
  const moonNk = NAKSHATRAS[p.Moon.nakshatra];
  const lagna = SIGNS[chart.lagna.sign];

  const self = comboText(chart, selfKaraka, "self");
  const career = comboText(chart, "Saturn", "career");
  const marriage = comboText(chart, spouseKaraka, "marriage");
  const father = comboText(chart, "Sun", "father");
  const mother = comboText(chart, "Moon", "mother");

  const weak = (Object.keys(p) as PlanetId[]).filter(
    (id) => p[id].dignity === "Debilitated" || p[id].combust || ([6, 8, 12].includes(p[id].house) && id !== "Rahu" && id !== "Ketu"),
  );

  const k: Kandam[] = [
    {
      n: 1, title: "Pothu Kandam", subtitle: "General life overview",
      paragraphs: [
        `This leaf belongs to a ${g === "female" ? "lady" : g === "male" ? "gentleman" : "person"} born with ${lagna.sanskrit} lagna and the Moon in ${moonNk.name} nakshatra (${moonNk.sinhala}), pada ${p.Moon.pada}, ruled by ${moonNk.lord}. The presiding deity is ${moonNk.deity}; the symbol is the ${moonNk.symbol.toLowerCase()}.`,
        `Your Nadi type is ${moonNk.nadi} and your gana is ${moonNk.gana}, with the ${moonNk.yoni.toLowerCase()} yoni — these are used in marriage matching and Ayurvedic constitution.`,
        `In Bhrigu Nandi Nadi, ${selfKaraka} represents the native (${g === "female" ? "for ladies Venus is used" : "for gents Jupiter is used"}). Your ${selfKaraka} is in ${SIGNS[p[selfKaraka].sign].sanskrit}, ${p[selfKaraka].dignity.toLowerCase()}. ${self.parts.length ? `It is connected with ${self.conn.map((c) => c.id).join(", ")}, giving ${self.parts.join("; ")}.` : "It stands alone, showing a self-made, independent path."}`,
        houseSummary(chart, 1),
      ],
    },
    {
      n: 2, title: "Dhana Kandam", subtitle: "Wealth, family, education and speech",
      paragraphs: [houseSummary(chart, 2), `Mercury (education) is in the ${ord(p.Mercury.house)} house and Jupiter (wisdom) in the ${ord(p.Jupiter.house)}. ${[1, 4, 5, 9, 10].includes(p.Mercury.house) ? "Studies progress well and the mind is sharp." : "Education may take an unconventional route; persistence brings qualifications."}`],
    },
    {
      n: 3, title: "Sahodara Kandam", subtitle: "Siblings, courage and effort",
      paragraphs: [houseSummary(chart, 3), `Mars, the karaka of siblings and courage, is ${p.Mars.dignity.toLowerCase()} in the ${ord(p.Mars.house)} house.`],
    },
    {
      n: 4, title: "Matru Kandam", subtitle: "Mother, home, property and vehicles",
      paragraphs: [houseSummary(chart, 4), mother.parts.length ? `The Moon (mother) is connected with ${mother.conn.map((c) => c.id).join(", ")}: ${mother.parts.join("; ")}.` : "The Moon stands alone — the mother is self-reliant and independent.", `Venus (vehicles, comforts) is in the ${ord(p.Venus.house)} house and Mars (land) in the ${ord(p.Mars.house)}.`],
    },
    {
      n: 5, title: "Putra Kandam", subtitle: "Children, intelligence and past merit",
      paragraphs: [houseSummary(chart, 5), `Jupiter, the karaka of children, is ${p.Jupiter.dignity.toLowerCase()} in ${SIGNS[p.Jupiter.sign].sanskrit}. ${[1, 5, 9, 11, 2].includes(houseFrom(chart.lagna.sign, p.Jupiter.sign)) ? "Blessings for progeny are good." : "Blessings for children come through prayer and patience; Santana Gopala worship is traditional."}`],
    },
    {
      n: 6, title: "Roga Shatru Kandam", subtitle: "Health, enemies, debts and litigation",
      paragraphs: [houseSummary(chart, 6), `${p.Saturn.house === 6 || p.Mars.house === 6 || p.Rahu.house === 6 ? "A malefic in the 6th gives the power to defeat opponents and overcome disease." : "Maintain a balanced lifestyle; your Nadi type (" + moonNk.nadi + ") suggests balancing that dosha through diet."}`],
    },
    {
      n: 7, title: "Vivaha Kandam", subtitle: "Marriage and spouse",
      paragraphs: [
        houseSummary(chart, 7),
        `In BNN the spouse is read from ${spouseKaraka} (${g === "female" ? "Mars for ladies" : "Venus for gents"}). ${spouseKaraka} sits in ${SIGNS[p[spouseKaraka].sign].sanskrit} and is ${p[spouseKaraka].dignity.toLowerCase()}. ${marriage.parts.length ? `Its connections indicate ${marriage.parts.join("; ")}.` : "Unconnected, it shows a marriage formed by personal choice."}`,
        `${connectedTo(chart, spouseKaraka).some((c) => c.id === "Saturn") ? "Saturn's connection points to marriage after the age of 27–30 for the most stable results." : "There are no strong delaying factors on the marriage significator."}`,
      ],
    },
    {
      n: 8, title: "Ayul Kandam", subtitle: "Longevity, obstacles and transformation",
      paragraphs: [houseSummary(chart, 8), `Saturn, karaka of longevity, is ${p.Saturn.dignity.toLowerCase()} in the ${ord(p.Saturn.house)} house. Traditional Nadi readers never announce a time of death; this chapter is read for resilience and periods needing care, especially during Saturn and 8th-lord dashas.`],
    },
    {
      n: 9, title: "Pithru Kandam", subtitle: "Father, fortune and dharma",
      paragraphs: [houseSummary(chart, 9), father.parts.length ? `The Sun (father) connects with ${father.conn.map((c) => c.id).join(", ")}: ${father.parts.join("; ")}.` : "The Sun stands alone — the father is independent and self-made."],
    },
    {
      n: 10, title: "Karma Kandam", subtitle: "Career and profession",
      paragraphs: [
        houseSummary(chart, 10),
        `In BNN Saturn is the karma karaka. Your Saturn is in ${SIGNS[p.Saturn.sign].sanskrit}, ${p.Saturn.dignity.toLowerCase()}. ${career.parts.length ? `Its connections point to ${career.parts.join("; ")}.` : "Saturn stands alone — a self-made career through steady effort."}`,
        `${p.Saturn.retrograde ? "Saturn is retrograde, so career changes and returns to earlier fields are likely." : "Saturn is direct, giving steady progress once a direction is chosen."}`,
      ],
    },
    {
      n: 11, title: "Labha Kandam", subtitle: "Gains, friends and second marriage matters",
      paragraphs: [houseSummary(chart, 11)],
    },
    {
      n: 12, title: "Vraya Moksha Kandam", subtitle: "Expenses, foreign travel and liberation",
      paragraphs: [houseSummary(chart, 12), `${p.Rahu.house === 12 || p.Rahu.house === 9 || p.Moon.house === 12 || houseFrom(p.Moon.sign, p.Rahu.sign) === 12 ? "Strong indications of foreign travel or residence." : "Foreign travel comes mainly through work or pilgrimage."} Ketu in the ${ord(p.Ketu.house)} house shows where the soul seeks liberation.`],
    },
    {
      n: 13, title: "Shanti Kandam", subtitle: "Past karma and remedies",
      paragraphs: weak.length
        ? [
            `The following planets carry karmic weight from past lives (debilitated, combust or in a dusthana): ${weak.join(", ")}. Traditional remedies (pariharam) are recommended:`,
            ...weak.map((id) => {
              const r = REMEDIES[id];
              return `${PLANETS[id].glyph} ${id} — worship ${r.deity} on ${r.day}s; chant "${r.mantra}" 108 times; ${r.charity}. Gem: ${r.gem} (consult an astrologer before wearing).`;
            }),
          ]
        : ["No major afflictions are seen. Regular Bodhi Pooja and Navagraha worship maintain the blessings of your chart."],
    },
    {
      n: 14, title: "Deeksha Kandam", subtitle: "Mantra initiation and protection",
      paragraphs: [
        `Your nakshatra deity is ${moonNk.deity}. Worshipping this deity and your nakshatra lord ${moonNk.lord} brings protection. Recommended mantra: "${REMEDIES[moonNk.lord].mantra}".`,
        `Your lagna lord ${lagna.lord} is your lifelong protector — strengthen it on ${REMEDIES[lagna.lord].day}s.`,
      ],
    },
  ];
  return k;
}
