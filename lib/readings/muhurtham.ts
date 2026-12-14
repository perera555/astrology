// Written explanation for Muhurtham — why each day was chosen: the person's Tara bala and Chandra bala, the event's
// nakshatra/weekday rules, the panchanga rules, and the best days with the Rahu kalam to avoid on each.
// Rahu kalam: daylight (sunrise→sunset) split into 8 equal parts; part 8 Sun, 2 Mon, 7 Tue, 5 Wed, 6 Thu, 4 Fri, 3 Sat.
import * as Astronomy from "astronomy-engine";
import { NAKSHATRAS } from "../astro/constants";
import type { Chart } from "../astro/engine";
import { EVENTS, type MuhurthamDay, type MuhurthamEvent } from "../astro/muhurtham";
import { bi, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";

const TARA: Bi[] = [["Janma (birth)", "ජන්ම"], ["Sampat (wealth)", "සම්පත්"], ["Vipat (danger)", "විපත්"], ["Kshema (well-being)", "ක්ෂේම"], ["Pratyak (obstacle)", "ප්‍රත්‍යක්"], ["Sadhana (achievement)", "සාධන"], ["Naidhana (destruction)", "නෛධන"], ["Mitra (friend)", "මිත්‍ර"], ["Parama Mitra (best friend)", "පරම මිත්‍ර"]];
const WD: Bi[] = [["Sunday", "ඉරිදා"], ["Monday", "සඳුදා"], ["Tuesday", "අඟහරුවාදා"], ["Wednesday", "බදාදා"], ["Thursday", "බ්‍රහස්පතින්දා"], ["Friday", "සිකුරාදා"], ["Saturday", "සෙනසුරාදා"]];
const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
const AREA: Record<MuhurthamEvent, RArea> = { marriage: "marriage", griha: "family", business: "career" };

/** Rahu kalam on the day of `sunrise` at the given place. */
export function rahuKalam(sunrise: Date, weekday: number, lat: number, lon: number) {
  const set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, new Astronomy.Observer(lat, lon, 0), -1, sunrise, 1);
  if (!set) return null;
  const part = (set.date.getTime() - sunrise.getTime()) / 8, k = RAHU_PART[weekday] - 1;
  return { start: new Date(sunrise.getTime() + part * k), end: new Date(sunrise.getTime() + part * (k + 1)) };
}

