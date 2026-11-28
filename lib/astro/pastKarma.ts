// පෙර සසර කර්ම — past-life karma read from the birth chart with classical rules:
// Ketu (what was brought from past lives), Rahu (this life's lesson), Atmakaraka (Jaimini soul planet),
// 5th & 9th houses (Purva Punya — past merit), 12th house (debts/liberation), Saturn's house,
// retrograde planets (unfinished karma), the classical karmic debts (Pitru, Matru, Stri…),
// and numerology karmic-debt numbers 13/14/16/19. Remedies are Sri Lankan Buddhist + traditional.
import { PLANETS, type PlanetId } from "./constants";
import { lordOfHouse, type Chart } from "./engine";

type T2 = [string, string];
const MALEFIC: PlanetId[] = ["Saturn", "Mars", "Rahu", "Ketu"];
const BENEFIC: PlanetId[] = ["Jupiter", "Venus", "Mercury", "Moon"];

const KETU_H: T2[] = [
  ["In past lives you were a seeker of self — strong personality and independence came with you; now learn to share and partner.", "පෙර ආත්මවල ඔබ තමා ගැනම සොයා ගිය කෙනෙක් — ශක්තිමත් පෞරුෂය සහ ස්වාධීනත්වය රැගෙන ආවා; මෙවර බෙදා ගැනීම සහ සහකාරිත්වය ඉගෙන ගත යුතුයි."],
  ["You carried family wealth and speech power from past lives; this life asks you to build your own values and avoid harsh words.", "පෙර ආත්මවලින් පවුලේ ධනය සහ කථන බලය රැගෙන ආවා; මෙවර ඔබේම වටිනාකම් ගොඩනඟා, රළු වචනවලින් වළකින්න."],
  ["Past-life courage and skill with hands and words; now move from talking to higher learning and faith.", "පෙර ආත්මයේ ධෛර්යය සහ අත් හා වචන දක්ෂතාව; මෙවර කතාවෙන් ඔබ්බට උසස් අධ්‍යාපනය සහ ශ්‍රද්ධාව කරා යන්න."],
  ["You were deeply attached to home and mother in past lives; this life pushes you out into career and the world.", "පෙර ආත්මවල නිවසට සහ මවට දැඩිව බැඳී සිටියා; මෙවර ජීවිතය ඔබව රැකියාව සහ ලෝකය කරා තල්ලු කරයි."],
  ["Past merit in intelligence, mantra and creativity; children may come late — now serve groups and society.", "බුද්ධිය, මන්ත්‍ර සහ නිර්මාණශීලිත්වයේ පෙර පින; දරුවන් ප්‍රමාද විය හැක — මෙවර කණ්ඩායම් සහ සමාජයට සේවය කරන්න."],
  ["In past lives you served, healed and fought illness and enemies; now let go of worry and surrender to the spiritual path.", "පෙර ආත්මවල සේවය, සුවකිරීම සහ රෝග/සතුරන් සමඟ සටන් කළා; මෙවර කනස්සල්ල අත්හැර අධ්‍යාත්මික මාර්ගයට භාර වන්න."],
  ["Past-life karma with a partner is carried over; relationships feel fated — this life you must stand on your own feet too.", "සහකරුවෙකු සමඟ පෙර ආත්ම කර්මය රැගෙන ආවා; සබඳතා ඉරණමක් ලෙස දැනේ — මෙවර ඔබ ඔබේම පාද මත සිටීමටද ඉගෙන ගත යුතුයි."],
  ["Deep occult and research knowledge from past lives; sudden events teach you — now build steady, shared wealth.", "පෙර ආත්මවලින් ගැඹුරු ගුප්ත සහ පර්යේෂණ දැනුම; හදිසි සිදුවීම් ඔබට උගන්වයි — මෙවර ස්ථාවර, බෙදාගත් ධනයක් ගොඩනඟන්න."],
  ["You were a religious teacher or pilgrim in past lives; this life asks for practical communication and courage.", "පෙර ආත්මවල ආගමික ගුරුවරයෙක් හෝ වන්දනාකරුවෙක්; මෙවර ප්‍රායෝගික සන්නිවේදනය සහ ධෛර්යය අවශ්‍යයි."],
  ["You held power and status in past lives; now career may feel unsatisfying — find peace in home and inner life.", "පෙර ආත්මවල බලය සහ තත්ත්වය ඔබට තිබුණා; මෙවර රැකියාව අසතුටුදායක විය හැක — නිවස සහ අභ්‍යන්තර ජීවිතයේ සාමය සොයන්න."],
  ["Past-life gains and many friends; now detach from the crowd and develop your own creativity and children.", "පෙර ආත්මයේ ලාභ සහ බොහෝ මිතුරන්; මෙවර සමූහයෙන් ඈත් වී ඔබේම නිර්මාණශීලිත්වය සහ දරුවන් වර්ධනය කරන්න."],
  ["A monk or renunciate in a past life — moksha karaka; meditation comes naturally — now serve the world practically.", "පෙර ආත්මයක භික්ෂුවක් හෝ පැවිද්දෙක් — මෝක්ෂ කාරක; භාවනාව ස්වභාවයෙන්ම පහසුයි — මෙවර ලෝකයට ප්‍රායෝගිකව සේවය කරන්න."],
];
const RAHU_H: T2[] = [
  ["This life's goal: build your own identity and confidence.", "මෙම ජීවිතයේ ඉලක්කය: ඔබේම අනන්‍යතාව සහ ආත්ම විශ්වාසය ගොඩනැඟීම."],
  ["Goal: earn and save your own wealth, value your family.", "ඉලක්කය: ඔබේම ධනය උපයා ඉතිරි කිරීම, පවුල අගය කිරීම."],
  ["Goal: courage, self-effort, communication and media.", "ඉලක්කය: ධෛර්යය, ස්වයං උත්සාහය, සන්නිවේදනය සහ මාධ්‍ය."],
  ["Goal: a stable home, land and inner peace.", "ඉලක්කය: ස්ථාවර නිවසක්, ඉඩම් සහ අභ්‍යන්තර සාමය."],
  ["Goal: creativity, children, education and love.", "ඉලක්කය: නිර්මාණශීලිත්වය, දරුවන්, අධ්‍යාපනය සහ ආදරය."],
  ["Goal: defeat obstacles through service, health and discipline.", "ඉලක්කය: සේවය, සෞඛ්‍යය සහ විනය මගින් බාධා ජය ගැනීම."],
  ["Goal: partnership, marriage and dealing with the public/foreigners.", "ඉලක්කය: හවුල්කාරිත්වය, විවාහය සහ මහජනතාව/විදේශිකයන් සමඟ කටයුතු."],
  ["Goal: transformation, research and facing hidden fears.", "ඉලක්කය: පරිවර්තනය, පර්යේෂණ සහ සැඟවුණු බිය මුහුණ දීම."],
  ["Goal: higher learning, foreign travel and your own faith.", "ඉලක්කය: උසස් අධ්‍යාපනය, විදේශ ගමන් සහ ඔබේම ශ්‍රද්ධාව."],
  ["Goal: career, status and public achievement.", "ඉලක්කය: රැකියාව, තත්ත්වය සහ ප්‍රසිද්ධ ජයග්‍රහණ."],
  ["Goal: big gains, networks and fulfilling ambitions.", "ඉලක්කය: විශාල ලාභ, සම්බන්ධතා ජාල සහ අභිලාෂ ඉටු කිරීම."],
  ["Goal: foreign lands, spirituality and letting go.", "ඉලක්කය: විදේශ රටවල්, අධ්‍යාත්මිකත්වය සහ අත්හැරීම."],
];
const AK: Partial<Record<PlanetId, T2>> = {
  Sun: ["Soul lesson of ego and pride — learn humble leadership and respect for the father.", "මමත්වය සහ උඩඟුකම පිළිබඳ ආත්ම පාඩම — නිහතමානී නායකත්වය සහ පියාට ගෞරවය ඉගෙන ගන්න."],
  Moon: ["Soul lesson of emotions and attachment — learn to care without clinging; honour the mother.", "හැඟීම් සහ බැඳීම් පිළිබඳ ආත්ම පාඩම — ඇලී නොසිට රැකබලා ගැනීම ඉගෙන ගන්න; මවට ගෞරව කරන්න."],
  Mars: ["Soul lesson of anger and force — learn to use strength to protect, never to harm.", "කෝපය සහ බලය පිළිබඳ ආත්ම පාඩම — ශක්තිය හානියට නොව ආරක්ෂාවට යොදන්න."],
  Mercury: ["Soul lesson of speech and cleverness — learn truthful words and honest trade.", "කථනය සහ කපටිකම පිළිබඳ ආත්ම පාඩම — සත්‍ය වචන සහ අවංක වෙළඳාම ඉගෙන ගන්න."],
  Jupiter: ["Soul lesson of wisdom and teachers — respect gurus and share knowledge without pride.", "ප්‍රඥාව සහ ගුරුවරුන් පිළිබඳ ආත්ම පාඩම — ගුරුවරුන්ට ගෞරව කර, උඩඟු නොවී දැනුම බෙදා දෙන්න."],
  Venus: ["Soul lesson of desire and relationships — learn pure love and control of sensual craving.", "ආශාව සහ සබඳතා පිළිබඳ ආත්ම පාඩම — පිරිසිදු ආදරය සහ කාම තෘෂ්ණාව පාලනය ඉගෙන ගන්න."],
  Saturn: ["Soul lesson of suffering and duty — serve the poor and elders patiently; karma is repaid through work.", "දුක සහ යුතුකම පිළිබඳ ආත්ම පාඩම — දුප්පතුන්ට සහ වැඩිහිටියන්ට ඉවසීමෙන් සේවය කරන්න; කර්මය ගෙවෙන්නේ වැඩෙනි."],
};

