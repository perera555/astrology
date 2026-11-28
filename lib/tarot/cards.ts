export type Suit = "Major" | "Wands" | "Cups" | "Swords" | "Pentacles";

export interface TarotCard {
  id: string;
  name: string;
  suit: Suit;
  number: number; // 0-21 major, 1-14 minor
  symbol: string;
  keywords: { up: string[]; rev: string[] };
  up: string;
  rev: string;
  yesNo: "Yes" | "No" | "Maybe";
}

const M: [string, string, string, string, string, string, TarotCard["yesNo"]][] = [
  ["The Fool", "✦", "beginnings, innocence, spontaneity, leap of faith", "recklessness, hesitation, naivety", "A new journey begins. Trust the universe and take a leap of faith with an open heart — adventure and growth await.", "You may be acting without thinking, or holding back from a needed leap out of fear. Look before you jump, but do jump.", "Yes"],
  ["The Magician", "∞", "manifestation, willpower, skill, resourcefulness", "manipulation, untapped talent, trickery", "You have every tool you need. Focus your will and turn ideas into reality — this is a moment of power and creation.", "Talents are being wasted or misused. Beware of deception, from others or from yourself.", "Yes"],
  ["The High Priestess", "☾", "intuition, mystery, inner voice, subconscious", "secrets, disconnection from intuition, withdrawal", "Be still and listen within. Hidden knowledge is revealing itself through dreams and intuition.", "You are ignoring your inner voice or something is being hidden. Return to silence to hear the truth.", "Maybe"],
  ["The Empress", "♀", "abundance, nurturing, fertility, beauty, nature", "dependence, creative block, smothering", "Abundance flows. A time of fertility, creativity, comfort and loving care — nurture yourself and others.", "Creative or emotional blockage; you may be neglecting self-care or over-giving to others.", "Yes"],
  ["The Emperor", "♈", "authority, structure, stability, leadership", "domination, rigidity, lack of discipline", "Take charge with order and discipline. Structure, leadership and a strong foundation bring success.", "Control issues — too rigid or too chaotic. Examine your relationship with power and authority.", "Yes"],
  ["The Hierophant", "⚷", "tradition, spiritual wisdom, institutions, teachers", "rebellion, unconventional path, dogma", "Seek guidance from tradition, a teacher or spiritual practice. Conventional paths and ceremonies are favoured.", "Breaking from tradition to find your own truth — or feeling restricted by rules.", "Maybe"],
  ["The Lovers", "♡", "love, union, harmony, choices, alignment", "disharmony, imbalance, misaligned values", "A deep connection and an important choice aligned with your values. Love and partnership blossom.", "Imbalance in a relationship or a choice made against your heart. Realign with your values.", "Yes"],
  ["The Chariot", "⛭", "willpower, victory, determination, control", "lack of direction, aggression, scattered energy", "Victory through focus and determination. Steer opposing forces in one direction and move forward.", "You feel pulled in different directions. Regain control before moving ahead.", "Yes"],
  ["Strength", "♌", "courage, compassion, inner strength, patience", "self-doubt, weakness, raw emotion", "True strength is gentle. Courage, patience and compassion tame every beast, within and without.", "Self-doubt or emotional outbursts. Reconnect with your inner confidence.", "Yes"],
  ["The Hermit", "☼", "soul-searching, solitude, inner guidance, wisdom", "isolation, loneliness, withdrawal", "Retreat and reflect. Wisdom is found in solitude; your inner lantern lights the path.", "Too much isolation, or refusing to look inward. Balance solitude with connection.", "Maybe"],
  ["Wheel of Fortune", "☸", "cycles, destiny, luck, turning point", "bad luck, resistance to change, breaking cycles", "The wheel turns in your favour. Destiny brings change, luck and a turning point.", "A downturn or resistance to inevitable change. What goes down comes back up.", "Yes"],
  ["Justice", "⚖", "fairness, truth, law, cause and effect", "injustice, dishonesty, lack of accountability", "Truth and fairness prevail. Decisions and legal matters are resolved by karma and honesty.", "Unfairness or avoiding accountability. Be honest with yourself.", "Maybe"],
  ["The Hanged Man", "♆", "surrender, new perspective, pause, letting go", "stalling, resistance, indecision", "Pause and see things from a new angle. Surrender brings enlightenment.", "Delays from resisting change. Stop struggling and release.", "Maybe"],
  ["Death", "♏", "endings, transformation, transition, renewal", "resistance to change, stagnation", "An ending clears the way for a powerful new beginning. Transformation, not literal death.", "Clinging to what is over. Let go to allow renewal.", "No"],
  ["Temperance", "♐", "balance, moderation, patience, harmony", "imbalance, excess, impatience", "Blend opposites with patience. Moderation and healing bring a beautiful middle way.", "Excess or imbalance in some area of life. Restore harmony.", "Yes"],
  ["The Devil", "♑", "attachment, temptation, shadow self, materialism", "release, breaking free, reclaiming power", "Examine what binds you — addictions, fears or unhealthy ties. The chains are looser than they seem.", "Breaking free from bondage and reclaiming your personal power.", "No"],
  ["The Tower", "⚡", "sudden upheaval, revelation, awakening, chaos", "avoiding disaster, fear of change, delayed upheaval", "Sudden change shatters false structures. Painful but liberating — truth is revealed.", "Disaster averted or change resisted. The lesson will return until it is learned.", "No"],
  ["The Star", "★", "hope, healing, renewal, inspiration", "despair, lack of faith, disconnection", "Hope and healing after the storm. Faith is renewed; the universe is guiding you.", "Discouragement or loss of faith. Reconnect with what inspires you.", "Yes"],
  ["The Moon", "☽", "illusion, intuition, fear, subconscious", "release of fear, clarity, truth revealed", "Not everything is as it seems. Trust your intuition through uncertainty and illusion.", "Fears are lifting and confusion clears. Truth comes into the light.", "Maybe"],
  ["The Sun", "☀", "joy, success, vitality, positivity", "temporary sadness, overconfidence", "Radiant success, joy and vitality. Everything is illuminated — a very positive card.", "A cloud over the sun — joy is delayed but not denied.", "Yes"],
  ["Judgement", "♇", "rebirth, inner calling, absolution, reckoning", "self-doubt, refusing the call", "A spiritual awakening and a calling to rise. Forgive the past and step into a new life.", "Self-judgement holds you back. Answer your calling.", "Yes"],
  ["The World", "♁", "completion, fulfilment, achievement, travel", "incompletion, lack of closure, delays", "Completion and fulfilment. A cycle ends in success; the world is open to you.", "Something remains unfinished. Seek closure before moving on.", "Yes"],
];

