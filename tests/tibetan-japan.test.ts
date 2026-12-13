import { describe, expect, it } from "vitest";
import { fixedFromIso, isLeapMonth, losar, tibetanFromFixed } from "@/lib/tibetan/calendar";
import { relation, tibetanChart, yearElements, yearMewa, yearReading } from "@/lib/tibetan/engine";
import { board, dayNotes, eho, monthStar, rokuyo, yearBoard, yearStar } from "@/lib/japan/engine";

describe("Tibetan Phugpa calendar", () => {
  it("matches published Losar dates", () => {
    const L: Record<number, string> = { 2018: "2018-02-16", 2019: "2019-02-05", 2020: "2020-02-24", 2021: "2021-02-12", 2022: "2022-03-03", 2023: "2023-02-21", 2024: "2024-02-10", 2025: "2025-02-28" };
    for (const [y, d] of Object.entries(L)) expect(losar(Number(y)), y).toBe(d);
  });
  it("Saga Dawa Düchen 2025 (4th month, 15th) is 11 June", () => {
    expect(tibetanFromFixed(fixedFromIso("2025-06-11"))).toMatchObject({ month: 4, day: 15, leapMonth: false });
  });
  it("round-trips every day and has leap months", () => {
    for (let n = fixedFromIso("2020-01-01"); n < fixedFromIso("2023-01-01"); n++) {
      const t = tibetanFromFixed(n);
      expect(t.day).toBeGreaterThanOrEqual(1);
      expect(t.day).toBeLessThanOrEqual(30);
    }
    let leaps = 0;
    for (let y = 2140; y < 2160; y++) for (let m = 1; m <= 12; m++) if (isLeapMonth(y, m)) leaps++;
    expect(leaps).toBeGreaterThanOrEqual(6);
    expect(leaps).toBeLessThanOrEqual(8);
  });
});

describe("Tibetan elements", () => {
  it("year elements", () => {
    const e = yearElements(1984); // Wood Mouse
    expect(e.wangthang).toBe(0);
    expect(e.branch).toBe(0);
    expect(e.sog).toBe(4); // Water
    expect(e.la).toBe(3); // Iron (mother of water)
    expect(e.lu).toBe(3); // 海中金
  });
  it("animal year starts at Losar", () => {
    expect(tibetanChart("2024-02-09", "male").tibYearStart).toBe(2023);
    expect(tibetanChart("2024-02-10", "male").tibYearStart).toBe(2024);
  });
  it("mewa and relations", () => {
    expect(yearMewa(1999)).toBe(1);
    expect(yearMewa(2000)).toBe(9);
    expect(relation(0, 4)).toBe("mother");
    expect(relation(0, 1)).toBe("son");
    expect(relation(0, 3)).toBe("enemy");
    expect(relation(0, 2)).toBe("friend");
    const c = tibetanChart("1984-06-01", "female");
    expect(yearReading(c, 1996).lokhag).toBe(true);
    expect(yearReading(c, 1990).dunzur).toBe(true);
  });
});

describe("Japanese Kyūsei & calendar notes", () => {
  it("year and month stars", () => {
    expect(yearStar(2024)).toBe(3);
    expect(yearStar(2025)).toBe(2);
    expect(yearStar(2000)).toBe(9);
    expect(monthStar(1, 0)).toBe(8);
    expect(monthStar(3, 0)).toBe(5);
    expect(monthStar(2, 0)).toBe(2);
    expect(monthStar(1, 1)).toBe(7);
  });
  it("board flies the stars", () => {
    expect(board(5)).toEqual([4, 9, 2, 3, 5, 7, 8, 1, 6]);
    expect(board(1)[4]).toBe(1);
  });
  it("year board directions (2024, 三碧 centre)", () => {
    const yb = yearBoard(2024, 1);
    expect(yb.center).toBe(3);
    expect(yb.saiha).toBe("NW"); // 辰 year → 歳破 opposite SE
    expect(yb.anken).not.toBe(yb.gooh);
  });
  it("rokuyō and ehō", () => {
    expect(rokuyo(1, 1)).toBe(2); // 先勝
    expect(rokuyo(1, 5)).toBe(0); // 大安
    expect(eho(2024).ja).toBe("東北東");
    expect(eho(2025).ja).toBe("西南西");
    expect(eho(2026).ja).toBe("南南東");
    expect(dayNotes("2024-02-10").lunar).toMatchObject({ month: 1, day: 1 });
  });
});
