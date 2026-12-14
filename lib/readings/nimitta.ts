// Detailed (hadahan-style) explanation of a Nimitta / Prashna reading — built only from the chart of the moment the
// question was asked: the questioner (Prashna lagna), the matter (its house, lord, occupants, karaka, Ashtakavarga),
// the link between them, the Moon (mind of the question), the omens of the moment, the Arudha number,
// and a month-by-month view of the next 12 months from real sidereal transits over the house of the matter.
import { PLANETS, SIGNS, type PlanetId } from "../astro/constants";
import { houseFrom, siderealLongitude } from "../astro/engine";
import { readNimitta } from "../astro/nimitta";
import { shadbala } from "../astro/shadbala";
import { ashtakavarga } from "../astro/ashtakavarga";
import { DIG_SI } from "../si/base";
import { BENEFICS, houseTheme, sn } from "./vedicCommon";
import { bi, scoreOf, type Bi, type Score, type TimingItem } from "./types";

export interface NimittaSection { icon: string; title: Bi; score: Score; text: Bi[] }
type R = ReturnType<typeof readNimitta>;

const GOOD_H = [1, 4, 5, 7, 9, 10, 11], DUST = [6, 8, 12];
const MON_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MON_SI = ["ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"];
const QUALITY: Record<string, Bi> = {
  Movable: ["movable (chara) — matters move quickly, often within weeks", "චර — කාරණා ඉක්මනින්, බොහෝ විට සති කිහිපයකින් චලනය වේ"],
  Fixed: ["fixed (sthira) — matters move slowly, after some months, but results last", "ස්ථිර — කාරණා මාස කිහිපයකට පසු සෙමින් සිදු වන නමුත් ප්‍රතිඵල කල් පවතී"],
  Dual: ["dual (ubhaya) — matters happen in stages, within a few months", "උභය — කාරණා අදියර වශයෙන්, මාස කිහිපයක් ඇතුළත සිදු වේ"],
};
const dig = (d: string): Bi => [d.toLowerCase(), DIG_SI[d as keyof typeof DIG_SI] ?? d];
const placeLine = (who: Bi, id: PlanetId, house: number, sign: number, d: string): Bi => {
  const g = GOOD_H.includes(house), b = DUST.includes(house);
  return bi(
    `${who[0]} ${id} sits in the ${house}th house (${houseTheme(house)[0]}) in ${sn(sign)[0]}, ${dig(d)[0]}. ${g ? "A good house — strength and support." : b ? "A difficult house (6/8/12) — obstacles, worry or delay." : "A middling house."}`,
    `${who[1]} ${PLANETS[id].sinhala} ${house} වැනි භාවයේ (${houseTheme(house)[1]}) ${sn(sign)[1]} රාශියේ, ${dig(d)[1]}. ${g ? "යහපත් භාවයකි — ශක්තිය හා සහාය." : b ? "අපහසු භාවයකි (6/8/12) — බාධා, කනස්සල්ල හෝ ප්‍රමාද." : "මධ්‍යස්ථ භාවයකි."}`,
  );
};

