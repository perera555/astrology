// ඕරාව (Aura) — the traditional ways the aura is "checked" around the world:
// birth-date aura colour (numerology), aura-colour questionnaire (Western aura reading / Japanese aura-camera
// colour meanings), Indian chakra self-check, and guided self-practice (aura seeing, Japanese Reiki Byosen scan).
type T2 = [string, string];
export type AuraColor = "red" | "orange" | "yellow" | "green" | "blue" | "indigo" | "violet" | "pink" | "gold" | "white";

export const AURA: Record<AuraColor, { hex: string; name: T2; meaning: T2; strength: T2; care: T2; career: T2 }> = {
  red: { hex: "#ef4444", name: ["Red", "රතු"], meaning: ["strong life force, passion, courage and action", "ප්‍රබල ජීව ශක්තිය, ආශාව, ධෛර්යය සහ ක්‍රියාව"], strength: ["energetic, brave, practical, a natural doer", "ශක්තිමත්, නිර්භීත, ප්‍රායෝගික, ස්වභාවයෙන්ම ක්‍රියාශීලී"], care: ["anger and impatience — cool down with slow breathing and Metta", "කෝපය සහ නොඉවසිල්ල — සෙමින් හුස්ම ගැනීම සහ මෛත්‍රියෙන් සන්සුන් වන්න"], career: ["sports, business, army/police, engineering, leadership", "ක්‍රීඩා, ව්‍යාපාර, හමුදා/පොලිස්, ඉංජිනේරු, නායකත්වය"] },
  orange: { hex: "#f97316", name: ["Orange", "තැඹිලි"], meaning: ["creativity, joy, confidence and sociability", "නිර්මාණශීලිත්වය, සතුට, ආත්ම විශ්වාසය සහ සමාජශීලී බව"], strength: ["adventurous, warm, friendly, good with people", "වික්‍රමශීලී, උණුසුම්, මිත්‍රශීලී, මිනිසුන් සමඟ දක්ෂ"], care: ["over-indulgence and scattered energy", "අධික විනෝදය සහ විසිරුණු ශක්තිය"], career: ["sales, tourism, hospitality, arts, entertainment", "විකුණුම්, සංචාරක, ආගන්තුක සත්කාර, කලාව, විනෝදාස්වාද"] },
  yellow: { hex: "#facc15", name: ["Yellow", "කහ"], meaning: ["intellect, optimism, learning and fresh ideas", "බුද්ධිය, ශුභවාදය, ඉගෙනීම සහ නව අදහස්"], strength: ["bright, cheerful, quick to learn, inspiring", "දීප්තිමත්, සතුටු, ඉක්මනින් ඉගෙන ගන්නා, ප්‍රේරණය කරන"], care: ["overthinking and worry; too much work", "අධික ලෙස සිතීම සහ කනස්සල්ල; අධික වැඩ"], career: ["teaching, writing, research, IT, consulting", "ඉගැන්වීම, ලිවීම, පර්යේෂණ, තොරතුරු තාක්ෂණය, උපදේශනය"] },
  green: { hex: "#22c55e", name: ["Green", "කොළ"], meaning: ["healing, growth, balance and love of nature", "සුවකිරීම, වර්ධනය, සමබරතාව සහ සොබාදහමට ආදරය"], strength: ["caring, reliable, a natural healer, good with money growth", "රැකබලා ගන්නා, විශ්වාසවන්ත, ස්වභාවික සුවකරන්නෙක්, මුදල් වර්ධනයට දක්ෂ"], care: ["jealousy or holding on too tightly", "ඊර්ෂ්‍යාව හෝ අධිකව ඇලී සිටීම"], career: ["medicine, nursing, agriculture, finance, environment", "වෛද්‍ය, හෙද, කෘෂිකර්ම, මූල්‍ය, පරිසරය"] },
  blue: { hex: "#3b82f6", name: ["Blue", "නිල්"], meaning: ["calm, truth, communication and loyalty", "සන්සුන්කම, සත්‍යය, සන්නිවේදනය සහ පක්ෂපාතීත්වය"], strength: ["peaceful, honest, caring, a good speaker and listener", "සාමකාමී, අවංක, රැකබලා ගන්නා, හොඳ කථිකයෙක් සහ සවන් දෙන්නෙක්"], care: ["fear of speaking up, sadness", "කතා කිරීමට බිය, දුක"], career: ["counselling, teaching, media, nursing, social work", "උපදේශනය, ඉගැන්වීම, මාධ්‍ය, හෙද, සමාජ සේවය"] },
  indigo: { hex: "#6366f1", name: ["Indigo", "තද නිල් (ඉන්ඩිගෝ)"], meaning: ["intuition, deep insight and inner vision", "අන්තර්ඥානය, ගැඹුරු අවබෝධය සහ අභ්‍යන්තර දැක්ම"], strength: ["sensitive, wise, sees what others miss", "සංවේදී, ප්‍රඥාවන්ත, අනුන් නොදකින දේ දකින"], care: ["feeling misunderstood, isolation", "වරදවා වටහා ගැනීමේ හැඟීම, හුදෙකලාව"], career: ["psychology, astrology, art, research, spiritual work", "මනෝවිද්‍යාව, ජ්‍යොතිෂය, කලාව, පර්යේෂණ, අධ්‍යාත්මික වැඩ"] },
  violet: { hex: "#a855f7", name: ["Violet", "දම්"], meaning: ["spirituality, vision, wisdom and higher purpose", "අධ්‍යාත්මිකත්වය, දැක්ම, ප්‍රඥාව සහ උසස් අරමුණ"], strength: ["visionary, charismatic, idealistic, a leader of ideas", "දූරදර්ශී, ආකර්ෂණීය, පරමාදර්ශී, අදහස්වල නායකයෙක්"], care: ["impracticality — keep the feet on the ground", "ප්‍රායෝගික නොවීම — පාද බිම තබා ගන්න"], career: ["leadership, religion, arts, entrepreneurship, healing", "නායකත්වය, ආගම, කලාව, ව්‍යවසායකත්වය, සුවකිරීම"] },
  pink: { hex: "#ec4899", name: ["Pink", "රෝස"], meaning: ["love, kindness, gentleness and compassion", "ආදරය, කරුණාව, මෘදු බව සහ අනුකම්පාව"], strength: ["loving, generous, sensitive, a peacemaker", "ආදරණීය, ත්‍යාගශීලී, සංවේදී, සාමකාමී"], care: ["giving too much and forgetting yourself", "අධිකව දී ඔබවම අමතක කිරීම"], career: ["caregiving, beauty, design, child care, charity", "රැකබලා ගැනීම, රූපලාවණ්‍ය, නිර්මාණ, ළමා රැකවරණය, පුණ්‍ය කටයුතු"] },
  gold: { hex: "#eab308", name: ["Gold", "රන්"], meaning: ["divine protection, wisdom and spiritual power", "දිව්‍ය ආරක්ෂාව, ප්‍රඥාව සහ අධ්‍යාත්මික බලය"], strength: ["noble, wise, a teacher and protector", "උතුම්, ප්‍රඥාවන්ත, ගුරුවරයෙක් සහ ආරක්ෂකයෙක්"], care: ["pride — stay humble", "උඩඟුකම — නිහතමානී වන්න"], career: ["teaching, leadership, healing, religious service", "ඉගැන්වීම, නායකත්වය, සුවකිරීම, ආගමික සේවය"] },
  white: { hex: "#f8fafc", name: ["White / Silver", "සුදු / රිදී"], meaning: ["purity, high spirituality and new beginnings", "පිරිසිදු බව, ඉහළ අධ්‍යාත්මිකත්වය සහ නව ආරම්භ"], strength: ["pure-hearted, intuitive, a calming presence", "පිරිසිදු හදවතක්, අන්තර්ඥානවන්ත, සන්සුන් කරන පැවැත්මක්"], care: ["sensitivity to others' energy — protect yourself", "අනුන්ගේ ශක්තියට සංවේදී බව — ඔබව ආරක්ෂා කර ගන්න"], career: ["spiritual teaching, healing, meditation guidance", "අධ්‍යාත්මික ඉගැන්වීම, සුවකිරීම, භාවනා මාර්ගෝපදේශනය"] },
};

