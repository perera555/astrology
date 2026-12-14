// Written reading for the Arabic system — al-Bīrūnī's two lots and the Behenian stars.
import { DOMICILE, SIGN_NAMES, SIGN_SI, type P7 } from "../hellenistic/engine";
import { lotTransits, type ArabicChart, type StarContact } from "../arabic/engine";
import { M_HOUSE } from "./medieval";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const P_SI: Record<string, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු", Asc: "ලග්නය", MC: "මධ්‍ය අහස", Fortune: "භාග්‍ය ලක්ෂ්‍යය", Absent: "නොපෙනෙන දේ පිළිබඳ ලක්ෂ්‍යය" };
const STAR_TEXT: Record<string, Bi> = {
  Algol: ["intensity and danger to the head; great force that must be handled with restraint", "තීව්‍රතාව හා හිසට අනතුරු; සංයමයෙන් හැසිරවිය යුතු මහා බලයක්"],
  "Pleiades (Alcyone)": ["ambition, sensitivity and the eyes; gathering people together", "අභිලාෂය, සංවේදීතාව හා ඇස්; මිනිසුන් එක්රැස් කිරීම"],
  Aldebaran: ["courage, eloquence and honour won through integrity", "ධෛර්යය, කථිකත්වය හා අවංකභාවයෙන් ලබන ගෞරවය"],
  Capella: ["curiosity, honours and favour from the powerful", "කුතුහලය, ගෞරව හා බලවතුන්ගේ අනුග්‍රහය"],
  Sirius: ["fame, devotion and guardianship; a 'burning' brilliance", "කීර්තිය, භක්තිය හා ආරක්ෂාව; 'දැවෙන' දීප්තිය"],
  Procyon: ["sudden rise through quick action — keep steady", "ඉක්මන් ක්‍රියාවෙන් හදිසි නැගීම — ස්ථාවරව සිටින්න"],
  Regulus: ["royal honour, leadership and success — kept only by avoiding revenge", "රාජකීය ගෞරවය, නායකත්වය හා සාර්ථකත්වය — පළිගැනීම වැළැක්වීමෙන් පමණක් රැකේ"],
  Alkaid: ["leadership in hard work and mourning; care with loss", "දුෂ්කර වැඩ හා ශෝකයේ නායකත්වය; පාඩු ගැන සැලකිලිමත් වන්න"],
  Algorab: ["persistence, but also deceit and criticism around you", "නොපසුබට බව, එහෙත් අවට රැවටීම හා විවේචන"],
  Spica: ["gifts, talent, protection and good fortune", "දායාද, දක්ෂතා, ආරක්ෂාව හා වාසනාව"],
  Arcturus: ["prosperity through enterprise, travel and self-reliance", "ව්‍යවසාය, ගමන් හා ස්වයං විශ්වාසයෙන් සමෘද්ධිය"],
  Alphecca: ["dignity, love and artistic ability", "ගෞරවය, ආදරය හා කලා හැකියාව"],
  Antares: ["boldness, strategy and intensity — guard against rashness", "නිර්භීතකම, උපාය හා තීව්‍රතාව — ඉක්මන්කාරකමෙන් ආරක්ෂා වන්න"],
  Vega: ["artistry, charisma and hope", "කලාත්මකභාවය, ආකර්ෂණය හා බලාපොරොත්තුව"],
  "Deneb Algedi": ["justice, law and endurance through sorrow", "යුක්තිය, නීතිය හා ශෝකය හරහා ඉවසීම"],
};

