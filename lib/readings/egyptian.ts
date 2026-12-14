// Written reading for the Egyptian decans — by the decan of each point and its planetary (face) ruler.
import { SIGN_NAMES, SIGN_SI, type P7 } from "../hellenistic/engine";
import { DECANS, decanRuler, slowDecan, type EgyptianChart } from "../egyptian/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const P_SI: Record<string, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු", Asc: "ලග්නය", MC: "මධ්‍ය අහස", Desc: "සප්තම ලක්ෂ්‍යය" };
const RULER_GIFT: Record<P7, Bi> = {
  Sun: ["dignity, leadership and visibility", "ගෞරවය, නායකත්වය හා ප්‍රසිද්ධිය"], Moon: ["sensitivity, nurture and change", "සංවේදීතාව, රැකබලා ගැනීම හා වෙනස"],
  Mercury: ["intelligence, skill with words and trade", "බුද්ධිය, වචන හා වෙළඳාමේ දක්ෂතාව"], Venus: ["grace, love and artistry", "අලංකාරය, ආදරය හා කලාත්මකභාවය"],
  Mars: ["courage, drive and a fighting spirit", "ධෛර්යය, උත්සාහය හා සටන්කාමී ආත්මය"], Jupiter: ["generosity, wisdom and good fortune", "ත්‍යාගශීලීත්වය, ප්‍රඥාව හා වාසනාව"],
  Saturn: ["patience, depth and endurance", "ඉවසීම, ගැඹුර හා විඳදරාගැනීම"],
};
const tone = (p: P7) => (p === "Jupiter" || p === "Venus" ? 1 : p === "Mars" || p === "Saturn" ? -0.5 : 0);

