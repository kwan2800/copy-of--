import { describe, expect, it } from "vitest";
import { calculateBazi, getFiveYearAdvice } from "./bazi";

describe("calculateBazi", () => {
  it("calculates four pillars when time is provided", () => {
    const result = calculateBazi("1990-01-27", "00:00", true);
    expect(result.pillars).toHaveLength(4);
    expect(result.pillars.map((pillar) => pillar.ganzhi).join(" ")).toBe("己巳 丁丑 壬辰 庚子");
    expect(result.dayMaster).toEqual({ gan: "壬", element: "水" });
    expect(Object.values(result.elementCounts).reduce((sum, value) => sum + value, 0)).toBe(8);
  });

  it("supports a three-pillar reading when birth time is unknown", () => {
    const result = calculateBazi("1990-01-27", "00:00", false);
    expect(result.pillars).toHaveLength(3);
    expect(result.pillars.at(-1)?.key).toBe("day");
    expect(Object.values(result.elementCounts).reduce((sum, value) => sum + value, 0)).toBe(6);
  });

  it("reports missing elements without changing the pillar data", () => {
    const result = calculateBazi("2000-01-01", "12:00", true);
    expect(result.lacking.every((element) => result.elementCounts[element] === 0)).toBe(true);
    expect(result.pillars.every((pillar) => pillar.ganzhi.length === 2)).toBe(true);
  });

  it("keeps 24-hour short time input instead of interpreting it as AM/PM", () => {
    expect(calculateBazi("1990-01-27", "01", true).input.time).toBe("01:00");
    expect(calculateBazi("1990-01-27", "0130", true).input.time).toBe("01:30");
  });

  it("creates five actionable yearly suggestions and personalizes the element note", () => {
    const result = calculateBazi("1990-01-27", "00:00", true);
    const advice = getFiveYearAdvice(2026, result);
    expect(advice).toHaveLength(5);
    expect(advice.map((item) => item.year)).toEqual([2026, 2027, 2028, 2029, 2030]);
    expect(advice.every((item) => item.work && item.money && item.relationship && item.wellbeing)).toBe(true);
    expect(advice.map((item) => item.yearPillar)).toEqual(["丙午", "丁未", "戊申", "己酉", "庚戌"]);
    expect(advice.every((item) => item.balanceNote.length > 0)).toBe(true);
    expect(advice[0].reading).not.toBe(advice[1].reading);
    expect(advice[2].action).not.toBe(advice[3].action);
  });
});
