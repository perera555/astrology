// Regression + consistency tests for the calculation engines.
// These lock in today's results so later upgrades cannot change a chart silently.
// Independent validation against Swiss Ephemeris lives in tests/validation.test.ts.
import { describe, expect, it } from "vitest";
import { computeChart, localToUtc, lahiriAyanamsa, houseFrom, navamsaOf, nakshatraOf, padaOf } from "../lib/astro/engine";
import { DASHA_YEARS } from "../lib/astro/constants";
import { fullNumerology } from "../lib/numerology";
import { mayanBirth } from "../lib/mayan/data";
import { pakistaniYears } from "../lib/pakistan/yearly";
import { lifeAnalysis } from "../lib/astro/lifeAnalysis";
import { VARGAS, vargaSign } from "../lib/astro/varga";
import { AV_PLANETS, ashtakavarga } from "../lib/astro/ashtakavarga";
import { drishti, shadbala } from "../lib/astro/shadbala";
import { greerChain } from "../components/tarot/TarotYearCards";
import { chovvaCount, papaCount, porutham } from "../lib/astro/porutham";

const SAMPLE = { name: "Test", date: "1985-03-18", time: "02:35", place: "Eheliyagoda", lat: 6.85, lon: 80.27, timezone: "Asia/Colombo", gender: "male" } as const;

describe("time zones", () => {
  it("converts Sri Lanka local time (UTC+5:30 in 1985)", () => {
    expect(localToUtc("1985-03-18", "02:35", "Asia/Colombo").toISOString()).toBe("1985-03-17T21:05:00.000Z");
  });
  it("handles Sri Lanka's UTC+6:00 period (1996–2006)", () => {
    expect(localToUtc("2000-01-01", "12:00", "Asia/Colombo").toISOString()).toBe("2000-01-01T06:00:00.000Z");
  });
});

describe("Lahiri ayanamsa", () => {
  it("is about 23.85° at J2000", () => {
    const a = lahiriAyanamsa(new Date("2000-01-01T12:00:00Z"));
    expect(a).toBeGreaterThan(23.8);
    expect(a).toBeLessThan(23.9);
  });
});

describe("divisions", () => {
  it("navamsa, nakshatra and pada boundaries", () => {
    expect(navamsaOf(0)).toBe(0); // Aries 0° → Aries navamsa
    expect(navamsaOf(29.99)).toBe(8); // end of Aries → Sagittarius navamsa
    expect(navamsaOf(30)).toBe(9); // Taurus 0° → Capricorn navamsa
    expect(nakshatraOf(13.3333)).toBe(0);
    expect(nakshatraOf(13.3334)).toBe(1);
    expect(padaOf(3.3333)).toBe(1);
    expect(padaOf(3.3334)).toBe(2);
    expect(houseFrom(9, 9)).toBe(1);
    expect(houseFrom(9, 8)).toBe(12);
  });
});

describe("sample chart (regression)", () => {
  const c = computeChart(SAMPLE as never);
  it("lagna is Makara (Capricorn) near 3°35′", () => {
    expect(c.lagna.sign).toBe(9);
    expect(c.lagna.degInSign).toBeGreaterThan(3.4);
    expect(c.lagna.degInSign).toBeLessThan(3.8);
  });
  it("Rahu and Ketu are exactly opposite", () => {
    const d = (c.planets.Ketu.longitude - c.planets.Rahu.longitude + 360) % 360;
    expect(d).toBeCloseTo(180, 6);
  });
  it("dashas are continuous and cover 120 years", () => {
    const ds = c.dashas;
    for (let i = 1; i < ds.length; i++) expect(ds[i].start.getTime()).toBe(ds[i - 1].end.getTime());
    const total = Object.values(DASHA_YEARS).reduce((a, b) => a + b, 0);
    expect(total).toBe(120);
  });
  it("antardashas fill each mahadasha exactly", () => {
    c.dashas.forEach((d, i) => {
      if (!d.sub.length) return;
      if (i === 0) {
        // Birth falls inside the first antardasha: it began before birth and is still running at birth.
        expect(d.sub[0].start.getTime()).toBeLessThanOrEqual(d.start.getTime());
        expect(d.sub[0].end.getTime()).toBeGreaterThan(d.start.getTime());
      } else {
        expect(d.sub[0].start.getTime()).toBe(d.start.getTime());
      }
      expect(Math.abs(d.sub[d.sub.length - 1].end.getTime() - d.end.getTime())).toBeLessThan(1000);
    });
  });
  it("Saturn mahadasha begins on 2026-05-25", () => {
    const sat = c.dashas.find((d) => d.lord === "Saturn" && d.start.getUTCFullYear() === 2026);
    expect(sat?.start.toISOString().slice(0, 10)).toBe("2026-05-25");
  });
});

