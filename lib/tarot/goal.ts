// Goal box: what the goal is, how to achieve it, and when (month & year) it is likely achieved.
import type { Suit, TarotCard } from "./cards";
import { cardSi, SUIT_SI } from "./si";

const MONTHS: Record<Suit, number> = { Wands: 1, Swords: 2, Cups: 4, Pentacles: 10, Major: 8 };
const SI_MONTHS = ["ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"];

const GOALS: Record<string, [string, string]> = {
  future: ["A better future over the next 12 months", "ඉදිරි මාස 12 තුළ වඩා යහපත් අනාගතයක්"],
  three: ["Your wish for the future", "අනාගතය පිළිබඳ ඔබේ පැතුම"],
  marriage: ["A happy love life and marriage", "සතුටුදායක ආදර ජීවිතයක් සහ විවාහයක්"],
  career: ["A better job, promotion or successful career", "වඩා හොඳ රැකියාවක්, උසස්වීමක් හෝ සාර්ථක වෘත්තියක්"],
  money: ["Financial stability and wealth", "මූල්‍ය ස්ථාවරත්වය සහ ධනය"],
  health: ["Good health and well-being", "හොඳ සෞඛ්‍යය සහ යහපැවැත්ම"],
  family: ["Family harmony and happiness with children", "පවුලේ සමගිය සහ දරුවන් සමඟ සතුට"],
  education: ["Success in studies and exams", "අධ්‍යාපනයේ සහ විභාගවල සාර්ථකත්වය"],
  foreign: ["Going abroad, getting a visa or PR", "විදේශගත වීම, වීසා හෝ PR ලබා ගැනීම"],
  tenyears: ["Success and growth over the next ten years", "ඉදිරි වසර දහය තුළ සාර්ථකත්වය සහ වර්ධනය"],
  life: ["A fulfilled and meaningful life", "සපිරි සහ අර්ථවත් ජීවිතයක්"],
  celtic: ["The wish in your heart", "ඔබේ හදවතේ ඇති පැතුම"],
  daily: ["Today's intention", "අද දවසේ අරමුණ"],
  yesno: ["The answer to your question", "ඔබේ ප්‍රශ්නයට පිළිතුර"],
};

const PLANET_BY_SUIT: Record<Suit, [string, string]> = {
  Wands: ["Sun", "ඉරු"], Cups: ["Moon", "සඳු"], Swords: ["Mercury", "බුධ"], Pentacles: ["Saturn", "සෙනසුරු"], Major: ["Jupiter", "ගුරු"],
};

export interface GoalResult {
  goal: string;
  steps: string[];
  when: string;
  year: number;
  chance: number;
  note: string;
}

