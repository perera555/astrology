import { describe, expect, it } from "vitest";
import { alcabitius, essential, faceLord, firdaria, houseOf, medievalChart, prenatalSyzygy } from "@/lib/medieval/engine";

const A = { name: "A", gender: "male" as const, date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" };
const YEAR = 365.25 * 86400000;

describe("Medieval engine", () => {
  it("Chaldean faces: Aries Mars/Sun/Venus, Taurus Mercury, Pisces last decan Mars", () => {
    expect([faceLord(5), faceLord(15), faceLord(25), faceLord(35), faceLord(355)]).toEqual(["Mars", "Sun", "Venus", "Mercury", "Mars"]);
  });

  it("essential dignities and peregrine", () => {
    expect(essential("Sun", 125, true)).toEqual(expect.arrayContaining(["domicile", "triplicity"]));
    expect(essential("Saturn", 125, true)).toEqual(expect.arrayContaining(["detriment"]));
    expect(essential("Mercury", 95, true)).toContain("peregrine"); // Cancer 5°: Moon domicile, Jupiter exalted, Mars term, Venus face — nothing for Mercury
  });

  it("Alcabitius: cusp 1 = Asc, cusp 10 = MC, opposite cusps 180° apart, zodiacal order", () => {
    const c = medievalChart(A);
    expect(c.cusps[0]).toBeCloseTo(c.asc, 6);
    expect(c.cusps[9]).toBeCloseTo(c.mc, 6);
    for (let i = 0; i < 6; i++) expect(((c.cusps[i + 6] - c.cusps[i] + 360) % 360)).toBeCloseTo(180, 6);
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += (c.cusps[(i + 1) % 12] - c.cusps[i] + 360) % 360;
    expect(sum).toBeCloseTo(360, 6);
    for (const p of c.planets) expect(houseOf(p.lon, c.cusps)).toBe(p.house);
  });

  it("Alcabitius at 0° latitude, RAMC 0 gives equal semi-arcs of 90° RA", () => {
    const cu = alcabitius(90, 0, 23.44);
    expect(cu[9]).toBeCloseTo(0, 6);
    expect(cu[0]).toBeCloseTo(90, 6);
  });

  it("Firdaria: 75-year cycle, day order starts with Sun, night with Moon; 7 equal sub-periods", () => {
    const b = new Date(Date.UTC(2000, 0, 1));
    const d = firdaria(b, true, 1), n = firdaria(b, false, 1);
    expect(d[0].lord).toBe("Sun");
    expect(n[0].lord).toBe("Moon");
    expect((+d[d.length - 1].end - +b) / YEAR).toBeCloseTo(75, 6);
    expect(d[0].subs.map((s) => s.lord)).toEqual(["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"]);
    expect(d[7].subs).toHaveLength(0);
  });

  it("prenatal syzygy precedes birth within a lunar half-month", () => {
    const u = new Date(Date.UTC(1990, 5, 15, 5));
    const s = prenatalSyzygy(u);
    expect(+s.date).toBeLessThan(+u);
    expect(+u - +s.date).toBeLessThan(15.5 * 86400000);
    // 1990-06-08 was a full moon (11:01 UT)
    expect(s.kind).toBe("full");
    expect(s.date.toISOString().slice(0, 10)).toBe("1990-06-08");
  });

  it("almuten is the planet with the highest total", () => {
    const c = medievalChart(A);
    const max = Math.max(...Object.values(c.almutenTotals));
    expect(c.almutenTotals[c.almuten]).toBe(max);
  });
});
