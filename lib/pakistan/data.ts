// Pakistani / Islamic astrology (Ilm-e-Nujoom) and numerology (Ilm-ul-Adad).
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";
import type { PlanetId } from "../astro/constants";

export const BURJ = [
  { urdu: "حمل", name: "Hamal", en: "Aries", planet: "Mirrikh (Mars)", vedic: "Mars" as PlanetId, element: "Aatishi (Fire)", stone: "Moonga (Red Coral)", day: "Mangal (Tuesday)", number: 9, color: "Red", text: "Hamal walay bahadur, josh se bharpoor aur qudrati leader hote hain. You are courageous, energetic and love to start new things; patience is your lesson." },
  { urdu: "ثور", name: "Saur", en: "Taurus", planet: "Zuhra (Venus)", vedic: "Venus" as PlanetId, element: "Khaki (Earth)", stone: "Feroza / Heera (Turquoise / Diamond)", day: "Juma (Friday)", number: 6, color: "Green, Pink", text: "Saur walay mustaqil mizaj, wafadar aur khubsurti pasand hote hain. Steady, loyal and fond of comfort, you build wealth patiently." },
  { urdu: "جوزا", name: "Jauza", en: "Gemini", planet: "Utarid (Mercury)", vedic: "Mercury" as PlanetId, element: "Hawai (Air)", stone: "Zamurrad (Emerald)", day: "Budh (Wednesday)", number: 5, color: "Yellow, Green", text: "Jauza walay zaheen, baat cheet ke mahir aur har cheez seekhne ke shauqeen hote hain. Quick-minded and versatile, you thrive on ideas and travel." },
  { urdu: "سرطان", name: "Sartan", en: "Cancer", planet: "Qamar (Moon)", vedic: "Moon" as PlanetId, element: "Aabi (Water)", stone: "Moti (Pearl)", day: "Peer (Monday)", number: 2, color: "White, Silver", text: "Sartan walay hassas, mohabbat karne walay aur ghar-khandan se juray hote hain. Caring and intuitive, family is your strength." },
  { urdu: "اسد", name: "Asad", en: "Leo", planet: "Shams (Sun)", vedic: "Sun" as PlanetId, element: "Aatishi (Fire)", stone: "Yaqoot (Ruby)", day: "Itwar (Sunday)", number: 1, color: "Gold, Orange", text: "Asad walay shahana mizaj, fayyaz aur izzat pasand hote hain. Proud and generous, you are born to lead and shine." },
  { urdu: "سنبلہ", name: "Sumbula", en: "Virgo", planet: "Utarid (Mercury)", vedic: "Mercury" as PlanetId, element: "Khaki (Earth)", stone: "Zamurrad (Emerald)", day: "Budh (Wednesday)", number: 5, color: "Green, Brown", text: "Sumbula walay mehnati, saaf suthray aur tafseel pasand hote hain. Analytical and helpful, you excel through skill and service." },
  { urdu: "میزان", name: "Mizan", en: "Libra", planet: "Zuhra (Venus)", vedic: "Venus" as PlanetId, element: "Hawai (Air)", stone: "Heera / Opal", day: "Juma (Friday)", number: 6, color: "Blue, Pink", text: "Mizan walay insaf pasand, khush akhlaq aur fun ke shauqeen hote hain. Balanced and charming, partnerships bring you success." },
  { urdu: "عقرب", name: "Aqrab", en: "Scorpio", planet: "Mirrikh (Mars)", vedic: "Mars" as PlanetId, element: "Aabi (Water)", stone: "Moonga / Aqeeq (Coral / Agate)", day: "Mangal (Tuesday)", number: 9, color: "Maroon, Black", text: "Aqrab walay purasrar, mazboot irada aur gehri soch walay hote hain. Intense and determined, you transform every challenge into power." },
  { urdu: "قوس", name: "Qaus", en: "Sagittarius", planet: "Mushtari (Jupiter)", vedic: "Jupiter" as PlanetId, element: "Aatishi (Fire)", stone: "Pukhraj (Yellow Topaz / Sapphire)", day: "Jumeraat (Thursday)", number: 3, color: "Yellow, Purple", text: "Qaus walay umeed pasand, sachay aur safar ke shauqeen hote hain. Optimistic and wise, knowledge and faith guide you." },
  { urdu: "جدی", name: "Jadi", en: "Capricorn", planet: "Zuhal (Saturn)", vedic: "Saturn" as PlanetId, element: "Khaki (Earth)", stone: "Neelam (Blue Sapphire)", day: "Hafta (Saturday)", number: 8, color: "Black, Dark blue", text: "Jadi walay mehnati, zimmedar aur kamyabi ke liye sabr karne walay hote hain. Ambitious and disciplined, you rise steadily." },
  { urdu: "دلو", name: "Dalw", en: "Aquarius", planet: "Zuhal (Saturn)", vedic: "Saturn" as PlanetId, element: "Hawai (Air)", stone: "Neelam / Feroza (Sapphire / Turquoise)", day: "Hafta (Saturday)", number: 8, color: "Sky blue", text: "Dalw walay azad khayal, insaniyat dost aur naye khayalat walay hote hain. Original and humanitarian, you think ahead of your time." },
  { urdu: "حوت", name: "Hoot", en: "Pisces", planet: "Mushtari (Jupiter)", vedic: "Jupiter" as PlanetId, element: "Aabi (Water)", stone: "Pukhraj (Yellow Sapphire)", day: "Jumeraat (Thursday)", number: 3, color: "Sea green, Yellow", text: "Hoot walay reham dil, roohani aur khwab dekhne walay hote hain. Compassionate and intuitive, you are drawn to art and spirituality." },
];

