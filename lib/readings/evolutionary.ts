// Written reading for Evolutionary astrology — Pluto, Pluto Polarity Point, nodes and their rulers, outer transits.
import { SIGN_NAMES, SIGN_SI } from "../hellenistic/engine";
import { transitsAt, type EvolutionaryChart } from "../evolutionary/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

/** Sign archetypes as evolutionary desires. */
const SIGN_ARCH: Bi[] = [
  ["independence, courage and new beginnings", "ස්වාධීනත්වය, ධෛර්යය හා නව ආරම්භ"],
  ["security, self-reliance and personal values", "ආරක්ෂාව, ස්වයං විශ්වාසය හා පුද්ගලික වටිනාකම්"],
  ["learning, gathering information and communication", "ඉගෙනීම, තොරතුරු එකතු කිරීම හා සන්නිවේදනය"],
  ["emotional security, family and inner foundations", "චිත්තවේගීය ආරක්ෂාව, පවුල හා අභ්‍යන්තර පදනම්"],
  ["creative self-expression and being recognised", "නිර්මාණාත්මක ප්‍රකාශනය හා පිළිගැනීම"],
  ["service, humility, analysis and self-improvement", "සේවය, නිහතමානීකම, විශ්ලේෂණය හා ස්වයං වැඩිදියුණුව"],
  ["relationship, balance and learning through others", "සබඳතා, සමතුලිතතාව හා අනුන් හරහා ඉගෙනීම"],
  ["transformation, depth, power and merging with others", "පරිවර්තනය, ගැඹුර, බලය හා අනුන් සමඟ ඒකාබද්ධ වීම"],
  ["truth, meaning, philosophy and freedom", "සත්‍යය, අර්ථය, දර්ශනය හා නිදහස"],
  ["responsibility, achievement and a place in society", "වගකීම, ජයග්‍රහණ හා සමාජයේ ස්ථානය"],
  ["liberation, individuality and the collective", "විමුක්තිය, පුද්ගලත්වය හා සාමූහිකත්වය"],
  ["spiritual surrender, compassion and the infinite", "ආධ්‍යාත්මික අත්හැරීම, කරුණාව හා අනන්තය"],
];
const HOUSE_ARCH: Bi[] = [
  ["in your own identity and actions", "ඔබේම අනන්‍යතාවය හා ක්‍රියාවලදී"], ["in resources, money and self-worth", "සම්පත්, මුදල් හා ආත්ම අභිමානය තුළ"],
  ["in the mind, siblings and daily contacts", "මනස, සහෝදරයන් හා දෛනික සම්බන්ධතා තුළ"], ["in home, family and roots", "නිවස, පවුල හා මුල් තුළ"],
  ["in creativity, romance and children", "නිර්මාණශීලීත්වය, ප්‍රේමය හා දරුවන් තුළ"], ["in work, health and service", "වැඩ, සෞඛ්‍යය හා සේවය තුළ"],
  ["in partnerships and marriage", "හවුල්කාරිත්වය හා විවාහය තුළ"], ["in intimacy, shared resources and crisis", "සමීපත්වය, හවුල් සම්පත් හා අර්බුද තුළ"],
  ["in beliefs, higher learning and travel", "විශ්වාස, උසස් අධ්‍යාපනය හා ගමන් තුළ"], ["in career and public role", "වෘත්තිය හා මහජන භූමිකාව තුළ"],
  ["in friendships, groups and future goals", "මිත්‍රත්වය, කණ්ඩායම් හා අනාගත ඉලක්ක තුළ"], ["in solitude, spirituality and endings", "හුදකලාව, ආධ්‍යාත්මිකත්වය හා අවසාන තුළ"],
];
const P_SI: Record<string, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු", Uranus: "යුරේනස්", Neptune: "නෙප්චූන්", Pluto: "ප්ලූටෝ", "North Node": "උතුරු පාතය", "South Node": "දකුණු පාතය", Asc: "ලග්නය", MC: "මධ්‍ය අහස", Node: "පාතය" };
const ASP_SI: Record<string, string> = { conjunction: "යුතිය", opposition: "ප්‍රතියුතිය", square: "චතුරස්‍රය", trine: "ත්‍රිකෝණය", sextile: "ෂෂ්ඨකය", "nodal return": "පාත ප්‍රත්‍යාගමනය", "nodal reversal": "පාත ප්‍රතිලෝමය" };
const TRANSIT_MEAN: Record<string, Bi> = {
  Saturn: ["a test of maturity and structure", "පරිණතභාවය හා ව්‍යුහය පිළිබඳ පරීක්ෂණයක්"],
  Uranus: ["sudden liberation from old patterns", "පැරණි රටාවලින් හදිසි විමුක්තියක්"],
  Neptune: ["dissolving of old identities and spiritual opening", "පැරණි අනන්‍යතා දියවීම හා ආධ්‍යාත්මික විවෘත වීම"],
  Pluto: ["deep transformation — the soul's evolutionary pressure", "ගැඹුරු පරිවර්තනය — ආත්මයේ පරිණාමීය පීඩනය"],
  Node: ["a nodal turning point in your path", "ඔබේ මාවතේ පාත හැරවුම් ලක්ෂ්‍යයක්"],
};

