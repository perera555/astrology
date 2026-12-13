// Deeper numerology: Pythagorean Expression / Soul Urge / Personality / Maturity, Cheiro compound name
// meaning, birthday meaning, career, health, compatible partner numbers, exact year dates and best months.
import { FRIEND, fullNumerology, reduce9, reduceM } from "./numerology";

type T2 = [string, string];
const PYTH: Record<string, number> = {};
"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach((c, i) => (PYTH[c] = (i % 9) + 1));
const VOWELS = new Set(["A", "E", "I", "O", "U"]);

export const CORE_MEAN: Record<number, T2> = {
  1: ["independence, leadership, originality", "ස්වාධීනත්වය, නායකත්වය, ස්වතන්ත්‍ර අදහස්"],
  2: ["harmony, partnership, sensitivity", "සමගිය, හවුල්කාරිත්වය, සංවේදීතාව"],
  3: ["expression, joy, creativity", "ප්‍රකාශනය, සතුට, නිර්මාණශීලිත්වය"],
  4: ["order, stability, hard work", "පිළිවෙළ, ස්ථාවරත්වය, දැඩි වැඩ"],
  5: ["freedom, change, adventure", "නිදහස, වෙනස, වික්‍රමය"],
  6: ["love, family, responsibility", "ආදරය, පවුල, වගකීම"],
  7: ["wisdom, spirituality, analysis", "ප්‍රඥාව, අධ්‍යාත්මිකත්වය, විශ්ලේෂණය"],
  8: ["power, money, achievement", "බලය, මුදල්, ජයග්‍රහණ"],
  9: ["compassion, service, completion", "කරුණාව, සේවය, සම්පූර්ණත්වය"],
  11: ["intuition and spiritual inspiration", "අන්තර්ඥානය සහ අධ්‍යාත්මික ප්‍රේරණය"],
  22: ["the master builder — big lasting works", "ප්‍රධාන නිර්මාණකරු — විශාල කල් පවතින කාර්ය"],
  33: ["the master teacher — selfless love", "ප්‍රධාන ගුරුවරයා — නිස්වාර්ථ ආදරය"],
};
// Cheiro compound numbers (name totals)
export const COMPOUND: Record<number, T2> = {
  10: ["Wheel of Fortune — honour, rising by your own deeds; fortunate", "වාසනා රෝදය — ගෞරවය, තමාගේම ක්‍රියාවෙන් නැඟීම; වාසනාවන්තයි"],
  11: ["hidden dangers and trials; faith brings victory", "සැඟවුණු අනතුරු සහ පරීක්ෂණ; ශ්‍රද්ධාවෙන් ජය"],
  12: ["sacrifice — others gain from you; be careful", "කැපකිරීම — අනුන් ඔබෙන් ප්‍රයෝජන ගනී; ප්‍රවේශම් වන්න"],
  13: ["change of plans, upheaval — power if used wisely", "සැලසුම් වෙනස්වීම, කැළඹීම — නුවණින් යෙදුවොත් බලය"],
  14: ["movement, trade, risks with speculation", "චලනය, වෙළඳාම, අනුමාන ආයෝජන අවදානම්"],
  15: ["charm, gifts from others; very fortunate for money", "ආකර්ෂණය, අනුන්ගෙන් තෑගි; මුදලට ඉතා වාසනාවන්තයි"],
  16: ["the shattered tower — sudden falls; plan carefully", "බිඳුණු කුළුණ — හදිසි වැටීම්; ප්‍රවේශමෙන් සැලසුම් කරන්න"],
  17: ["the star of the Magi — rises above trials; lasting name", "මාගි තරුව — දුෂ්කරතා ඉක්මවා නැඟීම; කල් පවතින නාමය"],
  18: ["conflicts, deception, enemies — spiritual effort needed", "ගැටුම්, රැවටීම්, සතුරන් — අධ්‍යාත්මික උත්සාහය අවශ්‍යයි"],
  19: ["the Prince of Heaven — success, honour, happiness", "ස්වර්ගයේ කුමරා — සාර්ථකත්වය, ගෞරවය, සතුට"],
  20: ["the awakening — new purpose; material gains slower", "අවදි වීම — නව අරමුණක්; භෞතික ලාභ සෙමින්"],
  21: ["the crown of the Magi — success after long struggle", "මාගි ඔටුන්න — දිගු අරගලයෙන් පසු සාර්ථකත්වය"],
  22: ["illusion, false judgement — guard against bad advice", "මායාව, වැරදි තීරණ — නරක උපදෙස්වලින් ආරක්ෂා වන්න"],
  23: ["the Royal Star of the Lion — help from superiors; very lucky", "සිංහයාගේ රාජකීය තරුව — ඉහළ අයගෙන් උදව්; ඉතා වාසනාවන්තයි"],
  24: ["love and help from people of rank; good fortune", "උසස් අයගේ ආදරය සහ උදව්; හොඳ වාසනාව"],
  25: ["strength through experience and trials", "අත්දැකීම් සහ පරීක්ෂණ මගින් ශක්තිය"],
  26: ["partnership losses, bad company — choose friends carefully", "හවුල් පාඩු, නරක ඇසුර — මිතුරන් ප්‍රවේශමෙන් තෝරන්න"],
  27: ["the sceptre — authority and command; reward for creativity", "රාජ දණ්ඩ — බලය සහ අණ; නිර්මාණශීලිත්වයට ත්‍යාග"],
  28: ["promise then loss — trust others carefully", "පොරොන්දුව පසුව පාඩුව — අනුන් ප්‍රවේශමෙන් විශ්වාස කරන්න"],
  29: ["uncertainty, betrayal by friends — be cautious", "අවිනිශ්චිතතාව, මිතුරන්ගේ ද්‍රෝහිකම — ප්‍රවේශම් වන්න"],
  30: ["thought and mental power; reflection", "චින්තනය සහ මානසික බලය; ආත්ම විමර්ශනය"],
  31: ["self-contained, lonely; not always fortunate materially", "ස්වයංපෝෂිත, හුදෙකලා; භෞතිකව සැමවිටම වාසනාවන්ත නොවේ"],
  32: ["magic of words — success with groups and the public", "වචනවල මායාව — කණ්ඩායම් සහ මහජනතාව සමඟ සාර්ථකත්වය"],
  33: ["like 24 — love and help; fortunate", "24 ලෙසම — ආදරය සහ උදව්; වාසනාවන්තයි"],
  37: ["good friendships, love and partnerships; fortunate", "හොඳ මිත්‍රත්ව, ආදරය සහ හවුල්; වාසනාවන්තයි"],
  41: ["like 32 — success with people", "32 ලෙසම — මිනිසුන් සමඟ සාර්ථකත්වය"],
  46: ["like 37 — good fortune", "37 ලෙසම — හොඳ වාසනාව"],
};
export const BIRTHDAY: Record<number, T2> = {
  1: ["a born leader", "උපන් නායකයෙක්"], 2: ["a peacemaker, sensitive", "සාමකාමී, සංවේදී"], 3: ["artistic, talkative", "කලාත්මක, කතාකාරී"],
  4: ["an organiser, honest worker", "සංවිධායකයෙක්, අවංක සේවකයෙක්"], 5: ["a freedom-lover, quick learner", "නිදහසට ප්‍රිය, ඉක්මනින් ඉගෙන ගන්නා"], 6: ["a family protector, artistic", "පවුල රකින්නා, කලාත්මක"],
  7: ["a thinker, spiritual", "චින්තකයෙක්, අධ්‍යාත්මික"], 8: ["an executive, business mind", "විධායකයෙක්, ව්‍යාපාරික මනස"], 9: ["a humanitarian, broad-minded", "මානව හිතවාදී, පුළුල් මනස"],
  10: ["an independent achiever", "ස්වාධීන ජයග්‍රාහකයෙක්"], 11: ["intuitive, inspiring", "අන්තර්ඥානවන්ත, ප්‍රේරක"], 12: ["a creative communicator", "නිර්මාණශීලී සන්නිවේදකයෙක්"],
  13: ["a hard worker with karmic lessons", "කර්ම පාඩම් සහිත වෙහෙස මහන්සි වන්නෙක්"], 14: ["adaptable, needs moderation", "අනුවර්තනශීලී, මධ්‍යස්ථභාවය අවශ්‍යයි"], 15: ["generous, family-loving", "ත්‍යාගශීලී, පවුලට ප්‍රිය"],
  16: ["deep, introspective; sudden changes", "ගැඹුරු, ආත්ම විමර්ශනශීලී; හදිසි වෙනස්කම්"], 17: ["ambitious, good with money", "අභිලාෂකාමී, මුදල් හැසිරවීමේ දක්ෂ"], 18: ["a compassionate leader", "කරුණාවන්ත නායකයෙක්"],
  19: ["self-reliant, karmic independence", "ස්වයං විශ්වාසී, කර්ම ස්වාධීනත්වය"], 20: ["cooperative, emotional", "සහයෝගී, හැඟීම්බර"], 21: ["sociable, creative", "සමාජශීලී, නිර්මාණශීලී"],
  22: ["a master builder", "ප්‍රධාන නිර්මාණකරුවෙක්"], 23: ["versatile, loves travel", "බහුවිධ, සංචාරයට ප්‍රිය"], 24: ["devoted to family", "පවුලට කැප වූ"],
  25: ["analytical, intuitive", "විශ්ලේෂණශීලී, අන්තර්ඥානවන්ත"], 26: ["skilled in business, responsible", "ව්‍යාපාරික දක්ෂතා ඇති, වගකීම් දරන"], 27: ["a wise humanitarian", "ප්‍රඥාවන්ත මානව හිතවාදියෙක්"],
  28: ["an independent yet cooperative leader", "ස්වාධීන නමුත් සහයෝගී නායකයෙක්"], 29: ["inspired, with emotional depth", "ප්‍රේරිත, හැඟීම්වල ගැඹුර ඇති"], 30: ["expressive, imaginative", "ප්‍රකාශනශීලී, පරිකල්පනාශීලී"],
  31: ["practical and creative", "ප්‍රායෝගික සහ නිර්මාණශීලී"],
};
export const CAREER: Record<number, T2> = {
  1: ["government, management, own business, politics", "රජය, කළමනාකරණය, ස්වයං ව්‍යාපාර, දේශපාලනය"],
  2: ["nursing, hospitality, arts, counselling", "හෙද, ආගන්තුක සත්කාර, කලාව, උපදේශනය"],
  3: ["teaching, law, banking, religion", "ඉගැන්වීම, නීතිය, බැංකු, ආගම"],
  4: ["engineering, IT, research, foreign companies", "ඉංජිනේරු, තොරතුරු තාක්ෂණය, පර්යේෂණ, විදේශ සමාගම්"],
  5: ["trade, accounts, media, travel, sales", "වෙළඳාම, ගිණුම්, මාධ්‍ය, සංචාරක, විකුණුම්"],
  6: ["fashion, beauty, film, hotels, luxury goods", "විලාසිතා, රූපලාවණ්‍ය, චිත්‍රපට, හෝටල්, සුඛෝපභෝගී භාණ්ඩ"],
  7: ["medicine, astrology, spiritual work, shipping, abroad", "වෛද්‍ය, ජ්‍යොතිෂය, අධ්‍යාත්මික වැඩ, නාවික, විදේශ"],
  8: ["law, mining, oil, construction, long-term business", "නීතිය, පතල්, තෙල්, ඉදිකිරීම්, දිගුකාලීන ව්‍යාපාර"],
  9: ["army, police, surgery, sports, land and property", "හමුදාව, පොලිසිය, ශල්‍ය වෛද්‍ය, ක්‍රීඩා, ඉඩම් සහ දේපළ"],
};
export const HEALTH: Record<number, T2> = {
  1: ["heart, eyes, blood pressure", "හදවත, ඇස්, රුධිර පීඩනය"], 2: ["stomach, digestion, stress", "ආමාශය, ජීර්ණය, ආතතිය"], 3: ["liver, skin, joints", "අක්මාව, සම, සන්ධි"],
  4: ["nerves, sudden illness, headaches", "ස්නායු, හදිසි රෝග, හිසරදය"], 5: ["nervous system, sleep, lungs", "ස්නායු පද්ධතිය, නින්ද, පෙනහළු"], 6: ["throat, kidneys, sugar", "උගුර, වකුගඩු, සීනි"],
  7: ["skin, digestion, mental worry", "සම, ජීර්ණය, මානසික කනස්සල්ල"], 8: ["bones, teeth, joints, chronic pain", "අස්ථි, දත්, සන්ධි, නිදන්ගත වේදනා"], 9: ["fevers, blood, injuries, inflammation", "උණ, රුධිරය, තුවාල, දැවිල්ල"],
};

