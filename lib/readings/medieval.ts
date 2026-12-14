// Written reading for Medieval astrology — from essential + accidental dignity, Alcabitius house lords,
// the Almuten Figuris and the Firdaria.
import { DOMICILE, SIGN_NAMES, SIGN_SI, type P7 } from "../hellenistic/engine";
import { firdarAt, houseOf, type MedievalChart } from "../medieval/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const P_SI: Record<string, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු", "North Node": "රාහු (උතුරු පාතය)", "South Node": "කේතු (දකුණු පාතය)" };
export const M_HOUSE: Bi[] = [
  ["1st — life, body, temperament", "1 — ජීවිතය, ශරීරය, ස්වභාවය"],
  ["2nd — substance and wealth", "2 — ධනය සහ දේපළ"],
  ["3rd — brothers, short journeys, faith", "3 — සහෝදරයන්, කෙටි ගමන්, ඇදහිල්ල"],
  ["4th — father, lands, the end of matters", "4 — පියා, ඉඩම්, කාරණාවල අවසානය"],
  ["5th — children, gifts, delight", "5 — දරුවන්, තෑගි, සතුට"],
  ["6th — illness, servants, small animals", "6 — රෝග, සේවකයන්"],
  ["7th — marriage, partners, open enemies", "7 — විවාහය, හවුල්කරුවන්, විවෘත සතුරන්"],
  ["8th — death, inheritance, fear", "8 — මරණය, උරුමය, බිය"],
  ["9th — long journeys, religion, learning", "9 — දිගු ගමන්, ආගම, ඉගෙනීම"],
  ["10th — kingdom, honour, profession, mother", "10 — බලය, ගෞරවය, වෘත්තිය, මව"],
  ["11th — friends, hope, the king's treasury", "11 — මිතුරන්, බලාපොරොත්තු, ලාභ"],
  ["12th — secret enemies, prison, sorrow", "12 — සැඟවුණු සතුරන්, සිරගත වීම, ශෝකය"],
];
const NATURE: Record<string, Bi> = {
  Sun: ["authority, honour, the father, visibility", "බලය, ගෞරවය, පියා, ප්‍රසිද්ධිය"],
  Moon: ["the body, the mother, change, the common people", "ශරීරය, මව, වෙනස්වීම, සාමාන්‍ය ජනතාව"],
  Mercury: ["learning, writing, trade, cleverness", "ඉගෙනීම, ලිවීම, වෙළඳාම, බුද්ධිය"],
  Venus: ["love, pleasure, beauty, women and marriage", "ආදරය, සතුට, අලංකාරය, විවාහය"],
  Mars: ["courage, conflict, fevers, soldiers and fire", "ධෛර්යය, ගැටුම්, උණ, සොල්දාදුවන් හා ගින්න"],
  Jupiter: ["justice, religion, riches, good fortune", "යුක්තිය, ආගම, ධනය, වාසනාව"],
  Saturn: ["age, land, patience, delays and sorrow", "වයස, ඉඩම්, ඉවසීම, ප්‍රමාද හා ශෝකය"],
  "North Node": ["increase and growth of matters", "කාරණා වර්ධනය හා වැඩිවීම"],
  "South Node": ["decrease, loss and release", "අඩුවීම, පාඩු හා අත්හැරීම"],
};
const DAY_OF: Record<P7, Bi> = { Sun: ["Sunday", "ඉරිදා"], Moon: ["Monday", "සඳුදා"], Mars: ["Tuesday", "අඟහරුවාදා"], Mercury: ["Wednesday", "බදාදා"], Jupiter: ["Thursday", "බ්‍රහස්පතින්දා"], Venus: ["Friday", "සිකුරාදා"], Saturn: ["Saturday", "සෙනසුරාදා"] };
const TAG: Record<string, Bi> = { domicile: ["domicile", "ස්වක්ෂේත්‍ර"], exaltation: ["exaltation", "උච්ච"], triplicity: ["triplicity", "ත්‍රිකෝණ"], term: ["own term", "ස්වකීය සීමාව"], face: ["own face", "ස්වකීය මුහුණ"], detriment: ["detriment", "හානිය"], fall: ["fall", "නීච"], peregrine: ["peregrine (no dignity)", "ගෞරවයක් නැති (පෙරග්‍රින්)"] };

