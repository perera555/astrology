import { describe, expect, it } from "vitest";
import { MANSIONS, hijri, islamicChart, mansionOf, planetaryHour, revolution } from "@/lib/islamic/engine";

describe("Islamic-era engine", () => {
  it("28 mansions of 12°51'26\" from 0° Aries", () => {
    expect(MANSIONS).toHaveLength(28);
    expect(mansionOf(0)).toBe(0);
    expect(mansionOf(12.85)).toBe(0);
    expect(mansionOf(12.86)).toBe(1);
    expect(mansionOf(359.9)).toBe(27);
  });

  it("Hijri: 1 Ramadan 1446 = 1 March 2025 (Umm al-Qura)", () => {
    expect(hijri(new Date(Date.UTC(2025, 2, 1, 12)), "Asia/Riyadh")).toEqual({ year: 1446, month: 9, day: 1 });
  });

  it("planetary hours: noon on Sunday 2025-06-15 in Colombo is a Sun day, hour ruled per Chaldean order", () => {
    const h = planetaryHour(new Date(Date.UTC(2025, 5, 15, 6, 30)), 6.93, 79.85)!;
    expect(h.dayRuler).toBe("Sun");
    expect(h.isDay).toBe(true);
    expect(h.hourNo).toBeGreaterThanOrEqual(6);
    expect(h.hourNo).toBeLessThanOrEqual(7);
    // Sun day: hour 1 Sun, 2 Venus, 3 Mercury, 4 Moon, 5 Saturn, 6 Jupiter, 7 Mars
    expect(h.hourRuler).toBe(h.hourNo === 6 ? "Jupiter" : "Mars");
  });

  it("before sunrise belongs to the previous planetary day", () => {
    const h = planetaryHour(new Date(Date.UTC(2025, 5, 15, 0, 0)), 6.93, 79.85)!; // 05:30 local Sunday, before sunrise
    expect(h.dayRuler).toBe("Saturn");
    expect(h.isDay).toBe(false);
  });

  it("revolution: same Sun longitude, one per year", () => {
    const c = islamicChart({ name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" });
    const r = revolution(c, 2026);
    expect(r.date.getUTCFullYear()).toBe(2026);
    expect(Math.abs(r.date.getUTCMonth() - 5)).toBeLessThanOrEqual(1);
  });
});
