import { describe, expect, it } from "vitest";
import { aspectOf, evolutionaryChart, meanNode, porphyry } from "@/lib/evolutionary/engine";

describe("Evolutionary engine", () => {
  it("Porphyry trisects each quadrant", () => {
    const c = porphyry(100, 10);
    expect(c[0]).toBe(100);
    expect(c[9]).toBe(10);
    expect(c[10]).toBeCloseTo(40, 9);
    expect(c[1]).toBeCloseTo(130, 9);
    expect(c[3]).toBeCloseTo(190, 9);
  });

  it("mean node at J2000 is 125.04°", () => {
    expect(meanNode(new Date(Date.UTC(2000, 0, 1, 12)))).toBeCloseTo(125.0445, 3);
  });

  it("aspects with orbs", () => {
    expect(aspectOf(10, 100)?.name).toBe("square");
    expect(aspectOf(10, 50)).toBeNull();
  });

  it("Pluto polarity point is opposite in sign and house; nodes opposite", () => {
    const c = evolutionaryChart({ name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" });
    expect(c.ppp.sign).toBe((c.pluto.sign + 6) % 12);
    expect(((c.ppp.house - c.pluto.house + 12) % 12)).toBe(6);
    expect(Math.abs(((c.north.lon - c.south.lon + 540) % 360) - 180)).toBeCloseTo(180, 9);
    expect(c.pluto.sign).toBe(7); // Pluto was in Scorpio in 1990
  });
});
