// Mayan Tzolk'in (260-day sacred calendar), GMT correlation 584283.
import type { PlanetId } from "../astro/constants";

export const DAY_SIGNS: { name: string; meaning: string; emoji: string; dir: string; text: string; planet: PlanetId }[] = [
  { name: "Imix", meaning: "Crocodile / Water Lily", emoji: "🐊", dir: "East", planet: "Moon", text: "Nurturing and creative — you are a source of new beginnings, deeply intuitive and protective of those you love." },
  { name: "Ik'", meaning: "Wind", emoji: "🌬", dir: "North", planet: "Mercury", text: "Communicative and inspired — your words carry spirit; you are idealistic, restless and full of ideas." },
  { name: "Ak'b'al", meaning: "Night / House", emoji: "🌙", dir: "West", planet: "Moon", text: "Mysterious and introspective — you are a keeper of dreams and secrets, at home in the inner world." },
  { name: "K'an", meaning: "Seed / Maize", emoji: "🌽", dir: "South", planet: "Jupiter", text: "Abundant and growth-oriented — you plant seeds of potential and patiently help them grow into harvest." },
  { name: "Chikchan", meaning: "Serpent", emoji: "🐍", dir: "East", planet: "Mars", text: "Passionate and instinctive — strong life force, sharp senses and a magnetic presence." },
  { name: "Kimi", meaning: "Death / Transformer", emoji: "💀", dir: "North", planet: "Ketu", text: "Transformative and wise — you help others through endings and rebirths; peaceful and spiritual." },
  { name: "Manik'", meaning: "Deer", emoji: "🦌", dir: "West", planet: "Venus", text: "Gentle, healing and generous — a natural helper with skilled hands and a kind heart." },
  { name: "Lamat", meaning: "Star / Rabbit", emoji: "⭐", dir: "South", planet: "Venus", text: "Harmonious and abundant — you bring beauty, luck and playfulness wherever you go." },
  { name: "Muluk", meaning: "Water / Offering", emoji: "💧", dir: "East", planet: "Moon", text: "Emotional and purifying — deeply feeling, you flow with life and help others heal." },
  { name: "Ok", meaning: "Dog", emoji: "🐕", dir: "North", planet: "Jupiter", text: "Loyal and heart-centred — faithful friend and guide, devoted to family and justice." },
  { name: "Chuwen", meaning: "Monkey / Artisan", emoji: "🐒", dir: "West", planet: "Mercury", text: "Playful and creative — an artist and trickster with quick wit and many talents." },
  { name: "Eb'", meaning: "Road / Grass", emoji: "🛤", dir: "South", planet: "Saturn", text: "Purposeful and humble — you walk the path of life with service, community and perseverance." },
  { name: "B'en", meaning: "Reed / Corn stalk", emoji: "🎋", dir: "East", planet: "Sun", text: "Upright and authoritative — a pillar of the family and community, guided by strong principles." },
  { name: "Ix", meaning: "Jaguar", emoji: "🐆", dir: "North", planet: "Ketu", text: "Shamanic and powerful — mysterious, intuitive and connected to the earth's hidden energies." },
  { name: "Men", meaning: "Eagle", emoji: "🦅", dir: "West", planet: "Jupiter", text: "Visionary and ambitious — you see the big picture and soar toward high goals." },
  { name: "K'ib'", meaning: "Owl / Vulture / Wisdom", emoji: "🦉", dir: "South", planet: "Saturn", text: "Wise and patient — an old soul who learns from ancestors and forgives deeply." },
  { name: "Kab'an", meaning: "Earth / Earthquake", emoji: "🌍", dir: "East", planet: "Mercury", text: "Intelligent and evolving — you sense change coming and think deeply about life's movement." },
  { name: "Etz'nab'", meaning: "Flint / Mirror", emoji: "🔪", dir: "North", planet: "Mars", text: "Truthful and decisive — you cut through illusion and reflect reality honestly." },
  { name: "Kawak", meaning: "Storm", emoji: "⛈", dir: "West", planet: "Rahu", text: "Energetic and renewing — you bring change, cleansing and healing to those around you." },
  { name: "Ajaw", meaning: "Sun / Lord", emoji: "☀️", dir: "South", planet: "Sun", text: "Radiant and noble — a natural leader who brings light, unity and enlightenment." },
];

export const TONES = [
  "Unity — beginnings and purpose", "Polarity — challenge and balance", "Rhythm — movement and service", "Measure — form and stability",
  "Radiance — empowerment and command", "Equality — flow and organisation", "Attunement — reflection and mysticism", "Integrity — harmony and justice",
  "Intention — patience and completion", "Manifestation — perfection and realisation", "Liberation — release and dissolving", "Cooperation — understanding and sharing",
  "Presence — transcendence and ascension",
];

const HAAB = ["Pop", "Wo'", "Sip", "Sotz'", "Sek", "Xul", "Yaxk'in", "Mol", "Ch'en", "Yax", "Sak'", "Keh", "Mak", "K'ank'in", "Muwan", "Pax", "K'ayab", "Kumk'u", "Wayeb'"];

export function mayanBirth(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const jdn = Math.floor(Date.UTC(y, m - 1, d) / 86400000 + 2440588);
  const days = jdn - 584283;
  const tone = ((((3 + days) % 13) + 13) % 13) + 1;
  const sign = (((19 + days) % 20) + 20) % 20;
  const haabDay = (((days + 348) % 365) + 365) % 365; // 0.0.0.0.0 = 8 Kumk'u
  const haab = `${haabDay % 20} ${HAAB[Math.floor(haabDay / 20)]}`;
  // Long Count
  let r = days;
  const baktun = Math.floor(r / 144000); r -= baktun * 144000;
  const katun = Math.floor(r / 7200); r -= katun * 7200;
  const tun = Math.floor(r / 360); r -= tun * 360;
  const winal = Math.floor(r / 20);
  const kin = r - winal * 20;
  return { tone, sign, haab, longCount: `${baktun}.${katun}.${tun}.${winal}.${kin}` };
}
