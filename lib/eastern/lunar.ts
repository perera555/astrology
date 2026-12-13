// East Asian lunisolar calendar (Chinese 農曆 / Korean 음력 / Vietnamese Âm lịch), computed astronomically.
// Rules (modern "Shixian" calendar, in force since 1645):
//  - A month begins on the civil day (in the reference time zone) containing the new moon.
//  - The month containing the winter solstice (Sun 270°) is month 11.
//  - If there are 13 new moons between two month-11 starts, the first month without a
//    major solar term (zhongqi — Sun at a multiple of 30°) is the leap month.
// The reference zone is UTC+8 (China), UTC+9 (Korea) or UTC+7 (Vietnam).
// Validated against the ICU/Intl "chinese" and "dangi" calendars in tests/lunar.test.ts.
import * as Astronomy from "astronomy-engine";

const DAY = 86400000;
export type LunarZone = "CN" | "KR" | "VN" | "JP";
const ZONE_OFFSET: Record<LunarZone, number> = { CN: 8, KR: 9, VN: 7, JP: 9 };

/** Reference offset (hours) in force for the zone at a UTC instant. */
function offsetAt(zone: LunarZone, t: Date) {
  const y = t.getUTCFullYear();
  if (zone === "CN" && y < 1929) return 116.4 / 15; // Beijing local mean time before 1929
  if (zone === "KR") {
    if (y < 1908) return 116.4 / 15; // Korea followed the Qing calendar
    if (y < 1912 || (y >= 1954 && y < 1962)) return 8.5;
    return 9;
  }
  if (zone === "JP" && y < 1888) return 135.75 / 15; // Kyoto local mean time before JST
  if (zone === "VN" && y < 1968) return 8; // Vietnam adopted a UTC+7 calendar in 1968
  return ZONE_OFFSET[zone];
}

/** Civil day number (days since 1970-01-01) at a UTC instant for a fixed offset. */
let ZONE: LunarZone = "CN";
const dayNo = (d: Date) => Math.floor((d.getTime() + offsetAt(ZONE, d) * 3600000) / DAY);
/** UTC instant of the start (00:00) of civil day n at the offset. */
const dayStart = (n: number) => new Date(n * DAY - offsetAt(ZONE, new Date(n * DAY)) * 3600000);

const norm = (x: number) => ((x % 360) + 360) % 360;
const sunLon = (d: Date) => Astronomy.SunPosition(d).elon;

function solsticeDay(year: number) {
  const t = Astronomy.SearchSunLongitude(270, new Date(Date.UTC(year, 11, 10)), 20)!;
  return dayNo(t.date);
}

/** Civil day of the new moon on or before day n. */
function newMoonOnOrBefore(n: number) {
  const t = Astronomy.SearchMoonPhase(0, dayStart(n - 31), 32)!;
  let best = dayNo(t.date);
  let cur = t.date;
  for (;;) {
    const nx = Astronomy.SearchMoonPhase(0, new Date(cur.getTime() + 86400000), 32)!;
    const dn = dayNo(nx.date);
    if (dn > n) break;
    best = dn;
    cur = nx.date;
  }
  return best;
}

function nextNewMoonDay(n: number) {
  const t = Astronomy.SearchMoonPhase(0, dayStart(n + 1), 32)!;
  return dayNo(t.date);
}

/** Does the month [a, b) contain a major term (Sun crossing a multiple of 30°)? */
function hasZhongqi(a: number, b: number) {
  return Math.floor(norm(sunLon(dayStart(a))) / 30) !== Math.floor(norm(sunLon(dayStart(b))) / 30);
}

export interface LunarMonth { start: number; days: number; month: number; leap: boolean; year: number }

const cache = new Map<string, LunarMonth[]>();

