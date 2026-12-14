import { describe, expect, it } from "vitest";
import { greatConjunctions, jalali, nowruzDay, persianChart } from "@/lib/persian/engine";

const icu = new Intl.DateTimeFormat("en-u-ca-persian", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" });
const icuParts = (ms: number) => { const p = icu.formatToParts(new Date(ms)); const g = (t: string) => Number(p.find((x) => x.type === t)!.value.replace(/\D/g, "")); return { year: g("year"), month: g("month"), day: g("day") }; };

describe("Persian engine", () => {
  it("Nowruz dates (Iranian calendar)", () => {
    expect(nowruzDay(2024).toISOString().slice(0, 10)).toBe("2024-03-20");
    expect(nowruzDay(2025).toISOString().slice(0, 10)).toBe("2025-03-21");
    expect(jalali(Date.UTC(2025, 2, 21))).toEqual({ year: 1404, month: 1, day: 1 });
  });

  it("agrees with ICU's Persian calendar on ≥99.5% of days 1950–2040", () => {
    let bad = 0, n = 0;
    for (let t = Date.UTC(1950, 0, 1); t < Date.UTC(2040, 0, 1); t += 86400000 * 3) {
      n++;
      const a = jalali(t), b = icuParts(t);
      if (a.year !== b.year || a.month !== b.month || a.day !== b.day) bad++;
    }
    expect(bad / n).toBeLessThan(0.005);
  }, 60000);

  it("finds the 21 Dec 2020 great conjunction at ~0.5° Aquarius", () => {
    const g = greatConjunctions(new Date(Date.UTC(2019, 0, 1)), new Date(Date.UTC(2022, 0, 1)));
    expect(g).toHaveLength(1);
    expect(g[0].date.toISOString().slice(0, 10)).toBe("2020-12-21");
    expect(g[0].lon).toBeGreaterThan(300);
    expect(g[0].lon).toBeLessThan(301);
  });

  it("chart: birth conjunction precedes birth (1990 → Nov 1980/1981 in Libra)", () => {
    const c = persianChart({ name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Tehran", lat: 35.7, lon: 51.4, timezone: "Asia/Tehran" });
    expect(c.gcBefore.date < c.utc).toBe(true);
    expect(c.gcBefore.date.getUTCFullYear()).toBeGreaterThanOrEqual(1980);
    expect(c.gcBefore.sign).toBe(6);
    expect(c.jalali).toEqual({ year: 1369, month: 3, day: 25 });
  });
});
