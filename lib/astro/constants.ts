// Core Vedic / Sri Lankan astrology reference data (Jyotisha).

export type PlanetId =
  | "Sun"
  | "Moon"
  | "Mars"
  | "Mercury"
  | "Jupiter"
  | "Venus"
  | "Saturn"
  | "Rahu"
  | "Ketu";

export const PLANET_IDS: PlanetId[] = [
  "Sun",
  "Moon",
  "Mars",
  "Mercury",
  "Jupiter",
  "Venus",
  "Saturn",
  "Rahu",
  "Ketu",
];

export interface PlanetInfo {
  id: PlanetId;
  sinhala: string;
  sanskrit: string;
  short: string;
  glyph: string;
  nature: "benefic" | "malefic" | "neutral";
  signifies: string;
  color: string;
}

export const PLANETS: Record<PlanetId, PlanetInfo> = {
  Sun: { id: "Sun", sinhala: "ඉරු (රවි)", sanskrit: "Surya", short: "Su", glyph: "☉", nature: "malefic", signifies: "soul, father, authority, government, vitality and self-confidence", color: "#f59e0b" },
  Moon: { id: "Moon", sinhala: "සඳු (චන්ද්‍ර)", sanskrit: "Chandra", short: "Mo", glyph: "☽", nature: "benefic", signifies: "mind, mother, emotions, public life, nourishment and comfort", color: "#e2e8f0" },
  Mars: { id: "Mars", sinhala: "කුජ (අඟහරු)", sanskrit: "Mangala", short: "Ma", glyph: "♂", nature: "malefic", signifies: "energy, courage, siblings, land, property, surgery and competition", color: "#ef4444" },
  Mercury: { id: "Mercury", sinhala: "බුධ", sanskrit: "Budha", short: "Me", glyph: "☿", nature: "neutral", signifies: "intellect, speech, education, trade, writing and communication", color: "#22c55e" },
  Jupiter: { id: "Jupiter", sinhala: "ගුරු (බ්‍රහස්පති)", sanskrit: "Guru", short: "Ju", glyph: "♃", nature: "benefic", signifies: "wisdom, teachers, children, fortune, dharma and expansion", color: "#facc15" },
  Venus: { id: "Venus", sinhala: "සිකුරු (ශුක්‍ර)", sanskrit: "Shukra", short: "Ve", glyph: "♀", nature: "benefic", signifies: "love, marriage, beauty, arts, vehicles, luxury and pleasures", color: "#f0abfc" },
  Saturn: { id: "Saturn", sinhala: "සෙනසුරු (ශනි)", sanskrit: "Shani", short: "Sa", glyph: "♄", nature: "malefic", signifies: "karma, discipline, longevity, labour, delays and endurance", color: "#60a5fa" },
  Rahu: { id: "Rahu", sinhala: "රාහු", sanskrit: "Rahu", short: "Ra", glyph: "☊", nature: "malefic", signifies: "ambition, foreign lands, technology, illusion and sudden events", color: "#a78bfa" },
  Ketu: { id: "Ketu", sinhala: "කේතු", sanskrit: "Ketu", short: "Ke", glyph: "☋", nature: "malefic", signifies: "detachment, spirituality, past karma, research and liberation", color: "#fb923c" },
};

export interface SignInfo {
  index: number;
  name: string;
  sanskrit: string;
  sinhala: string;
  glyph: string;
  lord: PlanetId;
  element: "Fire" | "Earth" | "Air" | "Water";
  quality: "Movable" | "Fixed" | "Dual";
}