export function goalReading(drawn: { card: TarotCard; reversed: boolean }[], spreadId: string, question: string, si: boolean, now = new Date()): GoalResult {
  const n = drawn.length;
  // When: weighted average of the cards' timing (outcome card counts double)
  let total = 0, weight = 0;
  drawn.forEach((d, i) => {
    const w = i === n - 1 ? 2 : 1;
    total += MONTHS[d.card.suit] * (d.reversed ? 1.6 : 1) * w;
    weight += w;
  });
  let months = Math.max(1, Math.round(total / Math.max(1, weight)));
  let target = new Date(now.getFullYear(), now.getMonth() + months, 1);
  // For the 10-year spread, the first strong upright "Yes" card marks the year
  if (spreadId === "tenyears") {
    const idx = drawn.findIndex((d) => !d.reversed && d.card.yesNo === "Yes");
    const i = idx >= 0 ? idx : drawn.findIndex((d) => !d.reversed);
    target = new Date(now.getFullYear() + Math.max(0, i), 5, 1);
    months = (target.getFullYear() - now.getFullYear()) * 12;
  }
  const yes = drawn.reduce((a, d) => a + (d.card.yesNo === "Yes" ? (d.reversed ? -0.5 : 1) : d.card.yesNo === "No" ? (d.reversed ? 0.5 : -1) : 0.2), 0);
  const chance = Math.round(Math.max(10, Math.min(95, 55 + (yes / Math.max(1, n)) * 40)));

  const upright = drawn.filter((d) => !d.reversed);
  const reversed = drawn.filter((d) => d.reversed);
  const counts: Partial<Record<Suit, number>> = {};
  drawn.forEach((d) => (counts[d.card.suit] = (counts[d.card.suit] ?? 0) + 1));
  const dominant = (Object.entries(counts) as [Suit, number][]).sort((a, b) => b[1] - a[1])[0][0];
  const [pl, plSi] = PLANET_BY_SUIT[dominant];

  const steps: string[] = [];
  if (si) {
    upright.slice(0, 2).forEach((d) => steps.push(`${cardSi(d.card).name} කාඩ්පතේ ශක්තිය භාවිත කරන්න — ${cardSi(d.card).kwUp[0]} සමඟ ක්‍රියා කරන්න.`));
    reversed.slice(0, 2).forEach((d) => steps.push(`${cardSi(d.card).name} (යටිකුරු) පෙන්වන ${cardSi(d.card).kwRev[0]} ජය ගන්න — මෙය ඔබේ ප්‍රධාන බාධාවයි.`));
    if (dominant !== "Major") steps.push(`${SUIT_SI[dominant].name} ශක්තිය ප්‍රමුඛයි: ${SUIT_SI[dominant].theme} කෙරෙහි අවධානය යොමු කරන්න.`);
    steps.push(`${plSi} ග්‍රහයා ශක්තිමත් කරන්න — පහත කර්ම පිළියම් බලන්න.`);
    steps.push("දිනපතා විනාඩි 5ක් ඇස් වසා ඔබේ ඉලක්කය සිතේ මවා ගන්න; සෑම දිනකම ඒ දෙසට කුඩා පියවරක් තබන්න.");
  } else {
    upright.slice(0, 2).forEach((d) => steps.push(`Use the energy of ${d.card.name} — act with ${d.card.keywords.up[0]}.`));
    reversed.slice(0, 2).forEach((d) => steps.push(`Overcome the ${d.card.keywords.rev[0]} shown by ${d.card.name} (reversed) — this is your main obstacle.`));
    if (dominant !== "Major") steps.push(`The ${dominant} energy is strongest: focus on ${dominant === "Wands" ? "bold action and initiative" : dominant === "Cups" ? "relationships and your feelings" : dominant === "Swords" ? "clear decisions and honest communication" : "steady work, savings and practical steps"}.`);
    steps.push(`Strengthen ${pl} — see the karma remedies below.`);
    steps.push("Every day, close your eyes for 5 minutes and picture your goal achieved; take one small step toward it.");
  }

  const when = si
    ? `${target.getFullYear()} ${SI_MONTHS[target.getMonth()]} පමණ (මාස ${months}ක් පමණ ඇතුළත)`
    : `Around ${target.toLocaleDateString("en-GB", { month: "long", year: "numeric" })} (within about ${months} month${months > 1 ? "s" : ""})`;
  const note = si
    ? reversed.length > n / 2
      ? "යටිකුරු කාඩ්පත් බොහෝ ඇති නිසා ප්‍රමාද විය හැක — ඉවසීම සහ පිළියම් වැදගත්."
      : "කාඩ්පත් ඔබේ ඉලක්කයට සහාය දක්වයි — උත්සාහය දිගටම කරගෙන යන්න."
    : reversed.length > n / 2
      ? "Many reversed cards — expect delays; patience and remedies matter."
      : "The cards support your goal — keep up the effort.";
  const goal = question.trim() || GOALS[spreadId]?.[si ? 1 : 0] || (si ? "ඔබේ පැතුම" : "Your wish");
  return { goal, steps, when, year: target.getFullYear(), chance, note };
}
