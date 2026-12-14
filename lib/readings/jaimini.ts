// Written reading for Jaimini astrology — from chara karakas, Karakamsa, Arudha padas and Chara Dasha.
import type { PlanetId } from "../astro/constants";
import type { Chart } from "../astro/engine";
import { KARAKAMSA_TEXT, jaimini, signAspects } from "../jaimini/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";
import { BENEFICS, MALEFICS, PLANET_GIFT, houseTheme, planetRemedy, pn, sn } from "./vedicCommon";

/** What the soul wants when a planet is Atmakaraka. */
const AK_TEXT: Record<string, Bi> = {
  Sun: ["Sun as Atmakaraka: the soul wants dignity, leadership and self-respect; the lesson is to lead without ego.", "රවි ආත්ම කාරක: ආත්මයට ගෞරවය, නායකත්වය සහ ආත්ම ගරුත්වය අවශ්‍යයි; පාඩම — අහංකාරයෙන් තොරව නායකත්වය දීම."],
  Moon: ["Moon as Atmakaraka: the soul seeks to care for and nourish others; the lesson is emotional balance.", "චන්ද්‍ර ආත්ම කාරක: ආත්මය අනුන් රැකබලා ගැනීමට කැමතියි; පාඩම — හැඟීම් සමබරතාව."],
  Mars: ["Mars as Atmakaraka: the soul wants courage and achievement; the lesson is to fight only for what is right.", "කුජ ආත්ම කාරක: ආත්මයට ධෛර්යය සහ ජයග්‍රහණය අවශ්‍යයි; පාඩම — යුක්තිය සඳහා පමණක් සටන් කිරීම."],
  Mercury: ["Mercury as Atmakaraka: the soul seeks knowledge and communication; the lesson is truthful speech.", "බුධ ආත්ම කාරක: ආත්මය දැනුම හා සන්නිවේදනය සොයයි; පාඩම — සත්‍ය කථනය."],
  Jupiter: ["Jupiter as Atmakaraka: the soul wants wisdom and to guide others; the lesson is humility.", "ගුරු ආත්ම කාරක: ආත්මයට ප්‍රඥාව හා අනුන්ට මඟපෙන්වීම අවශ්‍යයි; පාඩම — නිහතමානිත්වය."],
  Venus: ["Venus as Atmakaraka: the soul seeks love, beauty and harmony; the lesson is pure, unselfish love.", "සිකුරු ආත්ම කාරක: ආත්මය ආදරය, අලංකාරය හා සමගිය සොයයි; පාඩම — පිරිසිදු, නිස්වාර්ථ ආදරය."],
  Saturn: ["Saturn as Atmakaraka: the soul learns through patience, service and hardship; success comes late but lasts.", "ශනි ආත්ම කාරක: ආත්මය ඉවසීම, සේවය හා දුෂ්කරතා හරහා ඉගෙන ගනී; සාර්ථකත්වය ප්‍රමාද නමුත් කල් පවතී."],
};
const AMK_TEXT: Record<string, Bi> = {
  Sun: ["government, administration, medicine or leading roles", "රජය, පරිපාලනය, වෛද්‍ය හෝ ප්‍රමුඛ තනතුරු"],
  Moon: ["public service, hospitality, nursing, food, travel", "මහජන සේවය, ආගන්තුක සත්කාර, හෙද, ආහාර, සංචාරක"],
  Mars: ["engineering, police, army, land, surgery, sports", "ඉංජිනේරු, පොලිසිය, හමුදාව, ඉඩම්, ශල්‍යකර්ම, ක්‍රීඩා"],
  Mercury: ["business, accounts, IT, writing, teaching, media", "ව්‍යාපාර, ගිණුම්, තොරතුරු තාක්ෂණය, ලේඛනය, ඉගැන්වීම, මාධ්‍ය"],
  Jupiter: ["teaching, law, banking, advising, religion", "ඉගැන්වීම, නීතිය, බැංකු, උපදේශන, ආගම"],
  Venus: ["arts, fashion, beauty, hotels, vehicles, finance", "කලා, විලාසිතා, රූපලාවණ්‍ය, හෝටල්, වාහන, මූල්‍ය"],
  Saturn: ["labour-intensive work, oil, mining, law, long-term service", "ශ්‍රම බහුල වැඩ, තෙල්, පතල්, නීතිය, දිගුකාලීන සේවය"],
};
const DK_TEXT: Record<string, Bi> = {
  Sun: ["a proud, dignified spouse, possibly from an influential family", "ආඩම්බර, ගෞරවනීය සහකරුවෙක්, බලවත් පවුලකින් විය හැක"],
  Moon: ["a caring, emotional and attractive spouse", "සැලකිලිමත්, හැඟීම්බර සහ ආකර්ෂණීය සහකරුවෙක්"],
  Mars: ["an energetic, brave and sometimes quick-tempered spouse", "ශක්තිමත්, නිර්භීත සහ සමහර විට ඉක්මන් කෝපයක් ඇති සහකරුවෙක්"],
  Mercury: ["a youthful, clever and talkative spouse", "තරුණ පෙනුමැති, දක්ෂ සහ කතාබහට කැමති සහකරුවෙක්"],
  Jupiter: ["a wise, religious and respected spouse", "ප්‍රඥාවන්ත, ආගමික සහ ගෞරවනීය සහකරුවෙක්"],
  Venus: ["a beautiful, artistic and loving spouse", "ලස්සන, කලාත්මක සහ ආදරණීය සහකරුවෙක්"],
  Saturn: ["a mature, serious, hard-working spouse — often older or met later", "පරිණත, බැරෑරුම්, වෙහෙස මහන්සි වන සහකරුවෙක් — බොහෝ විට වැඩිමහල් හෝ පසුව හමු වන"],
};

