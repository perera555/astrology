// Ptolemy — Tetrabiblos (2nd century AD). Tropical zodiac, whole-sign houses.
// Essential dignities (domicile, exaltation, Ptolemaic triplicity, face), sect, temperament (III.11),
// quality of the soul from Mercury & Moon (III.13), profession (IV.4), marriage (IV.5),
// material fortune from the Lot of Fortune (IV.2), the Seven Ages of Man (IV.10) and annual profections (IV.10).
import type { BirthInput } from "./astro/engine";
import { HOUSE_YEAR } from "./western/yearly";
import { computeWestern } from "./western/engine";

type T2 = [string, string];
export type P7 = "Sun" | "Moon" | "Mercury" | "Venus" | "Mars" | "Jupiter" | "Saturn";
export const P7_LIST: P7[] = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"];
export const P_SI: Record<P7, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
export const SIGN_EN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const SIGN_SI = ["මේෂ", "වෘෂභ", "මිථුන", "කටක", "සිංහ", "කන්‍යා", "තුලා", "වෘශ්චික", "ධනු", "මකර", "කුම්භ", "මීන"];

const DOMICILE: P7[] = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
const EXALT: Record<P7, number> = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 };
const ELEMENT = ["Fire", "Earth", "Air", "Water"] as const;
// Ptolemaic triplicity rulers [day, night]
const TRIP: Record<(typeof ELEMENT)[number], [P7, P7]> = { Fire: ["Sun", "Jupiter"], Earth: ["Venus", "Moon"], Air: ["Saturn", "Mercury"], Water: ["Mars", "Mars"] };
const CHALDEAN: P7[] = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"];
const faceOf = (lon: number) => CHALDEAN[(Math.floor(lon / 10) + 2) % 7]; // Aries 0–10° = Mars
const elemOf = (sign: number) => ELEMENT[sign % 4];
const modality = (sign: number) => (["Cardinal", "Fixed", "Mutable"] as const)[sign % 3];

export interface Dignity { p: P7; sign: number; house: number; score: number; tags: T2[] }