const SUIT_INFO: Record<Exclude<Suit, "Major">, { element: string; theme: string; symbol: string }> = {
  Wands: { element: "Fire", theme: "passion, ambition, creativity and action", symbol: "🜂" },
  Cups: { element: "Water", theme: "emotions, love, relationships and intuition", symbol: "🜄" },
  Swords: { element: "Air", theme: "thoughts, conflict, truth and decisions", symbol: "🜁" },
  Pentacles: { element: "Earth", theme: "money, work, health and material life", symbol: "🜃" },
};
export { SUIT_INFO };

type MinorRow = [string, string, string, string, TarotCard["yesNo"]]; // upKw, revKw, up, rev
const MINORS: Record<Exclude<Suit, "Major">, MinorRow[]> = {
  Wands: [
    ["inspiration, new venture, potential", "delays, lack of motivation", "A spark of inspiration — a new creative or business venture is ready to ignite.", "Ideas are not taking off; find your motivation again.", "Yes"],
    ["planning, future vision, decisions", "fear of change, poor planning", "You hold the world in your hands — plan your next bold move.", "Fear of the unknown keeps you playing safe.", "Maybe"],
    ["expansion, foresight, overseas", "obstacles, delays, frustration", "Your ships are coming in. Expansion, travel and progress await.", "Delays in plans; be patient with expansion.", "Yes"],
    ["celebration, harmony, home", "transition, lack of support", "Celebration, homecoming and a joyful milestone.", "Tension at home or a delayed celebration.", "Yes"],
    ["competition, conflict, rivalry", "avoiding conflict, inner conflict", "Healthy competition sharpens you; stand your ground.", "Conflict is resolving, or you are avoiding a needed confrontation.", "Maybe"],
    ["victory, recognition, success", "ego, fall from grace", "Public recognition and victory — you are celebrated.", "Pride before a fall; stay humble.", "Yes"],
    ["perseverance, defence, standing firm", "giving up, overwhelm", "Defend your position — you have the high ground.", "Feeling overwhelmed; choose your battles.", "Yes"],
    ["speed, movement, swift news", "delays, frustration", "Rapid progress and good news arriving fast.", "Things slow down; wait for the right timing.", "Yes"],
    ["resilience, persistence, last stand", "exhaustion, paranoia", "You are almost there — one last push.", "Exhaustion; rest before continuing.", "Maybe"],
    ["burden, responsibility, hard work", "release, delegation", "Carrying a heavy load — success is close but delegate.", "Lay down burdens that are not yours.", "Maybe"],
    ["enthusiasm, exploration, free spirit", "lack of direction, procrastination", "Exciting news or a fresh, enthusiastic beginning.", "Scattered energy; focus your passion.", "Yes"],
    ["action, adventure, impulsiveness", "haste, recklessness", "Bold action and adventure — charge ahead.", "Rushing in carelessly; slow down.", "Yes"],
    ["confidence, warmth, determination", "jealousy, insecurity", "A confident, warm and magnetic person or energy.", "Insecurity or jealousy; reclaim your confidence.", "Yes"],
    ["leadership, vision, entrepreneurship", "impulsiveness, overbearing", "Visionary leadership — take charge of your destiny.", "Overbearing behaviour or unrealistic expectations.", "Yes"],
  ],
  Cups: [
    ["new love, compassion, creativity", "blocked emotions, emptiness", "Overflowing love and new emotional beginnings.", "Emotions are blocked; open your heart.", "Yes"],
    ["partnership, unity, attraction", "imbalance, broken bond", "A beautiful partnership and mutual attraction.", "Disharmony in a relationship; communicate.", "Yes"],
    ["friendship, celebration, community", "gossip, overindulgence", "Joyful celebrations with friends.", "Gossip or too much indulgence.", "Yes"],
    ["contemplation, apathy, reevaluation", "new awareness, acceptance", "Don't miss the gift being offered while lost in thought.", "Renewed interest and acceptance of opportunities.", "Maybe"],
    ["loss, grief, regret", "acceptance, moving on", "Grieving a loss — but two cups still stand behind you.", "Healing and moving forward from sorrow.", "No"],
    ["nostalgia, childhood, innocence", "living in the past", "Sweet memories and reunion with the past.", "Stuck in the past; live in the present.", "Yes"],
    ["choices, illusion, fantasy", "clarity, alignment", "Many options — beware illusions; choose wisely.", "Clarity arrives; you know what you want.", "Maybe"],
    ["walking away, disillusion, seeking", "fear of moving on, aimlessness", "Leaving what no longer fulfils you to seek deeper meaning.", "Afraid to walk away from what drains you.", "No"],
    ["wishes fulfilled, satisfaction", "dissatisfaction, materialism", "The wish card — your desire is granted.", "Satisfaction feels hollow; look deeper.", "Yes"],
    ["harmony, family, happiness", "broken home, misalignment", "Lasting happiness and family harmony.", "Family tension; restore connection.", "Yes"],
    ["creative opportunity, intuition, curiosity", "emotional immaturity", "A sweet message or creative opportunity.", "Emotional immaturity or creative block.", "Yes"],
    ["romance, charm, imagination", "moodiness, unrealistic", "A romantic proposal or invitation.", "Unrealistic expectations in love.", "Yes"],
    ["compassion, intuition, care", "insecurity, codependency", "Compassion and intuitive care.", "Emotional insecurity; care for yourself too.", "Yes"],
    ["emotional balance, diplomacy", "manipulation, moodiness", "Emotional maturity and calm wisdom.", "Emotional manipulation or volatility.", "Yes"],
  ],
  Swords: [
    ["clarity, breakthrough, truth", "confusion, chaos", "A breakthrough of clarity and truth.", "Confusion; think before acting.", "Yes"],
    ["stalemate, difficult choice", "indecision, information overload", "A difficult choice — remove the blindfold.", "Stalemate breaks; a decision must be made.", "Maybe"],
    ["heartbreak, sorrow, grief", "recovery, forgiveness", "Painful truth or heartbreak that leads to healing.", "Recovering from pain and forgiving.", "No"],
    ["rest, recovery, contemplation", "restlessness, burnout", "Rest and recharge before the next battle.", "Burnout; you must rest.", "Maybe"],
    ["conflict, defeat, winning at all costs", "reconciliation, past resentment", "A hollow victory; is the fight worth it?", "Desire to reconcile and move on.", "No"],
    ["transition, moving on, travel", "resistance, unfinished business", "Moving toward calmer waters.", "Difficulty leaving the past behind.", "Yes"],
    ["strategy, deception, stealth", "confession, conscience", "Strategy — but beware of deception.", "Truth comes out; come clean.", "No"],
    ["restriction, trapped, victim mentality", "release, new perspective", "Feeling trapped — but the bindings are loose.", "Freedom from self-imposed limits.", "No"],
    ["anxiety, worry, nightmares", "hope, reaching out", "Worries keep you awake — they are larger in the mind.", "Anxiety lifts; seek support.", "No"],
    ["painful ending, rock bottom", "recovery, regeneration", "A final ending — the only way now is up.", "Recovery and rising from the lowest point.", "No"],
    ["curiosity, new ideas, vigilance", "deception, haste", "New ideas and a thirst for knowledge.", "Gossip or speaking without thinking.", "Maybe"],
    ["ambition, fast action, drive", "impulsiveness, burnout", "Charging ahead with sharp ambition.", "Reckless haste; plan first.", "Yes"],
    ["independence, clear boundaries", "cold-hearted, bitterness", "Clear thinking and honest communication.", "Coldness or harsh judgement.", "Maybe"],
    ["intellectual power, authority, truth", "abuse of power, manipulation", "Clear authority and fair judgement.", "Misuse of power or cold logic.", "Yes"],
  ],
  Pentacles: [
    ["new financial opportunity, prosperity", "missed opportunity, poor planning", "A new opportunity for wealth or a new job.", "A missed chance; plan finances better.", "Yes"],
    ["balance, adaptability, priorities", "overcommitted, disorganisation", "Juggling responsibilities with skill.", "Overwhelmed; reprioritise.", "Maybe"],
    ["teamwork, skill, collaboration", "lack of teamwork, misalignment", "Recognition of skill and teamwork.", "Poor collaboration or low quality.", "Yes"],
    ["security, saving, control", "greed, materialism", "Financial security and saving.", "Holding on too tightly; loosen your grip.", "Maybe"],
    ["hardship, poverty, isolation", "recovery, spiritual poverty", "Temporary hardship — help is near.", "Recovery from financial loss.", "No"],
    ["generosity, charity, sharing", "debt, one-sided charity", "Giving and receiving generously.", "Strings attached; check the balance.", "Yes"],
    ["patience, long-term view, investment", "impatience, lack of reward", "Patience — your investment is growing.", "Frustration with slow results.", "Maybe"],
    ["diligence, mastery, craftsmanship", "perfectionism, lack of focus", "Skill-building and dedicated work.", "Perfectionism or lack of motivation.", "Yes"],
    ["abundance, luxury, self-sufficiency", "overworking, financial setback", "Independent abundance and luxury earned.", "Overwork or a setback in finances.", "Yes"],
    ["wealth, legacy, family, inheritance", "financial failure, loss", "Lasting wealth and family legacy.", "Family financial disputes.", "Yes"],
    ["manifestation, new skill, opportunity", "lack of progress, procrastination", "An opportunity to learn and build wealth.", "Procrastination; start now.", "Yes"],
    ["hard work, routine, reliability", "laziness, boredom", "Steady, reliable progress.", "Stuck in routine; find motivation.", "Yes"],
    ["nurturing, practical, provider", "self-care neglect, work-home conflict", "Practical abundance and nurturing.", "Imbalance between work and home.", "Yes"],
    ["wealth, business, security, discipline", "greed, stubbornness", "Business success and financial mastery.", "Obsession with money or status.", "Yes"],
  ],
};

