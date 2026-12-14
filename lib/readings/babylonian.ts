// Written reading for Babylonian astrology — planets as stars of the gods, visibility, signs, eclipses.
// Interpretations follow the general principles of the omen series (Jupiter/Marduk and Venus/Ištar favourable,
// Mars/Nergal and Saturn difficult, eclipses as warnings, visible = active); no specific tablet is quoted.
import type { P7 } from "../hellenistic/engine";
import { BAB_SIGNS, GODS, eclipses, sidereal, type BabylonianChart } from "../babylonian/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const P_SI: Record<P7, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

export function babylonianReading(c: BabylonianChart, now: number): SystemReading {
  const P = Object.fromEntries(c.planets.map((p) => [p.id, p])) as Record<P7, BabylonianChart["planets"][number]>;
  const S = (s: number): Bi => [`${BAB_SIGNS[s].akk} (${BAB_SIGNS[s].en})`, `${BAB_SIGNS[s].akk} (${BAB_SIGNS[s].si})`];
  const star = (p: P7): Bi => {
    const x = P[p], g = GODS[p];
    const vis: Bi = p === "Sun" || p === "Moon" ? ["", ""] : x.visible ? [`, visible as a ${x.morning ? "morning" : "evening"} star`, `, ${x.morning ? "උදෑසන" : "සවස"} තාරකාවක් ලෙස දෘශ්‍යමානයි`] : [", hidden in the Sun's light (invisible)", ", ඉරුගේ ආලෝකයේ සැඟවී (අදෘශ්‍යමානයි)"];
    return [`${p} — the star of ${g.god}, ${g.en} — stood in ${S(x.sign)[0]} ${Math.floor(x.deg)}°${vis[0]}`, `${P_SI[p]} — ${g.god} ගේ තාරකාව, ${g.si} — ${S(x.sign)[1]} ${Math.floor(x.deg)}°${vis[1]}`];
  };
  const power = (p: P7) => (P[p].visible ? 1 : 0.4) * GODS[p].tone;
  const together = (a: P7, b: P7) => P[a].sign === P[b].sign;
  const area = (a: AreaReading["area"], s: number, text: Bi[]): AreaReading => ({ area: a, score: scoreOf(s, 0.6, -0.6), text, why: [] });
  const withMal = (p: P7) => (["Mars", "Saturn"] as P7[]).filter((m) => m !== p && together(p, m));
  const withBen = (p: P7) => (["Jupiter", "Venus"] as P7[]).filter((m) => m !== p && together(p, m));
  const company = (p: P7): Bi => {
    const b = withBen(p), m = withMal(p);
    if (!b.length && !m.length) return ["It stands without benefic or malefic companions in its sign.", "එහි රාශියේ ශුභ හෝ පාප සහචරයන් නැත."];
    return [`In the same sign: ${[...b.map((x) => `${x} (${GODS[x].god}, favourable)`), ...m.map((x) => `${x} (${GODS[x].god}, threatening)`)].join(", ")}.`, `එම රාශියේම: ${[...b.map((x) => `${P_SI[x]} (${GODS[x].god}, හිතකර)`), ...m.map((x) => `${P_SI[x]} (${GODS[x].god}, තර්ජනාත්මක)`)].join(", ")}.`];
  };
  const comp = (p: P7) => withBen(p).length - withMal(p).length;
  const eclNear = c.birthEclipses.filter((e) => Math.abs(+e.date - +c.utc) < 183 * 86400000);

  const areas: AreaReading[] = [
    area("personality", comp("Sun") + comp("Moon") + (c.waxing ? 0.5 : 0), [
      star("Sun"), star("Moon"),
      bi(`The Moon was ${c.moonAge.toFixed(1)} days old (${c.waxing ? "waxing — the first half of the month, considered the time of growth" : "waning — the second half of the month"}).`, `සඳුගේ වයස දින ${c.moonAge.toFixed(1)} (${c.waxing ? "වැඩෙන — මාසයේ පළමු භාගය, වර්ධනයේ කාලය ලෙස සැලකේ" : "අඩුවන — මාසයේ දෙවන භාගය"}).`),
    ]),
    area("career", power("Jupiter") + comp("Jupiter") + comp("Sun") / 2, [star("Jupiter"), company("Jupiter"), bi("Marduk's star was the star of kingship: a visible, unafflicted Jupiter promised standing and success.", "මාර්ඩුක්ගේ තාරකාව රාජත්වයේ තාරකාව විය: දෘශ්‍යමාන, පීඩා නොවූ ගුරු තත්ත්වය හා සාර්ථකත්වය පොරොන්දු විය.")]),
    area("money", power("Jupiter") / 2 + power("Venus") / 2 + comp("Jupiter"), [star("Jupiter"), star("Venus")]),
    area("marriage", power("Venus") + comp("Venus"), [star("Venus"), company("Venus")]),
    area("health", -(P.Mars.visible ? 0.5 : 0) + comp("Moon") + comp("Sun") - (eclNear.length > 2 ? 0.5 : 0), [star("Mars"), star("Saturn"), company("Moon"), bi(`${eclNear.length} eclipse${eclNear.length === 1 ? "" : "s"} occurred within six months of your birth${eclNear.length ? `: ${eclNear.map((e) => `${e.kind} ${e.date.toISOString().slice(0, 10)} in ${BAB_SIGNS[e.sign].akk}`).join("; ")}` : ""}. In Enūma Anu Enlil eclipses were the gravest omens — read here simply as times calling for care.`, `ඔබේ උපතට මාස හයක් ඇතුළත ග්‍රහණ ${eclNear.length}ක් සිදු විය${eclNear.length ? `: ${eclNear.map((e) => `${e.kind === "lunar" ? "චන්ද්‍ර" : "සූර්ය"} ${e.date.toISOString().slice(0, 10)}`).join("; ")}` : ""}. එනූමා අනු එන්ලිල් හි ග්‍රහණ බරපතලම පෙරනිමිති විය — මෙහි සැලකිලිමත් විය යුතු කාල ලෙස පමණක් කියවේ.`)]),
    area("family", comp("Moon") + power("Venus") / 2, [star("Moon"), company("Moon")]),
    area("education", P.Mercury.visible ? 1 : 0, [star("Mercury"), bi(`Nabû's star ${P.Mercury.visible ? "was visible — the scribal god favours learning, writing and records" : "was hidden in the Sun's rays — learning comes through patient, private study"}.`, `නබූගේ තාරකාව ${P.Mercury.visible ? "දෘශ්‍යමාන විය — ලේඛක දෙවියා ඉගෙනීමට, ලිවීමට හා වාර්තාවලට අනුග්‍රහ දක්වයි" : "ඉරු කිරණවල සැඟවී තිබුණි — ඉගෙනීම ඉවසිලිවන්ත, පෞද්ගලික අධ්‍යයනයෙන් එයි"}.`)]),
  ];

  const ecl = eclipses(new Date(Date.UTC(now - 10, 0, 1)), new Date(Date.UTC(now + 11, 0, 1)));
  const natal: [P7, number][] = c.planets.map((p) => [p.id, p.lon]);
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < c.birthYear) continue;
    const mid = new Date(Date.UTC(y, 6, 1));
    const jup = Math.floor(sidereal("Jupiter", mid) / 30), sat = Math.floor(sidereal("Saturn", mid) / 30);
    const ey = ecl.filter((e) => e.date.getUTCFullYear() === y);
    const hits = ey.flatMap((e) => natal.filter(([, l]) => sep(e.lon, l) <= 5).map(([p]) => ({ e, p })));
    const s = (jup === P.Moon.sign || jup === P.Sun.sign ? 1 : 0) - (sat === P.Moon.sign || sat === P.Sun.sign ? 1 : 0) - hits.filter((h) => h.p === "Sun" || h.p === "Moon").length;
    timing.push({
      when: bi(`${y} · Marduk (Jupiter) in ${BAB_SIGNS[jup].akk} · ${ey.length} eclipse${ey.length === 1 ? "" : "s"}`, `${y} · මාර්ඩුක් (ගුරු) ${BAB_SIGNS[jup].akk} · ග්‍රහණ ${ey.length}`),
      text: bi(
        `Jupiter walks through ${BAB_SIGNS[jup].en}${jup === P.Moon.sign || jup === P.Sun.sign ? ` — the sign of your natal ${jup === P.Moon.sign ? "Moon" : "Sun"}, a favourable year` : ""}; Saturn is in ${BAB_SIGNS[sat].en}${sat === P.Moon.sign || sat === P.Sun.sign ? ` on your natal ${sat === P.Moon.sign ? "Moon" : "Sun"} — a slower, testing year` : ""}.${ey.length ? ` Eclipses: ${ey.map((e) => `${e.kind} (${e.type}) ${e.date.toISOString().slice(0, 10)} in ${BAB_SIGNS[e.sign].en}`).join("; ")}.` : ""}${hits.length ? ` An eclipse falls on your natal ${[...new Set(hits.map((h) => h.p))].join(" and ")} — in the omen tradition a year to act carefully in those matters.` : ""}`,
        `ගුරු ${BAB_SIGNS[jup].si} හරහා ගමන් කරයි${jup === P.Moon.sign || jup === P.Sun.sign ? ` — ඔබේ උපත් ${jup === P.Moon.sign ? "සඳු" : "ඉරු"} සිටි රාශිය, හිතකර වසරකි` : ""}; සෙනසුරු ${BAB_SIGNS[sat].si}${sat === P.Moon.sign || sat === P.Sun.sign ? ` ඔබේ උපත් ${sat === P.Moon.sign ? "සඳු" : "ඉරු"} මත — මන්දගාමී, පරීක්ෂාකාරී වසරකි` : ""}.${ey.length ? ` ග්‍රහණ: ${ey.map((e) => `${e.kind === "lunar" ? "චන්ද්‍ර" : "සූර්ය"} ${e.date.toISOString().slice(0, 10)} ${BAB_SIGNS[e.sign].si}`).join("; ")}.` : ""}${hits.length ? ` ග්‍රහණයක් ඔබේ උපත් ${[...new Set(hits.map((h) => P_SI[h.p]))].join(" හා ")} මත වැටේ — පෙරනිමිති සම්ප්‍රදායේ එම කාරණාවල ප්‍රවේශමෙන් ක්‍රියා කළ යුතු වසරකි.` : ""}`),
      score: scoreOf(s, 1, -1), current: y === now, past: y < now,
    });
  }

  const visBen = (["Jupiter", "Venus"] as P7[]).filter((p) => P[p].visible);
  return {
    id: "babylonian",
    name: bi("Babylonian astrology", "බැබිලෝනියානු ජ්‍යොතිෂය"),
    overview: [
      bi(`The oldest personal horoscopes come from Babylon (c. 410 BCE). They recorded where each planet — each the star of a god — stood in the sidereal zodiac, whether it was visible, and nearby eclipses. Your Sun was in ${S(P.Sun.sign)[0]} and your Moon in ${S(P.Moon.sign)[0]}; ${visBen.length ? `the favourable stars ${visBen.map((p) => GODS[p].god).join(" and ")} were visible` : "neither Marduk nor Ištar was visible"} at your birth.`, `පැරණිතම පුද්ගලික කේන්දර බැබිලෝනියෙන් (ක්‍රි.පූ. 410 පමණ) පැමිණේ. ඒවා එක් එක් ග්‍රහයා — එක් එක් දෙවියෙකුගේ තාරකාව — නාක්ෂත්‍රික රාශි චක්‍රයේ කොතැනද, දෘශ්‍යමානද, අවට ග්‍රහණ සටහන් කළේය. ඔබේ ඉරු ${S(P.Sun.sign)[1]}, සඳු ${S(P.Moon.sign)[1]}; ${visBen.length ? `හිතකර තාරකා ${visBen.map((p) => GODS[p].god).join(" හා ")} ඔබේ උපතේදී දෘශ්‍යමාන විය` : "මාර්ඩුක් හෝ ඉෂ්තාර් දෘශ්‍යමාන නොවීය"}.`),
      bi("This is a reconstruction from cuneiform tablets: the Babylonians had no houses or aspects, and their omens were for kings before they were for individuals.", "මෙය කූඤ්ඤාකාර පුවරුවලින් කළ ප්‍රතිනිර්මාණයකි: බැබිලෝනියානුවන්ට භාව හෝ දෘෂ්ටි නොතිබූ අතර, ඔවුන්ගේ පෙරනිමිති පුද්ගලයන්ට පෙර රජවරුන් සඳහා විය."),
    ],
    areas,
    timing,
    advice: [
      bi("Begin new undertakings in years when Marduk's star (Jupiter) passes the sign of your Sun or Moon.", "මාර්ඩුක්ගේ තාරකාව (ගුරු) ඔබේ ඉරු හෝ සඳු රාශිය පසුකරන වසරවල නව කටයුතු ආරම්භ කරන්න."),
      bi("In months of eclipses that touch your natal lights, postpone major decisions and travel.", "ඔබේ උපත් ආලෝක ස්පර්ශ කරන ග්‍රහණ මාසවල ප්‍රධාන තීරණ හා ගමන් කල් දමන්න."),
    ],
    remedies: [
      bi("Babylonian priests answered evil omens with namburbi rituals ('its undoing') — prayers and offerings to turn the portended harm away. Their modern echo is simple: prayer, charity and caution.", "බැබිලෝනියානු පූජකයන් නරක පෙරනිමිතිවලට නම්බුර්බි චාරිත්‍ර ('එය අහෝසි කිරීම') මගින් පිළිතුරු දුන්හ — අනතුර වළක්වන යාච්ඤා හා පූජා. එහි නූතන ප්‍රතිරාවය සරලයි: යාච්ඤාව, දානය හා ප්‍රවේශම."),
      bi("The omen was a warning, not a fate: Babylonian thought held that the gods' signs could be answered and changed.", "පෙරනිමිත්ත දෛවයක් නොව අනතුරු ඇඟවීමක් විය: දෙවිවරුන්ගේ ලකුණුවලට පිළිතුරු දී වෙනස් කළ හැකි බව බැබිලෝනියානු චින්තනය විශ්වාස කළේය."),
    ],
    method: bi(`Sidereal zodiac with P. Huber's Babylonian ayanamsa (${c.ayanamsa.toFixed(3)}° at birth; Swiss Ephemeris SE_SIDM_BABYL_HUBER). Planet visibility approximated by elongation from the Sun (arcus visionis ≈ Venus 6°, Jupiter 10°, Mercury and Saturn 12°, Mars 15°). Dodecatemoria: 2½° parts from the sign itself. Eclipses from astronomy-engine. Interpretations follow the general principles of the omen literature.`, "හියුබර්ගේ බැබිලෝනියානු අයනාංශය සහිත නාක්ෂත්‍රික රාශි චක්‍රය, ආසන්න දෘශ්‍යතාව, ඩොඩෙකටෙමෝරියා, ග්‍රහණ."),
  };
}