describe("numerology", () => {
  it("Moolanka, Bhagyanka and life path for 1985-03-18", () => {
    const r = fullNumerology("1985-03-18", "", new Date("2026-11-28"));
    expect(r.moolanka).toBe(9);
    expect(r.bhagyanka).toBe(8);
    expect(r.lifePath).toBe(8);
  });
});

describe("Mayan calendar (GMT 584283)", () => {
  it("21 Dec 2012 is 4 Ajaw 3 K'ank'in, 13.0.0.0.0", () => {
    const m = mayanBirth("2012-12-21");
    expect(m.tone).toBe(4);
    expect(m.sign).toBe(19);
    expect(m.haab).toBe("3 K'ank'in");
    expect(m.longCount).toBe("13.0.0.0.0");
  });
});

describe("life analysis (20 areas)", () => {
  const c = computeChart(SAMPLE as never);
  const rows = lifeAnalysis(c, new Date("2026-12-13"));
  it("returns 20 areas with bounded scores", () => {
    expect(rows).toHaveLength(20);
    for (const r of rows) {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
      expect(r.stars).toBeGreaterThanOrEqual(1);
      expect(r.stars).toBeLessThanOrEqual(5);
      expect(r.factors.length).toBeGreaterThanOrEqual(2);
    }
  });
  it("uses the real house lord (Capricorn lagna → 7th lord Moon)", () => {
    expect(rows.find((r) => r.cat.id === "marriage")?.lord).toBe("Moon");
  });
  it("activation periods stay inside ±10 years", () => {
    const lo = new Date("2016-12-01").getTime();
    const hi = new Date("2036-12-31").getTime();
    for (const r of rows) for (const p of r.periods) {
      expect(p.end.getTime()).toBeGreaterThan(lo);
      expect(p.start.getTime()).toBeLessThan(hi);
    }
  });
});

describe("divisional charts (Parashara)", () => {
  it("D9 agrees with the engine's navamsa everywhere", () => {
    for (let l = 0; l < 360; l += 0.37) expect(vargaSign(l, "D9")).toBe(navamsaOf(l));
  });
  it("D2 Hora: odd sign first half Leo, even sign first half Cancer", () => {
    expect(vargaSign(5, "D2")).toBe(4); // Aries 5°
    expect(vargaSign(20, "D2")).toBe(3); // Aries 20°
    expect(vargaSign(35, "D2")).toBe(3); // Taurus 5°
    expect(vargaSign(50, "D2")).toBe(4); // Taurus 20°
  });
  it("D3, D10, D30, D60 boundaries", () => {
    expect(vargaSign(15, "D3")).toBe(4); // Aries 2nd decanate → Leo
    expect(vargaSign(25, "D3")).toBe(8); // → Sagittarius
    expect(vargaSign(31, "D10")).toBe(9); // Taurus (even) 1st dasamsa → 9th from Taurus = Capricorn
    expect(vargaSign(7, "D30")).toBe(10); // Aries 7° → Saturn → Aquarius
    expect(vargaSign(37, "D30")).toBe(5); // Taurus 7° → Mercury → Virgo
    expect(vargaSign(29.9, "D60")).toBe(11); // last shashtiamsa of Aries → Pisces
  });
  it("every varga returns a valid sign", () => {
    for (const v of VARGAS) for (let l = 0; l < 360; l += 1.3) {
      const s = vargaSign(l, v.id);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThan(12);
    }
  });
});

describe("Ashtakavarga checksums (BPHS)", () => {
  const c = computeChart(SAMPLE as never);
  const av = ashtakavarga(c);
  const TOTAL = { Sun: 48, Moon: 49, Mars: 39, Mercury: 54, Jupiter: 56, Venus: 52, Saturn: 39 };
  it("each planet's BAV total is fixed", () => {
    for (const p of AV_PLANETS) expect(av.bav[p].reduce((a, b) => a + b, 0)).toBe(TOTAL[p]);
  });
  it("Sarvashtakavarga totals 337 and no sign exceeds 8 per planet", () => {
    expect(av.sav.reduce((a, b) => a + b, 0)).toBe(337);
    for (const p of AV_PLANETS) for (const v of av.bav[p]) expect(v).toBeLessThanOrEqual(8);
  });
});

