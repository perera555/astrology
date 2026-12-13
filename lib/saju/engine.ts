// Korean Saju (사주팔자, 四柱八字) — Four Pillars as practised in Korea.
// Pillars from exact solar-term (절기) instants; day changes at 자시 (23:00); optional
// local-mean-time correction by longitude (common Korean practice: Seoul clock time is ~32 min
// ahead of the Sun). Adds 십성 (Ten Gods), 지장간 (hidden stems), 12운성 (life stages),
// 대운 (10-year luck pillars, start age from days to the nearest 절 ÷ 3) and 세운 (annual pillars).
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import { lunarDate, yearStem, yearBranch } from "../eastern/lunar";

const mod = (x: number, n: number) => ((x % n) + n) % n;
const norm = (x: number) => mod(x, 360);

export const STEM_KO = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
export const STEM_HANJA = "甲乙丙丁戊己庚辛壬癸";
export const BRANCH_KO = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
export const BRANCH_HANJA = "子丑寅卯辰巳午未申酉戌亥";
export const ANIMAL_KO = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
export const ANIMAL_EN = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
export const ELEMENTS = [
  { ko: "목", hanja: "木", en: "Wood", si: "දැව", color: "#22c55e" },
  { ko: "화", hanja: "火", en: "Fire", si: "ගින්න", color: "#ef4444" },
  { ko: "토", hanja: "土", en: "Earth", si: "පස", color: "#eab308" },
  { ko: "금", hanja: "金", en: "Metal", si: "ලෝහ", color: "#e5e7eb" },
  { ko: "수", hanja: "水", en: "Water", si: "ජලය", color: "#38bdf8" },
];
export const stemEl = (s: number) => Math.floor(s / 2);
const BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
export const branchEl = (b: number) => BRANCH_EL[b];
/** 지장간 — hidden stems, main qi first. */
export const HIDDEN: number[][] = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];

export const TEN_GODS = [
  { ko: "비견", hanja: "比肩", en: "Friend", si: "මිතුරා", text: ["independence, self-reliance, peers and competition", "ස්වාධීනත්වය, සම වයසේ අය, තරඟය"] },
  { ko: "겁재", hanja: "劫財", en: "Rob Wealth", si: "ධන කොල්ලය", text: ["boldness, rivalry, risk-taking; money can slip away", "නිර්භීත බව, ප්‍රතිවාදිකම, අවදානම; මුදල් ලිස්සා යා හැක"] },
  { ko: "식신", hanja: "食神", en: "Eating God", si: "ආහාර දෙවියා", text: ["talent, food, enjoyment, gentle expression, children", "දක්ෂතා, ආහාරය, සතුට, මෘදු ප්‍රකාශනය, දරුවෝ"] },
  { ko: "상관", hanja: "傷官", en: "Hurting Officer", si: "නිලධාරී හානිය", text: ["creativity, eloquence, rebellion against rules", "නිර්මාණශීලී බව, කථිකත්වය, නීතිවලට විරෝධය"] },
  { ko: "편재", hanja: "偏財", en: "Indirect Wealth", si: "අනියම් ධනය", text: ["business, speculation, generosity, father", "ව්‍යාපාර, සමපේක්ෂණය, ත්‍යාගශීලී බව, පියා"] },
  { ko: "정재", hanja: "正財", en: "Direct Wealth", si: "සෘජු ධනය", text: ["steady income, saving, diligence; wife (for men)", "ස්ථාවර ආදායම, ඉතිරිකිරීම, උත්සාහය; බිරිඳ (පිරිමින්ට)"] },
  { ko: "편관", hanja: "偏官", en: "Seven Killings", si: "හත් ඝාතක", text: ["pressure, courage, authority, sudden challenges", "පීඩනය, ධෛර්යය, බලය, හදිසි අභියෝග"] },
  { ko: "정관", hanja: "正官", en: "Direct Officer", si: "සෘජු නිලධාරී", text: ["status, discipline, career, reputation; husband (for women)", "තත්ත්වය, විනය, වෘත්තිය, කීර්තිය; සැමියා (කාන්තාවන්ට)"] },
  { ko: "편인", hanja: "偏印", en: "Indirect Resource", si: "අනියම් සම්පත", text: ["unusual learning, intuition, religion, solitude", "අසාමාන්‍ය ඉගෙනීම, අන්තර් ඥානය, ආගම, තනිකම"] },
  { ko: "정인", hanja: "正印", en: "Direct Resource", si: "සෘජු සම්පත", text: ["education, support, mother, documents and qualifications", "අධ්‍යාපනය, සහාය, මව, ලේඛන හා සුදුසුකම්"] },
];

/** Ten God of stem s relative to day master dm. */
export function tenGod(dm: number, s: number) {
  const a = stemEl(dm), b = stemEl(s);
  const same = dm % 2 === s % 2;
  const rel = mod(b - a, 5); // 0 same, 1 I produce, 2 I control, 3 controls me, 4 produces me
  return rel * 2 + (same ? 0 : 1);
}

