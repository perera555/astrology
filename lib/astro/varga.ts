/**
 * Divisional charts (Shodasavarga) by Parashara's rules (Brihat Parashara Hora Shastra, ch. 6).
 * Input: sidereal longitude 0..360. Output: sign index 0..11 (0 = Mesha).
 * "Odd" signs are Mesha, Mithuna, … (index 0, 2, 4, …).
 */
export type VargaId = "D1" | "D2" | "D3" | "D7" | "D9" | "D10" | "D12" | "D16" | "D20" | "D24" | "D30" | "D60";

export const VARGAS: { id: VargaId; name: [string, string]; topic: [string, string] }[] = [
  { id: "D1", name: ["Rasi", "රාශි"], topic: ["Body, whole life", "ශරීරය, සමස්ත ජීවිතය"] },
  { id: "D2", name: ["Hora", "හෝරා"], topic: ["Wealth", "ධනය"] },
  { id: "D3", name: ["Drekkana", "ද්‍රේෂ්කාණ"], topic: ["Siblings, courage", "සහෝදරයන්, ධෛර්යය"] },
  { id: "D7", name: ["Saptamsa", "සප්තාංශ"], topic: ["Children", "දරුවන්"] },
  { id: "D9", name: ["Navamsa", "නවාංශක"], topic: ["Marriage, dharma, planet strength", "විවාහය, ධර්මය, ග්‍රහ බලය"] },
  { id: "D10", name: ["Dasamsa", "දශාංශ"], topic: ["Career, status", "රැකියාව, තත්ත්වය"] },
  { id: "D12", name: ["Dwadasamsa", "ද්වාදශාංශ"], topic: ["Parents", "දෙමාපියන්"] },
  { id: "D16", name: ["Shodasamsa", "ෂෝඩශාංශ"], topic: ["Vehicles, comforts", "වාහන, සැප"] },
  { id: "D20", name: ["Vimsamsa", "විංශාංශ"], topic: ["Spiritual progress", "අධ්‍යාත්මික දියුණුව"] },
  { id: "D24", name: ["Chaturvimsamsa", "චතුර්විංශාංශ"], topic: ["Education, learning", "අධ්‍යාපනය"] },
  { id: "D30", name: ["Trimsamsa", "ත්‍රිංශාංශ"], topic: ["Misfortunes, health risks", "අවාසනා, සෞඛ්‍ය අවදානම්"] },
  { id: "D60", name: ["Shashtiamsa", "ෂෂ්ඨ්‍යංශ"], topic: ["Past karma, overall", "පෙර කර්ම, සමස්ත"] },
];

const norm = (x: number) => ((x % 360) + 360) % 360;

export function vargaSign(longitude: number, d: VargaId): number {
  const lon = norm(longitude);
  const sign = Math.floor(lon / 30);
  const deg = lon - sign * 30;
  const odd = sign % 2 === 0;
  const part = (n: number) => Math.min(n - 1, Math.floor(deg / (30 / n)));
  const modality = sign % 3; // 0 movable, 1 fixed, 2 dual
  switch (d) {
    case "D1":
      return sign;
    case "D2": // odd: Sun (Simha) then Moon (Kataka); even: reverse
      return (deg < 15) === odd ? 4 : 3;
    case "D3":
      return (sign + [0, 4, 8][part(3)]) % 12;
    case "D7":
      return (sign + (odd ? 0 : 6) + part(7)) % 12;
    case "D9":
      return Math.floor(lon / (30 / 9)) % 12;
    case "D10":
      return (sign + (odd ? 0 : 8) + part(10)) % 12;
    case "D12":
      return (sign + part(12)) % 12;
    case "D16":
      return ([0, 4, 8][modality] + part(16)) % 12;
    case "D20":
      return ([0, 8, 4][modality] + part(20)) % 12;
    case "D24":
      return ((odd ? 4 : 3) + part(24)) % 12;
    case "D30": {
      // odd: Mars 0-5 Aries, Saturn 5-10 Aquarius, Jupiter 10-18 Sagittarius, Mercury 18-25 Gemini, Venus 25-30 Libra
      // even: Venus 0-5 Taurus, Mercury 5-12 Virgo, Jupiter 12-20 Pisces, Saturn 20-25 Capricorn, Mars 25-30 Scorpio
      if (odd) return deg < 5 ? 0 : deg < 10 ? 10 : deg < 18 ? 8 : deg < 25 ? 2 : 6;
      return deg < 5 ? 1 : deg < 12 ? 5 : deg < 20 ? 11 : deg < 25 ? 9 : 7;
    }
    case "D60":
      return (sign + part(60)) % 12;
  }
}
