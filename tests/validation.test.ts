// Independent validation of planet positions against published astronomical events
// (USNO / timeanddate.com times, to the minute). Tropical longitude = sidereal + Lahiri ayanamsa.
// Swiss Ephemeris comparison will be added once the licence decision is made (docs/PHASE-1-AUDIT.md, decision 4).
import { describe, expect, it } from "vitest";
import { computeChart, lahiriAyanamsa, siderealLongitude } from "../lib/astro/engine";
import { midheaven, sripatiBhava } from "../lib/astro/bhava";
import { findMuhurtham } from "../lib/astro/muhurtham";

const tropical = (id: Parameters<typeof siderealLongitude>[0], iso: string) => {
  const d = new Date(iso);
  return (siderealLongitude(id, d) + lahiriAyanamsa(d)) % 360;
};
const angDiff = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

describe("Sun against published equinox/solstice times", () => {
  it("2024 March equinox 20 Mar 03:06 UTC → 0°", () => {
    expect(angDiff(tropical("Sun", "2024-03-20T03:06:00Z"), 0)).toBeLessThan(0.01);
  });
  it("2024 June solstice 20 Jun 20:51 UTC → 90°", () => {
    expect(angDiff(tropical("Sun", "2024-06-20T20:51:00Z"), 90)).toBeLessThan(0.01);
  });
  it("2024 December solstice 21 Dec 09:21 UTC → 270°", () => {
    expect(angDiff(tropical("Sun", "2024-12-21T09:21:00Z"), 270)).toBeLessThan(0.01);
  });
});

describe("Moon against published full/new moon times", () => {
  it("full moon 25 Jan 2024 17:54 UTC → Moon opposite Sun", () => {
    const iso = "2024-01-25T17:54:00Z";
    expect(angDiff(tropical("Moon", iso) - tropical("Sun", iso), 180)).toBeLessThan(0.05);
  });
  it("new moon 8 Apr 2024 18:21 UTC (total solar eclipse) → Moon conjunct Sun", () => {
    const iso = "2024-04-08T18:21:00Z";
    expect(angDiff(tropical("Moon", iso), tropical("Sun", iso))).toBeLessThan(0.05);
  });
});

describe("Sripati bhava", () => {
  const c = computeChart({ name: "T", date: "1985-03-18", time: "02:35", place: "Eheliyagoda", lat: 6.85, lon: 80.27, timezone: "Asia/Colombo", gender: "male" });
  const b = sripatiBhava(c);
  it("1st madhya is the Lagna and the 10th is the MC, 4th/7th are opposite", () => {
    expect(b.madhya[0]).toBeCloseTo(c.lagna.longitude, 6);
    expect(b.madhya[9]).toBeCloseTo(midheaven(c), 6);
    expect(angDiff(b.madhya[3], b.madhya[9])).toBeCloseTo(180, 6);
    expect(angDiff(b.madhya[6], b.madhya[0])).toBeCloseTo(180, 6);
  });
  it("MC is 60–120° behind the Lagna at a tropical latitude", () => {
    const gap = (c.lagna.longitude - midheaven(c) + 360) % 360;
    expect(gap).toBeGreaterThan(60);
    expect(gap).toBeLessThan(120);
  });
  it("Rahu and Ketu sit in opposite bhavas", () => {
    expect(((b.placement.Rahu - b.placement.Ketu + 12) % 12)).toBe(6);
  });
});

describe("Muhurtham (sunrise panchanga)", () => {
  const c = computeChart({ name: "T", date: "1985-03-18", time: "02:35", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo", gender: "male" });
  const days = findMuhurtham(c, "marriage", new Date("2024-04-07T12:00:00Z"), 5);
  it("returns consecutive local dates with sunrise around 06:00 Colombo time", () => {
    expect(days.map((d) => d.date)).toEqual(["2024-04-08", "2024-04-09", "2024-04-10", "2024-04-11", "2024-04-12"]);
    for (const d of days) {
      const h = Number(d.sunrise.toLocaleString("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", hour12: false }));
      expect(h).toBe(6);
    }
  });
  it("8 Apr 2024 is a Monday near the new moon (tithi 29 or 30)", () => {
    expect(days[0].weekday).toBe(1);
    expect([29, 30]).toContain(days[0].tithi);
  });
});

describe("Rahu (mean node) and ayanamsa", () => {
  it("mean node at J2000 is 125.04°", () => {
    expect(angDiff(tropical("Rahu", "2000-01-01T12:00:00Z"), 125.0445)).toBeLessThan(0.01);
  });
  it("Lahiri ayanamsa grows about 50.29″ per year", () => {
    const a = lahiriAyanamsa(new Date("2000-01-01T12:00:00Z"));
    const b = lahiriAyanamsa(new Date("2100-01-01T12:00:00Z"));
    expect((b - a) * 3600 / 100).toBeGreaterThan(50.2);
    expect((b - a) * 3600 / 100).toBeLessThan(50.4);
  });
});