export const STAGES = [
  { ko: "장생", hanja: "長生", en: "Birth" }, { ko: "목욕", hanja: "沐浴", en: "Bath" }, { ko: "관대", hanja: "冠帶", en: "Coming of age" },
  { ko: "건록", hanja: "建祿", en: "Office" }, { ko: "제왕", hanja: "帝旺", en: "Peak" }, { ko: "쇠", hanja: "衰", en: "Decline" },
  { ko: "병", hanja: "病", en: "Sickness" }, { ko: "사", hanja: "死", en: "Death" }, { ko: "묘", hanja: "墓", en: "Tomb" },
  { ko: "절", hanja: "絕", en: "Extinction" }, { ko: "태", hanja: "胎", en: "Conception" }, { ko: "양", hanja: "養", en: "Nurture" },
];
const STAGE_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
/** 12운성 of day master dm in branch b. */
export const stage = (dm: number, b: number) => (dm % 2 === 0 ? mod(b - STAGE_START[dm], 12) : mod(STAGE_START[dm] - b, 12));

export interface Pillar { stem: number; branch: number }
export interface SajuOptions { lmt: boolean }

function jeolSearch(lon: number, from: Date, days: number) {
  return Astronomy.SearchSunLongitude(norm(lon), from, days)!.date;
}

export function computeSaju(input: BirthInput, opt: SajuOptions = { lmt: true }) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  // Clock used for day and hour pillars: civil time, or local mean time (UTC + longitude/15 h).
  let clock: { date: string; hour: number; minute: number };
  if (opt.lmt) {
    const t = new Date(utc.getTime() + (input.lon / 15) * 3600000);
    clock = { date: t.toISOString().slice(0, 10), hour: t.getUTCHours(), minute: t.getUTCMinutes() };
  } else {
    const [h, m] = input.time.split(":").map(Number);
    clock = { date: input.date, hour: h, minute: m };
  }
  const offsetMin = opt.lmt ? Math.round((utc.getTime() + (input.lon / 15) * 3600000 - localToUtc(input.date, input.time, "UTC").getTime()) / 60000) : 0;

  // Year: changes at 입춘 (Sun 315°)
  const [cy] = clock.date.split("-").map(Number);
  const ipchun = jeolSearch(315, new Date(Date.UTC(cy, 0, 20)), 30);
  const sajuYear = utc < ipchun ? cy - 1 : cy;
  const year: Pillar = { stem: yearStem(sajuYear), branch: yearBranch(sajuYear) };

  // Month: 30° segments from 입춘
  const sun = Astronomy.SunPosition(utc).elon;
  const mIdx = Math.floor(norm(sun - 315) / 30); // 0 = 인월
  const month: Pillar = { stem: mod((year.stem % 5) * 2 + 2 + mIdx, 10), branch: mod(mIdx + 2, 12) };

  // Day: changes at 23:00 (자시)
  let dayDate = clock.date;
  const lateZi = clock.hour >= 23;
  if (lateZi) {
    const [y, m, d] = dayDate.split("-").map(Number);
    dayDate = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  }
  const [dy, dm, dd] = dayDate.split("-").map(Number);
  const jdn = Math.floor(Date.UTC(dy, dm - 1, dd) / 86400000 + 2440588);
  const dIdx = mod(jdn + 49, 60);
  const day: Pillar = { stem: dIdx % 10, branch: dIdx % 12 };
  const hb = Math.floor((clock.hour + 1) / 2) % 12;
  const hour: Pillar = { stem: mod((day.stem % 5) * 2 + hb, 10), branch: hb };

  const pillars = { hour, day, month, year };
  const dmStem = day.stem;

  // Element balance: 8 characters (branches by main qi) and a weighted version including hidden stems
  const count = [0, 0, 0, 0, 0];
  const weighted = [0, 0, 0, 0, 0];
  for (const p of [hour, day, month, year]) {
    count[stemEl(p.stem)]++;
    count[branchEl(p.branch)]++;
    weighted[stemEl(p.stem)] += 1;
    const hs = HIDDEN[p.branch];
    const w = hs.length === 1 ? [1] : hs.length === 2 ? [0.7, 0.3] : [0.6, 0.3, 0.1];
    hs.forEach((s, i) => (weighted[stemEl(s)] += w[i]));
  }

  // 대운: yang-year male / yin-year female go forward
  const male = input.gender !== "female";
  const forward = (year.stem % 2 === 0) === male;
  const nextJeol = jeolSearch(315 + 30 * (mIdx + 1), utc, 40);
  const prevJeol = jeolSearch(315 + 30 * mIdx, new Date(utc.getTime() - 40 * 86400000), 45);
  const days = (forward ? nextJeol.getTime() - utc.getTime() : utc.getTime() - prevJeol.getTime()) / 86400000;
  const startYears = days / 3; // 3 days = 1 year
  const startAge = Math.max(1, Math.round(startYears));
  const daeun = Array.from({ length: 10 }, (_, i) => {
    const k = (i + 1) * (forward ? 1 : -1);
    const p: Pillar = { stem: mod(month.stem + k, 10), branch: mod(month.branch + k, 12) };
    return { ...p, age: startAge + i * 10, god: tenGod(dmStem, p.stem), stage: stage(dmStem, p.branch) };
  });

  const lunar = lunarDate(input.date, "KR");
  const birthYear = Number(input.date.slice(0, 4));
  return { utc, clock, offsetMin, lateZi, sajuYear, pillars, dmStem, count, weighted, forward, startYears, startAge, daeun, lunar, birthYear, prevJeol, nextJeol };
}

