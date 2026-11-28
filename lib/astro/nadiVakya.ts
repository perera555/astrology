// Nadi Vakya (නාඩි වාක්‍ය) — classical Bhrigu Nandi Nadi (BNN) combination sentences.
// A vakya is produced only when the two planets are actually connected in this chart
// (same sign, 2nd, 12th, 5th, 9th or 7th from each other — the BNN rule).
import { PLANETS, type PlanetId } from "./constants";
import { connectedTo } from "./nadi";
import type { Chart } from "./engine";

// key = two planet ids sorted alphabetically, joined by "+"
const V: Record<string, [string, string]> = {
  "Jupiter+Venus": ["Jupiter (self) joined with Venus (wife/wealth): a learned, respected life; a cultured spouse and comforts at home; wealth through good conduct.", "ගුරු (ජීවය) සිකුරු (භාර්යාව/ධනය) සමඟ එක් වූ කල — උගත්, ගෞරවනීය ජීවිතයක්; සංස්කෘතික සහකරුවෙක් සහ නිවසේ සැප; යහපත් හැසිරීමෙන් ධනය."],
  "Jupiter+Saturn": ["Jupiter with Saturn (karma): a dutiful, hard-working life; a steady career that rises late but lasts; respect through service.", "ගුරු ශනි (කර්මය) සමඟ — යුතුකම් ඉටු කරන, වෙහෙස මහන්සි වන ජීවිතයක්; ප්‍රමාදව නැඟී දිගු කල් පවතින ස්ථාවර රැකියාවක්; සේවයෙන් ගෞරවය."],
  "Jupiter+Mars": ["Jupiter with Mars: courage with wisdom; land and property, brothers' support; success in technical, legal or leadership roles.", "ගුරු කුජ සමඟ — ප්‍රඥාව සමඟ ධෛර්යය; ඉඩම් හා දේපළ, සහෝදරයන්ගේ සහාය; තාක්ෂණික, නීති හෝ නායකත්ව තනතුරුවල සාර්ථකත්වය."],
  "Jupiter+Mercury": ["Jupiter with Mercury: sharp intellect and skill in speech, trade, accounts or teaching; education brings name.", "ගුරු බුධ සමඟ — තියුණු බුද්ධිය, කථනය, වෙළඳාම, ගණකාධිකරණය හෝ ඉගැන්වීමේ දක්ෂතාව; අධ්‍යාපනයෙන් නම්බුව."],
  "Jupiter+Moon": ["Jupiter with Moon (Gaja-Kesari in Nadi): a kind mind, the mother's blessing, public respect and fame.", "ගුරු චන්ද්‍ර සමඟ (ගජකේසරී) — කරුණාවන්ත මනස, මවගේ ආශීර්වාදය, ජනතා ගෞරවය සහ කීර්තිය."],
  "Jupiter+Sun": ["Jupiter with Sun: a soul of dharma; government favour, a respected father, positions of authority.", "ගුරු රවි සමඟ — ධාර්මික ආත්මයක්; රජයේ අනුග්‍රහය, ගෞරවනීය පියෙක්, බලතල සහිත තනතුරු."],
  "Jupiter+Rahu": ["Jupiter with Rahu: foreign influence on beliefs and work; gains through foreign lands or unusual fields; guard against misleading advisers.", "ගුරු රාහු සමඟ — විශ්වාස සහ රැකියාවට විදේශ බලපෑම; විදේශ රටවලින් හෝ අසාමාන්‍ය ක්ෂේත්‍රවලින් ලාභ; නොමඟ යවන උපදේශකයන්ගෙන් පරිස්සම් වන්න."],
  "Jupiter+Ketu": ["Jupiter with Ketu: deep spiritual leaning, interest in temples, meditation and hidden knowledge; detachment from worldly gains.", "ගුරු කේතු සමඟ — ගැඹුරු අධ්‍යාත්මික නැඹුරුව, දේවාල, භාවනාව සහ ගුප්ත දැනුමට ඇල්ම; ලෞකික ලාභවලින් වෛරාග්‍යය."],
  "Saturn+Venus": ["Venus with Saturn: marriage may be delayed or to an older/mature partner; income from steady business, vehicles, land or arts.", "සිකුරු ශනි සමඟ — විවාහය ප්‍රමාද විය හැක, නැතහොත් වයසින් වැඩි/පරිණත සහකරුවෙක්; ස්ථාවර ව්‍යාපාර, වාහන, ඉඩම් හෝ කලාවෙන් ආදායම."],
  "Mars+Venus": ["Venus with Mars: strong attraction and passion; love marriage tendency; income from vehicles, land, beauty or engineering.", "සිකුරු කුජ සමඟ — දැඩි ආකර්ෂණය සහ ආවේගය; ප්‍රේම විවාහ නැඹුරුව; වාහන, ඉඩම්, රූපලාවණ්‍ය හෝ ඉංජිනේරු ක්ෂේත්‍රයෙන් ආදායම."],
  "Mercury+Venus": ["Venus with Mercury: artistic intelligence, a youthful charming spouse; earnings through trade, media, design or finance.", "සිකුරු බුධ සමඟ — කලාත්මක බුද්ධිය, තරුණ ආකර්ෂණීය සහකරුවෙක්; වෙළඳාම, මාධ්‍ය, නිර්මාණ හෝ මූල්‍ය කටයුතුවලින් ඉපැයීම."],
  "Moon+Venus": ["Venus with Moon: a beautiful, emotional nature; comforts, good food and vehicles; a caring spouse.", "සිකුරු චන්ද්‍ර සමඟ — ලස්සන, හැඟීම්බර ස්වභාවය; සැප පහසු, හොඳ ආහාර සහ වාහන; රැකබලා ගන්නා සහකරුවෙක්."],
  "Sun+Venus": ["Venus with Sun: a dignified spouse from a good family; ego clashes in marriage need patience; government links bring wealth.", "සිකුරු රවි සමඟ — හොඳ පවුලකින් ගෞරවනීය සහකරුවෙක්; විවාහයේ මමත්ව ගැටුම්වලට ඉවසීම අවශ්‍යයි; රජයේ සම්බන්ධතා ධනය ගෙනෙයි."],
  "Rahu+Venus": ["Venus with Rahu: attraction to foreign or unusual partners; luxury and sudden gains, but avoid secret affairs and overspending.", "සිකුරු රාහු සමඟ — විදේශීය හෝ අසාමාන්‍ය සහකරුවන්ට ආකර්ෂණය; සුඛෝපභෝගී සහ හදිසි ලාභ, නමුත් රහස් සබඳතා සහ අධික වියදම් වළක්වන්න."],
  "Ketu+Venus": ["Venus with Ketu: detachment in relationships, possible break or delay; strong devotion and artistic spirituality.", "සිකුරු කේතු සමඟ — සබඳතාවල වෛරාග්‍යය, වෙන්වීමක් හෝ ප්‍රමාදයක් විය හැක; දැඩි භක්තිය සහ කලාත්මක අධ්‍යාත්මිකත්වය."],
  "Mars+Saturn": ["Saturn with Mars: hard struggle in career, technical or engineering work, machines, land or police; take care against injuries and accidents.", "ශනි කුජ සමඟ — රැකියාවේ දැඩි අරගලය, තාක්ෂණික හෝ ඉංජිනේරු වැඩ, යන්ත්‍ර, ඉඩම් හෝ පොලිසිය; තුවාල සහ අනතුරුවලින් පරිස්සම් වන්න."],
  "Mercury+Saturn": ["Saturn with Mercury: careful, methodical work — accounts, law, IT, clerical or trade; success through patience and detail.", "ශනි බුධ සමඟ — ප්‍රවේශම් සහිත, ක්‍රමානුකූල වැඩ — ගිණුම්, නීතිය, තොරතුරු තාක්ෂණය, ලිපිකරු හෝ වෙළඳාම; ඉවසීමෙන් සහ සවිස්තරාත්මක බවෙන් සාර්ථකත්වය."],
  "Moon+Saturn": ["Saturn with Moon: a serious, sometimes worried mind; responsibility for the mother; career with the public or many changes; meditation brings peace.", "ශනි චන්ද්‍ර සමඟ — බරපතළ, සමහර විට කනස්සලු මනසක්; මව කෙරෙහි වගකීම; මහජනතාව සමඟ හෝ බොහෝ වෙනස්කම් සහිත රැකියාවක්; භාවනාව සාමය ගෙනෙයි."],
  "Saturn+Sun": ["Saturn with Sun: tension with the father or superiors; delayed recognition; success after the 36th year through persistence.", "ශනි රවි සමඟ — පියා හෝ ඉහළ නිලධාරීන් සමඟ ආතතිය; ප්‍රමාද වූ පිළිගැනීම; නොනවතින උත්සාහයෙන් 36 වන වියෙන් පසු සාර්ථකත්වය."],
  "Rahu+Saturn": ["Saturn with Rahu: work abroad or with foreigners, large organisations, technology; sudden career changes; heavy karma to settle through service.", "ශනි රාහු සමඟ — විදේශයේ හෝ විදේශිකයන් සමඟ රැකියාව, විශාල ආයතන, තාක්ෂණය; හදිසි රැකියා වෙනස්කම්; සේවයෙන් නිරාකරණය කළ යුතු බර කර්මයක්."],
  "Ketu+Saturn": ["Saturn with Ketu: breaks in career, renunciation tendency; skill in research, medicine or spiritual service.", "ශනි කේතු සමඟ — රැකියාවේ බාධා, අත්හැරීමේ නැඹුරුව; පර්යේෂණ, වෛද්‍ය හෝ අධ්‍යාත්මික සේවයේ දක්ෂතාව."],
  "Mars+Mercury": ["Mars with Mercury: quick, sharp mind; skill in engineering, computing, debate or trade; avoid harsh words.", "කුජ බුධ සමඟ — ඉක්මන්, තියුණු මනස; ඉංජිනේරු, පරිගණක, විවාද හෝ වෙළඳාමේ දක්ෂතාව; රළු වචනවලින් වළකින්න."],
  "Mars+Moon": ["Mars with Moon (Chandra-Mangala): earning ability, emotional strength; wealth through land, property or business.", "කුජ චන්ද්‍ර සමඟ (චන්ද්‍ර-මංගල) — ඉපැයීමේ හැකියාව, හැඟීම්වල ශක්තිය; ඉඩම්, දේපළ හෝ ව්‍යාපාරයෙන් ධනය."],
  "Mars+Sun": ["Mars with Sun: strong will and leadership; government, defence, medicine or engineering; quick temper needs control.", "කුජ රවි සමඟ — දැඩි අධිෂ්ඨානය සහ නායකත්වය; රජය, ආරක්ෂක, වෛද්‍ය හෝ ඉංජිනේරු ක්ෂේත්‍ර; ඉක්මන් කෝපය පාලනය කළ යුතුයි."],
  "Mars+Rahu": ["Mars with Rahu: bold, daring actions; success in technology, machines or abroad; avoid risks with fire, vehicles and disputes.", "කුජ රාහු සමඟ — නිර්භීත, එඩිතර ක්‍රියා; තාක්ෂණය, යන්ත්‍ර හෝ විදේශයේ සාර්ථකත්වය; ගින්න, වාහන සහ ආරවුල් සම්බන්ධ අවදානම් වළක්වන්න."],
  "Ketu+Mars": ["Mars with Ketu: sudden events, interest in surgery, martial arts or occult; care with sharp objects and accidents.", "කුජ කේතු සමඟ — හදිසි සිදුවීම්, ශල්‍යකර්ම, සටන් කලා හෝ ගුප්ත විද්‍යාවට ඇල්ම; තියුණු උපකරණ සහ අනතුරුවලින් පරිස්සම් වන්න."],
  "Mercury+Moon": ["Mercury with Moon: a creative, changing mind; writing, media, trade or travel; good memory.", "බුධ චන්ද්‍ර සමඟ — නිර්මාණශීලී, වෙනස් වන මනසක්; ලිවීම, මාධ්‍ය, වෙළඳාම හෝ සංචාරය; හොඳ මතක ශක්තිය."],
  "Mercury+Sun": ["Mercury with Sun (Budha-Aditya): intelligence and recognition; government, administration, accounts or education.", "බුධ රවි සමඟ (බුධාදිත්‍ය) — බුද්ධිය සහ පිළිගැනීම; රජය, පරිපාලනය, ගිණුම් හෝ අධ්‍යාපනය."],
  "Mercury+Rahu": ["Mercury with Rahu: clever with technology, foreign languages and new media; check documents and contracts carefully.", "බුධ රාහු සමඟ — තාක්ෂණය, විදේශ භාෂා සහ නව මාධ්‍යවල දක්ෂයි; ලේඛන සහ ගිවිසුම් ප්‍රවේශමෙන් පරීක්ෂා කරන්න."],
  "Ketu+Mercury": ["Mercury with Ketu: deep, intuitive intellect; mathematics, astrology, computing or research.", "බුධ කේතු සමඟ — ගැඹුරු, අන්තර්ඥානමය බුද්ධිය; ගණිතය, ජ්‍යොතිෂය, පරිගණක හෝ පර්යේෂණ."],
  "Moon+Sun": ["Sun with Moon: father and mother both shape the life strongly; a balanced will and mind when supported.", "රවි චන්ද්‍ර සමඟ — පියා සහ මව යන දෙදෙනාම ජීවිතය දැඩි ලෙස හැඩගස්වයි; සහාය ලැබුණු විට සමබර අධිෂ්ඨානය සහ මනස."],
  "Moon+Rahu": ["Moon with Rahu: a restless mind, desire for foreign travel and change; meditation and the mother's blessings calm it.", "චන්ද්‍ර රාහු සමඟ — නොසන්සුන් මනසක්, විදේශ සංචාර සහ වෙනස්කම් සඳහා ආශාව; භාවනාව සහ මවගේ ආශීර්වාදය එය සන්සුන් කරයි."],
  "Ketu+Moon": ["Moon with Ketu: a sensitive, spiritual mind; detachment; pilgrimages and meditation bring peace.", "චන්ද්‍ර කේතු සමඟ — සංවේදී, අධ්‍යාත්මික මනසක්; වෛරාග්‍යය; වන්දනා ගමන් සහ භාවනාව සාමය ගෙනෙයි."],
  "Rahu+Sun": ["Sun with Rahu: obstacles from authority or to the father; fame through unusual or foreign paths.", "රවි රාහු සමඟ — බලධාරීන්ගෙන් හෝ පියාට බාධා; අසාමාන්‍ය හෝ විදේශ මාර්ගවලින් කීර්තිය."],
  "Ketu+Sun": ["Sun with Ketu: a spiritual soul, less interest in ego and status; father may be religious or distant.", "රවි කේතු සමඟ — අධ්‍යාත්මික ආත්මයක්, මමත්වය සහ තත්ත්වය කෙරෙහි අඩු උනන්දුව; පියා ආගමික හෝ දුරස්ථ විය හැක."],
};

