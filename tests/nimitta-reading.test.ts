import { describe, expect, it } from "vitest";
import { readNimitta } from "@/lib/astro/nimitta";
import { PRASHNA_TOPICS } from "@/lib/astro/prashna";
import { nimittaDetail } from "@/lib/readings/nimitta";

describe("Nimitta detailed explanation", () => {
  for (const t of PRASHNA_TOPICS) {
    it(t.id, () => {
      for (const n of [null, 1, 108]) {
        const r = readNimitta(t.id, { place: "Colombo", lat: 6.93, lon: 79.85, timezone: "Asia/Colombo" }, n, new Date(Date.UTC(2026, 11, 14, 5, 30)));
        const d = nimittaDetail(r);
        expect(d.sections.length).toBeGreaterThanOrEqual(n ? 7 : 6);
        expect(d.months).toHaveLength(12);
        expect(d.months.filter((m) => m.current)).toHaveLength(1);
        for (const [en, si] of [...d.sections.flatMap((s) => [s.title, ...s.text]), ...d.months.flatMap((m) => [m.when, m.text])]) {
          expect(en).not.toMatch(/undefined|NaN/);
          expect(si).not.toMatch(/undefined|NaN/);
        }
      }
    });
  }
});