export const SIGNS: SignInfo[] = [
  { index: 0, name: "Aries", sanskrit: "Mesha", sinhala: "මේෂ", glyph: "♈", lord: "Mars", element: "Fire", quality: "Movable" },
  { index: 1, name: "Taurus", sanskrit: "Vrishabha", sinhala: "වෘෂභ", glyph: "♉", lord: "Venus", element: "Earth", quality: "Fixed" },
  { index: 2, name: "Gemini", sanskrit: "Mithuna", sinhala: "මිථුන", glyph: "♊", lord: "Mercury", element: "Air", quality: "Dual" },
  { index: 3, name: "Cancer", sanskrit: "Kataka", sinhala: "කටක", glyph: "♋", lord: "Moon", element: "Water", quality: "Movable" },
  { index: 4, name: "Leo", sanskrit: "Simha", sinhala: "සිංහ", glyph: "♌", lord: "Sun", element: "Fire", quality: "Fixed" },
  { index: 5, name: "Virgo", sanskrit: "Kanya", sinhala: "කන්‍යා", glyph: "♍", lord: "Mercury", element: "Earth", quality: "Dual" },
  { index: 6, name: "Libra", sanskrit: "Thula", sinhala: "තුලා", glyph: "♎", lord: "Venus", element: "Air", quality: "Movable" },
  { index: 7, name: "Scorpio", sanskrit: "Vrischika", sinhala: "වෘශ්චික", glyph: "♏", lord: "Mars", element: "Water", quality: "Fixed" },
  { index: 8, name: "Sagittarius", sanskrit: "Dhanu", sinhala: "ධනු", glyph: "♐", lord: "Jupiter", element: "Fire", quality: "Dual" },
  { index: 9, name: "Capricorn", sanskrit: "Makara", sinhala: "මකර", glyph: "♑", lord: "Saturn", element: "Earth", quality: "Movable" },
  { index: 10, name: "Aquarius", sanskrit: "Kumbha", sinhala: "කුම්භ", glyph: "♒", lord: "Saturn", element: "Air", quality: "Fixed" },
  { index: 11, name: "Pisces", sanskrit: "Meena", sinhala: "මීන", glyph: "♓", lord: "Jupiter", element: "Water", quality: "Dual" },
];

export interface NakshatraInfo {
  index: number;
  name: string;
  sinhala: string;
  lord: PlanetId;
  deity: string;
  symbol: string;
  gana: "Deva" | "Manushya" | "Rakshasa";
  nadi: "Adi (Vata)" | "Madhya (Pitta)" | "Antya (Kapha)";
  yoni: string;
}

const NK_LORDS: PlanetId[] = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
const A = "Adi (Vata)" as const, M = "Madhya (Pitta)" as const, K = "Antya (Kapha)" as const;
const D = "Deva" as const, H = "Manushya" as const, R = "Rakshasa" as const;

const NK_RAW: [string, string, string, string, NakshatraInfo["gana"], NakshatraInfo["nadi"], string][] = [
  ["Ashwini", "අස්විද", "Ashwini Kumaras", "Horse's head", D, A, "Horse"],
  ["Bharani", "බෙරණ", "Yama", "Yoni", H, M, "Elephant"],
  ["Krittika", "කැති", "Agni", "Razor / flame", R, K, "Sheep"],
  ["Rohini", "රෙහෙණ", "Brahma (Prajapati)", "Ox cart / chariot", H, K, "Serpent"],
  ["Mrigashira", "මුවසිරස", "Soma", "Deer's head", D, M, "Serpent"],
  ["Ardra", "අද", "Rudra", "Teardrop / diamond", H, A, "Dog"],
  ["Punarvasu", "පුනාවස", "Aditi", "Quiver of arrows", D, A, "Cat"],
  ["Pushya", "පුස", "Brihaspati", "Cow's udder / lotus", D, M, "Sheep"],
  ["Ashlesha", "අස්ලිස", "Nagas", "Coiled serpent", R, K, "Cat"],
  ["Magha", "මා", "Pitris (ancestors)", "Royal throne", R, K, "Rat"],
  ["Purva Phalguni", "පුවපල්", "Bhaga", "Front legs of a bed", H, M, "Rat"],
  ["Uttara Phalguni", "උත්තරපල්", "Aryaman", "Back legs of a bed", H, A, "Cow"],
  ["Hasta", "හත", "Savitar", "Hand", D, A, "Buffalo"],
  ["Chitra", "සිත", "Vishvakarma", "Bright jewel", R, M, "Tiger"],
  ["Swati", "සා", "Vayu", "Young sprout / coral", D, K, "Buffalo"],
  ["Vishakha", "විසා", "Indra–Agni", "Triumphal arch", R, K, "Tiger"],
  ["Anuradha", "අනුර", "Mitra", "Lotus", D, M, "Deer"],
  ["Jyeshtha", "දෙට", "Indra", "Earring / umbrella", R, A, "Deer"],
  ["Mula", "මුල", "Nirriti", "Tied roots", R, A, "Dog"],
  ["Purva Ashadha", "පුවසල", "Apas (waters)", "Winnowing fan", H, M, "Monkey"],
  ["Uttara Ashadha", "උත්තරසල", "Vishvedevas", "Elephant tusk", H, K, "Mongoose"],
  ["Shravana", "සුවණ", "Vishnu", "Ear / three footprints", D, K, "Monkey"],
  ["Dhanishta", "දෙනට", "Eight Vasus", "Drum", R, M, "Lion"],
  ["Shatabhisha", "සියාවස", "Varuna", "Empty circle", R, A, "Horse"],
  ["Purva Bhadrapada", "පුවපුටුප", "Aja Ekapada", "Front of funeral cot / swords", H, A, "Lion"],
  ["Uttara Bhadrapada", "උත්තරපුටුප", "Ahir Budhnya", "Back of funeral cot / twins", H, M, "Cow"],
  ["Revati", "රේවතී", "Pushan", "Fish / drum", D, K, "Elephant"],
];

