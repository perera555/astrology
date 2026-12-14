// Written reading for the Persian system — Zoroastrian calendar day, the great conjunction, Nowruz year charts.
import { DOMICILE, SIGN_NAMES, SIGN_SI, type P7 } from "../hellenistic/engine";
import { ELEMENT, JMONTHS, greatConjunctions, nowruzChart, type PersianChart } from "../persian/engine";
import { M_HOUSE } from "./medieval";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const P_SI: Record<P7, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
const ELEMENT_ERA: Bi[] = [
  ["Fire triplicity — an age of kings, religion and bold new orders (Māshā'allāh)", "ගිනි ත්‍රිකෝණය — රජවරුන්, ආගම හා නිර්භීත නව පිළිවෙත්වල යුගයක් (මාෂා අල්ලාහ්)"],
  ["Earth triplicity — an age of land, building, agriculture and material stability", "පෘථිවි ත්‍රිකෝණය — ඉඩම්, ගොඩනැගිලි, කෘෂිකර්මය හා භෞතික ස්ථාවරත්වයේ යුගයක්"],
  ["Air triplicity — an age of ideas, trade, communication and networks", "වායු ත්‍රිකෝණය — අදහස්, වෙළඳාම, සන්නිවේදනය හා ජාලවල යුගයක්"],
  ["Water triplicity — an age of feeling, faith, migration and the sea", "ජල ත්‍රිකෝණය — හැඟීම්, ඇදහිල්ල, සංක්‍රමණය හා මුහුදේ යුගයක්"],
];
const P_ROLE: Record<P7, Bi> = {
  Sun: ["kings, authority and honour", "රජවරුන්, බලය හා ගෞරවය"], Moon: ["the common people, travel and change", "සාමාන්‍ය ජනතාව, ගමන් හා වෙනස"],
  Mercury: ["scribes, trade and learning", "ලේඛකයන්, වෙළඳාම හා ඉගෙනීම"], Venus: ["peace, women, joy and fertility", "සාමය, කාන්තාවන්, සතුට හා සශ්‍රීකත්වය"],
  Mars: ["soldiers, conflict and fire", "සොල්දාදුවන්, ගැටුම් හා ගින්න"], Jupiter: ["judges, religion and prosperity", "විනිසුරුවන්, ආගම හා සමෘද්ධිය"],
  Saturn: ["the old, land, hardship and endurance", "වැඩිහිටියන්, ඉඩම්, දුෂ්කරතා හා ඉවසීම"],
};

