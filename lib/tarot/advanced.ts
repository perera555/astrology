// Advanced tarot techniques used by professional readers — all computed from the cards actually drawn.
// 1. Quintessence card  2. Element balance  3. Elemental dignities (neighbouring cards)
// 4. Repeated numbers   5. Court cards = people  6. Golden Dawn astrology + timing
import { DECK, type Suit, type TarotCard } from "./cards";
import { cardSi } from "./si";

type T2 = [string, string];
export type Element = "Fire" | "Water" | "Air" | "Earth";
export const EL_SI: Record<Element, string> = { Fire: "ගින්න", Water: "ජලය", Air: "වාතය", Earth: "පෘථිවිය" };
const SUIT_EL: Record<Exclude<Suit, "Major">, Element> = { Wands: "Fire", Cups: "Water", Swords: "Air", Pentacles: "Earth" };

// Golden Dawn attribution of the Major Arcana: [sign or planet (en), Sinhala, element, sun-sign window or null]
const MAJOR_ASTRO: [string, string, Element, string | null][] = [
  ["Air / Uranus", "වාතය / යුරේනස්", "Air", null],
  ["Mercury", "බුධ", "Air", null],
  ["Moon", "චන්ද්‍ර", "Water", null],
  ["Venus", "සිකුරු", "Earth", null],
  ["Aries", "මේෂ", "Fire", "03-21|04-19"],
  ["Taurus", "වෘෂභ", "Earth", "04-20|05-20"],
  ["Gemini", "මිථුන", "Air", "05-21|06-20"],
  ["Cancer", "කටක", "Water", "06-21|07-22"],
  ["Leo", "සිංහ", "Fire", "07-23|08-22"],
  ["Virgo", "කන්‍යා", "Earth", "08-23|09-22"],
  ["Jupiter", "ගුරු", "Fire", null],
  ["Libra", "තුලා", "Air", "09-23|10-22"],
  ["Water / Neptune", "ජලය / නෙප්චූන්", "Water", null],
  ["Scorpio", "වෘශ්චික", "Water", "10-23|11-21"],
  ["Sagittarius", "ධනු", "Fire", "11-22|12-21"],
  ["Capricorn", "මකර", "Earth", "12-22|01-19"],
  ["Mars", "කුජ", "Fire", null],
  ["Aquarius", "කුම්භ", "Air", "01-20|02-18"],
  ["Pisces", "මීන", "Water", "02-19|03-20"],
  ["Sun", "රවි", "Fire", null],
  ["Fire / Pluto", "ගින්න / ප්ලූටෝ", "Fire", null],
  ["Saturn", "ශනි", "Earth", null],
];
// Minor 2–10 decans (Golden Dawn): each suit's three signs, 3 cards per sign
const SUIT_SIGNS: Record<Exclude<Suit, "Major">, [string, string, string][]> = {
  Wands: [["Aries", "මේෂ", "03-21|04-19"], ["Leo", "සිංහ", "07-23|08-22"], ["Sagittarius", "ධනු", "11-22|12-21"]],
  Cups: [["Cancer", "කටක", "06-21|07-22"], ["Scorpio", "වෘශ්චික", "10-23|11-21"], ["Pisces", "මීන", "02-19|03-20"]],
  Swords: [["Libra", "තුලා", "09-23|10-22"], ["Aquarius", "කුම්භ", "01-20|02-18"], ["Gemini", "මිථුන", "05-21|06-20"]],
  Pentacles: [["Capricorn", "මකර", "12-22|01-19"], ["Taurus", "වෘෂභ", "04-20|05-20"], ["Virgo", "කන්‍යා", "08-23|09-22"]],
};

export function elementOf(c: TarotCard): Element {
  return c.suit === "Major" ? MAJOR_ASTRO[c.number][2] : SUIT_EL[c.suit];
}

