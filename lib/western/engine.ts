// Western / Hellenistic (Greek) astrology — tropical zodiac, whole-sign houses.
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";

export const W_BODIES = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"] as const;
export type WBody = (typeof W_BODIES)[number];

export const W_GLYPH: Record<WBody | "Asc" | "MC", string> = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇", Asc: "AC", MC: "MC",
};

export const W_SIGNS = [
  { name: "Aries", glyph: "♈", element: "Fire", modality: "Cardinal", ruler: "Mars", greek: "Krios" },
  { name: "Taurus", glyph: "♉", element: "Earth", modality: "Fixed", ruler: "Venus", greek: "Tauros" },
  { name: "Gemini", glyph: "♊", element: "Air", modality: "Mutable", ruler: "Mercury", greek: "Didymoi" },
  { name: "Cancer", glyph: "♋", element: "Water", modality: "Cardinal", ruler: "Moon", greek: "Karkinos" },
  { name: "Leo", glyph: "♌", element: "Fire", modality: "Fixed", ruler: "Sun", greek: "Leon" },
  { name: "Virgo", glyph: "♍", element: "Earth", modality: "Mutable", ruler: "Mercury", greek: "Parthenos" },
  { name: "Libra", glyph: "♎", element: "Air", modality: "Cardinal", ruler: "Venus", greek: "Zygos" },
  { name: "Scorpio", glyph: "♏", element: "Water", modality: "Fixed", ruler: "Mars / Pluto", greek: "Skorpios" },
  { name: "Sagittarius", glyph: "♐", element: "Fire", modality: "Mutable", ruler: "Jupiter", greek: "Toxotes" },
  { name: "Capricorn", glyph: "♑", element: "Earth", modality: "Cardinal", ruler: "Saturn", greek: "Aigokeros" },
  { name: "Aquarius", glyph: "♒", element: "Air", modality: "Fixed", ruler: "Saturn / Uranus", greek: "Hydrochoos" },
  { name: "Pisces", glyph: "♓", element: "Water", modality: "Mutable", ruler: "Jupiter / Neptune", greek: "Ichthyes" },
] as const;

const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;

export function tropical(body: WBody, date: Date) {
  if (body === "Sun") return Astronomy.SunPosition(date).elon;
  if (body === "Moon") return Astronomy.EclipticGeoMoon(date).lon;
  return Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], date, true)).elon;
}

export interface WPoint {
  id: WBody;
  lon: number;
  sign: number;
  deg: number;
  house: number;
  retro: boolean;
}

export interface Aspect {
  a: WBody;
  b: WBody;
  type: "Conjunction" | "Sextile" | "Square" | "Trine" | "Opposition";
  orb: number;
}

const ASPECTS: { type: Aspect["type"]; angle: number; orb: number }[] = [
  { type: "Conjunction", angle: 0, orb: 8 },
  { type: "Sextile", angle: 60, orb: 5 },
  { type: "Square", angle: 90, orb: 7 },
  { type: "Trine", angle: 120, orb: 7 },
  { type: "Opposition", angle: 180, orb: 8 },
];

export function computeWestern(input: BirthInput) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const gast = Astronomy.SiderealTime(utc);
  const ramc = rad(norm(gast * 15 + input.lon));
  const eps = rad(Astronomy.e_tilt(Astronomy.MakeTime(utc)).tobl);
  const asc = norm((Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(rad(input.lat)) * Math.sin(eps))) * 180) / Math.PI);
  const mc = norm((Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * 180) / Math.PI);
  const ascSign = Math.floor(asc / 30);
  const next = new Date(utc.getTime() + 86400000);
  const points = W_BODIES.map((id) => {
    const lon = tropical(id, utc);
    let d = tropical(id, next) - lon;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    const sign = Math.floor(lon / 30);
    return { id, lon, sign, deg: lon % 30, house: ((sign - ascSign + 12) % 12) + 1, retro: d < 0 } as WPoint;
  });
  const aspects: Aspect[] = [];
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++) {
      const sep = Math.abs(((points[i].lon - points[j].lon + 540) % 360) - 180);
      for (const a of ASPECTS) {
        const orb = Math.abs(sep - a.angle);
        if (orb <= a.orb) aspects.push({ a: points[i].id, b: points[j].id, type: a.type, orb });
      }
    }
  const elements: Record<string, number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const modalities: Record<string, number> = { Cardinal: 0, Fixed: 0, Mutable: 0 };
  points.slice(0, 7).forEach((p) => {
    const w = p.id === "Sun" || p.id === "Moon" ? 2 : 1;
    elements[W_SIGNS[p.sign].element] += w;
    modalities[W_SIGNS[p.sign].modality] += w;
  });
  elements[W_SIGNS[ascSign].element] += 2;
  return { utc, asc, ascSign, mc, ramcDeg: (ramc * 180) / Math.PI, epsDeg: (eps * 180) / Math.PI, points, aspects: aspects.sort((x, y) => x.orb - y.orb), elements, modalities };
}