// 1. Birth-date aura colour (numerology aura)
const NUM_COLOR: Record<number, AuraColor> = { 1: "red", 2: "orange", 3: "yellow", 4: "green", 5: "blue", 6: "indigo", 7: "violet", 8: "pink", 9: "gold", 11: "white", 22: "white", 33: "gold" };
const sum = (s: string) => s.replace(/\D/g, "").split("").reduce((a, b) => a + Number(b), 0);
const red = (n: number) => { while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = String(n).split("").reduce((a, b) => a + Number(b), 0); return n; };
export function birthAura(date: string) {
  const n = red(sum(date));
  return { n, color: NUM_COLOR[n] };
}
/** Aura colour of each coming year (personal year number → colour). */
export function yearAuras(date: string, count = 10, now = new Date()) {
  const [, m, d] = date.split("-").map(Number);
  const start = now >= new Date(now.getFullYear(), m - 1, d) ? now.getFullYear() : now.getFullYear() - 1;
  return Array.from({ length: count }, (_, i) => {
    const y = start + i;
    let n = sum(String(m)) + sum(String(d)) + sum(String(y));
    while (n > 9) n = sum(String(n));
    return { year: y, from: new Date(y, m - 1, d), to: new Date(y + 1, m - 1, d - 1), n, color: NUM_COLOR[n] };
  });
}

