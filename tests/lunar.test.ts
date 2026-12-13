import { describe, expect, it } from "vitest";
import { cycleIndex, gregorianFromLunar, hourBranch, leapMonthOf, lunarDate, nayin } from "@/lib/eastern/lunar";

// Chinese New Year dates published by the Hong Kong Observatory.
const CNY: [number, string][] = [
  [1950, "1950-02-17"], [1966, "1966-01-21"], [1984, "1984-02-02"], [1990, "1990-01-27"], [1999, "1999-02-16"],
  [2000, "2000-02-05"], [2008, "2008-02-07"], [2012, "2012-01-23"], [2017, "2017-01-28"], [2020, "2020-01-25"],
  [2023, "2023-01-22"], [2024, "2024-02-10"], [2025, "2025-01-29"], [2026, "2026-02-17"], [2027, "2027-02-06"], [2030, "2030-02-03"],
];

describe("lunisolar calendar", () => {
  it("matches published Chinese New Year dates", () => {
    for (const [y, d] of CNY) {
      expect(gregorianFromLunar(y, 1, 1), String(y)).toBe(d);
      expect(lunarDate(d)).toMatchObject({ year: y, month: 1, day: 1, leap: false });
    }
  });

  it("finds the right leap months", () => {
    expect(leapMonthOf(2020)).toBe(4);
    expect(leapMonthOf(2023)).toBe(2);
    expect(leapMonthOf(2025)).toBe(6);
    expect(leapMonthOf(1987)).toBe(6);
    expect(leapMonthOf(2024)).toBe(0);
  });

  it("agrees with ICU (Intl chinese calendar) except near-midnight new moons", () => {
    const f = new Intl.DateTimeFormat("en-u-ca-chinese", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" });
    let bad = 0, n = 0;
    for (let t = Date.UTC(1960, 0, 1); t < Date.UTC(2060, 0, 1); t += 86400000 * 3) {
      const iso = new Date(t).toISOString().slice(0, 10);
      const p = Object.fromEntries(f.formatToParts(new Date(t + 43200000)).map((x) => [x.type, x.value]));
      const L = lunarDate(iso);
      n++;
      if (`${L.year}-${L.month}${L.leap ? "bis" : ""}-${L.day}` !== `${p.relatedYear}-${p.month}-${p.day}`) bad++;
    }
    // ICU's lower-precision moon model disagrees in a handful of months (1987 leap, 1999, 2012, 2018, 2027, 2030) — all HKO-confirmed in our favour.
    expect(bad / n).toBeLessThan(0.01);
  }, 60000);

  it("Korean (UTC+9) calendar differs from Chinese only when the new moon is near midnight", () => {
    expect(lunarDate("2024-02-10", "KR")).toMatchObject({ year: 2024, month: 1, day: 1 });
  });

  it("sexagenary helpers", () => {
    expect(cycleIndex(0, 0)).toBe(0);
    expect(cycleIndex(9, 11)).toBe(59);
    expect(nayin(0, 0)).toEqual({ element: "Metal", name: "海中金" });
    expect(nayin(9, 11).name).toBe("大海水");
    expect(hourBranch(23)).toBe(0);
    expect(hourBranch(0)).toBe(0);
    expect(hourBranch(1)).toBe(1);
    expect(hourBranch(12)).toBe(6);
  });
});
