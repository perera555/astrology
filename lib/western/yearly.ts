// Western / Hellenistic year-by-year forecast:
// 1. Annual profections (Greek): each year of life activates the next house; its ruler is "Lord of the Year".
// 2. Solar return: exact moment the Sun returns to its natal degree; the return Ascendant colours the year.
// 3. Jupiter & Saturn transits by whole-sign house from the natal Ascendant, plus life-cycle markers.
import * as Astronomy from "astronomy-engine";
import type { BirthInput } from "../astro/engine";
import { W_SIGNS, computeWestern } from "./engine";

type T2 = [string, string];
const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
// Traditional (Hellenistic) rulers
const RULER = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"] as const;
type Ruler = (typeof RULER)[number];
export const RULER_SI: Record<Ruler, string> = { Mars: "කුජ", Venus: "සිකුරු", Mercury: "බුධ", Moon: "සඳු", Sun: "ඉරු", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
export const W_SIGN_SI = ["මේෂ", "වෘෂභ", "මිථුන", "කටක", "සිංහ", "කන්‍යා", "තුලා", "වෘශ්චික", "ධනු", "මකර", "කුම්භ", "මීන"];

export const HOUSE_YEAR: T2[] = [
  ["a year about YOU — body, image, new personal start", "ඔබ ගැනම වසරක් — ශරීරය, පෙනුම, නව පෞද්ගලික ආරම්භයක්"],
  ["money, income, savings and self-worth", "මුදල්, ආදායම, ඉතුරුම් සහ ආත්ම අගය"],
  ["siblings, short trips, study, writing and communication", "සහෝදරයන්, කෙටි ගමන්, අධ්‍යයනය, ලිවීම සහ සන්නිවේදනය"],
  ["home, family, mother, property and roots", "නිවස, පවුල, මව, දේපළ සහ මූලයන්"],
  ["love, romance, children, creativity and enjoyment", "ආදරය, ප්‍රේමය, දරුවන්, නිර්මාණශීලිත්වය සහ විනෝදය"],
  ["work routine, health, service and daily duties", "රැකියා දින චරියාව, සෞඛ්‍යය, සේවය සහ දෛනික යුතුකම්"],
  ["marriage, partners, contracts and open rivals", "විවාහය, සහකරුවන්, ගිවිසුම් සහ විවෘත ප්‍රතිවාදීන්"],
  ["shared money, debts, inheritance, deep change", "හවුල් මුදල්, ණය, උරුමය, ගැඹුරු වෙනස්කම්"],
  ["long journeys, foreign lands, higher study and faith", "දිගු ගමන්, විදේශ රටවල්, උසස් අධ්‍යාපනය සහ ශ්‍රද්ධාව"],
  ["career, reputation, status and achievement", "රැකියාව, කීර්තිය, තත්ත්වය සහ ජයග්‍රහණ"],
  ["friends, networks, gains and hopes fulfilled", "මිතුරන්, සම්බන්ධතා, ලාභ සහ බලාපොරොත්තු ඉටුවීම"],
  ["rest, retreat, hidden matters, spirituality and endings", "විවේකය, හුදෙකලාව, සැඟවුණු කාරණා, අධ්‍යාත්මිකත්වය සහ අවසාන"],
];
const RULER_YEAR: Record<Ruler, T2> = {
  Sun: ["recognition, leadership and vitality", "පිළිගැනීම, නායකත්වය සහ ජීව ශක්තිය"],
  Moon: ["emotions, family, home and changes", "හැඟීම්, පවුල, නිවස සහ වෙනස්කම්"],
  Mercury: ["learning, business, documents and travel", "ඉගෙනීම, ව්‍යාපාර, ලේඛන සහ ගමන්"],
  Venus: ["love, harmony, beauty and money", "ආදරය, සමගිය, රූපය සහ මුදල්"],
  Mars: ["action, courage, competition — and conflicts", "ක්‍රියාව, ධෛර්යය, තරඟ — සහ ගැටුම්"],
  Jupiter: ["growth, luck, teachers and opportunities", "වර්ධනය, වාසනාව, ගුරුවරුන් සහ අවස්ථා"],
  Saturn: ["responsibility, hard work, delays and lasting results", "වගකීම, දැඩි වැඩ, ප්‍රමාද සහ කල් පවතින ප්‍රතිඵල"],
};
const JUP_H: T2 = ["Jupiter brings growth and help to", "ගුරු වර්ධනය සහ උදව් ගෙන එන්නේ"];
const SAT_H: T2 = ["Saturn asks for effort and patience in", "සෙනසුරු උත්සාහය සහ ඉවසීම ඉල්ලා සිටින්නේ"];

function tropical(body: "Sun" | "Jupiter" | "Saturn" | "Uranus", d: Date) {
  if (body === "Sun") return Astronomy.SunPosition(d).elon;
  return Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], d, true)).elon;
}
function ascAt(utc: Date, lat: number, lon: number) {
  const ramc = rad(norm(Astronomy.SiderealTime(utc) * 15 + lon));
  const eps = rad(Astronomy.e_tilt(Astronomy.MakeTime(utc)).tobl);
  return norm((Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(rad(lat)) * Math.sin(eps))) * 180) / Math.PI);
}