export type Saju = ReturnType<typeof computeSaju>;

/** 세운 — annual pillar for a Gregorian year (from 입춘) and its relation to the chart. */
export function seun(s: Saju, y: number) {
  const p: Pillar = { stem: yearStem(y), branch: yearBranch(y) };
  const koreanAge = y - s.birthYear + 1;
  const internationalAge = y - s.birthYear;
  const du = [...s.daeun].reverse().find((d) => internationalAge >= d.age) ?? null;
  const CLASH = (a: number, b: number) => mod(a - b, 12) === 6;
  const COMBINE = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  const combine = (a: number, b: number) => COMBINE.some(([x, z]) => (x === a && z === b) || (x === b && z === a));
  return {
    year: y, ...p, koreanAge, internationalAge, daeun: du,
    god: tenGod(s.dmStem, p.stem), stage: stage(s.dmStem, p.branch),
    clashDay: CLASH(p.branch, s.pillars.day.branch), clashYear: CLASH(p.branch, s.pillars.year.branch),
    combineDay: combine(p.branch, s.pillars.day.branch),
  };
}

/** Day master strength (simple count method): support = same element + resource. */
export function strength(s: Saju) {
  const e = stemEl(s.dmStem);
  const support = s.weighted[e] + s.weighted[mod(e - 1, 5)];
  const total = s.weighted.reduce((a, b) => a + b, 0);
  const monthSupport = [e, mod(e - 1, 5)].includes(branchEl(s.pillars.month.branch));
  const ratio = support / total;
  const strong = ratio + (monthSupport ? 0.1 : -0.05) >= 0.5;
  return { support, total, ratio, monthSupport, strong };
}

export const DM_TEXT: Record<number, [string, string]> = {
  0: ["갑목 — a tall tree: upright, principled, a natural leader who grows steadily.", "ගස් මුල — උස් ගසක්: අවංක, ප්‍රතිපත්තිගරුක, ස්වාභාවික නායකයෙක්."],
  1: ["을목 — a flower or vine: flexible, sociable, persistent, finds a way around obstacles.", "මල/වැල — නම්‍යශීලී, සමාජශීලී, නොපසුබට, බාධා වටා මඟ සොයයි."],
  2: ["병화 — the sun: bright, generous, open and enthusiastic.", "සූර්යයා — දීප්තිමත්, ත්‍යාගශීලී, විවෘත සහ උද්යෝගිමත්."],
  3: ["정화 — a candle: warm, thoughtful, devoted, lights the way for others.", "ඉටිපන්දම — උණුසුම්, කල්පනාකාරී, කැපවූ, අන් අයට මඟ එළිය කරයි."],
  4: ["무토 — a mountain: steady, trustworthy, protective, slow to change.", "කන්ද — ස්ථාවර, විශ්වාසවන්ත, ආරක්ෂක, වෙනස් වීමට සෙමින්."],
  5: ["기토 — garden soil: nurturing, practical, adaptable and caring.", "වත්තේ පස — පෝෂණය කරන, ප්‍රායෝගික, අනුවර්තනශීලී, සැලකිලිමත්."],
  6: ["경금 — raw iron, a sword: decisive, loyal, strong sense of justice.", "අමු යකඩ, කඩුව — තීරණශීලී, පක්ෂපාතී, යුක්තිය ගැන දැඩි හැඟීම."],
  7: ["신금 — a jewel: refined, precise, sensitive, values beauty and dignity.", "මැණික — සියුම්, නිවැරදි, සංවේදී, අලංකාරය හා ගෞරවය අගයයි."],
  8: ["임수 — the ocean or a great river: wise, broad-minded, adventurous.", "සාගරය/මහ ගඟ — ප්‍රඥාවන්ත, පුළුල් මනසක්, වික්‍රමාන්විත."],
  9: ["계수 — rain or dew: gentle, intuitive, imaginative and quietly persistent.", "වැස්ස/පිනි — මෘදු, අන්තර් ඥානය, පරිකල්පනය, නිහඬ නොපසුබට."],
};