// 2. Aura-colour questionnaire — each answer adds to colours
export const QUIZ: { q: T2; a: [T2, AuraColor[]][] }[] = [
  { q: ["When there is a problem, you usually…", "ගැටලුවක් ආ විට ඔබ සාමාන්‍යයෙන්…"], a: [[["act immediately", "වහාම ක්‍රියා කරනවා"], ["red"]], [["think and analyse", "සිතා විශ්ලේෂණය කරනවා"], ["yellow", "indigo"]], [["talk it over calmly", "සන්සුන්ව කතා කරනවා"], ["blue"]], [["pray or meditate", "යාඥා / භාවනා කරනවා"], ["violet", "white"]]] },
  { q: ["Friends come to you for…", "මිතුරන් ඔබ වෙත එන්නේ…"], a: [[["fun and energy", "විනෝදය සහ ශක්තිය සඳහා"], ["orange"]], [["advice and ideas", "උපදෙස් සහ අදහස් සඳහා"], ["yellow", "gold"]], [["comfort and care", "සැනසීම සහ රැකවරණය සඳහා"], ["pink", "green"]], [["deep understanding", "ගැඹුරු අවබෝධය සඳහා"], ["indigo"]]] },
  { q: ["Your favourite place is…", "ඔබ වඩාත්ම කැමති ස්ථානය…"], a: [[["a busy city or event", "කාර්යබහුල නගරයක් / උත්සවයක්"], ["orange", "red"]], [["a garden, forest or field", "වත්තක්, වනයක් හෝ කෙතක්"], ["green"]], [["the sea or a lake", "මුහුද හෝ වැවක්"], ["blue"]], [["a temple or quiet hill", "විහාරයක් හෝ නිස්කලංක කන්දක්"], ["violet", "white"]]] },
  { q: ["Your biggest strength is…", "ඔබේ ලොකුම ශක්තිය…"], a: [[["courage", "ධෛර්යය"], ["red"]], [["kindness", "කරුණාව"], ["pink"]], [["intelligence", "බුද්ධිය"], ["yellow"]], [["intuition", "අන්තර්ඥානය"], ["indigo", "violet"]]] },
  { q: ["When you are stressed you feel it in…", "ආතතිය ඇති විට ඔබට දැනෙන්නේ…"], a: [[["anger / heat", "කෝපය / උණුසුම"], ["red"]], [["the stomach", "බඩේ"], ["yellow", "orange"]], [["the chest / heart", "පපුවේ / හදවතේ"], ["green", "pink"]], [["the throat / head", "උගුරේ / හිසේ"], ["blue", "indigo"]]] },
  { q: ["You prefer to work…", "ඔබ වැඩ කිරීමට කැමති…"], a: [[["leading a team", "කණ්ඩායමක් මෙහෙයවමින්"], ["red", "violet"]], [["helping people", "මිනිසුන්ට උදව් කරමින්"], ["green", "pink", "blue"]], [["creating something", "යමක් නිර්මාණය කරමින්"], ["orange", "indigo"]], [["learning and teaching", "ඉගෙන ගනිමින් සහ උගන්වමින්"], ["yellow", "gold"]]] },
  { q: ["Which colour pulls you most right now?", "මේ මොහොතේ ඔබව වැඩියෙන්ම ආකර්ෂණය කරන වර්ණය?"], a: [[["red / orange", "රතු / තැඹිලි"], ["red", "orange"]], [["yellow / gold", "කහ / රන්"], ["yellow", "gold"]], [["green / blue", "කොළ / නිල්"], ["green", "blue"]], [["purple / white", "දම් / සුදු"], ["violet", "white"]]] },
  { q: ["How do you sleep and dream?", "ඔබ නිදා ගන්නේ සහ සිහින දකින්නේ කෙසේද?"], a: [[["deep sleep, few dreams", "ගැඹුරු නින්ද, සිහින අඩුයි"], ["red", "green"]], [["many busy dreams", "කාර්යබහුල සිහින බොහෝ"], ["yellow", "orange"]], [["meaningful dreams", "අර්ථවත් සිහින"], ["indigo", "violet"]], [["light, easily woken", "සැහැල්ලු, පහසුවෙන් අවදි වන"], ["blue", "pink", "white"]]] },
  { q: ["Other people say you are…", "අනුන් කියන්නේ ඔබ…"], a: [[["strong", "ශක්තිමත්"], ["red"]], [["funny / lively", "විහිළු / ජීවමාන"], ["orange", "yellow"]], [["gentle / loving", "මෘදු / ආදරණීය"], ["pink", "blue"]], [["wise / mysterious", "ප්‍රඥාවන්ත / ගුප්ත"], ["indigo", "violet", "gold"]]] },
  { q: ["What do you want most in life?", "ජීවිතයේ ඔබට වැඩියෙන්ම අවශ්‍ය කුමක්ද?"], a: [[["success and money", "සාර්ථකත්වය සහ මුදල්"], ["red", "green"]], [["love and family", "ආදරය සහ පවුල"], ["pink", "blue"]], [["knowledge", "දැනුම"], ["yellow"]], [["peace and Nibbana", "සාමය සහ නිර්වාණය"], ["violet", "white", "gold"]]] },
];
export function scoreQuiz(answers: (number | null)[]) {
  const s: Record<string, number> = {};
  answers.forEach((ai, qi) => { if (ai === null) return; QUIZ[qi].a[ai][1].forEach((c, k) => (s[c] = (s[c] ?? 0) + (k === 0 ? 2 : 1))); });
  const ranked = (Object.entries(s) as [AuraColor, number][]).sort((a, b) => b[1] - a[1]);
  const total = ranked.reduce((a, [, v]) => a + v, 0) || 1;
  return ranked.map(([c, v]) => ({ c, v, pct: Math.round((v / total) * 100) }));
}

