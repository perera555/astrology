// Written reading for Islamic-era astrology — Hijri date, planetary day/hour, lunar mansion, yearly revolutions.
// Area tags per mansion are taken only from the wording of its Picatrix/Agrippa judgement (e.g. "gain by merchandise"
// → money +, "hinders wedlock" → marriage −); no fortunate/unfortunate label is invented.
import { HIJRI_MONTHS, MANSIONS, revolution, type IslamicChart } from "../islamic/engine";
import type { P7 } from "../hellenistic/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

type Tag = Partial<Record<"money" | "marriage" | "health" | "foreign" | "family" | "career", 1 | -1>>;
const TAGS: Tag[] = [
  { foreign: 1, marriage: -1 }, { money: 1 }, { foreign: 1 }, { money: -1, marriage: -1 }, { health: 1, foreign: 1 }, { money: -1 }, { money: 1, marriage: 1 },
  { marriage: 1, foreign: 1 }, { money: -1, foreign: -1, marriage: -1 }, { marriage: 1, family: 1 }, { foreign: 1, money: 1 }, { money: 1, foreign: -1 }, { money: 1, foreign: 1 }, { marriage: 1, health: 1, foreign: -1 },
  { money: 1, foreign: -1 }, { foreign: -1, marriage: -1, money: -1 }, { marriage: 1, family: 1, money: 1 }, { marriage: -1, family: 1 }, { career: 1 }, { money: -1 }, { money: 1, family: 1, foreign: 1 },
  { health: 1 }, { health: 1 }, { marriage: 1, career: 1 }, { career: 1, family: 1, marriage: -1 }, { marriage: 1 }, { money: 1, health: 1, family: -1 }, { money: 1, foreign: 1 },
];
const P_SI: Record<P7, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
const DAY_NAME: Bi[] = [["Sunday", "ඉරිදා"], ["Monday", "සඳුදා"], ["Tuesday", "අඟහරුවාදා"], ["Wednesday", "බදාදා"], ["Thursday", "බ්‍රහස්පතින්දා"], ["Friday", "සිකුරාදා"], ["Saturday", "සෙනසුරාදා"]];
const HOUR_NATURE: Record<P7, Bi> = {
  Sun: ["authority, dealings with rulers and officials", "බලය, පාලකයන් හා නිලධාරීන් සමඟ කටයුතු"], Moon: ["journeys, the public and changing affairs", "ගමන්, මහජනතාව හා වෙනස් වන කටයුතු"],
  Mercury: ["writing, study, trade and messages", "ලිවීම, අධ්‍යයනය, වෙළඳාම හා පණිවිඩ"], Venus: ["love, marriage, art and pleasure", "ආදරය, විවාහය, කලාව හා සතුට"],
  Mars: ["courage, competition, surgery and conflict", "ධෛර්යය, තරඟය, ශල්‍යකර්ම හා ගැටුම්"], Jupiter: ["religion, justice, wealth and honour", "ආගම, යුක්තිය, ධනය හා ගෞරවය"],
  Saturn: ["land, patience, old things and hard labour", "ඉඩම්, ඉවසීම, පැරණි දේ හා දුෂ්කර ශ්‍රමය"],
};
const tone = (p: P7) => (p === "Jupiter" || p === "Venus" ? 1 : p === "Saturn" || p === "Mars" ? -1 : 0);
const SACRED = [1, 7, 11, 12]; // Muḥarram, Rajab, Dhū al-Qa'da, Dhū al-Ḥijja

