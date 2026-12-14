import { describe, expect, it } from "vitest";
import type { BirthInput } from "@/lib/astro/engine";
import type { SystemReading } from "@/lib/readings/types";
import { computeSaju } from "@/lib/saju/engine";
import { sajuReading } from "@/lib/readings/saju";
import { ziweiChart } from "@/lib/ziwei/engine";
import { ziweiReading } from "@/lib/readings/ziwei";
import { japaneseChart } from "@/lib/japan/engine";
import { japanReading } from "@/lib/readings/japan";
import { tibetanChart } from "@/lib/tibetan/engine";
import { tibetanReading } from "@/lib/readings/tibetan";
import { computeChart } from "@/lib/astro/engine";
import { jaiminiReading } from "@/lib/readings/jaimini";
import { hellenisticChart } from "@/lib/hellenistic/engine";
import { hellenisticReading } from "@/lib/readings/hellenistic";
import { medievalChart } from "@/lib/medieval/engine";
import { medievalReading } from "@/lib/readings/medieval";
import { renaissanceChart } from "@/lib/renaissance/engine";
import { renaissanceReading } from "@/lib/readings/renaissance";
import { uranianChart } from "@/lib/uranian/engine";
import { uranianReading } from "@/lib/readings/uranian";
import { evolutionaryChart } from "@/lib/evolutionary/engine";
import { evolutionaryReading } from "@/lib/readings/evolutionary";
import { persianChart } from "@/lib/persian/engine";
import { persianReading } from "@/lib/readings/persian";
import { arabicChart } from "@/lib/arabic/engine";
import { arabicReading } from "@/lib/readings/arabic";
import { islamicChart } from "@/lib/islamic/engine";
import { islamicReading } from "@/lib/readings/islamic";
import { babylonianChart } from "@/lib/babylonian/engine";
import { babylonianReading } from "@/lib/readings/babylonian";
import { egyptianChart } from "@/lib/egyptian/engine";
import { egyptianReading } from "@/lib/readings/egyptian";
import { lunarReturnChart } from "@/lib/lunarreturn/engine";
import { lunarReturnReading } from "@/lib/readings/lunarreturn";
import { astroCartoChart } from "@/lib/astrocarto/engine";
import { astroCartoReading } from "@/lib/readings/astrocarto";
import { kpChart } from "@/lib/kp/engine";
import { kpReading } from "@/lib/readings/kp";
import { varshaphal } from "@/lib/tajika/engine";
import { tajikaReading } from "@/lib/readings/tajika";
import { keralaReading } from "@/lib/readings/kerala";
import { porutham } from "@/lib/astro/porutham";
import { poruthamReading } from "@/lib/readings/porutham";
import { computeWestern } from "@/lib/western/engine";
import { westernReading } from "@/lib/readings/western";
import { americanReading } from "@/lib/readings/american";

