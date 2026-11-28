// Shared Sinhala helpers for built-in readings.
import { SIGNS, type PlanetId } from "../astro/constants";
import type { Dignity } from "../astro/engine";

export const PL_SI: Record<PlanetId, string> = { Sun: "ඉරු", Moon: "සඳු", Mars: "කුජ", Mercury: "බුධ", Jupiter: "ගුරු", Venus: "සිකුරු", Saturn: "සෙනසුරු", Rahu: "රාහු", Ketu: "කේතු" };
export const DIG_SI: Record<Dignity, string> = { Exalted: "උච්ච", Debilitated: "නීච", "Own sign": "ස්වක්ෂේත්‍ර", Friendly: "මිත්‍ර ක්ෂේත්‍ර", Enemy: "ශත්‍රු ක්ෂේත්‍ර", Neutral: "සම ක්ෂේත්‍ර" };
export const ordSi = (n: number) => `${n} වන`;
export const signSi = (i: number) => SIGNS[i].sinhala;
export const isSinhala = (s: string) => /[඀-෿]/.test(s);

export const HOUSES_SI = [
  { name: "තනු භාවය", theme: "තමා, ශරීරය, පෞරුෂය සහ සමස්ත ජීවන දිශාව", short: "තමා" },
  { name: "ධන භාවය", theme: "ධනය, පවුල, කතාව, ආහාර සහ මූලික අධ්‍යාපනය", short: "ධනය සහ පවුල" },
  { name: "සහජ භාවය", theme: "ධෛර්යය, බාල සහෝදරයන්, කෙටි ගමන්, දක්ෂතා සහ උත්සාහය", short: "ධෛර්යය සහ සහෝදරයන්" },
  { name: "සුඛ භාවය", theme: "මව, නිවස, ඉඩම්, වාහන, අභ්‍යන්තර සතුට සහ පාසල් අධ්‍යාපනය", short: "නිවස සහ මව" },
  { name: "පුත්‍ර භාවය", theme: "දරුවන්, බුද්ධිය, නිර්මාණශීලීත්වය, ප්‍රේමය සහ පෙර පින", short: "දරුවන් සහ බුද්ධිය" },
  { name: "රිපු භාවය", theme: "සෞඛ්‍යය, සතුරන්, ණය, සේවය, නඩු සහ එදිනෙදා වැඩ", short: "සෞඛ්‍යය සහ බාධා" },
  { name: "කලත්‍ර භාවය", theme: "විවාහය, සහකරු/සහකාරිය, හවුල්කාරිත්වය සහ මහජන කටයුතු", short: "විවාහය සහ හවුල්කාරිත්වය" },
  { name: "ආයු භාවය", theme: "ආයුෂ, පරිවර්තනය, උරුමය, පර්යේෂණය සහ රහස් කාරණා", short: "පරිවර්තනය" },
  { name: "භාග්‍ය භාවය", theme: "පියා, වාසනාව, ආගම, උසස් අධ්‍යාපනය සහ දිගු ගමන්", short: "වාසනාව සහ ධර්මය" },
  { name: "කර්ම භාවය", theme: "වෘත්තිය, තත්ත්වය, කීර්තිය සහ ලෝකයේ ක්‍රියා", short: "වෘත්තිය" },
  { name: "ලාභ භාවය", theme: "ලාභ, ආදායම, වැඩිමහල් සහෝදරයන්, මිතුරන් සහ පැතුම් ඉටුවීම", short: "ලාභ" },
  { name: "ව්‍යය භාවය", theme: "වියදම්, විදේශ රටවල්, නින්ද, හුදෙකලාව සහ මෝක්ෂය", short: "වියදම්, විදේශ සහ මෝක්ෂය" },
];