export function muhurthamReading(chart: Chart, event: MuhurthamEvent, rows: MuhurthamDay[]): SystemReading {
  const ev = EVENTS[event], tz = chart.input.timezone;
  const birthStar = chart.planets.Moon.nakshatra;
  const hm = (d: Date) => d.toLocaleTimeString("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  const taraOf = (nk: number) => (((nk - birthStar + 27) % 27) % 9) + 1;
  const goodForYou = NAKSHATRAS.map((n, i) => ({ n, i, t: taraOf(i) })).filter((x) => [2, 4, 6, 8, 9].includes(x.t));
  const evStars = ev.nakshatras.filter((i) => [2, 4, 6, 8, 9].includes(taraOf(i)));

  const areas: AreaReading[] = [
    { area: "personality", score: 0, why: [], text: [
      bi(`Your birth star is ${NAKSHATRAS[birthStar].name}. Counting from it, every nakshatra falls into one of nine Taras: ${TARA.map((t, i) => `${i + 1} ${t[0]}`).join(", ")}. Days whose star is your 3rd, 5th or 7th Tara (Vipat, Pratyak, Naidhana) are avoided.`, `ඔබේ උපන් නැකත ${NAKSHATRAS[birthStar].sinhala}. එතැන් සිට ගණන් කළ විට සෑම නැකතක්ම තාරා නවයෙන් එකකට වැටේ: ${TARA.map((t, i) => `${i + 1} ${t[1]}`).join(", ")}. ඔබේ 3, 5 හෝ 7 වැනි තාරාව (විපත්, ප්‍රත්‍යක්, නෛධන) වන නැකත් ඇති දින වළක්වයි.`),
      bi(`Stars especially good for you (Sampat, Kshema, Sadhana, Mitra, Parama Mitra): ${goodForYou.map((x) => x.n.name).join(", ")}.`, `ඔබට විශේෂයෙන් හොඳ නැකත් (සම්පත්, ක්ෂේම, සාධන, මිත්‍ර, පරම මිත්‍ර): ${goodForYou.map((x) => x.n.sinhala).join(", ")}.`),
      bi("Chandra bala: on the day, the Moon should not be in the 6th, 8th or 12th sign from your own Moon sign — those positions weaken the mind and the outcome.", "චන්ද්‍ර බලය: එදින සඳු ඔබේම චන්ද්‍ර රාශියේ සිට 6, 8 හෝ 12 වැනි රාශියේ නොසිටිය යුතුය — එම ස්ථාන මනස හා ප්‍රතිඵලය දුර්වල කරයි."),
    ] },
    { area: AREA[event], score: 0, why: [], text: [
      bi(`For ${ev.name[0].toLowerCase()} the classical texts choose the nakshatras ${ev.nakshatras.map((i) => NAKSHATRAS[i].name).join(", ")} and the weekdays ${ev.weekdays.map((w) => WD[w][0]).join(", ")}.`, `${ev.name[1]} සඳහා සම්භාව්‍ය ග්‍රන්ථ ${ev.nakshatras.map((i) => NAKSHATRAS[i].sinhala).join(", ")} නැකත් හා ${ev.weekdays.map((w) => WD[w][1]).join(", ")} දින තෝරයි.`),
      bi(evStars.length ? `Of these, the ones that are also good Taras for you are: ${evStars.map((i) => NAKSHATRAS[i].name).join(", ")} — the best stars for your event.` : "None of the event's stars is a good Tara for you, so days are chosen where the other rules are strongest.", evStars.length ? `මේවායින් ඔබට ද හොඳ තාරා වන්නේ: ${evStars.map((i) => NAKSHATRAS[i].sinhala).join(", ")} — ඔබේ කාර්යයට හොඳම නැකත්.` : "කාර්යයේ නැකත් කිසිවක් ඔබට හොඳ තාරාවක් නොවන බැවින් අනෙක් නීති ප්‍රබලම දින තෝරා ඇත."),
      ...(event === "marriage" ? [bi("Marriages are not held while Jupiter or Venus is combust (moudhyam) — hidden in the Sun's rays — because these two planets bless the union.", "ගුරු හෝ සිකුරු අස්තංගත (මූඪ්‍යම්) — රවි කිරණවල සැඟවී — සිටින විට විවාහ නොපවත්වයි, මන්ද මෙම ග්‍රහයින් දෙදෙනා විවාහයට ආශීර්වාද කරයි.")] : []),
    ] },
    { area: "spiritual", score: 0, why: [], text: [
      bi("The panchanga is read at local sunrise (udaya). Rikta tithis (4th, 9th, 14th) and Amavasya (new moon) are 'empty' days and are avoided; so are the yogas Vyatipata and Vaidhriti.", "පංචාංගය ප්‍රාදේශීය හිරු උදාවේදී (උදය) කියවයි. රික්ත තිථි (4, 9, 14) හා අමාවක 'හිස්' දින වන බැවින් වළක්වයි; ව්‍යතීපාත හා වෛධෘති යෝග ද වළක්වයි."),
      bi("Each day also has a Rahu kalam — an hour-and-a-half of daylight when new work is not begun. It is shown for every recommended day below.", "සෑම දිනකම රාහු කාලයක් ද ඇත — නව වැඩ ආරම්භ නොකරන දිවා පැය එකහමාරක පමණ කාලයකි. පහත නිර්දේශිත සෑම දිනකටම එය පෙන්වා ඇත."),
    ] },
  ];

  const best = rows.filter((r) => r.ok).slice(0, 10);
  const pick = best.length ? best : [...rows].sort((a, b) => b.score - a.score).slice(0, 5);
  const timing: TimingItem[] = pick.map((r) => {
    const rk = rahuKalam(r.sunrise, r.weekday, chart.input.lat, chart.input.lon);
    const t = taraOf(r.nakshatra);
    return {
      when: bi(`${r.date} · ${WD[r.weekday][0]} · ${NAKSHATRAS[r.nakshatra].name}`, `${r.date} · ${WD[r.weekday][1]} · ${NAKSHATRAS[r.nakshatra].sinhala}`),
      text: bi(`${r.ok ? "Passes every rule" : `Passes ${r.score} of ${r.reasons.length} rules (${r.reasons.filter((x) => !x.good).map((x) => x.text[0]).join("; ")})`}. Tara for you: ${TARA[t - 1][0]}. Sunrise ${hm(r.sunrise)}${rk ? `; avoid Rahu kalam ${hm(rk.start)}–${hm(rk.end)}` : ""}.`,
        `${r.ok ? "සියලු නීති සපුරයි" : `නීති ${r.reasons.length} න් ${r.score} ක් සපුරයි (${r.reasons.filter((x) => !x.good).map((x) => x.text[1]).join("; ")})`}. ඔබට තාරාව: ${TARA[t - 1][1]}. හිරු උදාව ${hm(r.sunrise)}${rk ? `; රාහු කාලය ${hm(rk.start)}–${hm(rk.end)} වළක්වන්න` : ""}.`),
      score: r.ok ? 1 : 0,
    };
  });

  return {
    id: "muhurtham",
    name: bi(`Muhurtham — ${ev.name[0]}`, `මුහුර්තය — ${ev.name[1]}`),
    overview: [
      bi(`A muhurtham is a day and time whose stars support a new beginning. Each day from ${rows[0]?.date ?? ""} for ${rows.length} days was checked against seven rules — the event's nakshatra and weekday, tithi, yoga, your Tara bala and Chandra bala${event === "marriage" ? ", and Jupiter/Venus combustion" : ""}. ${best.length} day(s) pass all of them.`, `මුහුර්තයක් යනු නව ආරම්භයකට තාරකා සහාය දෙන දිනයක් හා වේලාවකි. ${rows[0]?.date ?? ""} සිට දින ${rows.length} ක සෑම දිනයක්ම නීති හතකට එරෙහිව පරීක්ෂා කළේය — කාර්යයේ නැකත හා සතියේ දිනය, තිථිය, යෝගය, ඔබේ තාරා බලය හා චන්ද්‍ර බලය${event === "marriage" ? ", හා ගුරු/සිකුරු අස්තංගත වීම" : ""}. දින ${best.length} ක් සියල්ල සපුරයි.`),
    ],
    areas,
    timing,
    advice: [
      bi("On the chosen day, the exact starting time (the muhurtha lagna) should be fixed by an astrologer — avoid the Rahu kalam shown.", "තෝරාගත් දිනයේ නිශ්චිත ආරම්භක වේලාව (මුහුර්ත ලග්නය) ජ්‍යොතිෂවේදියෙකු ලවා නියම කරගන්න — පෙන්වා ඇති රාහු කාලය වළක්වන්න."),
      ...(best.length ? [] : [bi("No day passed every rule in this range — search a longer period, or choose the highest-scoring day with an astrologer's advice.", "මෙම කාලය තුළ කිසිදු දිනයක් සියලු නීති සපුරා නැත — දිගු කාලයක් සොයන්න, නැතහොත් ජ්‍යොතිෂ උපදෙස් සමඟ ඉහළම ලකුණු ඇති දිනය තෝරන්න.")]),
    ],
    remedies: [
      bi("Begin with a short prayer to Gana Deviyo (Ganapathi), the remover of obstacles, and light a lamp — the traditional start of any auspicious work.", "බාධා දුරු කරන ගණ දෙවියන්ට (ගණපති) කෙටි යාච්ඤාවකින් හා පහනක් දල්වා ආරම්භ කරන්න — ඕනෑම සුබ කටයුත්තක සාම්ප්‍රදායික ආරම්භය."),
      bi("If you must start on a weaker day, give dana or offer flowers at the temple that morning.", "දුර්වල දිනයක ආරම්භ කිරීමට සිදු වුවහොත් එදින උදෑසන දානයක් දී හෝ පන්සලේ මල් පූජා කරන්න."),
    ],
    method: bi("Panchanga at local sunrise (Lahiri sidereal); event nakshatras and weekdays (Muhurta Chintamani / Kerala practice); Rikta tithis and Amavasya avoided; Vyatipata/Vaidhriti avoided; Tara bala (3/5/7 avoided); Chandra bala (6/8/12 avoided); marriage: Jupiter within 11° and Venus within 10° of the Sun = moudhyam; Rahu kalam = one-eighth of daylight by weekday.", "හිරු උදාවේ පංචාංගය; නැකත්/දින; රික්ත තිථි; යෝග; තාරා බලය; චන්ද්‍ර බලය; මූඪ්‍යම්; රාහු කාලය."),
  };
}
