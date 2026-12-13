// අංක විද්‍යාව — full numerology: Cheiro/Indian (Moolanka, Bhagyanka, Chaldean name number, ruling planets),
// Pythagorean (life path with master numbers, pinnacles & challenges, personal year/month),
// Lo Shu grid (missing = karmic lessons), karmic-debt numbers 13/14/16/19, and merit (pin) by number.
import type { PlanetId } from "./astro/constants";
import { LIFE_PATH, PERSONAL_YEAR } from "./astro/prashna";
import { LIFE_PATH_SI, PERSONAL_YEAR_SI } from "./si/misc";

type T2 = [string, string];
const sumDigits = (n: number) => String(n).split("").reduce((a, x) => a + Number(x), 0);
export const reduce9 = (n: number) => { while (n > 9) n = sumDigits(n); return n; };
export const reduceM = (n: number) => { while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = sumDigits(n); return n; };

export const NUM_PLANET: Record<number, PlanetId> = { 1: "Sun", 2: "Moon", 3: "Jupiter", 4: "Rahu", 5: "Mercury", 6: "Venus", 7: "Ketu", 8: "Saturn", 9: "Mars" };
// Cheiro friendships between numbers
export const FRIEND: Record<number, number[]> = { 1: [1, 2, 3, 4, 5, 9], 2: [1, 2, 3, 5, 7], 3: [1, 2, 3, 5, 6, 9], 4: [1, 5, 6, 7, 8], 5: [1, 2, 3, 4, 5, 6], 6: [3, 4, 5, 6, 9], 7: [1, 2, 4, 5, 6], 8: [4, 5, 6, 8], 9: [1, 3, 5, 6, 9] };

export const LUCK: Record<number, { days: T2; colours: T2; gem: T2; nums: number[] }> = {
  1: { days: ["Sunday, Monday", "ඉරිදා, සඳුදා"], colours: ["gold, orange, yellow", "රන්, තැඹිලි, කහ"], gem: ["Ruby", "මාණික්‍ය (රූබි)"], nums: [1, 4, 10, 19, 28] },
  2: { days: ["Monday, Friday", "සඳුදා, සිකුරාදා"], colours: ["white, cream, light green", "සුදු, ක්‍රීම්, ලා කොළ"], gem: ["Pearl", "මුතු"], nums: [2, 7, 11, 20, 29] },
  3: { days: ["Thursday, Tuesday", "බ්‍රහස්පතින්දා, අඟහරුවාදා"], colours: ["yellow, purple", "කහ, දම්"], gem: ["Yellow sapphire", "පුෂ්පරාග"], nums: [3, 12, 21, 30] },
  4: { days: ["Saturday, Sunday", "සෙනසුරාදා, ඉරිදා"], colours: ["blue, grey", "නිල්, අළු"], gem: ["Hessonite (Gomeda)", "ගෝමේද"], nums: [4, 13, 22, 31] },
  5: { days: ["Wednesday, Friday", "බදාදා, සිකුරාදා"], colours: ["green, light grey", "කොළ, ලා අළු"], gem: ["Emerald", "මරකත"], nums: [5, 14, 23] },
  6: { days: ["Friday, Tuesday", "සිකුරාදා, අඟහරුවාදා"], colours: ["blue, pink, white", "නිල්, රෝස, සුදු"], gem: ["Diamond / white sapphire", "දියමන්ති / සුදු නිල්"], nums: [6, 15, 24] },
  7: { days: ["Monday, Sunday", "සඳුදා, ඉරිදා"], colours: ["green, white, light yellow", "කොළ, සුදු, ලා කහ"], gem: ["Cat's eye", "වෛරෝඩි"], nums: [7, 16, 25] },
  8: { days: ["Saturday", "සෙනසුරාදා"], colours: ["dark blue, black, purple", "තද නිල්, කළු, දම්"], gem: ["Blue sapphire", "නිල් මැණික"], nums: [8, 17, 26] },
  9: { days: ["Tuesday, Thursday, Friday", "අඟහරුවාදා, බ්‍රහස්පතින්දා, සිකුරාදා"], colours: ["red, crimson, pink", "රතු, තද රතු, රෝස"], gem: ["Red coral", "රතු පබළු"], nums: [9, 18, 27] },
};

