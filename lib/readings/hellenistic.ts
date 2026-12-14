// Written reading for Hellenistic astrology — from sect, dignities, lots, profections and Zodiacal Releasing.
import { DOMICILE, SIGN_NAMES, SIGN_SI, profection, zrAt, type HellenisticChart, type P7 } from "../hellenistic/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const P_SI: Record<P7, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
export const HOUSE_NAME: Bi[] = [
  ["1st, the Helm (Hōroskopos) — life, body, character", "1 වැනි, සුක්කානම — ජීවිතය, ශරීරය, චරිතය"],
  ["2nd, the Gate of Hades — livelihood and possessions", "2 වැනි, හේඩීස්ගේ දොරටුව — ජීවනෝපාය සහ දේපළ"],
  ["3rd, the Goddess — siblings, travel, religion of the Moon", "3 වැනි, දේවිය — සහෝදරයන්, ගමන්, චන්ද්‍ර ආගම"],
  ["4th, the Subterranean — parents, home, land, endings", "4 වැනි, භූගත — දෙමාපියන්, නිවස, ඉඩම්, අවසාන"],
  ["5th, Good Fortune — children, pleasure, gifts", "5 වැනි, යහපත් භාග්‍යය — දරුවන්, සතුට, තෑගි"],
  ["6th, Bad Fortune — illness, servants, hard work", "6 වැනි, නරක භාග්‍යය — රෝග, සේවකයන්, දුෂ්කර වැඩ"],
  ["7th, the Setting — marriage and partners", "7 වැනි, අස්තය — විවාහය සහ සහකරුවන්"],
  ["8th, the Idle place — death, inheritance, fear", "8 වැනි, අලස ස්ථානය — මරණය, උරුමය, බිය"],
  ["9th, the God — travel abroad, religion, wisdom", "9 වැනි, දෙවියා — විදේශ ගමන්, ආගම, ප්‍රඥාව"],
  ["10th, the Midheaven — action, career, reputation", "10 වැනි, මධ්‍ය අහස — ක්‍රියාව, වෘත්තිය, කීර්තිය"],
  ["11th, the Good Spirit — friends, hopes, benefactors", "11 වැනි, යහපත් ආත්මය — මිතුරන්, බලාපොරොත්තු, දායකයන්"],
  ["12th, the Bad Spirit — enemies, loss, confinement", "12 වැනි, නරක ආත්මය — සතුරන්, පාඩු, සිරගතවීම"],
];
const TAG: Record<string, Bi> = { domicile: ["in its own sign", "ස්වක්ෂේත්‍ර"], exaltation: ["exalted", "උච්ච"], triplicity: ["in its triplicity", "ත්‍රිකෝණ අධිපති"], bound: ["in its own bound", "ස්වකීය සීමාවේ"], detriment: ["in detriment", "හානි ස්ථානයේ"], fall: ["in fall", "නීච"] };

