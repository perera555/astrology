// Prashna (horary) — judge a question from the chart of the moment it is asked.
import { PLANETS, type PlanetId } from "./constants";
import { computeChart, houseFrom, lordOfHouse, type Chart } from "./engine";
import { ord } from "./readings";
import { DIRECTION_COUNTRIES, signDirection } from "./foreign";
import { shadbala } from "./shadbala";
import { ashtakavarga } from "./ashtakavarga";

export const PRASHNA_TOPICS: { id: string; name: string; icon: string; house: number; karaka: PlanetId }[] = [
  { id: "marriage", name: "Marriage & love", icon: "💍", house: 7, karaka: "Venus" },
  { id: "job", name: "Job & career", icon: "💼", house: 10, karaka: "Saturn" },
  { id: "money", name: "Money & business", icon: "💰", house: 11, karaka: "Jupiter" },
  { id: "health", name: "Health & recovery", icon: "🩺", house: 6, karaka: "Sun" },
  { id: "foreign", name: "Foreign travel / visa", icon: "✈️", house: 12, karaka: "Rahu" },
  { id: "children", name: "Children / pregnancy", icon: "👶", house: 5, karaka: "Jupiter" },
  { id: "exam", name: "Exams & education", icon: "🎓", house: 4, karaka: "Mercury" },
  { id: "property", name: "House, land & vehicle", icon: "🏠", house: 4, karaka: "Mars" },
  { id: "lost", name: "Lost item / missing person", icon: "🔍", house: 2, karaka: "Moon" },
  { id: "legal", name: "Court case / dispute", icon: "⚖️", house: 6, karaka: "Mars" },
];

const BENEFICS: PlanetId[] = ["Jupiter", "Venus", "Mercury", "Moon"];
const KENDRA = [1, 4, 7, 10];
const GOOD = [1, 4, 5, 7, 9, 10, 11];
const DUSTHANA = [6, 8, 12];

export function judgePrashna(topicId: string, place: { place: string; lat: number; lon: number; timezone: string }, now = new Date()) {
  const topic = PRASHNA_TOPICS.find((t) => t.id === topicId)!;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: place.timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const g = (k: string) => parts.find((p) => p.type === k)!.value;
  const chart: Chart = computeChart({ name: "Prashna", gender: "other", date: `${g("year")}-${g("month")}-${g("day")}`, time: `${g("hour")}:${g("minute")}`, ...place });
  const p = chart.planets;
  const L = chart.lagna.sign;
  const lagnaLord = lordOfHouse(L, 1);
  const houseLord = lordOfHouse(L, topic.house);
  const reasons: { good: boolean; text: string; si?: string }[] = [];
  let score = 0;
  const add = (pts: number, text: string, si?: string) => { score += pts; reasons.push({ good: pts > 0, text, si }); };

  const ll = p[lagnaLord];
  if (GOOD.includes(ll.house)) add(1, `The lagna lord ${lagnaLord} (the questioner) is well placed in the ${ord(ll.house)} house.`);
  else if (DUSTHANA.includes(ll.house)) add(-1, `The lagna lord ${lagnaLord} is in the ${ord(ll.house)} house — obstacles for the questioner.`);

  const hl = p[houseLord];
  if (GOOD.includes(hl.house)) add(1, `${houseLord}, lord of the matter (${ord(topic.house)} house), is strong in the ${ord(hl.house)} house.`);
  else if (DUSTHANA.includes(hl.house)) add(-1, `${houseLord}, lord of the matter, is weak in the ${ord(hl.house)} house.`);
  if (houseFrom(ll.sign, hl.sign) === 1 || houseFrom(ll.sign, hl.sign) === 7 || [5, 9].includes(houseFrom(ll.sign, hl.sign)))
    add(1.5, `The questioner's lord and the matter's lord are connected (${lagnaLord}–${houseLord}) — the wish can be fulfilled.`);

  const moonH = p.Moon.house;
  if (GOOD.includes(moonH) && !DUSTHANA.includes(moonH)) add(1, `The Moon (the mind of the question) is in the favourable ${ord(moonH)} house.`);
  else if (DUSTHANA.includes(moonH)) add(-1, `The Moon is in the ${ord(moonH)} house — worry and delay around the matter.`);
  if (chart.panchanga.paksha === "Shukla") add(0.5, "The Moon is waxing (Shukla paksha) — matters grow.");
  else add(-0.5, "The Moon is waning (Krishna paksha) — matters slow down.");

  const k = p[topic.karaka];
  if (k.dignity === "Exalted" || k.dignity === "Own sign") add(1, `${topic.karaka}, natural significator of this matter, is strong (${k.dignity.toLowerCase()}).`);
  if (k.dignity === "Debilitated") add(-1, `${topic.karaka}, natural significator, is debilitated.`);

  const benInKendra = BENEFICS.filter((b) => KENDRA.includes(p[b].house));
  if (benInKendra.length) add(0.5 * benInKendra.length, `Benefics in angles (${benInKendra.join(", ")}) protect the outcome.`);
  const occ = Object.values(p).filter((x) => x.house === topic.house);
  occ.forEach((o) => {
    if (BENEFICS.includes(o.id)) add(0.75, `${o.id} sits in the house of the matter — supportive.`);
    else if (o.id !== "Sun") add(-0.75, `${o.id} sits in the house of the matter — struggle before success.`);
  });

  // Shadbala of the deciding planets (lagna lord = questioner, house lord = matter)
  const sb = shadbala(chart);
  const strength = (pl: PlanetId) => sb.find((r) => r.id === pl);
  for (const [who, whoSi, pl] of [["questioner's lord", "ප්‍රශ්න කරන්නාගේ අධිපති", lagnaLord], ["matter's lord", "කාරණයේ අධිපති", houseLord]] as const) {
    const r = strength(pl);
    if (!r) continue;
    if (r.ratio >= 1.2) add(0.75, `Shadbala: ${pl} (${who}) is strong — ${r.rupas.toFixed(1)} rupas, ${Math.round(r.ratio * 100)}% of the required strength.`, `ෂඩ්බලය: ${PLANETS[pl].sinhala} (${whoSi}) ශක්තිමත් — රූප ${r.rupas.toFixed(1)}, අවශ්‍ය බලයෙන් ${Math.round(r.ratio * 100)}%.`);
    else if (r.ratio < 0.9) add(-0.75, `Shadbala: ${pl} (${who}) is weak — ${r.rupas.toFixed(1)} rupas, only ${Math.round(r.ratio * 100)}% of the required strength.`, `ෂඩ්බලය: ${PLANETS[pl].sinhala} (${whoSi}) දුර්වලයි — රූප ${r.rupas.toFixed(1)}, අවශ්‍ය බලයෙන් ${Math.round(r.ratio * 100)}% පමණි.`);
  }
  // Ashtakavarga points of the house of the matter
  const sav = ashtakavarga(chart).sav[(L + topic.house - 1) % 12];
  if (sav >= 28) add(0.5, `Ashtakavarga: the ${ord(topic.house)} house has ${sav} points (above 28) — the matter is well supported.`, `අෂ්ටකවර්ගය: ${topic.house} වන භාවයට ලකුණු ${sav}ක් (28ට වැඩි) — කාරණයට හොඳ සහායක්.`);
  else if (sav < 25) add(-0.5, `Ashtakavarga: the ${ord(topic.house)} house has only ${sav} points (below 25) — weak support.`, `අෂ්ටකවර්ගය: ${topic.house} වන භාවයට ලකුණු ${sav}ක් පමණි (25ට අඩු) — සහාය දුර්වලයි.`);

  if (topic.id === "foreign") {
    const dir = signDirection((L + 11) % 12);
    reasons.push({ good: true, text: `Direction: the 12th house of this moment points ${dir} — ${DIRECTION_COUNTRIES[dir]}.` });
  }
  const verdict = score >= 2 ? "YES" : score <= -1 ? "NO" : "DELAYED";
  const quality = ["Movable", "Fixed", "Dual"][L % 3];
  const timing = quality === "Movable" ? "soon — within weeks" : quality === "Fixed" ? "slowly — after some months" : "in stages — within a few months";
  const summary =
    verdict === "YES"
      ? `The signs are favourable. The matter is likely to succeed, ${timing}. Strengthen ${houseLord} to help it along.`
      : verdict === "NO"
        ? `The chart of this moment shows strong obstacles. It is better to wait, rethink or try another way. Remedies for ${houseLord} and ${lagnaLord} can soften the result.`
        : `Mixed signs — success is possible but with delay or effort. Expect progress ${timing}, after patience.`;
  return { chart, topic, verdict, score, reasons, summary, lagnaLord, houseLord, timing, planetColor: PLANETS[houseLord].color };
}

