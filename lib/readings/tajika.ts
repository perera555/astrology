// Written reading for Tajika (Varshaphal) — the annual chart: Muntha, office-bearers, Ithasala/Ishrafa between the
// annual Lagna lord and each house lord, Sahams, Mudda dasha, and a year-by-year run of annual charts.
import { SIGNS, type PlanetId } from "../astro/constants";
import type { Chart } from "../astro/engine";
import { varshaphal } from "../tajika/engine";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";
import { BENEFICS, MALEFICS, PLANET_GIFT, houseTheme, planetRemedy, pn, sn } from "./vedicCommon";

type Varsha = ReturnType<typeof varshaphal>;
const MUNTHA_GOOD = [9, 10, 11, 1, 2, 3, 5], MUNTHA_BEST = [9, 10, 11];
const STRONG = ["Exalted", "Own sign", "Moolatrikona"], WEAK = ["Debilitated"];
const dig = (d: string): Bi => [d.toLowerCase(), ({ Exalted: "උච්ච", "Own sign": "ස්වක්ෂේත්‍ර", Moolatrikona: "මූලත්‍රිකෝණ", Debilitated: "නීච", Friendly: "මිත්‍ර ක්ෂේත්‍ර", Enemy: "සතුරු ක්ෂේත්‍ර", Neutral: "සම ක්ෂේත්‍ර" } as Record<string, string>)[d] ?? d];

function link(v: Varsha, h: number) {
  const L = v.annual.lagna.sign, ll = SIGNS[L].lord as PlanetId, hl = SIGNS[(L + h - 1) % 12].lord as PlanetId;
  if (ll === hl) return { ll, hl, kind: "same" as const, asp: undefined };
  const asp = v.aspects.find((a) => (a.a === ll && a.b === hl) || (a.a === hl && a.b === ll));
  return { ll, hl, kind: asp ? (asp.applying ? ("ithasala" as const) : ("ishrafa" as const)) : ("none" as const), asp };
}

function yearScore(v: Varsha) {
  const A = v.annual.planets, ll = SIGNS[v.annual.lagna.sign].lord as PlanetId;
  const ith = [2, 5, 7, 9, 10, 11].filter((h) => link(v, h).kind === "ithasala" && link(v, h).asp!.kind === "friendly").length;
  return (MUNTHA_BEST.includes(v.munthaHouse) ? 1 : MUNTHA_GOOD.includes(v.munthaHouse) ? 0.5 : -1) + (STRONG.includes(A[ll].dignity) ? 0.5 : WEAK.includes(A[ll].dignity) ? -0.5 : 0) + ith * 0.5 - ([6, 8, 12].includes(A[ll].house) ? 0.5 : 0);
}

