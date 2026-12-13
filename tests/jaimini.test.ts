import { describe, expect, it } from "vitest";
import { computeChart } from "../lib/astro/engine";
import { arudha, charaDasha, charaKarakas, jaimini, signAspects } from "../lib/jaimini/engine";

const SAMPLE = { name: "Test", date: "1985-03-18", time: "02:35", place: "Eheliyagoda", lat: 6.85, lon: 80.27, timezone: "Asia/Colombo", gender: "male" } as const;
const c = computeChart(SAMPLE as never);

describe("Jaimini", () => {
  it("chara karakas are ordered by degrees in sign (AK highest, DK lowest)", () => {
    const k = charaKarakas(c);
    expect(k).toHaveLength(7);
    for (let i = 1; i < 7; i++) expect(k[i - 1].deg).toBeGreaterThanOrEqual(k[i].deg);
    expect(k[0].code).toBe("AK");
    expect(k[6].code).toBe("DK");
  });
  it("rashi drishti: Aries → Leo, Scorpio, Aquarius; Taurus → Cancer, Libra, Capricorn; Gemini → Virgo, Sagittarius, Pisces", () => {
    expect(signAspects(0)).toEqual([4, 7, 10]);
    expect(signAspects(1)).toEqual([3, 6, 9]);
    expect(signAspects(2)).toEqual([5, 8, 11]);
  });
  it("no arudha pada falls in its own house or the 7th from it", () => {
    for (let h = 1; h <= 12; h++) {
      const hs = (c.lagna.sign + h - 1) % 12;
      const d = (arudha(c, h) - hs + 12) % 12;
      expect(d).not.toBe(0);
      expect(d).not.toBe(6);
    }
  });
  it("Chara Dasha: 12 continuous periods of 1–12 years starting at birth from the Lagna", () => {
    const { periods } = charaDasha(c);
    expect(periods).toHaveLength(12);
    expect(periods[0].sign).toBe(c.lagna.sign);
    expect(periods[0].start.getTime()).toBe(c.utc.getTime());
    for (const p of periods) { expect(p.years).toBeGreaterThanOrEqual(1); expect(p.years).toBeLessThanOrEqual(12); }
    for (let i = 1; i < 12; i++) expect(periods[i].start.getTime()).toBe(periods[i - 1].end.getTime());
  });
  it("Capricorn lagna: 9th is Virgo (even-footed) → reverse order", () => {
    expect(c.lagna.sign).toBe(9);
    expect(charaDasha(c).direct).toBe(false);
    expect(charaDasha(c).periods[1].sign).toBe(8);
  });
  it("karakamsa is the Atmakaraka's navamsa", () => {
    const j = jaimini(c);
    expect(j.karakamsa).toBe(c.planets[j.ak].navamsaSign);
  });
});