export const SUN_TEXT = [
  "Aries Sun: bold, pioneering and competitive. You are energised by challenges and new beginnings, and you lead with courage.",
  "Taurus Sun: steady, sensual and loyal. You build security patiently and appreciate beauty, comfort and nature.",
  "Gemini Sun: curious, witty and versatile. You live through ideas, conversation and constant learning.",
  "Cancer Sun: nurturing, protective and intuitive. Home, family and emotional bonds are your foundation.",
  "Leo Sun: radiant, generous and creative. You are born to shine, lead and inspire with a big heart.",
  "Virgo Sun: precise, helpful and analytical. You improve everything you touch through skill and service.",
  "Libra Sun: charming, fair-minded and artistic. You seek harmony, beauty and meaningful partnerships.",
  "Scorpio Sun: intense, magnetic and transformative. You seek depth and truth and rise again from every challenge.",
  "Sagittarius Sun: adventurous, optimistic and philosophical. Freedom, travel and wisdom call to you.",
  "Capricorn Sun: ambitious, disciplined and responsible. You climb steadily toward lasting achievement.",
  "Aquarius Sun: original, humanitarian and independent. You think ahead of your time and value freedom.",
  "Pisces Sun: compassionate, imaginative and spiritual. You feel deeply and are inspired by art and the unseen.",
];
export const MOON_TEXT = [
  "Moon in Aries: emotions are quick and fiery; you need independence and action to feel secure.",
  "Moon in Taurus: emotionally steady; comfort, routine and physical affection soothe you.",
  "Moon in Gemini: you process feelings by talking and thinking; variety keeps you happy.",
  "Moon in Cancer: deeply sensitive and caring; home and family are your emotional anchor.",
  "Moon in Leo: warm and expressive; you need appreciation, loyalty and creative joy.",
  "Moon in Virgo: you feel safe when life is ordered and when you are useful to others.",
  "Moon in Libra: harmony and partnership balance your emotions; conflict unsettles you.",
  "Moon in Scorpio: intense, private emotions; trust and deep connection are essential.",
  "Moon in Sagittarius: optimistic and restless; freedom and meaning lift your spirits.",
  "Moon in Capricorn: reserved and responsible; you feel secure through achievement and structure.",
  "Moon in Aquarius: emotionally independent; friendship and ideals matter more than drama.",
  "Moon in Pisces: dreamy and empathic; you absorb others' feelings and need quiet retreat.",
];
export const ASC_TEXT = [
  "Aries Rising: you come across as direct, energetic and brave — first to act.",
  "Taurus Rising: you appear calm, grounded and attractive, with a reassuring presence.",
  "Gemini Rising: you appear lively, talkative and youthful, always curious.",
  "Cancer Rising: you appear gentle, caring and approachable, with a protective aura.",
  "Leo Rising: you appear confident, warm and noticeable — a natural star.",
  "Virgo Rising: you appear modest, neat and capable, with a sharp eye for detail.",
  "Libra Rising: you appear charming, graceful and diplomatic.",
  "Scorpio Rising: you appear intense, mysterious and powerful.",
  "Sagittarius Rising: you appear cheerful, open and adventurous.",
  "Capricorn Rising: you appear serious, composed and dependable.",
  "Aquarius Rising: you appear friendly, unconventional and independent.",
  "Pisces Rising: you appear gentle, dreamy and compassionate.",
];
export const PLANET_FUNCTION: Record<WBody, string> = {
  Sun: "core identity and vitality",
  Moon: "emotions and needs",
  Mercury: "mind and communication",
  Venus: "love, values and beauty",
  Mars: "drive, desire and courage",
  Jupiter: "growth, luck and beliefs",
  Saturn: "discipline, responsibility and life lessons",
  Uranus: "originality and sudden change",
  Neptune: "dreams, intuition and spirituality",
  Pluto: "power and deep transformation",
};
export const SIGN_STYLE = [
  "boldly and impulsively", "steadily and sensually", "curiously and flexibly", "protectively and emotionally",
  "proudly and generously", "carefully and practically", "gracefully and fairly", "intensely and secretly",
  "freely and optimistically", "ambitiously and responsibly", "originally and independently", "intuitively and compassionately",
];
export const WHOUSE = [
  "self-image and appearance", "money and possessions", "communication and siblings", "home and family", "romance, children and creativity",
  "work and health", "partnerships and marriage", "shared resources and transformation", "travel, study and philosophy",
  "career and public reputation", "friends, groups and hopes", "the subconscious and spiritual retreat",
];
export const ASPECT_TEXT: Record<Aspect["type"], string> = {
  Conjunction: "blend and intensify each other",
  Sextile: "cooperate easily, bringing opportunities",
  Square: "create tension that pushes you to grow",
  Trine: "flow harmoniously, giving natural talent",
  Opposition: "pull in opposite directions, asking for balance",
};