export function ptolemy(input: BirthInput, now = new Date()) {
  const w = computeWestern(input);
  const pos = Object.fromEntries(w.points.map((x) => [x.id, x])) as Record<string, (typeof w.points)[number]>;
  const sun = pos.Sun.lon, moon = pos.Moon.lon;
  const day = ((sun - w.asc + 360) % 360) > 180; // Sun above the horizon
  const benefSect: P7 = day ? "Jupiter" : "Venus", malefSect: P7 = day ? "Saturn" : "Mars";

  // 1. Essential dignities
  const dign: Dignity[] = P7_LIST.map((p) => {
    const x = pos[p];
    let score = 0;
    const tags: T2[] = [];
    if (DOMICILE[x.sign] === p) { score += 5; tags.push(["own sign (domicile) +5", "ස්වක්ෂේත්‍ර +5"]); }
    if (DOMICILE[(x.sign + 6) % 12] === p) { score -= 5; tags.push(["detriment −5", "විරුද්ධ ක්ෂේත්‍ර −5"]); }
    if (EXALT[p] === x.sign) { score += 4; tags.push(["exalted +4", "උච්ච +4"]); }
    if ((EXALT[p] + 6) % 12 === x.sign) { score -= 4; tags.push(["fall −4", "නීච −4"]); }
    if (TRIP[elemOf(x.sign)][day ? 0 : 1] === p) { score += 3; tags.push(["triplicity ruler +3", "ත්‍රිකෝණ අධිපති +3"]); }
    if (faceOf(x.lon) === p) { score += 1; tags.push(["own face +1", "ස්වකීය දෙකණ (face) +1"]); }
    if (p === benefSect || p === malefSect || (day ? p === "Sun" : p === "Moon")) { score += 1; tags.push([`of the chart's sect (${day ? "day" : "night"}) +1`, `කේන්දරයේ ${day ? "දිවා" : "රාත්‍රී"} පක්ෂයට අයත් +1`]); }
    if (!tags.length) tags.push(["peregrine (no dignity)", "නිශ්චල (බලයක් නැත)"]);
    return { p, sign: x.sign, house: x.house, score, tags };
  });
  const strongest = [...dign].sort((a, b) => b.score - a.score)[0];
  const weakest = [...dign].sort((a, b) => a.score - b.score)[0];

  // 2. Temperament (III.11): Ascendant element + Moon element
  const HUM: Record<string, T2> = {
    Fire: ["Choleric — hot and dry: energetic, quick, ambitious, easily angered", "පිත්ත (Choleric) — උණුසුම් සහ වියළි: ශක්තිමත්, ඉක්මන්, අභිලාෂකාමී, ඉක්මනින් කෝප වන"],
    Air: ["Sanguine — hot and moist: cheerful, social, hopeful, generous", "රුධිර (Sanguine) — උණුසුම් සහ තෙත්: සතුටු, සමාජශීලී, බලාපොරොත්තු සහිත, ත්‍යාගශීලී"],
    Water: ["Phlegmatic — cold and moist: calm, gentle, patient, sensitive", "සෙම් (Phlegmatic) — සීතල සහ තෙත්: සන්සුන්, මෘදු, ඉවසිලිවන්ත, සංවේදී"],
    Earth: ["Melancholic — cold and dry: serious, thoughtful, careful, steady", "වාත (Melancholic) — සීතල සහ වියළි: බරපතළ, කල්පනාකාරී, ප්‍රවේශම් සහිත, ස්ථාවර"],
  };
  const temp = [elemOf(w.ascSign), elemOf(pos.Moon.sign)];

  // Aspects helper (whole-sign, Ptolemaic aspects)
  const aspectTo = (a: string, b: string) => { const d = (pos[b].sign - pos[a].sign + 12) % 12; return [0, 2, 3, 4, 6, 8, 9, 10].includes(d) ? d : null; };
  const touchedBy = (a: string) => (["Jupiter", "Venus", "Saturn", "Mars"] as P7[]).filter((b) => b !== a && aspectTo(a, b) !== null);

  // 3. Quality of the soul (III.13)
  const MOD: Record<string, [T2, T2]> = {
    Cardinal: [["political, ambitious, quick to change, interested in public affairs", "දේශපාලනික, අභිලාෂකාමී, ඉක්මනින් වෙනස් වන, පොදු කටයුතුවලට ඇල්මක් ඇති"], ["emotions move quickly; you act on feelings", "හැඟීම් ඉක්මනින් වෙනස් වේ; ඔබ හැඟීම් මත ක්‍රියා කරයි"]],
    Fixed: [["just, steady, persevering, firm in opinion", "සාධාරණ, ස්ථාවර, නොපසුබට, මතයේ දැඩි"], ["deep, loyal feelings that last a long time", "දිගු කල් පවතින ගැඹුරු, පක්ෂපාතී හැඟීම්"]],
    Mutable: [["versatile, clever, many-sided, curious", "බහුවිධ, දක්ෂ, විවිධ පැති ඇති, කුතුහලයෙන් පිරි"], ["changeable moods, easily influenced by others", "වෙනස් වන මනෝභාව, අනුන්ගෙන් පහසුවෙන් බලපෑමට ලක් වන"]],
  };
  const FLAV: Record<string, T2> = {
    Jupiter: ["Jupiter's touch adds kindness, dignity and good judgement", "ගුරුගේ බලපෑම කරුණාව, ගෞරවය සහ යහපත් විනිශ්චය එක් කරයි"],
    Venus: ["Venus adds charm, love of beauty and pleasantness", "සිකුරු ආකර්ෂණය, සුන්දරත්වයට ඇල්ම සහ ප්‍රසන්න බව එක් කරයි"],
    Saturn: ["Saturn adds seriousness, depth, caution — and some worry", "සෙනසුරු බරපතළකම, ගැඹුර, ප්‍රවේශම — සහ යම් කනස්සල්ලක් එක් කරයි"],
    Mars: ["Mars adds boldness, sharpness and a fiery temper", "කුජ නිර්භීතකම, තියුණු බව සහ ගිනි වැනි කෝපයක් එක් කරයි"],
  };
  const soul = {
    mercury: { sign: pos.Mercury.sign, text: MOD[modality(pos.Mercury.sign)][0], flav: touchedBy("Mercury").map((b) => FLAV[b]) },
    moon: { sign: pos.Moon.sign, text: MOD[modality(pos.Moon.sign)][1], flav: touchedBy("Moon").map((b) => FLAV[b]) },
  };

  // 4. Profession (IV.4): Mercury, Venus or Mars — in the 10th, else oriental (rising before the Sun) and nearest
  const cand: P7[] = ["Mercury", "Venus", "Mars"];
  let actor = cand.find((p) => pos[p].house === 10) ?? null;
  if (!actor) {
    const ori = cand.filter((p) => { const d = (sun - pos[p].lon + 360) % 360; return d > 0 && d < 180; }).sort((a, b) => ((sun - pos[a].lon + 360) % 360) - ((sun - pos[b].lon + 360) % 360));
    actor = ori[0] ?? "Mercury";
  }
  const PROF: Record<string, T2> = {
    Mercury: ["scribes, accountants, teachers, merchants, writers, IT, astrology and intellectual work", "ලේඛකයින්, ගණකාධිකාරීන්, ගුරුවරුන්, වෙළෙන්දන්, ලේඛන, තොරතුරු තාක්ෂණය, ජ්‍යොතිෂය සහ බුද්ධිමය වැඩ"],
    Venus: ["perfumes, flowers, jewellery, music, arts, beauty, fashion and hospitality", "සුවඳ විලවුන්, මල්, ස්වර්ණාභරණ, සංගීතය, කලාව, රූපලාවණ්‍ය, විලාසිතා සහ ආගන්තුක සත්කාර"],
    Mars: ["work with fire and metal, engineering, military, police, surgery, sports and machines", "ගින්න සහ ලෝහ සම්බන්ධ වැඩ, ඉංජිනේරු, හමුදා, පොලිස්, ශල්‍යකර්ම, ක්‍රීඩා සහ යන්ත්‍ර"],
  };
  const profFlav: T2[] = [];
  if (aspectTo(actor, "Jupiter") !== null) profFlav.push(["Jupiter's aspect — the work is honourable, large-scale and well paid", "ගුරුගේ දෘෂ්ටිය — වැඩ ගෞරවනීය, විශාල පරිමාණ සහ හොඳ ආදායමක් සහිතයි"]);
  if (aspectTo(actor, "Saturn") !== null) profFlav.push(["Saturn's aspect — work for others or institutions; hard but lasting", "සෙනසුරුගේ දෘෂ්ටිය — අනුන් හෝ ආයතන සඳහා වැඩ; අපහසු නමුත් කල් පවතින"]);
  if (actor !== "Venus" && aspectTo(actor, "Venus") !== null) profFlav.push(["Venus's aspect — an artistic or pleasing side to the work", "සිකුරුගේ දෘෂ්ටිය — වැඩට කලාත්මක හෝ ප්‍රසන්න පැත්තක්"]);
  if (actor !== "Mercury" && aspectTo(actor, "Mercury") !== null) profFlav.push(["Mercury's aspect — skill, calculation and communication help", "බුධගේ දෘෂ්ටිය — දක්ෂතා, ගණනය සහ සන්නිවේදනය උපකාරී වේ"]);

  // 5. Marriage (IV.5): Moon for men, Sun for women
  const female = input.gender === "female";
  const sig: P7 = female ? "Sun" : "Moon";
  const bicorporeal = [2, 5, 8, 11].includes(pos[sig].sign);
  const mar: T2[] = [];
  mar.push(bicorporeal ? ["The significator is in a double-bodied sign — more than one important relationship is likely.", "කාරකයා ද්විස්වභාව රාශියක — වැදගත් සබඳතා එකකට වඩා ඇති වීමට ඉඩ ඇත."] : ["The significator is in a single sign — one main, lasting marriage is indicated.", "කාරකයා තනි ස්වභාව රාශියක — එක් ප්‍රධාන, කල් පවතින විවාහයක් පෙන්වයි."]);
  const sigOri = ((sun - pos[sig].lon + 360) % 360) < 180;
  if (!female) mar.push(sigOri ? ["The Moon is waxing/oriental — marriage comes early in life.", "චන්ද්‍රයා වැඩෙන/පූර්ව දිශාවේ — විවාහය ජීවිතයේ මුල් කාලයේ."] : ["The Moon is waning/occidental — marriage comes later or to an older partner.", "චන්ද්‍රයා අඩු වන/පශ්චිම දිශාවේ — විවාහය ප්‍රමාදව හෝ වයසින් වැඩි සහකරුවෙකු සමඟ."]);
  if (aspectTo(sig, "Jupiter") !== null || aspectTo(sig, "Venus") !== null) mar.push(["Benefics aspect the significator — a good, respected and happy partner.", "ශුභ ග්‍රහයින් කාරකයාට දෘෂ්ටි කරයි — යහපත්, ගෞරවනීය සහ සතුටුදායක සහකරුවෙක්."]);
  if (aspectTo(sig, "Saturn") !== null) mar.push(["Saturn aspects — a serious, older or hard-working partner; delays possible.", "සෙනසුරු දෘෂ්ටි කරයි — බරපතළ, වයසින් වැඩි හෝ වෙහෙස මහන්සි වන සහකරුවෙක්; ප්‍රමාද විය හැක."]);
  if (aspectTo(sig, "Mars") !== null) mar.push(["Mars aspects — passion, but quarrels must be controlled.", "කුජ දෘෂ්ටි කරයි — ආවේගය, නමුත් ආරවුල් පාලනය කළ යුතුයි."]);

  // 6. Material fortune (IV.2): Lot of Fortune = Asc + Moon − Sun (Ptolemy uses this formula by day and night)
  const lot = (w.asc + moon - sun + 720) % 360;
  const lotSign = Math.floor(lot / 30);
  const lotHouse = ((lotSign - w.ascSign + 12) % 12) + 1;
  const lotLord = DOMICILE[lotSign];
  const lotLordD = dign.find((d) => d.p === lotLord)!;

  // 7. Seven Ages of Man (IV.10)
  const AGES: [P7, number, number, T2][] = [
    ["Moon", 0, 4, ["infancy — growth of the body, dependence", "ළදරු වය — ශරීර වර්ධනය, රඳා පැවැත්ම"]],
    ["Mercury", 4, 14, ["childhood — learning, mind and speech form", "ළමා වය — ඉගෙනීම, මනස සහ කථනය හැඩ ගැසේ"]],
    ["Venus", 14, 22, ["youth — love, desire and pleasure", "යෞවනය — ආදරය, ආශාව සහ විනෝදය"]],
    ["Sun", 22, 41, ["prime — career, status, ambition and responsibility", "ප්‍රබල වය — රැකියාව, තත්ත්වය, අභිලාෂ සහ වගකීම්"]],
    ["Mars", 41, 56, ["mature manhood — hard effort, struggle to complete life's work", "පරිණත වය — දැඩි උත්සාහය, ජීවිතයේ කාර්යය නිම කිරීමට අරගලය"]],
    ["Jupiter", 56, 68, ["elder years — dignity, wisdom, rest and honour", "වැඩිහිටි වය — ගෞරවය, ප්‍රඥාව, විවේකය සහ නම්බුව"]],
    ["Saturn", 68, 120, ["old age — slowing, reflection, spiritual life", "මහලු වය — මන්දගාමී වීම, ආත්ම විමර්ශනය, අධ්‍යාත්මික ජීවිතය"]],
  ];
  const [by, bm, bd] = input.date.split("-").map(Number);
  const age = now.getFullYear() - by - (now < new Date(now.getFullYear(), bm - 1, bd) ? 1 : 0);
  const ages = AGES.map(([p, a, b, t]) => ({ p, from: by + a, to: by + b, a, b, t, now: age >= a && age < b }));

  // 8. Annual profections (IV.10) of Ascendant, Sun, Moon and Lot of Fortune — next 10 years
  const start = now >= new Date(now.getFullYear(), bm - 1, bd) ? now.getFullYear() : now.getFullYear() - 1;
  const years = Array.from({ length: 10 }, (_, i) => {
    const y = start + i, a = y - by;
    const ascS = (w.ascSign + a) % 12, sunS = (pos.Sun.sign + a) % 12, moonS = (pos.Moon.sign + a) % 12, lotS = (lotSign + a) % 12;
    const lord = DOMICILE[ascS];
    const ld = dign.find((d) => d.p === lord)!;
    const ageRuler = AGES.find(([, s, e]) => a >= s && a < e)![0];
    return {
      year: y, age: a, from: new Date(y, bm - 1, bd), to: new Date(y + 1, bm - 1, bd - 1),
      ascS, house: (a % 12) + 1, lord, lordScore: ld.score,
      sunH: ((sunS - w.ascSign + 12) % 12) + 1, moonH: ((moonS - w.ascSign + 12) % 12) + 1, lotH: ((lotS - w.ascSign + 12) % 12) + 1,
      ageRuler,
    };
  });

  return { day, ascSign: w.ascSign, dign, strongest, weakest, temp, HUM, soul, actor, PROF, profFlav, female, sig, mar, lotSign, lotHouse, lotLord, lotLordD, ages, age, years, HOUSE_YEAR };
}