export function persianReading(c: PersianChart, now: number): SystemReading {
  const P = Object.fromEntries(c.planets.map((p) => [p.id, p])) as Record<P7, PersianChart["planets"][number]>;
  const lordOf = (h: number) => DOMICILE[(c.ascSign + h - 1) % 12];
  const inH = (h: number) => c.planets.filter((p) => p.house === h).map((p) => p.id);
  const verdict = (p: P7): Bi => P[p].score >= 4 ? ["strong", "ශක්තිමත්"] : P[p].score <= -3 ? ["weak", "දුර්වල"] : ["moderate", "මධ්‍යස්ථ"];
  const judge = (h: number, sig?: P7): Bi[] => {
    const l = lordOf(h);
    const ps = inH(h);
    return [
      bi(`${M_HOUSE[h - 1][0]} (${SIGN_NAMES[(c.ascSign + h - 1) % 12]}): ${ps.length ? `holds ${ps.join(", ")}` : "empty"}; its lord ${l} is ${verdict(l)[0]} in house ${P[l].house}.`, `${M_HOUSE[h - 1][1]} (${SIGN_SI[(c.ascSign + h - 1) % 12]}): ${ps.length ? `${ps.map((p) => P_SI[p]).join(", ")} සිටී` : "හිස්"}; අධිපති ${P_SI[l]} ${P[l].house} භාවයේ ${verdict(l)[1]}.`),
      ...(sig ? [bi(`Its natural significator ${sig} is ${verdict(sig)[0]}.`, `ස්වාභාවික කාරකය ${P_SI[sig]} ${verdict(sig)[1]}.`)] : []),
    ];
  };
  const sc = (h: number, sig?: P7) => P[lordOf(h)].score / 3 + inH(h).reduce((s, p) => s + (p === "Jupiter" || p === "Venus" ? 1 : p === "Mars" || p === "Saturn" ? -1 : 0), 0) + (sig ? P[sig].score / 4 : 0);
  const area = (a: AreaReading["area"], s: number, text: Bi[], why: Bi[] = []): AreaReading => ({ area: a, score: scoreOf(s, 1.5, -1.5), text, why });
  const gc = c.gcBefore;
  const zd = c.zday, zm = c.zmonth;

  const areas: AreaReading[] = [
    area("personality", sc(1), [
      bi(`You were born on ${c.jalali.day} ${JMONTHS[c.jalali.month - 1]} ${c.jalali.year} in the Persian solar calendar. In the Zoroastrian calendar each day is dedicated to a divine being: your day is ${zd[0]} — ${zd[1]}; your month is under ${zm[0]} — ${zm[1]}. Traditionally these are the guardians whose virtues you are encouraged to live by.`, `ඔබ පර්සියානු සූර්ය දින දර්ශනයේ ${c.jalali.year} ${JMONTHS[c.jalali.month - 1]} ${c.jalali.day} උපන්නේය. සොරොස්ට්‍රියානු දින දර්ශනයේ සෑම දිනක්ම දිව්‍යමය සත්ත්වයෙකුට කැප වේ: ඔබේ දිනය ${zd[0]} — ${zd[2]}; ඔබේ මාසය ${zm[0]} — ${zm[2]}. සම්ප්‍රදායිකව මේවා ඔබ අනුගමනය කිරීමට දිරිගන්වන ගුණවල ආරක්ෂකයන්ය.`),
      ...judge(1),
    ]),
    area("career", sc(10, "Sun"), judge(10, "Sun")),
    area("money", sc(2, "Jupiter") + sc(11) / 2, [...judge(2, "Jupiter"), ...judge(11)]),
    area("marriage", sc(7, "Venus"), judge(7, "Venus")),
    area("health", sc(1) / 2 + sc(6), judge(6)),
    area("family", sc(4) + sc(5, "Jupiter") / 2, [...judge(4), ...judge(5, "Jupiter"), bi("The Persian month and day of Farvardin honour the fravashis — the guardian spirits of the ancestors; remembering the family line is part of this tradition.", "පර්සියානු ෆර්වර්දින් මාසය හා දිනය මුතුන්මිත්තන්ගේ ආරක්ෂක ආත්මවලට ගෞරව කරයි; පවුල් පරම්පරාව සිහිපත් කිරීම මෙම සම්ප්‍රදායේ කොටසකි.")]),
    area("spiritual", sc(9), [
      bi(`You were born under the great conjunction of Jupiter and Saturn of ${gc.date.toISOString().slice(0, 10)} in ${SIGN_NAMES[gc.sign]} ${Math.floor(gc.lon % 30)}° — the ${ELEMENT_ERA[gc.element][0]}. Persian astrologers read these 20-year conjunctions as the signature of the era into which a person is born.`, `ඔබ ${gc.date.toISOString().slice(0, 10)} දින ${SIGN_SI[gc.sign]} ${Math.floor(gc.lon % 30)}° හි ගුරු-සෙනසුරු මහා යුතිය යටතේ උපන්නේය — ${ELEMENT_ERA[gc.element][1]}. පර්සියානු ජ්‍යොතිෂවේදීන් මෙම වසර 20 යුති පුද්ගලයෙකු උපදින යුගයේ සලකුණ ලෙස කියවූහ.`),
      ...judge(9),
    ]),
  ];

  const gcs = greatConjunctions(new Date(Date.UTC(now - 11, 0, 1)), new Date(Date.UTC(now + 11, 11, 31)));
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < c.birthYear) continue;
    const n = nowruzChart(c, y);
    const gcY = gcs.find((g) => g.date.getUTCFullYear() === y);
    const s = (n.lordNatal.score >= 4 ? 1 : n.lordNatal.score <= -3 ? -1 : 0) + ([1, 10, 11, 5, 9, 2].includes(n.natalHouse) ? 1 : [6, 8, 12].includes(n.natalHouse) ? -1 : 0);
    const jy = y - 621;
    timing.push({
      when: bi(`${y} · Nowruz ${jy} (${n.equinox.toISOString().slice(0, 16).replace("T", " ")} UT) · Asc ${SIGN_NAMES[n.sign]} · Lord of the Year ${n.lord}${gcY ? " · GREAT CONJUNCTION" : ""}`, `${y} · නව්රූස් ${jy} · ලග්නය ${SIGN_SI[n.sign]} · වසරේ අධිපති ${P_SI[n.lord]}${gcY ? " · මහා යුතිය" : ""}`),
      text: bi(
        `The year's Nowruz chart rises in ${SIGN_NAMES[n.sign]}, which is your natal ${n.natalHouse}th house (${M_HOUSE[n.natalHouse - 1][0].split(" — ")[1]}) — the world's year touches that part of your life. Its lord ${n.lord} (${P_ROLE[n.lord][0]}) is ${verdict(n.lord)[0]} in your nativity.${gcY ? ` A great conjunction of Jupiter and Saturn falls in ${SIGN_NAMES[Math.floor(gcY.lon / 30)]} (your ${((Math.floor(gcY.lon / 30) - c.ascSign + 12) % 12) + 1}th house) — a 20-year chapter begins.` : ""}`,
        `වසරේ නව්රූස් කේන්දරය ${SIGN_SI[n.sign]} ලග්නයෙන් නැගේ — එය ඔබේ මුල් ${n.natalHouse} භාවයයි (${M_HOUSE[n.natalHouse - 1][1].split(" — ")[1]}) — ලෝකයේ වසර ඔබේ ජීවිතයේ එම අංශය ස්පර්ශ කරයි. එහි අධිපති ${P_SI[n.lord]} (${P_ROLE[n.lord][1]}) ඔබේ කේන්දරයේ ${verdict(n.lord)[1]}.${gcY ? ` ගුරු-සෙනසුරු මහා යුතියක් ${SIGN_SI[Math.floor(gcY.lon / 30)]} රාශියේ (ඔබේ ${((Math.floor(gcY.lon / 30) - c.ascSign + 12) % 12) + 1} භාවය) — වසර 20ක නව පරිච්ඡේදයක් ආරම්භ වේ.` : ""}`),
      score: scoreOf(s, 1, -1), current: y === now, past: y < now,
    });
  }

  return {
    id: "persian",
    name: bi("Persian astrology", "පර්සියානු ජ්‍යොතිෂය"),
    overview: [
      bi(`Persian astrology joined the Sasanian court tradition with Greek and Indian learning; after the Arab conquest, Persian scholars such as Māshā'allāh and Abū Ma'shar shaped all later Islamic and European astrology. This page reads your Zoroastrian calendar day (${zd[0]}), the great conjunction of your birth era (${ELEMENT[gc.element][0]}), and the yearly Nowruz chart.`, `පර්සියානු ජ්‍යොතිෂය සසානියානු රාජ සභා සම්ප්‍රදාය ග්‍රීක හා ඉන්දියානු දැනුම සමඟ එක් කළේය; මාෂා අල්ලාහ් හා අබූ මාෂාර් වැනි පර්සියානු විද්වතුන් පසුකාලීන ඉස්ලාමීය හා යුරෝපීය ජ්‍යොතිෂය හැඩගැස්වූහ. මෙම පිටුව ඔබේ සොරොස්ට්‍රියානු දිනය (${zd[0]}), ඔබේ උපත් යුගයේ මහා යුතිය (${ELEMENT[gc.element][1]}) සහ වාර්ෂික නව්රූස් කේන්දරය කියවයි.`),
    ],
    areas,
    timing,
    advice: [
      bi(`Live the virtue of your birth-day guardian, ${zd[0]} (${zd[1]}).`, `ඔබේ උපන් දිනයේ ආරක්ෂකයා වන ${zd[0]} (${zd[2]}) ගුණය අනුව ජීවත් වන්න.`),
      bi("Years whose Nowruz Ascendant falls in your 1st, 10th or 11th house are good for new initiatives; when it falls in your 6th, 8th or 12th, consolidate.", "නව්රූස් ලග්නය ඔබේ 1, 10 හෝ 11 භාවයේ වැටෙන වසර නව උත්සාහයන්ට හොඳය; 6, 8 හෝ 12 භාවයේ වැටෙන විට ස්ථාවර කරන්න."),
    ],
    remedies: [
      bi("The Zoroastrian ethic of 'good thoughts, good words, good deeds' (humata, hukhta, hvarshta) is the classical Persian remedy.", "'යහපත් සිතුවිලි, යහපත් වචන, යහපත් ක්‍රියා' (හුමත, හුඛ්ත, හ්වර්ෂ්ත) යන සොරොස්ට්‍රියානු ආචාර ධර්මය සම්භාව්‍ය පර්සියානු පිළියමයි."),
      bi("At Nowruz, renew the home: clean the house, set a table of seven good things (haft-sin), visit elders and give gifts — symbolic, harmless ways of beginning the year well.", "නව්රූස් සමයේ නිවස අලුත් කරන්න: නිවස පිරිසිදු කර, යහපත් දේවල් හතක මේසයක් (හෆ්ත්-සින්) සකසා, වැඩිහිටියන් බැහැදැක තෑගි දෙන්න — වසර හොඳින් ආරම්භ කිරීමේ සංකේතාත්මක, හානිකර නොවන ක්‍රම."),
      bi(`In years ruled by a weak Lord of the Year, give charity and avoid rash ventures in the matters of ${P_ROLE[DOMICILE[c.ascSign]][0]}.`, `දුර්වල වසරේ අධිපතියෙකු ඇති වසරවල දානය දී, ${P_ROLE[DOMICILE[c.ascSign]][1]} සම්බන්ධ කාරණාවල ඉක්මන් තීරණ වළක්වන්න.`),
    ],
    method: bi("Solar Hijri calendar computed from the true vernal equinox (Iran time, noon rule; agrees with ICU ≥99.5%), Zoroastrian day/month names, Jupiter–Saturn conjunctions found from astronomy-engine positions, Nowruz (Aries-ingress) chart at the birthplace read against the whole-sign nativity. Interpretations follow Māshā'allāh and Abū Ma'shar's principles in simplified modern form.", "සත්‍ය වසන්ත විෂුවයෙන් ගණනය කළ පර්සියානු සූර්ය දින දර්ශනය, සොරොස්ට්‍රියානු නම්, ගුරු-සෙනසුරු මහා යුති, උපන් ස්ථානයේ නව්රූස් කේන්දරය."),
  };
}
