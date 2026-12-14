import { describe, expect, it } from "vitest";
import * as Astronomy from "astronomy-engine";
import { lunarReturnChart, moonReturnAfter } from "@/lib/lunarreturn/engine";
import { lunarReturnReading } from "@/lib/readings/lunarreturn";

const birth = { name: "A", gender: "male" as const, date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" };
const at = { place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" };

describe("Lunar Return", () => {
  it("matches Swiss Ephemeris: return of 341.4758° after 2026-06-01 is 2026-06-07 22:30:56 UT", () => {
    const t = moonReturnAfter(341.47577, new Date(Date.UTC(2026, 5, 1)));
    expect(Math.abs(t.getTime() - Date.UTC(2026, 5, 7, 22, 30, 56))).toBeLessThan(30000);
    expect(Math.abs(Astronomy.EclipticGeoMoon(t).lon - 341.47577)).toBeLessThan(0.001);
  });

  it("returns are ~27.3 days apart and the current one is in the past", () => {
    const now = new Date(Date.UTC(2026, 11, 14));
    const c = lunarReturnChart(birth, at, now);
    expect(c.returns).toHaveLength(19);
    for (let i = 1; i < c.returns.length; i++) {
      const days = (c.returns[i].t.getTime() - c.returns[i - 1].t.getTime()) / 86400000;
      expect(days).toBeGreaterThan(27);
      expect(days).toBeLessThan(27.7);
    }
    expect(c.returns[c.current].t.getTime()).toBeLessThanOrEqual(now.getTime());
    expect(c.returns[c.current + 1].t.getTime()).toBeGreaterThan(now.getTime());
    expect(c.returns[0].ascSign).toBe(Math.floor(c.returns[0].asc / 30));
  });

  it("reading has one current month", () => {
    const now = new Date(Date.UTC(2026, 11, 14));
    const r = lunarReturnReading(lunarReturnChart(birth, at, now), now);
    expect(r.timing.filter((t) => t.current)).toHaveLength(1);
    expect(r.areas.length).toBeGreaterThanOrEqual(5);
  });
});
