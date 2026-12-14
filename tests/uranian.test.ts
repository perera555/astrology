import { describe, expect, it } from "vitest";
import { TNPS, dial90, pictures, tnpLongitude, uranianChart } from "@/lib/uranian/engine";

// Reference: Swiss Ephemeris (pyswisseph, Moshier) swe.calc_ut for SE_CUPIDO..SE_POSEIDON at 0h UT, 1 January.
const REF: Record<number, number[]> = {
  1950: [175.176, 26.975, 144.985, 52.311, 170.043, 19.769, 82.893, 190.405],
  1990: [230.235, 67.915, 177.345, 80.685, 195.079, 43.239, 104.936, 209.743],
  2026: [279.372, 104.911, 206.251, 106.331, 217.481, 64.446, 124.762, 227.082],
};

describe("Uranian engine", () => {
  for (const [y, ref] of Object.entries(REF))
    it(`TNP longitudes match Swiss Ephemeris within 0.02° (${y})`, () => {
      TNPS.forEach((t, i) => {
        const d = Math.abs(((tnpLongitude(t, new Date(Date.UTC(+y, 0, 1))) - ref[i] + 540) % 360) - 180);
        expect(d, t).toBeLessThan(0.02);
      });
    });

  it("90° dial folds hard aspects together", () => {
    expect(dial90(10)).toBe(10);
    expect(dial90(100)).toBe(10);
    expect(dial90(280)).toBe(10);
  });

  it("finds an exact picture A/B = C", () => {
    const p = pictures([{ id: "A", lon: 10 }, { id: "B", lon: 50 }, { id: "C", lon: 120.3 }], 1);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ a: "A", b: "B", c: "C" });
    expect(p[0].orb).toBeCloseTo(0.3, 6);
  });

  it("solar arc is about 1° per year", () => {
    const c = uranianChart({ name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" });
    expect(c.solarArc(30)).toBeGreaterThan(28);
    expect(c.solarArc(30)).toBeLessThan(30.5);
    expect(c.factors).toHaveLength(22);
  });
});
