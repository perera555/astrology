import { describe, expect, it } from "vitest";
import * as Astronomy from "astronomy-engine";
import { astroCartoChart, horizonLon, linesNear, raDec } from "@/lib/astrocarto/engine";

const birth = { name: "A", gender: "male" as const, date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" };

describe("Astrocartography", () => {
  const c = astroCartoChart(birth);
  it("on every ASC/DSC line the planet is on the horizon; on the MC line it is on the meridian", () => {
    for (const l of c.lines) {
      for (const lat of [-40, 0, 35, 55]) {
        for (const which of ["ASC", "DSC"] as const) {
          const lon = horizonLon(l.ra, l.dec, c.gast, lat, which);
          if (lon === null) continue;
          const h = Astronomy.Horizon(c.utc, new Astronomy.Observer(lat, lon, 0), l.ra / 15, l.dec);
          expect(Math.abs(h.altitude), `${l.body} ${which} ${lat}`).toBeLessThan(0.01);
          expect(which === "ASC" ? h.azimuth < 180 : h.azimuth > 180).toBe(true);
        }
      }
      const lst = Astronomy.SiderealTime(c.utc) * 15 + l.mc;
      expect(Math.abs(((lst - l.ra + 540) % 360) - 180)).toBeLessThan(1e-6);
    }
  });
  it("RA/Dec of the Sun agree with astronomy-engine's topocentric-free Equator", () => {
    const e = Astronomy.Equator(Astronomy.Body.Sun, c.utc, new Astronomy.Observer(0, 0, 0), true, true);
    const r = raDec("Sun", c.utc);
    expect(Math.abs(r.ra - e.ra * 15)).toBeLessThan(0.01);
    expect(Math.abs(r.dec - e.dec)).toBeLessThan(0.01);
  });
  it("finds lines near a place, nearest first", () => {
    const n = linesNear(c, 6.93, 79.85, 20000);
    expect(n.length).toBeGreaterThan(20);
    for (let i = 1; i < n.length; i++) expect(n[i].km).toBeGreaterThanOrEqual(n[i - 1].km);
  });
});