export function evolutionaryReading(c: EvolutionaryChart, now: number): SystemReading {
  const S = (s: number): Bi => [SIGN_NAMES[s], SIGN_SI[s]];
  const pl = c.pluto, pp = c.ppp, sn = c.south, nn = c.north;
  const inH = (h: number) => c.points.filter((p) => p.house === h).map((p) => p.id);
  const plist = (ids: string[]): Bi => [ids.join(", ") || "no planets", ids.map((i) => P_SI[i]).join(", ") || "ග්‍රහයින් නැත"];
  const hardP = (id: string) => c.plutoAspects.find((a) => a.id === id && ["square", "opposition", "conjunction"].includes(a.asp.name));
  const softP = (id: string) => c.plutoAspects.find((a) => a.id === id && ["trine", "sextile"].includes(a.asp.name));
  const tone = (ids: string[]) => ids.reduce((s, id) => s + (softP(id) ? 1 : 0) - (hardP(id) ? 1 : 0), 0);
  const housePl = (h: number) => inH(h).filter((x) => x !== "Pluto");
  const area = (a: AreaReading["area"], score: number, text: Bi[], why: Bi[]): AreaReading => ({ area: a, score: scoreOf(score, 1, -1), text, why });
  const sectionFor = (h: number, sig: string[]): Bi[] => {
    const out: Bi[] = [bi(`House ${h} holds ${plist(housePl(h))[0]}.`, `${h} භාවයේ ${plist(housePl(h))[1]}.`)];
    if (pl.house === h) out.push(bi("Pluto itself is here — this life area is where the soul has been working most intensely in the past and still carries compulsions.", "ප්ලූටෝ මෙහිම සිටී — ආත්මය අතීතයේ වැඩිපුරම ක්‍රියා කළ හා තවමත් බලහත්කාර ගති ඇති අංශය මෙයයි."));
    if (pp.house === h) out.push(bi("The Pluto Polarity Point falls here — growth in this area is the key to your evolution.", "ප්ලූටෝ ප්‍රතිධ්‍රැව ලක්ෂ්‍යය මෙහි වැටේ — මෙම අංශයේ වර්ධනය ඔබේ පරිණාමයේ යතුරයි."));
    if (nn.house === h) out.push(bi("The North Node is here — new skills to develop.", "උතුරු පාතය මෙහි — වර්ධනය කළ යුතු නව හැකියා."));
    if (sn.house === h) out.push(bi("The South Node is here — familiar ground from the past, a comfort zone to use but not to hide in.", "දකුණු පාතය මෙහි — අතීතයෙන් හුරුපුරුදු භූමිය, භාවිත කළ යුතු නමුත් සැඟවිය යුතු නොවන සුවපහසු කලාපයකි."));
    for (const id of sig) { const a = hardP(id) ?? softP(id); if (a) out.push(bi(`Pluto ${a.asp.name} ${id}: ${["trine", "sextile"].includes(a.asp.name) ? "the soul's power supports this area" : "this area is a site of intense transformation"}.`, `ප්ලූටෝ ${P_SI[id]} සමඟ ${ASP_SI[a.asp.name]}: ${["trine", "sextile"].includes(a.asp.name) ? "ආත්මයේ බලය මෙම අංශයට සහාය දෙයි" : "මෙම අංශය තීව්‍ර පරිවර්තනයක ස්ථානයකි"}.`)); }
    return out;
  };
  const score = (h: number, sig: string[]) => tone(sig) + (pp.house === h || nn.house === h ? 1 : 0) - (pl.house === h ? 0.5 : 0);

  const areas: AreaReading[] = [
    area("personality", tone(["Sun", "Moon"]), [
      bi(`Pluto in ${SIGN_NAMES[pl.sign]} in the ${pl.house}th house: in past lives (or, for those who prefer, in your deepest conditioning) the soul desired ${SIGN_ARCH[pl.sign][0]} ${HOUSE_ARCH[pl.house - 1][0]}. That desire is still your source of power — and of compulsion.`, `${SIGN_SI[pl.sign]} රාශියේ ${pl.house} භාවයේ ප්ලූටෝ: අතීත ජීවිතවල (හෝ ඔබේ ගැඹුරුම පුරුදුවල) ආත්මය ${HOUSE_ARCH[pl.house - 1][1]} ${SIGN_ARCH[pl.sign][1]} ආශා කළේය. එම ආශාව තවමත් ඔබේ බලයේ — හා බලහත්කාරයේ — මූලාශ්‍රයයි.`),
      bi(`The Pluto Polarity Point is ${SIGN_NAMES[pp.sign]} / ${pp.house}th house: evolution comes by embracing ${SIGN_ARCH[pp.sign][0]} ${HOUSE_ARCH[pp.house - 1][0]}.`, `ප්ලූටෝ ප්‍රතිධ්‍රැව ලක්ෂ්‍යය ${SIGN_SI[pp.sign]} / ${pp.house} භාවය: ${HOUSE_ARCH[pp.house - 1][1]} ${SIGN_ARCH[pp.sign][1]} වැළඳ ගැනීමෙන් පරිණාමය එයි.`),
      bi(`South Node in ${SIGN_NAMES[sn.sign]} (${sn.house}th house), its ruler ${c.snRuler} in ${SIGN_NAMES[c.snRulerAt.sign]} (${c.snRulerAt.house}th): the way you have acted on that desire — ${SIGN_ARCH[sn.sign][0]}. North Node in ${SIGN_NAMES[nn.sign]} (${nn.house}th), ruled by ${c.nnRuler} in ${SIGN_NAMES[c.nnRulerAt.sign]}: the new way forward — ${SIGN_ARCH[nn.sign][0]}.`, `${SIGN_SI[sn.sign]} දකුණු පාතය (${sn.house} භාවය), එහි අධිපති ${P_SI[c.snRuler]} ${SIGN_SI[c.snRulerAt.sign]} (${c.snRulerAt.house}): එම ආශාව ඔබ ක්‍රියාත්මක කළ ආකාරය — ${SIGN_ARCH[sn.sign][1]}. ${SIGN_SI[nn.sign]} උතුරු පාතය (${nn.house}), අධිපති ${P_SI[c.nnRuler]} ${SIGN_SI[c.nnRulerAt.sign]}: ඉදිරි නව මාවත — ${SIGN_ARCH[nn.sign][1]}.`),
      c.skipped
        ? bi(`Pluto ${c.plutoToNodes!.name} the nodal axis — Green's "skipped steps": lessons from the past were left unfinished and must be completed now, so you live both nodes at once.`, `ප්ලූටෝ පාත අක්ෂයට ${ASP_SI[c.plutoToNodes!.name]} — ග්‍රීන්ගේ "මඟහැරුණු පියවර": අතීතයේ නිම නොකළ පාඩම් දැන් සම්පූර්ණ කළ යුතුය.`)
        : c.plutoToNodes && (c.plutoToNodes.name === "conjunction" || c.plutoToNodes.name === "opposition")
        ? bi(`Pluto is conjunct the ${c.plutoToNodes.name === "conjunction" ? "North" : "South"} Node — ${c.plutoToNodes.name === "conjunction" ? "the soul is being pushed strongly toward the new path" : "the past desire is intensely repeated so it can be completed"}.`, `ප්ලූටෝ ${c.plutoToNodes.name === "conjunction" ? "උතුරු" : "දකුණු"} පාතය සමඟ යුතියේ — ${c.plutoToNodes.name === "conjunction" ? "ආත්මය නව මාවත දෙසට තදින් තල්ලු වේ" : "අතීත ආශාව සම්පූර්ණ කිරීමට තීව්‍රව නැවත සිදුවේ"}.`)
        : bi("Pluto does not form a hard aspect to the nodes — the path from South to North Node is relatively clear.", "ප්ලූටෝ පාතවලට දුෂ්කර දෘෂ්ටියක් නොකරයි — දකුණු සිට උතුරු පාතයට මාවත සාපේක්ෂව පැහැදිලිය."),
    ], [bi(`Pluto ${pl.lon.toFixed(2)}°, mean North Node ${nn.lon.toFixed(2)}°, Porphyry houses.`, `ප්ලූටෝ ${pl.lon.toFixed(2)}°, උතුරු පාතය ${nn.lon.toFixed(2)}°, පෝර්ෆිරි භාව.`)]),
    area("career", score(10, ["Sun", "Saturn"]), sectionFor(10, ["Sun", "Saturn"]), []),
    area("money", score(2, ["Venus", "Jupiter"]), [...sectionFor(2, ["Venus", "Jupiter"]), ...(pl.house === 8 || pp.house === 8 ? [bi("The 2nd–8th axis is activated by Pluto: the lesson is to balance self-reliance with sharing power and resources.", "2–8 අක්ෂය ප්ලූටෝ මගින් සක්‍රියයි: ස්වයං විශ්වාසය හා බලය/සම්පත් බෙදාගැනීම සමතුලිත කිරීම පාඩමයි.")] : [])], []),
    area("marriage", score(7, ["Venus", "Moon"]), sectionFor(7, ["Venus", "Moon"]), []),
    area("health", -(hardP("Sun") ? 1 : 0) - (hardP("Moon") ? 1 : 0) + (pp.house === 6 ? 1 : 0), sectionFor(6, ["Sun", "Moon"]), []),
    area("family", score(4, ["Moon"]), sectionFor(4, ["Moon"]), []),
    area("spiritual", score(12, ["Neptune", "Jupiter"]) + (pl.house === 12 || pp.house === 12 || nn.house === 12 ? 1 : 0), [...sectionFor(12, ["Neptune", "Jupiter"]), ...sectionFor(9, [])], []),
  ];

  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < c.birthYear) continue;
    const hits = [0, 3, 6, 9].flatMap((m) => transitsAt(c, new Date(Date.UTC(y, m, 15))));
    const uniq = [...new Map(hits.map((h) => [`${h.planet}-${h.aspect}-${h.target}`, h])).values()].slice(0, 4);
    const s = uniq.reduce((a, h) => a + (h.target === "North Node" && h.aspect === "conjunction" ? 1 : h.planet === "Saturn" || h.planet === "Pluto" ? -0.5 : 0), 0);
    timing.push({
      when: bi(`${y}${uniq.length ? ` · ${uniq.map((h) => `${h.planet} ${h.aspect} ${h.target}`).join(", ")}` : ""}`, `${y}${uniq.length ? ` · ${uniq.map((h) => `${P_SI[h.planet]} ${ASP_SI[h.aspect]} ${P_SI[h.target]}`).join(", ")}` : ""}`),
      text: uniq.length
        ? bi(uniq.map((h) => `${h.planet === "Node" ? "Transiting node" : `Transiting ${h.planet}`} ${h.aspect} natal ${h.target}: ${TRANSIT_MEAN[h.planet][0]}${h.target === "Pluto" ? " touching the soul's core desire" : h.target.includes("Node") ? " on your karmic axis" : ""}.`).join(" "), uniq.map((h) => `${h.planet === "Node" ? "ගෝචර පාතය" : `ගෝචර ${P_SI[h.planet]}`} මුල් ${P_SI[h.target]} සමඟ ${ASP_SI[h.aspect]}: ${TRANSIT_MEAN[h.planet][1]}${h.target === "Pluto" ? " — ආත්මයේ මූලික ආශාව ස්පර්ශ කරයි" : h.target.includes("Node") ? " — ඔබේ කර්ම අක්ෂය මත" : ""}.`).join(" "))
        : bi("No major outer-planet contacts to the evolutionary points — a year to integrate.", "පරිණාමීය ලක්ෂ්‍යවලට ප්‍රධාන බාහිර ග්‍රහ සම්බන්ධතා නැත — ඒකාබද්ධ කිරීමේ වසරකි."),
      score: scoreOf(s, 1, -1), current: y === now, past: y < now,
    });
  }

  return {
    id: "evolutionary",
    name: bi("Evolutionary astrology", "පරිණාමීය ජ්‍යොතිෂය"),
    overview: [
      bi(`Evolutionary astrology (Jeffrey Wolf Green, 1985) reads the chart as the soul's journey. Pluto in ${SIGN_NAMES[pl.sign]} (${pl.house}th house) shows the core desire you bring in; the Pluto Polarity Point in ${SIGN_NAMES[pp.sign]} (${pp.house}th) shows where you grow; the South Node in ${SIGN_NAMES[sn.sign]} and North Node in ${SIGN_NAMES[nn.sign]} show how.`, `පරිණාමීය ජ්‍යොතිෂය (ජෙෆ්රි වුල්ෆ් ග්‍රීන්, 1985) කේන්දරය ආත්මයේ ගමනක් ලෙස කියවයි. ${SIGN_SI[pl.sign]} ප්ලූටෝ (${pl.house} භාවය) ඔබ රැගෙන එන මූලික ආශාව පෙන්වයි; ${SIGN_SI[pp.sign]} ප්‍රතිධ්‍රැව ලක්ෂ්‍යය (${pp.house}) ඔබ වර්ධනය වන තැන පෙන්වයි; ${SIGN_SI[sn.sign]} දකුණු පාතය හා ${SIGN_SI[nn.sign]} උතුරු පාතය කෙසේදැයි පෙන්වයි.`),
      bi("This is a modern psychological–spiritual school; 'past lives' can also be read as deep inherited patterns.", "මෙය නූතන මනෝවිද්‍යාත්මක-ආධ්‍යාත්මික පාසලකි; 'අතීත ජීවිත' ගැඹුරු උරුම රටා ලෙස ද කියවිය හැක."),
    ],
    areas,
    timing,
    advice: [
      bi(`Consciously practise ${SIGN_ARCH[pp.sign][0]} — every step toward the Polarity Point releases the old compulsion of Pluto in ${SIGN_NAMES[pl.sign]}.`, `${SIGN_ARCH[pp.sign][1]} සවිඥානිකව පුහුණු කරන්න — ප්‍රතිධ්‍රැව ලක්ෂ්‍යය දෙසට සෑම පියවරක්ම ${SIGN_SI[pl.sign]} ප්ලූටෝගේ පැරණි බලහත්කාරය මුදාහරියි.`),
      bi(`Use South Node gifts (${SIGN_ARCH[sn.sign][0]}) in service of North Node goals (${SIGN_ARCH[nn.sign][0]}).`, `දකුණු පාත දායාද (${SIGN_ARCH[sn.sign][1]}) උතුරු පාත ඉලක්ක (${SIGN_ARCH[nn.sign][1]}) සඳහා භාවිත කරන්න.`),
    ],
    remedies: [
      bi("Evolutionary astrology uses no rituals; its remedy is awareness — journaling, therapy, meditation or any practice that brings unconscious Pluto patterns into the light.", "පරිණාමීය ජ්‍යොතිෂය චාරිත්‍ර භාවිත නොකරයි; එහි පිළියම දැනුවත්භාවයයි — දිනපොත, උපදේශනය, භාවනාව හෝ නොදැනුවත් ප්ලූටෝ රටා එළියට ගෙන එන ඕනෑම පිළිවෙතක්."),
      bi(`During the Pluto, Saturn and node transits shown in the timeline, deliberately take one concrete step in the ${pp.house}th-house area of life.`, `කාලරේඛාවේ පෙන්වන ප්ලූටෝ, සෙනසුරු හා පාත ගෝචර කාලවලදී, ${pp.house} භාවයේ ජීවිත අංශයේ එක් නිශ්චිත පියවරක් හිතාමතාම තබන්න.`),
    ],
    method: bi("Jeffrey Wolf Green's evolutionary method: tropical zodiac, Porphyry houses, mean nodes, modern rulers for node rulers, Pluto Polarity Point = opposite sign and house, skipped steps = Pluto conjunct/square/opposite the nodes; timing by Saturn, Uranus, Neptune and Pluto transits (orb 2°) and nodal returns.", "ජෙෆ්රි වුල්ෆ් ග්‍රීන්ගේ ක්‍රමය: සායන රාශි චක්‍රය, පෝර්ෆිරි භාව, මධ්‍යම පාත, ප්ලූටෝ ප්‍රතිධ්‍රැව ලක්ෂ්‍යය, බාහිර ග්‍රහ ගෝචර."),
  };
}
