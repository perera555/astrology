// Written reading for Renaissance (Lilly / Morin) astrology — from Lilly's fortitudes, Regiomontanus house lords,
// temperament, primary directions and solar revolutions.
import { DOMICILE, SIGN_NAMES, SIGN_SI, type P7 } from "../hellenistic/engine";
import { TEMPERAMENT, solarRevolution, type RenaissanceChart } from "../renaissance/engine";
import { M_HOUSE } from "./medieval";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const P_SI: Record<P7, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
const TEMP_TEXT: Record<string, Bi> = {
  "hot-dry": ["Choleric: quick, ambitious, bold and easily angered; a natural leader who must guard against haste and inflammatory illness.", "පිත්ත ස්වභාවය: ඉක්මන්, අභිලාෂී, නිර්භීත සහ ඉක්මනින් කෝප වන; ස්වාභාවික නායකයෙක් — ඉක්මන්කාරකම හා දැවිලි රෝග ගැන සැලකිලිමත් විය යුතුය."],
  "hot-moist": ["Sanguine: cheerful, sociable, generous and hopeful; enjoys life and company — moderation in food and pleasure keeps the humours balanced.", "රුධිර ස්වභාවය: සතුටු, සමාජශීලී, ත්‍යාගශීලී හා බලාපොරොත්තු සහිත; ආහාර හා සතුටේ මධ්‍යස්ථභාවය සමතුලිතතාව රකියි."],
  "cold-dry": ["Melancholic: thoughtful, careful, studious and steady, inclined to worry; excels at deep work — sunlight, company and warmth lift the spirits.", "මෙලන්කොලික් ස්වභාවය: කල්පනාකාරී, ප්‍රවේශම්, අධ්‍යයනශීලී හා ස්ථාවර, කනස්සල්ලට නැඹුරු; ගැඹුරු වැඩවල විශිෂ්ට — හිරු එළිය, ඇසුර හා උණුසුම සිත ඔසවයි."],
  "cold-moist": ["Phlegmatic: calm, patient, gentle and adaptable; slow to anger and slow to start — regular exercise and warm, dry food help.", "සෙම් ස්වභාවය: සන්සුන්, ඉවසිලිවන්ත, මෘදු හා අනුවර්තනශීලී; කෝපයට හා ආරම්භයට සෙමින් — නිතිපතා ව්‍යායාම හා උණුසුම් ආහාර උපකාරී."],
};
const NATURE: Record<P7, Bi> = {
  Sun: ["honour, office, authority", "ගෞරවය, තනතුර, බලය"], Moon: ["the body, the public, journeys, the mother", "ශරීරය, ජනතාව, ගමන්, මව"],
  Mercury: ["study, writing, trade, the mind", "අධ්‍යයනය, ලිවීම, වෙළඳාම, මනස"], Venus: ["love, marriage, art and pleasure", "ආදරය, විවාහය, කලාව හා සතුට"],
  Mars: ["action, contention, surgery, soldiers", "ක්‍රියාව, ආරවුල්, ශල්‍යකර්ම, සොල්දාදුවන්"], Jupiter: ["preferment, wealth, law and religion", "උසස්වීම, ධනය, නීතිය හා ආගම"],
  Saturn: ["land, old people, endurance, delay and loss", "ඉඩම්, වැඩිහිටියන්, ඉවසීම, ප්‍රමාද හා පාඩු"],
};

