// Zi Wei Dou Shu (紫微斗數, "Purple Star") and Vietnamese Tử Vi Đẩu Số.
// Classical placement rules (紫微斗數全書 / 全集 school). Inputs: lunar year stem & branch,
// lunar month, lunar day and the double-hour branch. No astronomy beyond the lunar calendar is used —
// the "stars" are calendrical points, not physical bodies.
import { lunarDate, nayin, yearStem, yearBranch, hourBranch, type LunarZone, type LunarDate } from "../eastern/lunar";
import type { BirthInput } from "../astro/engine";

const mod12 = (x: number) => ((x % 12) + 12) % 12;

export type StarKind = "major" | "lucky" | "malefic" | "other";
export interface StarInfo { id: string; zh: string; py: string; vi: string; en: string; kind: StarKind }

export const STARS: Record<string, StarInfo> = {
  ziwei: { id: "ziwei", zh: "紫微", py: "Zǐwēi", vi: "Tử Vi", en: "Emperor", kind: "major" },
  tianji: { id: "tianji", zh: "天機", py: "Tiānjī", vi: "Thiên Cơ", en: "Strategist", kind: "major" },
  taiyang: { id: "taiyang", zh: "太陽", py: "Tàiyáng", vi: "Thái Dương", en: "Sun", kind: "major" },
  wuqu: { id: "wuqu", zh: "武曲", py: "Wǔqū", vi: "Vũ Khúc", en: "Treasurer", kind: "major" },
  tiantong: { id: "tiantong", zh: "天同", py: "Tiāntóng", vi: "Thiên Đồng", en: "Child", kind: "major" },
  lianzhen: { id: "lianzhen", zh: "廉貞", py: "Liánzhēn", vi: "Liêm Trinh", en: "Judge", kind: "major" },
  tianfu: { id: "tianfu", zh: "天府", py: "Tiānfǔ", vi: "Thiên Phủ", en: "Treasury", kind: "major" },
  taiyin: { id: "taiyin", zh: "太陰", py: "Tàiyīn", vi: "Thái Âm", en: "Moon", kind: "major" },
  tanlang: { id: "tanlang", zh: "貪狼", py: "Tānláng", vi: "Tham Lang", en: "Wolf", kind: "major" },
  jumen: { id: "jumen", zh: "巨門", py: "Jùmén", vi: "Cự Môn", en: "Great Gate", kind: "major" },
  tianxiang: { id: "tianxiang", zh: "天相", py: "Tiānxiàng", vi: "Thiên Tướng", en: "Minister", kind: "major" },
  tianliang: { id: "tianliang", zh: "天梁", py: "Tiānliáng", vi: "Thiên Lương", en: "Elder", kind: "major" },
  qisha: { id: "qisha", zh: "七殺", py: "Qīshā", vi: "Thất Sát", en: "General", kind: "major" },
  pojun: { id: "pojun", zh: "破軍", py: "Pòjūn", vi: "Phá Quân", en: "Vanguard", kind: "major" },
  wenchang: { id: "wenchang", zh: "文昌", py: "Wénchāng", vi: "Văn Xương", en: "Scholar", kind: "lucky" },
  wenqu: { id: "wenqu", zh: "文曲", py: "Wénqū", vi: "Văn Khúc", en: "Artist", kind: "lucky" },
  zuofu: { id: "zuofu", zh: "左輔", py: "Zuǒfǔ", vi: "Tả Phù", en: "Left Aide", kind: "lucky" },
  youbi: { id: "youbi", zh: "右弼", py: "Yòubì", vi: "Hữu Bật", en: "Right Aide", kind: "lucky" },
  tiankui: { id: "tiankui", zh: "天魁", py: "Tiānkuí", vi: "Thiên Khôi", en: "Noble (day)", kind: "lucky" },
  tianyue: { id: "tianyue", zh: "天鉞", py: "Tiānyuè", vi: "Thiên Việt", en: "Noble (night)", kind: "lucky" },
  lucun: { id: "lucun", zh: "祿存", py: "Lùcún", vi: "Lộc Tồn", en: "Prosperity", kind: "lucky" },
  tianma: { id: "tianma", zh: "天馬", py: "Tiānmǎ", vi: "Thiên Mã", en: "Sky Horse", kind: "other" },
  qingyang: { id: "qingyang", zh: "擎羊", py: "Qíngyáng", vi: "Kình Dương", en: "Ram", kind: "malefic" },
  tuoluo: { id: "tuoluo", zh: "陀羅", py: "Tuóluó", vi: "Đà La", en: "Spinning Top", kind: "malefic" },
  huoxing: { id: "huoxing", zh: "火星", py: "Huǒxīng", vi: "Hỏa Tinh", en: "Fire Star", kind: "malefic" },
  lingxing: { id: "lingxing", zh: "鈴星", py: "Língxīng", vi: "Linh Tinh", en: "Bell Star", kind: "malefic" },
  dikong: { id: "dikong", zh: "地空", py: "Dìkōng", vi: "Địa Không", en: "Void", kind: "malefic" },
  dijie: { id: "dijie", zh: "地劫", py: "Dìjié", vi: "Địa Kiếp", en: "Robbery", kind: "malefic" },
};