export function hellenisticReading(c: HellenisticChart, now: number): SystemReading {
  const P = Object.fromEntries(c.planets.map((p) => [p.id, p])) as Record<P7, HellenisticChart["planets"][number]>;
  const pName = (p: P7): Bi => [p, P_SI[p]];
  const cond = (p: P7): Bi => {
    const x = P[p];
    const tags = x.tags.map((t) => TAG[t]);
    return [
      `${p} in ${SIGN_NAMES[x.sign]} (${HOUSE_NAME[x.house - 1][0].split(" — ")[0]})${tags.length ? `, ${tags.map((t) => t[0]).join(", ")}` : ""}${x.joy ? ", in its joy" : ""}${x.inSect ? "" : ", out of sect"}`,
      `${P_SI[p]} ${SIGN_SI[x.sign]} රාශියේ (${x.house} භාවය)${tags.length ? `, ${tags.map((t) => t[1]).join(", ")}` : ""}${x.joy ? ", සතුටු ස්ථානයේ" : ""}${x.inSect ? "" : ", පක්ෂයෙන් බැහැර"}`,
    ];
  };
  const strength = (p: P7) => P[p].score + (P[p].joy ? 2 : 0) + (P[p].inSect ? 1 : -1) + ([1, 10, 7, 4].includes(P[p].house) ? 2 : [6, 8, 12].includes(P[p].house) ? -2 : 0);
  const inHouse = (h: number) => c.planets.filter((p) => p.house === h).map((p) => p.id);
  const occupantScore = (h: number) => inHouse(h).reduce((s, p) => s + (p === c.sectBenefic ? 2 : p === "Jupiter" || p === "Venus" ? 1 : p === c.contraryMalefic ? -2 : p === c.sectMalefic ? -1 : 0), 0);
  const houseLord = (h: number) => DOMICILE[(c.ascSign + h - 1) % 12];
  const lot = (id: string) => c.lots.find((l) => l.id === id)!;
  const fortune = lot("fortune"), spirit = lot("spirit"), eros = lot("eros");
  const fromFortune = (n: number) => (fortune.sign + n - 1) % 12;
  const plist = (ps: P7[]): Bi => [ps.join(", ") || "none", ps.map((p) => P_SI[p]).join(", ") || "නැත"];

  const area = (a: AreaReading["area"], score: number, text: Bi[], why: Bi[]): AreaReading => ({ area: a, score: scoreOf(score, 2, -2), text, why });
  const ascLord = houseLord(1);
  const areas: AreaReading[] = [
    area("personality", strength(ascLord), [
      bi(`You are born by ${c.day ? "day" : "night"}: the ${c.day ? "Sun" : "Moon"} leads your chart, ${c.sectBenefic} is your most helpful planet and ${c.contraryMalefic} the most difficult.`, `ඔබ ${c.day ? "දහවල" : "රාත්‍රියේ"} උපන් අයෙකි: ${c.day ? "ඉරු" : "සඳු"} ඔබේ කේන්දරය මෙහෙයවයි, ${P_SI[c.sectBenefic]} වඩාත් උපකාරී ග්‍රහයා වන අතර ${P_SI[c.contraryMalefic]} වඩාත් අපහසු ග්‍රහයාය.`),
      bi(`Your rising sign is ${SIGN_NAMES[c.ascSign]}; its lord ${ascLord} — the 'pilot' of your life — is ${cond(ascLord)[0]}. ${strength(ascLord) >= 3 ? "A well-placed pilot: you steer your life with confidence." : strength(ascLord) <= -2 ? "A pilot in difficulty: life asks you to build strength through effort and good counsel." : "A moderate pilot: steady progress."}`, `ඔබේ ලග්නය ${SIGN_SI[c.ascSign]}; එහි අධිපති ${P_SI[ascLord]} — ඔබේ ජීවිතයේ 'නියමුවා' — ${cond(ascLord)[1]}. ${strength(ascLord) >= 3 ? "හොඳින් පිහිටි නියමුවෙක්: ඔබ විශ්වාසයෙන් ජීවිතය මෙහෙයවයි." : strength(ascLord) <= -2 ? "අපහසුතාවේ නියමුවෙක්: උත්සාහය හා හොඳ උපදෙස් හරහා ශක්තිය ගොඩනැගීමට ජීවිතය ඉල්ලයි." : "මධ්‍යස්ථ නියමුවෙක්: ස්ථාවර ප්‍රගතිය."}`),
      bi(`Dorotheus' triplicity lords of the ${c.day ? "Sun" : "Moon"} — ${c.lifeTriplicity.join(", ")} — rule the first, middle and last parts of life in that order: ${c.lifeTriplicity.map((p) => `${p} ${strength(p) >= 2 ? "(good)" : strength(p) <= -2 ? "(hard)" : "(mixed)"}`).join(", ")}.`, `${c.day ? "ඉරුගේ" : "සඳුගේ"} ත්‍රිකෝණ අධිපතීන් — ${plist(c.lifeTriplicity)[1]} — ජීවිතයේ මුල්, මැද සහ අවසාන කොටස් පිළිවෙළින් පාලනය කරයි: ${c.lifeTriplicity.map((p) => `${P_SI[p]} ${strength(p) >= 2 ? "(හොඳ)" : strength(p) <= -2 ? "(අපහසු)" : "(මිශ්‍ර)"}`).join(", ")}.`),
    ], [cond(ascLord)]),
    area("career", strength(spirit.lord) + occupantScore(10) + occupantScore(((fromFortune(10) - c.ascSign + 12) % 12) + 1), [
      bi(`The Lot of Spirit (your mind and chosen work) falls in ${SIGN_NAMES[spirit.sign]}, the ${spirit.house}th place; its lord ${spirit.lord} is ${cond(spirit.lord)[0]}.`, `ආත්ම ලක්ෂ්‍යය (මනස හා තෝරාගත් වැඩ) ${SIGN_SI[spirit.sign]}, ${spirit.house} වැනි ස්ථානයේ; එහි අධිපති ${P_SI[spirit.lord]} ${cond(spirit.lord)[1]}.`),
      bi(`The Midheaven place (${SIGN_NAMES[(c.ascSign + 9) % 12]}) holds ${plist(inHouse(10))[0]}; its lord ${houseLord(10)} shows the kind of work: ${cond(houseLord(10))[0]}.`, `මධ්‍ය අහස් ස්ථානය (${SIGN_SI[(c.ascSign + 9) % 12]}) — ${plist(inHouse(10))[1]}; එහි අධිපති ${P_SI[houseLord(10)]} වැඩ වර්ගය පෙන්වයි: ${cond(houseLord(10))[1]}.`),
      bi(`Valens reads achievements from the 10th sign from Fortune (${SIGN_NAMES[fromFortune(10)]}) — Zodiacal Releasing periods in that sign are your career peaks (shown in the timeline).`, `වැලන්ස් ජයග්‍රහණ කියවන්නේ භාග්‍ය ලක්ෂ්‍යයෙන් 10 වැනි රාශියෙනි (${SIGN_SI[fromFortune(10)]}) — එම රාශියේ රාශි මුදාහැරීම් කාල ඔබේ වෘත්තීය උච්චතම අවස්ථා වේ.`),
    ], [cond(spirit.lord), cond(houseLord(10))]),
    area("money", strength(fortune.lord) + occupantScore(2) + occupantScore(11), [
      bi(`The Lot of Fortune (body, wealth and circumstances) is in ${SIGN_NAMES[fortune.sign]}, the ${fortune.house}th place; its lord ${fortune.lord} is ${cond(fortune.lord)[0]}. ${strength(fortune.lord) >= 3 ? "Circumstances generally support you." : strength(fortune.lord) <= -2 ? "Circumstances fluctuate — build reserves." : "Moderate, effort-based fortune."}`, `භාග්‍ය ලක්ෂ්‍යය (ශරීරය, ධනය හා තත්ත්වයන්) ${SIGN_SI[fortune.sign]}, ${fortune.house} වැනි ස්ථානයේ; අධිපති ${P_SI[fortune.lord]} ${cond(fortune.lord)[1]}. ${strength(fortune.lord) >= 3 ? "තත්ත්වයන් සාමාන්‍යයෙන් ඔබට සහාය දෙයි." : strength(fortune.lord) <= -2 ? "තත්ත්වයන් උච්චාවචනය වේ — සංචිත ගොඩනඟන්න." : "මධ්‍යස්ථ, උත්සාහය මත භාග්‍යය."}`),
      bi(`Livelihood (2nd place) holds ${plist(inHouse(2))[0]}; gains from others (11th, the Good Spirit) hold ${plist(inHouse(11))[0]}. The 11th from Fortune (${SIGN_NAMES[fromFortune(11)]}) is Valens' place of acquisition.`, `ජීවනෝපාය (2 වැනි) — ${plist(inHouse(2))[1]}; අනුන්ගෙන් ලාභ (11 වැනි) — ${plist(inHouse(11))[1]}. භාග්‍යයෙන් 11 වැනි රාශිය (${SIGN_SI[fromFortune(11)]}) වැලන්ස්ගේ ලබාගැනීමේ ස්ථානයයි.`),
    ], [cond(fortune.lord)]),
    area("marriage", strength("Venus") + occupantScore(7) + strength(houseLord(7)) / 2, [
      bi(`The Setting place (7th, ${SIGN_NAMES[(c.ascSign + 6) % 12]}) holds ${plist(inHouse(7))[0]}; its lord ${houseLord(7)} describes the partner: ${cond(houseLord(7))[0]}.`, `අස්ත ස්ථානය (7 වැනි, ${SIGN_SI[(c.ascSign + 6) % 12]}) — ${plist(inHouse(7))[1]}; එහි අධිපති ${P_SI[houseLord(7)]} සහකරු විස්තර කරයි: ${cond(houseLord(7))[1]}.`),
      bi(`Venus, the natural significator of love, is ${cond("Venus")[0]}. The Lot of Eros falls in ${SIGN_NAMES[eros.sign]} (${eros.house}th place) — where your desire is directed.`, `ආදරයේ ස්වාභාවික කාරකය සිකුරු ${cond("Venus")[1]}. ඊරෝස් ලක්ෂ්‍යය ${SIGN_SI[eros.sign]} (${eros.house} වැනි ස්ථානය) — ඔබේ ආශාව යොමු වන තැන.`),
    ], [cond("Venus"), cond(houseLord(7))]),
    area("health", strength(ascLord) + occupantScore(6) + occupantScore(1) - (P[c.contraryMalefic].house === 1 || P[c.contraryMalefic].house === 6 ? 2 : 0), [
      bi(`Health is judged from the Helm, its lord and the 6th place (Bad Fortune). The 6th holds ${plist(inHouse(6))[0]}. ${P[c.contraryMalefic].house === 6 || P[c.contraryMalefic].house === 1 ? `${c.contraryMalefic}, your difficult planet, touches these places — guard your health with routine and moderation.` : `Your difficult planet ${c.contraryMalefic} is away from the health places — a good sign.`}`, `සෞඛ්‍යය විනිශ්චය කරන්නේ ලග්නය, එහි අධිපති සහ 6 වැනි ස්ථානයෙනි. 6 වැනි — ${plist(inHouse(6))[1]}. ${P[c.contraryMalefic].house === 6 || P[c.contraryMalefic].house === 1 ? `ඔබේ අපහසු ග්‍රහයා ${P_SI[c.contraryMalefic]} මෙම ස්ථාන ස්පර්ශ කරයි — දිනචරියාව හා මධ්‍යස්ථභාවයෙන් සෞඛ්‍යය රකින්න.` : `ඔබේ අපහසු ග්‍රහයා ${P_SI[c.contraryMalefic]} සෞඛ්‍ය ස්ථානවලින් ඈතය — හොඳ ලකුණකි.`}`),
    ], [cond(ascLord)]),
    area("family", occupantScore(5) + occupantScore(4) + strength("Jupiter") / 2, [
      bi(`Children: the 5th place (Good Fortune) holds ${plist(inHouse(5))[0]}, ruled by ${houseLord(5)}. Parents and home: the 4th place holds ${plist(inHouse(4))[0]}; the Sun (father) is ${cond("Sun")[0]}, the Moon (mother) is ${cond("Moon")[0]}.`, `දරුවන්: 5 වැනි ස්ථානය — ${plist(inHouse(5))[1]}, අධිපති ${P_SI[houseLord(5)]}. දෙමාපියන් හා නිවස: 4 වැනි — ${plist(inHouse(4))[1]}; ඉරු (පියා) ${cond("Sun")[1]}, සඳු (මව) ${cond("Moon")[1]}.`),
    ], []),
    area("foreign", occupantScore(9) + occupantScore(3), [
      bi(`Travel and religion: the 9th place (the God, ${SIGN_NAMES[(c.ascSign + 8) % 12]}) holds ${plist(inHouse(9))[0]}, and the 3rd (the Goddess) holds ${plist(inHouse(3))[0]}. ${inHouse(9).length || inHouse(3).length ? "These places are active — journeys and spiritual interests are part of your story." : "These places are quiet — travel comes when time-lords activate them."}`, `ගමන් හා ආගම: 9 වැනි ස්ථානය (දෙවියා, ${SIGN_SI[(c.ascSign + 8) % 12]}) — ${plist(inHouse(9))[1]}; 3 වැනි (දේවිය) — ${plist(inHouse(3))[1]}. ${inHouse(9).length || inHouse(3).length ? "මෙම ස්ථාන සක්‍රියයි — ගමන් හා ආධ්‍යාත්මික උනන්දුව ඔබේ කතාවේ කොටසකි." : "මෙම ස්ථාන නිහඬයි — කාල අධිපතීන් සක්‍රිය කළ විට ගමන් එයි."}`),
    ], []),
  ];

  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    const age = y - c.birthYear;
    if (age < 0) continue;
    const pr = profection(c, age);
    const mid = new Date(Date.UTC(y, 6, 1));
    const z = zrAt(c.zrSpirit, mid);
    const lordS = strength(pr.lord);
    let s = (lordS >= 3 ? 1 : lordS <= -2 ? -1 : 0) + (z.l2?.peak ? 1 : 0) + ([6, 8, 12].includes(pr.house) ? -1 : [1, 10, 11, 5].includes(pr.house) ? 1 : 0);
    timing.push({
      when: bi(`${y} · age ${age} · year of the ${pr.house}th place (${SIGN_NAMES[pr.sign]}) · Lord of the Year ${pr.lord}`, `${y} · වයස ${age} · ${pr.house} වැනි ස්ථානයේ වසර (${SIGN_SI[pr.sign]}) · වසරේ අධිපති ${P_SI[pr.lord]}`),
      text: bi(
        `${HOUSE_NAME[pr.house - 1][0]} is the theme. ${pr.lord} as Lord of the Year is ${cond(pr.lord)[0]}.${z.l1 ? ` Releasing from Spirit: ${SIGN_NAMES[z.l1.sign]} / ${z.l2 ? SIGN_NAMES[z.l2.sign] : "—"}${z.l2?.peak === 2 ? " — a major career peak (10th from Fortune)" : z.l2?.peak ? " — an active, angular period" : ""}${z.l2?.lb ? " — loosing of the bond: a turning point" : ""}.` : ""}`,
        `${HOUSE_NAME[pr.house - 1][1]} තේමාවයි. වසරේ අධිපති ${P_SI[pr.lord]} ${cond(pr.lord)[1]}.${z.l1 ? ` ආත්මයෙන් මුදාහැරීම: ${SIGN_SI[z.l1.sign]} / ${z.l2 ? SIGN_SI[z.l2.sign] : "—"}${z.l2?.peak === 2 ? " — ප්‍රධාන වෘත්තීය උච්චතම අවස්ථාව (භාග්‍යයෙන් 10)" : z.l2?.peak ? " — සක්‍රිය, කේන්ද්‍ර කාලයක්" : ""}${z.l2?.lb ? " — බන්ධනය ලිහිල් වීම: හැරවුම් ලක්ෂ්‍යයක්" : ""}.` : ""}`),
      score: scoreOf(s, 1, -1), current: y === now, past: y < now,
    });
  }

  return {
    id: "hellenistic",
    name: bi("Hellenistic astrology", "හෙලනිස්ටික් ජ්‍යොතිෂය"),
    overview: [
      bi(`A ${c.day ? "day" : "night"} chart with ${SIGN_NAMES[c.ascSign]} rising. Hellenistic astrologers first asked which planets are 'of the sect' (on your team) and which are not, then judged each topic from its whole-sign place, its lord and the Lots. Timing comes from annual profections and Zodiacal Releasing.`, `${SIGN_SI[c.ascSign]} ලග්නය සහිත ${c.day ? "දහවල්" : "රාත්‍රී"} කේන්දරයකි. හෙලනිස්ටික් ජ්‍යොතිෂවේදීන් මුලින්ම විමසුවේ කුමන ග්‍රහයින් 'පක්ෂයේ' (ඔබේ කණ්ඩායමේ) දැයි, ඉන්පසු සෑම මාතෘකාවක්ම එහි සම්පූර්ණ රාශි ස්ථානය, අධිපති සහ ලක්ෂ්‍ය වලින් විනිශ්චය කළහ. කාලය වාර්ෂික ප්‍රොෆෙක්ෂන් සහ රාශි මුදාහැරීමෙන්.`),
    ],
    areas,
    timing,
    advice: [
      bi(`Lean on ${c.sectBenefic} — your sect benefic — and the life areas it rules; be patient with the topics of ${c.contraryMalefic}.`, `ඔබේ පක්ෂ ශුභ ග්‍රහයා ${P_SI[c.sectBenefic]} සහ එය පාලනය කරන ජීවිත අංශ මත විශ්වාසය තබන්න; ${P_SI[c.contraryMalefic]} මාතෘකා සමඟ ඉවසිලිවන්ත වන්න.`),
      bi("Plan launches for years whose Lord of the Year is strong and for Zodiacal Releasing peak periods.", "වසරේ අධිපති ශක්තිමත් වසර සහ රාශි මුදාහැරීමේ උච්චතම කාල සඳහා ආරම්භ සැලසුම් කරන්න."),
    ],
    remedies: [
      bi("Hellenistic astrology did not prescribe ritual remedies; its answer was timing (katarchic/electional astrology) and Stoic acceptance of what cannot be changed.", "හෙලනිස්ටික් ජ්‍යොතිෂය චාරිත්‍රමය පිළියම් නියම නොකළේය; එහි පිළිතුර වූයේ කාලය තේරීම (කටාර්කික් ජ්‍යොතිෂය) සහ වෙනස් කළ නොහැකි දේ පිළිගැනීමයි."),
      bi(`Elect important beginnings when the Moon is applying to ${c.sectBenefic} and not to ${c.contraryMalefic} (Dorotheus, Carmen V).`, `චන්ද්‍රයා ${P_SI[c.sectBenefic]} දෙසට ළංවන, ${P_SI[c.contraryMalefic]} දෙසට නොවන අවස්ථාවල වැදගත් ආරම්භ තෝරන්න (ඩොරොතියස්, කාර්මන් V).`),
      bi("In a year ruled by a difficult Lord of the Year, reduce risk in that year's topic and strengthen the matters of your sect benefic.", "අපහසු වසරේ අධිපතියෙකු ඇති වසරක, එම වසරේ මාතෘකාවේ අවදානම අඩු කර, පක්ෂ ශුභ ග්‍රහයාගේ කාරණා ශක්තිමත් කරන්න."),
    ],
    method: bi("Reconstructed historical system (Dorotheus, Valens, Paulus) as taught by modern translators (Schmidt, Brennan): tropical zodiac, whole-sign houses, Egyptian bounds, Dorothean triplicities, seven Hermetic lots, profections and Zodiacal Releasing (360-day years).", "ප්‍රතිනිර්මාණය කළ ඓතිහාසික ක්‍රමයකි (ඩොරොතියස්, වැලන්ස්, පෝලස්) — නූතන පරිවර්තකයන් (ෂ්මිට්, බ්‍රෙනන්) උගන්වන ආකාරයට."),
  };
}
