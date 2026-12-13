// Japanese calendrical divination (暦注) in the Onmyōdō lineage:
//  - 干支 (eto) of year and day, 恵方 (ehō, lucky direction of the year)
//  - 六曜 (rokuyō) from the Japanese lunar calendar (旧暦, JST)
//  - 十二直 (jūni-choku) from the day branch and the solar month
//  - 九星気学 (Kyūsei kigaku, Nine Star Ki): natal year/month stars, the year board (年盤),
//    the standard unlucky directions (五黄殺, 暗剣殺, 歳破, 本命殺, 本命的殺) and lucky directions.
// Note: Kyūsei kigaku was systematised in the 20th century (Sonoda Shinjirō, 1924) from older
// 九星 and Onmyōdō calendar lore; the Heian-period Onmyōryō bureau did not use this exact system.
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import { lunarDate, yearBranch, yearStem } from "../eastern/lunar";

const mod = (x: number, n: number) => ((x % n) + n) % n;
const norm = (x: number) => mod(x, 360);

export const STEM_JA = ["きのえ", "きのと", "ひのえ", "ひのと", "つちのえ", "つちのと", "かのえ", "かのと", "みずのえ", "みずのと"];
export const STEM_KANJI = "甲乙丙丁戊己庚辛壬癸";
export const BRANCH_KANJI = "子丑寅卯辰巳午未申酉戌亥";
export const BRANCH_JA = ["ね", "うし", "とら", "う", "たつ", "み", "うま", "ひつじ", "さる", "とり", "いぬ", "い"];
export const ANIMAL_EN = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Sheep", "Monkey", "Rooster", "Dog", "Wild Boar"];

export const STARS9 = [
  { n: 1, kanji: "一白水星", en: "1 White Water", el: 4, color: "#f8fafc" },
  { n: 2, kanji: "二黒土星", en: "2 Black Earth", el: 2, color: "#374151" },
  { n: 3, kanji: "三碧木星", en: "3 Jade Wood", el: 0, color: "#3b82f6" },
  { n: 4, kanji: "四緑木星", en: "4 Green Wood", el: 0, color: "#22c55e" },
  { n: 5, kanji: "五黄土星", en: "5 Yellow Earth", el: 2, color: "#eab308" },
  { n: 6, kanji: "六白金星", en: "6 White Metal", el: 3, color: "#e5e7eb" },
  { n: 7, kanji: "七赤金星", en: "7 Red Metal", el: 3, color: "#ef4444" },
  { n: 8, kanji: "八白土星", en: "8 White Earth", el: 2, color: "#fde68a" },
  { n: 9, kanji: "九紫火星", en: "9 Purple Fire", el: 1, color: "#a855f7" },
];
export const STAR_TEXT: Record<number, [string, string]> = {
  1: ["Water: adaptable, diplomatic, deep thinker; quiet strength, good at connecting people.", "ජලය: අනුවර්තනශීලී, රාජ්‍යතාන්ත්‍රික, ගැඹුරු චින්තකයෙක්."],
  2: ["Earth (field): devoted, patient, supportive; success through steady service.", "පස (කෙත): කැපවූ, ඉවසිලිවන්ත, සහාය දක්වන; ස්ථාවර සේවයෙන් සාර්ථකයි."],
  3: ["Wood (thunder): energetic, quick, outspoken; a pioneer full of new ideas.", "දැව (අකුණු): ශක්තිමත්, වේගවත්, නව අදහස් පිරි පුරෝගාමියෙක්."],
  4: ["Wood (wind): gentle, sociable, trusted; good at communication and harmony.", "දැව (සුළඟ): මෘදු, සමාජශීලී, විශ්වාසවන්ත; සන්නිවේදනයට දක්ෂයි."],
  5: ["Earth (centre): powerful, self-reliant, strong will; a leader with great ups and downs.", "පස (මැද): බලවත්, ස්වාධීන, දැඩි කැමැත්ත; උස්පහත් සහිත නායකයෙක්."],
  6: ["Metal (heaven): principled, responsible, proud; natural authority.", "ලෝහ (ස්වර්ගය): ප්‍රතිපත්තිගරුක, වගකීම් සහිත; ස්වාභාවික අධිකාරය."],
  7: ["Metal (lake): charming, eloquent, enjoys life; good with money and people.", "ලෝහ (විල): ආකර්ෂණීය, කථික, ජීවිතය විඳින; මුදල් හා මිනිසුන් සමඟ දක්ෂයි."],
  8: ["Earth (mountain): steady, determined, family-minded; changes bring growth.", "පස (කන්ද): ස්ථාවර, අධිෂ්ඨානශීලී, පවුලට ලැදි; වෙනස්කම් වර්ධනය ගෙනේ."],
  9: ["Fire: bright, intuitive, artistic, wants recognition; quick insight.", "ගින්න: දීප්තිමත්, අන්තර් ඥානය, කලාත්මක; පිළිගැනීමට කැමතියි."],
};

/** Lo Shu positions: index = palace order [SE, S, SW, E, C, W, NE, N, NW], with 5 at centre. */
export const PALACE_DIR = ["SE", "S", "SW", "E", "C", "W", "NE", "N", "NW"] as const;
const LOSHU = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const OPP: Record<string, string> = { N: "S", S: "N", E: "W", W: "E", NE: "SW", SW: "NE", SE: "NW", NW: "SE", C: "C" };
const BRANCH_DIR = ["N", "NE", "NE", "E", "SE", "SE", "S", "SW", "SW", "W", "NW", "NW"];
export const DIR_JA: Record<string, string> = { N: "北", S: "南", E: "東", W: "西", NE: "北東", SE: "南東", SW: "南西", NW: "北西", C: "中央" };