export const PALACES = [
  { zh: "命宮", vi: "Mệnh", en: "Life", si: "ජීවිතය" },
  { zh: "兄弟", vi: "Huynh Đệ", en: "Siblings", si: "සහෝදරයෝ" },
  { zh: "夫妻", vi: "Phu Thê", en: "Spouse", si: "විවාහය" },
  { zh: "子女", vi: "Tử Tức", en: "Children", si: "දරුවෝ" },
  { zh: "財帛", vi: "Tài Bạch", en: "Wealth", si: "ධනය" },
  { zh: "疾厄", vi: "Tật Ách", en: "Health", si: "සෞඛ්‍යය" },
  { zh: "遷移", vi: "Thiên Di", en: "Travel", si: "ගමන්" },
  { zh: "交友", vi: "Nô Bộc", en: "Friends", si: "මිතුරෝ" },
  { zh: "官祿", vi: "Quan Lộc", en: "Career", si: "වෘත්තිය" },
  { zh: "田宅", vi: "Điền Trạch", en: "Property", si: "දේපළ" },
  { zh: "福德", vi: "Phúc Đức", en: "Fortune", si: "සතුට/පින" },
  { zh: "父母", vi: "Phụ Mẫu", en: "Parents", si: "දෙමාපියෝ" },
];

export const HUA = [
  { zh: "化祿", vi: "Hóa Lộc", en: "Prosperity", si: "සමෘද්ධිය" },
  { zh: "化權", vi: "Hóa Quyền", en: "Power", si: "බලය" },
  { zh: "化科", vi: "Hóa Khoa", en: "Fame", si: "කීර්තිය" },
  { zh: "化忌", vi: "Hóa Kỵ", en: "Obstacle", si: "බාධාව" },
];

/** Four transformations (四化) by year stem: [祿, 權, 科, 忌]. 庚 follows the 全書 (太陽 武曲 太陰 天同). */
const SIHUA: string[][] = [
  ["lianzhen", "pojun", "wuqu", "taiyang"], ["tianji", "tianliang", "ziwei", "taiyin"],
  ["tiantong", "tianji", "wenchang", "lianzhen"], ["taiyin", "tiantong", "tianji", "jumen"],
  ["tanlang", "taiyin", "youbi", "tianji"], ["wuqu", "tanlang", "tianliang", "wenqu"],
  ["taiyang", "wuqu", "taiyin", "tiantong"], ["jumen", "taiyang", "wenqu", "wenchang"],
  ["tianliang", "ziwei", "zuofu", "wuqu"], ["pojun", "jumen", "taiyin", "tanlang"],
];

