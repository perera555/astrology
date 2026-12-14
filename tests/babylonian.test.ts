import { describe, expect, it } from "vitest";
import { ayanamsaHuber, babylonianChart, dodecatemorion, eclipses } from "@/lib/babylonian/engine";

describe("Babylonian engine", () => {
  it("Huber ayanamsa matches Swiss Ephemeris (1900, 1950, 2050)", () => {
    expect(ayanamsaHuber(new Date(Date.UTC(1900, 0, 1)))).toBeCloseTo(23.33709, 2);
    expect(ayanamsaHuber(new Date(Date.UTC(1950, 0, 1)))).toBeCloseTo(24.03528, 3);
    expect(ayanamsaHuber(new Date(Date.UTC(2050, 0, 1)))).toBeCloseTo(25.43215, 3);
  });

  it("dodecatemorion: 0–2.5° stays in the sign, 2.5–5° goes to the next", () => {
    expect(Math.floor(dodecatemorion(31) / 30)).toBe(1);
    expect(Math.floor(dodecatemorion(33) / 30)).toBe(2);
    expect(Math.floor(dodecatemorion(59.9) / 30)).toBe(0);
  });

  it("eclipses: total solar eclipse 2024-04-08, total lunar 2025-03-14", () => {
    const e = eclipses(new Date(Date.UTC(2024, 0, 1)), new Date(Date.UTC(2025, 11, 31)));
    expect(e.some((x) => x.kind === "solar" && x.date.toISOString().startsWith("2024-04-08"))).toBe(true);
    expect(e.some((x) => x.kind === "lunar" && x.date.toISOString().startsWith("2025-03-14"))).toBe(true);
  });

  it("chart: sidereal Sun ≈ tropical minus ~24.5° (1990)", () => {
    const c = babylonianChart({ name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" });
    const sun = c.planets.find((p) => p.id === "Sun")!;
    expect(sun.sign).toBe(1); // tropical Gemini 24° → Babylonian Bull of Heaven
    expect(c.moonAge).toBeGreaterThanOrEqual(0);
    expect(c.moonAge).toBeLessThan(29.6);
  });
});
