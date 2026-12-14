// Written reading for the Lunar Return — the month ahead from the current return chart, plus a month-by-month timeline.
import { SIGN_NAMES, SIGN_SI } from "../hellenistic/engine";
import type { WBody } from "../western/engine";
import type { LunarReturn, LunarReturnChart } from "../lunarreturn/engine";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";

export const LR_P_SI: Record<string, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු", Uranus: "යුරේනස්", Neptune: "නෙප්චූන්", Pluto: "ප්ලූටෝ" };
/** What a house means for one month (the usual lunar-return reading of the houses). */
export const LR_HOUSE: Bi[] = [
  ["yourself, your body and how you come across", "ඔබම, ශරීරය හා ඔබ පෙනී සිටින ආකාරය"],
  ["money, earnings and possessions", "මුදල්, ආදායම හා දේපළ"],
  ["messages, short trips, siblings and neighbours", "පණිවිඩ, කෙටි ගමන්, සහෝදරයන් හා අසල්වැසියන්"],
  ["home, family, property and your private life", "නිවස, පවුල, දේපළ හා පෞද්ගලික ජීවිතය"],
  ["romance, children, creativity and enjoyment", "ප්‍රේමය, දරුවන්, නිර්මාණශීලීත්වය හා විනෝදය"],
  ["daily work, routines and health", "දෛනික වැඩ, පුරුදු හා සෞඛ්‍යය"],
  ["partner, marriage, contracts and other people", "සහකරු, විවාහය, ගිවිසුම් හා අන් අය"],
  ["shared money, debts, deep change", "හවුල් මුදල්, ණය, ගැඹුරු වෙනස්කම්"],
  ["travel, study, belief and the wider world", "ගමන්, අධ්‍යාපනය, විශ්වාසය හා පුළුල් ලෝකය"],
  ["career, reputation and public standing", "වෘත්තිය, කීර්තිය හා සමාජ තත්ත්වය"],
  ["friends, groups, hopes and gains", "මිතුරන්, කණ්ඩායම්, බලාපොරොත්තු හා ලාභ"],
  ["rest, retreat, hidden matters and inner life", "විවේකය, හුදෙකලාව, සැඟවුණු කාරණා හා අභ්‍යන්තර ජීවිතය"],
];
const NATURE: Record<WBody, number> = { Jupiter: 1, Venus: 1, Sun: 0.5, Moon: 0.25, Mercury: 0, Mars: -1, Saturn: -1, Uranus: -0.5, Neptune: -0.25, Pluto: -0.5 };
const ACTION: Record<WBody, Bi> = {
  Sun: ["puts your attention and energy here", "ඔබේ අවධානය හා ශක්තිය මෙහි යොමු කරයි"],
  Moon: ["makes this the emotional centre of the month", "මෙය මාසයේ හැඟීම්වල කේන්ද්‍රය කරයි"],
  Mercury: ["brings talks, paperwork and decisions here", "සාකච්ඡා, ලියකියවිලි හා තීරණ මෙහි ගෙන එයි"],
  Venus: ["brings pleasure, kindness and easy help here", "සතුට, කරුණාව හා පහසු උපකාර මෙහි ගෙන එයි"],
  Mars: ["brings energy but also haste, friction or a push to act", "ශක්තිය මෙන්ම ඉක්මන්කම, ගැටුම් හෝ ක්‍රියාවට පෙළඹීම ගෙන එයි"],
  Jupiter: ["opens doors and brings growth and support", "දොරටු විවෘත කර වර්ධනය හා සහාය ගෙන එයි"],
  Saturn: ["asks for patience and duty; results come slowly", "ඉවසීම හා වගකීම ඉල්ලයි; ප්‍රතිඵල සෙමින් ලැබේ"],
  Uranus: ["brings the unexpected — sudden changes", "අනපේක්ෂිත දේ — හදිසි වෙනස්කම් ගෙන එයි"],
  Neptune: ["blurs things — trust carefully, rest and imagine", "දේවල් නොපැහැදිලි කරයි — ප්‍රවේශමෙන් විශ්වාස කරන්න, විවේක ගන්න"],
  Pluto: ["brings intensity and something that must be transformed", "තීව්‍රතාව හා පරිවර්තනය විය යුතු දෙයක් ගෙන එයි"],
};
const dt = (d: Date, tz: string) => d.toLocaleString("en-GB", { timeZone: tz, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const inHouses = (r: LunarReturn, hs: number[]) => r.points.filter((p) => hs.includes(p.house));
const houseText = (r: LunarReturn, hs: number[]): Bi[] =>
  hs.map((h) => {
    const ps = inHouses(r, [h]);
    return ps.length
      ? bi(`House ${h} (${LR_HOUSE[h - 1][0]}): ${ps.map((p) => `${p.id} ${ACTION[p.id][0]}`).join("; ")}.`, `${h} භාවය (${LR_HOUSE[h - 1][1]}): ${ps.map((p) => `${LR_P_SI[p.id]} ${ACTION[p.id][1]}`).join("; ")}.`)
      : bi(`House ${h} (${LR_HOUSE[h - 1][0]}) is empty this month — no special emphasis; matters here run as usual.`, `${h} භාවය (${LR_HOUSE[h - 1][1]}) මෙම මාසයේ හිස්ය — විශේෂ අවධාරණයක් නැත; සාමාන්‍ය පරිදි සිදු වේ.`);
  });
const monthScore = (r: LunarReturn) => r.points.filter((p) => p.id !== "Moon").reduce((a, p) => a + ([1, 4, 7, 10].includes(p.house) ? NATURE[p.id] : 0), 0) + ([6, 8, 12].includes(r.moonHouse) ? -1 : [1, 5, 9, 10, 11].includes(r.moonHouse) ? 0.5 : 0);

export function lunarReturnReading(c: LunarReturnChart, now: Date): SystemReading {
  const r = c.returns[Math.max(0, c.current)];
  const tz = c.at.timezone;
  const next = c.returns[c.current + 1];
  const sc = (hs: number[], extra: WBody[] = []) => inHouses(r, hs).reduce((a, p) => a + NATURE[p.id], 0) + r.points.filter((p) => extra.includes(p.id) && [1, 4, 7, 10].includes(p.house)).reduce((a, p) => a + NATURE[p.id] / 2, 0);
  const area = (a: RArea, hs: number[], extra: WBody[], lead: Bi[] = []): AreaReading => ({ area: a, score: scoreOf(sc(hs, extra), 1, -1), text: [...lead, ...houseText(r, hs)], why: [] });
  const ang = r.angular.filter((p) => p !== "Moon");

  const areas: AreaReading[] = [
    area("personality", [1], [], [
      bi(`This month's return Ascendant is ${SIGN_NAMES[r.ascSign]}: you meet the month in a ${SIGN_NAMES[r.ascSign]} mood. It falls in your natal house ${r.ascInNatalHouse} — ${LR_HOUSE[r.ascInNatalHouse - 1][0]} — which is where the month quietly turns your attention.`, `මෙම මාසයේ ආපසු පැමිණීමේ ලග්නය ${SIGN_SI[r.ascSign]}: ඔබ මාසයට මුහුණ දෙන්නේ ${SIGN_SI[r.ascSign]} ස්වභාවයෙනි. එය ඔබේ උපන් කේන්දරයේ ${r.ascInNatalHouse} භාවයේ වැටේ — ${LR_HOUSE[r.ascInNatalHouse - 1][1]} — මාසය නිහඬව ඔබේ අවධානය යොමු කරන්නේ එතැනටයි.`),
      bi(`The Moon itself sits in house ${r.moonHouse}: ${LR_HOUSE[r.moonHouse - 1][0]} is the emotional centre of this month.`, `සඳු ${r.moonHouse} භාවයේ සිටී: ${LR_HOUSE[r.moonHouse - 1][1]} මෙම මාසයේ හැඟීම්වල කේන්ද්‍රයයි.`),
      ang.length
        ? bi(`Planets on the angles (houses 1, 4, 7, 10) are the loudest this month: ${ang.join(", ")}.`, `කේන්ද්‍රවල (1, 4, 7, 10 භාව) සිටින ග්‍රහයන් මෙම මාසයේ වඩාත් බලවත්ය: ${ang.map((p) => LR_P_SI[p]).join(", ")}.`)
        : bi("No planet besides the Moon is on an angle — a quieter month without one dominating theme.", "සඳු හැර කිසිදු ග්‍රහයෙක් කේන්ද්‍රයක නැත — එක් ප්‍රධාන තේමාවක් නැති නිහඬ මාසයකි."),
    ]),
    area("career", [10, 6], ["Saturn", "Sun"]),
    area("money", [2, 8, 11], ["Jupiter", "Venus"]),
    area("marriage", [7, 5], ["Venus"]),
    area("health", [6, 12], ["Mars"], [bi("A lunar return describes one month only; for any health concern please see a doctor.", "ලූනර් රිටර්න් එක මාසයක් පමණක් විස්තර කරයි; සෞඛ්‍ය ගැටලුවකට වෛද්‍යවරයෙකු හමුවන්න.")]),
    area("family", [4], ["Moon"]),
    area("education", [3, 9], ["Mercury"]),
  ];

  const timing: TimingItem[] = c.returns.map((x, i) => {
    const a = x.angular.filter((p) => p !== "Moon"), s = monthScore(x);
    return {
      when: bi(`${dt(x.t, tz)} · Moon in house ${x.moonHouse} · Asc ${SIGN_NAMES[x.ascSign]}`, `${dt(x.t, tz)} · සඳු ${x.moonHouse} භාවය · ලග්නය ${SIGN_SI[x.ascSign]}`),
      text: bi(`Focus: ${LR_HOUSE[x.moonHouse - 1][0]}. ${a.length ? `On the angles: ${a.join(", ")}.` : "No planet on the angles."} Return Ascendant in natal house ${x.ascInNatalHouse} (${LR_HOUSE[x.ascInNatalHouse - 1][0]}).`, `අවධානය: ${LR_HOUSE[x.moonHouse - 1][1]}. ${a.length ? `කේන්ද්‍රවල: ${a.map((p) => LR_P_SI[p]).join(", ")}.` : "කේන්ද්‍රවල ග්‍රහයන් නැත."} ලග්නය උපන් ${x.ascInNatalHouse} භාවයේ (${LR_HOUSE[x.ascInNatalHouse - 1][1]}).`),
      score: scoreOf(s, 1, -1), current: i === c.current, past: i < c.current,
    };
  });

  const best = c.returns.filter((_, i) => i > c.current).sort((a, b) => monthScore(b) - monthScore(a))[0];
  return {
    id: "lunarreturn",
    name: bi("Lunar Return", "ලූනර් රිටර්න් (මාසික සඳු ආපසු පැමිණීම)"),
    overview: [
      bi(`Every 27–28 days the Moon comes back to the exact place it held when you were born (${c.natalMoon.toFixed(2)}° tropical, ${SIGN_NAMES[Math.floor(c.natalMoon / 30)]}). A chart cast for that moment, for where you are (${c.at.place}), describes the month until the next return. The current return began ${dt(r.t, tz)}${next ? `; the next is ${dt(next.t, tz)}` : ""}.`, `සෑම දින 27–28 කට වරක් සඳු ඔබ උපන් මොහොතේ සිටි නිශ්චිත ස්ථානයට (සායන ${c.natalMoon.toFixed(2)}°, ${SIGN_SI[Math.floor(c.natalMoon / 30)]}) නැවත පැමිණේ. ඔබ සිටින ස්ථානයට (${c.at.place}) එම මොහොතට සාදන කේන්දරය ඊළඟ ආපසු පැමිණීම තෙක් මාසය විස්තර කරයි. වත්මන් චක්‍රය ${dt(r.t, tz)} ආරම්භ විය${next ? `; ඊළඟ එක ${dt(next.t, tz)}` : ""}.`),
      bi("A modern Western technique: it shows the mood and focus of a month, not fixed events. Read it together with your birth chart.", "නූතන බටහිර ක්‍රමයකි: එය මාසයක මනෝභාවය හා අවධානය පෙන්වයි, ස්ථිර සිදුවීම් නොවේ. ඔබේ උපන් කේන්දරය සමඟ කියවන්න."),
    ],
    areas,
    timing,
    advice: [
      bi(`Put this month's effort into ${LR_HOUSE[r.moonHouse - 1][0]} — that is where the Moon asks you to be present.`, `මෙම මාසයේ උත්සාහය ${LR_HOUSE[r.moonHouse - 1][1]} වෙත යොමු කරන්න — සඳු ඔබෙන් ඉල්ලන්නේ එයයි.`),
      ...(best ? [bi(`The most supportive coming month by this chart begins ${dt(best.t, tz)} — a good window to start important things.`, `මෙම ක්‍රමයට අනුව ඉදිරියේ වඩාත් සහායක මාසය ${dt(best.t, tz)} ආරම්භ වේ — වැදගත් දේ ආරම්භ කිරීමට හොඳ කාලයකි.`)] : []),
      bi("If you travel near a return date, the chart for where you actually are applies — change the place above to see it.", "ආපසු පැමිණීමේ දිනයට ආසන්නව ඔබ ගමන් කරන්නේ නම්, ඔබ සිටින ස්ථානයේ කේන්දරය අදාළ වේ — එය බැලීමට ඉහත ස්ථානය වෙනස් කරන්න."),
    ],
    remedies: [
      bi("On the day of each return, take a quiet moment to set one intention for the month — the Moon's return is a natural fresh start.", "සෑම ආපසු පැමිණීමේ දිනකම මාසය සඳහා එක් අරමුණක් තැබීමට නිහඬ මොහොතක් ගන්න — සඳුගේ ආපසු පැමිණීම ස්වාභාවික නව ආරම්භයකි."),
      bi("In months with Mars or Saturn on an angle, slow down, avoid quarrels and drive carefully; in Sri Lankan custom, a pirith chanting or a dana that month brings calm.", "කුජ හෝ සෙනසුරු කේන්ද්‍රයක සිටින මාසවල සෙමින් කටයුතු කරන්න, ආරවුල් වළක්වන්න, ප්‍රවේශමෙන් රිය පදවන්න; ශ්‍රී ලාංකික සිරිතට අනුව එම මාසයේ පිරිත් දේශනාවක් හෝ දානයක් සන්සුන්කම ගෙනෙයි."),
    ],
    method: bi(`Return moment: exact tropical Moon longitude (astronomy-engine; checked against Swiss Ephemeris to seconds). Ascendant/MC for ${c.at.place}; whole-sign houses from the return Ascendant; angular planets = houses 1, 4, 7, 10. Months scored by benefics/malefics on the angles and the Moon's house.`, `ආපසු පැමිණීමේ මොහොත: නිශ්චිත සායන සඳු දේශාංශය (Swiss Ephemeris සමඟ තත්පර දක්වා සසඳා ඇත). ${c.at.place} සඳහා ලග්නය; සම්පූර්ණ-රාශි භාව; කේන්ද්‍ර ග්‍රහයන් = 1, 4, 7, 10 භාව.`),
  };
}
