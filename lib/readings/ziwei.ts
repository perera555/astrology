// Written reading for Zi Wei Dou Shu / Tử Vi — from the calculated palaces and stars only.
import { BRANCH_ZH } from "../eastern/lunar";
import { HUA, PALACES, STARS, STAR_TEXT, annualView, type Palace, type ZiweiChart } from "../ziwei/engine";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";

type AreaKey = "career" | "money" | "marriage" | "health";
/** Classical keywords of each major star in each life area (traditional associations). */
const STAR_AREA: Record<string, Record<AreaKey, Bi>> = {
  ziwei: { career: ["management, leadership, government or your own enterprise", "කළමනාකරණය, නායකත්වය, රජය හෝ ස්වයං ව්‍යාපාර"], money: ["wealth through position and status", "තනතුර හා තත්ත්වය හරහා ධනය"], marriage: ["a proud, capable partner; you want respect in love", "ආඩම්බර, දක්ෂ සහකරුවෙක්; ආදරයේ ගෞරවය අවශ්‍යයි"], health: ["stomach and spleen; stress from responsibility", "ආමාශය සහ ප්ලීහාව; වගකීම් ආතතිය"] },
  tianji: { career: ["planning, IT, research, consulting, administration", "සැලසුම්, තොරතුරු තාක්ෂණය, පර්යේෂණ, උපදේශන, පරිපාලනය"], money: ["income from skill and ideas; changes often", "දක්ෂතා හා අදහස් වලින් ආදායම; බොහෝ විට වෙනස් වේ"], marriage: ["an intelligent partner; avoid over-thinking the relationship", "බුද්ධිමත් සහකරුවෙක්; සබඳතාව ගැන අධික ලෙස සිතීම වළකින්න"], health: ["liver, nerves and limbs; overthinking and insomnia", "අක්මාව, ස්නායු සහ අත්පා; අධික සිතීම හා නිදිනැතිකම"] },
  taiyang: { career: ["public service, teaching, media, politics, work that helps many people", "රාජ්‍ය සේවය, ඉගැන්වීම, මාධ්‍ය, දේශපාලනය, බොහෝ දෙනාට උදව් වන වැඩ"], money: ["money follows reputation; generous spending", "කීර්තිය පසුපස මුදල්; ත්‍යාගශීලී වියදම්"], marriage: ["a warm, outgoing partner; give attention at home, not only outside", "උණුසුම්, විවෘත සහකරුවෙක්; පිටතට පමණක් නොව නිවසටද අවධානය දෙන්න"], health: ["eyes, head and blood pressure", "ඇස්, හිස සහ රුධිර පීඩනය"] },
  wuqu: { career: ["finance, banking, engineering, the military, business", "මූල්‍ය, බැංකු, ඉංජිනේරු, හමුදා, ව්‍යාපාර"], money: ["the main wealth star — strong earning by hard work", "ප්‍රධාන ධන තරුව — වෙහෙසින් ශක්තිමත් ඉපැයීම"], marriage: ["independent and direct; marry a little later for a stable home", "ස්වාධීන හා සෘජු; ස්ථාවර නිවසක් සඳහා ටිකක් පසුව විවාහය"], health: ["lungs and breathing; injuries from metal tools", "පෙනහළු සහ ශ්වසනය; ලෝහ මෙවලම් වලින් තුවාල"] },
  tiantong: { career: ["service, hospitality, welfare, arts and comfortable jobs", "සේවා, ආගන්තුක සත්කාර, සුබසාධන, කලා සහ සුවපහසු රැකියා"], money: ["enough money for an easy life; improves after early effort", "සුවපහසු ජීවිතයකට ප්‍රමාණවත් මුදල්; මුල් වෙහෙසින් පසු යහපත් වේ"], marriage: ["a gentle, affectionate partner; a pleasant home life", "මෘදු, ආදරණීය සහකරුවෙක්; ප්‍රසන්න ගෘහ ජීවිතය"], health: ["kidneys, bladder and body fluids; weight gain", "වකුගඩු, මුත්‍රාශය සහ ශරීර තරල; බර වැඩිවීම"] },
  lianzhen: { career: ["law, politics, police, electronics, public relations", "නීතිය, දේශපාලනය, පොලිසිය, ඉලෙක්ට්‍රොනික, මහජන සම්බන්ධතා"], money: ["money through position and networks; avoid risky deals", "තනතුර හා සම්බන්ධතා හරහා මුදල්; අවදානම් ගනුදෙනු වළකින්න"], marriage: ["passionate and intense; jealousy must be controlled", "ආශාවෙන් පිරි හා තීව්‍ර; ඊර්ෂ්‍යාව පාලනය කළ යුතුයි"], health: ["blood, immunity and reproductive organs", "රුධිරය, ප්‍රතිශක්තිය සහ ප්‍රජනක අවයව"] },
  tianfu: { career: ["management of resources, finance, property, administration", "සම්පත් කළමනාකරණය, මූල්‍ය, දේපළ, පරිපාලනය"], money: ["a 'treasury' — good at saving and keeping wealth", "'භාණ්ඩාගාරය' — ධනය ඉතිරි කිරීමට හා රැකීමට දක්ෂයි"], marriage: ["a reliable, caring partner; a stable family", "විශ්වාසවන්ත, සැලකිලිමත් සහකරුවෙක්; ස්ථාවර පවුල"], health: ["stomach and digestion; overeating", "ආමාශය සහ ආහාර දිරවීම; අධික ආහාර"] },
  taiyin: { career: ["real estate, finance, arts, design, women-related fields, night work", "ඉඩම්, මූල්‍ය, කලා, නිර්මාණ, කාන්තා ආශ්‍රිත ක්ෂේත්‍ර, රාත්‍රී රැකියා"], money: ["quiet, steady wealth; property and savings", "නිහඬ, ස්ථාවර ධනය; දේපළ සහ ඉතිරිකිරීම්"], marriage: ["a gentle, refined partner; emotional closeness matters", "මෘදු, සියුම් සහකරුවෙක්; හැඟීම්බර සමීපත්වය වැදගත්"], health: ["kidneys, hormones and eyes; mood swings", "වකුගඩු, හෝමෝන සහ ඇස්; මනෝභාව වෙනස්වීම්"] },
  tanlang: { career: ["entertainment, sales, beauty, food, social and creative fields", "විනෝදාස්වාද, විකුණුම්, රූපලාවණ්‍ය, ආහාර, සමාජ හා නිර්මාණාත්මක ක්ෂේත්‍ර"], money: ["many ways to earn; spending on pleasure must be watched", "ඉපැයීමේ බොහෝ මාර්ග; විනෝදයට වියදම් පාලනය කළ යුතුයි"], marriage: ["charming and popular; loyalty keeps the marriage strong", "ආකර්ෂණීය හා ජනප්‍රිය; පක්ෂපාතිත්වය විවාහය ශක්තිමත් කරයි"], health: ["liver and kidneys; habits of excess", "අක්මාව සහ වකුගඩු; අධික පුරුදු"] },
  jumen: { career: ["law, teaching, media, sales, medicine — work with words", "නීතිය, ඉගැන්වීම, මාධ්‍ය, විකුණුම්, වෛද්‍ය — වචන සමඟ වැඩ"], money: ["earning by speech and expertise; avoid disputes over money", "කථනය හා විශේෂඥතාවයෙන් ඉපැයීම; මුදල් ආරවුල් වළකින්න"], marriage: ["arguments and misunderstandings — speak kindly and listen", "වාද හා වැරදි වැටහීම් — කාරුණිකව කතා කර සවන් දෙන්න"], health: ["mouth, throat and stomach", "මුඛය, උගුර සහ ආමාශය"] },
  tianxiang: { career: ["administration, support roles, HR, diplomacy, fashion", "පරිපාලනය, සහායක තනතුරු, මානව සම්පත්, රාජ්‍යතාන්ත්‍රික, විලාසිතා"], money: ["steady income from a reliable position", "විශ්වාසදායක තනතුරකින් ස්ථාවර ආදායම"], marriage: ["a fair, supportive partner; a harmonious home", "සාධාරණ, සහාය දක්වන සහකරුවෙක්; සමගි නිවසක්"], health: ["skin and bladder", "සම සහ මුත්‍රාශය"] },
  tianliang: { career: ["medicine, insurance, teaching, law, religion, guidance", "වෛද්‍ය, රක්ෂණ, ඉගැන්වීම, නීතිය, ආගම, මඟපෙන්වීම"], money: ["protected wealth; help arrives in difficult times", "ආරක්ෂිත ධනය; අපහසු කාලවලදී උදව් ලැබේ"], marriage: ["an older or mature partner; mutual care", "වැඩිහිටි හෝ පරිණත සහකරුවෙක්; අන්‍යෝන්‍ය රැකවරණය"], health: ["stomach; illnesses that are long but end in recovery", "ආමාශය; දිගු නමුත් සුව වන රෝග"] },
  qisha: { career: ["the military, police, surgery, sports, start-ups — action jobs", "හමුදා, පොලිසිය, ශල්‍යකර්ම, ක්‍රීඩා, නව ව්‍යාපාර — ක්‍රියාකාරී රැකියා"], money: ["big gains and losses; build a safety fund", "විශාල ලාභ හා පාඩු; ආරක්ෂිත අරමුදලක් ගොඩනඟන්න"], marriage: ["strong-willed — marry a patient partner, avoid early rushed marriage", "දැඩි කැමැත්ත — ඉවසිලිවන්ත සහකරුවෙක් සමඟ, ඉක්මන් විවාහය වළකින්න"], health: ["lungs and injuries; be careful with sharp tools and speed", "පෙනහළු සහ තුවාල; තියුණු මෙවලම් හා වේගය ගැන සැලකිලිමත් වන්න"] },
  pojun: { career: ["change, reform, transport, sales, reconstruction, new industries", "වෙනස, ප්‍රතිසංස්කරණ, ප්‍රවාහන, විකුණුම්, ප්‍රතිනිර්මාණ, නව කර්මාන්ත"], money: ["money comes and goes; spend on building, not on impulse", "මුදල් එයි යයි; ආවේගයට නොව ගොඩනැගීමට වියදම් කරන්න"], marriage: ["ups and downs — a late or second marriage is often happier", "උස්පහත් — ප්‍රමාද හෝ දෙවන විවාහයක් බොහෝ විට සතුටුදායකයි"], health: ["reproductive system and chronic weakness; accidents", "ප්‍රජනක පද්ධතිය සහ නිදන්ගත දුර්වලතා; අනතුරු"] },
};
const LUCKY = ["wenchang", "wenqu", "zuofu", "youbi", "tiankui", "tianyue", "lucun"];
const MALEFIC = ["qingyang", "tuoluo", "huoxing", "lingxing", "dikong", "dijie"];