const RANKS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];

export const DECK: TarotCard[] = [
  ...M.map((m, i) => ({
    id: `major-${i}`,
    name: m[0],
    suit: "Major" as Suit,
    number: i,
    symbol: m[1],
    keywords: { up: m[2].split(", "), rev: m[3].split(", ") },
    up: m[4],
    rev: m[5],
    yesNo: m[6],
  })),
  ...(Object.keys(MINORS) as Exclude<Suit, "Major">[]).flatMap((suit) =>
    MINORS[suit].map((r, i) => ({
      id: `${suit.toLowerCase()}-${i + 1}`,
      name: `${RANKS[i]} of ${suit}`,
      suit,
      number: i + 1,
      symbol: SUIT_INFO[suit].symbol,
      keywords: { up: r[0].split(", "), rev: r[1].split(", ") },
      up: r[2],
      rev: r[3],
      yesNo: r[4],
    })),
  ),
];

export const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

export interface Spread {
  id: string;
  name: string;
  icon: string;
  description: string;
  positions: string[];
}

export const SPREADS: Spread[] = [
  { id: "future", name: "Your Future (12 months)", icon: "🔭", description: "Seven cards reveal what is coming: the next month, 3 months, 6 months and the year ahead.", positions: ["Next month", "Within 3 months", "Within 6 months", "Within 1 year", "Hidden influences", "Advice for the future", "Final outcome"] },
  { id: "three", name: "Past · Present · Future", icon: "🔮", description: "The classic three-card spread for any question.", positions: ["Past", "Present", "Future"] },
  { id: "marriage", name: "Marriage & Love", icon: "💍", description: "Six cards on love, marriage prospects and your partner.", positions: ["Your heart now", "Your partner / future partner", "The bond between you", "Obstacles to love", "Marriage prospects", "Outcome"] },
  { id: "career", name: "Job & Career", icon: "💼", description: "Five cards for your job, promotion or new career.", positions: ["Current job situation", "Your strengths", "Obstacles at work", "Hidden opportunity", "Career outcome"] },
  { id: "money", name: "Money & Wealth", icon: "💰", description: "Four cards on finances, income and investments.", positions: ["Current finances", "What blocks wealth", "Where money will come from", "Financial future"] },
  { id: "health", name: "Health & Wellbeing", icon: "🩺", description: "Four cards for body, mind and energy.", positions: ["Body", "Mind", "Energy & spirit", "Advice for healing"] },
  { id: "family", name: "Family & Children", icon: "👨‍👩‍👧", description: "Four cards for home, parents and children.", positions: ["Home atmosphere", "Parents & elders", "Children", "Family future"] },
  { id: "education", name: "Education & Exams", icon: "🎓", description: "Four cards for studies and exam success.", positions: ["Your study energy", "Challenge", "Support & help", "Result"] },
  { id: "foreign", name: "Foreign Travel, Visa & PR", icon: "✈️", description: "Six cards on going abroad, visa and PR — including which country and when.", positions: ["Your wish to go abroad", "Obstacles", "Opportunities abroad", "Which direction / country", "When it will happen", "PR / settlement outcome"] },
  { id: "daily", name: "Card of the Day", icon: "☀️", description: "A single card for today's guidance.", positions: ["Today's message"] },
  { id: "yesno", name: "Yes / No", icon: "❓", description: "A quick answer to a focused question.", positions: ["The answer"] },
  { id: "tenyears", name: "Next 10 Years", icon: "🗓", description: "Ten cards — one for each of the next ten years, with a full reading for every year.", positions: Array.from({ length: 10 }, (_, i) => `Year ${new Date().getFullYear() + i}`) },
  { id: "life", name: "Whole Life Reading", icon: "🌟", description: "12 cards covering every area of your life — from roots to final destiny.", positions: ["Childhood & roots", "Youth & education", "Present life", "Love & romance", "Marriage & partnership", "Family & home", "Career & ambitions", "Money & wealth", "Health & vitality", "Challenges & lessons", "Spiritual path", "Later life & final destiny"] },
  { id: "celtic", name: "Celtic Cross", icon: "✠", description: "The famous 10-card deep reading.", positions: ["Present situation", "Challenge", "Foundation (past)", "Recent past", "Possible outcome", "Near future", "Yourself", "Environment", "Hopes & fears", "Final outcome"] },
];