/** Board with star `c` at the centre: star in each palace (flying forward). */
export const board = (c: number) => LOSHU.map((n) => mod(n - 1 + c - 5, 9) + 1);

/** Kyūsei year star (from 立春); 1999 = 一白. */
export const yearStar = (y: number) => 1 + mod(1999 - y, 9);
/** Month star: m = 0 for the 寅 month (from 立春). */
export function monthStar(ys: number, m: number) {
  const start = [1, 4, 7].includes(ys) ? 8 : [2, 5, 8].includes(ys) ? 2 : 5;
  return mod(start - 1 - m, 9) + 1;
}

export const ROKUYO = [
  { kanji: "大安", ja: "たいあん", en: "Taian — great peace: lucky all day (weddings, openings)" },
  { kanji: "赤口", ja: "しゃっこう", en: "Shakkō — red mouth: unlucky except around noon" },
  { kanji: "先勝", ja: "せんしょう", en: "Senshō — win first: lucky in the morning" },
  { kanji: "友引", ja: "ともびき", en: "Tomobiki — pull a friend: good for celebrations, avoid funerals" },
  { kanji: "先負", ja: "せんぶ", en: "Senbu — lose first: calm afternoon is better" },
  { kanji: "仏滅", ja: "ぶつめつ", en: "Butsumetsu — Buddha's death: the least lucky day" },
];
export const rokuyo = (lunarMonth: number, lunarDay: number) => mod(lunarMonth + lunarDay, 6);

export const CHOKU = [
  { kanji: "建", en: "Tatsu — establish: good for starting, bad for moving earth" },
  { kanji: "除", en: "Nozoku — remove: good for cleaning, medicine, exorcism" },
  { kanji: "満", en: "Mitsu — full: good for celebrations, moving in, marriage" },
  { kanji: "平", en: "Taira — level: good for roads, marriage, harmony" },
  { kanji: "定", en: "Sadan — settle: good for contracts, buildings, marriage" },
  { kanji: "執", en: "Toru — take: good for planting and collecting" },
  { kanji: "破", en: "Yaburu — break: avoid celebrations and contracts" },
  { kanji: "危", en: "Ayafu — danger: be careful, avoid travel and heights" },
  { kanji: "成", en: "Naru — accomplish: good for new ventures, opening shop" },
  { kanji: "納", en: "Osamu — receive: good for harvest and buying" },
  { kanji: "開", en: "Hiraku — open: good for building, marriage, starting school" },
  { kanji: "閉", en: "Tozu — close: good for storing, bad for openings" },
];

/** 恵方 by year stem. */
export function eho(y: number) {
  const s = yearStem(y);
  if (s === 0 || s === 5) return { stem: "甲", dir: "ENE", ja: "東北東", deg: 75 };
  if (s === 1 || s === 6) return { stem: "庚", dir: "WSW", ja: "西南西", deg: 255 };
  if (s === 3 || s === 8) return { stem: "壬", dir: "NNW", ja: "北北西", deg: 345 };
  return { stem: "丙", dir: "SSE", ja: "南南東", deg: 165 };
}

const jdnOf = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 86400000 + 2440588); };
const dayPillar = (iso: string) => { const i = mod(jdnOf(iso) + 49, 60); return { stem: i % 10, branch: i % 12 }; };

/** Solar month index (0 = 寅 month from 立春) at an instant. */
const solarMonth = (t: Date) => Math.floor(norm(Astronomy.SunPosition(t).elon - 315) / 30);

/** Day notes for a civil date in Japan. */
export function dayNotes(iso: string) {
  const L = lunarDate(iso, "JP");
  const dp = dayPillar(iso);
  const noonJst = new Date(Date.parse(iso + "T03:00:00Z"));
  const sm = solarMonth(noonJst);
  const monthBranch = mod(sm + 2, 12);
  return { iso, lunar: L, day: dp, rokuyo: rokuyo(L.month, L.day), choku: mod(dp.branch - monthBranch, 12) };
}

/** Year board with the standard unlucky directions for a given natal star. */
export function yearBoard(y: number, honmei: number) {
  const center = yearStar(y);
  const b = board(center);
  const dirOf = (star: number) => PALACE_DIR[b.indexOf(star)];
  const gooh = dirOf(5);
  const anken = OPP[gooh];
  const saiha = OPP[BRANCH_DIR[yearBranch(y)]];
  const honmeiSatsu = dirOf(honmei);
  const honmeiTeki = OPP[honmeiSatsu];
  const bad = new Set([gooh, anken, saiha, honmeiSatsu, honmeiTeki, "C"]);
  // Compatible stars: same element (not itself), produces it, or produced by it; 5 never lucky.
  const e = STARS9[honmei - 1].el;
  const good = STARS9.filter((s) => s.n !== 5 && s.n !== honmei && (s.el === e || mod(s.el + 1, 5) === e || mod(e + 1, 5) === s.el)).map((s) => s.n);
  const lucky = good.map((n) => ({ star: n, dir: dirOf(n) })).filter((x) => !bad.has(x.dir));
  return { year: y, center, board: b, gooh, anken, saiha, honmeiSatsu, honmeiTeki, lucky };
}

export function japaneseChart(input: BirthInput) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const g = Number(input.date.slice(0, 4));
  const risshun = Astronomy.SearchSunLongitude(315, new Date(Date.UTC(g, 0, 20)), 30)!.date;
  const y = utc < risshun ? g - 1 : g;
  const honmei = yearStar(y);
  const sm = solarMonth(utc);
  const getsumei = monthStar(honmei, sm);
  const notes = dayNotes(input.date);
  return { kigakuYear: y, risshun, honmei, getsumei, solarMonth: sm, yStem: yearStem(y), yBranch: yearBranch(y), ...notes };
}
export type JapaneseChart = ReturnType<typeof japaneseChart>;
