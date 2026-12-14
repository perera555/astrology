import { describe, expect, it } from "vitest";
import { BEHENIAN, arabicChart, starLon } from "@/lib/arabic/engine";

describe("Arabic engine", () => {
  it("15 Behenian stars; precession matches Swiss Ephemeris (Regulus 1950-01-01 = 149.137°)", () => {
    expect(BEHENIAN).toHaveLength(15);
    const reg = BEHENIAN.find((s) => s.id === "Regulus")!;
    expect(starLon(reg, new Date(Date.UTC(1950, 0, 1)))).toBeCloseTo(149.137, 1);
  });

  it("Fortune and the Absent are mirror images about the Ascendant", () => {
    const c = arabicChart({ name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" });
    const d = (((c.fortune - c.asc) + (c.absent - c.asc)) % 360 + 360) % 360;
    expect(d).toBeCloseTo(0, 6);
    for (const k of c.contacts) expect(k.orb).toBeLessThanOrEqual(2);
  });
});
