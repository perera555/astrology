import { describe, expect, it } from "vitest";
import { BOUNDS, ZR_YEARS, boundLord, dignities, hellenisticChart, profection, zodiacalReleasing } from "@/lib/hellenistic/engine";

const birth = new Date(Date.UTC(1990, 0, 1));
const DAY = 86400000;

describe("Hellenistic engine", () => {
  it("Egyptian bounds cover each sign to 30° and total 360 years-of-planets per planet scheme", () => {
    for (const sign of BOUNDS) expect(sign[sign.length - 1][1]).toBe(30);
    // classical totals: Saturn 57, Jupiter 79, Mars 66, Venus 82, Mercury 76
    const tot: Record<string, number> = {};
    for (const sign of BOUNDS) { let prev = 0; for (const [p, end] of sign) { tot[p] = (tot[p] ?? 0) + end - prev; prev = end; } }
    expect(tot).toMatchObject({ Saturn: 57, Jupiter: 79, Mars: 66, Venus: 82, Mercury: 76 });
  });

  it("first bound of Aries is Jupiter, last of Pisces is Saturn", () => {
    expect(boundLord(0.5)).toBe("Jupiter");
    expect(boundLord(359.5)).toBe("Saturn");
  });

  it("dignities: Sun in Leo domicile, Sun in Libra fall, Saturn in Libra exalted", () => {
    expect(dignities("Sun", 125, true)).toContain("domicile");
    expect(dignities("Sun", 190, true)).toContain("fall");
    expect(dignities("Saturn", 200, true)).toContain("exaltation");
  });

  it("ZR level 1 periods use 360-day years of the sign's minor years", () => {
    const l1 = zodiacalReleasing(0, birth, 0, 60);
    expect(Math.round((+l1[0].end - +l1[0].start) / DAY)).toBe(ZR_YEARS[0] * 360);
    expect(l1[1].sign).toBe(1);
  });

  it("loosing of the bond jumps to the opposite sign after a 12-sign L2 cycle", () => {
    // Capricorn L1 = 27 years; one full 12-sign L2 cycle is 211 months ≈ 17.6 years, so LB occurs inside it
    const l1 = zodiacalReleasing(9, birth, 9, 30);
    const subs = l1[0].subs;
    const lb = subs.find((s) => s.lb)!;
    expect(lb).toBeDefined();
    expect(lb.sign).toBe(3); // opposite of Capricorn = Cancer
  });

  it("peaks: 10th from Fortune is major peak", () => {
    const l1 = zodiacalReleasing(0, birth, 3, 120); // Fortune in Cancer → Aries is 10th from it
    expect(l1.find((p) => p.sign === 0)!.peak).toBe(2);
    expect(l1.find((p) => p.sign === 3)!.peak).toBe(1);
    expect(l1.find((p) => p.sign === 1)!.peak).toBe(0);
  });

  it("builds a full chart with 7 lots and profection cycles every 12 years", () => {
    const c = hellenisticChart({ name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" });
    expect(c.day).toBe(true);
    expect(c.lots).toHaveLength(7);
    expect(c.planets).toHaveLength(7);
    expect(profection(c, 0).sign).toBe(profection(c, 12).sign);
    expect(profection(c, 1).sign).toBe((c.ascSign + 1) % 12);
  });
});
