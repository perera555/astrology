// Written reading for Porutham (Kerala / South-Indian marriage matching) — explains each of the ten checks, Chovva
// Dosham and Papasamyam under the life area it concerns, and finds the coming years whose dasha/bhukti favour
// marriage for both partners (bhukti of Venus, Jupiter, the 7th lord or the Lagna lord).
import { NAKSHATRAS, SIGNS, type PlanetId } from "../astro/constants";
import type { Chart } from "../astro/engine";
import type { PoruthamCheck, PoruthamResult, Verdict } from "../astro/porutham";
import { KERALA_GENERAL, KERALA_PARIHARA } from "../astro/remediesKerala";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";
import { pn, sn } from "./vedicCommon";

const MEANING: Record<string, Bi> = {
  dinam: ["Dinam is the day-to-day harmony of the couple — health, comfort and a peaceful daily life.", "දිනම් යනු යුවළගේ දෛනික සමගිය — සෞඛ්‍යය, සුවපහසුව හා සාමකාමී එදිනෙදා ජීවිතය."],
  ganam: ["Ganam compares temperaments: Deva (gentle), Manushya (practical) and Rakshasa (strong-willed).", "ගණය ස්වභාවයන් සසඳයි: දේව (මෘදු), මනුෂ්‍ය (ප්‍රායෝගික) හා රාක්ෂ (දැඩි අධිෂ්ඨාන)."],
  mahendram: ["Mahendram shows children and the growth of the family's wealth.", "මහේන්ද්‍රම් දරුවන් හා පවුලේ ධනයේ වර්ධනය පෙන්වයි."],
  streeDeergham: ["Stree Deergham protects the wife's wellbeing and the household's prosperity.", "ස්ත්‍රී දීර්ඝම් බිරිඳගේ යහපත හා නිවසේ සමෘද්ධිය රකියි."],
  yoni: ["Yoni is physical and intimate harmony, symbolised by the animals of the two stars.", "යෝනි යනු නැකත් දෙකේ සතුන්ගෙන් සංකේතවත් වන ශාරීරික හා සමීප ගැළපීමයි."],
  rasi: ["Rasi porutham is the harmony of the two Moon signs — the families and the continuation of the line.", "රාශි පොරුත්තම යනු චන්ද්‍ර රාශි දෙකේ සමගියයි — පවුල් හා පරම්පරාවේ පැවැත්ම."],
  rasiAdhipathi: ["Rasi Adhipathi is the friendship of the two sign lords — mutual understanding and respect.", "රාශි අධිපති යනු රාශි අධිපතීන් දෙදෙනාගේ මිත්‍රත්වයයි — අන්‍යෝන්‍ය අවබෝධය හා ගෞරවය."],
  vasyam: ["Vasyam is natural attraction — how strongly the two draw each other.", "වශ්‍යම් යනු ස්වාභාවික ආකර්ෂණයයි — දෙදෙනා එකිනෙකා කෙතරම් අදින්නේද යන්න."],
  rajju: ["Rajju is the most important check in Kerala: it guards the length of married life. The same Rajju for both is taken seriously.", "රජ්ජුව කේරළයේ වැදගත්ම පරීක්ෂාවයි: එය විවාහ ජීවිතයේ දිග රකියි. දෙදෙනාටම එකම රජ්ජුව බරපතළ ලෙස සැලකේ."],
  vedha: ["Vedha checks whether the two stars obstruct each other; obstructing stars are avoided.", "වේධය නැකත් දෙක එකිනෙකාට බාධා කරනවාද යන්න පරීක්ෂා කරයි; බාධා කරන නැකත් වළක්වයි."],
};
const V: Record<Verdict, Bi> = { good: ["matches well", "හොඳින් ගැළපේ"], medium: ["matches partly", "අර්ධ වශයෙන් ගැළපේ"], bad: ["does not match", "නොගැළපේ"] };
const val = (v: Verdict) => (v === "good" ? 1 : v === "medium" ? 0 : -1);

