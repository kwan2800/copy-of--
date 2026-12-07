import { describe, expect, it } from "vitest";
import { calculateBazi } from "./bazi";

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
});