// 3. Chakra self-check (Indian system) — each chakra rated 1–5 by two questions
export const CHAKRAS: { id: string; name: T2; color: AuraColor; place: T2; qs: T2[]; mantra: string; fix: T2 }[] = [
  { id: "root", name: ["Root (Muladhara)", "මූලාධාර"], color: "red", place: ["base of the spine", "කොඳු ඇටයේ පාමුල"], qs: [["I feel safe and secure in life", "මට ජීවිතයේ ආරක්ෂිත බවක් දැනේ"], ["I have enough energy and money for basic needs", "මූලික අවශ්‍යතා සඳහා ප්‍රමාණවත් ශක්තියක් සහ මුදල් ඇත"]], mantra: "ලං (LAM)", fix: ["walk barefoot on grass, eat root vegetables, keep a steady routine", "තණකොළ මත පාවහන් නැතිව ඇවිදින්න, අල වර්ග කන්න, ස්ථාවර දින චරියාවක් පවත්වන්න"] },
  { id: "sacral", name: ["Sacral (Svadhisthana)", "ස්වාධිෂ්ඨාන"], color: "orange", place: ["below the navel", "නාභියට පහළින්"], qs: [["I enjoy life and feel creative", "මම ජීවිතය විඳින අතර නිර්මාණශීලී බවක් දැනේ"], ["My emotions flow easily, without guilt", "මගේ හැඟීම් වරදකාරී හැඟීමකින් තොරව පහසුවෙන් ගලා යයි"]], mantra: "වං (VAM)", fix: ["drink enough water, dance or paint, swim", "ප්‍රමාණවත් ජලය බොන්න, නටන්න හෝ චිත්‍ර අඳින්න, පීනන්න"] },
  { id: "solar", name: ["Solar plexus (Manipura)", "මණිපූර"], color: "yellow", place: ["upper stomach", "ඉහළ බඩ"], qs: [["I feel confident and in control of my life", "මට ආත්ම විශ්වාසයක් සහ ජීවිතය පාලනය කිරීමේ හැකියාවක් දැනේ"], ["I can make decisions easily", "මට පහසුවෙන් තීරණ ගත හැක"]], mantra: "රං (RAM)", fix: ["morning sunlight, set small goals and finish them", "උදෑසන හිරු එළිය, කුඩා ඉලක්ක තබා ඒවා නිම කරන්න"] },
  { id: "heart", name: ["Heart (Anahata)", "අනාහත"], color: "green", place: ["centre of the chest", "පපුවේ මැද"], qs: [["I love and forgive easily", "මම පහසුවෙන් ආදරය කරන අතර සමාව දෙමි"], ["I feel loved and connected to others", "මට ආදරය ලැබෙන බවක් සහ අනුන් සමඟ බැඳීමක් දැනේ"]], mantra: "යං (YAM)", fix: ["daily Metta meditation, forgive one person, spend time in nature", "දිනපතා මෛත්‍රී භාවනාව, එක් පුද්ගලයෙකුට සමාව දෙන්න, සොබාදහම සමඟ කාලය ගත කරන්න"] },
  { id: "throat", name: ["Throat (Vishuddha)", "විශුද්ධ"], color: "blue", place: ["throat", "උගුර"], qs: [["I speak my truth clearly", "මම මගේ සත්‍යය පැහැදිලිව කියමි"], ["People listen to me and understand me", "මිනිසුන් මට සවන් දී මාව තේරුම් ගනී"]], mantra: "හං (HAM)", fix: ["chant pirith aloud, sing, write a journal, speak kindly", "පිරිත් ශබ්ද නඟා සජ්ඣායනා කරන්න, ගී ගයන්න, දිනපොතක් ලියන්න, කාරුණිකව කතා කරන්න"] },
  { id: "third", name: ["Third eye (Ajna)", "ආඥා"], color: "indigo", place: ["between the eyebrows", "ඇහි බැම අතර"], qs: [["I trust my intuition", "මම මගේ අන්තර්ඥානය විශ්වාස කරමි"], ["My mind is clear and focused", "මගේ මනස පැහැදිලි සහ අවධානයෙන් යුක්තයි"]], mantra: "ඕං (OM)", fix: ["candle-gazing meditation (tratak), less screen time at night", "ඉටිපහන් දෙස බලා භාවනාව (ත්‍රාටක), රාත්‍රියේ තිර භාවිතය අඩු කරන්න"] },
  { id: "crown", name: ["Crown (Sahasrara)", "සහස්‍රාර"], color: "violet", place: ["top of the head", "හිස මුදුන"], qs: [["I feel a sense of meaning and peace", "මට අර්ථයක් සහ සාමයක් දැනේ"], ["I feel connected to something greater (Dhamma)", "මට ඉහළ දෙයකට (ධර්මයට) බැඳීමක් දැනේ"]], mantra: "නිහඬ භාවනාව (Silence)", fix: ["silent meditation, Dhamma listening, Bodhi puja", "නිහඬ භාවනාව, ධර්ම ශ්‍රවණය, බෝධි පූජා"] },
];