export interface KarmaDebt { id: string; name: T2; why: T2; effect: T2; remedy: T2[] }

function conj(c: Chart, a: PlanetId, b: PlanetId) { return c.planets[a].sign === c.planets[b].sign; }

export function pastKarma(chart: Chart) {
  const p = chart.planets;
  const L = chart.lagna.sign;
  const ketuH = p.Ketu.house, rahuH = p.Rahu.house;

  // Atmakaraka: highest degree in sign among the 7 visible planets (Jaimini)
  const seven: PlanetId[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const ak = seven.reduce((a, b) => (p[b].degInSign > p[a].degInSign ? b : a));

  // Purva Punya — 5th and 9th houses
  const merit = [5, 9].map((h) => {
    const lord = lordOfHouse(L, h);
    const lp = p[lord];
    const occ = (Object.values(p)).filter((x) => x.house === h).map((x) => x.id);
    let s = 0;
    if (["Exalted", "Own sign", "Friendly"].includes(lp.dignity)) s++;
    if (lp.dignity === "Debilitated" || lp.dignity === "Enemy") s--;
    if ([6, 8, 12].includes(lp.house)) s--;
    if ([1, 4, 5, 7, 9, 10].includes(lp.house)) s++;
    occ.forEach((o) => { if (BENEFIC.includes(o)) s++; if (MALEFIC.includes(o)) s--; });
    return { h, lord, lordHouse: lp.house, dignity: lp.dignity, occ, s };
  });
  const meritScore = merit.reduce((a, m) => a + m.s, 0);

  // Karmic debts (Rina) — classical combinations
  const debts: KarmaDebt[] = [];
  const add = (d: KarmaDebt) => debts.push(d);
  if (conj(chart, "Sun", "Rahu") || conj(chart, "Sun", "Saturn") || rahuH === 9 || p.Sun.dignity === "Debilitated") add({
    id: "pitru", name: ["Pitru Rina — debt to father / ancestors", "පිතෘ ඍණය — පියාට / මුතුන්මිත්තන්ට ණය"],
    why: [`Sun ${conj(chart, "Sun", "Rahu") ? "with Rahu" : conj(chart, "Sun", "Saturn") ? "with Saturn" : p.Sun.dignity === "Debilitated" ? "debilitated" : ""}${rahuH === 9 ? " / Rahu in the 9th house" : ""}.`, `රවි ${conj(chart, "Sun", "Rahu") ? "රාහු සමඟ" : conj(chart, "Sun", "Saturn") ? "සෙනසුරු සමඟ" : p.Sun.dignity === "Debilitated" ? "නීච" : ""}${rahuH === 9 ? " / රාහු 9 වන භාවයේ" : ""}.`],
    effect: ["Obstacles with father, government or career recognition; ancestors' unfinished wishes.", "පියා, රජය හෝ රැකියා පිළිගැනීම සම්බන්ධ බාධා; මුතුන්මිත්තන්ගේ ඉටු නොවූ කැමැත්ත."],
    remedy: [["Give a Mataka Dana (alms in memory of dead relatives) and share merit (pin anumodana).", "මියගිය ඥාතීන් සිහිකර මතක දානයක් දී පින් අනුමෝදන් කරන්න."], ["Respect and care for your father and elders; Sunday — offer water to the rising Sun.", "පියාට සහ වැඩිහිටියන්ට ගෞරව කර රැකබලා ගන්න; ඉරිදා — උදා හිරුට ජලය පුදන්න."], ["Plant and care for a Bodhi tree or tree in your ancestors' name.", "මුතුන්මිත්තන්ගේ නමින් බෝ ගසක් හෝ ගසක් රෝපණය කර රැකබලා ගන්න."]],
  });
  if (conj(chart, "Moon", "Rahu") || conj(chart, "Moon", "Ketu") || conj(chart, "Moon", "Saturn") || p.Moon.dignity === "Debilitated" || p.Rahu.house === 4 || p.Ketu.house === 4) add({
    id: "matru", name: ["Matru Rina — debt to mother", "මාතෘ ඍණය — මවට ණය"],
    why: ["Moon afflicted by Rahu/Ketu/Saturn, debilitated, or a node in the 4th house.", "චන්ද්‍රයා රාහු/කේතු/සෙනසුරුගෙන් පීඩිත, නීච, හෝ 4 වන භාවයේ ඡායා ග්‍රහයෙක්."],
    effect: ["Restless mind, worries at home, mother's health or distance from mother.", "නොසන්සුන් මනස, නිවසේ කනස්සලු, මවගේ සෞඛ්‍යය හෝ මවගෙන් දුරස්ථ වීම."],
    remedy: [["Serve your mother; on Mondays offer milk rice (kiribath) and white flowers.", "මවට සේවය කරන්න; සඳුදා කිරිබත් සහ සුදු මල් පූජා කරන්න."], ["Give milk or water to the thirsty — e.g. a pan of water for animals, a drinking-water stand.", "පිපාසිතයන්ට කිරි හෝ ජලය දෙන්න — උදා: සතුන්ට ජල භාජනයක්, පැන් පන්දලක්."], ["Daily Metta (loving-kindness) meditation for 10 minutes.", "දිනපතා විනාඩි 10ක් මෛත්‍රී භාවනාව."]],
  });
  if (conj(chart, "Venus", "Rahu") || conj(chart, "Venus", "Ketu") || conj(chart, "Venus", "Saturn") || p.Venus.dignity === "Debilitated" || [6, 8, 12].includes(p[lordOfHouse(L, 7)].house)) add({
    id: "stri", name: ["Stri Rina — debt in relationships", "ස්ත්‍රී ඍණය — සබඳතා පිළිබඳ ණය"],
    why: ["Venus afflicted / debilitated, or the 7th lord in the 6th, 8th or 12th house.", "සිකුරු පීඩිත / නීච, නැතහොත් 7 වන අධිපති 6, 8 හෝ 12 වන භාවයේ."],
    effect: ["Delays or pain in love and marriage; past-life hurt given to a partner returns.", "ආදරය සහ විවාහයේ ප්‍රමාද හෝ වේදනා; පෙර ආත්මයේ සහකරුවෙකුට කළ හානිය නැවත පැමිණේ."],
    remedy: [["Respect women and your partner; never break a promise in love.", "කාන්තාවන්ට සහ සහකරුට ගෞරව කරන්න; ආදරයේ පොරොන්දු කිසිවිටක කඩ නොකරන්න."], ["Fridays — offer white flowers and perfume at the temple; help with a poor girl's wedding or education.", "සිකුරාදා — දේවාලයට/විහාරයට සුදු මල් සහ සුවඳ පූජා කරන්න; දුප්පත් දැරියකගේ විවාහයට හෝ අධ්‍යාපනයට උදව් කරන්න."], ["Observe the 3rd precept (Kamesu micchacara) strictly.", "තුන්වන සිල් පදය (කාමේසු මිච්ඡාචාරා) දැඩිව රකින්න."]],
  });
  if (conj(chart, "Jupiter", "Rahu") || p.Jupiter.dignity === "Debilitated" || [6, 8, 12].includes(p.Jupiter.house)) add({
    id: "guru", name: ["Guru Rina — debt to teachers / dharma", "ගුරු ඍණය — ගුරුවරුන්ට / ධර්මයට ණය"],
    why: [`Jupiter ${conj(chart, "Jupiter", "Rahu") ? "with Rahu (Guru-Chandala)" : p.Jupiter.dignity === "Debilitated" ? "debilitated" : `in the ${p.Jupiter.house}th house`}.`, `ගුරු ${conj(chart, "Jupiter", "Rahu") ? "රාහු සමඟ (ගුරු චණ්ඩාල)" : p.Jupiter.dignity === "Debilitated" ? "නීච" : `${p.Jupiter.house} වන භාවයේ`}.`],
    effect: ["Blocks in education, children or good advice; disrespect of a teacher in a past life.", "අධ්‍යාපනය, දරුවන් හෝ යහපත් උපදෙස්වල බාධා; පෙර ආත්මයක ගුරුවරයෙකුට අගෞරව කිරීම."],
    remedy: [["Offer dana to monks; Thursdays — offer yellow flowers and listen to a Dhamma talk.", "භික්ෂූන් වහන්සේලාට දානය; බ්‍රහස්පතින්දා — කහ මල් පූජා කර ධර්ම දේශනාවකට සවන් දෙන්න."], ["Help poor students with books or fees.", "දුප්පත් සිසුන්ට පොත් හෝ ගාස්තු සඳහා උදව් කරන්න."], ["Honour your teachers and elders; never mock religion.", "ගුරුවරුන්ට සහ වැඩිහිටියන්ට ගෞරව කරන්න; ආගමට කිසිවිටක සමච්චල් නොකරන්න."]],
  });
  if (conj(chart, "Mars", "Saturn") || conj(chart, "Mars", "Rahu") || p.Mars.dignity === "Debilitated") add({
    id: "bhratru", name: ["Bhratru Rina — debt to siblings / land", "භ්‍රාතෘ ඍණය — සහෝදරයන්ට / ඉඩම්වලට ණය"],
    why: ["Mars with Saturn or Rahu, or Mars debilitated.", "කුජ සෙනසුරු හෝ රාහු සමඟ, නැතහොත් කුජ නීච."],
    effect: ["Quarrels with siblings, land disputes, accidents or anger problems.", "සහෝදරයන් සමඟ ආරවුල්, ඉඩම් ආරවුල්, අනතුරු හෝ කෝප ගැටලු."],
    remedy: [["Tuesdays — donate red lentils (mysore parippu) and give blood if healthy.", "අඟහරුවාදා — රතු පරිප්පු දන් දෙන්න, සෞඛ්‍යවත් නම් ලේ දන් දෙන්න."], ["Make peace with brothers and sisters; settle land matters fairly.", "සහෝදර සහෝදරියන් සමඟ සමාදාන වන්න; ඉඩම් කටයුතු සාධාරණව විසඳන්න."], ["Observe the 1st precept — no harm to living beings.", "පළමු සිල් පදය — කිසිදු සත්වයෙකුට හිංසා නොකරන්න."]],
  });
  if (p.Saturn.dignity === "Debilitated" || [8, 12].includes(p.Saturn.house) || conj(chart, "Saturn", "Rahu")) add({
    id: "seva", name: ["Debt to the poor and workers (Saturn)", "දුප්පතුන්ට සහ සේවකයන්ට ණය (සෙනසුරු)"],
    why: ["Saturn debilitated, with Rahu, or in the 8th / 12th house.", "සෙනසුරු නීච, රාහු සමඟ, හෝ 8 / 12 වන භාවයේ."],
    effect: ["Heavy delays, long hard work for results, chronic troubles.", "දැඩි ප්‍රමාද, ප්‍රතිඵලයට දිගු වෙහෙස, නිදන්ගත කරදර."],
    remedy: [["Saturdays — feed the poor, elderly or disabled; give sesame (thala) and black cloth.", "සෙනසුරාදා — දුප්පතුන්, වැඩිහිටියන් හෝ ආබාධිතයන්ට ආහාර දෙන්න; තල සහ කළු රෙදි දන් දෙන්න."], ["Treat workers and servants with justice; pay wages on time.", "සේවකයන්ට සාධාරණව සලකන්න; වැටුප් නියමිත වේලාවට ගෙවන්න."], ["Light a sesame-oil lamp and chant the Karaniya Metta Sutta on Saturdays.", "සෙනසුරාදා තල තෙල් පහනක් දල්වා කරණීය මෙත්ත සූත්‍රය සජ්ඣායනා කරන්න."]],
  });
  if (conj(chart, "Mercury", "Rahu") || conj(chart, "Mercury", "Ketu") || p.Mercury.dignity === "Debilitated") add({
    id: "vak", name: ["Debt of speech and trade (Mercury)", "වචන සහ වෙළඳාම පිළිබඳ ණය (බුධ)"],
    why: ["Mercury with Rahu/Ketu or debilitated.", "බුධ රාහු/කේතු සමඟ හෝ නීච."],
    effect: ["Misunderstandings, cheating in business or documents, nervous worry.", "වරදවා වටහා ගැනීම්, ව්‍යාපාර හෝ ලේඛනවල වංචා, ස්නායු කනස්සල්ල."],
    remedy: [["Observe the 4th precept — no lies, gossip or harsh words.", "සිව්වන සිල් පදය — බොරු, කේලාම්, පරුෂ වචන නොකියන්න."], ["Wednesdays — give green gram (mung) and help children with study materials.", "බදාදා — මුං ඇට දන් දී, ළමුන්ට අධ්‍යාපන උපකරණ දෙන්න."]],
  });

  // Unfinished karma — retrograde planets (excluding nodes, always retrograde)
  const retro = seven.filter((x) => p[x].retrograde && x !== "Sun" && x !== "Moon");

  // 12th house occupants
  const twelfth = Object.values(p).filter((x) => x.house === 12).map((x) => x.id);

  // Saturn's house — where this life's karma must be worked out
  const satH = p.Saturn.house;

  // When past karma ripens: Rahu, Ketu, Saturn and Atmakaraka dashas still to come (or running)
  const now = Date.now();
  const ripen = chart.dashas
    .filter((d) => d.end.getTime() > now && (["Rahu", "Ketu", "Saturn"].includes(d.lord) || d.lord === ak))
    .slice(0, 4)
    .map((d) => ({ lord: d.lord, start: d.start, end: d.end, running: d.start.getTime() <= now }));

  // Numerology karmic-debt numbers (13, 14, 16, 19)
  const [y, m, dd] = chart.input.date.split("-").map(Number);
  const digits = (n: number) => String(n).split("").reduce((a, x) => a + Number(x), 0);
  const total = digits(y) + digits(m) + digits(dd);
  const debtNums = new Set<number>();
  if ([13, 14, 16, 19].includes(dd)) debtNums.add(dd);
  let t = total;
  while (t > 9) { if ([13, 14, 16, 19].includes(t)) debtNums.add(t); t = digits(t); }

  return { ketuH, rahuH, ketuSign: p.Ketu.sign, rahuSign: p.Rahu.sign, ak, merit, meritScore, debts, retro, twelfth, satH, ripen, debtNums: [...debtNums], lifeTotal: total };
}

export const KETU_TEXT = KETU_H, RAHU_TEXT = RAHU_H, AK_TEXT = AK;
export const DEBT_NUM: Record<number, T2> = {
  13: ["13 — past-life laziness; this life needs hard, steady work. Shortcuts fail.", "13 — පෙර ආත්මයේ අලසකම; මෙවර දැඩි, ස්ථාවර වැඩ අවශ්‍යයි. කෙටි මං අසාර්ථක වේ."],
  14: ["14 — past-life misuse of freedom; this life needs self-control and moderation.", "14 — පෙර ආත්මයේ නිදහස අවභාවිතය; මෙවර ආත්ම පාලනය සහ මධ්‍යස්ථභාවය අවශ්‍යයි."],
  16: ["16 — past-life pride or broken love; sudden falls teach humility. Spiritual growth is the cure.", "16 — පෙර ආත්මයේ උඩඟුකම හෝ බිඳුණු ආදරය; හදිසි වැටීම් නිහතමානීකම උගන්වයි. අධ්‍යාත්මික වර්ධනය පිළියමයි."],
  19: ["19 — past-life selfish use of power; this life you must stand alone and then help others.", "19 — පෙර ආත්මයේ ආත්මාර්ථකාමීව බලය යෙදීම; මෙවර තනිව නැඟී සිට, පසුව අනුන්ට උදව් කළ යුතුයි."],
};
export const RETRO_TEXT: Partial<Record<PlanetId, T2>> = {
  Mars: ["Unfinished karma of courage/anger — a fight left from before.", "ධෛර්යය/කෝපය පිළිබඳ නිම නොවූ කර්මය — පෙරින් ඉතිරි වූ සටනක්."],
  Mercury: ["Unfinished karma of learning and words — study again what was left half done.", "ඉගෙනීම සහ වචන පිළිබඳ නිම නොවූ කර්මය — අඩක් කළ ඉගෙනීම නැවත සම්පූර්ණ කරන්න."],
  Jupiter: ["Unfinished dharma — a vow or religious duty left incomplete.", "නිම නොවූ ධර්ම කර්මය — අසම්පූර්ණ වූ භාරයක් හෝ ආගමික යුතුකමක්."],
  Venus: ["Unfinished love karma — a past relationship returns to be healed.", "නිම නොවූ ආදර කර්මය — සුව කිරීමට පෙර සබඳතාවක් නැවත පැමිණේ."],
  Saturn: ["Unfinished duty — responsibilities avoided before must be carried now.", "නිම නොවූ යුතුකම — පෙර මඟ හැරි වගකීම් දැන් දැරිය යුතුයි."],
};
export const SAT_H: T2[] = [
  ["self and body", "තමා සහ ශරීරය"], ["family and money", "පවුල සහ මුදල්"], ["siblings and effort", "සහෝදරයන් සහ උත්සාහය"], ["home and mother", "නිවස සහ මව"],
  ["children and studies", "දරුවන් සහ අධ්‍යාපනය"], ["health, debts and enemies", "සෞඛ්‍යය, ණය සහ සතුරන්"], ["marriage and partners", "විවාහය සහ සහකරුවන්"], ["longevity and hidden matters", "ආයුෂ සහ සැඟවුණු කාරණා"],
  ["father and fortune", "පියා සහ භාග්‍යය"], ["career", "රැකියාව"], ["gains and friends", "ලාභ සහ මිතුරන්"], ["expenses, foreign lands and liberation", "වියදම්, විදේශ සහ විමුක්තිය"],
];
export { PLANETS };
