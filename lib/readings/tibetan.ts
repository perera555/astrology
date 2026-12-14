// Written reading for Tibetan elemental astrology — from the calculated elements, mewa and year relations.
import { MEWA, REL_TEXT, T_ANIMALS, T_ELEMENTS, relation, yearReading, type TibetanChart } from "../tibetan/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const ANIMAL_TEXT: Bi[] = [
  ["Mouse: clever, thrifty and sociable; quick to see an opportunity.", "මීයා: දක්ෂ, අරපිරිමැස්මෙන් යුත් හා සමාජශීලී; අවස්ථා ඉක්මනින් දකියි."],
  ["Ox: patient, strong and dependable; succeeds by steady work.", "ගවයා: ඉවසිලිවන්ත, ශක්තිමත් හා විශ්වාසවන්ත; ස්ථාවර වැඩෙන් සාර්ථකයි."],
  ["Tiger: brave, proud and generous; a born protector.", "කොටියා: නිර්භීත, ආඩම්බර හා ත්‍යාගශීලී; උපතින්ම ආරක්ෂකයෙක්."],
  ["Hare: gentle, artistic and careful; loves peace and comfort.", "හාවා: මෘදු, කලාත්මක හා පරිස්සම්; සාමයට හා සුවයට ප්‍රිය කරයි."],
  ["Dragon: powerful, ambitious and lucky; aims high.", "මකරා: බලවත්, අභිලාෂී හා වාසනාවන්ත; ඉහළ ඉලක්ක."],
  ["Snake: wise, deep and determined; keeps secrets well.", "සර්පයා: ප්‍රඥාවන්ත, ගැඹුරු හා අධිෂ්ඨානශීලී; රහස් හොඳින් රකියි."],
  ["Horse: energetic, free and warm; loves travel and change.", "අශ්වයා: ශක්තිමත්, නිදහස් හා උණුසුම්; ගමනට හා වෙනසට ප්‍රිය කරයි."],
  ["Sheep: kind, creative and calm; happy in a harmonious home.", "බැටළුවා: කරුණාවන්ත, නිර්මාණශීලී හා සන්සුන්; සමගි නිවසක සතුටුයි."],
  ["Monkey: inventive, playful and clever; solves problems fast.", "වඳුරා: නව නිපැයුම්, සෙල්ලක්කාර හා දක්ෂ; ගැටලු ඉක්මනින් විසඳයි."],
  ["Bird: precise, hard-working and honest; takes pride in work.", "කුරුල්ලා: නිවැරදි, වෙහෙස මහන්සි වන හා අවංක; වැඩ ගැන ආඩම්බරයි."],
  ["Dog: loyal, honest and protective; stands for justice.", "බල්ලා: පක්ෂපාතී, අවංක හා ආරක්ෂක; යුක්තිය වෙනුවෙන් පෙනී සිටී."],
  ["Pig: generous, sincere and easy-going; attracts friends and plenty.", "ඌරා: ත්‍යාගශීලී, අවංක හා සැහැල්ලු; මිතුරන් හා බහුලත්වය ආකර්ෂණය කරයි."],
];
const MEWA_TEXT: Bi[] = [
  ["1 White (water): pure-hearted, gentle and wise; a peaceful life.", "1 සුදු (ජලය): පිරිසිදු හදවතක්, මෘදු හා ප්‍රඥාවන්ත; සාමකාමී ජීවිතයක්."],
  ["2 Black (water): strong will and hidden strength; must avoid negative company.", "2 කළු (ජලය): දැඩි කැමැත්ත හා සැඟවුණු ශක්තිය; නරක ඇසුර වළකින්න."],
  ["3 Blue (wood): quick-tempered but brave; active and outspoken.", "3 නිල් (දැව): කෝපය ඉක්මන් නමුත් නිර්භීත; ක්‍රියාශීලී හා සෘජු."],
  ["4 Green (wood): kind, flexible and sociable; good with people.", "4 කොළ (දැව): කරුණාවන්ත, නම්‍යශීලී හා සමාජශීලී; මිනිසුන් සමඟ දක්ෂයි."],
  ["5 Yellow (earth): stable and strong; a centre for family and friends.", "5 කහ (පස): ස්ථාවර හා ශක්තිමත්; පවුලට හා මිතුරන්ට කේන්ද්‍රයක්."],
  ["6 White (iron): honest and noble-minded; respected.", "6 සුදු (යකඩ): අවංක හා උතුම් මනසක්; ගෞරවනීයයි."],
  ["7 Red (fire): passionate and energetic; must control anger.", "7 රතු (ගින්න): ආශාවෙන් පිරි හා ශක්තිමත්; කෝපය පාලනය කළ යුතුයි."],
  ["8 White (iron): pure and spiritual; good fortune through virtue.", "8 සුදු (යකඩ): පිරිසිදු හා ආධ්‍යාත්මික; ගුණයෙන් වාසනාව."],
  ["9 Maroon (fire): intense and determined; strong spiritual potential.", "9 තද රතු (ගින්න): තීව්‍ර හා අධිෂ්ඨානශීලී; ප්‍රබල ආධ්‍යාත්මික හැකියාව."],
];
const TRIADS = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]];
const KEY_NAME: Record<string, Bi> = { la: ["La (soul)", "ලා (ආත්මය)"], lu: ["Lu (body)", "ලූ (ශරීරය)"], wangthang: ["Wangthang (power)", "වංතං (බලය)"] };

