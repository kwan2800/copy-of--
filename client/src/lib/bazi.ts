import { Solar } from "lunar-javascript";

export type PillarKey = "year" | "month" | "day" | "time";
export type Element = "木" | "火" | "土" | "金" | "水";

export type Pillar = {
  key: PillarKey;
  label: string;
  ganzhi: string;
  gan: string;
  zhi: string;
  ganElement: Element;
  zhiElement: Element;
};

export type BaziResult = {
  input: { date: string; time: string; useTime: boolean };
  solarText: string;
  lunarText: string;
  pillars: Pillar[];
  elementCounts: Record<Element, number>;
  dominant: Element;
  lacking: Element[];
  dayMaster: { gan: string; element: Element };
};

const STEM_ELEMENTS: Record<string, Element> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土",
  庚: "金", 辛: "金", 壬: "水", 癸: "水",
};

const BRANCH_ELEMENTS: Record<string, Element> = {
  寅: "木", 卯: "木", 巳: "火", 午: "火", 辰: "土", 戌: "土", 丑: "土", 未: "土", 
  申: "金", 酉: "金", 亥: "水", 子: "水",
};

const PILLAR_META: Array<{ key: PillarKey; label: string; gan: "getYearGan" | "getMonthGan" | "getDayGan" | "getTimeGan"; zhi: "getYearZhi" | "getMonthZhi" | "getDayZhi" | "getTimeZhi" }> = [
  { key: "year", label: "年柱", gan: "getYearGan", zhi: "getYearZhi" },
  { key: "month", label: "月柱", gan: "getMonthGan", zhi: "getMonthZhi" },
  { key: "day", label: "日柱", gan: "getDayGan", zhi: "getDayZhi" },
  { key: "time", label: "時柱", gan: "getTimeGan", zhi: "getTimeZhi" },
];

function parseDateTime(date: string, time: string, useTime: boolean) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = (useTime ? time : "12:00").split(":").map(Number);
  if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) {
    throw new Error("請輸入有效的出生日期與時間");
  }
  return { year, month, day, hour, minute };
}

export function calculateBazi(date: string, time: string, useTime = true): BaziResult {
  const parsed = parseDateTime(date, time, useTime);
  const solar = Solar.fromYmdHms(parsed.year, parsed.month, parsed.day, parsed.hour, parsed.minute, 0);
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();

  const pillars = PILLAR_META
    .filter((meta) => useTime || meta.key !== "time")
    .map((meta) => {
      const gan = eightChar[meta.gan]();
      const zhi = eightChar[meta.zhi]();
      return {
        key: meta.key,
        label: meta.label,
        ganzhi: `${gan}${zhi}`,
        gan,
        zhi,
        ganElement: STEM_ELEMENTS[gan],
        zhiElement: BRANCH_ELEMENTS[zhi],
      };
    });

  const elementCounts: Record<Element, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  pillars.forEach((pillar) => {
    elementCounts[pillar.ganElement] += 1;
    elementCounts[pillar.zhiElement] += 1;
  });
  const orderedElements = Object.keys(elementCounts) as Element[];
  const dominant = orderedElements.reduce((best, element) =>
    elementCounts[element] > elementCounts[best] ? element : best, orderedElements[0]);
  const lacking = orderedElements.filter((element) => elementCounts[element] === 0);

  return {
    input: { date, time, useTime },
    solarText: `${parsed.year} 年 ${parsed.month} 月 ${parsed.day} 日 ${String(parsed.hour).padStart(2, "0")}:${String(parsed.minute).padStart(2, "0")}`,
    lunarText: lunar.toString(),
    pillars,
    elementCounts,
    dominant,
    lacking,
    dayMaster: { gan: pillars.find((pillar) => pillar.key === "day")!.gan, element: pillars.find((pillar) => pillar.key === "day")!.ganElement },
  };
}
