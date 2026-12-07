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

export type YearAdvice = {
  year: number;
  element: Element;
  theme: string;
  work: string;
  money: string;
  relationship: string;
  wellbeing: string;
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

const YEAR_STEM_ELEMENTS: Element[] = ["木", "木", "火", "火", "土", "土", "金", "金", "水", "水"];

const ELEMENT_ADVICE: Record<Element, Omit<YearAdvice, "year" | "element">> = {
  木: { theme: "播種與開展", work: "適合學新技能、開新專案,先做出可見的第一步。", money: "把資源投向長期能力,避免為了快而亂加項目。", relationship: "多主動表達欣賞,讓關係有一起成長的空間。", wellbeing: "留意作息與伸展,用固定的小習慣養出長線能量。" },
  火: { theme: "曝光與行動", work: "適合展示成果、爭取舞台,但先訂好節奏再加速。", money: "收入機會可能來自曝光與合作,大額決定先冷卻一晚。", relationship: "熱情要配合界線,把想法直接而溫柔地說出來。", wellbeing: "避免過勞與情緒燥熱,安排真正不接收訊息的休息時間。" },
  土: { theme: "落地與累積", work: "適合整頓流程、建立作品集,以穩定交付換取信任。", money: "先做預算與緊急預備金,再談擴張或高風險投入。", relationship: "關係需要可靠的小事,少許諾多兌現。", wellbeing: "照顧飲食、睡眠與生活基地,穩定本身就是進度。" },
  金: { theme: "整理與取捨", work: "適合收斂方向、清理低效合作,把標準與界線寫清楚。", money: "檢查訂閱、債務與重複支出,用規則保護現金流。", relationship: "坦白談需求與底線,不必用冷淡代替清晰。", wellbeing: "給自己留白,減少過度比較,用簡潔安排找回呼吸感。" },
  水: { theme: "流動與連結", work: "適合跨域交流、研究與遠距合作,讓資訊帶你看見新路。", money: "保留彈性與流動資金,任何模糊承諾都先問清楚條款。", relationship: "聆聽比急於解決更重要,容許關係有自然的節奏。", wellbeing: "安排親水、散步或靜觀時間,讓腦內噪音慢慢沉澱。" },
};

export function getFiveYearAdvice(startYear = new Date().getFullYear(), result?: Pick<BaziResult, "elementCounts" | "dayMaster">): YearAdvice[] {
  return Array.from({ length: 5 }, (_, index) => {
    const year = startYear + index;
    const element = YEAR_STEM_ELEMENTS[(year - 4) % YEAR_STEM_ELEMENTS.length];
    const base = ELEMENT_ADVICE[element];
    const isLacking = result?.elementCounts[element] === 0;
    const isStrong = result?.elementCounts[element] !== undefined && result.elementCounts[element] >= 3;
    const modifier = isLacking ? `命盤較少${element}行,可把握今年的${element}行主題補足。` : isStrong ? `命盤${element}行較旺,今年宜用節奏與界線避免過度。` : `以${result?.dayMaster.element ?? "日主"}行為中心,把今年主題化成一個可執行習慣。`;
    return { year, element, ...base, theme: `${base.theme} · ${modifier}` };
  });
}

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