export const MANAZIL = [
  "Al-Sharatain", "Al-Butain", "Al-Thurayya", "Al-Dabaran", "Al-Haq'ah", "Al-Han'ah", "Al-Dhira", "Al-Nathrah", "Al-Tarf", "Al-Jabhah",
  "Al-Zubrah", "Al-Sarfah", "Al-Awwa", "Al-Simak", "Al-Ghafr", "Al-Zubana", "Al-Iklil", "Al-Qalb", "Al-Shaulah", "Al-Na'aim",
  "Al-Baldah", "Sa'd al-Dhabih", "Sa'd Bula", "Sa'd al-Su'ud", "Sa'd al-Akhbiya", "Al-Fargh al-Muqaddam", "Al-Fargh al-Mu'akhkhar", "Batn al-Hut",
];

export const NUMBER_INFO: Record<number, { planet: string; vedic: PlanetId; text: string }> = {
  1: { planet: "Shams (Sun)", vedic: "Sun", text: "Leadership, independence and ambition. You are a pioneer who wants to be first." },
  2: { planet: "Qamar (Moon)", vedic: "Moon", text: "Sensitivity, cooperation and imagination. You are a peacemaker and a loving partner." },
  3: { planet: "Mushtari (Jupiter)", vedic: "Jupiter", text: "Wisdom, optimism and expression. Teaching, religion and creativity bring you blessings." },
  4: { planet: "Raas / Rahu", vedic: "Rahu", text: "Hard work, discipline and unconventional thinking. You build solid foundations." },
  5: { planet: "Utarid (Mercury)", vedic: "Mercury", text: "Intelligence, business and travel. You are quick, adaptable and a great communicator." },
  6: { planet: "Zuhra (Venus)", vedic: "Venus", text: "Love, beauty, family and harmony. You are artistic and responsible toward loved ones." },
  7: { planet: "Zanab / Ketu", vedic: "Ketu", text: "Spirituality, research and inner wisdom. You seek hidden truths." },
  8: { planet: "Zuhal (Saturn)", vedic: "Saturn", text: "Patience, karma and material success through effort. Late but lasting rewards." },
  9: { planet: "Mirrikh (Mars)", vedic: "Mars", text: "Courage, energy and service. You fight for what is right and finish strong." },
};

const ABJAD: Record<string, number> = {
  "ا": 1, "آ": 1, "أ": 1, "إ": 1, "ب": 2, "پ": 2, "ج": 3, "چ": 3, "د": 4, "ڈ": 4, "ه": 5, "ہ": 5, "ة": 5, "ھ": 5, "و": 6, "ز": 7, "ژ": 7,
  "ح": 8, "ط": 9, "ی": 10, "ي": 10, "ى": 10, "ے": 10, "ئ": 10, "ک": 20, "ك": 20, "گ": 20, "ل": 30, "م": 40, "ن": 50, "ں": 50, "س": 60,
  "ع": 70, "ف": 80, "ص": 90, "ق": 100, "ر": 200, "ڑ": 200, "ش": 300, "ت": 400, "ٹ": 400, "ث": 500, "خ": 600, "ذ": 700, "ض": 800, "ظ": 900, "غ": 1000,
};
const CHALDEAN: Record<string, number> = { a: 1, i: 1, j: 1, q: 1, y: 1, b: 2, k: 2, r: 2, c: 3, g: 3, l: 3, s: 3, d: 4, m: 4, t: 4, e: 5, h: 5, n: 5, x: 5, u: 6, v: 6, w: 6, o: 7, z: 7, f: 8, p: 8 };

const reduce = (n: number) => { while (n > 9) n = String(n).split("").reduce((a, b) => a + Number(b), 0); return n || 9; };

export function nameNumber(name: string) {
  const arabic = [...name].filter((c) => ABJAD[c]);
  if (arabic.length) {
    const total = arabic.reduce((a, c) => a + ABJAD[c], 0);
    return { method: "Abjad (Ilm-ul-Adad)", total, number: reduce(total) };
  }
  const total = [...name.toLowerCase()].reduce((a, c) => a + (CHALDEAN[c] ?? 0), 0);
  return { method: "Chaldean (English letters)", total, number: reduce(total) };
}

export function computePakistani(input: BirthInput) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const sun = Astronomy.SunPosition(utc).elon;
  const moon = Astronomy.EclipticGeoMoon(utc).lon;
  const burj = Math.floor(sun / 30);
  const moonBurj = Math.floor(moon / 30);
  const manzil = Math.floor(moon / (360 / 28));
  const [y, m, d] = input.date.split("-").map(Number);
  const life = reduce(String(y) .split("").concat(String(m).split(""), String(d).split("")).reduce((a, b) => a + Number(b), 0));
  return { burj, moonBurj, manzil, life, name: nameNumber(input.name) };
}