export function ziweiReading(c: ZiweiChart, variant: "cn" | "vn", now: number): SystemReading {
  const vn = variant === "vn";
  const nm = (id: string) => (vn ? STARS[id].vi : `${STARS[id].zh} ${STARS[id].py}`);
  const pal = (name: number) => c.palaces.find((p) => p.name === name)!;
  const majors = (p: Palace) => p.stars.filter((s) => STARS[s].kind === "major");
  /** Major stars to read: own, or borrowed from the opposite palace if empty. */
  const readStars = (p: Palace) => { const m = majors(p); return m.length ? { stars: m, borrowed: false } : { stars: majors(c.palaces[(p.branch + 6) % 12]), borrowed: true }; };
  const palScore = (p: Palace) => {
    let x = 0;
    p.stars.forEach((s) => { if (LUCKY.includes(s)) x += 0.6; if (MALEFIC.includes(s)) x -= 0.6; });
    p.hua.forEach((h) => (x += h.type === 3 ? -1.5 : 1));
    return x;
  };
  const palLabel = (p: Palace): Bi => [`${vn ? PALACES[p.name].vi : PALACES[p.name].zh} (${PALACES[p.name].en})`, `${vn ? PALACES[p.name].vi : PALACES[p.name].zh} (${PALACES[p.name].si})`];
  const helpers = (p: Palace): Bi => {
    const l = p.stars.filter((s) => LUCKY.includes(s)), m = p.stars.filter((s) => MALEFIC.includes(s));
    const h = p.hua.map((x) => `${nm(x.star)} ${vn ? HUA[x.type].vi : HUA[x.type].zh}`);
    return [
      `${l.length ? `Helpers: ${l.map(nm).join(", ")}. ` : ""}${m.length ? `Challengers: ${m.map(nm).join(", ")}. ` : ""}${h.length ? `Transformations: ${h.join(", ")}.` : ""}` || "No helper or challenger stars here.",
      `${l.length ? `සහායක තරු: ${l.map(nm).join(", ")}. ` : ""}${m.length ? `බාධක තරු: ${m.map(nm).join(", ")}. ` : ""}${h.length ? `පරිවර්තන: ${h.join(", ")}.` : ""}` || "මෙහි සහායක හෝ බාධක තරු නැත.",
    ];
  };
  const huaText = (p: Palace): Bi[] => p.hua.map((h) => h.type === 3
    ? bi(`${nm(h.star)} carries the Obstacle transformation (忌) here — this is the area where life tests you most; patience and caution bring it right.`, `${nm(h.star)} මෙහි බාධක පරිවර්තනය (忌) දරයි — ජීවිතය ඔබව වැඩියෙන්ම පරීක්ෂා කරන අංශයයි; ඉවසීම හා සැලකිල්ල එය නිවැරදි කරයි.`)
    : bi(`${nm(h.star)} carries ${HUA[h.type].en} (${HUA[h.type].zh}) here — a blessing that brings ${["gain and opportunities", "power and control", "reputation and help from good people"][h.type]}.`, `${nm(h.star)} මෙහි ${HUA[h.type].si} (${HUA[h.type].zh}) දරයි — ${["ලාභ සහ අවස්ථා", "බලය සහ පාලනය", "කීර්තිය සහ යහපත් අයගේ උදව්"][h.type]} ගෙනෙන ආශීර්වාදයකි.`));

  const areaFrom = (area: RArea, palaceName: number, key: AreaKey | null, intro: Bi): AreaReading => {
    const p = pal(palaceName);
    const { stars, borrowed } = readStars(p);
    const text: Bi[] = [intro];
    if (borrowed) text.push(bi("This palace has no major star, so it borrows the stars of the opposite palace — results come more through other people and circumstances.", "මෙම භාවයේ ප්‍රධාන තරුවක් නැත, එබැවින් ප්‍රතිවිරුද්ධ භාවයේ තරු ගනී — ප්‍රතිඵල වැඩිපුර ලැබෙන්නේ වෙනත් අය හා අවස්ථා හරහාය."));
    stars.forEach((s) => text.push(key ? bi(`${nm(s)}: ${STAR_AREA[s][key][0]}.`, `${nm(s)}: ${STAR_AREA[s][key][1]}.`) : bi(`${nm(s)}: ${STAR_TEXT[s].en}`, `${nm(s)}: ${STAR_TEXT[s].si}`)));
    text.push(...huaText(p));
    return { area, score: scoreOf(palScore(p), 1, -1), text, why: [bi(`${palLabel(p)[0]} at ${BRANCH_ZH[p.branch]}: ${stars.map(nm).join(", ") || "—"}${borrowed ? " (borrowed)" : ""}.`, `${palLabel(p)[1]} — ${BRANCH_ZH[p.branch]}: ${stars.map(nm).join(", ") || "—"}${borrowed ? " (ගත්)" : ""}.`), helpers(p)] };
  };

  const ming = pal(0);
  const areas: AreaReading[] = [
    areaFrom("personality", 0, null, bi("The Life palace (命宮) shows your basic character and the way your whole life unfolds.", "ජීවිත භාවය (命宮) ඔබේ මූලික චරිතය සහ මුළු ජීවිතය දිග හැරෙන ආකාරය පෙන්වයි.")),
    areaFrom("career", 8, "career", bi("The Career palace (官祿) shows the kind of work that suits you and how you rise.", "වෘත්තීය භාවය (官祿) ඔබට ගැළපෙන රැකියා වර්ගය සහ ඔබ ඉහළ යන ආකාරය පෙන්වයි.")),
    areaFrom("money", 4, "money", bi("The Wealth palace (財帛) shows how money comes to you and how you handle it.", "ධන භාවය (財帛) මුදල් ඔබට එන ආකාරය සහ ඔබ එය හසුරුවන ආකාරය පෙන්වයි.")),
    areaFrom("marriage", 2, "marriage", bi("The Spouse palace (夫妻) describes your partner and married life.", "සහකරු භාවය (夫妻) ඔබේ සහකරු සහ විවාහ ජීවිතය විස්තර කරයි.")),
    areaFrom("health", 5, "health", bi("The Health palace (疾厄) shows the parts of the body to protect (traditional associations, not a diagnosis).", "සෞඛ්‍ය භාවය (疾厄) ආරක්ෂා කළ යුතු ශරීර කොටස් පෙන්වයි (සම්ප්‍රදායික සම්බන්ධතා, රෝග විනිශ්චයක් නොවේ).")),
    areaFrom("family", 3, null, bi("The Children palace (子女) shows your children, students and creative works; the Parents palace adds how elders support you.", "දරු භාවය (子女) ඔබේ දරුවන්, සිසුන් සහ නිර්මාණ පෙන්වයි; දෙමාපිය භාවය වැඩිහිටියන්ගේ සහාය එක් කරයි.")),
    areaFrom("education", 11, null, bi("The Parents palace (父母) also governs study, documents and teachers; Wen Chang and Wen Qu are the study stars.", "දෙමාපිය භාවය (父母) අධ්‍යාපනය, ලේඛන සහ ගුරුවරුන්ද පාලනය කරයි; වෙන් චාං සහ වෙන් චූ අධ්‍යාපන තරු වේ.")),
    areaFrom("foreign", 6, null, bi("The Travel palace (遷移) shows life away from home — travel, moving and how the outside world treats you.", "ගමන් භාවය (遷移) නිවසින් ඈත ජීවිතය පෙන්වයි — ගමන්, පදිංචිය මාරු කිරීම සහ බාහිර ලෝකය ඔබට සලකන ආකාරය.")),
    areaFrom("spiritual", 10, null, bi("The Fortune palace (福德) shows your inner happiness, spiritual life and peace of mind.", "පින් භාවය (福德) ඔබේ අභ්‍යන්තර සතුට, ආධ්‍යාත්මික ජීවිතය සහ මනසේ සාමය පෙන්වයි.")),
  ];
  // Education bonus for study stars anywhere near Life/Career
  const studyAt = c.palaces.filter((p) => p.stars.some((s) => s === "wenchang" || s === "wenqu"));
  areas.find((a) => a.area === "education")!.why.push(bi(`Study stars are in: ${studyAt.map((p) => PALACES[p.name].en).join(", ")}.`, `අධ්‍යාපන තරු ඇත්තේ: ${studyAt.map((p) => PALACES[p.name].si).join(", ")}.`));

  // Timing: decades + annual 流年 view from now-10 to now+10
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    const a = annualView(c, y);
    const p = a.palace;
    const ji = a.hua.find((h) => h.type === 3);
    const lu = a.hua.find((h) => h.type === 0);
    const jiPal = ji && ji.branch >= 0 ? c.palaces[ji.branch] : null;
    const luPal = lu && lu.branch >= 0 ? c.palaces[lu.branch] : null;
    const sc = palScore(p) + (luPal ? 0.5 : 0) - (jiPal && [0, 2, 4, 5, 8].includes(jiPal.name) ? 1 : 0);
    const st = readStars(p).stars;
    timing.push({
      when: bi(`${y} · age ${a.age} · year palace: ${PALACES[p.name].en}${a.decade ? ` · decade: ${PALACES[a.decade.name].en}` : ""}`, `${y} · වයස ${a.age} · වසරේ භාවය: ${PALACES[p.name].si}${a.decade ? ` · දශකය: ${PALACES[a.decade.name].si}` : ""}`),
      text: bi(
        `The year activates your ${PALACES[p.name].en} palace (${st.map(nm).join(", ") || "empty"}) — matters of ${PALACES[p.name].en.toLowerCase()} come forward.${luPal ? ` Prosperity (祿) falls in ${PALACES[luPal.name].en}: gains there.` : ""}${jiPal ? ` Obstacle (忌) falls in ${PALACES[jiPal.name].en}: be careful with ${PALACES[jiPal.name].en.toLowerCase()} matters.` : ""}`,
        `මෙම වසර ඔබේ ${PALACES[p.name].si} භාවය (${st.map(nm).join(", ") || "හිස්"}) සක්‍රිය කරයි — ${PALACES[p.name].si} කරුණු ඉදිරියට එයි.${luPal ? ` සමෘද්ධිය (祿) ${PALACES[luPal.name].si} භාවයේ: එහි ලාභ.` : ""}${jiPal ? ` බාධාව (忌) ${PALACES[jiPal.name].si} භාවයේ: ${PALACES[jiPal.name].si} කරුණු ගැන සැලකිලිමත් වන්න.` : ""}`),
      score: scoreOf(sc, 1, -1), current: y === now, past: y < now,
    });
  }

  const lifeStars = readStars(ming).stars;
  const ji = c.palaces.find((p) => p.hua.some((h) => h.type === 3));
  return {
    id: vn ? "tuvi" : "ziwei",
    name: vn ? bi("Tử Vi Đẩu Số", "ටූ වී") : bi("Zi Wei Dou Shu", "සි වෙයි දෝ ෂූ"),
    overview: [
      bi(`Your Life palace holds ${lifeStars.map(nm).join(" and ") || "no major star"} — ${lifeStars.length ? STAR_TEXT[lifeStars[0]].en : "you take colour from the people and places around you."}`, `ඔබේ ජීවිත භාවයේ ${lifeStars.map(nm).join(" සහ ") || "ප්‍රධාන තරුවක් නැත"} — ${lifeStars.length ? STAR_TEXT[lifeStars[0]].si : "ඔබ අවට මිනිසුන්ගෙන් හා ස්ථානවලින් වර්ණය ගනී."}`),
      bi(`Your Body palace is in ${PALACES[c.palaces[c.shen].name].en}: after about age 35, this area becomes the centre of your life.`, `ඔබේ ශරීර භාවය ${PALACES[c.palaces[c.shen].name].si} භාවයේ: වයස 35 පමණින් පසු මෙම අංශය ජීවිතයේ කේන්ද්‍රය වේ.`),
      ji ? bi(`The birth-year Obstacle (忌) sits in ${PALACES[ji.name].en} — the lifelong lesson of this chart.`, `උපන් වසරේ බාධාව (忌) ${PALACES[ji.name].si} භාවයේ — මෙම කේන්දරයේ ජීවිත කාලීන පාඩමයි.`) : bi("", ""),
    ].filter((b) => b[0]),
    areas,
    timing,
    advice: [
      bi("Use the palaces marked Favourable as your main road; treat the 'needs care' palaces as places to go slowly.", "සුබ ලෙස ලකුණු කළ භාව ඔබේ ප්‍රධාන මඟ ලෙස භාවිතා කරන්න; 'සැලකිලිමත්' භාවවලදී සෙමින් ගමන් කරන්න."),
      bi("In a year where Obstacle (忌) falls in Life, Spouse, Wealth, Health or Career, avoid big risks in that area.", "බාධාව (忌) ජීවිත, සහකරු, ධන, සෞඛ්‍ය හෝ වෘත්තීය භාවයට වැටෙන වසරක එම අංශයේ විශාල අවදානම් වළකින්න."),
    ],
    remedies: vn
      ? [bi("Vietnamese custom: at Tết and on the 1st and 15th lunar days, offer incense at the family altar and visit a pagoda (chùa) — especially in a difficult year.", "වියට්නාම සිරිත: ටෙට් සහ චන්ද්‍ර 1 හා 15 දිනවල පවුලේ පූජාසනයට සුවඳ දුම් පුදා පන්සලට (chùa) යන්න — විශේෂයෙන් අපහසු වසරක."), bi("Cúng sao giải hạn: many families hold a star-offering ceremony at the start of the lunar year when the year star is unfavourable.", "Cúng sao giải hạn: වසරේ තරුව අයහපත් විට චන්ද්‍ර වසර ආරම්භයේ බොහෝ පවුල් තරු පූජාවක් පවත්වති."), bi("Do good deeds (làm phúc) — Tử Vi teaches that the Fortune palace grows with kindness.", "යහපත් ක්‍රියා කරන්න (làm phúc) — කරුණාවෙන් පින් භාවය වැඩෙන බව ටූ වී උගන්වයි.")]
      : [bi("Chinese custom: in your own-zodiac (本命年) or clash year, people pay respects to Tai Sui (太歲) at a temple at the new year and wear red.", "චීන සිරිත: තමන්ගේම රාශි (本命年) හෝ ගැටුම් වසරක, අලුත් අවුරුද්දේ පන්සලේ තායි සුයි (太歲) ට ගෞරව කර රතු අඳිති."), bi("Strengthen the palace with Obstacle (忌) by service: help others in that area of life (e.g. Wealth 忌 — give to charity).", "බාධාව (忌) ඇති භාවය සේවයෙන් ශක්තිමත් කරන්න: එම ජීවිත අංශයේ අනුන්ට උදව් කරන්න (උදා: ධන 忌 — පුණ්‍ය දීම)."), bi("Merit and kindness feed the Fortune palace (福德), which supports every other palace.", "පින සහ කරුණාව පින් භාවය (福德) පෝෂණය කරයි, එය අනෙක් සියලු භාවවලට සහාය දෙයි.")],
    method: bi("Reading generated only from your calculated palaces: major stars (or borrowed ones), helper and challenging stars, and the Four Transformations; year-by-year from the annual palace and that year's transformations. Star brightness is not used.", "ඔබේ ගණනය කළ භාව වලින් පමණක් සාදන ලද කියවීමකි: ප්‍රධාන තරු (හෝ ගත් තරු), සහායක හා බාධක තරු, සහ සිව් පරිවර්තන; වසරින් වසර වාර්ෂික භාවයෙන් සහ එම වසරේ පරිවර්තන වලින්. තරු දීප්තිය භාවිතා නොවේ."),
  };
}
