// Tibetan Phugpa calendar (Kālacakra tradition, Phugpa school, 1447) — arithmetic algorithm
// as given by Reingold & Dershowitz, "Calendrical Calculations", and S. Janson,
// "Tibetan Calendar Mathematics" (arXiv:1401.6285). Pure arithmetic: no modern astronomy.

const TIBETAN_EPOCH = -46410; // R.D. of Gregorian −127-12-07
const mod = (x: number, n: number) => x - n * Math.floor(x / n);
const amod = (x: number, n: number) => n + mod(x, -n) === n ? n : mod(x, n) || n;

const SUN_EQ = [0, 6 / 60, 10 / 60, 11 / 60];
function sunEquation(a: number): number {
  if (a > 6) return -sunEquation(a - 6);
  if (a > 3) return sunEquation(6 - a);
  if (Number.isInteger(a)) return SUN_EQ[a];
  return mod(a, 1) * sunEquation(Math.ceil(a)) + mod(-a, 1) * sunEquation(Math.floor(a));
}
const MOON_EQ = [0, 5 / 60, 10 / 60, 15 / 60, 19 / 60, 22 / 60, 24 / 60, 25 / 60];
function moonEquation(a: number): number {
  if (a > 14) return -moonEquation(a - 14);
  if (a > 7) return moonEquation(14 - a);
  if (Number.isInteger(a)) return MOON_EQ[a];
  return mod(a, 1) * moonEquation(Math.ceil(a)) + mod(-a, 1) * moonEquation(Math.floor(a));
}

/** R.D. fixed day number of a Tibetan date. Tibetan year Y ≈ Gregorian year Y − 127. */
export function fixedFromTibetan(year: number, month: number, leapMonth: boolean, day: number, leapDay: boolean) {
  const months = Math.floor((804 / 65) * (year - 1) + (67 / 65) * month + (leapMonth ? -1 : 0) + 64 / 65);
  const days = 30 * months + day;
  const mean = (days * 11135) / 11312 - 30 + (leapDay ? 0 : -1) + 1071 / 1616;
  const solarAnomaly = mod((days * 13) / 4824 + 2117 / 4824, 1);
  const lunarAnomaly = mod((days * 3781) / 105840 + 2837 / 15120, 1);
  const sun = -sunEquation(12 * solarAnomaly);
  const moon = moonEquation(28 * lunarAnomaly);
  return Math.floor(TIBETAN_EPOCH + mean + sun + moon);
}

export interface TibetanDate { year: number; month: number; leapMonth: boolean; day: number; leapDay: boolean }

export function tibetanFromFixed(date: number): TibetanDate {
  const capY = 365 + 4975 / 18382;
  const years = Math.ceil((date - TIBETAN_EPOCH) / capY);
  let year0 = years;
  // largest y such that date >= new year of y (search around the estimate)
  while (date < fixedFromTibetan(year0, 1, false, 1, false)) year0--;
  while (date >= fixedFromTibetan(year0 + 1, 1, false, 1, false)) year0++;
  let month0 = 1;
  while (month0 < 13 && date >= fixedFromTibetan(year0, month0 + 1, false, 1, false)) month0++;
  const est = date - fixedFromTibetan(year0, month0, false, 1, false);
  let day0 = est - 2;
  while (date >= fixedFromTibetan(year0, month0, false, day0 + 1, false)) day0++;
  const leapMonth = day0 > 30;
  const day = amod(day0, 30);
  let month: number;
  if (day > day0) month = amod(month0 - 1, 12);
  else if (leapMonth) month = amod(month0 + 1, 12);
  else month = amod(month0, 12);
  let year = year0;
  if (day > day0 && month0 === 1) year = year0 - 1;
  else if (leapMonth && month0 === 12) year = year0 + 1;
  const leapDay = date === fixedFromTibetan(year, month, leapMonth, day, true);
  return { year, month, leapMonth, day, leapDay };
}

export function isLeapMonth(year: number, month: number) {
  return tibetanFromFixed(fixedFromTibetan(year, month, true, 2, false)).month === month;
}

/** R.D. of a Gregorian date string YYYY-MM-DD. */
export const fixedFromIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(0);
  t.setUTCFullYear(y, m - 1, d);
  return Math.floor(t.getTime() / 86400000) + 719163;
};
export const isoFromFixed = (n: number) => new Date((n - 719163) * 86400000).toISOString().slice(0, 10);

/** Losar (Tibetan New Year) falling in Gregorian year g. */
export function losar(g: number) {
  const ty = g + 127;
  return isoFromFixed(fixedFromTibetan(ty, 1, isLeapMonth(ty, 1), 1, false));
}