const REL_SI: Record<string, string> = { conjunct: "එකම රාශියේ", "in front (2nd)": "ඉදිරියෙන් (2 වන)", "behind (12th)": "පිටුපසින් (12 වන)", "in trine": "ත්‍රිකෝණයේ (5/9)", opposite: "සප්තමයේ (7 වන)" };

export interface Vakya { a: PlanetId; b: PlanetId; relation: string; text: string }

export function nadiVakyas(chart: Chart, si: boolean): Vakya[] {
  const seen = new Set<string>();
  const out: Vakya[] = [];
  // Jupiter (jeeva/self) first, then Venus, Saturn (karma), and the others — BNN reading order
  const order: PlanetId[] = ["Jupiter", "Venus", "Saturn", "Mars", "Mercury", "Moon", "Sun", "Rahu", "Ketu"];
  for (const a of order) {
    for (const c of connectedTo(chart, a)) {
      const key = [a, c.id].sort().join("+");
      if (seen.has(key) || !V[key]) continue;
      seen.add(key);
      const rel = si ? REL_SI[c.relation] ?? c.relation : c.relation;
      out.push({ a, b: c.id, relation: si ? `${PLANETS[a].sinhala} සිට ${PLANETS[c.id].sinhala} ${rel}` : `${c.id} ${c.relation} from ${a}`, text: V[key][si ? 1 : 0] });
    }
  }
  return out;
}