export function arabicReading(c: ArabicChart, now: number): SystemReading {
  const P = Object.fromEntries(c.planets.map((p) => [p.id, p])) as Record<P7, ArabicChart["planets"][number]>;
  const verdict = (p: P7): Bi => P[p].score >= 4 ? ["strong", "ශක්තිමත්"] : P[p].score <= -3 ? ["weak", "දුර්වල"] : ["moderate", "මධ්‍යස්ථ"];
  const on = (pts: string[]) => c.contacts.filter((k) => pts.includes(k.point));
  const sTxt = (k: StarContact): Bi => [`${k.point} on ${k.star.id} (${k.star.arabic}, "${k.star.meaning[0]}", nature of ${k.star.nature.join(" & ")}, orb ${k.orb.toFixed(2)}°): ${STAR_TEXT[k.star.id][0]}.`, `${P_SI[k.point] ?? k.point} ${k.star.id} (${k.star.arabic}, "${k.star.meaning[1]}", ${k.star.nature.map((n) => P_SI[n]).join(" හා ")} ස්වභාවය, පරතරය ${k.orb.toFixed(2)}°) මත: ${STAR_TEXT[k.star.id][1]}.`];
  const tone = (ks: StarContact[]) => ks.reduce((a, k) => a + k.star.tone, 0);
  const lord = (h: number) => DOMICILE[(c.ascSign + h - 1) % 12];
  const area = (a: AreaReading["area"], s: number, text: Bi[], why: Bi[] = []): AreaReading => ({ area: a, score: scoreOf(s, 1.5, -1.5), text, why });
  const starsOr = (ks: StarContact[], none: Bi) => (ks.length ? ks.map(sTxt) : [none]);
  const lordLine = (h: number): Bi => [`The lord of the ${M_HOUSE[h - 1][0].split(" — ")[0]} house, ${lord(h)}, is ${verdict(lord(h))[0]} in house ${P[lord(h)].house}.`, `${h} භාවාධිපති ${P_SI[lord(h)]} ${P[lord(h)].house} භාවයේ ${verdict(lord(h))[1]}.`];
  const ps = (l: P7) => P[l].score / 3;

  const areas: AreaReading[] = [
    area("personality", tone(on(["Asc", "Sun", "Moon"])) + ps(lord(1)), [lordLine(1), ...starsOr(on(["Asc", "Sun", "Moon"]), bi("No royal star touches your Ascendant or lights — your character is shaped by the planets rather than by the fixed stars.", "ඔබේ ලග්නය හෝ ආලෝක ග්‍රහයින් ස්පර්ශ කරන රාජකීය තාරකාවක් නැත — ඔබේ චරිතය ස්ථාවර තාරකාවලට වඩා ග්‍රහයින්ගෙන් හැඩගැසේ."))]),
    area("career", tone(on(["MC", "Sun", "Jupiter"])) + ps(lord(10)), [lordLine(10), ...starsOr(on(["MC", "Sun", "Jupiter", "Saturn"]), bi("No Behenian star sits on your Midheaven — honour comes through steady work rather than sudden fame.", "ඔබේ මධ්‍ය අහසේ බෙහෙනියන් තාරකාවක් නැත — ගෞරවය හදිසි කීර්තියෙන් නොව ස්ථාවර වැඩෙන් ලැබේ."))]),
    area("money", ps(c.fortuneLord) + tone(on(["Fortune", "Jupiter", "Venus"])), [
      bi(`Al-Bīrūnī's Lot of Fortune (from the Sun to the Moon${c.day ? "" : ", reversed for a night birth"}, cast from the Ascendant) falls in ${SIGN_NAMES[Math.floor(c.fortune / 30)]} ${Math.floor(c.fortune % 30)}°, your ${c.fortuneHouse}th house (${M_HOUSE[c.fortuneHouse - 1][0].split(" — ")[1]}); its lord ${c.fortuneLord} is ${verdict(c.fortuneLord)[0]}.`, `අල්-බිරූනිගේ භාග්‍ය ලක්ෂ්‍යය (ඉරු සිට සඳු දක්වා${c.day ? "" : ", රාත්‍රී උපතට ප්‍රතිලෝම"}, ලග්නයෙන් ගණන් කර) ${SIGN_SI[Math.floor(c.fortune / 30)]} ${Math.floor(c.fortune % 30)}°, ඔබේ ${c.fortuneHouse} භාවයේ (${M_HOUSE[c.fortuneHouse - 1][1].split(" — ")[1]}); අධිපති ${P_SI[c.fortuneLord]} ${verdict(c.fortuneLord)[1]}.`),
      lordLine(2), ...on(["Fortune", "Jupiter", "Venus"]).map(sTxt),
    ]),
    area("marriage", tone(on(["Venus", "Moon"])) + ps(lord(7)) + ps("Venus") / 2, [lordLine(7), bi(`Venus is ${verdict("Venus")[0]} in house ${P.Venus.house}.`, `සිකුරු ${P.Venus.house} භාවයේ ${verdict("Venus")[1]}.`), ...on(["Venus", "Moon"]).map(sTxt)]),
    area("health", -on(["Asc", "Sun", "Moon"]).filter((k) => k.star.tone < 0).length + ps(lord(1)) / 2 - (P.Mars.house === 6 || P.Saturn.house === 6 ? 1 : 0), [lordLine(6), ...(on(["Asc", "Sun", "Moon"]).filter((k) => k.star.tone < 0).length ? on(["Asc", "Sun", "Moon"]).filter((k) => k.star.tone < 0).map(sTxt) : [bi("No violent star (Algol, Antares, Alkaid, Algorab) touches the Ascendant or the lights — a good sign for the body.", "ප්‍රචණ්ඩ තාරකාවක් (ඇල්ගෝල්, ඇන්ටාරෙස්, ඇල්කේඩ්, ඇල්ගොරැබ්) ලග්නය හෝ ආලෝක ස්පර්ශ නොකරයි — ශරීරයට හොඳ ලකුණකි.")])]),
    area("family", ps(lord(4)) + ps(lord(5)) / 2, [lordLine(4), lordLine(5)]),
    area("spiritual", ps(c.absentLord) + tone(on(["Absent"])), [
      bi(`The Lot of the Absent (sahm al-ghayb), which al-Bīrūnī calls "the lot of the unseen and religion", falls in ${SIGN_NAMES[Math.floor(c.absent / 30)]}, your ${c.absentHouse}th house; its lord ${c.absentLord} is ${verdict(c.absentLord)[0]}. It shows your faith, conscience and hidden purpose.`, `අල්-බිරූනි "නොපෙනෙන දේ හා ආගම පිළිබඳ ලක්ෂ්‍යය" ලෙස හඳුන්වන සහ්ම් අල්-ගයිබ් ${SIGN_SI[Math.floor(c.absent / 30)]}, ඔබේ ${c.absentHouse} භාවයේ; අධිපති ${P_SI[c.absentLord]} ${verdict(c.absentLord)[1]}. එය ඔබේ ඇදහිල්ල, හෘදය සාක්ෂිය හා සැඟවුණු අරමුණ පෙන්වයි.`),
      ...on(["Absent"]).map(sTxt),
    ]),
  ];

  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    if (y < c.birthYear) continue;
    const hits = lotTransits(c, y);
    const s = hits.reduce((a, h) => a + (h.planet === "Jupiter" ? 1 : -1) * (h.aspect === "conjunction" ? 1 : 0.5), 0);
    timing.push({
      when: bi(`${y}${hits.length ? ` · ${hits.map((h) => `${h.planet} ${h.aspect} ${h.target}`).join(", ")}` : ""}`, `${y}${hits.length ? ` · ${hits.map((h) => `${P_SI[h.planet]} → ${P_SI[h.target] ?? h.target}`).join(", ")}` : ""}`),
      text: hits.length
        ? bi(hits.map((h) => `${h.planet} ${h.aspect === "conjunction" ? "crosses" : "opposes"} your ${h.target}: ${h.planet === "Jupiter" ? "increase, help and good fortune in its matters" : "pressure, delay and the need for patience in its matters"}.`).join(" "), hits.map((h) => `${P_SI[h.planet]} ඔබේ ${P_SI[h.target] ?? h.target} ${h.aspect === "conjunction" ? "හරහා යයි" : "ට ප්‍රතිවිරුද්ධව සිටී"}: ${h.planet === "Jupiter" ? "එහි කාරණාවල වර්ධනය, උපකාර හා වාසනාව" : "එහි කාරණාවල පීඩනය, ප්‍රමාද හා ඉවසීමේ අවශ්‍යතාව"}.`).join(" "))
        : bi("Neither Jupiter nor Saturn touches your lots or star points this year — a steady year.", "මෙම වසරේ ගුරු හෝ සෙනසුරු ඔබේ ලක්ෂ්‍ය හෝ තාරකා ලක්ෂ්‍ය ස්පර්ශ නොකරයි — ස්ථාවර වසරකි."),
      score: scoreOf(s, 1, -1), current: y === now, past: y < now,
    });
  }

  return {
    id: "arabic",
    name: bi("Arabic astrology", "අරාබි ජ්‍යොතිෂය"),
    overview: [
      bi(`Arabic-language astrology (8th–13th c.) gave the world its star names and the doctrine of the 'lots' (sihām). Your chart has ${c.contacts.length} contact${c.contacts.length === 1 ? "" : "s"} with the fifteen Behenian stars${c.contacts.length ? ` — the closest: ${c.contacts[0].point} on ${c.contacts[0].star.id} (${c.contacts[0].star.arabic})` : ""}. Fortune falls in your ${c.fortuneHouse}th house and the Lot of the Absent in your ${c.absentHouse}th.`, `අරාබි භාෂා ජ්‍යොතිෂය (8–13 සියවස) ලෝකයට තාරකා නාම හා 'ලක්ෂ්‍ය' (සිහාම්) ධර්මය දුන්නේය. ඔබේ කේන්දරයේ බෙහෙනියන් තාරකා පහළොව සමඟ සම්බන්ධතා ${c.contacts.length}ක් ඇත${c.contacts.length ? ` — වඩාත් සමීප: ${P_SI[c.contacts[0].point] ?? c.contacts[0].point} ${c.contacts[0].star.id} මත` : ""}. භාග්‍යය ඔබේ ${c.fortuneHouse} භාවයේ, නොපෙනෙන දේ පිළිබඳ ලක්ෂ්‍යය ${c.absentHouse} භාවයේ.`),
    ],
    areas,
    timing,
    advice: [
      bi(`Watch the years when Jupiter crosses your Lot of Fortune (${SIGN_NAMES[Math.floor(c.fortune / 30)]}) — they are the classic times of gain.`, `ගුරු ඔබේ භාග්‍ය ලක්ෂ්‍යය (${SIGN_SI[Math.floor(c.fortune / 30)]}) හරහා යන වසර නිරීක්ෂණය කරන්න — ඒවා ලාභයේ සම්භාව්‍ය කාල වේ.`),
      bi("A fortunate star on a planet magnifies that planet's gifts; a violent star asks for self-control in that planet's matters.", "ග්‍රහයෙකු මත වාසනාවන්ත තාරකාවක් එම ග්‍රහයාගේ දායාද වැඩි කරයි; ප්‍රචණ්ඩ තාරකාවක් එම ග්‍රහයාගේ කාරණාවල ආත්ම සංයමය ඉල්ලයි."),
    ],
    remedies: [
      bi("The Arabic astrologers' main tool was election (ikhtiyārāt): begin important matters when the Moon and the lord of the Ascendant are strong and free of Saturn and Mars.", "අරාබි ජ්‍යොතිෂවේදීන්ගේ ප්‍රධාන මෙවලම මුහුර්තය (ඉඛ්තියාරාත්) විය: සඳු හා ලග්නාධිපති ශක්තිමත්, සෙනසුරු හා කුජගෙන් නිදහස් විට වැදගත් කාරණා ආරම්භ කරන්න."),
      bi("Charity (ṣadaqa) and prayer were the remedies recommended by Muslim, Christian and Jewish astrologers alike; the Behenian star talismans of later Hermetic books are historical curiosities, not recommended practice.", "දානය (සදකා) හා යාච්ඤාව මුස්ලිම්, ක්‍රිස්තියානි හා යුදෙව් ජ්‍යොතිෂවේදීන් එකසේ නිර්දේශ කළ පිළියම් විය; පසුකාලීන හර්මෙටික් පොත්වල තාරකා ආරක්ෂණ ඓතිහාසික කුතුහල මිස නිර්දේශිත පිළිවෙත් නොවේ."),
    ],
    method: bi("Lots per al-Bīrūnī, Book of Instruction §475–476 (Fortune: Sun→Moon cast from the Ascendant, interchanged at night; the Absent: the reverse). Behenian stars from Swiss Ephemeris sefstars.txt (J2000) precessed 50.29\"/yr; natures per Ptolemy, Tetrabiblos I.9; fortunate/difficult tone is the common traditional reputation. Contacts by ecliptic longitude, orb 1.5° (2° to the angles). Timing: Jupiter and Saturn transits to the lots and star points.", "අල්-බිරූනිගේ ලක්ෂ්‍ය, ස්විස් එෆෙමෙරිස් තාරකා ලැයිස්තුවෙන් බෙහෙනියන් තාරකා, ටොලමිගේ ස්වභාව, ගුරු හා සෙනසුරු ගෝචර."),
  };
}
