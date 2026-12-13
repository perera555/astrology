// Pakistani / Perso-Arabic year-by-year: Firdaria (فردار) time-lords, Hijri year and the yearly number (سال کا عدد).
import * as Astronomy from "astronomy-engine";
import { localToUtc, type BirthInput } from "../astro/engine";

type T2 = [string, string];
type FL = "Sun" | "Venus" | "Mercury" | "Moon" | "Saturn" | "Jupiter" | "Mars" | "Rahu" | "Ketu";
const YEARS: Record<FL, number> = { Sun: 10, Venus: 8, Mercury: 13, Moon: 9, Saturn: 11, Jupiter: 12, Mars: 7, Rahu: 3, Ketu: 2 };
const DAY_ORDER: FL[] = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars", "Rahu", "Ketu"];
const NIGHT_ORDER: FL[] = ["Moon", "Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Rahu", "Ketu"];
const SEVEN: FL[] = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];

export const FL_NAME: Record<FL, T2> = {
  Sun: ["Shams (Sun)", "ශම්ස් (ඉරු)"], Venus: ["Zuhra (Venus)", "සුහ්රා (සිකුරු)"], Mercury: ["Utarid (Mercury)", "උතාරිද් (බුධ)"],
  Moon: ["Qamar (Moon)", "කමර් (සඳු)"], Saturn: ["Zuhal (Saturn)", "සුහල් (සෙනසුරු)"], Jupiter: ["Mushtari (Jupiter)", "මුෂ්තරි (ගුරු)"],
  Mars: ["Mirrikh (Mars)", "මිර්රික් (කුජ)"], Rahu: ["Ras (North Node)", "රාස් (රාහු)"], Ketu: ["Zanab (South Node)", "සනබ් (කේතු)"],
};
const FL_TEXT: Record<FL, T2> = {
  Sun: ["honour, authority, father, government favour", "ගෞරවය, බලය, පියා, රජයේ අනුග්‍රහය"],
  Venus: ["love, marriage, comfort, beauty and wealth", "ආදරය, විවාහය, සැප, රූපය සහ ධනය"],
  Mercury: ["study, trade, writing, travel and skill", "අධ්‍යාපනය, වෙළඳාම, ලිවීම, ගමන් සහ දක්ෂතා"],
  Moon: ["family, mother, public life, changes and travel", "පවුල, මව, මහජන ජීවිතය, වෙනස්කම් සහ ගමන්"],
  Saturn: ["hard work, delays, responsibility and lasting gains", "දැඩි වැඩ, ප්‍රමාද, වගකීම් සහ කල් පවතින ලාභ"],
  Jupiter: ["religion, good fortune, children, teachers and growth", "ආගම, වාසනාව, දරුවන්, ගුරුවරුන් සහ වර්ධනය"],
  Mars: ["courage, property, competition, quarrels and surgery", "ධෛර්යය, දේපළ, තරඟ, ආරවුල් සහ ශල්‍යකර්ම"],
  Rahu: ["sudden rise, foreign links and ambition", "හදිසි නැඟීම, විදේශ සම්බන්ධතා සහ අභිලාෂ"],
  Ketu: ["sudden endings, spiritual turning, letting go", "හදිසි අවසාන, අධ්‍යාත්මික හැරවුම, අත්හැරීම"],
};
export const ADAD_YEAR: Record<number, T2> = {
  1: ["a year of new beginnings and leadership", "නව ආරම්භ සහ නායකත්වයේ වසරක්"],
  2: ["a year of partnership, patience and family", "හවුල්කාරිත්වය, ඉවසීම සහ පවුලේ වසරක්"],
  3: ["a year of blessings, learning and social growth", "ආශීර්වාද, ඉගෙනීම සහ සමාජ වර්ධනයේ වසරක්"],
  4: ["a year of hard work and sudden changes", "දැඩි වැඩ සහ හදිසි වෙනස්කම්වල වසරක්"],
  5: ["a year of travel, trade and opportunity", "ගමන්, වෙළඳාම සහ අවස්ථාවල වසරක්"],
  6: ["a year of love, marriage, home and comfort", "ආදරය, විවාහය, නිවස සහ සැපයේ වසරක්"],
  7: ["a year of spirituality, study and inner work", "අධ්‍යාත්මිකත්වය, අධ්‍යයනය සහ අභ්‍යන්තර වැඩවල වසරක්"],
  8: ["a year of karma, effort and money matters", "කර්මය, උත්සාහය සහ මුදල් කටයුතුවල වසරක්"],
  9: ["a year of completion, courage and charity", "සම්පූර්ණ කිරීම, ධෛර්යය සහ දානයේ වසරක්"],
};
const reduce = (n: number) => { while (n > 9) n = String(n).split("").reduce((a, b) => a + Number(b), 0); return n || 9; };

/** `back` = how many years before the current one to start (20-year view: back 10, count 21). */
export function pakistaniYears(input: BirthInput, count = 10, now = new Date(), back = 0) {
  const utc = localToUtc(input.date, input.time, input.timezone);
  const obs = new Astronomy.Observer(input.lat, input.lon, 0);
  const eq = Astronomy.Equator(Astronomy.Body.Sun, utc, obs, true, true);
  const day = Astronomy.Horizon(utc, obs, eq.ra, eq.dec).altitude > 0;
  const order = day ? DAY_ORDER : NIGHT_ORDER;
  // Build the Firdaria timeline (75-year cycle, repeated)
  const YMS = 365.2422 * 86400000;
  const periods: { lord: FL; sub: FL | null; start: number; end: number }[] = [];
  let t = utc.getTime();
  for (let cycle = 0; cycle < 2; cycle++)
    for (const lord of order) {
      const len = YEARS[lord] * YMS;
      if (lord === "Rahu" || lord === "Ketu") periods.push({ lord, sub: null, start: t, end: t + len });
      else {
        const i0 = SEVEN.indexOf(lord);
        for (let k = 0; k < 7; k++) periods.push({ lord, sub: SEVEN[(i0 + k) % 7], start: t + (k * len) / 7, end: t + ((k + 1) * len) / 7 });
      }
      t += len;
    }
  const [by, bm, bd] = input.date.split("-").map(Number);
  const hijri = (d: Date) => new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { year: "numeric" }).format(d).replace(/\D/g, "");
  const thisBday = new Date(now.getFullYear(), bm - 1, bd);
  const curYear = now >= thisBday ? now.getFullYear() : now.getFullYear() - 1;
  const startYear = Math.max(by, curYear - back);
  const life = reduce(String(by).split("").concat(String(bm).split(""), String(bd).split("")).reduce((a, b) => a + Number(b), 0));
  const out = [];
  const n = count - (startYear - (curYear - back));
  for (let i = 0; i < n; i++) {
    const y = startYear + i;
    const from = new Date(y, bm - 1, bd), to = new Date(y + 1, bm - 1, bd - 1);
    const mid = from.getTime() + (to.getTime() - from.getTime()) / 2;
    const active = periods.filter((p) => p.end > from.getTime() && p.start < to.getTime());
    const main = periods.find((p) => p.start <= mid && p.end > mid)!;
    const changes = active.filter((p) => p.start > from.getTime()).map((p) => ({ date: new Date(p.start), lord: p.lord, sub: p.sub }));
    const adad = reduce(life + reduce(y));
    out.push({ current: y === curYear, past: y < curYear, year: y, age: y - by, from, to, lord: main.lord, sub: main.sub, changes, hijri: `${hijri(from)}–${hijri(to)}`, adad });
  }
  return { day, years: out };
}
export const FIRDAR = { FL_NAME, FL_TEXT };
