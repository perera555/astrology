// Shared vocabulary for the Indian-system readings (Jaimini, Tajika, KP).
import { HOUSES, PLANETS, REMEDIES, SIGNS, type PlanetId } from "../astro/constants";
import type { Bi } from "./types";

export const pn = (p: PlanetId): Bi => [p, PLANETS[p].sinhala];
export const sn = (s: number): Bi => [`${SIGNS[s].sanskrit} (${SIGNS[s].name})`, SIGNS[s].sinhala];

const HOUSE_SI = [
  "ස්වයං, ශරීරය, පෞරුෂය සහ ජීවිතයේ දිශාව",
  "ධනය, පවුල, කථනය, ආහාර සහ මුල් අධ්‍යාපනය",
  "ධෛර්යය, බාල සහෝදරයන්, කෙටි ගමන් සහ උත්සාහය",
  "මව, නිවස, ඉඩම්, වාහන සහ අභ්‍යන්තර සතුට",
  "දරුවන්, බුද්ධිය, නිර්මාණශීලීත්වය, ආදරය සහ පෙර පින",
  "සෞඛ්‍යය, සතුරන්, ණය, සේවය සහ නඩු",
  "විවාහය, සහකරු, හවුල්කාරිත්වය සහ ගනුදෙනු",
  "ආයුෂ, පරිවර්තනය, උරුමය සහ සැඟවුණු දේ",
  "පියා, භාග්‍යය, ආගම, උසස් අධ්‍යාපනය සහ දිගු ගමන්",
  "රැකියාව, තත්ත්වය, කීර්තිය සහ ලෝකයේ ක්‍රියා",
  "ලාභ, ආදායම, වැඩිමහල් සහෝදරයන්, මිතුරන් සහ ප්‍රාර්ථනා ඉටුවීම",
  "වියදම්, විදේශ, නින්ද, හුදකලාව සහ මෝක්ෂය",
];
export const houseTheme = (h: number): Bi => [HOUSES[h - 1].theme, HOUSE_SI[h - 1]];

/** What a planet brings when it rules a period or a key role (short, bilingual). */
export const PLANET_GIFT: Record<PlanetId, Bi> = {
  Sun: ["authority, recognition, government links and confidence", "අධිකාරය, පිළිගැනීම, රජයේ සම්බන්ධතා සහ ආත්ම විශ්වාසය"],
  Moon: ["public contact, comfort, travel and emotional matters", "මහජන සම්බන්ධතා, සුවපහසුව, ගමන් සහ හැඟීම් කරුණු"],
  Mars: ["energy, property, competition, courage and quick action", "ශක්තිය, දේපළ, තරඟය, ධෛර්යය සහ ඉක්මන් ක්‍රියා"],
  Mercury: ["study, trade, writing, communication and intelligence", "අධ්‍යාපනය, වෙළඳාම, ලේඛනය, සන්නිවේදනය සහ බුද්ධිය"],
  Jupiter: ["wisdom, children, teachers, fortune and expansion", "ප්‍රඥාව, දරුවන්, ගුරුවරුන්, භාග්‍යය සහ ව්‍යාප්තිය"],
  Venus: ["love, marriage, comforts, arts, vehicles and money", "ආදරය, විවාහය, සුවපහසුව, කලා, වාහන සහ මුදල්"],
  Saturn: ["hard work, discipline, delays that later reward, service", "වෙහෙස, විනය, පසුව ත්‍යාග දෙන ප්‍රමාද, සේවය"],
  Rahu: ["ambition, foreign links, technology and sudden change", "අභිලාෂය, විදේශ සම්බන්ධතා, තාක්ෂණය සහ හදිසි වෙනස්කම්"],
  Ketu: ["detachment, spirituality, research and endings", "නොඇලීම, ආධ්‍යාත්මය, පර්යේෂණ සහ අවසාන"],
};

const CHARITY_SI: Record<PlanetId, string> = {
  Sun: "තිරිඟු, හකුරු හෝ රතු රෙදි පූජා කරන්න; පියාට ගරු කර රැකබලා ගන්න",
  Moon: "කිරි, සහල් හෝ සුදු රෙදි දෙන්න; මවට ගරු කරන්න",
  Mars: "රතු පරිප්පු දෙන්න; සහෝදරයන්ට උදව් කරන්න; ලේ දන් දෙන්න",
  Mercury: "මුං ඇට, පොත් හෝ පාසල් උපකරණ දරුවන්ට දෙන්න",
  Jupiter: "කහ පැහැති දේ, කහ හෝ දානය ගුරුවරුන්ට හා භික්ෂූන්ට පූජා කරන්න",
  Venus: "සුදු රසකැවිලි, සුවඳ විලවුන් හෝ ඇඳුම් අසරණ කාන්තාවන්ට දෙන්න",
  Saturn: "තල තෙල්, කළු රෙදි දෙන්න; වැඩිහිටියන්ට හා කම්කරුවන්ට සේවය කරන්න",
  Rahu: "බ්ලැන්කට්, උඳු දෙන්න; අසරණ සතුන්ට ආහාර දෙන්න",
  Ketu: "ආධ්‍යාත්මික කටයුතුවලට දෙන්න; බල්ලන්ට ආහාර දෙන්න; විවිධ වර්ණ රෙදි පූජා කරන්න",
};
const DAY_SI: Record<string, string> = { Sunday: "ඉරිදා", Monday: "සඳුදා", Tuesday: "අඟහරුවාදා", Wednesday: "බදාදා", Thursday: "බ්‍රහස්පතින්දා", Friday: "සිකුරාදා", Saturday: "සෙනසුරාදා" };

/** Traditional Sri Lankan / Indian remedy for a planet, with a reason. */
export function planetRemedy(p: PlanetId, why: Bi): Bi {
  const r = REMEDIES[p];
  return [
    `${p} (${why[0]}): on ${r.day}s chant "${r.mantra}" (108×); ${r.charity}; worship ${r.deity}. Gem: ${r.gem} — wear only after an astrologer checks the full chart.`,
    `${PLANETS[p].sinhala} (${why[1]}): ${DAY_SI[r.day]} දිනවල "${r.mantra}" (108 වරක්) ජප කරන්න; ${CHARITY_SI[p]}; ${r.deity} වන්දනා කරන්න. මැණික: ${r.gem} — සම්පූර්ණ කේන්දරය ජ්‍යොතිෂවේදියෙකු පරීක්ෂා කළ පසු පමණක් පළඳින්න.`,
  ];
}

export const BENEFICS: PlanetId[] = ["Jupiter", "Venus", "Mercury", "Moon"];
export const MALEFICS: PlanetId[] = ["Saturn", "Mars", "Rahu", "Ketu", "Sun"];
