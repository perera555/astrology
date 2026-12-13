import { describe, expect, it } from "vitest";
import * as Astronomy from "astronomy-engine";
import { kpAyanamsa, kpChart, kpLords, kpPromise, placidus, subTable } from "../lib/kp/engine";
import { lahiriAyanamsa } from "../lib/astro/engine";

const SAMPLE = { name: "Test", date: "1985-03-18", time: "02:35", place: "Eheliyagoda", lat: 6.85, lon: 80.27, timezone: "Asia/Colombo", gender: "male" } as const;
const norm = (x: number) => ((x % 360) + 360) % 360;

describe("KP sub-lord table", () => {
  const t = subTable();
  it("has the classical 249 subdivisions covering exactly 360°", () => {
    expect(t).toHaveLength(249);
    expect(t.reduce((a, s) => a + (s.to - s.from), 0)).toBeCloseTo(360, 9);
  });
  it("first and second nakshatra start with their own sub lord", () => {
    expect(kpLords(0.01)).toMatchObject({ sign: "Mars", star: "Ketu", sub: "Ketu" });
    expect(kpLords(13.34)).toMatchObject({ star: "Venus", sub: "Venus" });
    // Ketu's own sub in Ashwini is 7/120 of 13°20′ = 0°46′40″ → next sub is Venus
    expect(kpLords(0.78).sub).toBe("Venus");
  });
});

describe("KP ayanamsa", () => {
  it("equals 22°21′50″ at 1900.0 and stays about 6′ below Lahiri", () => {
    expect(kpAyanamsa(new Date(Date.UTC(1899, 11, 31, 12)))).toBeCloseTo(22.363889, 5);
    const d = new Date("2000-01-01T12:00:00Z");
    const diff = (lahiriAyanamsa(d) - kpAyanamsa(d)) * 60;
    expect(diff).toBeGreaterThan(4);
    expect(diff).toBeLessThan(8);
  });
});

describe("Placidus cusps", () => {
  it("at the equator the cusps trisect right ascension (cusp 11 = RAMC + 30°)", () => {
    const utc = new Date("2024-03-20T00:00:00Z");
    const c = placidus(utc, 0, 0);
    const ramc = norm(Astronomy.SiderealTime(utc) * 15);
    const eps = (Astronomy.e_tilt(Astronomy.MakeTime(utc)).tobl * Math.PI) / 180;
    const raOf = (lam: number) => norm((Math.atan2(Math.sin((lam * Math.PI) / 180) * Math.cos(eps), Math.cos((lam * Math.PI) / 180)) * 180) / Math.PI);
    expect(raOf(c[10])).toBeCloseTo(norm(ramc + 30), 6);
    expect(raOf(c[11])).toBeCloseTo(norm(ramc + 60), 6);
  });
  it("cusps run in zodiacal order around the circle", () => {
    const k = kpChart(SAMPLE as never);
    let total = 0;
    for (let i = 0; i < 12; i++) total += norm(k.cusps[(i + 1) % 12] - k.cusps[i]);
    expect(total).toBeCloseTo(360, 6);
  });
});

describe("KP chart", () => {
  const k = kpChart(SAMPLE as never);
  it("every house has four significator levels and the house lord at level 4", () => {
    expect(k.significators).toHaveLength(12);
    for (const s of k.significators) expect(s.levels[3]).toHaveLength(1);
  });
  it("promise checks use the cuspal sub lord", () => {
    const p = kpPromise(k);
    expect(p.find((e) => e.id === "marriage")?.sub).toBe(k.cuspLords[6].sub);
  });
});