export function tajikaReading(natal: Chart, v: Varsha, now: number): SystemReading {
  const A = v.annual.planets, L = v.annual.lagna.sign;
  const ll = SIGNS[L].lord as PlanetId;
  const inH = (h: number) => (Object.keys(A) as PlanetId[]).filter((p) => A[p].house === h);
  const occ = (h: number): Bi => { const ps = inH(h); return [ps.join(", ") || "no planet", ps.map((p) => pn(p)[1]).join(", ") || "ග්‍රහයෙකු නැත"]; };

  const linkText = (h: number): Bi => {
    const l = link(v, h);
    if (l.kind === "same") return bi(`The year's Lagna lord ${l.ll} also rules house ${h} — this matter is in your own hands this year.`, `වර්ෂ ලග්නාධිපති ${pn(l.ll)[1]} ම ${h} වැනි භාවයට ද අධිපතියි — මෙම වසරේ මෙම කාරණය ඔබේ අතේය.`);
    if (l.kind === "ithasala") return bi(`Ithasala: the Lagna lord ${l.ll} and the house lord ${l.hl} are applying by ${l.asp!.name[0]} (${l.asp!.orb.toFixed(1)}° orb) — in Tajika this means the matter comes to fulfilment this year${l.asp!.kind === "inimical" ? ", though with some struggle" : " smoothly"}.`, `ඉතසාල යෝගය: ලග්නාධිපති ${pn(l.ll)[1]} හා භාවාධිපති ${pn(l.hl)[1]} ${l.asp!.name[1]} මඟින් ළං වෙමින් සිටී (${l.asp!.orb.toFixed(1)}°) — තාජිකයේ මෙයින් අදහස් වන්නේ කාරණය මෙම වසරේ ඉටු වන බවයි${l.asp!.kind === "inimical" ? ", යම් අරගලයක් සමඟ" : " සුමටව"}.`);
    if (l.kind === "ishrafa") return bi(`Ishrafa: ${l.ll} and ${l.hl} are separating (${l.asp!.name[0]}) — the main chance in this matter has just passed; consolidate rather than start anew.`, `ඉශ්‍රාෆ යෝගය: ${pn(l.ll)[1]} හා ${pn(l.hl)[1]} වෙන් වෙමින් සිටී (${l.asp!.name[1]}) — මෙම කාරණයේ ප්‍රධාන අවස්ථාව දැන් පසු වී ඇත; අලුතින් ආරම්භ කිරීමට වඩා තහවුරු කරගන්න.`);
    return bi(`No Tajika aspect joins the Lagna lord ${l.ll} with the house lord ${l.hl} — no decisive event this year; results follow your effort.`, `ලග්නාධිපති ${pn(l.ll)[1]} හා භාවාධිපති ${pn(l.hl)[1]} අතර තාජික දෘෂ්ටියක් නැත — මෙම වසරේ තීරණාත්මක සිදුවීමක් නැත; ප්‍රතිඵල ඔබේ උත්සාහය අනුව.`);
  };
  const houseLine = (h: number): Bi => {
    const hl = SIGNS[(L + h - 1) % 12].lord as PlanetId;
    return bi(`House ${h} (${houseTheme(h)[0]}) holds ${occ(h)[0]}; its lord ${hl} is ${dig(A[hl].dignity)[0]} in house ${A[hl].house}.`, `${h} වැනි භාවය (${houseTheme(h)[1]}) — ${occ(h)[1]}; එහි අධිපති ${pn(hl)[1]} ${dig(A[hl].dignity)[1]}ව ${A[hl].house} භාවයේ.`);
  };
  const areaScore = (hs: number[]) => hs.reduce((s, h) => {
    const l = link(v, h), hl = SIGNS[(L + h - 1) % 12].lord as PlanetId;
    return s + (l.kind === "ithasala" ? (l.asp!.kind === "friendly" ? 1 : 0.5) : l.kind === "same" ? 0.5 : l.kind === "ishrafa" ? -0.25 : 0)
      + inH(h).filter((p) => BENEFICS.includes(p)).length * 0.5 - inH(h).filter((p) => MALEFICS.includes(p) && p !== "Sun").length * 0.5
      + (STRONG.includes(A[hl].dignity) ? 0.5 : WEAK.includes(A[hl].dignity) ? -0.5 : 0);
  }, 0);
  const area = (a: RArea, hs: number[], extra: Bi[] = []): AreaReading => ({ area: a, score: scoreOf(areaScore(hs), 1, -1), text: [...hs.flatMap((h) => [houseLine(h), linkText(h)]), ...extra], why: [] });
  const sah = (i: number): Bi => { const s = v.sahams[i], h = ((Math.floor(s.lon / 30) - L + 12) % 12) + 1; return bi(`${s.name[0]} saham falls in ${sn(Math.floor(s.lon / 30))[0]}, house ${h} of the year (${houseTheme(h)[0].split(",")[0].toLowerCase()}).`, `${s.name[1]} ${sn(Math.floor(s.lon / 30))[1]} හි, වසරේ ${h} වැනි භාවයේ (${houseTheme(h)[1].split(",")[0]}).`); };

  const areas: AreaReading[] = [
    { area: "personality", score: scoreOf(yearScore(v), 1, -0.5), why: [bi(`Varsha pravesha ${v.moment.toISOString().slice(0, 16).replace("T", " ")} UT, age ${v.age}.`, `වර්ෂ ප්‍රවේශය ${v.moment.toISOString().slice(0, 16).replace("T", " ")} UT, වයස ${v.age}.`)], text: [
      bi(`This year's Lagna is ${sn(L)[0]} and its lord ${ll} is ${dig(A[ll].dignity)[0]} in house ${A[ll].house} — the year's energy goes toward ${houseTheme(A[ll].house)[0].toLowerCase()}.`, `මෙම වසරේ ලග්නය ${sn(L)[1]}, එහි අධිපති ${pn(ll)[1]} ${dig(A[ll].dignity)[1]}ව ${A[ll].house} භාවයේ — වසරේ ශක්තිය ${houseTheme(A[ll].house)[1]} වෙත යයි.`),
      bi(`Muntha (the progressed point of the year) is in ${sn(v.munthaSign)[0]}, house ${v.munthaHouse}: ${MUNTHA_BEST.includes(v.munthaHouse) ? "one of the best places — success, recognition and gains" : MUNTHA_GOOD.includes(v.munthaHouse) ? "a favourable place — steady progress" : "a difficult place — go carefully with health, money and disputes"}.`, `මුන්තා (වසරේ ප්‍රගමන ලක්ෂ්‍යය) ${sn(v.munthaSign)[1]} හි, ${v.munthaHouse} වැනි භාවයේ: ${MUNTHA_BEST.includes(v.munthaHouse) ? "හොඳම ස්ථානයකි — සාර්ථකත්වය, පිළිගැනීම හා ලාභ" : MUNTHA_GOOD.includes(v.munthaHouse) ? "හිතකර ස්ථානයකි — ස්ථාවර දියුණුව" : "අපහසු ස්ථානයකි — සෞඛ්‍යය, මුදල් හා ආරවුල් ගැන ප්‍රවේශමෙන්"}.`),
      bi(`Office-bearers of the year: ${v.adhikaris.map((x) => `${x.role[0]} ${x.planet} (${dig(A[x.planet].dignity)[0]})`).join("; ")}. The strongest of them leads the year: ${PLANET_GIFT[v.adhikaris.slice().sort((a, b) => (STRONG.includes(A[b.planet].dignity) ? 1 : 0) - (STRONG.includes(A[a.planet].dignity) ? 1 : 0))[0].planet][0]}.`, `වසරේ නිලධාරීන්: ${v.adhikaris.map((x) => `${x.role[1]} ${pn(x.planet)[1]} (${dig(A[x.planet].dignity)[1]})`).join("; ")}. ඔවුන්ගෙන් ප්‍රබලතමයා වසර මෙහෙයවයි: ${PLANET_GIFT[v.adhikaris.slice().sort((a, b) => (STRONG.includes(A[b.planet].dignity) ? 1 : 0) - (STRONG.includes(A[a.planet].dignity) ? 1 : 0))[0].planet][1]}.`),
      sah(0),
    ] },
    area("career", [10], []),
    area("money", [2, 11], [sah(0)]),
    area("marriage", [7], [sah(2), bi(`Venus this year: ${dig(A.Venus.dignity)[0]} in house ${A.Venus.house}.`, `මෙම වසරේ සිකුරු: ${dig(A.Venus.dignity)[1]}ව ${A.Venus.house} භාවයේ.`)]),
    area("health", [6, 8], [bi("Tajika shows the year's tendencies only — please see a doctor for any health concern.", "තාජිකය වසරේ නැඹුරු පමණක් පෙන්වයි — ඕනෑම සෞඛ්‍ය ගැටලුවකට වෛද්‍යවරයෙකු හමුවන්න.")]),
    area("family", [4, 5], [bi(`Moon this year: ${dig(A.Moon.dignity)[0]} in house ${A.Moon.house}.`, `මෙම වසරේ සඳු: ${dig(A.Moon.dignity)[1]}ව ${A.Moon.house} භාවයේ.`)]),
    area("education", [9], [sah(1)]),
  ];
  // Health is inverted: Ithasala with the 6th/8th lord or malefics there is NOT good.
  const h = areas.find((a) => a.area === "health")!;
  h.score = scoreOf(-inH(6).concat(inH(8)).filter((p) => MALEFICS.includes(p)).length + (STRONG.includes(A[ll].dignity) ? 1 : 0) - (WEAK.includes(A[ll].dignity) ? 1 : 0), 1, -1);

  const birthYear = Number(natal.input.date.slice(0, 4));
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y <= birthYear) continue;
    const w = y === v.year ? v : varshaphal(natal, y);
    const wl = SIGNS[w.annual.lagna.sign].lord as PlanetId;
    const fulfils = [2, 5, 7, 9, 10, 11, 4].filter((hh) => link(w, hh).kind === "ithasala");
    timing.push({
      when: bi(`${y} (age ${w.age}) · Lagna ${SIGNS[w.annual.lagna.sign].sanskrit} · Muntha house ${w.munthaHouse}`, `${y} (වයස ${w.age}) · ලග්නය ${SIGNS[w.annual.lagna.sign].sinhala} · මුන්තා ${w.munthaHouse} භාවය`),
      text: bi(
        `Lagna lord ${wl} ${dig(w.annual.planets[wl].dignity)[0]} in house ${w.annual.planets[wl].house}. ${fulfils.length ? `Ithasala fulfils: ${fulfils.map((hh) => houseTheme(hh)[0].split(",")[0].toLowerCase()).join(", ")}.` : "No Ithasala with the main house lords."} Muntha ${MUNTHA_GOOD.includes(w.munthaHouse) ? "well placed" : "in a difficult house"}.`,
        `ලග්නාධිපති ${pn(wl)[1]} ${dig(w.annual.planets[wl].dignity)[1]}ව ${w.annual.planets[wl].house} භාවයේ. ${fulfils.length ? `ඉතසාලයෙන් ඉටු වන්නේ: ${fulfils.map((hh) => houseTheme(hh)[1].split(",")[0]).join(", ")}.` : "ප්‍රධාන භාවාධිපතීන් සමඟ ඉතසාලයක් නැත."} මුන්තා ${MUNTHA_GOOD.includes(w.munthaHouse) ? "හොඳින් පිහිටා ඇත" : "අපහසු භාවයක"}.`),
      score: scoreOf(yearScore(w), 1, -0.5), current: y === now, past: y < now,
    });
  }

  const mudCur = v.mudda.find((m) => m.end.getTime() > Date.now()) ?? v.mudda[0];
  const weak = v.adhikaris.map((x) => x.planet).filter((p, i, a) => a.indexOf(p) === i && WEAK.includes(A[p].dignity));
  return {
    id: "tajika",
    name: bi(`Tajika annual horoscope ${v.year}`, `තාජික වාර්ෂික කේන්දරය ${v.year}`),
    overview: [
      bi(`Tajika (Varshaphal) is the Indo-Persian annual chart of Neelakantha: a new chart is cast every year for the exact moment the Sun returns to its birth position. It describes the year from one birthday to the next — this reading covers the year that began ${v.moment.toISOString().slice(0, 10)} (age ${v.age}).`, `තාජික (වර්ෂඵල) යනු නීලකණ්ඨගේ ඉන්දු-පර්සියානු වාර්ෂික කේන්දරයයි: සෑම වසරකම රවි උපන් ස්ථානයට ආපසු පැමිණෙන නිශ්චිත මොහොතට නව කේන්දරයක් සාදයි. එය එක් උපන්දිනයක සිට ඊළඟ උපන්දිනය දක්වා වසර විස්තර කරයි — මෙම කියවීම ${v.moment.toISOString().slice(0, 10)} ආරම්භ වූ වසර (වයස ${v.age}) ආවරණය කරයි.`),
      bi(`In Tajika a matter is fulfilled when the year's Lagna lord forms an applying aspect (Ithasala) with the lord of that house; a separating aspect (Ishrafa) means the moment has passed. The Muntha shows where the year's attention moves.`, `තාජිකයේ කාරණයක් ඉටු වන්නේ වසරේ ලග්නාධිපති එම භාවයේ අධිපති සමඟ ළං වන දෘෂ්ටියක් (ඉතසාල) සාදන විටයි; වෙන් වන දෘෂ්ටියක් (ඉශ්‍රාෆ) යනු අවස්ථාව පසු වී ඇති බවයි. මුන්තා වසරේ අවධානය යන තැන පෙන්වයි.`),
    ],
    areas,
    timing,
    advice: [
      bi(`Within this year, the Mudda dasha now running is ${mudCur.lord} (${mudCur.start.toISOString().slice(0, 10)} – ${mudCur.end.toISOString().slice(0, 10)}): ${PLANET_GIFT[mudCur.lord][0]}.`, `මෙම වසර තුළ දැන් ගෙවෙන මුද්දා දශාව ${pn(mudCur.lord)[1]} (${mudCur.start.toISOString().slice(0, 10)} – ${mudCur.end.toISOString().slice(0, 10)}): ${PLANET_GIFT[mudCur.lord][1]}.`),
      bi("Begin important matters in the Mudda periods of benefics (Jupiter, Venus, Mercury, Moon) and of the strongest office-bearer.", "වැදගත් කටයුතු ශුභ ග්‍රහයින්ගේ (ගුරු, සිකුරු, බුධ, සඳු) හා ප්‍රබලතම නිලධාරියාගේ මුද්දා කාලවල ආරම්භ කරන්න."),
    ],
    remedies: [
      ...(MUNTHA_GOOD.includes(v.munthaHouse) ? [] : [planetRemedy(SIGNS[v.munthaSign].lord as PlanetId, bi("lord of the Muntha in a difficult house", "අපහසු භාවයක මුන්තාගේ අධිපති"))]),
      ...weak.map((p) => planetRemedy(p, bi("a weak office-bearer of the year", "වසරේ දුර්වල නිලධාරියෙක්"))),
      bi("On your birthday, the start of the Tajika year, visit the temple, offer flowers and light a lamp — a traditional way to begin the new year of life well.", "තාජික වසරේ ආරම්භය වන ඔබේ උපන්දිනයේ පන්සලට ගොස් මල් පූජා කර පහනක් දල්වන්න — නව ජීවන වසරක් යහපත්ව ආරම්භ කිරීමේ සාම්ප්‍රදායික ක්‍රමයකි."),
    ],
    method: bi("Tajika Neelakanthi: sidereal (Lahiri) solar return at the birth place; Muntha = natal Lagna + completed years; office-bearers; Tajika aspects with deeptamsha orbs, applying = Ithasala, separating = Ishrafa; Sahams with the add-30° rule; Mudda dasha of 360 days.", "තාජික නීලකණ්ඨී: උපන් ස්ථානයේ නිරයන රවි ආපසු පැමිණීම; මුන්තා; නිලධාරීන්; ඉතසාල/ඉශ්‍රාෆ; සහම්; මුද්දා දශාව."),
  };
}
