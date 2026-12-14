import { describe, expect, it } from "vitest";
import * as Astronomy from "astronomy-engine";
import { computeWestern } from "@/lib/western/engine";
import { PTOL_TERMS, lillyEssential, ptolTerm, regiomontanus, renaissanceChart, solarRevolution } from "@/lib/renaissance/engine";

const A = { name: "A", gender: "male" as const, date: "1990-06-15", time: "10:30", place: "London", lat: 51.5, lon: -0.12, timezone: "Europe/London" };

describe("Renaissance engine", () => {
  it("Ptolemaic terms end at 30° in every sign; Aries starts with Jupiter, Gemini Jupiter ends at 13°", () => {
    for (const s of PTOL_TERMS) expect(s[4][1]).toBe(30);
    expect(ptolTerm(2)).toBe("Jupiter");
    expect(ptolTerm(60 + 12.5)).toBe("Jupiter");
    expect(ptolTerm(60 + 13.5)).toBe("Venus");
  });

  it("Lilly essential: Mars in Scorpio = house + (water) triplicity; peregrine when no dignity", () => {
    const m = lillyEssential("Mars", 212, true).map((f) => f[0]);
    expect(m).toContain("In own house");
    expect(m).toContain("Own triplicity");
    expect(lillyEssential("Mercury", 95, true).map((f) => f[0])).toContain("Peregrine");
  });

  it("Regiomontanus: cusps 1 and 10 equal the Western engine's Asc and MC", () => {
    const w = computeWestern(A);
    const c = regiomontanus(w.ramcDeg, w.epsDeg, A.lat);
    expect(c[0]).toBeCloseTo(w.asc, 6);
    expect(c[9]).toBeCloseTo(w.mc, 6);
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += (c[(i + 1) % 12] - c[i] + 360) % 360;
    expect(sum).toBeCloseTo(360, 6);
  });

  it("solar revolution: Sun returns to its natal longitude", () => {
    const c = renaissanceChart(A);
    const sr = solarRevolution(c, 2026);
    expect(sr.date.getUTCFullYear()).toBe(2026);
    const d = Math.abs(((Astronomy.SunPosition(sr.date).elon - c.sunLon + 540) % 360) - 180);
    expect(d).toBeLessThan(0.001);
  });

  it("primary directions: ages follow the Naibod key and are sorted", () => {
    const c = renaissanceChart(A);
    expect(c.directions.length).toBeGreaterThan(5);
    for (let i = 1; i < c.directions.length; i++) expect(c.directions[i].arc).toBeGreaterThanOrEqual(c.directions[i - 1].arc);
    for (const d of c.directions) expect(d.age).toBeCloseTo(d.arc / 0.98564733, 6);
  });

  it("temperament is one of the four", () => {
    expect(["hot-dry", "hot-moist", "cold-dry", "cold-moist"]).toContain(renaissanceChart(A).temperament);
  });
});