const people: BirthInput[] = [
  { name: "A", gender: "male", date: "1990-06-15", time: "10:30", place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" },
  { name: "B", gender: "female", date: "1984-02-03", time: "23:40", place: "Seoul", lat: 37.57, lon: 126.98, timezone: "Asia/Seoul" },
  { name: "C", gender: "female", date: "2001-11-30", time: "04:05", place: "Tokyo", lat: 35.68, lon: 139.69, timezone: "Asia/Tokyo" },
];
const NOW = 2026;

function check(r: SystemReading, periodTiming: boolean | "none" = false) {
  expect(r.overview.length).toBeGreaterThan(0);
  expect(r.areas.length).toBeGreaterThanOrEqual(5);
  for (const a of r.areas) {
    expect(a.text.length).toBeGreaterThan(0);
    for (const [en, si] of [...a.text, ...a.why]) {
      expect(en.trim().length, `${r.id}/${a.area} en`).toBeGreaterThan(5);
      expect(si.trim().length, `${r.id}/${a.area} si`).toBeGreaterThan(5);
      expect(en).not.toMatch(/undefined|NaN/);
      expect(si).not.toMatch(/undefined|NaN/);
    }
  }
  if (periodTiming === "none") {
    expect(r.timing.length).toBe(0);
  } else if (periodTiming) {
    expect(r.timing.length).toBeGreaterThan(0);
    expect(r.timing.filter((t) => t.current).length).toBeLessThanOrEqual(1);
  } else {
    expect(r.timing.length).toBe(21);
    expect(r.timing.filter((t) => t.past).length).toBe(10);
    expect(r.timing.filter((t) => t.current).length).toBe(1);
  }
  for (const t of r.timing) for (const s of [...t.when, ...t.text]) expect(s).not.toMatch(/undefined|NaN/);
  expect(r.remedies.length).toBeGreaterThan(0);
}

describe("written readings", () => {
  for (const p of people) {
    it(`Saju ${p.name}`, () => check(sajuReading(computeSaju(p), p.gender, NOW)));
    it(`Zi Wei ${p.name}`, () => check(ziweiReading(ziweiChart(p, "CN"), "cn", NOW)));
    it(`Tu Vi ${p.name}`, () => check(ziweiReading(ziweiChart(p, "VN"), "vn", NOW)));
    it(`Japan ${p.name}`, () => check(japanReading(japaneseChart(p), p.gender, Number(p.date.slice(0, 4)), NOW)));
    it(`Jaimini ${p.name}`, () => check(jaiminiReading(computeChart(p), new Date(Date.UTC(NOW, 5, 1))), true));
    it(`Hellenistic ${p.name}`, () => check(hellenisticReading(hellenisticChart(p), NOW)));
    it(`Medieval ${p.name}`, () => check(medievalReading(medievalChart(p), NOW)));
    it(`Renaissance ${p.name}`, () => check(renaissanceReading(renaissanceChart(p), NOW)));
    it(`Uranian ${p.name}`, () => check(uranianReading(uranianChart(p), NOW)));
    it(`Evolutionary ${p.name}`, () => check(evolutionaryReading(evolutionaryChart(p), NOW)));
    it(`Persian ${p.name}`, () => check(persianReading(persianChart(p), NOW)));
    it(`Arabic ${p.name}`, () => check(arabicReading(arabicChart(p), NOW)));
    it(`Islamic-era ${p.name}`, () => check(islamicReading(islamicChart(p), NOW)));
    it(`Babylonian ${p.name}`, () => check(babylonianReading(babylonianChart(p), NOW)));
    it(`Egyptian ${p.name}`, () => check(egyptianReading(egyptianChart(p), NOW)));
    it(`Lunar Return ${p.name}`, () => { const n = new Date(Date.UTC(NOW, 6, 1)); check(lunarReturnReading(lunarReturnChart(p, { place: p.place, lat: p.lat, lon: p.lon, timezone: p.timezone }, n), n), true); });
    it(`Astrocartography ${p.name}`, () => check(astroCartoReading(astroCartoChart(p), { place: "Dubai", lat: 25.2, lon: 55.27 }), "none"));
    it(`KP ${p.name}`, () => check(kpReading(kpChart(p), NOW)));
    it(`Tajika ${p.name}`, () => { const n = computeChart(p); check(tajikaReading(n, varshaphal(n, NOW), NOW)); });
    it(`Kerala ${p.name}`, () => check(keralaReading(computeChart(p), NOW)));
    it(`Porutham ${p.name}`, () => { const b = computeChart(p), g = computeChart(people[(people.indexOf(p) + 1) % people.length]); check(poruthamReading(b, g, porutham(b, g), NOW), true); });
    it(`Western ${p.name}`, () => check(westernReading(computeWestern(p), Number(p.date.slice(0, 4)), NOW)));
    it(`American ${p.name}`, () => check(americanReading(p, new Date(Date.UTC(NOW, 5, 1)))));
    it(`Tibetan ${p.name}`, () => check(tibetanReading(tibetanChart(p.date, p.gender), NOW)));
  }
});
