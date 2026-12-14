// Written reading for Kerala Jyothisham — built on the Kerala tools: Shadbala (planet strength in rupas),
// Sarvashtakavarga bindus per house, Vimshottari dasha with Dasha Sandhi, Ashtakavarga-weighted Gochara of
// Jupiter and Saturn, and Kerala parihara (vazhipadu) for the weak planets.
import { SIGNS, type PlanetId } from "../astro/constants";
import { siderealLongitude, type Chart } from "../astro/engine";
import { ashtakavarga, transitBindus, type AvPlanet } from "../astro/ashtakavarga";
import { shadbala, type SbPlanet } from "../astro/shadbala";
import { KERALA_GENERAL, KERALA_PARIHARA } from "../astro/remediesKerala";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";
import { PLANET_GIFT, houseTheme, pn, sn } from "./vedicCommon";

const SB: SbPlanet[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const savWord = (n: number): Bi => (n >= 30 ? ["very strong", "ඉතා ප්‍රබල"] : n >= 28 ? ["strong", "ප්‍රබල"] : n >= 25 ? ["average", "සාමාන්‍ය"] : ["weak", "දුර්වල"]);

export function keralaReading(chart: Chart, now: number): SystemReading {
  const sb = shadbala(chart), av = ashtakavarga(chart);
  const L = chart.lagna.sign, P = chart.planets;
  const ratio = (p: PlanetId): number => (SB.includes(p as SbPlanet) ? sb.find((r) => r.id === p)!.ratio : ratio(SIGNS[P[p].sign].lord as PlanetId));
  const strongWord = (p: PlanetId): Bi => { const r = ratio(p); return r >= 1.3 ? ["very strong", "ඉතා ප්‍රබල"] : r >= 1 ? ["strong enough", "ප්‍රමාණවත් ලෙස ප්‍රබල"] : r >= 0.8 ? ["a little weak", "මඳක් දුර්වල"] : ["weak", "දුර්වල"]; };
  const signOfHouse = (h: number) => (L + h - 1) % 12;
  const lordOf = (h: number) => SIGNS[signOfHouse(h)].lord as PlanetId;
  const sav = (h: number) => av.sav[signOfHouse(h)];

  const houseLines = (h: number): Bi[] => {
    const lord = lordOf(h), occ = (Object.keys(P) as PlanetId[]).filter((p) => P[p].house === h);
    return [
      bi(`House ${h} (${houseTheme(h)[0]}) is ${sn(signOfHouse(h))[0]} with ${sav(h)} Ashtakavarga bindus — ${savWord(sav(h))[0]} (28 or more is good).${occ.length ? ` It holds ${occ.join(", ")}.` : ""}`, `${h} වැනි භාවය (${houseTheme(h)[1]}) ${sn(signOfHouse(h))[1]} — අෂ්ටකවර්ග බින්දු ${sav(h)} — ${savWord(sav(h))[1]} (28 හෝ වැඩි හොඳයි).${occ.length ? ` එහි ${occ.map((p) => pn(p)[1]).join(", ")} සිටී.` : ""}`),
      bi(`Its lord ${lord} has ${Math.round(ratio(lord) * 100)}% of its required Shadbala — ${strongWord(lord)[0]}, and sits in house ${P[lord].house}.`, `එහි අධිපති ${pn(lord)[1]} අවශ්‍ය ෂඩ්බලයෙන් ${Math.round(ratio(lord) * 100)}% — ${strongWord(lord)[1]}, ${P[lord].house} භාවයේ සිටී.`),
    ];
  };
  const score = (hs: number[], karaka?: PlanetId) => scoreOf(hs.reduce((s, h) => s + (sav(h) >= 28 ? 1 : sav(h) < 25 ? -1 : 0) + (ratio(lordOf(h)) >= 1 ? 0.5 : -0.5), 0) / hs.length + (karaka ? (ratio(karaka) >= 1 ? 0.5 : -0.5) : 0), 0.9, -0.9);
  const karakaLine = (p: PlanetId, role: Bi): Bi => bi(`${p}, the natural significator of ${role[0]}, has ${Math.round(ratio(p) * 100)}% Shadbala — ${strongWord(p)[0]}.`, `${role[1]} ස්වාභාවික කාරකයා වන ${pn(p)[1]} ෂඩ්බලය ${Math.round(ratio(p) * 100)}% — ${strongWord(p)[1]}.`);
  const area = (a: RArea, hs: number[], karaka: PlanetId | undefined, role: Bi | undefined, extra: Bi[] = []): AreaReading => ({ area: a, score: score(hs, karaka), text: [...hs.flatMap(houseLines), ...(karaka && role ? [karakaLine(karaka, role)] : []), ...extra], why: [] });

  const ranked = [...sb].sort((a, b) => b.ratio - a.ratio);
  const best = ranked[0].id as PlanetId, worst = ranked.at(-1)!.id as PlanetId;
  const ll = lordOf(1);
  const gainVsLoss = sav(11) - sav(12);
  const areas: AreaReading[] = [
    { area: "personality", score: score([1], ll), why: [bi(`Total Sarvashtakavarga ${av.sav.reduce((a, b) => a + b, 0)} (always 337).`, `මුළු සර්වාෂ්ටකවර්ගය ${av.sav.reduce((a, b) => a + b, 0)}.`)], text: [
      ...houseLines(1),
      bi(`Your strongest planet by Shadbala is ${best} (${Math.round(ranked[0].ratio * 100)}%): ${PLANET_GIFT[best][0]} come most naturally to you. The weakest is ${worst} (${Math.round(ranked.at(-1)!.ratio * 100)}%) — its matters need care and parihara.`, `ෂඩ්බලය අනුව ඔබේ ප්‍රබලතම ග්‍රහයා ${pn(best)[1]} (${Math.round(ranked[0].ratio * 100)}%): ${PLANET_GIFT[best][1]} ඔබට ස්වාභාවිකව ලැබේ. දුර්වලතමයා ${pn(worst)[1]} (${Math.round(ranked.at(-1)!.ratio * 100)}%) — එහි කාරණාවලට සැලකිල්ල හා පරිහාර අවශ්‍යයි.`),
      bi(`The strongest house of your chart is house ${av.sav.map((v, s) => [v, ((s - L + 12) % 12) + 1]).sort((a, b) => b[0] - a[0])[0][1]} (${houseTheme(av.sav.map((v, s) => [v, ((s - L + 12) % 12) + 1]).sort((a, b) => b[0] - a[0])[0][1])[0].split(",")[0].toLowerCase()}) — the area of life where effort pays off best.`, `ඔබේ කේන්දරයේ ප්‍රබලතම භාවය ${av.sav.map((v, s) => [v, ((s - L + 12) % 12) + 1]).sort((a, b) => b[0] - a[0])[0][1]} වැන්න (${houseTheme(av.sav.map((v, s) => [v, ((s - L + 12) % 12) + 1]).sort((a, b) => b[0] - a[0])[0][1])[1].split(",")[0]}) — උත්සාහයට හොඳම ප්‍රතිඵල ලැබෙන ජීවිතයේ අංශයයි.`),
    ] },
    area("career", [10], "Sun", ["status and career", "තත්ත්වය හා වෘත්තිය"]),
    area("money", [2, 11], "Jupiter", ["wealth", "ධනය"], [bi(`Ashtakavarga rule: the 11th house has ${sav(11)} bindus and the 12th ${sav(12)} — ${gainVsLoss > 0 ? "income tends to exceed expenses" : gainVsLoss === 0 ? "income and expenses balance" : "expenses tend to exceed income; budget carefully"}.`, `අෂ්ටකවර්ග නීතිය: 11 වැනි භාවයේ බින්දු ${sav(11)}, 12 වැන්නේ ${sav(12)} — ${gainVsLoss > 0 ? "ආදායම වියදමට වඩා වැඩි වීමට නැඹුරුයි" : gainVsLoss === 0 ? "ආදායම හා වියදම සමබරයි" : "වියදම ආදායමට වඩා වැඩි වීමට නැඹුරුයි; ප්‍රවේශමෙන් අයවැය කරන්න"}.`)]),
    area("marriage", [7], "Venus", ["marriage", "විවාහය"]),
    area("health", [1, 6], "Sun", ["vitality", "ජීවශක්තිය"], [bi("Shadbala and bindus show tendencies only — please see a doctor for any health concern.", "ෂඩ්බලය හා බින්දු නැඹුරු පමණක් පෙන්වයි — ඕනෑම සෞඛ්‍ය ගැටලුවකට වෛද්‍යවරයෙකු හමුවන්න.")]),
    area("family", [4, 5], "Jupiter", ["children", "දරුවන්"], [karakaLine("Moon", ["the mother and home", "මව හා නිවස"])]),
    area("education", [4, 9], "Mercury", ["learning", "ඉගෙනීම"]),
    area("foreign", [9, 12], undefined, undefined, [bi(`Rahu, who pulls toward foreign lands, is in house ${P.Rahu.house}; its dispositor ${SIGNS[P.Rahu.sign].lord} is ${strongWord(SIGNS[P.Rahu.sign].lord as PlanetId)[0]}.`, `විදේශ කරා අදින රාහු ${P.Rahu.house} භාවයේ; එහි රාශි අධිපති ${pn(SIGNS[P.Rahu.sign].lord as PlanetId)[1]} ${strongWord(SIGNS[P.Rahu.sign].lord as PlanetId)[1]}.`)]),
  ];

  // Timing: dasha–bhukti of each year, its lords' Shadbala, Dasha Sandhi, and Jupiter/Saturn Gochara by bindus.
  const birthYear = chart.utc.getUTCFullYear();
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < birthYear) continue;
    const d = new Date(Date.UTC(y, 6, 1));
    const md = chart.dashas.find((x) => x.start <= d && x.end > d);
    const ad = md?.sub.find((x) => x.start <= d && x.end > d);
    if (!md || !ad) continue;
    const idx = chart.dashas.indexOf(md);
    const sandhi = (md.end.getTime() - d.getTime() < 182 * 864e5 && !!chart.dashas[idx + 1]) || (d.getTime() - md.start.getTime() < 182 * 864e5 && idx > 0);
    const g = (p: AvPlanet) => { const s = Math.floor(siderealLongitude(p, d) / 30); return { s, ...transitBindus(av, p, s) }; };
    const ju = g("Jupiter"), sa = g("Saturn");
    const sc = (ratio(md.lord) >= 1 ? 0.5 : -0.5) + (ratio(ad.lord) >= 1 ? 0.5 : -0.5) + (ju.quality === "good" ? 0.5 : ju.quality === "weak" ? -0.25 : 0) + (sa.quality === "good" ? 0.5 : sa.quality === "weak" ? -0.5 : 0) - (sandhi ? 0.5 : 0);
    timing.push({
      when: bi(`${y} · ${md.lord}–${ad.lord}${sandhi ? " · Dasha Sandhi" : ""}`, `${y} · ${pn(md.lord)[1]}–${pn(ad.lord)[1]}${sandhi ? " · දශා සන්ධිය" : ""}`),
      text: bi(
        `${md.lord} dasha (${strongWord(md.lord)[0]}), ${ad.lord} bhukti (${strongWord(ad.lord)[0]}): ${PLANET_GIFT[ad.lord][0]}. Jupiter transits ${SIGNS[ju.s].sanskrit} with ${ju.own} of its own bindus (${ju.quality}); Saturn transits ${SIGNS[sa.s].sanskrit} with ${sa.own} (${sa.quality}).${sandhi ? " Junction of two dashas — avoid big risks." : ""}`,
        `${pn(md.lord)[1]} දශාව (${strongWord(md.lord)[1]}), ${pn(ad.lord)[1]} අන්තර් දශාව (${strongWord(ad.lord)[1]}): ${PLANET_GIFT[ad.lord][1]}. ගුරු ${SIGNS[ju.s].sinhala} හරහා ස්වකීය බින්දු ${ju.own} සමඟ (${ju.quality === "good" ? "හොඳ" : ju.quality === "medium" ? "මධ්‍යම" : "දුර්වල"}); සෙනසුරු ${SIGNS[sa.s].sinhala} හරහා ${sa.own} සමඟ (${sa.quality === "good" ? "හොඳ" : sa.quality === "medium" ? "මධ්‍යම" : "දුර්වල"}).${sandhi ? " දශා දෙකක සන්ධිය — විශාල අවදානම් වළක්වන්න." : ""}`),
      score: scoreOf(sc, 0.75, -0.75), current: y === now, past: y < now,
    });
  }

  const weakPlanets = sb.filter((r) => r.ratio < 1).sort((a, b) => a.ratio - b.ratio).slice(0, 3).map((r) => r.id as PlanetId);
  const nowD = new Date(Date.UTC(now, 6, 1));
  const curMd = chart.dashas.find((x) => x.start <= nowD && x.end > nowD);
  const forPlanets = [...new Set([...weakPlanets, ...(curMd && ratio(curMd.lord) < 1 ? [curMd.lord] : [])])];
  const general = KERALA_GENERAL.filter((g, i) => (i === 0 && areas.find((a) => a.area === "health")!.score < 0) || (i === 3 && areas.find((a) => a.area === "marriage")!.score < 0) || (i === 4 && areas.find((a) => a.area === "family")!.score < 0) || (i === 5 && [1, 5, 7].includes(P.Rahu.house)));
  return {
    id: "kerala",
    name: bi("Kerala Jyothisham", "කේරළ ජ්‍යොතිෂය"),
    overview: [
      bi(`The Kerala tradition judges a chart by strength: Shadbala measures how much power each planet has to give results (100% = the classical minimum), and Ashtakavarga counts the auspicious points (bindus) each house receives from the planets and the Lagna. A strong house with a strong lord delivers; a weak one needs effort and parihara.`, `කේරළ සම්ප්‍රදාය කේන්දරය ශක්තිය අනුව විනිශ්චය කරයි: ෂඩ්බලය එක් එක් ග්‍රහයාට ප්‍රතිඵල දීමට ඇති බලය මනියි (100% = සම්භාව්‍ය අවමය), අෂ්ටකවර්ගය එක් එක් භාවයට ග්‍රහයින්ගෙන් හා ලග්නයෙන් ලැබෙන ශුභ ලකුණු (බින්දු) ගණනය කරයි. ප්‍රබල අධිපතියෙකු සහිත ප්‍රබල භාවයක් ප්‍රතිඵල දෙයි; දුර්වල එකකට උත්සාහය හා පරිහාර අවශ්‍යයි.`),
      bi(`Lagnam ${sn(L)[0]}, lagna lord ${ll} at ${Math.round(ratio(ll) * 100)}% strength. ${weakPlanets.length ? `Planets below required strength: ${weakPlanets.join(", ")}.` : "Every planet meets its required strength — a well-supported chart."}`, `ලග්නය ${sn(L)[1]}, ලග්නාධිපති ${pn(ll)[1]} ශක්තිය ${Math.round(ratio(ll) * 100)}%. ${weakPlanets.length ? `අවශ්‍ය ශක්තියට අඩු ග්‍රහයින්: ${weakPlanets.map((p) => pn(p)[1]).join(", ")}.` : "සියලු ග්‍රහයින් අවශ්‍ය ශක්තිය සපුරයි — හොඳින් සහාය ලත් කේන්දරයකි."}`),
    ],
    areas,
    timing,
    advice: [
      bi(`Lean on your strongest planet ${best}: work, people and places connected with ${PLANET_GIFT[best][0]} bring you the quickest results.`, `ඔබේ ප්‍රබලතම ග්‍රහයා ${pn(best)[1]} මත රඳා සිටින්න: ${PLANET_GIFT[best][1]} සමඟ සම්බන්ධ වැඩ, පුද්ගලයින් හා ස්ථාන ඉක්මන් ප්‍රතිඵල ගෙන එයි.`),
      bi("Kerala astrologers time big steps for years when Jupiter and Saturn transit signs where they have 5 or more of their own bindus (shown in the timeline).", "කේරළ ජ්‍යොතිෂවේදීන් විශාල පියවර ගුරු හා සෙනසුරු ස්වකීය බින්දු 5 හෝ වැඩි රාශි හරහා ගමන් කරන වසරවලට යොදයි (කාල රේඛාවේ පෙන්වා ඇත)."),
    ],
    remedies: [
      ...forPlanets.map((p) => { const r = KERALA_PARIHARA[p]; return bi(`${p} (${Math.round(ratio(p) * 100)}% strength): worship ${r.deity[0]}; vazhipadu — ${r.vazhipadu[0]}; prayer: ${r.prayer}; known temple: ${r.temple}.`, `${pn(p)[1]} (ශක්තිය ${Math.round(ratio(p) * 100)}%): ${r.deity[1]} වන්දනා කරන්න; වඩිපාඩු — ${r.vazhipadu[1]}; ප්‍රාර්ථනාව: ${r.prayer}; ප්‍රසිද්ධ දේවාලය: ${r.temple}.`); }),
      ...general.map((g) => bi(`${g.when[0]}: ${g.what[0]}`, `${g.when[1]}: ${g.what[1]}`)),
      ...(forPlanets.length || general.length ? [] : [bi("No special parihara is needed; regular temple visits and charity keep the chart's strength flowing.", "විශේෂ පරිහාරයක් අවශ්‍ය නැත; නිතිපතා දේවාල වන්දනාව හා දානය කේන්දරයේ ශක්තිය ගලා යාමට උපකාරී වේ.")]),
    ],
    method: bi("Lahiri sidereal chart; Shadbala in rupas against the classical minimum per planet (Rahu/Ketu judged by their sign lord); Sarvashtakavarga by sign (≥28 strong, <25 weak); 11th vs 12th bindus for gain/expense; Vimshottari dasha with Dasha Sandhi (±6 months); Jupiter/Saturn Gochara by own Bhinnashtakavarga bindus (≥5 good); Kerala parihara for planets below required strength.", "ලාහිරි නිරයන කේන්දරය; ෂඩ්බලය; සර්වාෂ්ටකවර්ගය (≥28 ප්‍රබල); දශා සන්ධිය; බින්දු අනුව ගුරු/සෙනසුරු ගෝචරය; කේරළ පරිහාර."),
  };
}
