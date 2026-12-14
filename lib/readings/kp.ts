// Written reading for KP (Krishnamurti Paddhati) — built only from the KP chart: cuspal sub lords, the houses each
// planet signifies (its star lord's occupation/ownership + its own), the promise rules and the Vimshottari dasha/bhukti
// lords that switch the promises on.
import { NAKSHATRAS, SIGNS, type PlanetId } from "../astro/constants";
import { KP_EVENTS, kpPromise, type KpChart } from "../kp/engine";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";
import { PLANET_GIFT, houseTheme, planetRemedy, pn, sn } from "./vedicCommon";

const hs = (h: number[]) => h.join(", ") || "—";
const themes = (h: number[]): Bi => [h.map((x) => `${x} (${houseTheme(x)[0].split(",")[0].toLowerCase()})`).join("; "), h.map((x) => `${x} (${houseTheme(x)[1].split(",")[0]})`).join("; ")];
const yr = (d: Date) => d.getUTCFullYear();

export function kpReading(k: KpChart, now: number): SystemReading {
  const promise = kpPromise(k);
  const sig = (p: PlanetId) => k.planetHouses[p];
  const csl = (c: number) => k.cuspLords[c - 1].sub;
  const strongest = (h: number) => k.significators[h - 1].levels.find((l) => l.length) ?? [];
  const subs = k.dashas.flatMap((d) => d.sub.map((s) => ({ md: d.lord, ad: s.lord, start: s.start, end: s.end })));
  const fires = (good: number[], md: PlanetId, ad: PlanetId) => good.some((h) => sig(md).includes(h)) && good.filter((h) => sig(ad).includes(h)).length >= 2;
  const nowDate = new Date(Date.UTC(now, 6, 1));
  const nextWindows = (good: number[]) => subs.filter((s) => s.end > nowDate && fires(good, s.md, s.ad)).slice(0, 2);
  const winText = (good: number[]): Bi => {
    const w = nextWindows(good);
    return w.length
      ? bi(`Coming periods that switch it on: ${w.map((s) => `${s.md}–${s.ad} (${yr(s.start)}–${yr(s.end)})`).join(" and ")}.`, `එය ක්‍රියාත්මක කරන ඉදිරි කාල: ${w.map((s) => `${pn(s.md)[1]}–${pn(s.ad)[1]} (${yr(s.start)}–${yr(s.end)})`).join(" හා ")}.`)
      : bi("No dasha/bhukti in the next decades signifies these houses strongly — results come through steady effort rather than a single turning point.", "ඉදිරි දශක කිහිපයේ කිසිදු දශා/අන්තර් දශාවක් මෙම භාව ශක්තිමත්ව නියෝජනය නොකරයි — ප්‍රතිඵල එක් හැරවුම් ලක්ෂ්‍යයකින් නොව ස්ථාවර උත්සාහයෙන් ලැබේ.");
  };

  const eventArea = (area: RArea, id: string): AreaReading => {
    const e = promise.find((x) => x.id === id)!;
    const st = strongest(e.cusp);
    return {
      area,
      score: e.promised ? 1 : e.badHits.length > e.good.length ? -1 : 0,
      text: [
        bi(`In KP, ${e.name[0].toLowerCase()} is judged by the sub lord of cusp ${e.cusp}. Yours is ${e.sub}, which signifies houses ${themes(e.sig)[0]}.`, `කේ.පී. හි ${e.name[1]} විනිශ්චය කරන්නේ ${e.cusp} වැනි භාව කෝණයේ උප අධිපතියාගෙනි. ඔබේ එය ${pn(e.sub)[1]}, එය ${themes(e.sig)[1]} භාව නියෝජනය කරයි.`),
        e.promised
          ? bi(`It connects to the supporting houses ${hs(e.good)} (needed: ${hs(KP_EVENTS.find((x) => x.id === id)!.good)})${e.badHits.length ? `, with some resistance from ${hs(e.badHits)}` : ""} — so this is promised in your chart.`, `එය සහායක භාව ${hs(e.good)} (අවශ්‍ය: ${hs(KP_EVENTS.find((x) => x.id === id)!.good)}) සමඟ සම්බන්ධ වේ${e.badHits.length ? `, ${hs(e.badHits)} වෙතින් යම් බාධාවක් සමඟ` : ""} — එබැවින් මෙය ඔබේ කේන්දරයේ පොරොන්දු වී ඇත.`)
          : bi(`It connects to only ${e.good.length ? hs(e.good) : "none"} of the needed houses${e.badHits.length ? ` and to the opposing houses ${hs(e.badHits)}` : ""} — the chart does not clearly promise it: expect delay, a changed form, or the need for extra effort.`, `එය අවශ්‍ය භාවවලින් ${e.good.length ? hs(e.good) : "කිසිවක්"} පමණක් සමඟ සම්බන්ධ වේ${e.badHits.length ? ` හා විරුද්ධ භාව ${hs(e.badHits)} සමඟ` : ""} — කේන්දරය එය පැහැදිලිව පොරොන්දු නොකරයි: ප්‍රමාදයක්, වෙනස් ආකාරයක් හෝ අමතර උත්සාහයක් අවශ්‍ය විය හැක.`),
        bi(`${e.sub} as sub lord colours it with ${PLANET_GIFT[e.sub][0]}.`, `උප අධිපති ${pn(e.sub)[1]} එයට ${PLANET_GIFT[e.sub][1]} එක් කරයි.`),
        ...(st.length ? [bi(`Strongest significators of house ${e.cusp}: ${st.join(", ")}.`, `${e.cusp} වැනි භාවයේ ප්‍රබලම කාරකයින්: ${st.map((p) => pn(p)[1]).join(", ")}.`)] : []),
        winText(KP_EVENTS.find((x) => x.id === id)!.good),
      ],
      why: [bi(`Cusp ${e.cusp}: ${sn(Math.floor(k.cusps[e.cusp - 1] / 30))[0]}, star lord ${k.cuspLords[e.cusp - 1].star}, sub lord ${e.sub} → houses ${hs(e.sig)}.`, `${e.cusp} භාව කෝණය: ${sn(Math.floor(k.cusps[e.cusp - 1] / 30))[1]}, නැකත් අධිපති ${pn(k.cuspLords[e.cusp - 1].star)[1]}, උප අධිපති ${pn(e.sub)[1]} → භාව ${hs(e.sig)}.`)],
    };
  };

  // Personality: Lagna cusp and Moon.
  const lag = k.cuspLords[0], moon = k.planets.Moon.lords, asc = Math.floor(k.cusps[0] / 30);
  const s1 = sig(csl(1));
  const personality: AreaReading = {
    area: "personality", score: scoreOf([1, 5, 9, 11].filter((h) => s1.includes(h)).length - [6, 8, 12].filter((h) => s1.includes(h)).length, 2, -2),
    text: [
      bi(`Your Ascendant cusp is in ${sn(asc)[0]}, in the star of ${lag.star} and the sub of ${lag.sub}. In KP the sign shows the frame, the star lord the substance and the sub lord the final quality of your nature.`, `ඔබේ ලග්න කෝණය ${sn(asc)[1]} හි, ${pn(lag.star)[1]} නැකතේ හා ${pn(lag.sub)[1]} උපයේ පිහිටයි. කේ.පී. හි රාශිය රාමුව, නැකත් අධිපති අන්තර්ගතය හා උප අධිපති ඔබේ ස්වභාවයේ අවසාන ගුණය පෙන්වයි.`),
      bi(`Star lord ${lag.star} brings ${PLANET_GIFT[lag.star][0]}; sub lord ${lag.sub} adds ${PLANET_GIFT[lag.sub][0]}.`, `නැකත් අධිපති ${pn(lag.star)[1]} ${PLANET_GIFT[lag.star][1]} ගෙන එයි; උප අධිපති ${pn(lag.sub)[1]} ${PLANET_GIFT[lag.sub][1]} එක් කරයි.`),
      bi(`The 1st-cusp sub lord signifies houses ${themes(s1)[0]} — ${s1.some((h) => [6, 8, 12].includes(h)) && !s1.includes(11) ? "your energy goes into struggles and service; guard your health and rest well" : "your life energy flows toward growth and fulfilment"}.`, `1 වැනි කෝණයේ උප අධිපති ${themes(s1)[1]} භාව නියෝජනය කරයි — ${s1.some((h) => [6, 8, 12].includes(h)) && !s1.includes(11) ? "ඔබේ ශක්තිය අරගල හා සේවය වෙත යයි; සෞඛ්‍යය රැකගෙන හොඳින් විවේක ගන්න" : "ඔබේ ජීවන ශක්තිය වර්ධනය හා ඉටුවීම වෙත ගලා යයි"}.`),
      bi(`Your Moon is in ${NAKSHATRAS[moon.nakshatra].name} nakshatra, star lord ${moon.star}, sub lord ${moon.sub}: your mind works through ${PLANET_GIFT[moon.star][0]}.`, `ඔබේ සඳු ${NAKSHATRAS[moon.nakshatra].sinhala} නැකතේ, නැකත් අධිපති ${pn(moon.star)[1]}, උප අධිපති ${pn(moon.sub)[1]}: ඔබේ මනස ${PLANET_GIFT[moon.star][1]} හරහා ක්‍රියා කරයි.`),
    ],
    why: [bi(`1st cusp sub lord ${csl(1)} → houses ${hs(s1)}.`, `1 කෝණ උප අධිපති ${pn(csl(1))[1]} → භාව ${hs(s1)}.`)],
  };

  // Money: 2nd and 11th cusp sub lords.
  const s2 = sig(csl(2)), s11 = sig(csl(11));
  const gain = [2, 6, 11].filter((h) => s2.includes(h) || s11.includes(h)), loss = [5, 8, 12].filter((h) => s2.includes(h) || s11.includes(h));
  const money: AreaReading = {
    area: "money", score: scoreOf(gain.length - loss.length, 2, -1),
    text: [
      bi(`Wealth in KP: the 2nd cusp sub lord (${csl(2)}) and 11th cusp sub lord (${csl(11)}). Houses 2, 6 and 11 bring money in; 5, 8 and 12 take it out.`, `කේ.පී. හි ධනය: 2 වැනි කෝණයේ උප අධිපති (${pn(csl(2))[1]}) හා 11 වැනි කෝණයේ උප අධිපති (${pn(csl(11))[1]}). 2, 6 හා 11 භාව මුදල් ගෙන එයි; 5, 8 හා 12 එය පිටතට ගෙන යයි.`),
      bi(`They signify ${hs([...new Set([...s2, ...s11])].sort((a, b) => a - b))}: gain houses ${hs(gain)}, spending houses ${hs(loss)} — ${gain.length > loss.length ? "income tends to exceed spending; savings grow with discipline" : gain.length === loss.length ? "money comes and goes in balance; budget carefully" : "spending pressure is strong; avoid speculation and lending"}.`, `ඔවුන් ${hs([...new Set([...s2, ...s11])].sort((a, b) => a - b))} නියෝජනය කරයි: ලාභ භාව ${hs(gain)}, වියදම් භාව ${hs(loss)} — ${gain.length > loss.length ? "ආදායම වියදමට වඩා වැඩි වීමට නැඹුරුයි; විනයෙන් ඉතුරුම් වැඩේ" : gain.length === loss.length ? "මුදල් සමතුලිතව පැමිණ යයි; ප්‍රවේශමෙන් අයවැය කරන්න" : "වියදම් පීඩනය ප්‍රබලයි; සූදුව හා ණය දීම වළක්වන්න"}.`),
      winText([2, 6, 11]),
    ],
    why: [bi(`2nd CSL ${csl(2)} → ${hs(s2)}; 11th CSL ${csl(11)} → ${hs(s11)}.`, `2 CSL ${pn(csl(2))[1]} → ${hs(s2)}; 11 CSL ${pn(csl(11))[1]} → ${hs(s11)}.`)],
  };

  // Health: 1st and 6th cusp sub lords.
  const s6 = sig(csl(6));
  const ill = [6, 8, 12].filter((h) => s1.includes(h)).length, cure = [1, 5, 11].filter((h) => s1.includes(h) || s6.includes(h)).length;
  const health: AreaReading = {
    area: "health", score: scoreOf(cure - ill, 1, -2),
    text: [
      bi(`Health in KP: if the 1st cusp sub lord signifies 6, 8 or 12 the body is prone to illness; 1, 5 and 11 bring recovery. Your 1st CSL ${csl(1)} signifies ${hs(s1)}; your 6th CSL ${csl(6)} signifies ${hs(s6)}.`, `කේ.පී. හි සෞඛ්‍යය: 1 වැනි කෝණයේ උප අධිපති 6, 8 හෝ 12 නියෝජනය කරයි නම් ශරීරය රෝගවලට ගොදුරු වේ; 1, 5 හා 11 සුවය ගෙන එයි. ඔබේ 1 CSL ${pn(csl(1))[1]} ${hs(s1)} ද, 6 CSL ${pn(csl(6))[1]} ${hs(s6)} ද නියෝජනය කරයි.`),
      bi(ill >= 2 ? "Several illness houses are active — regular check-ups, good sleep and a steady routine matter for you." : cure > ill ? "Recovery houses are stronger — you bounce back well from illness." : "Health is average — sensible habits keep it steady.", ill >= 2 ? "රෝග භාව කිහිපයක් ක්‍රියාත්මකයි — නිතිපතා වෛද්‍ය පරීක්ෂණ, හොඳ නින්ද හා ස්ථාවර චර්යාවක් ඔබට වැදගත්." : cure > ill ? "සුව වීමේ භාව ප්‍රබලයි — ඔබ රෝගවලින් හොඳින් යථා තත්ත්වයට පත් වේ." : "සෞඛ්‍යය සාමාන්‍යයි — සාධාරණ පුරුදු එය ස්ථාවරව තබයි."),
      bi("This is an astrological tendency only — please see a doctor for any health concern.", "මෙය ජ්‍යොතිෂ නැඹුරුවක් පමණි — ඕනෑම සෞඛ්‍ය ගැටලුවකට වෛද්‍යවරයෙකු හමුවන්න."),
    ],
    why: [bi(`1st CSL ${csl(1)} → ${hs(s1)}; 6th CSL ${csl(6)} → ${hs(s6)}.`, `1 CSL → ${hs(s1)}; 6 CSL → ${hs(s6)}.`)],
  };

  // Family: children and property promises together.
  const ch = eventArea("family", "children"), pr = promise.find((x) => x.id === "property")!;
  ch.text.push(bi(`House and property (4th cusp sub lord ${pr.sub}, signifying ${hs(pr.sig)}): ${pr.promised ? "promised — owning land or a home is indicated" : "not clearly promised — property comes with effort or later in life"}.`, `නිවස හා දේපළ (4 වැනි කෝණයේ උප අධිපති ${pn(pr.sub)[1]}, ${hs(pr.sig)} නියෝජනය): ${pr.promised ? "පොරොන්දු වී ඇත — ඉඩමක් හෝ නිවසක් හිමි වීම පෙනේ" : "පැහැදිලිව පොරොන්දු නොවේ — දේපළ උත්සාහයෙන් හෝ පසු කාලයේ ලැබේ"}.`));
  ch.score = scoreOf(ch.score + (pr.promised ? 1 : 0), 1, -1);

  // Spiritual: 12th cusp.
  const s12 = sig(csl(12));
  const spiritual: AreaReading = {
    area: "spiritual", score: 0,
    text: [
      bi(`The 12th cusp sub lord ${csl(12)} signifies ${hs(s12)}. ${s12.includes(12) && (s12.includes(5) || s12.includes(9)) ? "Houses 5, 9 and 12 together show a natural pull toward meditation, pilgrimage and inner peace." : s12.includes(12) ? "The 12th is active — rest, retreat and charity bring you peace." : "The 12th is quiet — spiritual life grows through regular practice more than sudden calls."}`, `12 වැනි කෝණයේ උප අධිපති ${pn(csl(12))[1]} ${hs(s12)} නියෝජනය කරයි. ${s12.includes(12) && (s12.includes(5) || s12.includes(9)) ? "5, 9 හා 12 භාව එකට භාවනාව, වන්දනා ගමන් හා අභ්‍යන්තර සාමය වෙත ස්වාභාවික ඇදීමක් පෙන්වයි." : s12.includes(12) ? "12 වැන්න ක්‍රියාත්මකයි — විවේකය, හුදෙකලාව හා දානය ඔබට සාමය ගෙන එයි." : "12 වැන්න නිහඬයි — ආධ්‍යාත්මික ජීවිතය හදිසි ඇමතුම්වලට වඩා නිතිපතා පුහුණුවෙන් වැඩේ."}`),
      bi(`Ketu, the planet of detachment, signifies houses ${hs(sig("Ketu"))}.`, `නොඇලීමේ ග්‍රහයා වන කේතු ${hs(sig("Ketu"))} භාව නියෝජනය කරයි.`),
    ],
    why: [],
  };

  const areas: AreaReading[] = [personality, eventArea("career", "career"), money, eventArea("marriage", "marriage"), health, ch, eventArea("education", "education"), eventArea("foreign", "foreign"), spiritual];

  // Timing: the dasha/bhukti running in the middle of each year, and which promises it switches on.
  const birthYear = k.utc.getUTCFullYear();
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < birthYear) continue;
    const d = new Date(Date.UTC(y, 6, 1));
    const s = subs.find((x) => x.start <= d && x.end > d);
    if (!s) continue;
    const on = promise.filter((e) => fires(KP_EVENTS.find((x) => x.id === e.id)!.good, s.md, s.ad));
    const adSig = sig(s.ad);
    const hard = adSig.filter((h) => [8, 12].includes(h)).length >= 1 && !adSig.includes(11);
    timing.push({
      when: bi(`${y} · ${s.md} dasha – ${s.ad} bhukti`, `${y} · ${pn(s.md)[1]} දශා – ${pn(s.ad)[1]} අන්තර් දශා`),
      text: bi(
        `${s.ad} bhukti (${yr(s.start)}–${yr(s.end)}) signifies houses ${hs(adSig)}. ${on.length ? `It switches on: ${on.map((e) => `${e.name[0]}${e.promised ? "" : " (attempts, not fully promised)"}`).join(", ")}.` : "No major event is switched on — a year for steady work."}${hard ? " Houses 8/12 are active without 11 — watch expenses and health." : ""}`,
        `${pn(s.ad)[1]} අන්තර් දශාව (${yr(s.start)}–${yr(s.end)}) ${hs(adSig)} භාව නියෝජනය කරයි. ${on.length ? `එය ක්‍රියාත්මක කරන්නේ: ${on.map((e) => `${e.name[1]}${e.promised ? "" : " (උත්සාහ, සම්පූර්ණයෙන් පොරොන්දු නොවේ)"}`).join(", ")}.` : "විශාල සිදුවීමක් ක්‍රියාත්මක නොවේ — ස්ථාවර වැඩ සඳහා වසරකි."}${hard ? " 11 නැතිව 8/12 භාව ක්‍රියාත්මකයි — වියදම් හා සෞඛ්‍යය ගැන සැලකිලිමත් වන්න." : ""}`),
      score: scoreOf(on.filter((e) => e.promised).length - (hard ? 1 : 0), 1, -1), current: y === now, past: y < now,
    });
  }

  const cur = subs.find((x) => x.start <= nowDate && x.end > nowDate);
  const weak = [...new Set(promise.filter((e) => !e.promised).map((e) => e.sub))].slice(0, 2);
  const curHard = cur && sig(cur.ad).some((h) => [8, 12].includes(h)) && !sig(cur.ad).includes(11);
  return {
    id: "kp",
    name: bi("KP astrology (Krishnamurti Paddhati)", "කේ.පී. ජ්‍යොතිෂය (ක්‍රිෂ්ණමූර්ති පද්ධතිය)"),
    overview: [
      bi(`KP is Prof. K. S. Krishnamurti's stellar system. It asks three questions for every matter: is it promised (the sub lord of the house cusp), when will it happen (the dasha and bhukti lords that signify the right houses), and is now the time (the ruling planets of the moment).`, `කේ.පී. යනු මහාචාර්ය කේ. එස්. ක්‍රිෂ්ණමූර්තිගේ නැකත් පද්ධතියයි. එය සෑම කාරණයක් සඳහාම ප්‍රශ්න තුනක් අසයි: එය පොරොන්දු වී තිබේද (භාව කෝණයේ උප අධිපති), එය කවදා සිදු වේද (නිවැරදි භාව නියෝජනය කරන දශා හා අන්තර් දශා අධිපතීන්), හා දැන් එම කාලයද (මොහොතේ පාලක ග්‍රහයින්).`),
      bi(`Your chart: Ascendant ${sn(asc)[0]} (star ${lag.star}, sub ${lag.sub}); Moon in ${NAKSHATRAS[moon.nakshatra].name}. ${promise.filter((e) => e.promised).length} of ${promise.length} main life events are clearly promised: ${promise.filter((e) => e.promised).map((e) => e.name[0]).join(", ") || "none"}.${cur ? ` You are now in ${cur.md} dasha, ${cur.ad} bhukti (until ${yr(cur.end)}).` : ""}`, `ඔබේ කේන්දරය: ලග්නය ${sn(asc)[1]} (නැකත ${pn(lag.star)[1]}, උප ${pn(lag.sub)[1]}); සඳු ${NAKSHATRAS[moon.nakshatra].sinhala} නැකතේ. ප්‍රධාන සිදුවීම් ${promise.length} න් ${promise.filter((e) => e.promised).length} ක් පැහැදිලිව පොරොන්දු වී ඇත: ${promise.filter((e) => e.promised).map((e) => e.name[1]).join(", ") || "කිසිවක් නැත"}.${cur ? ` ඔබ දැන් ${pn(cur.md)[1]} දශාවේ, ${pn(cur.ad)[1]} අන්තර් දශාවේ (${yr(cur.end)} දක්වා).` : ""}`),
    ],
    areas,
    timing,
    advice: [
      ...(cur ? [bi(`Current ${cur.ad} bhukti signifies ${hs(sig(cur.ad))}: put your energy into ${houseTheme(sig(cur.ad).find((h) => [2, 6, 10, 11, 5, 9].includes(h)) ?? sig(cur.ad)[0] ?? 1)[0].split(",")[0].toLowerCase()}.`, `වත්මන් ${pn(cur.ad)[1]} අන්තර් දශාව ${hs(sig(cur.ad))} නියෝජනය කරයි: ඔබේ ශක්තිය ${houseTheme(sig(cur.ad).find((h) => [2, 6, 10, 11, 5, 9].includes(h)) ?? sig(cur.ad)[0] ?? 1)[1].split(",")[0]} වෙත යොමු කරන්න.`)] : []),
      bi("Before an important step, check the ruling planets shown on this page: when they match the dasha/bhukti lords of the matter, the time is ripe.", "වැදගත් පියවරකට පෙර මෙම පිටුවේ පෙන්වන පාලක ග්‍රහයින් බලන්න: ඔවුන් එම කාරණයේ දශා/අන්තර් දශා අධිපතීන් සමඟ ගැළපෙන විට කාලය සුදුසුය."),
    ],
    remedies: [
      ...(curHard && cur ? [planetRemedy(cur.ad, bi("current bhukti lord touching houses 8/12", "8/12 භාව ස්පර්ශ කරන වත්මන් අන්තර් දශා අධිපති"))] : []),
      ...weak.map((p) => planetRemedy(p, bi("sub lord of a matter that is not clearly promised", "පැහැදිලිව පොරොන්දු නොවූ කාරණයක උප අධිපති"))),
      bi("KP itself relies on correct timing more than on remedies: act in the favourable bhuktis, and use the quieter ones to prepare.", "කේ.පී. පිළියම්වලට වඩා නිවැරදි කාලය මත රඳා පවතී: හිතකර අන්තර් දශාවල ක්‍රියා කරන්න, නිහඬ ඒවා සූදානම් වීමට යොදාගන්න."),
    ],
    method: bi("KP ayanamsa (Krishnamurti epoch), Placidus cusps, star/sub lords by Vimshottari proportions; a planet signifies its star lord's occupied and owned houses plus its own; promise = cusp sub lord signifying ≥2 needed houses more than opposing ones; Vimshottari dasha from the KP Moon; an event is switched on when the dasha lord signifies a needed house and the bhukti lord ≥2.", "කේ.පී. අයනාංශය, ප්ලැසිඩස් කෝණ, විම්ශෝත්තරී අනුපාතයෙන් නැකත්/උප අධිපතීන්; පොරොන්දුව = කෝණ උප අධිපති අවශ්‍ය භාව ≥2 නියෝජනය; KP සඳුගෙන් විම්ශෝත්තරී දශාව."),
  };
}
