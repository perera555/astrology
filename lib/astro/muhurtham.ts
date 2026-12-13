import * as Astronomy from "astronomy-engine";
import { houseFrom, nakshatraOf, siderealLongitude, type Chart } from "./engine";

/**
 * Muhurtham (auspicious day) finder — Kerala / Muhurta Chintamani tradition.
 * Panchanga is taken at LOCAL SUNRISE (udaya). Each day is checked for the event's nakshatras,
 * tithi (no Rikta 4/9/14, no Amavasya), weekday, bad yogas (Vyatipata, Vaidhriti),
 * the person's Tara bala and Chandra bala, and (for marriage) Guru/Shukra moudhyam (combustion).
 * NOTE: rules pending review by a Kerala astrologer. Always confirm the exact muhurtham time with one.
 */
export type MuhurthamEvent = "marriage" | "griha" | "business";

export const EVENTS: Record<MuhurthamEvent, { name: [string, string]; nakshatras: number[]; weekdays: number[] }> = {
  // nakshatra index 0 = Ashwini; weekday 0 = Sunday
  marriage: { name: ["Marriage (Vivaham)", "විවාහය"], nakshatras: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], weekdays: [1, 3, 4, 5] },
  griha: { name: ["House-warming (Griha Pravesham)", "ගෘහ ප්‍රවේශය"], nakshatras: [3, 4, 11, 13, 16, 20, 22, 23, 25, 26], weekdays: [1, 3, 4, 5, 6] },
  business: { name: ["New business / job start", "නව ව්‍යාපාර / රැකියා ආරම්භය"], nakshatras: [0, 3, 7, 11, 12, 13, 16, 20, 25, 26], weekdays: [1, 3, 4, 5] },
};

const BAD_YOGA = [16, 26]; // Vyatipata (17th), Vaidhriti (27th)
const BAD_TARA = [3, 5, 7]; // Vipat, Pratyak, Naidhana

export interface MuhurthamDay {
  date: string; // YYYY-MM-DD local
  sunrise: Date;
  weekday: number;
  tithi: number; // 1..30
  nakshatra: number;
  yoga: number;
  ok: boolean;
  score: number;
  reasons: { good: boolean; text: [string, string] }[];
}

const norm = (x: number) => ((x % 360) + 360) % 360;

function localParts(d: Date, tz: string) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")) };
}

function combust(planet: "Jupiter" | "Venus", d: Date) {
  const sep = Math.abs(((siderealLongitude(planet, d) - siderealLongitude("Sun", d) + 540) % 360) - 180);
  return sep < (planet === "Jupiter" ? 11 : 10);
}

export function findMuhurtham(chart: Chart, event: MuhurthamEvent, start: Date, days: number): MuhurthamDay[] {
  const { lat, lon, timezone } = chart.input;
  const observer = new Astronomy.Observer(lat, lon, 0);
  const ev = EVENTS[event];
  const birthStar = chart.planets.Moon.nakshatra;
  const birthRasi = chart.planets.Moon.sign;
  const out: MuhurthamDay[] = [];
  let cursor = new Date(start.getTime());
  for (let i = 0; i < days; i++) {
    const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, cursor, 2);
    if (!rise) break;
    const sr = rise.date;
    cursor = new Date(sr.getTime() + 3600000); // search the next sunrise after this one
    const { date, weekday } = localParts(sr, timezone);
    const sun = siderealLongitude("Sun", sr);
    const moon = siderealLongitude("Moon", sr);
    const tithi = Math.floor(norm(moon - sun) / 12) + 1;
    const nk = nakshatraOf(moon);
    const yoga = Math.floor(norm(moon + sun) / (360 / 27));
    const reasons: MuhurthamDay["reasons"] = [];
    const add = (good: boolean, en: string, si: string) => reasons.push({ good, text: [en, si] });

    const nkOk = ev.nakshatras.includes(nk);
    add(nkOk, nkOk ? "Nakshatra suits this event" : "Nakshatra not suitable for this event", nkOk ? "නැකත මෙම කාර්යයට සුදුසුයි" : "නැකත මෙම කාර්යයට නුසුදුසුයි");
    const tIn = ((tithi - 1) % 15) + 1;
    const tOk = ![4, 9, 14].includes(tIn) && tithi !== 30;
    add(tOk, tOk ? "Tithi is good" : tithi === 30 ? "Amavasya (new moon) — avoided" : "Rikta tithi (4/9/14) — avoided", tOk ? "තිථිය හොඳයි" : tithi === 30 ? "අමාවක — වැළකිය යුතුයි" : "රික්ත තිථිය (4/9/14) — වැළකිය යුතුයි");
    const wOk = ev.weekdays.includes(weekday);
    add(wOk, wOk ? "Weekday is good" : "Weekday not recommended", wOk ? "සතියේ දිනය හොඳයි" : "සතියේ දිනය නිර්දේශ නොකෙරේ");
    const yOk = !BAD_YOGA.includes(yoga);
    add(yOk, yOk ? "No Vyatipata/Vaidhriti yoga" : "Vyatipata or Vaidhriti yoga — avoided", yOk ? "ව්‍යතීපාත/වෛධෘති යෝග නැත" : "ව්‍යතීපාත හෝ වෛධෘති යෝගය — වැළකිය යුතුයි");
    const tara = ((nk - birthStar + 27) % 27) % 9 + 1;
    const taraOk = !BAD_TARA.includes(tara);
    add(taraOk, `Tara bala: ${tara}${taraOk ? " (good)" : " (Vipat/Pratyak/Naidhana — avoided)"}`, `තාරා බලය: ${tara}${taraOk ? " (හොඳයි)" : " (විපත්/ප්‍රත්‍යක්/නෛධන — වැළකිය යුතුයි)"}`);
    const ch = houseFrom(birthRasi, Math.floor(moon / 30));
    const chOk = ![6, 8, 12].includes(ch);
    add(chOk, `Chandra bala: Moon in ${ch} from your rasi${chOk ? "" : " — avoided"}`, `චන්ද්‍ර බලය: ඔබේ රාශියේ සිට ${ch} වැන්නේ${chOk ? "" : " — වැළකිය යුතුයි"}`);
    let moudhyam = false;
    if (event === "marriage") {
      const jc = combust("Jupiter", sr), vc = combust("Venus", sr);
      moudhyam = jc || vc;
      add(!moudhyam, moudhyam ? `${jc ? "Jupiter" : "Venus"} is combust (moudhyam) — marriages are not held` : "Jupiter and Venus are visible (no moudhyam)", moudhyam ? `${jc ? "ගුරු" : "සිකුරු"} අස්තංගතයි (මූඪ්‍යය) — විවාහ නොකෙරේ` : "ගුරු සහ සිකුරු අස්තංගත නැත");
    }
    const ok = nkOk && tOk && wOk && yOk && taraOk && chOk && !moudhyam;
    const score = reasons.filter((r) => r.good).length;
    out.push({ date, sunrise: sr, weekday, tithi, nakshatra: nk, yoga, ok, score, reasons });
  }
  return out;
}