export function deepNumerology(date: string, name: string, now = new Date(), back = 0) {
  const base = fullNumerology(date, name, now, back);
  const letters = name.toUpperCase().replace(/[^A-Z]/g, "").split("");
  const sumOf = (arr: string[]) => arr.reduce((a, c) => a + (PYTH[c] ?? 0), 0);
  const has = letters.length > 0;
  const expression = has ? reduceM(sumOf(letters)) : null;
  const soul = has ? reduceM(sumOf(letters.filter((c) => VOWELS.has(c)))) : null;
  const personality = has ? reduceM(sumOf(letters.filter((c) => !VOWELS.has(c)))) : null;
  const maturity = expression ? reduceM(reduce9(base.lifePath) + reduce9(expression)) : null;
  const [, m, d] = date.split("-").map(Number);
  const compound = base.nameRaw && COMPOUND[base.nameRaw] ? base.nameRaw : null;
  const partners = FRIEND[base.moolanka].filter((n) => FRIEND[n].includes(base.moolanka) && n !== base.moolanka);
  // Exact numerology-year dates (birthday → day before next birthday) and the best months inside it
  const years = base.years.map((y) => {
    const from = new Date(y.year, m - 1, d), to = new Date(y.year + 1, m - 1, d - 1);
    const best = Array.from({ length: 12 }, (_, i) => new Date(y.year, m - 1 + i, 1)).filter((dt) => [1, 3, 8].includes(reduce9(y.n + dt.getMonth() + 1)));
    return { ...y, from, to, best };
  });
  const today = reduce9(base.months[0].n + now.getDate());
  return { ...base, expression, soul, personality, maturity, compound, partners, years, birthday: d, today };
}