export function renaissanceReading(c: RenaissanceChart, now: number): SystemReading {
  const P = Object.fromEntries(c.planets.map((p) => [p.id, p])) as Record<P7, RenaissanceChart["planets"][number]>;
  const S = (p: P7) => P[p].total;
  const verdict = (p: P7): Bi => S(p) >= 10 ? ["fortified (strong)", "ශක්තිමත්"] : S(p) >= 0 ? ["moderately placed", "මධ්‍යස්ථ"] : S(p) >= -10 ? ["debilitated", "දුර්වල"] : ["greatly debilitated", "බොහෝ දුර්වල"];
  const cond = (p: P7): Bi => [
    `${p} in ${SIGN_NAMES[P[p].sign]} ${Math.floor(P[p].deg)}°, house ${P[p].house}: ${[...P[p].ess, ...P[p].acc].map((f) => `${f[0]} ${f[2] > 0 ? "+" : ""}${f[2]}`).join(", ")} = ${S(p)}`,
    `${P_SI[p]} ${SIGN_SI[P[p].sign]} ${Math.floor(P[p].deg)}°, ${P[p].house} භාවය: ${[...P[p].ess, ...P[p].acc].map((f) => `${f[1]} ${f[2] > 0 ? "+" : ""}${f[2]}`).join(", ")} = ${S(p)}`,
  ];
  const lordOf = (h: number) => DOMICILE[Math.floor(c.cusps[h - 1] / 30)];
  const inHouse = (h: number) => c.planets.filter((p) => p.house === h).map((p) => p.id);
  const occ = (h: number) => inHouse(h).reduce((s, p) => s + (p === "Jupiter" || p === "Venus" ? 3 : p === "Mars" || p === "Saturn" ? -3 : 0), 0);
  const plist = (ps: P7[]): Bi => [ps.join(", ") || "no planet", ps.map((p) => P_SI[p]).join(", ") || "ග්‍රහයෙක් නැත"];
  const judge = (h: number, sig: P7 | null): Bi[] => {
    const l = lordOf(h);
    const out: Bi[] = [bi(
      `${M_HOUSE[h - 1][0]}: the cusp falls in ${SIGN_NAMES[Math.floor(c.cusps[h - 1] / 30)]} with ${plist(inHouse(h))[0]} in the house. Its lord ${l} is ${verdict(l)[0]} (score ${S(l)}) in the ${P[l].house}th house. Lilly: a fortified lord brings the matter to perfection; a debilitated one brings it with trouble or not at all.`,
      `${M_HOUSE[h - 1][1]}: භාව ආරම්භය ${SIGN_SI[Math.floor(c.cusps[h - 1] / 30)]}; භාවයේ ${plist(inHouse(h))[1]}. අධිපති ${P_SI[l]} ${verdict(l)[1]} (ලකුණු ${S(l)}), ${P[l].house} භාවයේ. ලිලී: ශක්තිමත් අධිපතියා කාරණය සම්පූර්ණ කරයි; දුර්වල අධිපතියා කරදර සහිතව හෝ නොකරයි.`)];
    if (sig) out.push(bi(`The natural significator ${sig} is ${verdict(sig)[0]} (${S(sig)}).`, `ස්වාභාවික කාරකය ${P_SI[sig]} ${verdict(sig)[1]} (${S(sig)}).`));
    return out;
  };
  const sc = (h: number, sig: P7 | null) => S(lordOf(h)) / 4 + occ(h) + (sig ? S(sig) / 6 : 0);
  const area = (a: AreaReading["area"], score: number, text: Bi[], why: Bi[]): AreaReading => ({ area: a, score: scoreOf(score, 3, -3), text, why });
  const tKey = c.temperament;
  const ranked = [...c.planets].sort((a, b) => b.total - a.total);
  const strong = ranked[0].id, weak = ranked[ranked.length - 1].id;

  const areas: AreaReading[] = [
    area("personality", S(c.ascLord) / 4 + occ(1), [
      bi(`Temperament: ${TEMPERAMENT[tKey][0]} (hot ${c.tally.hot} / cold ${c.tally.cold}, moist ${c.tally.moist} / dry ${c.tally.dry}). ${TEMP_TEXT[tKey][0]}`, `ස්වභාවය: ${TEMPERAMENT[tKey][1]} (උණුසුම් ${c.tally.hot} / සීතල ${c.tally.cold}, තෙත් ${c.tally.moist} / වියළි ${c.tally.dry}). ${TEMP_TEXT[tKey][1]}`),
      ...judge(1, null),
    ], [cond(c.ascLord)]),
    area("career", sc(10, "Sun") + (P[strong].house === 10 || P[strong].house === 1 ? 2 : 0), [
      ...judge(10, "Sun"),
      bi(`Morin taught that the strongest planet "determines" the life by the houses it rules and occupies. Yours is ${strong} (${S(strong)}): ${NATURE[strong][0]}.`, `මොරින් ඉගැන්වූයේ ශක්තිමත්ම ග්‍රහයා එය පාලනය කරන හා සිටින භාව මගින් ජීවිතය "තීරණය" කරන බවයි. ඔබේ එය ${P_SI[strong]} (${S(strong)}): ${NATURE[strong][1]}.`),
    ], [cond(lordOf(10))]),
    area("money", sc(2, "Jupiter"), judge(2, "Jupiter"), [cond(lordOf(2))]),
    area("marriage", sc(7, "Venus"), judge(7, "Venus"), [cond(lordOf(7)), cond("Venus")]),
    area("health", S(c.ascLord) / 4 + S("Moon") / 6 + occ(6) + occ(1), [
      ...judge(6, null),
      bi(`Lilly judged health from the Ascendant, its lord, the Moon and the 6th. The Moon is ${verdict("Moon")[0]}. Your ${TEMPERAMENT[tKey][0].toLowerCase()} temperament tends to ${tKey === "hot-dry" ? "fevers and inflammation" : tKey === "hot-moist" ? "excess of blood and indulgence" : tKey === "cold-dry" ? "melancholy, stiffness and digestion" : "colds, fluid and sluggishness"}.`, `ලිලී සෞඛ්‍යය විනිශ්චය කළේ ලග්නය, ලග්නාධිපති, සඳු සහ 6 වැනි භාවයෙනි. සඳු ${verdict("Moon")[1]}. ඔබේ ${TEMPERAMENT[tKey][1]} ස්වභාවය ${tKey === "hot-dry" ? "උණ හා දැවිල්ල" : tKey === "hot-moist" ? "අධික ලේ හා අධික භෝජනය" : tKey === "cold-dry" ? "මානසික අවපීඩනය, තද ගතිය හා ජීර්ණය" : "සෙම්, තරල හා අලසකම"} වෙත නැඹුරු වේ.`),
    ], [cond(c.ascLord), cond("Moon")]),
    area("family", sc(5, "Jupiter") + sc(4, null) / 2, [...judge(5, "Jupiter"), ...judge(4, null)], [cond(lordOf(5))]),
    area("foreign", sc(9, null), judge(9, null), [cond(lordOf(9))]),
  ];

  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < c.birthYear) continue;
    const sr = solarRevolution(c, y);
    const dirs = c.directions.filter((d) => d.date.getUTCFullYear() === y);
    const hl = lordOf(sr.natalHouse);
    const s = (S(hl) >= 10 ? 1 : S(hl) < -5 ? -1 : 0) + ([1, 10, 11, 5, 2, 9].includes(sr.natalHouse) ? 1 : [6, 8, 12].includes(sr.natalHouse) ? -1 : 0) + dirs.reduce((a, d) => a + d.nature, 0);
    const dTxt = dirs.map((d) => [`${d.promissor} directed to the ${d.angle === "MC" ? "Midheaven (honour, career)" : "Ascendant (body, life)"}${d.nature > 0 ? " — a fortunate direction" : d.nature < 0 ? " — a hard direction" : ""}`, `${d.promissorSi} ${d.angle === "MC" ? "මධ්‍ය අහසට (ගෞරවය, වෘත්තිය)" : "ලග්නයට (ශරීරය, ජීවිතය)"} ප්‍රාථමික දිශානතිය${d.nature > 0 ? " — වාසනාවන්ත" : d.nature < 0 ? " — අපහසු" : ""}`]);
    timing.push({
      when: bi(`${y} · solar revolution ${sr.date.toISOString().slice(0, 10)} · Asc ${SIGN_NAMES[sr.ascSign]} in natal house ${sr.natalHouse}${dirs.length ? " · primary direction" : ""}`, `${y} · සූර්ය ප්‍රත්‍යාවර්තනය ${sr.date.toISOString().slice(0, 10)} · ලග්නය ${SIGN_SI[sr.ascSign]}, මුල් ${sr.natalHouse} භාවයේ${dirs.length ? " · ප්‍රාථමික දිශානතිය" : ""}`),
      text: bi(
        `Morin: the year's affairs centre on the ${M_HOUSE[sr.natalHouse - 1][0]}, whose natal lord ${hl} is ${verdict(hl)[0]}. The revolution Moon falls in natal house ${sr.moonNatalHouse} (${M_HOUSE[sr.moonNatalHouse - 1][0].split(" — ")[1]}).${dTxt.length ? ` ${dTxt.map((x) => x[0]).join("; ")}.` : ""}`,
        `මොරින්: වසරේ කටයුතු ${M_HOUSE[sr.natalHouse - 1][1]} වටා කේන්ද්‍රගත වේ; එහි මුල් අධිපති ${P_SI[hl]} ${verdict(hl)[1]}. ප්‍රත්‍යාවර්තන සඳු මුල් ${sr.moonNatalHouse} භාවයේ (${M_HOUSE[sr.moonNatalHouse - 1][1].split(" — ")[1]}).${dTxt.length ? ` ${dTxt.map((x) => x[1]).join("; ")}.` : ""}`),
      score: scoreOf(s, 1, -1), current: y === now, past: y < now,
    });
  }

  return {
    id: "renaissance",
    name: bi("Renaissance astrology (Lilly & Morin)", "පුනරුද ජ්‍යොතිෂය (ලිලී සහ මොරින්)"),
    overview: [
      bi(`Following William Lilly's Christian Astrology (1647), every planet is weighed by his table of fortitudes and debilities. Your strongest planet is ${strong} (${S(strong)}) and the most afflicted ${weak} (${S(weak)}). Your temperament is ${TEMPERAMENT[tKey][0]}. Years are judged by Morin's solar revolutions and by primary directions to the angles.`, `විලියම් ලිලීගේ ක්‍රිස්ටියන් ඇස්ට්‍රොලොජි (1647) අනුව සෑම ග්‍රහයෙක්ම ඔහුගේ ශක්ති හා දුර්වලතා වගුවෙන් කිරා බලයි. ඔබේ ශක්තිමත්ම ග්‍රහයා ${P_SI[strong]} (${S(strong)}), වඩාත් පීඩිත ${P_SI[weak]} (${S(weak)}). ඔබේ ස්වභාවය ${TEMPERAMENT[tKey][1]}. වසර විනිශ්චය මොරින්ගේ සූර්ය ප්‍රත්‍යාවර්තන හා කේන්ද්‍රවලට ප්‍රාථමික දිශානති මගින්.`),
    ],
    areas,
    timing,
    advice: [
      bi(`Work with ${strong}'s gifts — ${NATURE[strong][0]} — and treat matters of ${weak} (${NATURE[weak][0]}) with prudence.`, `${P_SI[strong]} හි දායාද — ${NATURE[strong][1]} — සමඟ වැඩ කරන්න; ${P_SI[weak]} හි කාරණා (${NATURE[weak][1]}) ප්‍රඥාවෙන් හසුරුවන්න.`),
      bi("In a year whose revolution Ascendant falls in the 6th, 8th or 12th natal house, avoid needless risks and look after health.", "ප්‍රත්‍යාවර්තන ලග්නය මුල් 6, 8 හෝ 12 භාවයේ වැටෙන වසරක අනවශ්‍ය අවදානම් වළක්වා සෞඛ්‍යය රැක ගන්න."),
    ],
    remedies: [
      bi(`Balance your ${TEMPERAMENT[tKey][0].toLowerCase()} temperament by its opposite qualities (the Renaissance physician-astrologer's diet rule): ${tKey === "hot-dry" ? "cooling, moistening food and calm" : tKey === "hot-moist" ? "lighter, drier food and activity" : tKey === "cold-dry" ? "warm, moist food, sunlight and good company" : "warm, dry food and exercise"}.`, `ඔබේ ${TEMPERAMENT[tKey][1]} ස්වභාවය ප්‍රතිවිරුද්ධ ගුණ මගින් සමතුලිත කරන්න (පුනරුද වෛද්‍ය-ජ්‍යොතිෂ ආහාර නීතිය): ${tKey === "hot-dry" ? "සිසිල්, තෙත් ආහාර සහ සන්සුන්කම" : tKey === "hot-moist" ? "සැහැල්ලු, වියළි ආහාර සහ ක්‍රියාශීලීත්වය" : tKey === "cold-dry" ? "උණුසුම්, තෙත් ආහාර, හිරු එළිය හා හොඳ ඇසුර" : "උණුසුම්, වියළි ආහාර සහ ව්‍යායාම"}.`),
      bi(`Lilly's remedy was election: begin important matters when ${strong} or Jupiter is angular and the Moon applies to a benefic.`, `ලිලීගේ පිළියම මුහුර්තයයි: ${P_SI[strong]} හෝ ගුරු කේන්ද්‍රයක සිටින, සඳු ශුභ ග්‍රහයෙකු වෙත ළංවන විට වැදගත් කාරණා ආරම්භ කරන්න.`),
      bi("Renaissance writers (Ficino, De Vita) also advised music, colours and pursuits that suit a weak planet's nature — gentle, harmless practices rather than fear.", "පුනරුද ලේඛකයන් (ෆිසිනෝ) දුර්වල ග්‍රහයාගේ ස්වභාවයට ගැළපෙන සංගීතය, වර්ණ හා කටයුතු ද නිර්දේශ කළහ — බිය නොව මෘදු, හානිකර නොවන පිළිවෙත්."),
    ],
    method: bi("Lilly / Morin method: tropical zodiac, Regiomontanus houses, Ptolemaic triplicities and terms (Skyscript table), Chaldean faces, Lilly's accidental fortitudes (house, motion, orientality, combustion, partile aspects, nodes, Regulus/Spica/Algol), simplified Lilly–Gadbury temperament, zodiacal primary directions to MC/Asc (Naibod key, no latitude), solar revolutions at the birthplace.", "ලිලී / මොරින් ක්‍රමය: සායන රාශි චක්‍රය, රෙජියොමොන්ටානස් භාව, ටොලමික සීමා, ලිලීගේ ශක්ති වගුව, ස්වභාව (හියුමර්ස්), ප්‍රාථමික දිශානති සහ සූර්ය ප්‍රත්‍යාවර්තන."),
  };
}