export const JU = { Water: 2, Wood: 3, Metal: 4, Earth: 5, Fire: 6 } as const;
export const JU_NAME: Record<number, { zh: string; vi: string; en: string }> = {
  2: { zh: "水二局", vi: "Thủy Nhị Cục", en: "Water 2" }, 3: { zh: "木三局", vi: "Mộc Tam Cục", en: "Wood 3" },
  4: { zh: "金四局", vi: "Kim Tứ Cục", en: "Metal 4" }, 5: { zh: "土五局", vi: "Thổ Ngũ Cục", en: "Earth 5" },
  6: { zh: "火六局", vi: "Hỏa Lục Cục", en: "Fire 6" },
};

export const CHANGSHENG = [
  { zh: "長生", vi: "Tràng Sinh", en: "Birth" }, { zh: "沐浴", vi: "Mộc Dục", en: "Bath" }, { zh: "冠帶", vi: "Quan Đới", en: "Cap & belt" },
  { zh: "臨官", vi: "Lâm Quan", en: "Office" }, { zh: "帝旺", vi: "Đế Vượng", en: "Peak" }, { zh: "衰", vi: "Suy", en: "Decline" },
  { zh: "病", vi: "Bệnh", en: "Sickness" }, { zh: "死", vi: "Tử", en: "Death" }, { zh: "墓", vi: "Mộ", en: "Tomb" },
  { zh: "絕", vi: "Tuyệt", en: "Extinction" }, { zh: "胎", vi: "Thai", en: "Conception" }, { zh: "養", vi: "Dưỡng", en: "Nurture" },
];

/** Position of 紫微 from the bureau number and the lunar day. */
export function ziweiPosition(ju: number, day: number) {
  let x = 0;
  while ((day + x) % ju !== 0) x++;
  const q = (day + x) / ju;
  return mod12(2 + q - 1 + (x % 2 ? -x : x));
}

export interface Palace {
  branch: number;
  stem: number;
  name: number; // index in PALACES
  stars: string[];
  hua: { star: string; type: number }[];
  decade: [number, number];
  changsheng: number;
  body: boolean;
}

export interface ZiweiChart {
  lunar: LunarDate;
  chartMonth: number;
  yStem: number;
  yBranch: number;
  hour: number;
  ming: number;
  shen: number;
  ju: number;
  forward: boolean;
  palaces: Palace[]; // indexed by branch 0..11
  dayShifted: boolean;
}

