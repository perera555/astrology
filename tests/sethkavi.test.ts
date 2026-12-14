import { describe, expect, it } from "vitest";
import { INVOKE, PURPOSES } from "@/lib/sethkavi/options";
import { INVOCATION, PURPOSE_VERSES, composeSethKavi, maxVerses } from "@/lib/sethkavi/verses";

const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

describe("Seth Kavi (free verse bank)", () => {
  it("every invocation and purpose has complete four-line stanzas", () => {
    for (const k of Object.keys(INVOKE)) if (k !== "both") expect(INVOCATION[k]?.length, k).toBeGreaterThan(0);
    for (const k of Object.keys(PURPOSES)) expect(PURPOSE_VERSES[k]?.length, k).toBeGreaterThanOrEqual(3);
    for (const s of [...Object.values(INVOCATION).flat(), ...Object.values(PURPOSE_VERSES).flat()]) {
      expect(s.lines).toHaveLength(4);
      for (const l of s.lines) expect(l.trim().length).toBeGreaterThan(5);
    }
  });

  it("fills every slot for every purpose and invocation", () => {
    for (const purpose of Object.keys(PURPOSES))
      for (const invoke of Object.keys(INVOKE)) {
        const p = composeSethKavi({ name: "නිමල්", purpose, invoke, nekatha: "රෙහෙණ", lagna: "කටක", verses: 8 }, seeded(7));
        expect(p.verses).toHaveLength(Math.min(8, maxVerses({ purpose, invoke, nekatha: "රෙහෙණ", lagna: "කටක" })));
        const all = p.verses.flatMap((v) => [...v.lines, v.meaning]).join("\n");
        expect(all).not.toMatch(/[{}]|undefined/);
        expect(new Set(p.verses.map((v) => v.id)).size).toBe(p.verses.length);
      }
  });

  it("starts with the chosen invocation, ends with a closing, includes the birth star", () => {
    const p = composeSethKavi({ name: "කුසුමා", purpose: "birthday", invoke: "kataragama", nekatha: "අස්විද", lagna: "", verses: 5 }, seeded(3));
    expect(p.verses[0].id).toMatch(/^kat/);
    expect(p.verses.at(-1)!.id).toMatch(/^clo/);
    expect(p.verses.some((v) => v.id === "star" && v.lines[0].includes("අස්විද"))).toBe(true);
  });

  it("another combination avoids the previous stanzas where possible", () => {
    const a = composeSethKavi({ name: "නිමල්", purpose: "exam", invoke: "triple", verses: 3 }, seeded(1));
    const b = composeSethKavi({ name: "නිමල්", purpose: "exam", invoke: "triple", verses: 3 }, seeded(2), a.verses.map((v) => v.id));
    for (const v of b.verses) expect(a.verses.map((x) => x.id)).not.toContain(v.id);
  });

  it("clamps the verse count", () => {
    expect(composeSethKavi({ name: "A", purpose: "wedding", invoke: "none", verses: 1 }).verses).toHaveLength(2);
    expect(composeSethKavi({ name: "A", purpose: "wedding", invoke: "none", verses: 50 }).verses).toHaveLength(5);
  });
});
