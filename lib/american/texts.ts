// Meanings used by the American astrology page (English + Sinhala).
import type { WBody } from "../western/engine";
import type { NatalPoint } from "./engine";

type T2 = [string, string];

export const BODY_THEME: Record<WBody, T2> = {
  Sun: ["identity and vitality", "අනන්‍යතාවය සහ ජීව ශක්තිය"], Moon: ["emotions and home", "හැඟීම් සහ නිවස"], Mercury: ["mind, contracts and travel", "මනස, ගිවිසුම් සහ ගමන්"],
  Venus: ["love, money and pleasure", "ආදරය, මුදල් සහ සතුට"], Mars: ["energy, action and conflict", "ශක්තිය, ක්‍රියාව සහ ගැටුම්"], Jupiter: ["growth, luck and opportunity", "වර්ධනය, වාසනාව සහ අවස්ථා"],
  Saturn: ["responsibility, tests and structure", "වගකීම, පරීක්ෂණ සහ ව්‍යුහය"], Uranus: ["sudden change and freedom", "හදිසි වෙනස සහ නිදහස"], Neptune: ["dreams, intuition and confusion", "සිහින, අන්තර්ඥානය සහ ව්‍යාකූලත්වය"],
  Pluto: ["deep transformation and power", "ගැඹුරු පරිවර්තනය සහ බලය"],
};
export const NATAL_THEME: Record<NatalPoint, T2> = {
  Sun: ["your identity and vitality", "ඔබේ අනන්‍යතාවය සහ ජීව ශක්තිය"], Moon: ["your emotions, home and family", "ඔබේ හැඟීම්, නිවස සහ පවුල"], Mercury: ["your thinking and communication", "ඔබේ චින්තනය සහ සන්නිවේදනය"],
  Venus: ["your love life and finances", "ඔබේ ආදර ජීවිතය සහ මුදල්"], Mars: ["your drive and ambitions", "ඔබේ උනන්දුව සහ අභිලාෂ"], Jupiter: ["your beliefs and luck", "ඔබේ විශ්වාස සහ වාසනාව"],
  Saturn: ["your duties and long-term plans", "ඔබේ යුතුකම් සහ දිගු කාලීන සැලසුම්"], Asc: ["your body, image and new starts", "ඔබේ ශරීරය, ප්‍රතිරූපය සහ නව ආරම්භ"], MC: ["your career and reputation", "ඔබේ වෘත්තිය සහ කීර්තිය"],
};
export const ASPECT_NAME: Record<string, T2> = {
  Conjunction: ["conjunct", "යුතියේ"], Sextile: ["sextile", "ෂඩ්‍යංශයේ"], Square: ["square", "කේන්ද්‍ර දෘෂ්ටියේ"], Trine: ["trine", "ත්‍රිකෝණයේ"], Opposition: ["opposite", "සප්තම දෘෂ්ටියේ"],
};
export const SOLAR_HOUSE: T2[] = [
  ["self, health and new beginnings", "තමා, සෞඛ්‍යය සහ නව ආරම්භ"], ["money and possessions", "මුදල් සහ දේපළ"], ["communication, siblings and short trips", "සන්නිවේදනය, සහෝදරයන් සහ කෙටි ගමන්"],
  ["home and family", "නිවස සහ පවුල"], ["romance, children and creativity", "ප්‍රේමය, දරුවන් සහ නිර්මාණශීලීත්වය"], ["work, routine and health", "රැකියාව, චර්යාව සහ සෞඛ්‍යය"],
  ["partnerships and marriage", "සහකාරිත්වය සහ විවාහය"], ["shared money and transformation", "හවුල් මුදල් සහ පරිවර්තනය"], ["travel, study and beliefs", "සංචාරය, අධ්‍යාපනය සහ විශ්වාස"],
  ["career and status", "වෘත්තිය සහ තත්ත්වය"], ["friends, networks and hopes", "මිතුරන්, ජාල සහ බලාපොරොත්තු"], ["rest, secrets and spiritual retreat", "විවේකය, රහස් සහ ආධ්‍යාත්මික විවේකය"],
];
export const PHASE_TEXT: T2[] = [
  ["New phase — a fresh life cycle begins; plant seeds and start new things.", "නව අදියර — නව ජීවන චක්‍රයක් ආරම්භ වේ; බීජ සිටුවා නව දේ අරඹන්න."],
  ["Crescent phase — push forward; effort overcomes the old patterns.", "වර්ධන අදියර — ඉදිරියට යන්න; උත්සාහය පැරණි රටා ජය ගනී."],
  ["First Quarter — action and decisions; build the structure of your plans.", "පළමු කාර්තු අදියර — ක්‍රියාව සහ තීරණ; ඔබේ සැලසුම්වල ව්‍යුහය ගොඩනඟන්න."],
  ["Gibbous phase — refine and improve; preparation before results.", "ගිබස් අදියර — ඔප දමා දියුණු කරන්න; ප්‍රතිඵලවලට පෙර සූදානම."],
  ["Full phase — results and recognition; relationships come to the fore.", "පුර අදියර — ප්‍රතිඵල සහ පිළිගැනීම; සබඳතා ඉදිරියට එයි."],
  ["Disseminating phase — share what you have learned; teach and give back.", "බෙදාහැරීමේ අදියර — ඉගෙන ගත් දේ බෙදා ගන්න; උගන්වා ආපසු දෙන්න."],
  ["Last Quarter — reorientation; let go of what no longer fits.", "අවසාන කාර්තු අදියර — නැවත දිශාගත වීම; නොගැළපෙන දේ අත්හරින්න."],
  ["Balsamic phase — rest, reflection and completion before a new cycle.", "අවසාන (බාල්සමික්) අදියර — නව චක්‍රයකට පෙර විවේකය, මෙනෙහි කිරීම සහ සම්පූර්ණ කිරීම."],
];
export const SYN_PAIR: Record<string, T2> = {
  "Sun-Moon": ["core compatibility — you understand each other's needs", "මූලික ගැළපීම — එකිනෙකාගේ අවශ්‍යතා තේරුම් ගැනීම"],
  "Venus-Mars": ["romantic and physical attraction", "ප්‍රේම සහ ශාරීරික ආකර්ෂණය"],
  "Moon-Moon": ["emotional harmony and feeling at home together", "චිත්තවේගීය සමගිය සහ එකට නිවසේ සිටින හැඟීම"],
  "Mercury-Mercury": ["how well you talk and solve problems together", "එකට කතා කිරීම සහ ගැටලු විසඳීම"],
  "Venus-Venus": ["shared tastes and values", "සමාන රුචිකත්වය සහ වටිනාකම්"],
  "Sun-Sun": ["how your identities and goals fit", "ඔබ දෙදෙනාගේ අනන්‍යතා සහ ඉලක්ක ගැළපීම"],
  "Saturn": ["commitment, duty and long-term stability", "කැපවීම, යුතුකම සහ දිගු කාලීන ස්ථාවරත්වය"],
  "Asc": ["first impressions and physical chemistry", "මුල් හැඟීම සහ ශාරීරික රසායනය"],
};
export const SIGN_EN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const SIGN_SI = ["මේෂ", "වෘෂභ", "මිථුන", "කටක", "සිංහ", "කන්‍යා", "තුලා", "වෘශ්චික", "ධනු", "මකර", "කුම්භ", "මීන"];
export const SIGN_GLYPH = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
export const COMPOSITE_STYLE: T2[] = [
  ["energetic, bold and action-driven", "ශක්තිමත්, නිර්භීත සහ ක්‍රියාශීලී"], ["steady, loyal and comfort-loving", "ස්ථාවර, පක්ෂපාතී සහ සුවපහසුවට ප්‍රිය"], ["chatty, curious and playful", "කතාබහට ප්‍රිය, කුතුහලශීලී සහ විනෝදකාමී"],
  ["caring, protective and family-focused", "රැකබලා ගන්නා, ආරක්ෂා කරන සහ පවුල කේන්ද්‍රීය"], ["warm, proud and generous", "උණුසුම්, ආඩම්බර සහ ත්‍යාගශීලී"], ["practical, helpful and detail-minded", "ප්‍රායෝගික, උපකාරශීලී සහ සියුම් දේ බලන"],
  ["harmonious, social and fair", "සමගි, සමාජශීලී සහ සාධාරණ"], ["intense, private and deeply bonded", "තීව්‍ර, පෞද්ගලික සහ ගැඹුරින් බැඳුණු"], ["adventurous, optimistic and free", "වික්‍රමශීලී, ශුභවාදී සහ නිදහස්"],
  ["serious, committed and goal-oriented", "බැරෑරුම්, කැපවූ සහ ඉලක්ක කේන්ද්‍රීය"], ["friendly, unconventional and independent", "මිත්‍රශීලී, සාම්ප්‍රදායික නොවන සහ ස්වාධීන"], ["romantic, spiritual and compassionate", "ප්‍රේමණීය, ආධ්‍යාත්මික සහ කරුණාවන්ත"],
];