export function ziweiChart(input: BirthInput, zone: LunarZone = "CN"): ZiweiChart {
  const [hh] = input.time.split(":").map(Number);
  // The day begins at the 子 hour (23:00): births 23:00–23:59 take the next lunar day.
  let date = input.date;
  const dayShifted = hh >= 23;
  if (dayShifted) {
    const [y, m, d] = date.split("-").map(Number);
    date = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  }
  const lunar = lunarDate(date, zone);
  // Leap month: days 1–15 count as that month, 16+ as the next (common convention).
  const chartMonth = lunar.leap && lunar.day > 15 ? (lunar.month % 12) + 1 : lunar.month;
  const ys = yearStem(lunar.year);
  const yb = yearBranch(lunar.year);
  const h = hourBranch(hh);
  const ming = mod12(2 + (chartMonth - 1) - h);
  const shen = mod12(2 + (chartMonth - 1) + h);
  const tiger = ((ys % 5) * 2 + 2) % 10;
  const stemOf = (b: number) => (tiger + mod12(b - 2)) % 10;
  const ju = JU[nayin(stemOf(ming), ming).element];

  const at: string[][] = Array.from({ length: 12 }, () => []);
  const put = (id: string, b: number) => at[mod12(b)].push(id);

  const zw = ziweiPosition(ju, lunar.day);
  put("ziwei", zw); put("tianji", zw - 1); put("taiyang", zw - 3); put("wuqu", zw - 4); put("tiantong", zw - 5); put("lianzhen", zw - 8);
  const tf = mod12(4 - zw);
  put("tianfu", tf); put("taiyin", tf + 1); put("tanlang", tf + 2); put("jumen", tf + 3); put("tianxiang", tf + 4); put("tianliang", tf + 5); put("qisha", tf + 6); put("pojun", tf + 10);

  put("wenchang", 10 - h); put("wenqu", 4 + h);
  put("zuofu", 4 + chartMonth - 1); put("youbi", 10 - (chartMonth - 1));
  const KUI: [number, number][] = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]];
  put("tiankui", KUI[ys][0]); put("tianyue", KUI[ys][1]);
  const LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  put("lucun", LU[ys]); put("qingyang", LU[ys] + 1); put("tuoluo", LU[ys] - 1);
  // 火星/鈴星 starting palaces by year-branch triad (counted forward by hour from 子 hour)
  const triad = yb % 4; // 0: 申子辰, 1: 巳酉丑, 2: 寅午戌, 3: 亥卯未
  const HUO = [2, 3, 1, 9], LING = [10, 10, 3, 10];
  put("huoxing", HUO[triad] + h); put("lingxing", LING[triad] + h);
  put("dijie", 11 + h); put("dikong", 11 - h);
  const MA = [2, 11, 8, 5]; // 申子辰→寅, 巳酉丑→亥, 寅午戌→申, 亥卯未→巳
  put("tianma", MA[triad]);

  const male = input.gender !== "female";
  const yang = ys % 2 === 0;
  const forward = yang === male;
  const CS_START: Record<number, number> = { 2: 8, 5: 8, 3: 11, 4: 5, 6: 2 };
  const csStart = CS_START[ju];

  const palaces: Palace[] = Array.from({ length: 12 }, (_, b) => {
    const name = mod12(ming - b);
    const step = forward ? mod12(b - ming) : mod12(ming - b);
    return {
      branch: b,
      stem: stemOf(b),
      name,
      stars: at[b],
      hua: [],
      decade: [ju + step * 10, ju + step * 10 + 9],
      changsheng: forward ? mod12(b - csStart) : mod12(csStart - b),
      body: b === shen,
    };
  });
  SIHUA[ys].forEach((star, type) => {
    const p = palaces.find((pp) => pp.stars.includes(star));
    if (p) p.hua.push({ star, type });
  });

  return { lunar, chartMonth, yStem: ys, yBranch: yb, hour: h, ming, shen, ju, forward, palaces, dayShifted };
}

/** Nominal (East Asian, 虛歲) age in a given Gregorian year. */
export const nominalAge = (lunarBirthYear: number, year: number) => year - lunarBirthYear + 1;

/** Palace whose decade contains the nominal age. */
export const decadePalace = (c: ZiweiChart, age: number) => c.palaces.find((p) => age >= p.decade[0] && age <= p.decade[1]) ?? null;