export const NAKSHATRAS: NakshatraInfo[] = NK_RAW.map((n, i) => ({
  index: i,
  name: n[0],
  sinhala: n[1],
  deity: n[2],
  symbol: n[3],
  gana: n[4],
  nadi: n[5],
  yoni: n[6],
  lord: NK_LORDS[i % 9],
}));

export const DASHA_ORDER: PlanetId[] = NK_LORDS;
export const DASHA_YEARS: Record<PlanetId, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};

export const EXALTATION: Partial<Record<PlanetId, number>> = {
  Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7,
};

export const FRIENDS: Record<string, { friends: PlanetId[]; enemies: PlanetId[] }> = {
  Sun: { friends: ["Moon", "Mars", "Jupiter"], enemies: ["Venus", "Saturn"] },
  Moon: { friends: ["Sun", "Mercury"], enemies: [] },
  Mars: { friends: ["Sun", "Moon", "Jupiter"], enemies: ["Mercury"] },
  Mercury: { friends: ["Sun", "Venus"], enemies: ["Moon"] },
  Jupiter: { friends: ["Sun", "Moon", "Mars"], enemies: ["Mercury", "Venus"] },
  Venus: { friends: ["Mercury", "Saturn"], enemies: ["Sun", "Moon"] },
  Saturn: { friends: ["Mercury", "Venus"], enemies: ["Sun", "Moon", "Mars"] },
};

export const HOUSES = [
  { n: 1, name: "Tanu Bhava", theme: "self, body, personality and overall life direction", short: "the self" },
  { n: 2, name: "Dhana Bhava", theme: "wealth, family, speech, food and early education", short: "wealth and family" },
  { n: 3, name: "Sahaja Bhava", theme: "courage, younger siblings, short journeys, skills and effort", short: "courage and siblings" },
  { n: 4, name: "Sukha Bhava", theme: "mother, home, land, vehicles, inner happiness and schooling", short: "home and mother" },
  { n: 5, name: "Putra Bhava", theme: "children, intelligence, creativity, romance and past merit", short: "children and intellect" },
  { n: 6, name: "Ripu Bhava", theme: "health, enemies, debts, service, litigation and daily work", short: "health and obstacles" },
  { n: 7, name: "Kalatra Bhava", theme: "marriage, spouse, partnerships and public dealings", short: "marriage and partnership" },
  { n: 8, name: "Ayur Bhava", theme: "longevity, transformation, inheritance, research and hidden matters", short: "transformation" },
  { n: 9, name: "Dharma Bhava", theme: "father, fortune, religion, higher learning and long journeys", short: "fortune and dharma" },
  { n: 10, name: "Karma Bhava", theme: "career, status, reputation and actions in the world", short: "career" },
  { n: 11, name: "Labha Bhava", theme: "gains, income, elder siblings, friends and fulfilment of desires", short: "gains" },
  { n: 12, name: "Vyaya Bhava", theme: "expenses, foreign lands, sleep, isolation and liberation (moksha)", short: "loss, foreign lands and moksha" },
];

