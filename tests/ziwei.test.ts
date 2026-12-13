import { describe, expect, it } from "vitest";
import { annualView, ziweiChart, ziweiPosition } from "@/lib/ziwei/engine";
import type { BirthInput } from "@/lib/astro/engine";

const base: BirthInput = { name: "T", gender: "male", date: "1990-06-15", time: "10:30", place: "Beijing", lat: 39.9, lon: 116.4, timezone: "Asia/Shanghai" };

describe("Zi Wei Dou Shu", () => {
  it("places 紫微 per the classical table (day 1 of each bureau)", () => {
    expect(ziweiPosition(2, 1)).toBe(1); // 水二局 初一 → 丑
    expect(ziweiPosition(3, 1)).toBe(4); // 木三局 初一 → 辰
    expect(ziweiPosition(4, 1)).toBe(11); // 金四局 初一 → 亥
    expect(ziweiPosition(5, 1)).toBe(6); // 土五局 初一 → 午
    expect(ziweiPosition(6, 1)).toBe(9); // 火六局 初一 → 酉
    expect(ziweiPosition(2, 2)).toBe(2);
    expect(ziweiPosition(6, 30)).toBe(6); // 火六局 三十 → 午 (q=5, x=0 → 寅+4)
  });

  it("builds a consistent chart", () => {
    const c = ziweiChart(base);
    const all = c.palaces.flatMap((p) => p.stars);
    expect(all.length).toBe(28);
    expect(new Set(all).size).toBe(28);
    expect(c.palaces[c.ming].name).toBe(0);
    expect(c.palaces.filter((p) => p.body).length).toBe(1);
    expect(c.palaces.flatMap((p) => p.hua).length).toBe(4);
    // 天府 mirrors 紫微 across the 寅–申 axis
    const zw = c.palaces.findIndex((p) => p.stars.includes("ziwei"));
    const tf = c.palaces.findIndex((p) => p.stars.includes("tianfu"));
    expect((zw + tf) % 12).toBe(4);
    // decades tile 120 years without gaps
    const starts = c.palaces.map((p) => p.decade[0]).sort((a, b) => a - b);
    starts.forEach((s, i) => expect(s).toBe(c.ju + i * 10));
  });

  it("uses the lunar date: 1990-06-15 is 庚午 year, 5th month, 23rd day", () => {
    const c = ziweiChart(base);
    expect(c.lunar).toMatchObject({ year: 1990, month: 5, day: 23 });
    expect(c.yStem).toBe(6); // 庚
    expect(c.yBranch).toBe(6); // 午
    expect(c.hour).toBe(5); // 巳 (09–11)
    // Life palace = 寅 + (5-1) − 5 = 丑
    expect(c.ming).toBe(1);
    expect(c.forward).toBe(true); // yang year, male
  });

  it("23:00 births move to the next day", () => {
    const c = ziweiChart({ ...base, time: "23:30" });
    expect(c.dayShifted).toBe(true);
    expect(c.lunar.day).toBe(24);
    expect(c.hour).toBe(0);
  });

  it("annual view finds the year palace and transformations", () => {
    const c = ziweiChart(base);
    const y = annualView(c, 2026);
    expect(y.branch).toBe(6); // 丙午
    expect(y.hua.map((h) => h.star)).toEqual(["tiantong", "tianji", "wenchang", "lianzhen"]);
    expect(y.age).toBe(37);
  });

  it("Vietnamese calendar can shift the date when the new moon is near midnight", () => {
    const cn = ziweiChart(base, "CN"), vn = ziweiChart(base, "VN");
    expect(vn.lunar.month).toBe(cn.lunar.month);
  });
});