export function westernYears(input: BirthInput, count = 10, now = new Date()) {
  const w = computeWestern(input);
  const sun0 = w.points.find((p) => p.id === "Sun")!.lon;
  const sat0 = w.points.find((p) => p.id === "Saturn")!;
  const jup0 = w.points.find((p) => p.id === "Jupiter")!;
  const ura0 = w.points.find((p) => p.id === "Uranus")!;
  const by = Number(input.date.slice(0, 4));
  // start from the most recent solar return
  let start = Astronomy.SearchSunLongitude(sun0, new Date(Date.UTC(now.getUTCFullYear() - 1, 0, 1)), 400)!.date;
  const nextOne = Astronomy.SearchSunLongitude(sun0, new Date(start.getTime() + 300 * 86400000), 100)?.date;
  if (nextOne && nextOne <= now) start = nextOne;
  const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: input.timezone, year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(d);
  const out = [];
  let sr = start;
  for (let i = 0; i < count; i++) {
    const age = new Date(sr).getUTCFullYear() - by;
    const profSign = (w.ascSign + age) % 12;
    const house = (age % 12) + 1;
    const lord = RULER[profSign];
    const srAsc = Math.floor(ascAt(sr, input.lat, input.lon) / 30);
    const mid = new Date(sr.getTime() + 182 * 86400000);
    const jSign = Math.floor(tropical("Jupiter", mid) / 30), sSign = Math.floor(tropical("Saturn", mid) / 30);
    const jH = ((jSign - w.ascSign + 12) % 12) + 1, sH = ((sSign - w.ascSign + 12) % 12) + 1;
    const markers: T2[] = [];
    if (sSign === sat0.sign) markers.push(["🪐 SATURN RETURN — a major life test and maturity point; build for the next 29 years.", "🪐 ශනි ආපසු පැමිණීම (Saturn Return) — ජීවිතයේ ප්‍රධාන පරීක්ෂණයක් සහ පරිණත වීමේ ලක්ෂ්‍යයක්; ඉදිරි වසර 29 සඳහා ගොඩනඟන්න."]);
    if ((sSign - sat0.sign + 12) % 12 === 6) markers.push(["Saturn opposes its birth place — review of career and relationships.", "සෙනසුරු උපන් ස්ථානයට විරුද්ධව — රැකියාව සහ සබඳතා නැවත සලකා බැලීම."]);
    if (jSign === jup0.sign) markers.push(["♃ JUPITER RETURN — a new 12-year cycle of luck and growth begins.", "♃ ගුරු ආපසු පැමිණීම — වාසනාව සහ වර්ධනයේ නව වසර 12 චක්‍රයක් ආරම්භ වේ."]);
    const uSep = Math.abs(((tropical("Uranus", mid) - ura0.lon + 540) % 360) - 180);
    if (Math.abs(uSep - 180) <= 4) markers.push(["♅ Uranus opposition (mid-life) — sudden desire for freedom and change.", "♅ යුරේනස් විරුද්ධත්වය (මැදි වියේ) — නිදහස සහ වෙනස සඳහා හදිසි ආශාව."]);
    if (jH === 10 || jH === 1) markers.push(["⭐ Jupiter in a power house — one of the best years for success.", "⭐ ගුරු බලවත් භාවයක — සාර්ථකත්වය සඳහා හොඳම වසරවලින් එකක්."]);
    if (sH === 1 || sH === 7 || sH === 4 || sH === 10) markers.push(["Saturn on an angle — heavy responsibility; slow, steady progress.", "සෙනසුරු කේන්ද්‍රයක — බර වගකීම්; සෙමින්, ස්ථාවර ප්‍රගතිය."]);
    const nextSr = Astronomy.SearchSunLongitude(sun0, new Date(sr.getTime() + 360 * 86400000), 10)!.date;
    out.push({ age, from: fmt(sr), to: fmt(nextSr), house, profSign, lord, srAsc, jSign, sSign, jH, sH, markers });
    sr = nextSr;
  }
  return { ascSign: w.ascSign, years: out };
}
export const WY = { HOUSE_YEAR, RULER_YEAR, JUP_H, SAT_H, SIGN_EN: W_SIGNS.map((s) => s.name) };