describe("Shadbala (BPHS)", () => {
  const c = computeChart(SAMPLE as never);
  const rows = shadbala(c);
  const get = (p: string) => rows.find((r) => r.id === p)!;
  it("uchcha bala: exalted Venus ≈ 60, debilitated Mercury ≈ 0", () => {
    expect(get("Venus").parts.uchcha).toBeGreaterThan(59);
    expect(get("Mercury").parts.uchcha).toBeLessThan(5);
  });
  it("pre-sunrise Monday birth uses Sunday as the Vedic weekday (vara = Sun)", () => {
    expect(get("Sun").parts.vara).toBe(45);
    expect(rows.filter((r) => r.parts.vara > 0)).toHaveLength(1);
  });
  it("night birth, last third: tribhaga to Mars (and Jupiter always)", () => {
    expect(get("Mars").parts.tribhaga).toBe(60);
    expect(get("Jupiter").parts.tribhaga).toBe(60);
    expect(get("Sun").parts.tribhaga).toBe(0);
  });
  it("components stay in classical ranges", () => {
    for (const r of rows) {
      expect(r.parts.uchcha).toBeLessThanOrEqual(60);
      expect(r.dig).toBeLessThanOrEqual(60);
      expect(r.parts.saptavargaja).toBeLessThanOrEqual(315);
      expect(r.chesta).toBeLessThanOrEqual(120);
    }
  });
  it("drishti curve: full aspect at 180°, none at 0°, specials", () => {
    expect(drishti("Sun", 180)).toBe(60);
    expect(drishti("Sun", 10)).toBe(0);
    expect(drishti("Mars", 90)).toBe(60);
    expect(drishti("Jupiter", 120)).toBe(60);
    expect(drishti("Saturn", 60)).toBe(60);
  });
});

describe("Porutham (marriage matching)", () => {
  const a = computeChart(SAMPLE as never);
  it("same chart on both sides: same Rajju fails, Dinam count is 1", () => {
    const r = porutham(a, a);
    expect(r.checks).toHaveLength(10);
    expect(r.rajjuOk).toBe(false);
    expect(r.overall).toBe("bad");
    expect(r.checks.find((c) => c.id === "dinam")?.detail[0]).toContain("= 1 ");
    expect(r.checks.find((c) => c.id === "ganam")?.verdict).toBe("good");
  });
  it("chovva and papa counts are within range", () => {
    expect(chovvaCount(a)).toBeGreaterThanOrEqual(0);
    expect(chovvaCount(a)).toBeLessThanOrEqual(3);
    expect(papaCount(a)).toBeLessThanOrEqual(12);
  });
});

describe("20-year ranges and tarot year cards", () => {
  it("Greer birth cards: 3 + 18 + 1985 = 2006 → 8 (Strength); 19 → 10 → 1", () => {
    expect(greerChain(3 + 18 + 1985)).toEqual([8]);
    expect(greerChain(19)).toEqual([19, 10, 1]);
    expect(greerChain(1 + 1 + 1997)).toEqual([10, 1]); // 1999 → 28 → 10 → 1
  });
  it("22 becomes The Fool (0)", () => {
    expect(greerChain(22)).toEqual([0]);
  });
  it("Pakistani 20-year view covers past 10 + this + next 10", () => {
    const r = pakistaniYears(SAMPLE as never, 21, new Date("2026-12-13"), 10);
    expect(r.years).toHaveLength(21);
    expect(r.years[0].year).toBe(2016);
    expect(r.years.find((y) => y.current)?.year).toBe(2026);
  });
  it("Numerology 20-year view starts 10 years back", () => {
    const n = fullNumerology("1985-03-18", "", new Date("2026-12-13"), 10);
    expect(n.years[0].year).toBe(2016);
    expect(n.years).toHaveLength(20);
    expect(n.years.find((y) => y.current)?.year).toBe(2026);
  });
});

describe("Pakistani Firdaria", () => {
  it("night birth uses the night order (Moon first)", () => {
    const r = pakistaniYears(SAMPLE as never, 1, new Date("1985-06-01"));
    expect(r.day).toBe(false);
    expect(r.years[0].lord).toBe("Moon");
  });
});