// ---- Full per-card reading ----
const MAJOR_ASTRO = [
  "Air · Uranus", "Mercury", "the Moon", "Venus", "Aries (Mars)", "Taurus (Venus)", "Gemini (Mercury)", "Cancer (Moon)", "Leo (Sun)", "Virgo (Mercury)",
  "Jupiter", "Libra (Venus)", "Water · Neptune", "Scorpio (Mars)", "Sagittarius (Jupiter)", "Capricorn (Saturn)", "Mars", "Aquarius (Saturn)", "Pisces (Jupiter)", "the Sun",
  "Fire · Pluto", "Saturn",
];
const RANK_MEANING = [
  "", "Aces are pure beginnings — a seed of new energy.", "Twos speak of balance, choice and partnership.", "Threes bring growth, creation and early results.",
  "Fours bring stability, structure and rest.", "Fives bring challenge, conflict and change.", "Sixes bring harmony, help and recovery.",
  "Sevens ask for reflection, courage and inner strength.", "Eights bring movement, power and progress.", "Nines show a situation nearly complete.",
  "Tens mark completion and the end of a cycle.", "Pages bring messages, study and fresh curiosity.", "Knights bring action, movement and pursuit.",
  "Queens show nurturing mastery and inner wisdom.", "Kings show authority, leadership and outer mastery.",
];
type TopicGroup = "love" | "work" | "money" | "health" | "general";
const SPREAD_TOPIC: Record<string, TopicGroup> = { marriage: "love", career: "work", education: "work", money: "money", health: "health", family: "love", foreign: "work" };
const SUIT_TOPIC: Record<Suit, Record<TopicGroup, string>> = {
  Major: {
    love: "A Major Arcana card in love means destiny is involved — this relationship or meeting carries karmic importance.",
    work: "A Major Arcana card for work signals a turning point in your career that is guided by fate.",
    money: "A Major Arcana card for money shows a significant financial chapter — big lessons or big rewards.",
    health: "A Major Arcana card for health asks you to look at the whole of your life — body, mind and spirit together.",
    general: "A Major Arcana card shows a powerful life lesson; this is not a small matter.",
  },
  Wands: {
    love: "Wands in love bring passion, attraction and excitement — keep the fire burning with honesty.",
    work: "Wands for work are excellent: ambition, new projects, leadership and growth.",
    money: "Wands for money mean income through your own initiative, business ideas and bold action.",
    health: "Wands for health show strong energy — balance activity with rest to avoid burnout.",
    general: "Wands show action, ambition and creative fire around this question.",
  },
  Cups: {
    love: "Cups are the most loving suit — emotions run deep and the heart is open. A very good sign for love and marriage.",
    work: "Cups for work show satisfaction, good colleagues and work you love; choose with your heart.",
    money: "Cups for money bring contentment more than riches — gains come through people and relationships.",
    health: "Cups for health point to emotional well-being; heal the heart and the body follows.",
    general: "Cups show feelings, relationships and intuition at the centre of this question.",
  },
  Swords: {
    love: "Swords in love ask for clear, honest communication; misunderstandings must be cleared.",
    work: "Swords for work bring decisions, competition and mental effort — think strategically.",
    money: "Swords for money warn against hasty decisions; plan carefully and read contracts.",
    health: "Swords for health relate to stress and the mind — calm your thoughts and rest well.",
    general: "Swords show thoughts, decisions and truth that must be faced.",
  },
  Pentacles: {
    love: "Pentacles in love bring stability, commitment and a practical, lasting bond.",
    work: "Pentacles for work show steady progress, skill and reward for hard work.",
    money: "Pentacles are the money suit — a strong sign for income, savings and property.",
    health: "Pentacles for health ask you to care for your body with routine, food and exercise.",
    general: "Pentacles show practical, material matters — work, money and the body.",
  },
};

