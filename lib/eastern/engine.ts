// Eastern (Chinese) astrology — zodiac animal, five elements and the Four Pillars of Destiny (BaZi).
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import type { PlanetId } from "../astro/constants";

export type Element = "Wood" | "Fire" | "Earth" | "Metal" | "Water";
export const STEMS = [
  { zh: "甲", py: "Jiǎ", el: "Wood" as Element, yang: true }, { zh: "乙", py: "Yǐ", el: "Wood" as Element, yang: false },
  { zh: "丙", py: "Bǐng", el: "Fire" as Element, yang: true }, { zh: "丁", py: "Dīng", el: "Fire" as Element, yang: false },
  { zh: "戊", py: "Wù", el: "Earth" as Element, yang: true }, { zh: "己", py: "Jǐ", el: "Earth" as Element, yang: false },
  { zh: "庚", py: "Gēng", el: "Metal" as Element, yang: true }, { zh: "辛", py: "Xīn", el: "Metal" as Element, yang: false },
  { zh: "壬", py: "Rén", el: "Water" as Element, yang: true }, { zh: "癸", py: "Guǐ", el: "Water" as Element, yang: false },
];

export const ANIMALS = [
  { name: "Rat", zh: "子", emoji: "🐀", el: "Water" as Element, traits: "quick-witted, resourceful, charming and thrifty. You spot opportunities others miss and adapt to any situation.", best: [4, 8, 1], clash: 6, lucky: "2, 3 · blue, gold, green" },
  { name: "Ox", zh: "丑", emoji: "🐂", el: "Earth" as Element, traits: "diligent, dependable, patient and strong. Success comes to you through steady, honest hard work.", best: [0, 5, 9], clash: 7, lucky: "1, 4 · white, yellow, green" },
  { name: "Tiger", zh: "寅", emoji: "🐅", el: "Wood" as Element, traits: "brave, confident, competitive and generous. A natural leader who loves challenges and protects others.", best: [6, 10, 11], clash: 8, lucky: "1, 3, 4 · blue, grey, orange" },
  { name: "Rabbit", zh: "卯", emoji: "🐇", el: "Wood" as Element, traits: "gentle, elegant, kind and artistic. You prefer peace, beauty and a comfortable, refined life.", best: [7, 11, 10], clash: 9, lucky: "3, 4, 6 · red, pink, purple, blue" },
  { name: "Dragon", zh: "辰", emoji: "🐉", el: "Earth" as Element, traits: "powerful, ambitious, charismatic and lucky. You aim high and inspire others with your vision.", best: [0, 8, 9], clash: 10, lucky: "1, 6, 7 · gold, silver, grey" },
  { name: "Snake", zh: "巳", emoji: "🐍", el: "Fire" as Element, traits: "wise, intuitive, elegant and mysterious. You think deeply and act decisively when the time is right.", best: [9, 1, 8], clash: 11, lucky: "2, 8, 9 · black, red, yellow" },
  { name: "Horse", zh: "午", emoji: "🐎", el: "Fire" as Element, traits: "energetic, free-spirited, warm and hard-working. You love travel, adventure and independence.", best: [2, 7, 10], clash: 0, lucky: "2, 3, 7 · yellow, green" },
  { name: "Goat", zh: "未", emoji: "🐐", el: "Earth" as Element, traits: "gentle, creative, compassionate and calm. Art, home and harmony bring you happiness.", best: [3, 6, 11], clash: 1, lucky: "2, 7 · brown, red, purple" },
  { name: "Monkey", zh: "申", emoji: "🐒", el: "Metal" as Element, traits: "clever, curious, playful and inventive. You solve problems brilliantly and love to learn.", best: [0, 4, 5], clash: 2, lucky: "4, 9 · white, blue, gold" },
  { name: "Rooster", zh: "酉", emoji: "🐓", el: "Metal" as Element, traits: "observant, hard-working, honest and confident. Precise and organised, you take pride in your work.", best: [1, 5, 4], clash: 3, lucky: "5, 7, 8 · gold, brown, yellow" },
  { name: "Dog", zh: "戌", emoji: "🐕", el: "Earth" as Element, traits: "loyal, honest, kind and protective. You stand for justice and are a faithful friend for life.", best: [2, 3, 6], clash: 4, lucky: "3, 4, 9 · red, green, purple" },
  { name: "Pig", zh: "亥", emoji: "🐖", el: "Water" as Element, traits: "generous, sincere, easy-going and good-hearted. You enjoy life and attract wealth and friends.", best: [3, 7, 2], clash: 5, lucky: "2, 5, 8 · yellow, grey, brown" },
];

export const ELEMENT_TEXT: Record<Element, string> = {
  Wood: "Wood — growth, kindness and creativity. You are idealistic, generous and always expanding; your season is spring.",
  Fire: "Fire — passion, joy and leadership. You are warm, dynamic and expressive; your season is summer.",
  Earth: "Earth — stability, trust and care. You are practical, patient and nurturing; you are the centre others rely on.",
  Metal: "Metal — strength, justice and determination. You are disciplined, principled and decisive; your season is autumn.",
  Water: "Water — wisdom, intuition and flexibility. You are perceptive, diplomatic and deep; your season is winter.",
};