export function nimittaDetail(r: R): { sections: NimittaSection[]; months: TimingItem[] } {
  const c = r.chart, p = c.planets, L = c.lagna.sign, topic = r.topic;
  const matterSign = (L + topic.house - 1) % 12;
  const ll = p[r.lagnaLord], hl = p[r.houseLord], k = p[topic.karaka];
  const sb = shadbala(c);
  const sbLine = (id: PlanetId, who: Bi): Bi | null => {
    const x = sb.find((s) => s.id === id);
    if (!x) return null;
    return bi(`Shadbala of ${id} (${who[0]}): ${x.rupas.toFixed(1)} rupas = ${Math.round(x.ratio * 100)}% of what it needs — ${x.ratio >= 1.2 ? "strong" : x.ratio < 0.9 ? "weak" : "adequate"}.`, `${PLANETS[id].sinhala} ගේ ෂඩ්බලය (${who[1]}): රූප ${x.rupas.toFixed(1)} = අවශ්‍ය බලයෙන් ${Math.round(x.ratio * 100)}% — ${x.ratio >= 1.2 ? "ශක්තිමත්" : x.ratio < 0.9 ? "දුර්වල" : "ප්‍රමාණවත්"}.`);
  };
  const sav = ashtakavarga(c).sav[matterSign];
  const occ = Object.values(p).filter((x) => x.house === topic.house);
  const sec: NimittaSection[] = [];
  const quality = SIGNS[L].quality;

  // 1. The questioner
  {
    const s = (GOOD_H.includes(ll.house) ? 1 : DUST.includes(ll.house) ? -1 : 0);
    sec.push({ icon: "🙋", title: ["The questioner — Prashna lagna", "ප්‍රශ්න කරන්නා — ප්‍රශ්න ලග්නය"], score: scoreOf(s, 1, -1), text: [
      bi(`At the moment of asking, ${sn(L)[0]} was rising. In Prashna the lagna is you, the person asking. It is a ${QUALITY[quality][0]}.`, `ප්‍රශ්නය ඇසූ මොහොතේ ${sn(L)[1]} ලග්නය උදා වෙමින් තිබුණි. ප්‍රශ්නයේදී ලග්නය යනු ප්‍රශ්න කරන ඔබයි. එය ${QUALITY[quality][1]} ලග්නයකි.`),
      placeLine(["Your lagna lord", "ඔබේ ලග්නාධිපති"], r.lagnaLord, ll.house, ll.sign, ll.dignity),
      ...[sbLine(r.lagnaLord, ["you", "ඔබ"])].filter((x): x is Bi => !!x),
    ] });
  }
  // 2. The matter
  {
    let s = (GOOD_H.includes(hl.house) ? 1 : DUST.includes(hl.house) ? -1 : 0) + (sav >= 28 ? 0.5 : sav < 25 ? -0.5 : 0);
    for (const o of occ) s += BENEFICS.includes(o.id) ? 0.75 : o.id === "Sun" ? 0 : -0.75;
    if (k.dignity === "Exalted" || k.dignity === "Own sign") s += 1; else if (k.dignity === "Debilitated") s -= 1;
    sec.push({ icon: topic.icon, title: [`The matter — ${topic.house}th house`, `කාරණය — ${topic.house} වැනි භාවය`], score: scoreOf(s, 1, -1), text: [
      bi(`Your question belongs to the ${topic.house}th house (${houseTheme(topic.house)[0]}), which falls in ${sn(matterSign)[0]} for this moment. Its lord is ${r.houseLord}.`, `ඔබේ ප්‍රශ්නය අයත් වන්නේ ${topic.house} වැනි භාවයටයි (${houseTheme(topic.house)[1]}); මෙම මොහොතේ එය ${sn(matterSign)[1]} රාශියයි. එහි අධිපති ${PLANETS[r.houseLord].sinhala}.`),
      placeLine(["The lord of the matter", "කාරණයේ අධිපති"], r.houseLord, hl.house, hl.sign, hl.dignity),
      occ.length
        ? bi(`Planets in the house of the matter: ${occ.map((o) => `${o.id} (${BENEFICS.includes(o.id) ? "benefic — helps" : o.id === "Sun" ? "neutral" : "malefic — struggle first"})`).join(", ")}.`, `කාරණයේ භාවයේ ග්‍රහයින්: ${occ.map((o) => `${PLANETS[o.id].sinhala} (${BENEFICS.includes(o.id) ? "ශුභ — උදව් කරයි" : o.id === "Sun" ? "මධ්‍යස්ථ" : "පාප — මුලින් අරගලය"})`).join(", ")}.`)
        : bi("No planet sits in the house of the matter, so its lord decides alone.", "කාරණයේ භාවයේ ග්‍රහයෙක් නැත; එබැවින් එහි අධිපතියා පමණක් තීරණය කරයි."),
      bi(`Natural significator (karaka) of this matter: ${topic.karaka}, ${dig(k.dignity)[0]} in ${sn(k.sign)[0]}, ${k.house}th house.`, `මෙම කාරණයේ ස්වාභාවික කාරක ග්‍රහයා: ${PLANETS[topic.karaka].sinhala}, ${sn(k.sign)[1]} රාශියේ ${dig(k.dignity)[1]}, ${k.house} වැනි භාවයේ.`),
      bi(`Ashtakavarga: the house of the matter has ${sav} bindus ${sav >= 28 ? "(28 or more — well supported)" : sav < 25 ? "(below 25 — weak support)" : "(average)"}.`, `අෂ්ටකවර්ගය: කාරණයේ භාවයට බින්දු ${sav} ${sav >= 28 ? "(28 හෝ වැඩි — හොඳ සහායක්)" : sav < 25 ? "(25ට අඩු — දුර්වල සහාය)" : "(සාමාන්‍ය)"}.`),
      ...[sbLine(r.houseLord, ["the matter", "කාරණය"])].filter((x): x is Bi => !!x),
    ] });
  }
  // 3. The link between questioner and matter
  {
    const rel = houseFrom(ll.sign, hl.sign);
    const kind: [Bi, number] = r.lagnaLord === r.houseLord ? [["the same planet rules both — the matter is in your own hands", "දෙකම පාලනය කරන්නේ එකම ග්‍රහයා — කාරණය ඔබේම අතේ"], 1]
      : [1, 7].includes(rel) ? [[`they are ${rel === 1 ? "together in one sign" : "facing each other (7th)"} — a direct link`, `ඔවුන් ${rel === 1 ? "එකම රාශියේ එකට" : "එකිනෙකාට මුහුණලා (7 වැනි)"} — සෘජු සම්බන්ධයක්`], 1]
      : [5, 9].includes(rel) ? [["they are in trine (5/9) — a harmonious link", "ඔවුන් ත්‍රිකෝණයේ (5/9) — සමගි සම්බන්ධයක්"], 1]
      : [3, 11].includes(rel) ? [["they are 3/11 apart — a friendly link that needs effort", "ඔවුන් 3/11 දුරින් — උත්සාහය අවශ්‍ය මිත්‍ර සම්බන්ධයක්"], 0]
      : [[`they are ${rel === 2 || rel === 12 ? "2/12" : "6/8"} apart — no easy link; obstacles between you and the matter`, `ඔවුන් ${rel === 2 || rel === 12 ? "2/12" : "6/8"} දුරින් — පහසු සම්බන්ධයක් නැත; ඔබ හා කාරණය අතර බාධා`], -1];
    const link = r.steps.find((s) => /^(Ithasala|Ishrafa|No direct|Same lord)/.test(s.title[0]));
    sec.push({ icon: "🔗", title: ["The link — will you and the matter meet?", "සම්බන්ධය — ඔබත් කාරණයත් හමු වේද?"], score: scoreOf(kind[1] + (link?.good ?? 0), 1, -1), text: [
      bi(`Your lord ${r.lagnaLord} (${sn(ll.sign)[0]}) and the matter's lord ${r.houseLord} (${sn(hl.sign)[0]}): ${kind[0][0]}.`, `ඔබේ අධිපති ${PLANETS[r.lagnaLord].sinhala} (${sn(ll.sign)[1]}) හා කාරණයේ අධිපති ${PLANETS[r.houseLord].sinhala} (${sn(hl.sign)[1]}): ${kind[0][1]}.`),
      ...(link ? [bi(`${link.title[0]}. ${link.detail[0]}`, `${link.title[1]}. ${link.detail[1]}`)] : []),
    ] });
  }
  // 4. The Moon — mind of the question
  {
    const m = p.Moon, nak = r.steps[1], tithi = r.steps[2];
    const s = (GOOD_H.includes(m.house) ? 1 : DUST.includes(m.house) ? -1 : 0) + nak.good + tithi.good;
    sec.push({ icon: "🌙", title: ["The Moon — the mind of the question", "චන්ද්‍රයා — ප්‍රශ්නයේ මනස"], score: scoreOf(s, 1, -1), text: [
      bi(`The Moon shows the state of the matter and of your mind. It is in the ${m.house}th house (${houseTheme(m.house)[0]}) — ${GOOD_H.includes(m.house) ? "a good position: the matter is alive and moving" : DUST.includes(m.house) ? "a hidden house: worry and delay around the matter" : "a middling position"}.`, `චන්ද්‍රයා කාරණයේ හා ඔබේ මනසේ තත්ත්වය පෙන්වයි. එය ${m.house} වැනි භාවයේ (${houseTheme(m.house)[1]}) — ${GOOD_H.includes(m.house) ? "යහපත් ස්ථානයකි: කාරණය සජීවීව චලනය වේ" : DUST.includes(m.house) ? "සැඟවුණු භාවයකි: කාරණය වටා කනස්සල්ල හා ප්‍රමාද" : "මධ්‍යස්ථ ස්ථානයකි"}.`),
      bi(`${nak.title[0]}. ${nak.detail[0]}`, `${nak.title[1]}. ${nak.detail[1]}`),
      bi(`${tithi.title[0]}. ${tithi.detail[0]}`, `${tithi.title[1]}. ${tithi.detail[1]}`),
    ] });
  }
  // 5. Omens of the moment — weekday, hora, Rahu kalaya
  {
    const om = r.steps.slice(3, 6);
    sec.push({ icon: "🕐", title: ["Omens of the moment — day, hora, Rahu kalaya", "මොහොතේ නිමිති — දිනය, හෝරාව, රාහු කාලය"], score: scoreOf(om.reduce((a, s) => a + s.good, 0), 1, -1), text: om.map((s) => bi(`${s.title[0]}. ${s.detail[0]}`, `${s.title[1]}. ${s.detail[1]}`)) });
  }
  // 6. Arudha number
  if (r.arudha !== null) {
    const a = r.steps.find((s) => s.title[0].startsWith("Number"));
    if (a) sec.push({ icon: "🔢", title: ["The number you chose — Arudha", "ඔබ තේරූ අංකය — ආරූඪය"], score: scoreOf(a.good, 1, -1), text: [
      bi(`In Kerala/Sri Lankan Prashna the number you say while thinking of the question shows a sign (each 9 numbers = one sign, 108 = 12 signs). It shows where your question "lands".`, `කේරළ/ශ්‍රී ලාංකීය ප්‍රශ්න ක්‍රමයේ ප්‍රශ්නය සිතා ඔබ කියන අංකය රාශියක් පෙන්වයි (අංක 9කට එක් රාශියක්, 108 = රාශි 12). එය ඔබේ ප්‍රශ්නය "වැටෙන" තැන පෙන්වයි.`),
      bi(`${a.title[0]} (${sn(r.arudha)[0]}). ${a.detail[0]}`, `${a.title[1]} (${sn(r.arudha)[1]}). ${a.detail[1]}`),
    ] });
  }
  // 7. How the verdict was reached
  {
    const good = r.steps.filter((s) => s.good > 0).length, bad = r.steps.filter((s) => s.good < 0).length;
    sec.push({ icon: "⚖️", title: ["How the answer was reached", "පිළිතුර ලැබුණු ආකාරය"], score: r.verdict === "YES" ? 1 : r.verdict === "NO" ? -1 : 0, text: [
      bi(`All the factors above were weighed together: ${good} favourable and ${bad} unfavourable signs, total score ${r.score.toFixed(1)}. A score of 3 or more reads YES, 0 or less NO, and in between DELAYED.`, `ඉහත සියලු කරුණු එකට කිරා බලන ලදී: සුබ ලකුණු ${good}ක් හා අසුබ ${bad}ක්, මුළු ලකුණු ${r.score.toFixed(1)}. 3 හෝ වැඩි නම් "ඔව්", 0 හෝ අඩු නම් "නැත", අතර නම් "ප්‍රමාද වී".`),
      bi(`Speed: the ${quality.toLowerCase()} lagna, the nature of the star and the Moon's phase give the expected window ${MON_EN[r.from.getUTCMonth()]} ${r.from.getUTCFullYear()} – ${MON_EN[r.to.getUTCMonth()]} ${r.to.getUTCFullYear()}.`, `වේගය: ${QUALITY[quality][1].split(" — ")[0]} ලග්නය, නැකතේ ස්වභාවය හා චන්ද්‍ර පක්ෂය අනුව අපේක්ෂිත කාලය ${r.from.getUTCFullYear()} ${MON_SI[r.from.getUTCMonth()]} – ${r.to.getUTCFullYear()} ${MON_SI[r.to.getUTCMonth()]}.`),
      bi("A Prashna answers the question as it stands at this moment. If you change your approach or do the remedies, you may ask again after some time.", "ප්‍රශ්නයක් මෙම මොහොතේ පවතින තත්ත්වයට පිළිතුරු දෙයි. ඔබේ ප්‍රවේශය වෙනස් කළහොත් හෝ පිළියම් කළහොත්, කාලයකට පසු නැවත විමසිය හැක."),
    ] });
  }

  // Month by month, next 12 months: transits over the house of the matter.
  const months: TimingItem[] = [];
  const at = c.utc;
  for (let i = 0; i < 12; i++) {
    const d = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + i, 15));
    const sg = (id: PlanetId) => Math.floor(siderealLongitude(id, d) / 30);
    const sun = sg("Sun"), jup = sg("Jupiter"), sat = sg("Saturn"), mars = sg("Mars"), lordS = sg(r.houseLord);
    const en: string[] = [], si: string[] = [];
    let s = 0;
    if ([1, 5, 9].includes(houseFrom(matterSign, sun))) { s += 0.75; en.push(`the Sun lights up the house of the matter (${sn(sun)[0]})`); si.push(`රවි කාරණයේ භාවය ආලෝකමත් කරයි (${sn(sun)[1]})`); }
    if ([1, 5, 7, 9].includes(houseFrom(jup, matterSign))) { s += 1; en.push(`Jupiter ${jup === matterSign ? "is in" : "aspects"} the house of the matter`); si.push(`ගුරු කාරණයේ භාවය${jup === matterSign ? "ේ සිටී" : "ට දෘෂ්ටි කරයි"}`); }
    if ([1, 3, 7, 10].includes(houseFrom(sat, matterSign))) { s -= 0.75; en.push(`Saturn ${sat === matterSign ? "sits on" : "aspects"} the house of the matter — slow and heavy`); si.push(`සෙනසුරු කාරණයේ භාවය${sat === matterSign ? "ේ සිටී" : "ට දෘෂ්ටි කරයි"} — මන්දගාමී හා බර`); }
    if (mars === matterSign) { s -= 0.5; en.push("Mars passes through it — quarrels or haste"); si.push("කුජ එය හරහා ගමන් කරයි — ආරවුල් හෝ ඉක්මන"); }
    if (r.houseLord !== "Rahu" && r.houseLord !== "Ketu" && [1, 5, 9, 11].includes(houseFrom(matterSign, lordS))) { s += 0.5; en.push(`${r.houseLord}, lord of the matter, transits a supportive sign`); si.push(`කාරණයේ අධිපති ${PLANETS[r.houseLord].sinhala} සහාය දෙන රාශියක ගමන් කරයි`); }
    const inWin = r.verdict !== "NO" && d >= new Date(r.from.getTime() - 15 * 86400000) && d <= new Date(r.to.getTime() + 15 * 86400000);
    if (inWin) { s += 1; en.push("inside the expected window"); si.push("අපේක්ෂිත කාලය තුළ"); }
    months.push({
      when: bi(`${MON_EN[d.getUTCMonth()]} ${d.getUTCFullYear()}`, `${d.getUTCFullYear()} ${MON_SI[d.getUTCMonth()]}`),
      text: bi(`${en.length ? en.join("; ") + "." : "No strong transit over the house of the matter."} ${s >= 1.5 ? "A good month to act on this matter." : s <= -0.75 ? "Hold back — prepare rather than push." : "Steady effort."}`, `${si.length ? si.join("; ") + "." : "කාරණයේ භාවයට ප්‍රබල ගෝචරයක් නැත."} ${s >= 1.5 ? "මෙම කාරණය සඳහා ක්‍රියා කිරීමට හොඳ මාසයකි." : s <= -0.75 ? "ඉක්මන් නොවන්න — තල්ලු කිරීම වෙනුවට සූදානම් වන්න." : "ස්ථාවර උත්සාහය."}`),
      score: scoreOf(s, 1.5, -0.75), current: i === 0,
    });
  }
  return { sections: sec, months };
}