const MONTHS_SI = ["ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Next occurrence of a sun-sign window "MM-DD|MM-DD" from today. */
function nextWindow(w: string, si: boolean, now = new Date()) {
  const [a, b] = w.split("|").map((x) => x.split("-").map(Number));
  let y = now.getFullYear();
  let end = new Date(a[0] > b[0] ? y + 1 : y, b[0] - 1, b[1]);
  if (end < now) { y++; end = new Date(a[0] > b[0] ? y + 1 : y, b[0] - 1, b[1]); }
  const start = new Date(y, a[0] - 1, a[1]);
  const f = (d: Date) => (si ? `${d.getFullYear()} ${MONTHS_SI[d.getMonth()]} ${d.getDate()}` : `${d.getDate()} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}`);
  return `${f(start)} → ${f(end)}`;
}

export function astroOf(c: TarotCard, si: boolean): { label: string; when: string | null } {
  if (c.suit === "Major") {
    const m = MAJOR_ASTRO[c.number];
    return { label: si ? m[1] : m[0], when: m[3] ? nextWindow(m[3], si) : null };
  }
  if (c.number >= 2 && c.number <= 10) {
    const s = SUIT_SIGNS[c.suit][Math.floor((c.number - 2) / 3)];
    return { label: si ? s[1] : s[0], when: nextWindow(s[2], si) };
  }
  if (c.number === 1) return { label: si ? `${EL_SI[SUIT_EL[c.suit]]} මූලද්‍රව්‍යයේ මූලය (Ace)` : `Root of ${SUIT_EL[c.suit]}`, when: null };
  return { label: si ? `${EL_SI[SUIT_EL[c.suit]]} මූලද්‍රව්‍යය` : SUIT_EL[c.suit], when: null };
}

const NUM_MEAN: Record<number, T2> = {
  1: ["new beginnings and fresh opportunities", "නව ආරම්භ සහ නව අවස්ථා"],
  2: ["choices, partnerships and balance", "තේරීම්, හවුල්කාරිත්වය සහ සමබරතාව"],
  3: ["growth, teamwork and creativity", "වර්ධනය, කණ්ඩායම් වැඩ සහ නිර්මාණශීලිත්වය"],
  4: ["stability, foundations and rest", "ස්ථාවරත්වය, පදනම සහ විවේකය"],
  5: ["conflict, change and challenge", "ගැටුම්, වෙනස්කම් සහ අභියෝග"],
  6: ["harmony, help and progress", "සමගිය, උදව් සහ ප්‍රගතිය"],
  7: ["tests, reflection and strategy", "පරීක්ෂණ, නැවත සිතීම සහ උපාය"],
  8: ["movement, power and effort", "චලනය, බලය සහ උත්සාහය"],
  9: ["near completion and attainment", "සම්පූර්ණ වීමට ආසන්නයි, ඉලක්ක ළඟා වීම"],
  10: ["the end of a cycle and its full result", "චක්‍රයක අවසානය සහ එහි සම්පූර්ණ ප්‍රතිඵලය"],
};
const COURT: Record<number, [T2, T2]> = {
  11: [["Page", "පේජ් (තරුණයා)"], ["a young person, student, or a message/news coming", "තරුණයෙක්, ශිෂ්‍යයෙක් හෝ පැමිණෙන පණිවිඩයක්/ආරංචියක්"]],
  12: [["Knight", "නයිට් (ක්‍රියාශීලී)"], ["an active young adult, or fast movement in the matter", "ක්‍රියාශීලී තරුණ වැඩිහිටියෙක්, නැතහොත් කාරණයේ වේගවත් චලනයක්"]],
  13: [["Queen", "රැජින"], ["a mature woman, or caring, receptive handling", "පරිණත කාන්තාවක්, නැතහොත් රැකබලා ගන්නා, පිළිගන්නා ක්‍රමයක්"]],
  14: [["King", "රජු"], ["a mature man in authority, or taking control", "බලතල ඇති පරිණත පුරුෂයෙක්, නැතහොත් පාලනය අතට ගැනීම"]],
};
const COURT_EL: Record<Element, T2> = {
  Fire: ["energetic, ambitious, quick to act", "ශක්තිමත්, අභිලාෂකාමී, ඉක්මනින් ක්‍රියා කරන"],
  Water: ["emotional, kind, intuitive", "හැඟීම්බර, කරුණාවන්ත, අන්තර්ඥානය ඇති"],
  Air: ["intelligent, talkative, logical", "බුද්ධිමත්, කතාබහට කැමති, තාර්කික"],
  Earth: ["practical, reliable, money-minded", "ප්‍රායෝගික, විශ්වාසවන්ත, මුදල් ගැන සැලකිලිමත්"],
};
const MISSING: Record<Element, T2> = {
  Fire: ["No Fire — motivation and drive are lacking; you must create the spark yourself.", "ගින්න නැත — උත්සාහය සහ පෙළඹවීම අඩුයි; ඔබම ගිනි පුපුර ඇති කර ගත යුතුයි."],
  Water: ["No Water — feelings are being ignored; listen to the heart, not only the head.", "ජලය නැත — හැඟීම් නොසලකා හැරේ; හිසට පමණක් නොව හදවතටත් සවන් දෙන්න."],
  Air: ["No Air — little planning or communication; talk it through and make a clear plan.", "වාතය නැත — සැලසුම් සහ සන්නිවේදනය අඩුයි; කතා කර පැහැදිලි සැලැස්මක් සකසන්න."],
  Earth: ["No Earth — the idea is not grounded yet; money, time and practical steps are needed.", "පෘථිවිය නැත — අදහස තවම භූමියට බැස නැත; මුදල්, කාලය සහ ප්‍රායෝගික පියවර අවශ්‍යයි."],
};

function dignity(a: Element, b: Element): { k: "same" | "friend" | "enemy" | "neutral"; t: T2 } {
  if (a === b) return { k: "same", t: ["same element — each strengthens the other", "එකම මූලද්‍රව්‍යය — එකිනෙක ශක්තිමත් කරයි"] };
  const pair = [a, b].sort().join("+");
  if (pair === "Air+Fire" || pair === "Earth+Water") return { k: "friend", t: ["friendly elements — they support each other", "මිත්‍ර මූලද්‍රව්‍ය — එකිනෙකට සහාය දෙයි"] };
  if (pair === "Fire+Water" || pair === "Air+Earth") return { k: "enemy", t: ["opposing elements — they weaken each other; expect tension", "විරුද්ධ මූලද්‍රව්‍ය — එකිනෙක දුර්වල කරයි; ආතතියක් අපේක්ෂා කරන්න"] };
  return { k: "neutral", t: ["neutral elements — little effect on each other", "මධ්‍යස්ථ මූලද්‍රව්‍ය — එකිනෙකට අඩු බලපෑමක්"] };
}

export function advancedTarot(drawn: { card: TarotCard; reversed: boolean }[], si: boolean) {
  const L = (t: T2) => t[si ? 1 : 0];
  const nm = (c: TarotCard) => (si ? cardSi(c).name : c.name);

  // 1. Quintessence: sum of Major numbers and pip numbers (courts excluded), reduced to 1–21
  let sum = drawn.reduce((s, d) => s + (d.card.suit === "Major" ? d.card.number : d.card.number <= 10 ? d.card.number : 0), 0);
  const raw = sum;
  while (sum > 21) sum = String(sum).split("").reduce((a, x) => a + Number(x), 0);
  const qCard = DECK.find((c) => c.suit === "Major" && c.number === sum)!;
  const quint = { raw, card: qCard, name: nm(qCard), meaning: si ? cardSi(qCard).up : qCard.up };

  // 2. Element balance
  const counts: Record<Element, number> = { Fire: 0, Water: 0, Air: 0, Earth: 0 };
  drawn.forEach((d) => counts[elementOf(d.card)]++);
  const missing = (Object.keys(counts) as Element[]).filter((e) => counts[e] === 0).map((e) => L(MISSING[e]));

  // 3. Elemental dignities between neighbouring cards
  const pairs = drawn.slice(1).map((d, i) => {
    const a = drawn[i].card, b = d.card;
    const dg = dignity(elementOf(a), elementOf(b));
    return { a: nm(a), b: nm(b), kind: dg.k, text: L(dg.t) };
  });

  // 4. Repeated numbers (pips 1–10 and Majors by their number)
  const byNum = new Map<number, string[]>();
  drawn.forEach((d) => { const n = d.card.suit === "Major" ? null : d.card.number; if (n && n <= 10) byNum.set(n, [...(byNum.get(n) ?? []), nm(d.card)]); });
  const repeats = [...byNum.entries()].filter(([, v]) => v.length >= 2).map(([n, v]) => ({ n, cards: v, text: si ? `${n} අංකය ${v.length} වරක් — ${NUM_MEAN[n][1]} ප්‍රබල ලෙස පෙන්වයි.` : `The number ${n} appears ${v.length} times — strongly shows ${NUM_MEAN[n][0]}.` }));

  // 5. Court cards = people around the matter
  const people = drawn.filter((d) => d.card.suit !== "Major" && d.card.number >= 11).map((d) => {
    const ct = COURT[d.card.number], el = elementOf(d.card);
    return { card: nm(d.card), text: si ? `${ct[0][1]} — ${ct[1][1]}; ${COURT_EL[el][1]} ස්වභාවයක්${d.reversed ? " (ප්‍රතිලෝම: මෙම පුද්ගලයාගෙන් ප්‍රමාද හෝ බාධා විය හැක)" : ""}.` : `${ct[0][0]} — ${ct[1][0]}; ${COURT_EL[el][0]}${d.reversed ? " (reversed: delays or obstacles from this person)" : ""}.` };
  });

  // 6. Astrology & timing of each card
  const astro = drawn.map((d) => ({ card: nm(d.card), ...astroOf(d.card, si) }));

  const majors = drawn.filter((d) => d.card.suit === "Major").length;
  return { quint, counts, missing, pairs, repeats, people, astro, majors, total: drawn.length };
}