export function islamicReading(c: IslamicChart, now: number): SystemReading {
  const m = MANSIONS[c.mansion], tg = TAGS[c.mansion];
  const h = c.hour;
  const mTxt: Bi = [`The Moon at your birth stood in the ${c.mansion + 1}th lunar mansion, ${m.name} (Latin "${m.agrippa}"). Picatrix, as transmitted by Agrippa, says this mansion ${m.en}.`, `ඔබේ උපතේදී සඳු ${c.mansion + 1} වැනි චන්ද්‍ර මන්දිරය වන ${m.name} (ලතින් "${m.agrippa}") හි විය. පිකාට්‍රික්ස් (ඇග්‍රිපා හරහා) පවසන්නේ මෙම මන්දිරය ${m.si} බවයි.`];
  const hTxt: Bi = h
    ? [`You were born on a ${DAY_NAME[h.weekday][0]} — the day of ${h.dayRuler} — in the ${h.hourNo}th planetary hour (${h.isDay ? "a day hour" : "a night hour"} of ${h.hourLengthMin.toFixed(0)} minutes), ruled by ${h.hourRuler}: ${HOUR_NATURE[h.hourRuler][0]}.`, `ඔබ ${DAY_NAME[h.weekday][1]} — ${P_SI[h.dayRuler]}ගේ දිනයේ — ${h.hourNo} වැනි ග්‍රහ හෝරාවේ (${h.isDay ? "දිවා" : "රාත්‍රී"} හෝරාවක්, මිනිත්තු ${h.hourLengthMin.toFixed(0)}) උපන්නේය; හෝරා අධිපති ${P_SI[h.hourRuler]}: ${HOUR_NATURE[h.hourRuler][1]}.`]
    : ["The Sun does not rise or set on this date at your latitude, so planetary hours cannot be computed.", "ඔබේ අක්ෂාංශයේ මෙම දිනයේ හිරු උදා/බැසීම නොවන බැවින් ග්‍රහ හෝරා ගණනය කළ නොහැක."];
  const area = (a: AreaReading["area"], s: number, text: Bi[]): AreaReading => ({ area: a, score: scoreOf(s, 1, -1), text, why: [] });
  const tagLine = (k: keyof Tag, en: [string, string], si: [string, string]): Bi => tg[k] === 1 ? [en[0], si[0]] : tg[k] === -1 ? [en[1], si[1]] : ["Your birth mansion's judgement does not speak directly to this matter.", "ඔබේ උපත් මන්දිරයේ විනිශ්චය මෙම කාරණය ගැන සෘජුව කථා නොකරයි."];

  const areas: AreaReading[] = [
    area("personality", (h ? tone(h.dayRuler) + tone(h.hourRuler) : 0) / 2, [mTxt, hTxt, bi(`The Moon was ${c.waxing ? "waxing (increasing in light) — traditionally a sign of growth and outward energy" : "waning (decreasing in light) — traditionally a sign of reflection and completion"}.`, `සඳු ${c.waxing ? "වැඩෙමින් (ආලෝකය වැඩිවෙමින්) — සම්ප්‍රදායිකව වර්ධනය හා බාහිර ශක්තියේ ලකුණකි" : "අඩුවෙමින් (ආලෝකය අඩුවෙමින්) — සම්ප්‍රදායිකව මෙනෙහි කිරීම හා සම්පූර්ණ කිරීමේ ලකුණකි"}.`)]),
    area("career", (tg.career ?? 0) + (h ? tone(h.hourRuler) : 0), [h ? bi(`Your hour-lord ${h.hourRuler} points to work in ${HOUR_NATURE[h.hourRuler][0]}.`, `ඔබේ හෝරා අධිපති ${P_SI[h.hourRuler]} ${HOUR_NATURE[h.hourRuler][1]} වැනි වැඩකට යොමු කරයි.`) : hTxt, tagLine("career", ["Your mansion favours victory and endeavour.", ""], ["ඔබේ මන්දිරය ජයග්‍රහණයට හා උත්සාහයට අනුග්‍රහ දක්වයි.", ""])].filter((x) => x[0])),
    area("money", tg.money ?? 0, [tagLine("money", ["Your birth mansion speaks of gain, harvests or merchandise — material increase comes naturally when you work for it.", "Your birth mansion warns of losses to harvests or wealth — build reserves and avoid risky partnerships."], ["ඔබේ උපත් මන්දිරය ලාභය, අස්වැන්න හෝ වෙළඳාම ගැන කියයි — ඔබ වැඩ කරන විට භෞතික වර්ධනය ස්වාභාවිකව එයි.", "ඔබේ උපත් මන්දිරය අස්වැන්නට හෝ ධනයට පාඩු ගැන අනතුරු අඟවයි — සංචිත ගොඩනඟා අවදානම් හවුල් වළක්වන්න."])]),
    area("marriage", tg.marriage ?? 0, [tagLine("marriage", ["Your birth mansion favours love, friendship and lasting union.", "Your birth mansion speaks of discord or hindrance to wedlock — patience and clear communication protect relationships."], ["ඔබේ උපත් මන්දිරය ආදරය, මිත්‍රත්වය හා කල් පවතින එකමුතුවට අනුග්‍රහ දක්වයි.", "ඔබේ උපත් මන්දිරය අසමගිය හෝ විවාහයට බාධා ගැන කියයි — ඉවසීම හා පැහැදිලි සන්නිවේදනය සබඳතා රකියි."])]),
    area("health", tg.health ?? 0, [tagLine("health", ["Your birth mansion is one that 'heals the sick' and 'gives health'.", ""], ["ඔබේ උපත් මන්දිරය 'රෝගීන් සුව කරන' හා 'සෞඛ්‍යය දෙන' එකකි.", ""])]),
    area("foreign", tg.foreign ?? 0, [tagLine("foreign", ["Your birth mansion is favourable for journeys and voyages.", "Your birth mansion hinders travel — plan journeys carefully."], ["ඔබේ උපත් මන්දිරය ගමන් හා මුහුදු ගමන්වලට හිතකරයි.", "ඔබේ උපත් මන්දිරය ගමන්වලට බාධා කරයි — ගමන් ප්‍රවේශමෙන් සැලසුම් කරන්න."])]),
    area("spiritual", SACRED.includes(c.hijri.month) ? 1 : 0, [bi(`Your Hijri birth date is ${c.hijri.day} ${HIJRI_MONTHS[c.hijri.month - 1]} ${c.hijri.year} AH (Umm al-Qurā calendar).${SACRED.includes(c.hijri.month) ? " You were born in one of the four sacred months of the Islamic year." : ""}${c.hijri.month === 9 ? " You were born in Ramaḍān, the month of fasting." : ""}`, `ඔබේ හිජ්රි උපන් දිනය ${c.hijri.year} ${HIJRI_MONTHS[c.hijri.month - 1]} ${c.hijri.day} (උම් අල්-කුරා දින දර්ශනය).${SACRED.includes(c.hijri.month) ? " ඔබ ඉස්ලාමීය වසරේ පූජනීය මාස හතරෙන් එකක උපන්නේය." : ""}${c.hijri.month === 9 ? " ඔබ උපවාස මාසය වන රමළාන් මාසයේ උපන්නේය." : ""}`)]),
  ];

  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < c.birthYear) continue;
    const r = revolution(c, y);
    const rm = MANSIONS[r.mansion], t = TAGS[r.mansion];
    const sum = Object.values(t).reduce<number>((a, v) => a + (v ?? 0), 0) + (r.hour ? tone(r.hour.dayRuler) : 0);
    timing.push({
      when: bi(`${y} · revolution ${r.date.toISOString().slice(0, 10)} (${r.hijri.day} ${HIJRI_MONTHS[r.hijri.month - 1]} ${r.hijri.year} AH) · Moon in ${rm.name}${r.hour ? ` · day of ${r.hour.dayRuler}` : ""}`, `${y} · ප්‍රත්‍යාවර්තනය ${r.date.toISOString().slice(0, 10)} (${r.hijri.year} ${HIJRI_MONTHS[r.hijri.month - 1]}) · සඳු ${rm.name}${r.hour ? ` · ${P_SI[r.hour.dayRuler]} දිනය` : ""}`),
      text: bi(`At this year's solar revolution the Moon is in the ${r.mansion + 1}th mansion, which ${rm.en}.${r.hour ? ` The revolution falls on the day of ${r.hour.dayRuler} in the hour of ${r.hour.hourRuler} (${HOUR_NATURE[r.hour.hourRuler][0]}).` : ""}`, `මෙම වසරේ සූර්ය ප්‍රත්‍යාවර්තනයේදී සඳු ${r.mansion + 1} වැනි මන්දිරයේ — එය ${rm.si}.${r.hour ? ` ප්‍රත්‍යාවර්තනය ${P_SI[r.hour.dayRuler]}ගේ දිනයේ, ${P_SI[r.hour.hourRuler]} හෝරාවේ (${HOUR_NATURE[r.hour.hourRuler][1]}).` : ""}`),
      score: scoreOf(sum, 1, -1), current: y === now, past: y < now,
    });
  }

  return {
    id: "islamic",
    name: bi("Islamic-era astrology", "ඉස්ලාමීය යුගයේ ජ්‍යොතිෂය"),
    overview: [
      bi(`In the Islamic golden age ('ilm al-nujūm, 9th–15th c.) astronomers such as al-Bīrūnī kept the Hijri calendar, timed affairs by planetary days and hours, and judged the Moon by its 28 mansions. You were born on ${c.hijri.day} ${HIJRI_MONTHS[c.hijri.month - 1]} ${c.hijri.year} AH with the Moon in ${m.name}${h ? `, on the day of ${h.dayRuler} in the hour of ${h.hourRuler}` : ""}.`, `ඉස්ලාමීය ස්වර්ණ යුගයේ (9–15 සියවස) අල්-බිරූනි වැනි තාරකා විද්‍යාඥයන් හිජ්රි දින දර්ශනය පවත්වා, ග්‍රහ දින හා හෝරා අනුව කටයුතු කාලනිර්ණය කර, සඳු එහි මන්දිර 28 අනුව විනිශ්චය කළහ. ඔබ ${c.hijri.year} ${HIJRI_MONTHS[c.hijri.month - 1]} ${c.hijri.day} දින, සඳු ${m.name} මන්දිරයේ සිටියදී${h ? `, ${P_SI[h.dayRuler]}ගේ දිනයේ ${P_SI[h.hourRuler]} හෝරාවේ` : ""} උපන්නේය.`),
      bi("Note: Islamic orthodoxy has often been critical of astrological prediction; this page presents the historical scientific tradition, not religious teaching.", "සටහන: ඉස්ලාමීය ආගමික ප්‍රධාන ධාරාව බොහෝ විට ජ්‍යොතිෂ අනාවැකි විවේචනය කර ඇත; මෙම පිටුව ඉදිරිපත් කරන්නේ ඓතිහාසික විද්‍යාත්මක සම්ප්‍රදාය මිස ආගමික ඉගැන්වීම නොවේ."),
    ],
    areas,
    timing,
    advice: [
      bi("Begin important work on Thursday (day of Jupiter) or Friday (day of Venus), or in the hour of Jupiter or Venus — the classic choice of the elections books.", "මුහුර්ත පොත්වල සම්භාව්‍ය තේරීම වන බ්‍රහස්පතින්දා (ගුරු දිනය) හෝ සිකුරාදා (සිකුරු දිනය), නැතහොත් ගුරු හෝ සිකුරු හෝරාවේ වැදගත් වැඩ ආරම්භ කරන්න."),
      bi("Use the mansion of the Moon for small daily choices: travel when the Moon is in a mansion 'good for journeys', sign agreements when it favours 'friendship and gain'.", "දෛනික කුඩා තේරීම් සඳහා සඳුගේ මන්දිරය භාවිත කරන්න: 'ගමන්වලට හොඳ' මන්දිරයක සඳු සිටින විට ගමන් කරන්න, 'මිත්‍රත්වය හා ලාභයට' අනුග්‍රහ දක්වන විට ගිවිසුම් අත්සන් කරන්න."),
    ],
    remedies: [
      bi("The remedy of this tradition is ikhtiyār — choosing the time: act in favourable mansions and hours, wait in hindering ones.", "මෙම සම්ප්‍රදායේ පිළියම ඉඛ්තියාර් — කාලය තේරීමයි: හිතකර මන්දිර හා හෝරාවල ක්‍රියා කරන්න, බාධාකාරී ඒවායේ රැඳී සිටින්න."),
      bi("Charity (ṣadaqa) and supplication (du'ā') — the practices most Muslim scholars preferred to any astrological measure.", "දානය (සදකා) හා යාච්ඤාව (දුආ) — බොහෝ මුස්ලිම් විද්වතුන් ඕනෑම ජ්‍යොතිෂ ක්‍රියාමාර්ගයකට වඩා කැමති වූ පිළිවෙත්."),
    ],
    method: bi("Hijri date: ICU Umm al-Qurā calendar. Planetary day from the civil weekday of the preceding sunrise; 12 unequal day and night hours from astronomy-engine sunrise/sunset, Chaldean order. Lunar mansions: 28 equal tropical divisions from 0° Aries (Picatrix), judgements as transmitted by Agrippa, Three Books II.33. Timing: solar revolutions at the birthplace.", "හිජ්රි දිනය: උම් අල්-කුරා; ග්‍රහ හෝරා සත්‍ය හිරු උදා/බැසීමෙන්; චන්ද්‍ර මන්දිර 28 (පිකාට්‍රික්ස්/ඇග්‍රිපා); සූර්ය ප්‍රත්‍යාවර්තන."),
  };
}
