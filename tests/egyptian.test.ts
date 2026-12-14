import { describe, expect, it } from "vitest";
import { DECANS, decanOf, decanRuler, egyptianChart } from "@/lib/egyptian/engine";

describe("Egyptian decans", () => {
  it("36 decans; Sopdet (Sirius) is decan 10, Cancer 0–10", () => {
    expect(DECANS).toHaveLength(36);
    expect(DECANS[9][1]).toBe("Sopdet");
    expect(decanOf(95)).toBe(9);
  });

  it("face rulers follow the Chaldean order from Mars", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(decanRuler)).toEqual(["Mars", "Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"]);
    expect(decanRuler(35)).toBe("Mars");
  });

  it("chart lists Asc, MC, Desc and seven planets", () => {
    const c = egyptianChart({ name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" });
    expect(c.points).toHaveLength(10);
    expect(c.points[0].decan).toBe(decanOf(c.asc));
  });
});
