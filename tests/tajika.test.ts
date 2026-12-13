import { describe, expect, it } from "vitest";
import { computeChart, siderealLongitude } from "../lib/astro/engine";
import { varshaphal } from "../lib/tajika/engine";

const SAMPLE = { name: "Test", date: "1985-03-18", time: "02:35", place: "Eheliyagoda", lat: 6.85, lon: 80.27, timezone: "Asia/Colombo", gender: "male" } as const;
const natal = computeChart(SAMPLE as never);

describe("Tajika Varshaphal", () => {
  const v = varshaphal(natal, 2026);
  it("varsha pravesha: sidereal Sun returns to its natal longitude (within 0.001°)", () => {
    const d = Math.abs(((siderealLongitude("Sun", v.moment) - natal.planets.Sun.longitude + 540) % 360) - 180);
    expect(d).toBeLessThan(0.001);
    expect(v.moment.getUTCFullYear()).toBe(2026);
    expect(v.moment.getUTCMonth()).toBe(2); // March (sidereal return falls near the birthday)
  });
  it("Muntha = birth Lagna + completed years (41 → Capricorn + 41 = Virgo)", () => {
    expect(v.age).toBe(41);
    expect(v.munthaSign).toBe((9 + 41) % 12);
  });
  it("Mudda dasha covers 360 days in 9 continuous periods", () => {
    expect(v.mudda.reduce((a, m) => a + m.days, 0)).toBe(360);
    for (let i = 1; i < 9; i++) expect(v.mudda[i].start.getTime()).toBe(v.mudda[i - 1].end.getTime());
  });
  it("aspects respect the mean deeptamsha orb", () => {
    for (const a of v.aspects) expect(a.orb).toBeLessThanOrEqual(15);
  });
});