// 4. Guided practices
export const SEE_STEPS: T2[] = [
  ["Stand 30–50 cm in front of a plain white or light wall, in soft daylight (no strong light behind you).", "සරල සුදු හෝ ලා පැහැති බිත්තියක් ඉදිරියේ සෙ.මී. 30–50 ක් දුරින්, මෘදු දිවා ආලෝකයේ සිටගන්න (පිටුපසින් තද ආලෝකයක් නොතිබිය යුතුයි)."],
  ["Ask a friend to stand there, or hold your own hand up against the wall.", "මිතුරෙකුට එහි සිටීමට කියන්න, නැතහොත් ඔබේම අත බිත්තියට එරෙහිව ඔසවන්න."],
  ["Relax, breathe slowly 10 times. Look at a point just beside the head or fingers — not directly at them.", "ලිහිල් වී, සෙමින් 10 වරක් හුස්ම ගන්න. හිසට හෝ ඇඟිලිවලට යාබද ලක්ෂ්‍යයක් දෙස බලන්න — කෙළින්ම ඒ දෙස නොවේ."],
  ["Soften your eyes (as if looking far away) and keep looking for 30–60 seconds without blinking much.", "ඇස් මෘදු කරන්න (දුර බලන්නාක් මෙන්) සහ තත්පර 30–60 ක් අධිකව ඇසි පිය නොහෙළා බලා සිටින්න."],
  ["A thin pale glow appears first close to the body. With practice, a colour may appear further out — note the first colour you sense.", "මුලින්ම ශරීරයට ළඟින් තුනී සුදුමැලි දීප්තියක් පෙනේ. පුරුද්දෙන්, ඈතින් වර්ණයක් පෙනිය හැක — ඔබට දැනෙන පළමු වර්ණය සටහන් කරන්න."],
  ["Practise 5 minutes a day. Then choose that colour in the 'colour I saw' box below.", "දිනකට විනාඩි 5ක් පුරුදු කරන්න. ඉන්පසු පහත 'මා දුටු වර්ණය' කොටුවෙන් එම වර්ණය තෝරන්න."],
];
export const BYOSEN_STEPS: T2[] = [
  ["Byosen (病腺) is a Japanese Reiki technique from Mikao Usui: the hands feel where energy is low or blocked.", "බියෝසෙන් (病腺) යනු මිකාඕ උසුයිගේ ජපන් රේකි ක්‍රමයකි: ශක්තිය අඩු හෝ අවහිර වූ තැන් අත්වලින් දැනේ."],
  ["Sit quietly, put your palms together at the chest (Gassho) and breathe slowly for 1 minute.", "නිහඬව වාඩි වී, අත්ල දෙක පපුව ඉදිරියේ එකට තබා (ගස්ෂෝ) විනාඩියක් සෙමින් හුස්ම ගන්න."],
  ["Rub your palms together for 10 seconds, then hold them 5–10 cm away from your body.", "තත්පර 10ක් අත්ල එකිනෙක අතුල්ලා, ඉන්පසු ශරීරයෙන් සෙ.මී. 5–10 ක් දුරින් තබා ගන්න."],
  ["Slowly move the hands from the top of the head down to the feet, over each chakra point.", "හිස මුදුනේ සිට පාද දක්වා, එක් එක් චක්‍ර ස්ථානය හරහා අත් සෙමින් ගෙන යන්න."],
  ["Notice any warmth, coolness, tingling, heaviness or pulling at a place — mark that chakra in the check below.", "කිසියම් තැනක උණුසුම, සීතල, කිති කැවීම, බර බව හෝ ඇදීමක් දැනේදැයි බලන්න — පහත පරීක්ෂාවේ එම චක්‍රය සලකුණු කරන්න."],
  ["Finish with Gassho and thank yourself. Do not use this instead of a doctor — it is a relaxation and self-awareness practice.", "ගස්ෂෝ සමඟ අවසන් කර ඔබටම ස්තුති කරන්න. මෙය වෛද්‍යවරයෙකු වෙනුවට භාවිතා නොකරන්න — මෙය ලිහිල් වීමේ සහ ස්වයං අවබෝධයේ පුරුද්දකි."],
];
export const CLEANSE: T2[] = [
  ["Morning sunlight for 10 minutes", "උදෑසන හිරු එළිය විනාඩි 10ක්"],
  ["A salt-water foot soak or bath in the evening", "සවස ලුණු වතුරෙන් පාද පොඟවා ගැනීම හෝ ස්නානය"],
  ["Pirith water — sprinkle at home and drink a little", "පිරිත් පැන් — නිවසේ ඉස එයින් ටිකක් බොන්න"],
  ["10 minutes of Metta meditation", "විනාඩි 10ක මෛත්‍රී භාවනාව"],
  ["Time in nature: under a tree, by the sea", "සොබාදහමේ කාලය: ගසක් යට, මුහුද අසල"],
  ["Keep away from anger, gossip and negative people for a week", "සතියක් කෝපය, ඕපාදූප සහ සෘණාත්මක පුද්ගලයින්ගෙන් ඈත්ව සිටින්න"],
];
