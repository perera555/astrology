import { describe, expect, it } from "vitest";
import { INVOKE, PURPOSES } from "@/lib/sethkavi/options";
import { INVOCATION, PURPOSE_VERSES, composeMulti, composeSethKavi, maxVerses, parseOwnVerses, readPrompt } from "@/lib/sethkavi/verses";
import { NAKSHATRAS, SIGNS } from "@/lib/astro/constants";
import { singlishToSinhala } from "@/lib/singlish";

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

const stars = NAKSHATRAS.map((n) => n.sinhala), signs = SIGNS.map((s) => s.sinhala);

describe("Seth Kavi manual prompt", () => {
  it("reads purposes, gods, nekatha and lagna from Sinhala", () => {
    const r = readPrompt("අම්මාගේ 70 උපන්දිනයට, පත්තිනි හා කතරගම දෙවියන්ට, රෙහෙණ නැකත, කටක ලග්නය", stars, signs);
    expect(r.purposes).toEqual(expect.arrayContaining(["birthday", "elder"]));
    expect(r.invokes).toEqual(["triple", "kataragama", "pattini"]);
    expect(r.nekatha).toBe("රෙහෙණ");
    expect(r.lagna).toBe("කටක");
  });
  it("reads Singlish-typed Sinhala and English", () => {
    const r = readPrompt(singlishToSinhala("pattini deviyanta wibhagaya sandaha rohana nakathe"), stars, signs);
    expect(r.invokes).toContain("pattini");
    expect(r.purposes).toContain("exam");
    expect(r.nekatha).toBe("රෙහෙණ");
    const e = readPrompt("Seth kavi for my son going abroad, Kataragama god, he will study", stars, signs);
    expect(e.purposes).toEqual(expect.arrayContaining(["journey", "exam"]));
    expect(e.purposes).not.toContain("health"); // "will" must not match "ill"
    expect(e.invokes).toContain("kataragama");
  });
  it("does not take ordinary words as a nekatha", () => {
    expect(readPrompt("අද උපන්දිනයට සෙත් කවි", stars, signs).nekatha).toBe("");
  });
  it("adds the user's own verses unchanged", () => {
    const own = parseOwnVerses("පේළිය එක\nපේළිය දෙක\nපේළිය තුන\nපේළිය හතර\n\nඅලුත් කවිය");
    expect(own).toHaveLength(2);
    const p = composeMulti({ name: "{x}", purposes: ["birthday", "journey"], invokes: ["triple"], own, verses: 8 }, seeded(5));
    expect(p.verses.find((v) => v.id === "own0")!.lines).toEqual(own[0]);
    expect(p.verses.map((v) => v.id)).toEqual(expect.arrayContaining(["own0", "own1"]));
    expect(p.title).toContain("·");
  });
});