export const DAY_MASTER_TEXT: Record<string, string> = {
  "Wood+": "Yang Wood (Jiǎ) Day Master — the tall tree: upright, principled, protective and steadily growing toward the light.",
  "Wood-": "Yin Wood (Yǐ) Day Master — the flowering vine: adaptable, graceful, social and resilient, finding a way around every obstacle.",
  "Fire+": "Yang Fire (Bǐng) Day Master — the Sun: generous, radiant, optimistic and warm-hearted, shining for everyone.",
  "Fire-": "Yin Fire (Dīng) Day Master — the candle flame: thoughtful, gentle, inspiring and illuminating others in the dark.",
  "Earth+": "Yang Earth (Wù) Day Master — the mountain: solid, reliable, protective and trustworthy.",
  "Earth-": "Yin Earth (Jǐ) Day Master — the fertile field: nurturing, patient, versatile and caring.",
  "Metal+": "Yang Metal (Gēng) Day Master — the sword: strong, decisive, loyal and righteous.",
  "Metal-": "Yin Metal (Xīn) Day Master — the jewel: refined, precise, elegant and self-respecting.",
  "Water+": "Yang Water (Rén) Day Master — the ocean: intelligent, ambitious, free and far-reaching.",
  "Water-": "Yin Water (Guǐ) Day Master — the rain and mist: intuitive, gentle, imaginative and quietly wise.",
};

/** In Chinese astronomy each element is a planet (Wood = Jupiter, Fire = Mars, Earth = Saturn, Metal = Venus, Water = Mercury). */
export const ELEMENT_PLANET: Record<Element, PlanetId> = { Wood: "Jupiter", Fire: "Mars", Earth: "Saturn", Metal: "Venus", Water: "Mercury" };

const norm = (x: number) => ((x % 360) + 360) % 360;

function liChun(year: number) {
  const t = Astronomy.SearchSunLongitude(315, new Date(Date.UTC(year, 0, 25)), 30);
  return t!.date;
}

export function computeEastern(input: BirthInput) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const [y, m, d] = input.date.split("-").map(Number);
  const [hh] = input.time.split(":").map(Number);
  const chineseYear = utc < liChun(y) ? y - 1 : y;
  const yStem = (((chineseYear - 4) % 10) + 10) % 10;
  const yBranch = (((chineseYear - 4) % 12) + 12) % 12;
  const sunLon = Astronomy.SunPosition(utc).elon;
  const monthIdx = Math.floor(norm(sunLon - 315) / 30); // 0 = Tiger month
  const mBranch = (monthIdx + 2) % 12;
  const mStem = (((yStem % 5) * 2 + 2) + monthIdx) % 10;
  const jdn = Math.floor(Date.UTC(y, m - 1, d) / 86400000 + 2440587.5 + 0.5);
  const dIdx = (jdn + 49) % 60;
  const dStem = dIdx % 10;
  const dBranch = dIdx % 12;
  const hBranch = Math.floor((hh + 1) / 2) % 12;
  const hStem = ((dStem % 5) * 2 + hBranch) % 10;
  const pillars = [
    { label: "Year", stem: yStem, branch: yBranch },
    { label: "Month", stem: mStem, branch: mBranch },
    { label: "Day", stem: dStem, branch: dBranch },
    { label: "Hour", stem: hStem, branch: hBranch },
  ];
  const count: Record<Element, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  pillars.forEach((p) => {
    count[STEMS[p.stem].el]++;
    count[ANIMALS[p.branch].el]++;
  });
  return { chineseYear, pillars, count, animal: yBranch, yearElement: STEMS[yStem].el, yang: STEMS[yStem].yang, dayMaster: STEMS[dStem] };
}

export function yearForecast(animal: number, now = new Date()) {
  const y = now.getUTCFullYear();
  const yb = (((y - 4) % 12) + 12) % 12;
  const ys = (((y - 4) % 10) + 10) % 10;
  const A = ANIMALS[animal];
  const yearName = `${STEMS[ys].el} ${ANIMALS[yb].name}`;
  let text: string;
  if (yb === animal) text = `${y} is your Ben Ming Nian (your own zodiac year). Traditionally a year of change and tests — wear red for protection, avoid major risks and focus on health and inner growth.`;
  else if (A.clash === yb) text = `${y} clashes with your sign (Tai Sui conflict). Expect movement and change — travel, job or home shifts. Stay calm, avoid disputes and plan finances carefully.`;
  else if (A.best.includes(yb)) text = `${y} is a harmonious year for you — your sign is a natural ally of the ${ANIMALS[yb].name}. Good for career moves, partnerships, marriage and new projects.`;
  else text = `${y} is a balanced year for you. Steady effort brings results; focus on relationships and learning, and take opportunities when they appear.`;
  return { year: y, yearName, text };
}