export const WEEKDAYS = [
  { name: "Sunday", sinhala: "ඉරිදා", lord: "Sun" as PlanetId },
  { name: "Monday", sinhala: "සඳුදා", lord: "Moon" as PlanetId },
  { name: "Tuesday", sinhala: "අඟහරුවාදා", lord: "Mars" as PlanetId },
  { name: "Wednesday", sinhala: "බදාදා", lord: "Mercury" as PlanetId },
  { name: "Thursday", sinhala: "බ්‍රහස්පතින්දා", lord: "Jupiter" as PlanetId },
  { name: "Friday", sinhala: "සිකුරාදා", lord: "Venus" as PlanetId },
  { name: "Saturday", sinhala: "සෙනසුරාදා", lord: "Saturn" as PlanetId },
];

export const TITHIS = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami",
  "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi",
];

export const YOGAS_27 = [
  "Vishkumbha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula",
  "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana",
  "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti",
];

export const KARANAS_MOVABLE = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"];

export const REMEDIES: Record<PlanetId, { gem: string; day: string; mantra: string; charity: string; deity: string }> = {
  Sun: { gem: "Ruby (මාණික්‍ය)", day: "Sunday", mantra: "Om Hram Hreem Hraum Sah Suryaya Namah", charity: "Offer wheat, jaggery or red cloth; respect and care for your father", deity: "Surya / Lord Shiva" },
  Moon: { gem: "Pearl (මුතු)", day: "Monday", mantra: "Om Shram Shreem Shraum Sah Chandraya Namah", charity: "Give milk, rice or white cloth; honour your mother", deity: "Goddess Pattini / Parvati" },
  Mars: { gem: "Red Coral (පබළු)", day: "Tuesday", mantra: "Om Kram Kreem Kraum Sah Bhaumaya Namah", charity: "Donate red lentils (masoor); help siblings; give blood", deity: "God Kataragama (Skanda)" },
  Mercury: { gem: "Emerald (මරකත)", day: "Wednesday", mantra: "Om Bram Breem Braum Sah Budhaya Namah", charity: "Give green gram, books or school supplies to children", deity: "Lord Vishnu" },
  Jupiter: { gem: "Yellow Sapphire (පුෂ්පරාග)", day: "Thursday", mantra: "Om Gram Greem Graum Sah Gurave Namah", charity: "Offer yellow items, turmeric or alms to teachers and monks", deity: "Bodhi Pooja / Dakshinamurthy" },
  Venus: { gem: "Diamond or White Sapphire", day: "Friday", mantra: "Om Dram Dreem Draum Sah Shukraya Namah", charity: "Give white sweets, perfume or clothes to women in need", deity: "Goddess Lakshmi" },
  Saturn: { gem: "Blue Sapphire (නිල්) — only after testing", day: "Saturday", mantra: "Om Pram Preem Praum Sah Shanaye Namah", charity: "Give sesame (thala) oil, black cloth; serve elders and labourers", deity: "Bodhi Pooja / Lord Hanuman" },
  Rahu: { gem: "Hessonite (ගෝමේද)", day: "Saturday", mantra: "Om Bhram Bhreem Bhraum Sah Rahave Namah", charity: "Donate blankets, black gram; feed stray animals", deity: "Goddess Durga / Kali" },
  Ketu: { gem: "Cat's Eye (වෛඩූර්ය)", day: "Tuesday", mantra: "Om Stram Streem Straum Sah Ketave Namah", charity: "Donate to spiritual causes; feed dogs; offer multi-coloured cloth", deity: "Lord Ganesha (Ganapathi)" },
};