/** Short readings for the 14 major stars (classical keywords). */
export const STAR_TEXT: Record<string, { en: string; si: string }> = {
  ziwei: { en: "Leadership, dignity and self-respect; wants to be in charge and is helped by superiors. Needs supporting stars, or becomes proud and lonely.", si: "නායකත්වය, ගෞරවය සහ ආත්ම ගරුත්වය; පාලනය කිරීමට කැමතියි, ඉහළ අයගෙන් උදව් ලැබේ. සහාය තරු නැත්නම් උඩඟු හා තනිකම." },
  tianji: { en: "Intelligence, planning and change; a quick, restless mind suited to advising, analysis and technical work.", si: "බුද්ධිය, සැලසුම් සහ වෙනස; උපදේශන, විශ්ලේෂණ හා තාක්ෂණික වැඩට සුදුසු වේගවත් නොසන්සුන් මනස." },
  taiyang: { en: "Generosity, public life and giving; brightness, reputation and the father/men in life. Works hard for others.", si: "ත්‍යාගශීලී බව, පොදු ජීවිතය සහ දීම; කීර්තිය, පියා/පිරිමින්. අන් අය වෙනුවෙන් වෙහෙසී වැඩ කරයි." },
  wuqu: { en: "Finance, decisiveness and hard work; the main wealth star — practical, direct, sometimes blunt.", si: "මූල්‍ය, තීරණශීලී බව සහ වෙහෙස; ප්‍රධාන ධන තරුව — ප්‍රායෝගික, සෘජු, සමහර විට රළු." },
  tiantong: { en: "Contentment, harmony and enjoyment; a gentle, easy-going nature that prospers after early effort.", si: "තෘප්තිය, සමගිය සහ විනෝදය; මුල් වෙහෙසින් පසු සමෘද්ධිමත් වන මෘදු, සැහැල්ලු ස්වභාවය." },
  lianzhen: { en: "Discipline, politics and passion; strong principles, attraction to rules, law or power — intense emotions.", si: "විනය, දේශපාලනය සහ ආශාව; ශක්තිමත් ප්‍රතිපත්ති, නීතියට/බලයට ආකර්ෂණය — තීව්‍ර හැඟීම්." },
  tianfu: { en: "Stability, saving and management; conservative, reliable, good at keeping and growing resources.", si: "ස්ථාවරත්වය, ඉතිරිකිරීම සහ කළමනාකරණය; සම්ප්‍රදායික, විශ්වාසවන්ත, සම්පත් රැකීමට දක්ෂයි." },
  taiyin: { en: "Property, refinement and feeling; the mother/women in life, quiet wealth, real estate, sensitivity.", si: "දේපළ, සියුම් බව සහ හැඟීම; මව/කාන්තාවන්, නිහඬ ධනය, ඉඩම්, සංවේදීතාව." },
  tanlang: { en: "Desire, charm and talent; social, artistic, ambitious — many interests, appetite for pleasure and success.", si: "ආශාව, ආකර්ෂණය සහ දක්ෂතාව; සමාජශීලී, කලාත්මක, අභිලාෂී — බොහෝ උනන්දු." },
  jumen: { en: "Speech, debate and investigation; success through words (law, teaching, sales) but prone to disputes and gossip.", si: "කථනය, විවාදය සහ විමර්ශනය; වචනයෙන් සාර්ථකත්වය (නීතිය, ඉගැන්වීම, විකුණුම්) නමුත් ආරවුල් හා කේලාම්." },
  tianxiang: { en: "Service, fairness and support; a helpful, diplomatic second-in-command who keeps things in order.", si: "සේවය, සාධාරණත්වය සහ සහාය; උදව් කරන, රාජ්‍යතාන්ත්‍රික දෙවැනි නායකයා." },
  tianliang: { en: "Protection, wisdom and seniority; an elder's star — guidance, medicine, insurance; escapes danger.", si: "ආරක්ෂාව, ප්‍රඥාව සහ ජ්‍යෙෂ්ඨත්වය; වැඩිහිටියාගේ තරුව — මඟපෙන්වීම, වෛද්‍ය; අනතුරුවලින් ගැලවේ." },
  qisha: { en: "Courage, independence and action; a pioneer who breaks through obstacles — ups and downs, strong will.", si: "ධෛර්යය, ස්වාධීනත්වය සහ ක්‍රියාව; බාධා බිඳින පුරෝගාමියා — උස්පහත්, ශක්තිමත් කැමැත්ත." },
  pojun: { en: "Change, destruction and renewal; breaks the old to build the new — restless, bold, many life changes.", si: "වෙනස, විනාශය සහ අලුත් කිරීම; පැරණිය බිඳ නව ගොඩනඟයි — නොසන්සුන්, නිර්භීත, බොහෝ වෙනස්කම්." },
};

/** 流年 (annual) view: the palace of the year's branch and that year's four transformations. */
export function annualView(c: ZiweiChart, year: number) {
  const ys = yearStem(year), yb = yearBranch(year);
  const hua = SIHUA[ys].map((star, type) => ({ star, type, branch: c.palaces.find((p) => p.stars.includes(star))?.branch ?? -1 }));
  return { year, stem: ys, branch: yb, palace: c.palaces[yb], hua, age: nominalAge(c.lunar.year, year), decade: decadePalace(c, nominalAge(c.lunar.year, year)) };
}