export function poruthamReading(bride: Chart, groom: Chart, res: PoruthamResult, now: number): SystemReading {
  const c = (id: string) => res.checks.find((x) => x.id === id)!;
  const line = (k: PoruthamCheck): Bi[] => [MEANING[k.id], bi(`${k.name[0]}: ${V[k.verdict][0]}. ${k.detail[0]}`, `${k.name[1]}: ${V[k.verdict][1]}. ${k.detail[1]}`)];
  const area = (a: RArea, ids: string[], extra: Bi[] = [], adj = 0): AreaReading => ({ area: a, score: scoreOf(ids.reduce((s, id) => s + val(c(id).verdict), 0) / ids.length + adj, 0.5, -0.5), text: [...ids.flatMap((id) => line(c(id))), ...extra], why: [] });
  const star = (x: Chart): Bi => [`${NAKSHATRAS[x.planets.Moon.nakshatra].name}, ${sn(x.planets.Moon.sign)[0]}`, `${NAKSHATRAS[x.planets.Moon.nakshatra].sinhala}, ${sn(x.planets.Moon.sign)[1]}`];

  const areas: AreaReading[] = [
    area("personality", ["ganam"]),
    area("marriage", ["rajju", "vedha", "rasi", "rasiAdhipathi", "vasyam", "yoni"], [], (res.rajjuOk ? 0 : -1) + (res.vedhaOk ? 0 : -1)),
    area("family", ["mahendram"], [bi(`Jupiter, the significator of children, is ${bride.planets.Jupiter.dignity.toLowerCase()} in the bride's chart and ${groom.planets.Jupiter.dignity.toLowerCase()} in the groom's.`, `දරුවන්ගේ කාරකයා වන ගුරු මනාලියගේ කේන්දරයේ ${bride.planets.Jupiter.dignity === "Exalted" ? "උච්ච" : bride.planets.Jupiter.dignity === "Debilitated" ? "නීච" : bride.planets.Jupiter.dignity === "Own sign" ? "ස්වක්ෂේත්‍ර" : "සාමාන්‍ය"}, මනාලයාගේ කේන්දරයේ ${groom.planets.Jupiter.dignity === "Exalted" ? "උච්ච" : groom.planets.Jupiter.dignity === "Debilitated" ? "නීච" : groom.planets.Jupiter.dignity === "Own sign" ? "ස්වක්ෂේත්‍ර" : "සාමාන්‍ය"}.`)]),
    area("money", ["streeDeergham", "mahendram"]),
    { area: "health", score: scoreOf(val(c("dinam").verdict) + val(res.chovva.verdict) + val(res.papa.verdict), 1, -1), why: [], text: [
      ...line(c("dinam")),
      bi(`Chovva (Mars) dosham: ${V[res.chovva.verdict][0]}. ${res.chovva.detail[0]} Mars energy is best balanced when both partners carry it equally.`, `කුජ දෝෂය: ${V[res.chovva.verdict][1]}. ${res.chovva.detail[1]} දෙදෙනාටම සමානව ඇති විට කුජ ශක්තිය හොඳින් සමබර වේ.`),
      bi(`Papasamyam: ${V[res.papa.verdict][0]}. ${res.papa.detail[0]}`, `පාපසාම්‍යය: ${V[res.papa.verdict][1]}. ${res.papa.detail[1]}`),
    ] },
  ];

  // Coming years: which bhuktis favour marriage for each partner.
  const lords = (x: Chart) => ({ seventh: SIGNS[(x.lagna.sign + 6) % 12].lord as PlanetId, first: SIGNS[x.lagna.sign].lord as PlanetId });
  const favour = (x: Chart, d: Date) => {
    const md = x.dashas.find((p) => p.start <= d && p.end > d), ad = md?.sub.find((p) => p.start <= d && p.end > d);
    if (!md || !ad) return { ad: undefined, v: 0 };
    const l = lords(x), good: PlanetId[] = ["Venus", "Jupiter", l.seventh, l.first];
    return { ad: ad.lord, md: md.lord, v: good.includes(ad.lord) ? 1 : (["Saturn", "Rahu", "Ketu"] as PlanetId[]).includes(ad.lord) && ad.lord !== l.seventh ? -1 : 0 };
  };
  const timing: TimingItem[] = [];
  for (let y = now; y <= now + 10; y++) {
    const d = new Date(Date.UTC(y, 6, 1));
    const b = favour(bride, d), g = favour(groom, d);
    if (!b.ad || !g.ad) continue;
    const both = b.v > 0 && g.v > 0;
    timing.push({
      when: bi(`${y} · bride ${b.md}–${b.ad} · groom ${g.md}–${g.ad}`, `${y} · මනාලිය ${pn(b.md!)[1]}–${pn(b.ad)[1]} · මනාලයා ${pn(g.md!)[1]}–${pn(g.ad)[1]}`),
      text: bi(both ? "Both partners run bhuktis that favour marriage — a strong year for the wedding and for starting married life." : b.v > 0 || g.v > 0 ? `One partner (${b.v > 0 ? "bride" : "groom"}) has a marriage-favouring bhukti — a possible year; choose the date carefully with a muhurtham.` : b.v < 0 || g.v < 0 ? "A slower bhukti for at least one partner — better for preparation than for the ceremony." : "A neutral year for marriage timing.",
        both ? "දෙදෙනාම විවාහයට හිතකර අන්තර් දශා ගත කරයි — මංගල්‍යයට හා විවාහ ජීවිතය ආරම්භයට ප්‍රබල වසරකි." : b.v > 0 || g.v > 0 ? `එක් අයෙකුට (${b.v > 0 ? "මනාලියට" : "මනාලයාට"}) විවාහයට හිතකර අන්තර් දශාවක් — හැකි වසරකි; මුහුර්තයක් සමඟ දිනය ප්‍රවේශමෙන් තෝරන්න.` : b.v < 0 || g.v < 0 ? "අවම වශයෙන් එක් අයෙකුට මන්දගාමී අන්තර් දශාවක් — උත්සවයට වඩා සූදානම් වීමට හොඳයි." : "විවාහ කාලය සඳහා මධ්‍යස්ථ වසරකි."),
      score: scoreOf(b.v + g.v, 2, -1), current: y === now, past: false,
    });
  }

  const marriageDelay = KERALA_GENERAL[3];
  return {
    id: "porutham",
    name: bi("Porutham — marriage matching", "පොරුත්තම් — විවාහ ගැළපීම"),
    overview: [
      bi(`Bride ${bride.input.name} (${star(bride)[0]}) and groom ${groom.input.name} (${star(groom)[0]}). Kerala Dasa Porutham compares the two birth stars and Moon signs in ten ways; the score is ${res.goodCount} of 10, and the overall verdict is: ${res.overall === "good" ? "a good match" : res.overall === "medium" ? "an average match" : "not recommended without a detailed check"}.`, `මනාලිය ${bride.input.name} (${star(bride)[1]}) හා මනාලයා ${groom.input.name} (${star(groom)[1]}). කේරළ දශ පොරුත්තම උපන් නැකත් දෙක හා චන්ද්‍ර රාශි දෙක ආකාර දහයකින් සසඳයි; ලකුණු 10 න් ${res.goodCount} යි, සමස්ත තීරණය: ${res.overall === "good" ? "හොඳ ගැළපීමකි" : res.overall === "medium" ? "මධ්‍යම ගැළපීමකි" : "විස්තරාත්මක පරීක්ෂාවකින් තොරව නිර්දේශ නොකෙරේ"}.`),
      bi(`${!res.rajjuOk || !res.vedhaOk ? "Rajju or Vedha does not match — in Kerala tradition this outweighs a good total, so consult an experienced astrologer before deciding." : "Rajju and Vedha — the two decisive checks — both pass."} Porutham looks at the stars only; the full horoscopes (7th house, Venus, dashas) should also be compared.`, `${!res.rajjuOk || !res.vedhaOk ? "රජ්ජුව හෝ වේධය නොගැළපේ — කේරළ සම්ප්‍රදායේ මෙය හොඳ මුළු ලකුණු ඉක්මවා යන බැවින් තීරණයට පෙර පළපුරුදු ජ්‍යොතිෂවේදියෙකු හමුවන්න." : "තීරණාත්මක පරීක්ෂා දෙක වන රජ්ජුව හා වේධය දෙකම සමත් වේ."} පොරුත්තම නැකත් පමණක් බලයි; සම්පූර්ණ කේන්දර (7 වැනි භාවය, සිකුරු, දශා) ද සැසඳිය යුතුය.`),
    ],
    areas,
    timing,
    advice: [
      bi("Love, respect, shared values and both families' blessing matter more than any score — use Porutham as one guide among many.", "ආදරය, ගෞරවය, පොදු වටිනාකම් හා පවුල් දෙකේම ආශීර්වාදය ඕනෑම ලකුණකට වඩා වැදගත් — පොරුත්තම බොහෝ මඟපෙන්වීම් අතරින් එකක් ලෙස භාවිත කරන්න."),
      bi("Fix the wedding date with a Muhurtham in one of the favourable years above.", "ඉහත හිතකර වසරකින් මුහුර්තයක් සමඟ මංගල දිනය නියම කරන්න."),
    ],
    remedies: [
      ...(res.chovva.verdict !== "good" ? [bi(`For Chovva dosham: worship ${KERALA_PARIHARA.Mars.deity[0]}; ${KERALA_PARIHARA.Mars.vazhipadu[0]}. In Sri Lanka, a Tuesday offering at Kataragama is the usual equivalent.`, `කුජ දෝෂය සඳහා: ${KERALA_PARIHARA.Mars.deity[1]} වන්දනා කරන්න; ${KERALA_PARIHARA.Mars.vazhipadu[1]}. ශ්‍රී ලංකාවේ අඟහරුවාදා කතරගම පූජාවක් සාමාන්‍ය සමානකමයි.`)] : []),
      ...(res.overall !== "good" ? [bi(`${marriageDelay.when[0]}: ${marriageDelay.what[0]}`, `${marriageDelay.when[1]}: ${marriageDelay.what[1]}`)] : []),
      bi("Before the wedding, both families can offer a joint pooja or dana together — a traditional way to begin with harmony.", "මංගල්‍යයට පෙර පවුල් දෙකම එක්ව පූජාවක් හෝ දානයක් පිරිනැමීම සමගියෙන් ආරම්භ කිරීමේ සාම්ප්‍රදායික ක්‍රමයකි."),
    ],
    method: bi("Kerala Dasa Porutham counted from the bride's star/rasi to the groom's; Chovva dosham = Mars in 2/4/7/8/12 from Lagna, Moon and Venus; Papasamyam = simple malefic count; favourable years = both partners' Vimshottari bhukti lords among Venus, Jupiter, the 7th lord and the Lagna lord.", "කේරළ දශ පොරුත්තම; කුජ දෝෂය; පාපසාම්‍යය; දෙදෙනාගේම විම්ශෝත්තරී අන්තර් දශා අනුව හිතකර වසර."),
  };
}