export const MOOLANKA: Record<number, T2> = {
  1: ["Leader by nature — independent, proud and creative; success through your own effort.", "ස්වභාවයෙන්ම නායකයෙක් — ස්වාධීන, ආත්මාභිමානී, නිර්මාණශීලී; සාර්ථකත්වය ඔබේම උත්සාහයෙනි."],
  2: ["Gentle and emotional — imaginative, kind; needs peace and a supportive partner.", "මෘදු සහ හැඟීම්බර — පරිකල්පනාශීලී, කරුණාවන්ත; සාමය සහ සහාය දෙන සහකරුවෙක් අවශ්‍යයි."],
  3: ["Wise and disciplined — loves knowledge and order; respected as a guide or teacher.", "ප්‍රඥාවන්ත සහ විනයගරුක — දැනුමට සහ පිළිවෙළට ප්‍රිය; මාර්ගෝපදේශකයෙක් හෝ ගුරුවරයෙක් ලෙස ගෞරවය."],
  4: ["Unconventional and hard-working — sudden changes, rebels against rules; must guard money.", "සාම්ප්‍රදායික නොවන, වෙහෙස මහන්සි වන — හදිසි වෙනස්කම්, නීතිවලට එරෙහි වේ; මුදල් ආරක්ෂා කළ යුතුයි."],
  5: ["Quick, clever and social — business sense, travel and many friends.", "ඉක්මන්, දක්ෂ සහ සමාජශීලී — ව්‍යාපාරික බුද්ධිය, සංචාර සහ බොහෝ මිතුරන්."],
  6: ["Charming and loving — art, beauty, comfort and family harmony.", "ආකර්ෂණීය සහ ආදරණීය — කලාව, රූපය, සැප සහ පවුලේ සමගිය."],
  7: ["Spiritual and mysterious — intuition, travel abroad, interest in philosophy.", "අධ්‍යාත්මික සහ ගුප්ත — අන්තර්ඥානය, විදේශ ගමන්, දර්ශනයට ඇල්ම."],
  8: ["Serious and patient — slow but sure rise; karma is strong, reward comes late.", "බරපතළ සහ ඉවසිලිවන්ත — සෙමින් නමුත් ස්ථිර නැඟීම; කර්මය ප්‍රබලයි, ප්‍රතිඵල ප්‍රමාදව."],
  9: ["Brave and energetic — fighter, protector; quick temper, strong will.", "නිර්භීත සහ ශක්තිමත් — සටන්කාමී, ආරක්ෂකයෙක්; ඉක්මන් කෝපය, දැඩි අධිෂ්ඨානය."],
};

// Chaldean letter values (used in Indian/Sri Lankan name numerology)
const CHALDEAN: Record<string, number> = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };

export const LESSON: Record<number, T2> = {
  1: ["Missing 1 — learn self-confidence and to speak up for yourself.", "1 නැත — ආත්ම විශ්වාසය සහ ඔබ වෙනුවෙන් කතා කිරීම ඉගෙන ගන්න."],
  2: ["Missing 2 — learn patience, sensitivity and cooperation.", "2 නැත — ඉවසීම, සංවේදීතාව සහ සහයෝගය ඉගෙන ගන්න."],
  3: ["Missing 3 — learn to express yourself and enjoy life.", "3 නැත — ඔබව ප්‍රකාශ කිරීම සහ ජීවිතය විඳීම ඉගෙන ගන්න."],
  4: ["Missing 4 — learn order, discipline and steady work.", "4 නැත — පිළිවෙළ, විනය සහ ස්ථාවර වැඩ ඉගෙන ගන්න."],
  5: ["Missing 5 — learn to accept change and balance freedom.", "5 නැත — වෙනස්කම් පිළිගැනීම සහ නිදහස සමබර කිරීම ඉගෙන ගන්න."],
  6: ["Missing 6 — learn responsibility to family and home.", "6 නැත — පවුල සහ නිවස කෙරෙහි වගකීම ඉගෙන ගන්න."],
  7: ["Missing 7 — learn faith, study and inner reflection.", "7 නැත — ශ්‍රද්ධාව, අධ්‍යයනය සහ ආත්ම විමර්ශනය ඉගෙන ගන්න."],
  8: ["Missing 8 — learn to handle money and authority wisely.", "8 නැත — මුදල් සහ බලය නුවණින් හැසිරවීම ඉගෙන ගන්න."],
  9: ["Missing 9 — learn compassion and to let go.", "9 නැත — කරුණාව සහ අත්හැරීම ඉගෙන ගන්න."],
};
export const KARMIC_DEBT: Record<number, T2> = {
  13: ["13/4 — past-life laziness: only steady hard work brings success; no shortcuts.", "13/4 — පෙර ආත්මයේ අලසකම: ස්ථාවර දැඩි වැඩෙන් පමණක් සාර්ථකත්වය; කෙටි මං නැත."],
  14: ["14/5 — past-life misuse of freedom: practise moderation; avoid addictions.", "14/5 — පෙර ආත්මයේ නිදහස අවභාවිතය: මධ්‍යස්ථභාවය පුරුදු කරන්න; ඇබ්බැහිවීම් වළක්වන්න."],
  16: ["16/7 — past-life pride or broken love: sudden falls teach humility; spiritual life heals.", "16/7 — පෙර ආත්මයේ උඩඟුකම හෝ බිඳුණු ආදරය: හදිසි වැටීම් නිහතමානීකම උගන්වයි; අධ්‍යාත්මික ජීවිතය සුව කරයි."],
  19: ["19/1 — past-life misuse of power: learn to stand alone and then serve others.", "19/1 — පෙර ආත්මයේ බලය අවභාවිතය: තනිව නැඟී සිට, පසුව අනුන්ට සේවය කරන්න."],
};
export const MERIT: Record<number, T2> = {
  1: ["Sunday: light lamps, respect your father, help a hospital — Sun merit.", "ඉරිදා: පහන් දල්වන්න, පියාට ගෞරව කරන්න, රෝහලකට උදව් කරන්න — රවි පින."],
  2: ["Monday: give milk rice and water, care for your mother — Moon merit.", "සඳුදා: කිරිබත් සහ පැන් දන් දෙන්න, මව රැකබලා ගන්න — චන්ද්‍ර පින."],
  3: ["Thursday: dana to monks, support Daham pasala, honour teachers — Jupiter merit.", "බ්‍රහස්පතින්දා: භික්ෂූන්ට දානය, දහම් පාසලට සහාය, ගුරුවරුන්ට ගෞරවය — ගුරු පින."],
  4: ["Saturday: help outcasts and sick people, feed stray animals — Rahu merit.", "සෙනසුරාදා: කොන් වූ අයට සහ රෝගීන්ට උදව්, අයාලේ යන සතුන්ට ආහාර — රාහු පින."],
  5: ["Wednesday: give books and school items, teach for free — Mercury merit.", "බදාදා: පොත් සහ පාසල් උපකරණ දෙන්න, නොමිලේ උගන්වන්න — බුධ පින."],
  6: ["Friday: white flowers and robes, help a poor girl's wedding — Venus merit.", "සිකුරාදා: සුදු මල් සහ සිවුරු පූජා, දුප්පත් දැරියකගේ විවාහයට උදව් — සිකුරු පින."],
  7: ["Tuesday/Monday: meditation, pilgrimages, give to hermitages (aranya) — Ketu merit.", "අඟහරුවාදා/සඳුදා: භාවනාව, වන්දනා ගමන්, ආරණ්‍ය සේනාසනවලට දානය — කේතු පින."],
  8: ["Saturday: feed the poor and elderly, sesame and black cloth, clean a temple — Saturn merit.", "සෙනසුරාදා: දුප්පතුන්ට සහ වැඩිහිටියන්ට ආහාර, තල සහ කළු රෙදි, විහාර ශ්‍රමදානය — ශනි පින."],
  9: ["Tuesday: give blood, help soldiers and brothers, red lentils dana — Mars merit.", "අඟහරුවාදා: ලේ දන්, හමුදා සහ සහෝදරයන්ට උදව්, රතු පරිප්පු දානය — කුජ පින."],
};
const PINNACLE: Record<number, T2> = {
  1: ["independence and leadership", "ස්වාධීනත්වය සහ නායකත්වය"], 2: ["partnership and patience", "හවුල්කාරිත්වය සහ ඉවසීම"], 3: ["creativity and social success", "නිර්මාණශීලිත්වය සහ සමාජ සාර්ථකත්වය"],
  4: ["hard work and building foundations", "දැඩි වැඩ සහ පදනම් ගොඩනැඟීම"], 5: ["change, travel and freedom", "වෙනස, සංචාර සහ නිදහස"], 6: ["family, marriage and responsibility", "පවුල, විවාහය සහ වගකීම"],
  7: ["study, spirituality and inner growth", "අධ්‍යයනය, අධ්‍යාත්මිකත්වය සහ අභ්‍යන්තර වර්ධනය"], 8: ["money, power and achievement", "මුදල්, බලය සහ ජයග්‍රහණ"], 9: ["service, completion and compassion", "සේවය, සම්පූර්ණත්වය සහ කරුණාව"],
  11: ["spiritual insight and inspiration (master 11)", "අධ්‍යාත්මික අවබෝධය සහ ප්‍රේරණය (ප්‍රධාන අංක 11)"], 22: ["building something great (master 22)", "විශාල දෙයක් ගොඩනැඟීම (ප්‍රධාන අංක 22)"], 33: ["selfless teaching and healing (master 33)", "නිස්වාර්ථ ඉගැන්වීම සහ සුව කිරීම (ප්‍රධාන අංක 33)"],
};
export const CHALLENGE: Record<number, T2> = {
  0: ["the challenge of choice — all paths are open; choose wisely", "තේරීමේ අභියෝගය — සියලු මාර්ග විවෘතයි; නුවණින් තෝරන්න"],
  1: ["over-dependence vs. pride", "අධික රඳා පැවැත්ම සහ උඩඟුකම"], 2: ["over-sensitivity", "අධික සංවේදීතාව"], 3: ["scattered energy, self-doubt", "විසිරුණු ශක්තිය, ස්වයං සැකය"],
  4: ["laziness or rigidity", "අලසකම හෝ දැඩි බව"], 5: ["restlessness and excess", "නොසන්සුන්කම සහ අධිකත්වය"], 6: ["perfectionism in family matters", "පවුල් කටයුතුවල පරිපූර්ණතාවාදය"],
  7: ["isolation and distrust", "හුදෙකලාව සහ අවිශ්වාසය"], 8: ["greed or fear about money", "මුදල් පිළිබඳ කෑදරකම හෝ බිය"],
};

