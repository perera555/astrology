// Monthly achievement cards: what each of the next 12 months favours, from the pratyantar dasha lord + Tara Bala.
import { DASHA_ORDER, DASHA_YEARS, type PlanetId } from "./constants";
import { localToUtc, lordOfHouse, nakshatraOf, siderealLongitude, type Chart } from "./engine";

const ACHIEVE: [string, string, string][] = [
  ["🌱", "A fresh personal start — confidence, health and a new image", "නව පෞද්ගලික ආරම්භයක් — විශ්වාසය, සෞඛ්‍යය සහ නව ප්‍රතිරූපයක්"],
  ["💵", "Savings grow and family matters settle", "ඉතිරිකිරීම් වැඩි වී පවුලේ කාරණා විසඳේ"],
  ["💪", "Courage, new skills, short trips and successful efforts", "ධෛර්යය, නව දක්ෂතා, කෙටි ගමන් සහ සාර්ථක උත්සාහයන්"],
  ["🏠", "Home, land, vehicle or property progress; peace at home", "නිවස, ඉඩම්, වාහන හෝ දේපළ ප්‍රගතිය; නිවසේ සාමය"],
  ["🎓", "Exams, creativity, children's progress and good ideas", "විභාග, නිර්මාණශීලීත්වය, දරුවන්ගේ ප්‍රගතිය සහ හොඳ අදහස්"],
  ["🏆", "Win over competition, clear debts, improve health", "තරඟ ජය ගැනීම, ණය නිරවුල් කිරීම, සෞඛ්‍යය දියුණු කිරීම"],
  ["💍", "Relationships, marriage talks, partnerships and contracts", "සබඳතා, විවාහ කතාබහ, හවුල්කාරිත්වය සහ ගිවිසුම්"],
  ["🔍", "Research, insurance, inheritance and inner transformation", "පර්යේෂණ, රක්ෂණ, උරුමය සහ අභ්‍යන්තර පරිවර්තනය"],
  ["🍀", "Luck, blessings, higher study and long journeys", "වාසනාව, ආශීර්වාද, උසස් අධ්‍යාපනය සහ දිගු ගමන්"],
  ["💼", "Career rise — promotion, recognition or a new job", "වෘත්තීය නැගීම — උසස්වීම, පිළිගැනීම හෝ නව රැකියාවක්"],
  ["📈", "Income gains, wishes fulfilled and help from friends", "ආදායම් ලාභ, පැතුම් ඉටුවීම සහ මිතුරන්ගෙන් උදව්"],
  ["✈️", "Foreign travel, spiritual progress, wise spending", "විදේශ ගමන්, ආධ්‍යාත්මික ප්‍රගතිය, ප්‍රඥාවෙන් වියදම් කිරීම"],
];

const DIG_SCORE = { Exalted: 2, "Own sign": 1.5, Friendly: 1, Neutral: 0.5, Enemy: -0.5, Debilitated: -1.5 } as const;

export interface MonthCard { month: Date; pd: PlanetId; ad: PlanetId; md: PlanetId; areas: number[]; stars: number; bestDays: Date[] }

function pdAt(chart: Chart, t: number) {
  const md = chart.dashas.find((d) => d.start.getTime() <= t && d.end.getTime() > t);
  const ad = md?.sub.find((s) => s.start.getTime() <= t && s.end.getTime() > t);
  if (!md || !ad) return null;
  const D = ad.end.getTime() - ad.start.getTime();
  let s = ad.start.getTime();
  const i = DASHA_ORDER.indexOf(ad.lord);
  for (let k = 0; k < 9; k++) {
    const pd = DASHA_ORDER[(i + k) % 9];
    const e = s + (D * DASHA_YEARS[pd]) / 120;
    if (t >= s && t < e) return { md: md.lord, ad: ad.lord, pd };
    s = e;
  }
  return null;
}

export function monthlyCards(chart: Chart, months = 12, now = new Date()): MonthCard[] {
  const L = chart.lagna.sign;
  const tz = chart.input.timezone;
  const out: MonthCard[] = [];
  for (let m = 0; m < months; m++) {
    const first = new Date(now.getFullYear(), now.getMonth() + m, 1);
    const mid = new Date(now.getFullYear(), now.getMonth() + m, 15).getTime();
    const d = pdAt(chart, mid);
    if (!d) continue;
    const p = chart.planets[d.pd];
    const ruled = Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => lordOfHouse(L, h) === d.pd);
    const areas = [...new Set([p.house, ...ruled])].slice(0, 3);
    let score = 3 + DIG_SCORE[p.dignity];
    if ([1, 4, 5, 7, 9, 10, 11].includes(p.house)) score += 0.5;
    if ([6, 8, 12].includes(p.house)) score -= 0.75;
    if (d.ad === d.pd || d.md === d.pd) score += 0.25;
    const stars = Math.max(1, Math.min(5, Math.round(score)));
    // best days in the month: Sadhana, Mitra, Parama Mitra taras
    const bestDays: Date[] = [];
    const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    for (let day = 1; day <= daysIn && bestDays.length < 4; day++) {
      const ymd = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const at = localToUtc(ymd, "08:00", tz);
      if (at.getTime() < now.getTime() - 86400000) continue;
      const t = (((nakshatraOf(siderealLongitude("Moon", at)) - chart.planets.Moon.nakshatra + 27) % 27) % 9);
      if ([5, 7, 8].includes(t)) bestDays.push(at);
    }
    out.push({ month: first, ...d, areas, stars, bestDays });
  }
  return out;
}

export const ACHIEVEMENTS = ACHIEVE;