// Golden Dawn elemental directions & traditional tarot timing
const TAROT_DIRECTION: Record<Exclude<Suit, "Major">, string> = {
  Wands: "SOUTH (Fire) — from Sri Lanka: Australia, New Zealand or hot countries",
  Cups: "WEST (Water) — the Middle East, Europe, the UK and across the sea to the Americas",
  Swords: "EAST (Air) — Malaysia, Singapore, Japan, Korea and East Asia",
  Pentacles: "NORTH (Earth) — India, Canada and Northern Europe",
};
const TAROT_TIMING: Record<Exclude<Suit, "Major">, string> = {
  Wands: "fast — within days to a few weeks",
  Swords: "within weeks",
  Cups: "within a few months",
  Pentacles: "slow and steady — around a year or more",
};

export function fullCardReading(card: TarotCard, reversed: boolean, position: string, spreadId: string) {
  const topic = SPREAD_TOPIC[spreadId] ?? "general";
  const kw = reversed ? card.keywords.rev : card.keywords.up;
  const paragraphs = [
    `In the position of “${position}”, you drew ${card.name}${reversed ? " reversed" : " upright"}. This card speaks of ${kw.join(", ")}.`,
    reversed ? card.rev : card.up,
    reversed
      ? `Upright, this card means: ${card.up} Because it appears reversed, that energy is blocked, delayed or turned inward — work consciously to release it.`
      : `If this card were reversed it would warn of ${card.keywords.rev.join(", ")} — so use its positive energy wisely.`,
    card.suit === "Major"
      ? `${card.name} is Major Arcana card ${ROMAN[card.number]}, linked with ${MAJOR_ASTRO[card.number]}. ${SUIT_TOPIC.Major[topic]}`
      : `${card.name} belongs to the suit of ${card.suit} (${SUIT_INFO[card.suit].element} — ${SUIT_INFO[card.suit].theme}). ${RANK_MEANING[card.number]} ${SUIT_TOPIC[card.suit][topic]}`,
    ...(/direction|country/i.test(position)
      ? [
          card.suit === "Major"
            ? `Direction: a Major Arcana card here means destiny chooses the country — watch for an unexpected offer, often linked with ${MAJOR_ASTRO[card.number]}.`
            : `Direction: ${card.suit} point ${TAROT_DIRECTION[card.suit as Exclude<Suit, "Major">]}.`,
        ]
      : []),
    ...(/when/i.test(position)
      ? [
          `Timing: ${card.suit === "Major" ? "a Major Arcana card shows a destined event — usually within the next year" : TAROT_TIMING[card.suit as Exclude<Suit, "Major">]}${reversed ? ", but because the card is reversed expect a delay — be patient and keep your documents ready" : ""}.`,
        ]
      : []),
    `Advice: ${reversed ? `Notice where ${card.keywords.rev[0]} is holding you back, and move toward ${card.keywords.up[0]}.` : `Embrace ${card.keywords.up[0]} and let ${card.keywords.up[1] ?? card.keywords.up[0]} guide your next step.`} Yes/No tendency: ${reversed && card.yesNo === "Yes" ? "Maybe (delayed)" : card.yesNo}.`,
  ];
  return paragraphs;
}

/** Cryptographically random Fisher–Yates shuffle. */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  const rnd = new Uint32Array(a.length);
  crypto.getRandomValues(rnd);
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd[i] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function randomReversed(chance = 0.3) {
  const r = new Uint32Array(1);
  crypto.getRandomValues(r);
  return r[0] / 2 ** 32 < chance;
}