/** `back` adds that many past years before the current personal year (20-year view: back = 10). */
export function fullNumerology(date: string, name: string, now = new Date(), back = 0) {
  const [y, m, d] = date.split("-").map(Number);
  const moolanka = reduce9(d);
  const allDigits = date.replace(/\D/g, "").split("").map(Number);
  const rawTotal = allDigits.reduce((a, b) => a + b, 0);
  const bhagyanka = reduce9(rawTotal);
  const lifePath = reduceM(reduceM(m) + reduceM(d) + reduceM(sumDigits(y)));

  // Chaldean name number
  const letters = name.toUpperCase().replace(/[^A-Z]/g, "");
  const nameRaw = letters.split("").reduce((a, c) => a + (CHALDEAN[c] ?? 0), 0);
  const nameNum = nameRaw ? reduce9(nameRaw) : null;
  const nameOk = nameNum ? FRIEND[moolanka].includes(nameNum) && FRIEND[bhagyanka].includes(nameNum) : null;
  const goodNameNums = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => FRIEND[moolanka].includes(n) && FRIEND[bhagyanka].includes(n) && n !== 8 && n !== 4);

  // Lo Shu grid
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  allDigits.forEach((x) => { if (x) counts[x]++; });
  [moolanka, bhagyanka].forEach((x) => counts[x]++);
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] === 0);
  const repeated = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] >= 3);

  // Karmic debt
  const debts = new Set<number>();
  if ([13, 14, 16, 19].includes(d)) debts.add(d);
  for (let t = rawTotal; t > 9; t = sumDigits(t)) if ([13, 14, 16, 19].includes(t)) debts.add(t);
  if (nameRaw) for (let t = nameRaw; t > 9; t = sumDigits(t)) if ([13, 14, 16, 19].includes(t)) debts.add(t);

  // Pinnacles & challenges
  const mm = reduce9(m), dd = reduce9(d), yy = reduce9(sumDigits(y));
  const lp9 = reduce9(lifePath);
  const end1 = 36 - lp9;
  const pin = [reduceM(mm + dd), reduceM(dd + yy), 0, reduceM(mm + yy)];
  pin[2] = reduceM(reduce9(pin[0]) + reduce9(pin[1]));
  const ch1 = Math.abs(mm - dd), ch2 = Math.abs(dd - yy), ch3 = Math.abs(ch1 - ch2), ch4 = Math.abs(mm - yy);
  const ages = [[0, end1], [end1 + 1, end1 + 9], [end1 + 10, end1 + 18], [end1 + 19, 120]];
  const pinnacles = pin.map((p, i) => ({ n: p, from: y + ages[i][0], to: i === 3 ? null : y + ages[i][1], ageFrom: ages[i][0], ageTo: i === 3 ? null : ages[i][1], text: PINNACLE[p] ?? PINNACLE[reduce9(p)], challenge: [ch1, ch2, ch3, ch4][i] }));
  const age = now.getFullYear() - y - (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d) ? 1 : 0);

  // Personal years (10) and months (12)
  const py = (yr: number) => reduce9(reduce9(m) + reduce9(d) + reduce9(sumDigits(yr)));
  // the numerology year starts on the birthday
  const curYear = now.getMonth() + 1 > m || (now.getMonth() + 1 === m && now.getDate() >= d) ? now.getFullYear() : now.getFullYear() - 1;
  const firstYear = Math.max(y, curYear - back);
  const years = Array.from({ length: curYear + 10 - firstYear }, (_, i) => { const yr = firstYear + i; const n = py(yr); return { year: yr, n, en: PERSONAL_YEAR[n], si: PERSONAL_YEAR_SI[n], past: yr < curYear, current: yr === curYear }; });
  const months = Array.from({ length: 12 }, (_, i) => {
    const dt = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const yr = dt.getMonth() + 1 > m || (dt.getMonth() + 1 === m) ? dt.getFullYear() : dt.getFullYear() - 1;
    return { date: dt, n: reduce9(py(yr) + dt.getMonth() + 1) };
  });

  return {
    moolanka, bhagyanka, lifePath, rawTotal, nameRaw, nameNum, nameOk, goodNameNums, counts, missing, repeated,
    debts: [...debts], pinnacles, age, years, months,
    lifeText: [LIFE_PATH[lifePath] ?? LIFE_PATH[reduce9(lifePath)], LIFE_PATH_SI[lifePath] ?? LIFE_PATH_SI[reduce9(lifePath)] ?? ""] as T2,
  };
}
export const MONTH_TEXT: Record<number, T2> = {
  1: ["start something new", "අලුත් දෙයක් අරඹන්න"], 2: ["be patient, cooperate", "ඉවසන්න, සහයෝගයෙන් වැඩ කරන්න"], 3: ["social, creative, good news", "සමාජශීලී, නිර්මාණශීලී, සුබ ආරංචි"],
  4: ["hard work, organise", "දැඩි වැඩ, පිළිවෙළ"], 5: ["change, travel", "වෙනස්කම්, ගමන්"], 6: ["family and home", "පවුල සහ නිවස"],
  7: ["rest, study, meditate", "විවේකය, අධ්‍යයනය, භාවනාව"], 8: ["money and career gains", "මුදල් සහ රැකියා ලාභ"], 9: ["finish and let go", "අවසන් කර අත්හරින්න"],
};
