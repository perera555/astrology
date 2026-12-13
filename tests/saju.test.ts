import { describe, expect, it } from "vitest";
import { computeSaju, seun, stage, tenGod } from "@/lib/saju/engine";
import type { BirthInput } from "@/lib/astro/engine";

const b = (date: string, time: string, gender: BirthInput["gender"] = "male"): BirthInput => ({ name: "T", gender, date, time, place: "Seoul", lat: 37.57, lon: 126.98, timezone: "Asia/Seoul" });

describe("Korean Saju", () => {
  it("day pillar from JDN: 2000-01-01 is 戊午", () => {
    const s = computeSaju(b("2000-01-01", "12:00"), { lmt: false });
    expect(s.pillars.day).toEqual({ stem: 4, branch: 6 });
  });

  it("year changes at 입춘, month pillar follows", () => {
    // 입춘 2024: 4 Feb 17:27 KST
    const before = computeSaju(b("2024-02-04", "12:00"), { lmt: false });
    const after = computeSaju(b("2024-02-04", "20:00"), { lmt: false });
    expect(before.pillars.year).toEqual({ stem: 9, branch: 3 }); // 癸卯
    expect(after.pillars.year).toEqual({ stem: 0, branch: 4 }); // 甲辰
    expect(after.pillars.month).toEqual({ stem: 2, branch: 2 }); // 丙寅
    expect(before.pillars.month).toEqual({ stem: 1, branch: 1 }); // 乙丑
  });

  it("hour pillar: 甲/己 day starts with 甲子", () => {
    const s = computeSaju(b("2024-02-10", "00:30"), { lmt: false }); // 甲辰 day
    expect(s.pillars.day.stem).toBe(0);
    expect(s.pillars.hour).toEqual({ stem: 0, branch: 0 });
  });

  it("local mean time correction moves Seoul clock back ~32 minutes", () => {
    const s = computeSaju(b("1990-05-05", "10:00"));
    expect(s.offsetMin).toBe(-32);
    expect(s.clock.hour).toBe(9);
  });

  it("late 자시 uses the next day", () => {
    const s = computeSaju(b("2000-01-01", "23:30"), { lmt: false });
    expect(s.lateZi).toBe(true);
    expect(s.pillars.day).toEqual({ stem: 5, branch: 7 }); // 己未
    expect(s.pillars.hour.branch).toBe(0);
  });

  it("ten gods and life stages", () => {
    expect(tenGod(0, 0)).toBe(0); // 甲→甲 比肩
    expect(tenGod(0, 1)).toBe(1); // 甲→乙 劫財
    expect(tenGod(0, 2)).toBe(2); // 甲→丙 食神
    expect(tenGod(0, 5)).toBe(5); // 甲→己 正財
    expect(tenGod(0, 7)).toBe(7); // 甲→辛 正官
    expect(tenGod(0, 9)).toBe(9); // 甲→癸 正印
    expect(stage(0, 11)).toBe(0); // 甲 長生 in 亥
    expect(stage(0, 3)).toBe(4); // 甲 帝旺 in 卯
    expect(stage(1, 6)).toBe(0); // 乙 長生 in 午
    expect(stage(1, 2)).toBe(4); // 乙 帝旺 in 寅
  });

  it("luck pillars move forward for a yang-year male and start between 1 and 10", () => {
    const s = computeSaju(b("1984-06-15", "08:00"));
    expect(s.forward).toBe(true); // 甲子 year, male
    expect(s.startAge).toBeGreaterThanOrEqual(1);
    expect(s.startAge).toBeLessThanOrEqual(10);
    expect(s.daeun[0].stem).toBe((s.pillars.month.stem + 1) % 10);
    const f = computeSaju(b("1984-06-15", "08:00", "female"));
    expect(f.forward).toBe(false);
    expect(f.daeun[0].branch).toBe((s.pillars.month.branch + 11) % 12);
    expect(seun(s, 2026)).toMatchObject({ stem: 2, branch: 6, koreanAge: 43 });
  });
});