export function tibetanReading(c: TibetanChart, now: number): SystemReading {
  const laSog = relation(c.la, c.sog), luSog = relation(c.lu, c.sog), wSog = relation(c.wangthang, c.sog);
  const friends = TRIADS.find((t) => t.includes(c.branch))!.filter((b) => b !== c.branch);
  const opp = (c.branch + 6) % 12;
  const good = (r: string) => (r === "mother" || r === "same" ? 1 : r === "enemy" ? -1 : 0);
  const areas: AreaReading[] = [
    { area: "personality", score: 0, text: [ANIMAL_TEXT[c.branch], bi(`Born in a ${c.male ? "male" : "female"} ${T_ELEMENTS[c.wangthang].en} year, with Mewa ${MEWA_TEXT[c.mewa - 1][0]}`, `${c.male ? "පුරුෂ" : "ස්ත්‍රී"} ${T_ELEMENTS[c.wangthang].si} වසරක උපත, මේවා ${MEWA_TEXT[c.mewa - 1][1]}`)], why: [bi(`${T_ELEMENTS[c.wangthang].en} ${T_ANIMALS[c.branch].en}, Mewa ${c.mewa} ${MEWA[c.mewa - 1].en}.`, `${T_ELEMENTS[c.wangthang].si} ${T_ANIMALS[c.branch].si}, මේවා ${c.mewa}.`)] },
    { area: "career", score: good(wSog) as -1 | 0 | 1, text: [bi(`Wangthang (power, success) is ${T_ELEMENTS[c.wangthang].en}. Its relation to your life force is "${REL_TEXT[wSog][0]}" — ${wSog === "mother" || wSog === "same" ? "your efforts and influence support your life; success comes naturally with work." : wSog === "enemy" ? "ambition can strain you; pace yourself and build merit before big ventures." : "you gain power through effort and discipline."}`, `වංතං (බලය, සාර්ථකත්වය) ${T_ELEMENTS[c.wangthang].si}. ඔබේ ජීවන බලයට එහි සම්බන්ධය "${REL_TEXT[wSog][1]}" — ${wSog === "mother" || wSog === "same" ? "ඔබේ උත්සාහය හා බලපෑම ජීවිතයට සහාය දෙයි; වැඩෙන් සාර්ථකත්වය ස්වාභාවිකව ලැබේ." : wSog === "enemy" ? "අභිලාෂය ඔබව වෙහෙසිය හැක; විශාල ව්‍යාපාරවලට පෙර පින් රැස් කරන්න." : "උත්සාහය හා විනය හරහා බලය ලබයි."}`)], why: [bi(`Wangthang ${T_ELEMENTS[c.wangthang].en} → Sog ${T_ELEMENTS[c.sog].en}: ${wSog}.`, `වංතං ${T_ELEMENTS[c.wangthang].si} → සොග් ${T_ELEMENTS[c.sog].si}: ${REL_TEXT[wSog][1]}.`)] },
    { area: "money", score: good(wSog) as -1 | 0 | 1, text: [bi("In Tibetan astrology wealth follows Wangthang (personal power) and merit. Generosity and keeping vows increase it; arrogance and broken promises reduce it.", "ටිබෙට් ජ්‍යොතිෂයේ ධනය වංතං (පුද්ගලික බලය) සහ පින අනුගමනය කරයි. ත්‍යාගශීලී බව සහ පොරොන්දු රැකීම එය වැඩි කරයි; උඩඟුකම හා කඩකළ පොරොන්දු එය අඩු කරයි.")], why: [bi(`Wangthang ${T_ELEMENTS[c.wangthang].en}.`, `වංතං ${T_ELEMENTS[c.wangthang].si}.`)] },
    { area: "marriage", score: 0, text: [bi(`Your natural friends are the ${friends.map((b) => T_ANIMALS[b].en).join(" and ")} (same group of three) — easy partnerships. The ${T_ANIMALS[opp].en} is your opposite sign (dün-zur): attraction, but more friction.`, `ඔබේ ස්වාභාවික මිතුරන් ${friends.map((b) => T_ANIMALS[b].si).join(" සහ ")} (එකම තිදෙනාගේ කණ්ඩායම) — පහසු සබඳතා. ${T_ANIMALS[opp].si} ඔබේ ප්‍රතිවිරුද්ධ ලකුණයි (දුන්-සුර්): ආකර්ෂණය ඇත, නමුත් ගැටුම් වැඩියි.`), bi(`A partner whose life-force element is the "mother" of your ${T_ELEMENTS[c.sog].en} (that is ${T_ELEMENTS[c.la].en}) supports you best.`, `ඔබේ ${T_ELEMENTS[c.sog].si} හි "මව" වන ජීවන බල මූලද්‍රව්‍යය (එනම් ${T_ELEMENTS[c.la].si}) ඇති සහකරුවෙක් ඔබට වඩාත් සහාය දෙයි.`)], why: [bi("Animal triads and the mother–son element relation.", "සත්ව තිදෙනා කණ්ඩායම් සහ මව-පුත් මූලද්‍රව්‍ය සම්බන්ධය.")] },
    { area: "health", score: good(luSog) as -1 | 0 | 1, text: [bi(`Lu (body) is ${T_ELEMENTS[c.lu].en}; Sog (life force) is ${T_ELEMENTS[c.sog].en}. Body to life force: "${REL_TEXT[luSog][0]}". ${luSog === "enemy" ? "Your body can strain your vitality — rest, warm food and moderation are important." : luSog === "mother" || luSog === "same" ? "Your body supports your vitality — a good constitution." : "Keep balance between activity and rest."}`, `ලූ (ශරීරය) ${T_ELEMENTS[c.lu].si}; සොග් (ජීවන බලය) ${T_ELEMENTS[c.sog].si}. ශරීරය සිට ජීවන බලයට: "${REL_TEXT[luSog][1]}". ${luSog === "enemy" ? "ශරීරය ඔබේ ජීව ශක්තිය වෙහෙසිය හැක — විවේකය, උණු ආහාර සහ මධ්‍යස්ථභාවය වැදගත්." : luSog === "mother" || luSog === "same" ? "ශරීරය ඔබේ ජීව ශක්තියට සහාය දෙයි — හොඳ ශරීර ස්වභාවයක්." : "ක්‍රියාකාරීත්වය හා විවේකය අතර සමබරතාව රකින්න."}`)], why: [bi(`Lu ${T_ELEMENTS[c.lu].en} (${c.nayin}) → Sog ${T_ELEMENTS[c.sog].en}: ${luSog}.`, `ලූ ${T_ELEMENTS[c.lu].si} (${c.nayin}) → සොග් ${T_ELEMENTS[c.sog].si}.`)] },
    { area: "spiritual", score: good(laSog) as -1 | 0 | 1, text: [bi(`La (soul) is ${T_ELEMENTS[c.la].en}, the mother of your life force — when La is strong you feel confident and protected. Meditation, pilgrimage and kind actions keep La strong.`, `ලා (ආත්මය) ${T_ELEMENTS[c.la].si}, ඔබේ ජීවන බලයේ මව — ලා ශක්තිමත් විට ඔබට විශ්වාසය හා ආරක්ෂාව දැනේ. භාවනාව, වන්දනාව සහ කරුණාවන්ත ක්‍රියා ලා ශක්තිමත්ව තබයි.`)], why: [bi(`La ${T_ELEMENTS[c.la].en} → Sog: ${laSog}.`, `ලා ${T_ELEMENTS[c.la].si} → සොග්: ${REL_TEXT[laSog][1]}.`)] },
  ];

  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    const r = yearReading(c, y);
    const keys = ["la", "sog", "lu", "wangthang"] as const;
    const best = keys.filter((k) => r.rel[k] === "mother"), worst = keys.filter((k) => r.rel[k] === "enemy");
    const nm: Record<string, Bi> = { la: ["soul", "ආත්මය"], sog: ["life force", "ජීවන බලය"], lu: ["body", "ශරීරය"], wangthang: ["power", "බලය"] };
    timing.push({
      when: bi(`${y} · ${T_ELEMENTS[r.wangthang].en} ${T_ANIMALS[r.branch].en} · Tibetan age ${r.age}`, `${y} · ${T_ELEMENTS[r.wangthang].si} ${T_ANIMALS[r.branch].si} · ටිබෙට් වයස ${r.age}`),
      text: bi(
        `${best.length ? `The year supports your ${best.map((k) => nm[k][0]).join(", ")}. ` : ""}${worst.length ? `The year presses on your ${worst.map((k) => nm[k][0]).join(", ")}. ` : ""}${!best.length && !worst.length ? "A neutral year for your elements. " : ""}${r.lokhag ? "Lo-kag: your own-animal obstacle year — do protective practices. " : ""}${r.dunzur ? "Dün-zur: opposite-sign year — avoid conflicts. " : ""}`,
        `${best.length ? `වසර ඔබේ ${best.map((k) => nm[k][1]).join(", ")} ට සහාය දෙයි. ` : ""}${worst.length ? `වසර ඔබේ ${worst.map((k) => nm[k][1]).join(", ")} මත පීඩනය කරයි. ` : ""}${!best.length && !worst.length ? "ඔබේ මූලද්‍රව්‍යවලට මධ්‍යස්ථ වසරකි. " : ""}${r.lokhag ? "ලො-කග්: තමාගේම සත්ව බාධක වසර — ආරක්ෂක පිළිවෙත් කරන්න. " : ""}${r.dunzur ? "දුන්-සුර්: ප්‍රතිවිරුද්ධ ලකුණේ වසර — ගැටුම් වළකින්න. " : ""}`),
      score: scoreOf(r.score - (r.lokhag || r.dunzur ? 2 : 0), 2, -1), current: y === now, past: y < now,
    });
  }

  const weakest = ([["la", c.la], ["lu", c.lu], ["wangthang", c.wangthang]] as const).find(([, e]) => relation(e, c.sog) === "enemy");
  return {
    id: "tibetan",
    name: bi("Tibetan astrology", "ටිබෙට් ජ්‍යොතිෂය"),
    overview: [
      bi(`You are a ${c.male ? "male" : "female"} ${T_ELEMENTS[c.wangthang].en} ${T_ANIMALS[c.branch].en}. Your four personal elements are La ${T_ELEMENTS[c.la].en}, Sog ${T_ELEMENTS[c.sog].en}, Lu ${T_ELEMENTS[c.lu].en} and Wangthang ${T_ELEMENTS[c.wangthang].en}; each year's elements either feed or press on them, which is how Tibetan astrologers judge good and difficult years.`, `ඔබ ${c.male ? "පුරුෂ" : "ස්ත්‍රී"} ${T_ELEMENTS[c.wangthang].si} ${T_ANIMALS[c.branch].si}. ඔබේ පුද්ගලික මූලද්‍රව්‍ය හතර ලා ${T_ELEMENTS[c.la].si}, සොග් ${T_ELEMENTS[c.sog].si}, ලූ ${T_ELEMENTS[c.lu].si} සහ වංතං ${T_ELEMENTS[c.wangthang].si}; සෑම වසරකම මූලද්‍රව්‍ය ඒවා පෝෂණය කරයි හෝ පීඩනය කරයි — ටිබෙට් ජ්‍යොතිෂවේදීන් හොඳ හා අපහසු වසර විනිශ්චය කරන්නේ මෙලෙසය.`),
    ],
    areas,
    timing,
    advice: [
      bi("In years marked ⚠️ (especially lo-kag), avoid starting big ventures, long dangerous journeys and quarrels.", "⚠️ සලකුණු වසරවල (විශේෂයෙන් ලො-කග්) විශාල ව්‍යාපාර ආරම්භ, දිගු අනතුරුදායක ගමන් සහ ආරවුල් වළකින්න."),
      bi(`Friends and partners born in the ${friends.map((b) => T_ANIMALS[b].en).join(" or ")} years are natural allies.`, `${friends.map((b) => T_ANIMALS[b].si).join(" හෝ ")} වසරවල උපන් මිතුරන් හා සහකරුවන් ස්වාභාවික සගයන් වේ.`),
    ],
    remedies: [
      bi("Lungta (wind-horse) prayer flags: hang them at Losar or on an auspicious day to raise your fortune; in an obstacle year this is especially recommended.", "ලුංග්ටා (සුළං අශ්ව) යාච්ඤා කොඩි: ලොසාර් දිනයේ හෝ සුබ දිනයක එල්ලීමෙන් වාසනාව නංවයි; බාධක වසරක විශේෂයෙන් නිර්දේශිතයි."),
      bi("Tsethar (life release): saving animals' lives is the classic remedy for obstacles to life force.", "ට්සෙතර් (ජීවිත නිදහස් කිරීම): සතුන්ගේ ජීවිත බේරීම ජීවන බලයට බාධා සඳහා සම්භාව්‍ය පිළියමයි."),
      bi("Recite mantras such as Om Mani Padme Hum, make offerings of butter lamps, and sponsor prayers at a monastery in difficult years.", "ඕම් මනි පද්මේ හුම් වැනි මන්ත්‍ර ජප කරන්න, බටර් පහන් පූජා කරන්න, අපහසු වසරවල ආරාමයක යාච්ඤා අනුග්‍රහය දෙන්න."),
      weakest ? bi(`Your ${KEY_NAME[weakest[0]][0]} element (${T_ELEMENTS[weakest[1]].en}) presses on your life force — use the colour of its mother element (${T_ELEMENTS[(weakest[1] + 4) % 5].en}) in clothes and flags to balance it.`, `ඔබේ ${KEY_NAME[weakest[0]][1]} මූලද්‍රව්‍යය (${T_ELEMENTS[weakest[1]].si}) ජීවන බලය මත පීඩනය කරයි — සමබර කිරීමට එහි මව මූලද්‍රව්‍යයේ (${T_ELEMENTS[(weakest[1] + 4) % 5].si}) වර්ණය ඇඳුම්/කොඩිවල භාවිතා කරන්න.`) : bi("Your elements do not attack your life force — keep them strong with regular practice.", "ඔබේ මූලද්‍රව්‍ය ජීවන බලයට පහර නොදේ — නිතිපතා පිළිවෙත් සමඟ ශක්තිමත්ව තබන්න."),
    ],
    method: bi("Reading generated from your year animal and element, the four personal elements (la, sog, lu, wangthang) and their mother/son/friend/enemy relations with each year, Mewa, and lo-kag/dün-zur obstacle years. For rituals, consult a Tibetan astrologer (tsi-pa).", "ඔබේ උපන් වසරේ සත්වයා හා මූලද්‍රව්‍යය, පුද්ගලික මූලද්‍රව්‍ය හතර සහ සෑම වසරක් සමඟම ඒවායේ සම්බන්ධතා, මේවා සහ බාධක වසර වලින් සාදන ලද කියවීමකි."),
  };
}

