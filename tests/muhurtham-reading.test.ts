import { describe, expect, it } from "vitest";
import * as Astronomy from "astronomy-engine";
import { computeChart } from "@/lib/astro/engine";
import { findMuhurtham } from "@/lib/astro/muhurtham";
import { muhurthamReading, rahuKalam } from "@/lib/readings/muhurtham";

const p = { name: "A", gender: "male" as const, date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" };

describe("Muhurtham reading", () => {
  it("Rahu kalam is one eighth of daylight, in the right part for the weekday", () => {
    const obs = new Astronomy.Observer(6.93, 79.85, 0);
    const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, new Date(Date.UTC(2026, 0, 3, 18)), 2)!.date; // Sunday 2026-01-04
    const set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, rise, 1)!.date;
    const rk = rahuKalam(rise, 0, 6.93, 79.85)!;
    const part = (set.getTime() - rise.getTime()) / 8;
    expect(Math.abs(rk.end.getTime() - set.getTime())).toBeLessThan(1000); // Sunday = last eighth
    expect(Math.abs(rk.end.getTime() - rk.start.getTime() - part)).toBeLessThan(1000);
    const mon = rahuKalam(rise, 1, 6.93, 79.85)!; // Monday = 2nd eighth
    expect(Math.abs(mon.start.getTime() - rise.getTime() - part)).toBeLessThan(1000);
  });
  it("explains every event and lists the best days", () => {
    const c = computeChart(p);
    for (const ev of ["marriage", "griha", "business"] as const) {
      const rows = findMuhurtham(c, ev, new Date(Date.UTC(2026, 0, 1)), 60);
      const r = muhurthamReading(c, ev, rows);
      expect(r.timing.length).toBeGreaterThan(0);
      for (const s of [...r.overview, ...r.areas.flatMap((a) => a.text), ...r.timing.flatMap((t) => [t.when, t.text])].flat()) expect(s).not.toMatch(/undefined|NaN/);
    }
  });
});