export function medievalReading(c: MedievalChart, now: number): SystemReading {
  const P = Object.fromEntries(c.planets.map((p) => [p.id, p])) as Record<P7, MedievalChart["planets"][number]>;
  const S = (p: P7) => P[p].total;
  const verdict = (p: P7): Bi => S(p) >= 8 ? ["strong and well-dignified", "ශක්තිමත් හා ගෞරවනීය"] : S(p) >= 0 ? ["of moderate strength", "මධ්‍යස්ථ ශක්තියෙන්"] : S(p) >= -8 ? ["weak", "දුර්වල"] : ["very afflicted", "බොහෝ පීඩිත"];
  const cond = (p: P7): Bi => {
    const x = P[p];
    return [
      `${p} in ${SIGN_NAMES[x.sign]} ${Math.floor(x.deg)}°, house ${x.house} (${x.tags.map((t) => TAG[t][0]).join(", ")}; ${x.acc.map((a) => a[0]).join(", ")}) — score ${x.total}, ${verdict(p)[0]}`,
      `${P_SI[p]} ${SIGN_SI[x.sign]} ${Math.floor(x.deg)}°, ${x.house} භාවය (${x.tags.map((t) => TAG[t][1]).join(", ")}; ${x.acc.map((a) => a[1]).join(", ")}) — ලකුණු ${x.total}, ${verdict(p)[1]}`,
    ];
  };
  const lordOf = (h: number) => DOMICILE[Math.floor(c.cusps[h - 1] / 30)];
  const inHouse = (h: number) => c.planets.filter((p) => p.house === h).map((p) => p.id);
  const occ = (h: number) => inHouse(h).reduce((s, p) => s + (p === "Jupiter" || p === "Venus" ? 2 : p === "Mars" || p === "Saturn" ? -2 : 0) + Math.sign(S(p)), 0);
  const plist = (ps: P7[]): Bi => [ps.join(", ") || "no planets", ps.map((p) => P_SI[p]).join(", ") || "ග්‍රහයින් නැත"];
  const area = (a: AreaReading["area"], score: number, text: Bi[], why: Bi[]): AreaReading => ({ area: a, score: scoreOf(score, 4, -4), text, why });
  const fortH = houseOf(c.fortune, c.cusps);
  const fortLord = DOMICILE[Math.floor(c.fortune / 30)];
  const al = c.almuten;
  const asc = lordOf(1);
  const byStrength = [...c.planets].sort((a, b) => b.total - a.total);
  const strong = byStrength[0].id, weak = byStrength[byStrength.length - 1].id;
  const house = (h: number, extra: P7 | null): Bi[] => {
    const l = lordOf(h);
    return [
      bi(`The ${M_HOUSE[h - 1][0]} begins in ${SIGN_NAMES[Math.floor(c.cusps[h - 1] / 30)]}; it holds ${plist(inHouse(h))[0]}. Its lord ${l} is ${verdict(l)[0]} and sits in house ${P[l].house} (${M_HOUSE[P[l].house - 1][0].split(" — ")[1]}) — so these matters are tied to that part of life.`, `${M_HOUSE[h - 1][1]} ${SIGN_SI[Math.floor(c.cusps[h - 1] / 30)]} රාශියෙන් ආරම්භ වේ; එහි ${plist(inHouse(h))[1]}. එහි අධිපති ${P_SI[l]} ${verdict(l)[1]} වන අතර ${P[l].house} භාවයේ (${M_HOUSE[P[l].house - 1][1].split(" — ")[1]}) සිටී — එබැවින් මෙම කාරණා ජීවිතයේ එම අංශයට බැඳී ඇත.`),
      ...(extra ? [bi(`Its natural significator ${extra} is ${verdict(extra)[0]}.`, `එහි ස්වාභාවික කාරකය ${P_SI[extra]} ${verdict(extra)[1]}.`)] : []),
    ];
  };
  const sc = (h: number, extra: P7 | null) => S(lordOf(h)) / 3 + occ(h) + (extra ? S(extra) / 4 : 0);

  const areas: AreaReading[] = [
    area("personality", S(asc) / 3 + S(al) / 4 + occ(1), [
      bi(`Your Almuten Figuris — the planet with the most dignity over the five places of life (Sun, Moon, Ascendant, Fortune and the prenatal ${c.syzygy.kind} moon) — is ${al}, with ${c.almutenTotals[al]} points. Medieval authors called it the ruler of the whole nativity: its nature (${NATURE[al][0]}) colours your character and destiny.`, `ඔබේ අල්මුටෙන් ෆිගුරිස් — ජීවිතයේ ස්ථාන පහ (ඉරු, සඳු, ලග්නය, භාග්‍යය සහ පූර්ව-උපත් ${c.syzygy.kind === "new" ? "අමාවක" : "පසළොස්වක"}) මත වැඩිම ගෞරවය ඇති ග්‍රහයා — ${P_SI[al]}, ලකුණු ${c.almutenTotals[al]}. මධ්‍යකාලීන කතුවරුන් එය සමස්ත උපතේ පාලකයා ලෙස හැඳින්වූහ: එහි ස්වභාවය (${NATURE[al][1]}) ඔබේ චරිතය හා දෛවය වර්ණවත් කරයි.`),
      bi(`${SIGN_NAMES[c.ascSign]} rises (${c.day ? "a day" : "a night"} birth). The lord of the Ascendant, ${asc}, is ${verdict(asc)[0]} in house ${P[asc].house}.${P[asc].house === 1 || P[asc].house === 10 ? " Placed in an angle, it gives a forceful, noticed personality." : [6, 8, 12].includes(P[asc].house) ? " Placed in a cadent or dark house, the native must work harder to be seen and to keep health." : ""}`, `${SIGN_SI[c.ascSign]} ලග්නය (${c.day ? "දහවල්" : "රාත්‍රී"} උපතක්). ලග්නාධිපති ${P_SI[asc]} ${P[asc].house} භාවයේ ${verdict(asc)[1]}.${P[asc].house === 1 || P[asc].house === 10 ? " කේන්ද්‍රයක සිටීමෙන් බලවත්, කැපී පෙනෙන පෞරුෂයක් දෙයි." : [6, 8, 12].includes(P[asc].house) ? " අඳුරු භාවයක සිටීමෙන් පෙනී සිටීමට හා සෞඛ්‍යය රැකීමට වැඩි උත්සාහයක් අවශ්‍ය වේ." : ""}`),
    ], [cond(al), cond(asc)]),
    area("career", sc(10, "Sun") + S(al) / 4, [
      ...house(10, "Sun"),
      bi(`Abū Ma'shar judged profession from the planet strongest in or ruling the 10th. The most dignified planet of your chart, ${strong}, points to work of the kind: ${NATURE[strong][0]}.`, `අබූ මාෂාර් වෘත්තිය විනිශ්චය කළේ 10 වැනි භාවයේ ඇති හෝ එය පාලනය කරන ශක්තිමත්ම ග්‍රහයාගෙනි. ඔබේ කේන්දරයේ වැඩිම ගෞරවය ඇති ග්‍රහයා ${P_SI[strong]} — ${NATURE[strong][1]} වැනි වැඩකට යොමු කරයි.`),
    ], [cond(lordOf(10))]),
    area("money", sc(2, "Jupiter") + S(fortLord) / 4, [
      ...house(2, "Jupiter"),
      bi(`The Lot of Fortune is in ${SIGN_NAMES[Math.floor(c.fortune / 30)]}, house ${fortH}; its lord ${fortLord} is ${verdict(fortLord)[0]}. ${[2, 10, 11, 1].includes(fortH) ? "Fortune in a strong place — wealth comes more readily." : [6, 8, 12].includes(fortH) ? "Fortune in a dark place — wealth comes through labour and care rather than luck." : "A middling placement of Fortune."}`, `භාග්‍ය ලක්ෂ්‍යය ${SIGN_SI[Math.floor(c.fortune / 30)]}, ${fortH} භාවයේ; අධිපති ${P_SI[fortLord]} ${verdict(fortLord)[1]}. ${[2, 10, 11, 1].includes(fortH) ? "ශක්තිමත් ස්ථානයක භාග්‍යය — ධනය පහසුවෙන් ලැබේ." : [6, 8, 12].includes(fortH) ? "අඳුරු ස්ථානයක භාග්‍යය — ධනය වාසනාවෙන් නොව ශ්‍රමයෙන් හා සැලකිල්ලෙන්." : "මධ්‍යස්ථ භාග්‍ය පිහිටීමකි."}`),
    ], [cond(fortLord)]),
    area("marriage", sc(7, "Venus"), house(7, "Venus"), [cond(lordOf(7)), cond("Venus")]),
    area("health", S(asc) / 3 + S("Moon") / 4 - Math.max(0, -occ(6)) - Math.max(0, -occ(1)), [
      ...house(6, null),
      bi(`The body is shown by the Ascendant, its lord and the Moon; the Moon is ${verdict("Moon")[0]}.${inHouse(1).some((p) => p === "Mars" || p === "Saturn") ? " A malefic in the 1st warns of accidents (Mars) or chronic cold complaints (Saturn) — moderation helps." : ""}`, `ශරීරය ලග්නය, ලග්නාධිපති සහ සඳුගෙන් පෙන්වයි; සඳු ${verdict("Moon")[1]}.${inHouse(1).some((p) => p === "Mars" || p === "Saturn") ? " 1 වැනි භාවයේ පාප ග්‍රහයෙක් අනතුරු (කුජ) හෝ නිදන්ගත සීතල රෝග (සෙනසුරු) ගැන අනතුරු අඟවයි — මධ්‍යස්ථභාවය උපකාරී වේ." : ""}`),
    ], [cond(asc), cond("Moon")]),
    area("family", sc(5, "Jupiter") + sc(4, null) / 2, [...house(5, "Jupiter"), ...house(4, null)], [cond(lordOf(5)), cond(lordOf(4))]),
    area("foreign", sc(9, null), house(9, null), [cond(lordOf(9))]),
  ];

  const timing: TimingItem[] = [];
  const val = (l: string) => (l === "North Node" ? 3 : l === "South Node" ? -3 : S(l as P7));
  const topics = (p: string): Bi => {
    if (p === "North Node" || p === "South Node") return NATURE[p];
    const hs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((h) => lordOf(h) === p);
    if (!hs.length) return [`${NATURE[p][0]}; it rules no house cusp`, `${NATURE[p][1]}; එය කිසිදු භාව ආරම්භයක් පාලනය නොකරයි`];
    return [`${NATURE[p][0]}; it rules house${hs.length > 1 ? "s" : ""} ${hs.join(" & ")} (${hs.map((h) => M_HOUSE[h - 1][0].split(" — ")[1]).join("; ")})`, `${NATURE[p][1]}; එය ${hs.join(" හා ")} භාව පාලනය කරයි (${hs.map((h) => M_HOUSE[h - 1][1].split(" — ")[1]).join("; ")})`];
  };
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < c.birthYear) continue;
    const f = firdarAt(c.firdaria, new Date(Date.UTC(y, 6, 1)));
    if (!f.major) continue;
    const M = f.major.lord, sub = f.sub?.lord;
    const s = val(M) / 2 + (sub ? val(sub) / 2 : 0);
    timing.push({
      when: bi(`${y} · Firdar of ${M}${sub ? ` / ${sub}` : ""}`, `${y} · ${P_SI[M]} ෆිර්දාරය${sub ? ` / ${P_SI[sub]}` : ""}`),
      text: bi(
        `Major lord ${M} (${M in P ? `score ${val(M)}` : "node"}): ${topics(M)[0]}.${sub ? ` Sub-lord ${sub} (score ${val(sub)}): ${topics(sub)[0]}.` : ""} ${s >= 5 ? "A supportive period — these matters advance." : s <= -5 ? "A testing period — be careful with these matters." : "A mixed period."}`,
        `ප්‍රධාන අධිපති ${P_SI[M]} (${M in P ? `ලකුණු ${val(M)}` : "පාතය"}): ${topics(M)[1]}.${sub ? ` උප අධිපති ${P_SI[sub]} (ලකුණු ${val(sub)}): ${topics(sub)[1]}.` : ""} ${s >= 5 ? "සහායක කාලයක් — මෙම කාරණා ඉදිරියට යයි." : s <= -5 ? "පරීක්ෂාකාරී කාලයක් — මෙම කාරණා ගැන සැලකිලිමත් වන්න." : "මිශ්‍ර කාලයක්."}`),
      score: scoreOf(s, 5, -5), current: y === now, past: y < now,
    });
  }

  return {
    id: "medieval",
    name: bi("Medieval astrology", "මධ්‍යකාලීන ජ්‍යොතිෂය"),
    overview: [
      bi(`Medieval astrologers scored every planet by essential dignity (how much it 'owns' the place it stands in) and accidental dignity (house, speed, closeness to the Sun). Your strongest planet is ${strong} (${P[strong].total}), your weakest ${weak} (${P[weak].total}); the ruler of the nativity (Almuten) is ${al}. Life is timed by the Persian Firdaria.`, `මධ්‍යකාලීන ජ්‍යොතිෂවේදීන් සෑම ග්‍රහයෙකුම මූලික ගෞරවය (එය සිටින ස්ථානය 'අයිති' කරන ප්‍රමාණය) සහ අහඹු ගෞරවය (භාවය, වේගය, ඉරුට ළඟ බව) අනුව ලකුණු කළහ. ඔබේ ශක්තිමත්ම ග්‍රහයා ${P_SI[strong]} (${P[strong].total}), දුර්වලම ${P_SI[weak]} (${P[weak].total}); උපතේ පාලකයා (අල්මුටෙන්) ${P_SI[al]}. ජීවිත කාලය පර්සියානු ෆිර්දාරියා මගින්.`),
    ],
    areas,
    timing,
    advice: [
      bi(`Build your life around the significations of ${al} and ${strong}: ${NATURE[al][0]}.`, `${P_SI[al]} සහ ${P_SI[strong]} හි අර්ථයන් වටා ඔබේ ජීවිතය ගොඩනඟන්න: ${NATURE[al][1]}.`),
      bi(`During Firdaria periods of ${weak}, avoid major risks in the houses it rules.`, `${P_SI[weak]} ෆිර්දාරියා කාලවලදී, එය පාලනය කරන භාවවල විශාල අවදානම් වළක්වන්න.`),
    ],
    remedies: [
      bi("Medieval astrologers mainly used elections: begin important matters when the Moon and the Ascendant's lord are strong and the Moon is not combust.", "මධ්‍යකාලීන ජ්‍යොතිෂවේදීන් ප්‍රධාන වශයෙන් මුහුර්ත (තේරීම්) භාවිත කළහ: සඳු හා ලග්නාධිපති ශක්තිමත්, සඳු අස්තංගත නොවූ විට වැදගත් කාරණා ආරම්භ කරන්න."),
      bi(`Begin matters of ${strong} on ${DAY_OF[strong][0]} in its planetary hour — the medieval rule of planetary days and hours.`, `${P_SI[strong]} හි කාරණා ${DAY_OF[strong][1]} දින එහි ග්‍රහ හෝරාවේ ආරම්භ කරන්න — ග්‍රහ දින හා හෝරා පිළිබඳ මධ්‍යකාලීන නීතිය.`),
      bi(`For the weak ${weak}, the tradition (Christian, Islamic and Jewish astrologers alike) recommended prayer and alms; giving charity on ${DAY_OF[weak][0]} is a gentle, harmless practice.`, `දුර්වල ${P_SI[weak]} සඳහා සම්ප්‍රදාය (ක්‍රිස්තියානි, ඉස්ලාම් හා යුදෙව් ජ්‍යොතිෂවේදීන්) යාච්ඤාව හා දානය නිර්දේශ කළේය; ${DAY_OF[weak][1]} දින දානය දීම මෘදු, හානිකර නොවන පිළිවෙතකි.`),
    ],
    method: bi("Perso-Arabic / Latin medieval method: tropical zodiac, Alcabitius houses, Egyptian terms, Chaldean faces, Dorothean triplicities, essential points 5-4-3-2-1 (peregrine −5), Lilly-style accidental points, Almuten Figuris over Sun, Moon, Ascendant, Fortune and prenatal syzygy, Firdaria in Abū Ma'shar's order (365.25-day years).", "පර්සෝ-අරාබි / ලතින් මධ්‍යකාලීන ක්‍රමය: සායන රාශි චක්‍රය, අල්කබිටියස් භාව, ඊජිප්තු සීමා, කල්දි මුහුණු, ඩොරොතියන් ත්‍රිකෝණ, අල්මුටෙන් ෆිගුරිස් සහ අබූ මාෂාර්ගේ ෆිර්දාරියා."),
  };
}