// ---- Numerology (date of birth only) ----
const reduce = (n: number) => { while (n > 9 && n !== 11 && n !== 22) n = String(n).split("").reduce((a, b) => a + Number(b), 0); return n; };
const digits = (s: string) => s.replace(/\D/g, "").split("").reduce((a, b) => a + Number(b), 0);

export const LIFE_PATH: Record<number, string> = {
  1: "The Leader — independent, ambitious and original. You are here to pioneer and stand on your own feet.",
  2: "The Peacemaker — sensitive, diplomatic and loving. Partnerships and cooperation bring your success.",
  3: "The Communicator — creative, joyful and expressive. Speaking, writing and art are your gifts.",
  4: "The Builder — practical, disciplined and loyal. You create lasting security through hard work.",
  5: "The Adventurer — free, curious and adaptable. Travel, change and new experiences shape your life.",
  6: "The Nurturer — responsible, caring and family-minded. Home, love and service are your path.",
  7: "The Seeker — spiritual, analytical and wise. Study, research and inner life bring fulfilment.",
  8: "The Achiever — ambitious, powerful and business-minded. Wealth and authority come through effort.",
  9: "The Humanitarian — compassionate, generous and idealistic. You are here to give and to serve.",
  11: "Master number 11 — the Intuitive Teacher: inspired, visionary and spiritually sensitive.",
  22: "Master number 22 — the Master Builder: you can turn big dreams into lasting reality.",
};

export const PERSONAL_YEAR: Record<number, string> = {
  1: "New beginnings — start projects, change jobs, take the lead. Seeds planted now grow for nine years.",
  2: "Patience and partnership — relationships, cooperation and marriage are favoured; avoid rushing.",
  3: "Joy and expression — social life, creativity, travel and good news; watch spending.",
  4: "Hard work and foundations — build, save, buy property, focus on health and routine.",
  5: "Change and freedom — moves, travel abroad, new opportunities and surprises.",
  6: "Family and responsibility — marriage, children, home and caring for loved ones.",
  7: "Reflection and study — spiritual growth, learning and rest; not a year for big risks.",
  8: "Power and money — career rise, business success, financial rewards for past effort.",
  9: "Completion — endings, letting go, charity and preparing for a new cycle.",
};

export function numerology(date: string, fromYear = new Date().getFullYear()) {
  const [, m, d] = date.split("-").map(Number);
  const life = reduce(digits(date));
  const years = Array.from({ length: 10 }, (_, i) => {
    const y = fromYear + i;
    let py = digits(String(d)) + digits(String(m)) + digits(String(y));
    while (py > 9) py = digits(String(py));
    return { year: y, num: py, text: PERSONAL_YEAR[py] };
  });
  return { life, lifeText: LIFE_PATH[life], years };
}