/** All months of the "sui" from the month-11 before the winter solstice of year-1 to the one of year. */
function sui(year: number, zone: LunarZone): LunarMonth[] {
  const key = `${zone}${year}`;
  const hit = cache.get(key);
  if (hit) return hit;
  ZONE = zone;
  const a = newMoonOnOrBefore(solsticeDay(year - 1));
  const b = newMoonOnOrBefore(solsticeDay(year));
  const starts: number[] = [a];
  while (starts[starts.length - 1] < b) starts.push(nextNewMoonDay(starts[starts.length - 1]));
  // starts ends with b
  const n = starts.length - 1; // number of months in the sui (12 or 13)
  let leapIdx = -1;
  if (n === 13) {
    for (let i = 0; i < n; i++) if (!hasZhongqi(starts[i], starts[i + 1])) { leapIdx = i; break; }
  }
  const months: LunarMonth[] = [];
  let m = 11;
  let yr = year - 1;
  for (let i = 0; i < n; i++) {
    const leap = i === leapIdx;
    if (i > 0 && !leap) m = (m % 12) + 1;
    if (m === 1 && !leap) yr = year;
    months.push({ start: starts[i], days: starts[i + 1] - starts[i], month: m, leap, year: yr });
  }
  cache.set(key, months);
  return months;
}

export interface LunarDate { year: number; month: number; leap: boolean; day: number; monthDays: number }

/** Lunar date of a civil (Gregorian) date given as YYYY-MM-DD in the calendar's own zone. */
export function lunarDate(date: string, zone: LunarZone = "CN"): LunarDate {
  const [y, mo, d] = date.split("-").map(Number);
  const n = Math.floor(Date.UTC(y, mo - 1, d) / DAY);
  for (const yy of [y, y + 1]) {
    const ms = sui(yy, zone);
    const end = ms[ms.length - 1].start + ms[ms.length - 1].days;
    if (n >= ms[0].start && n < end) {
      for (const m of ms) if (n >= m.start && n < m.start + m.days) return { year: m.year, month: m.month, leap: m.leap, day: n - m.start + 1, monthDays: m.days };
    }
  }
  throw new Error("lunarDate: out of range");
}

/** Gregorian date (YYYY-MM-DD) of a lunar date. */
export function gregorianFromLunar(year: number, month: number, day: number, leap = false, zone: LunarZone = "CN"): string {
  for (const yy of [year, year + 1]) {
    for (const m of sui(yy, zone)) {
      if (m.year === year && m.month === month && m.leap === leap) {
        const dt = new Date((m.start + day - 1) * DAY);
        return dt.toISOString().slice(0, 10);
      }
    }
  }
  throw new Error("No such lunar month");
}

/** Leap month of a lunar year, or 0. */
export function leapMonthOf(year: number, zone: LunarZone = "CN") {
  for (const yy of [year, year + 1]) for (const m of sui(yy, zone)) if (m.year === year && m.leap) return m.month;
  return 0;
}

// ---- sexagenary helpers ----
export const STEM_ZH = "甲乙丙丁戊己庚辛壬癸";
export const BRANCH_ZH = "子丑寅卯辰巳午未申酉戌亥";
export const ganzhi = (stem: number, branch: number) => STEM_ZH[stem] + BRANCH_ZH[branch];
/** Index in the 60-cycle (0 = 甲子) of a stem/branch pair of equal parity. */
export const cycleIndex = (stem: number, branch: number) => (((6 * stem - 5 * branch) % 60) + 60) % 60;
export const yearStem = (y: number) => (((y - 4) % 10) + 10) % 10;
export const yearBranch = (y: number) => (((y - 4) % 12) + 12) % 12;

/** Na Yin (納音) element of a 60-cycle pair; the 15-pattern repeats twice. */
const NAYIN_EL = ["Metal", "Fire", "Wood", "Earth", "Metal", "Fire", "Water", "Earth", "Metal", "Wood", "Water", "Earth", "Fire", "Wood", "Water"] as const;
const NAYIN_NAME = ["海中金", "爐中火", "大林木", "路旁土", "劍鋒金", "山頭火", "澗下水", "城頭土", "白蠟金", "楊柳木", "泉中水", "屋上土", "霹靂火", "松柏木", "長流水",
  "砂中金", "山下火", "平地木", "壁上土", "金箔金", "覆燈火", "天河水", "大驛土", "釵釧金", "桑柘木", "大溪水", "沙中土", "天上火", "石榴木", "大海水"];
export function nayin(stem: number, branch: number) {
  const p = Math.floor(cycleIndex(stem, branch) / 2);
  return { element: NAYIN_EL[p % 15], name: NAYIN_NAME[p] };
}

/** Clock hour → earthly branch of the double hour (子 = 23:00–00:59). */
export const hourBranch = (h: number) => Math.floor((h + 1) / 2) % 12;