export function jaiminiReading(chart: Chart, now: Date): SystemReading {
  const j = jaimini(chart);
  const P = chart.planets;
  const L = chart.lagna.sign;
  const ids = Object.keys(P) as PlanetId[];
  const inSign = (s: number) => ids.filter((p) => P[p].sign === s);
  const fromSign = (base: number, n: number) => (base + n - 1) % 12;
  const k = (code: string) => j.karakas.find((x) => x.code === code)!.id;
  const AK = j.ak, AmK = k("AmK"), DK = j.dk, PK = k("PK"), MK = k("MK"), GK = k("GK");
  const benIn = (s: number) => inSign(s).filter((p) => BENEFICS.includes(p));
  const malIn = (s: number) => inSign(s).filter((p) => MALEFICS.includes(p));
  const names = (ps: PlanetId[]): Bi => [ps.join(", ") || "none", ps.map((p) => pn(p)[1]).join(", ") || "නැත"];

  const AL = j.arudhaLagna, UL = j.upapada, KM = j.karakamsa;
  const areas: AreaReading[] = [];

  areas.push({
    area: "personality", score: 0,
    text: [AK_TEXT[AK], ...j.inKarakamsa.map((p) => bi(`${p} in the Karakamsa: ${KARAKAMSA_TEXT[p][0]}`, `${pn(p)[1]} කාරකාංශයේ: ${KARAKAMSA_TEXT[p][1]}`)),
      bi(`Your Arudha Lagna (how the world sees you) is ${sn(AL)[0]}${benIn(AL).length ? `, with ${benIn(AL).join(", ")} — a good public image` : malIn(AL).length ? `, with ${malIn(AL).join(", ")} — a strong, sometimes misunderstood image` : ""}.`, `ඔබේ ආරූඪ ලග්නය (ලෝකය ඔබව දකින ආකාරය) ${sn(AL)[1]}${benIn(AL).length ? ` — ${names(benIn(AL))[1]} සමඟ හොඳ ප්‍රතිරූපයක්` : malIn(AL).length ? ` — ${names(malIn(AL))[1]} සමඟ ශක්තිමත්, සමහර විට වැරදි ලෙස තේරුම් ගන්නා ප්‍රතිරූපයක්` : ""}.`)],
    why: [bi(`Atmakaraka ${AK} (${j.karakas[0].deg.toFixed(1)}° — highest degree), Karakamsa ${sn(KM)[0]}.`, `ආත්ම කාරක ${pn(AK)[1]} (${j.karakas[0].deg.toFixed(1)}° — ඉහළම අංශක), කාරකාංශය ${sn(KM)[1]}.`)],
  });

  const tenAL = fromSign(AL, 10), tenKM = fromSign(KM, 10);
  areas.push({
    area: "career", score: scoreOf(benIn(tenAL).length + benIn(tenKM).length + (["Exalted", "Own sign"].includes(P[AmK].dignity) ? 1 : 0) - (P[AmK].dignity === "Debilitated" ? 1 : 0), 1, -1),
    text: [bi(`Your career significator (Amatyakaraka) is ${AmK}: you suit ${AMK_TEXT[AmK][0]}.`, `ඔබේ වෘත්තීය කාරකය (අමාත්‍ය කාරක) ${pn(AmK)[1]}: ඔබට ${AMK_TEXT[AmK][1]} ගැළපේ.`),
      bi(`${AmK} is ${P[AmK].dignity.toLowerCase()} in ${sn(P[AmK].sign)[0]} — ${["Exalted", "Own sign"].includes(P[AmK].dignity) ? "a strong, well-supported career" : P[AmK].dignity === "Debilitated" ? "career needs patience and the right mentor" : "steady progress through effort"}.`, `${pn(AmK)[1]} ${sn(P[AmK].sign)[1]} රාශියේ — ${["Exalted", "Own sign"].includes(P[AmK].dignity) ? "ශක්තිමත්, හොඳින් සහාය ලබන වෘත්තියක්" : P[AmK].dignity === "Debilitated" ? "වෘත්තියට ඉවසීම හා නිවැරදි උපදේශකයෙකු අවශ්‍යයි" : "උත්සාහයෙන් ස්ථාවර ප්‍රගතිය"}.`),
      bi(`The 10th from the Arudha Lagna (${sn(tenAL)[0]}) holds ${names(inSign(tenAL))[0]} — this is your visible status and work.`, `ආරූඪ ලග්නයෙන් 10 වැන්න (${sn(tenAL)[1]}) — ${names(inSign(tenAL))[1]} — මෙය ඔබේ දෘශ්‍ය තත්ත්වය සහ රැකියාවයි.`)],
    why: [bi(`AmK ${AmK}; 10th from AL ${sn(tenAL)[0]}; 10th from Karakamsa ${sn(tenKM)[0]} (${names(inSign(tenKM))[0]}).`, `අමාත්‍ය කාරක ${pn(AmK)[1]}; AL ට 10 ${sn(tenAL)[1]}; කාරකාංශයට 10 ${sn(tenKM)[1]}.`)],
  });

  const elevenAL = fromSign(AL, 11), twelveAL = fromSign(AL, 12), twoAL = fromSign(AL, 2);
  areas.push({
    area: "money", score: scoreOf(inSign(elevenAL).length + benIn(twoAL).length - inSign(twelveAL).length, 1, -1),
    text: [bi(`Jaimini judges gains from the 11th and 2nd from the Arudha Lagna and losses from the 12th. 11th (${sn(elevenAL)[0]}): ${names(inSign(elevenAL))[0]}; 2nd (${sn(twoAL)[0]}): ${names(inSign(twoAL))[0]}; 12th (${sn(twelveAL)[0]}): ${names(inSign(twelveAL))[0]}.`, `ජෛමිනි ලාභ විනිශ්චය කරන්නේ ආරූඪ ලග්නයෙන් 11 සහ 2 වලින්, පාඩු 12 වෙනි රාශියෙන්. 11 (${sn(elevenAL)[1]}): ${names(inSign(elevenAL))[1]}; 2 (${sn(twoAL)[1]}): ${names(inSign(twoAL))[1]}; 12 (${sn(twelveAL)[1]}): ${names(inSign(twelveAL))[1]}.`),
      inSign(elevenAL).length > inSign(twelveAL).length ? bi("More planets on the gains side than on the loss side — income tends to exceed expenses.", "පාඩු පැත්තට වඩා ලාභ පැත්තේ ග්‍රහයින් වැඩියි — ආදායම වියදම් ඉක්මවයි.") : inSign(twelveAL).length > inSign(elevenAL).length ? bi("The loss side is heavier — money is spent as fast as it comes; budgeting is essential.", "පාඩු පැත්ත බරයි — මුදල් එන වේගයෙන්ම වියදම් වේ; අයවැයකරණය අත්‍යවශ්‍යයි.") : bi("Gains and expenses are balanced — steady saving makes the difference.", "ලාභ සහ වියදම් සමබරයි — නිතිපතා ඉතිරිකිරීම වෙනස ඇති කරයි.")],
    why: [bi("Arudha-based wealth rules (Jaimini Sutras).", "ආරූඪ මත පදනම් වූ ධන නීති (ජෛමිනි සූත්‍ර).")],
  });

  const twoUL = fromSign(UL, 2);
  const ulAsp = ids.filter((p) => signAspects(P[p].sign).includes(UL) || P[p].sign === UL);
  areas.push({
    area: "marriage", score: scoreOf(benIn(UL).length + ulAsp.filter((p) => BENEFICS.includes(p)).length * 0.5 - malIn(twoUL).length, 1, -1),
    text: [bi(`Your spouse significator (Darakaraka) is ${DK}: ${DK_TEXT[DK][0]}.`, `ඔබේ සහකරු කාරකය (දාර කාරක) ${pn(DK)[1]}: ${DK_TEXT[DK][1]}.`),
      bi(`The Upapada (marriage pada) is ${sn(UL)[0]}${inSign(UL).length ? ` with ${inSign(UL).join(", ")}` : ""}. ${benIn(UL).length || ulAsp.some((p) => BENEFICS.includes(p)) ? "Benefics touch it — a supportive marriage." : "No benefic touches it — marriage needs effort and understanding."}`, `උපපදය (විවාහ පදය) ${sn(UL)[1]}${inSign(UL).length ? ` — ${names(inSign(UL))[1]}` : ""}. ${benIn(UL).length || ulAsp.some((p) => BENEFICS.includes(p)) ? "ශුභ ග්‍රහයින් එය ස්පර්ශ කරයි — සහාය දෙන විවාහයක්." : "ශුභ ග්‍රහයෙකු එය ස්පර්ශ නොකරයි — විවාහයට උත්සාහය හා අවබෝධය අවශ්‍යයි."}`),
      malIn(twoUL).length ? bi(`Malefics (${malIn(twoUL).join(", ")}) in the 2nd from the Upapada: the classical sign of strain in married life — patience and remedies help.`, `උපපදයෙන් 2 වෙනි රාශියේ පාප ග්‍රහයින් (${names(malIn(twoUL))[1]}): විවාහ ජීවිතයේ ආතතියේ සම්භාව්‍ය ලකුණකි — ඉවසීම හා පිළියම් උපකාරී වේ.`) : bi("The 2nd from the Upapada is free of malefics — the marriage tends to last.", "උපපදයෙන් 2 වෙනි රාශියේ පාප ග්‍රහයින් නැත — විවාහය කල් පවතී.")],
    why: [bi(`DK ${DK}; UL ${sn(UL)[0]}; 2nd from UL ${sn(twoUL)[0]}.`, `දාර කාරක ${pn(DK)[1]}; උපපදය ${sn(UL)[1]}; UL ට 2 ${sn(twoUL)[1]}.`)],
  });

  areas.push({
    area: "family", score: scoreOf((BENEFICS.includes(PK) ? 1 : 0) + (BENEFICS.includes(MK) ? 0.5 : 0) - (P[PK].dignity === "Debilitated" ? 1 : 0), 1, -1),
    text: [bi(`Children are shown by the Putrakaraka, ${PK}: ${PLANET_GIFT[PK][0]}. Mother by the Matrikaraka, ${MK}: ${PLANET_GIFT[MK][0]}.`, `දරුවන් පුත්‍ර කාරක ${pn(PK)[1]} මඟින්: ${PLANET_GIFT[PK][1]}. මව මාතෘ කාරක ${pn(MK)[1]} මඟින්: ${PLANET_GIFT[MK][1]}.`)],
    why: [bi(`PK ${PK} (${P[PK].dignity}), MK ${MK} (${P[MK].dignity}).`, `පුත්‍ර කාරක ${pn(PK)[1]}, මාතෘ කාරක ${pn(MK)[1]}.`)],
  });

  areas.push({
    area: "health", score: scoreOf(-(MALEFICS.includes(GK) ? 1 : 0) + (BENEFICS.includes(GK) ? 1 : 0), 1, -1),
    text: [bi(`The Gnatikaraka ${GK} shows illnesses, rivals and debts. ${MALEFICS.includes(GK) ? `A malefic here means challenges come strongly — protect the body areas of ${GK} and avoid conflicts.` : "A gentle planet here — troubles are milder and solvable."}`, `ඥාති කාරක ${pn(GK)[1]} රෝග, විරුද්ධවාදීන් හා ණය පෙන්වයි. ${MALEFICS.includes(GK) ? `මෙහි පාප ග්‍රහයෙකු — අභියෝග ප්‍රබලව එයි; ${pn(GK)[1]} ශරීර කොටස් රැකගෙන ගැටුම් වළකින්න.` : "මෙහි මෘදු ග්‍රහයෙකු — කරදර සැහැල්ලු හා විසඳිය හැකියි."}`)],
    why: [bi(`GK ${GK} in ${sn(P[GK].sign)[0]}.`, `ඥාති කාරක ${pn(GK)[1]} — ${sn(P[GK].sign)[1]}.`)],
  });

  const twelveKM = fromSign(KM, 12);
  areas.push({
    area: "spiritual", score: inSign(twelveKM).includes("Ketu") || benIn(twelveKM).length ? 1 : 0,
    text: [bi(`The 12th from the Karakamsa (${sn(twelveKM)[0]}) shows the path to liberation: ${inSign(twelveKM).length ? `${inSign(twelveKM).join(", ")} there — ${inSign(twelveKM).includes("Ketu") ? "Ketu here is the classic sign of a strong spiritual life." : BENEFICS.some((b) => inSign(twelveKM).includes(b)) ? "benefics here favour devotion and good rebirth." : "practice with discipline."}` : "no planets — spiritual growth comes through daily practice."}`, `කාරකාංශයෙන් 12 වැන්න (${sn(twelveKM)[1]}) මෝක්ෂ මාර්ගය පෙන්වයි: ${inSign(twelveKM).length ? `${names(inSign(twelveKM))[1]} — ${inSign(twelveKM).includes("Ketu") ? "මෙහි කේතු ප්‍රබල ආධ්‍යාත්මික ජීවිතයක සම්භාව්‍ය ලකුණයි." : BENEFICS.some((b) => inSign(twelveKM).includes(b)) ? "මෙහි ශුභ ග්‍රහයින් භක්තියට හිතකරයි." : "විනයෙන් පිළිවෙත් කරන්න."}` : "ග්‍රහයින් නැත — දිනපතා පිළිවෙතෙන් ආධ්‍යාත්මික වර්ධනය."}`)],
    why: [bi(`12th from Karakamsa ${sn(twelveKM)[0]}.`, `කාරකාංශයෙන් 12 ${sn(twelveKM)[1]}.`)],
  });

  // Timing — Chara Dasha periods touching the last 10 and next 10 years
  const from = new Date(now.getFullYear() - 10, 0, 1).getTime(), to = new Date(now.getFullYear() + 11, 0, 1).getTime();
  const timing: TimingItem[] = j.chara.periods.filter((p) => p.end.getTime() > from && p.start.getTime() < to).map((p) => {
    const house = ((p.sign - L + 12) % 12) + 1;
    const occ = inSign(p.sign);
    const keyK = j.karakas.filter((x) => P[x.id].sign === p.sign);
    const sc = benIn(p.sign).length - malIn(p.sign).length + (p.sign === AL || p.sign === UL ? 0.5 : 0) + ([6, 8, 12].includes(house) ? -1 : [1, 5, 9, 10, 11].includes(house) ? 1 : 0);
    return {
      when: bi(`${p.start.getFullYear()} – ${p.end.getFullYear()} · ${sn(p.sign)[0]} (house ${house}) · ${p.years} yrs`, `${p.start.getFullYear()} – ${p.end.getFullYear()} · ${sn(p.sign)[1]} (${house} භාවය) · අවු. ${p.years}`),
      text: bi(`The period of your ${house}th house: ${houseTheme(house)[0]} come to the front.${occ.length ? ` Planets there (${occ.join(", ")}) colour it: ${occ.map((o) => PLANET_GIFT[o][0]).join("; ")}.` : ""}${keyK.length ? ` It holds your ${keyK.map((x) => x.code).join(", ")} — personally important.` : ""}${p.sign === UL ? " This is your Upapada — marriage matters." : ""}${p.sign === AL ? " This is your Arudha Lagna — status and image change." : ""}`,
        `ඔබේ ${house} වන භාවයේ කාලය: ${houseTheme(house)[1]} ඉදිරියට එයි.${occ.length ? ` එහි ග්‍රහයින් (${names(occ)[1]}): ${occ.map((o) => PLANET_GIFT[o][1]).join("; ")}.` : ""}${keyK.length ? ` එහි ඔබේ ${keyK.map((x) => x.code).join(", ")} ඇත — පුද්ගලිකව වැදගත්.` : ""}${p.sign === UL ? " මෙය ඔබේ උපපදයයි — විවාහ කරුණු." : ""}${p.sign === AL ? " මෙය ඔබේ ආරූඪ ලග්නයයි — තත්ත්වය හා ප්‍රතිරූපය වෙනස් වේ." : ""}`),
      score: scoreOf(sc, 1, -1),
      current: p.start <= now && p.end > now,
      past: p.end <= now,
    };
  });

  const weak = (["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"] as PlanetId[]).filter((p) => P[p].dignity === "Debilitated");
  return {
    id: "jaimini",
    name: bi("Jaimini astrology", "ජෛමිනි ජ්‍යොතිෂය"),
    overview: [
      bi(`Jaimini reads your life through the planets ranked by degree: your soul planet is ${AK}, career planet ${AmK} and spouse planet ${DK}. Your Arudha Lagna in ${sn(AL)[0]} shows your image in the world and the Upapada in ${sn(UL)[0]} your marriage. Each sign takes its turn as a Chara Dasha period, shown below from ten years ago to ten years ahead.`, `ජෛමිනි ඔබේ ජීවිතය කියවන්නේ අංශක අනුව පෙළගැසූ ග්‍රහයින් හරහාය: ඔබේ ආත්ම ග්‍රහයා ${pn(AK)[1]}, වෘත්තීය ග්‍රහයා ${pn(AmK)[1]}, සහකරු ග්‍රහයා ${pn(DK)[1]}. ${sn(AL)[1]} හි ආරූඪ ලග්නය ලෝකයේ ඔබේ ප්‍රතිරූපයත්, ${sn(UL)[1]} හි උපපදය ඔබේ විවාහයත් පෙන්වයි. සෑම රාශියක්ම චර දශා කාලයක් ලෙස වාරයෙන් එයි — අවුරුදු දහයකට පෙර සිට ඉදිරි දහය දක්වා පහත දැක්වේ.`),
    ],
    areas,
    timing,
    advice: [
      bi(`Follow the Atmakaraka's lesson — it is the thread through your whole life.`, "ආත්ම කාරකයේ පාඩම අනුගමනය කරන්න — එය ඔබේ මුළු ජීවිතය හරහා දිවෙන නූලයි."),
      bi("Begin big things in Chara Dasha periods of favourable houses (1, 5, 9, 10, 11) and be careful in periods of houses 6, 8 and 12.", "විශාල දේ සුබ භාවවල (1, 5, 9, 10, 11) චර දශා කාලවල ආරම්භ කර, 6, 8, 12 භාව කාලවල පරිස්සම් වන්න."),
    ],
    remedies: [
      planetRemedy(AK, ["your soul planet", "ඔබේ ආත්ම ග්‍රහයා"]),
      planetRemedy(GK, ["planet of obstacles and illness", "බාධා හා රෝග ග්‍රහයා"]),
      ...weak.filter((p) => p !== AK && p !== GK).map((p) => planetRemedy(p, ["debilitated", "නීච"])),
    ],
    method: bi("Reading generated from your chara karakas (7-karaka scheme), Karakamsa, Arudha Lagna, Upapada, sign aspects and K. N. Rao's Chara Dasha.", "ඔබේ චර කාරක (කාරක 7 ක්‍රමය), කාරකාංශය, ආරූඪ ලග්නය, උපපදය, රාශි දෘෂ්ටි සහ කේ. එන්. රාඕගේ චර දශාවෙන් සාදන ලද කියවීමකි."),
  };
}