export function egyptianReading(c: EgyptianChart, now: number): SystemReading {
  const pt = (id: string) => c.points.find((p) => p.id === id)!;
  const dname = (i: number): Bi => [`decan ${i + 1}, ${DECANS[i][0]} (Greek ${DECANS[i][1]}), ${SIGN_NAMES[Math.floor(i / 3)]} ${(i % 3) * 10}–${(i % 3) * 10 + 10}°`, `${i + 1} වැනි දශාංශය, ${DECANS[i][0]} (ග්‍රීක ${DECANS[i][1]}), ${SIGN_SI[Math.floor(i / 3)]} ${(i % 3) * 10}–${(i % 3) * 10 + 10}°`];
  const line = (id: string, en: string, si: string): Bi => {
    const p = pt(id), r = p.ruler;
    return [`${en} falls in ${dname(p.decan)[0]}, ruled by ${r}${p.ownFace ? " — the planet is in its own face, which strengthens it" : ""}: it colours this part of life with ${RULER_GIFT[r][0]}. ${r} itself is ${c.strength[r] >= 4 ? "well dignified, so the gift comes easily" : c.strength[r] <= -4 ? "debilitated, so the gift must be worked for" : "of middling strength"}.`, `${si} ${dname(p.decan)[1]} හි වැටේ, අධිපති ${P_SI[r]}${p.ownFace ? " — ග්‍රහයා ස්වකීය මුහුණේ සිටීමෙන් ශක්තිමත් වේ" : ""}: එය ජීවිතයේ මෙම අංශයට ${RULER_GIFT[r][1]} එක් කරයි. ${P_SI[r]} ${c.strength[r] >= 4 ? "හොඳ ගෞරවයේ සිටින බැවින් දායාදය පහසුවෙන් එයි" : c.strength[r] <= -4 ? "දුර්වල බැවින් දායාදය සඳහා උත්සාහ කළ යුතුය" : "මධ්‍යස්ථ ශක්තියෙන්"}.`];
  };
  const sc = (ids: string[]) => ids.reduce((a, id) => { const p = pt(id); return a + tone(p.ruler) + (p.ownFace ? 0.5 : 0) + (c.strength[p.ruler] >= 4 ? 0.5 : c.strength[p.ruler] <= -4 ? -0.5 : 0); }, 0);
  const area = (a: AreaReading["area"], ids: string[], text: Bi[]): AreaReading => ({ area: a, score: scoreOf(sc(ids), 1, -0.75), text, why: [] });
  const asc = pt("Asc");

  const areas: AreaReading[] = [
    area("personality", ["Asc", "Sun"], [
      bi(`At your birth the rising decan was ${dname(asc.decan)[0]}. To the Egyptians the rising of a decan marked an hour of the night — so this is literally the 'hour-star' of your birth.`, `ඔබේ උපතේදී උදාවෙමින් තිබූ දශාංශය ${dname(asc.decan)[1]}. ඊජිප්තුවරුන්ට දශාංශයක උදාව රාත්‍රියේ හෝරාවක් සලකුණු කළේය — එබැවින් මෙය ඔබේ උපතේ 'හෝරා-තාරකාව' වේ.`),
      line("Asc", "Your Ascendant", "ඔබේ ලග්නය"), line("Sun", "Your Sun", "ඔබේ ඉරු"),
    ]),
    area("career", ["MC", "Saturn"], [line("MC", "Your Midheaven", "ඔබේ මධ්‍ය අහස"), line("Saturn", "Saturn", "සෙනසුරු")]),
    area("money", ["Jupiter"], [line("Jupiter", "Jupiter", "ගුරු")]),
    area("marriage", ["Venus", "Desc"], [line("Venus", "Venus", "සිකුරු"), line("Desc", "Your Descendant (the place of partners)", "ඔබේ සප්තම ලක්ෂ්‍යය (සහකරුවන්ගේ ස්ථානය)")]),
    area("health", ["Asc", "Mars"], [line("Mars", "Mars", "කුජ"), bi("Hermetic texts linked each decan with diseases and with the timing of healing talismans; the specific lists vary between sources, so they are not reproduced here.", "හර්මෙටික් ග්‍රන්ථ එක් එක් දශාංශය රෝග හා සුව කිරීමේ ආරක්ෂණ කාලය සමඟ සම්බන්ධ කළේය; නිශ්චිත ලැයිස්තු මූලාශ්‍ර අතර වෙනස් බැවින් මෙහි ඇතුළත් නොකෙරේ.")]),
    area("family", ["Moon"], [line("Moon", "Your Moon", "ඔබේ සඳු")]),
    area("education", ["Mercury"], [line("Mercury", "Mercury", "බුධ")]),
  ];

  const keyDecans: [string, number][] = [["Sun", pt("Sun").decan], ["Moon", pt("Moon").decan], ["Asc", asc.decan], ["MC", pt("MC").decan]];
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < c.birthYear) continue;
    const d = new Date(Date.UTC(y, 6, 1));
    const jd = slowDecan("Jupiter", d), sd = slowDecan("Saturn", d);
    const jHit = keyDecans.filter(([, k]) => k === jd).map(([n]) => n), sHit = keyDecans.filter(([, k]) => k === sd).map(([n]) => n);
    timing.push({
      when: bi(`${y} · Jupiter in ${DECANS[jd][0]} (${decanRuler(jd)}) · Saturn in ${DECANS[sd][0]} (${decanRuler(sd)})`, `${y} · ගුරු ${DECANS[jd][0]} · සෙනසුරු ${DECANS[sd][0]}`),
      text: bi(
        `Jupiter passes decan ${jd + 1}, Saturn decan ${sd + 1}.${jHit.length ? ` Jupiter crosses the decan of your ${jHit.join(" and ")} — growth and help in those matters.` : ""}${sHit.length ? ` Saturn crosses the decan of your ${sHit.join(" and ")} — a year of responsibility and patience there.` : ""}${!jHit.length && !sHit.length ? " Neither touches the decans of your Sun, Moon, Ascendant or Midheaven." : ""}`,
        `ගුරු ${jd + 1} වැනි දශාංශය, සෙනසුරු ${sd + 1} වැනි දශාංශය පසු කරයි.${jHit.length ? ` ගුරු ඔබේ ${jHit.map((x) => P_SI[x]).join(" හා ")} දශාංශය හරහා යයි — එම කාරණාවල වර්ධනය හා උපකාර.` : ""}${sHit.length ? ` සෙනසුරු ඔබේ ${sHit.map((x) => P_SI[x]).join(" හා ")} දශාංශය හරහා යයි — එහි වගකීම හා ඉවසීමේ වසරකි.` : ""}${!jHit.length && !sHit.length ? " කිසිවක් ඔබේ ඉරු, සඳු, ලග්නය හෝ මධ්‍ය අහසේ දශාංශ ස්පර්ශ නොකරයි." : ""}`),
      score: scoreOf(jHit.length - sHit.length, 1, -1), current: y === now, past: y < now,
    });
  }

  return {
    id: "egyptian",
    name: bi("Egyptian decans", "ඊජිප්තු දශාංශ"),
    overview: [
      bi(`The 36 decans were star-groups whose risings told the hours of the night on Egyptian star-clocks (from c. 2100 BCE). Greek-speaking astrologers in Egypt later laid them over the zodiac as 10° segments with planetary rulers. Your rising decan is ${DECANS[asc.decan][0]} (${DECANS[asc.decan][1]}), ruled by ${asc.ruler}.`, `දශාංශ 36 ඊජිප්තු තාරකා-ඔරලෝසුවල (ක්‍රි.පූ. 2100 පමණ සිට) රාත්‍රියේ හෝරා පෙන්වූ තාරකා කණ්ඩායම් විය. පසුව ඊජිප්තුවේ ග්‍රීක භාෂා ජ්‍යොතිෂවේදීන් ඒවා ග්‍රහ අධිපතීන් සහිත 10° කොටස් ලෙස රාශි චක්‍රය මත තැබූහ. ඔබේ උදා දශාංශය ${DECANS[asc.decan][0]} (${DECANS[asc.decan][1]}), අධිපති ${P_SI[asc.ruler]}.`),
      bi("Reconstructed historical system: the names are known from monuments and papyri, but most of the meaning attached to each decan has been lost or varies between later texts.", "ප්‍රතිනිර්මාණය කළ ඓතිහාසික ක්‍රමයකි: නම් ස්මාරක හා පැපිරස්වලින් දන්නා නමුත් එක් එක් දශාංශයට අදාළ අර්ථයෙන් වැඩි කොටසක් නැති වී හෝ පසුකාලීන ග්‍රන්ථ අතර වෙනස් වේ."),
    ],
    areas,
    timing,
    advice: [
      bi(`Your rising decan's ruler, ${asc.ruler}, is your guide: cultivate ${RULER_GIFT[asc.ruler][0]}.`, `ඔබේ උදා දශාංශයේ අධිපති ${P_SI[asc.ruler]} ඔබේ මඟපෙන්වන්නාය: ${RULER_GIFT[asc.ruler][1]} වර්ධනය කරන්න.`),
      bi("Years when Jupiter crosses your Sun, Moon or Ascendant decan are the best for new beginnings.", "ගුරු ඔබේ ඉරු, සඳු හෝ ලග්න දශාංශය හරහා යන වසර නව ආරම්භවලට හොඳම වේ."),
    ],
    remedies: [
      bi("Egyptian religion approached the decans as divine guardians of time; the gentle modern echo is to mark your 'hour-star' by keeping regular night-time reflection or prayer.", "ඊජිප්තු ආගම දශාංශ කාලයේ දිව්‍ය ආරක්ෂකයන් ලෙස සැලකීය; එහි මෘදු නූතන ප්‍රතිරාවය නිතිපතා රාත්‍රී මෙනෙහි කිරීම හෝ යාච්ඤාව මගින් ඔබේ 'හෝරා-තාරකාව' සිහිපත් කිරීමයි."),
      bi("Hermetic decan talismans are historical curiosities only; for health, consult a doctor.", "හර්මෙටික් දශාංශ ආරක්ෂණ ඓතිහාසික කුතුහල පමණි; සෞඛ්‍යය සඳහා වෛද්‍යවරයෙකු හමුවන්න."),
    ],
    method: bi("36 tropical 10° decans from 0° Aries with Ancient Egyptian (Budge) and Greco-Egyptian names (Wikipedia 'Decan' table, after Budge and Gundel); rulers by the Chaldean faces; planetary strength by domicile/exaltation/triplicity/bound; timing by Jupiter and Saturn decan transits.", "0° මේෂ සිට සායන 10° දශාංශ 36, ඊජිප්තු හා ග්‍රීක-ඊජිප්තු නම්, කල්දි මුහුණු අධිපතීන්, ගුරු හා සෙනසුරු ගෝචර."),
  };
}
