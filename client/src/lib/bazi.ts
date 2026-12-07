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
  yearPillar: string;
  element: Element;
  theme: string;
  symbol: string;
  keywords: string;
  reading: string;
  balanceNote: string;
  work: string;
  money: string;
  relationship: string;
  wellbeing: string;
  action: string;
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

const BRANCH_GUIDANCE: Record<string, { rhythm: string; reading: string; action: string }> = {
  子: { rhythm: "先觀察後出手", reading: "子水帶來資料、直覺與夜間思考,適合先收集訊息,再在看清條件後落子。", action: "建立一份決策筆記,把直覺與可驗證事實分開記錄。" },
  丑: { rhythm: "慢慢打地基", reading: "丑土重視耐性與細節,這一年適合處理被延後的基礎工作,成果會在後段逐漸穩住。", action: "挑一項拖延已久的基礎工程,分成十二個月的小里程碑。" },
  寅: { rhythm: "向外試行", reading: "寅木有開路與冒險的動能,先用小規模試驗測水溫,不要等到所有條件完美才開始。", action: "在首季完成一次低成本試驗,用結果決定是否擴大。" },
  卯: { rhythm: "靠合作發芽", reading: "卯木偏向人際、審美與柔性協作,好機會可能從對話而不是硬碰硬而來。", action: "主動約三位相關人士交流,把一個想法改成共同計畫。" },
  辰: { rhythm: "整合與轉化", reading: "辰土像一座水庫,能把分散資源重新整理。適合處理複雜項目,但要防止同時背負太多責任。", action: "畫出資源地圖,只保留一個主要目標與兩個支援目標。" },
  巳: { rhythm: "加快曝光", reading: "巳火帶有策略與表達,適合把專業包裝得更清楚,讓別人一眼看見你的價值。", action: "更新一次履歷、作品集或服務頁,並向目標對象正式發出邀請。" },
  午: { rhythm: "高峰與節制", reading: "午火明亮而快速,容易一鼓作氣,也容易過熱。把最重要的事情放在前半段,留出降溫時間。", action: "設定一個公開目標與一個不可犧牲的休息界線,每月檢查一次。" },
  未: { rhythm: "照顧成果", reading: "未土帶有滋養與收納的意味,適合把已經擁有的成果照顧好,不要只追逐下一個新鮮目標。", action: "整理現有客戶、作品或關係,為其中一項建立長期維護流程。" },
  申: { rhythm: "換角度解題", reading: "申金重視工具、效率與轉向,舊方法若開始卡住,今年應該容許自己換一套工具或位置。", action: "每季淘汰一個低效流程,以一個可量度指標驗證改善。" },
  酉: { rhythm: "精煉與定稿", reading: "酉金要求品質與取捨,適合完成、出版、簽訂或定稿,但不要把完美主義變成無限延期。", action: "為一個重要項目設定最後期限,交付一個足夠好的正式版本。" },
  戌: { rhythm: "守住價值", reading: "戌土有守成與責任感,會提醒你檢查長期承諾是否仍符合核心價值,必要時重訂規則。", action: "寫下三條今年不能再退讓的原則,並用它們篩選下一個承諾。" },
  亥: { rhythm: "放大視野", reading: "亥水帶來遠方、研究與想像力,適合接觸陌生領域,但要把靈感落成時間表才不會散掉。", action: "選一門跨域主題深入十二週,最後交出一份公開筆記或作品。" },
};

const ELEMENT_ADVICE: Record<Element, Omit<YearAdvice, "year" | "element" | "yearPillar" | "balanceNote">> = {
  木: { theme: "播種與開展", symbol: "木代表生長、創意、仁慈、方向與彈性。", keywords: "開始 · 學習 · 規劃 · 合作", reading: "這是一段適合把想法種下去的時間。重點不是立刻收成,而是選一個值得長期投入的方向,讓它有空間發芽。", work: "把新技能或新專案拆成可見的第一步,主動找一位能互相扶持的人合作。", money: "把資源投向長期能力與工具,避免同時開太多支線而令預算失去方向。", relationship: "多表達欣賞與善意,關係需要共同成長,也需要容許對方有自己的節奏。", wellbeing: "留意作息與伸展,用固定的小習慣養出長線能量,不要用短期衝刺代替真正成長。", action: "完成一份一年學習計畫,並在首月交付一個小成果。" },
  火: { theme: "曝光與行動", symbol: "火代表熱情、行動、光明、表達與感染力。", keywords: "勇氣 · 展示 · 速度 · 熱度", reading: "今年的力量在於讓事情被看見。你可以更主動爭取舞台,但真正的成熟不是一直加速,而是知道何時收火,讓熱情可以持續。", work: "適合展示成果、提案或爭取領導角色,先訂好節奏與停損點再加速。", money: "收入機會可能來自曝光與合作,但所有大額決定先冷卻一晚,別讓興奮代替評估。", relationship: "熱情要配合界線,把想法直接而溫柔地說出來,避免用情緒測試別人的在乎。", wellbeing: "避免過勞與睡眠不足,安排真正不接收訊息的休息時間,把身體當作火種而不是燃料。", action: "選一個作品或服務公開展示,同時設定每週一段完全離線的時間。" },
  土: { theme: "落地與累積", symbol: "土代表承載、穩定、務實、信任與生活根基。", keywords: "整理 · 建立 · 耐性 · 安定", reading: "這一年不一定最戲劇化,卻適合把生活與工作變得可靠。當根基穩定,你才有餘裕承接下一次變化,不要因為進度慢就否定累積。", work: "整頓流程、建立作品集,以穩定交付換取信任,把模糊責任寫成清楚步驟。", money: "先做預算與緊急預備金,再談擴張或高風險投入,財務安全感來自可重複的規則。", relationship: "關係需要可靠的小事,少許諾多兌現,用穩定出現取代偶爾的盛大補償。", wellbeing: "照顧飲食、睡眠與生活基地,穩定本身就是進度,也要留意過度固執與停滯。", action: "建立一個可維持十二個月的生活或財務習慣,每月檢查一次。" },
  金: { theme: "整理與取捨", symbol: "金代表原則、決斷、清晰、界線與收斂。", keywords: "篩選 · 規則 · 邊界 · 完成", reading: "今年適合把不必要的枝節剪掉,讓真正重要的東西變得清楚。取捨不等於冷酷,而是把時間與承諾放回值得的位置。", work: "收斂方向、清理低效合作,把標準與界線寫清楚,完成比無限優化更重要。", money: "檢查訂閱、債務與重複支出,用規則保護現金流,避免把節省變成不敢生活。", relationship: "坦白談需求與底線,不必用冷淡代替清晰,也別把對方的不同解讀成不尊重。", wellbeing: "給自己留白,減少過度比較,用簡潔安排找回呼吸感,放下不再適合的自我要求。", action: "做一次年度斷捨離:刪掉三項低回報承諾,並寫下三條關係或工作的底線。" },
  水: { theme: "流動與連結", symbol: "水代表智慧、流動、直覺、聆聽與適應力。", keywords: "研究 · 交流 · 彈性 · 沉澱", reading: "今年適合讓資訊流動起來,透過研究、旅行或跨域交流看見新路。不要急著一次決定終身方向,先讓自己接觸足夠的水源。", work: "適合跨域交流、研究與遠距合作,讓資訊帶你看見新路,但要把靈感整理成時限與成果。", money: "保留彈性與流動資金,任何模糊承諾都先問清楚條款,避免因心軟而替人承擔風險。", relationship: "聆聽比急於解決更重要,容許關係有自然節奏,但也要為自己的感受設一個出口。", wellbeing: "安排親水、散步或靜觀時間,讓腦內噪音沉澱,注意逃避與過度猶豫的差別。", action: "每季安排一次新領域交流,並在活動後寫下三個可驗證的下一步。" },
};

export function getFiveYearAdvice(startYear = new Date().getFullYear(), result?: Pick<BaziResult, "elementCounts" | "dayMaster">): YearAdvice[] {
  return Array.from({ length: 5 }, (_, index) => {
    const year = startYear + index;
    const yearSolar = Solar.fromYmdHms(year, 6, 1, 12, 0, 0).getLunar().getEightChar();
    const yearGan = yearSolar.getYearGan();
    const yearBranch = yearSolar.getYearZhi();
    const yearPillar = `${yearGan}${yearBranch}`;
    const element = STEM_ELEMENTS[yearGan] ?? YEAR_STEM_ELEMENTS[(year - 4) % YEAR_STEM_ELEMENTS.length];
    const base = ELEMENT_ADVICE[element];
    const branch = BRANCH_GUIDANCE[yearBranch];
    const isLacking = result?.elementCounts[element] === 0;
    const isStrong = result?.elementCounts[element] !== undefined && result.elementCounts[element] >= 3;
    const balanceNote = isLacking ? `你的命盤較少${element}行,今年可刻意練習這組象徵。` : isStrong ? `你的命盤${element}行較旺,今年要以節奏與界線調和它。` : `以${result?.dayMaster.element ?? "日主"}行為中心,把今年主題化成一個可執行習慣。`;
    return { year, yearPillar, element, ...base, theme: `${base.theme} · ${branch.rhythm}`, reading: `${base.reading}${branch.reading}`, balanceNote, action: `${base.action}${branch.action}` };
  });
}

function parseDateTime(date: string, time: string, useTime: boolean) {
  const [year, month, day] = date.split("-").map(Number);
  const rawTime = useTime ? time.trim() : "12:00";
  const normalizedTime = rawTime.includes(":") ? rawTime : rawTime.length <= 2 ? `${rawTime.padStart(2, "0")}:00` : `${rawTime.slice(0, -2).padStart(2, "0")}:${rawTime.slice(-2)}`;
  const [hour, minute] = normalizedTime.split(":").map(Number);
  if (!year || !month || !day || (useTime && !rawTime) || Number.isNaN(hour) || Number.isNaN(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    throw new Error("請輸入有效的出生日期與時間");
  }
  return { year, month, day, hour, minute, time: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}` };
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
    input: { date, time: parsed.time, useTime },
    solarText: `${parsed.year} 年 ${parsed.month} 月 ${parsed.day} 日 ${String(parsed.hour).padStart(2, "0")}:${String(parsed.minute).padStart(2, "0")}`,
    lunarText: lunar.toString(),
    pillars,
    elementCounts,
    dominant,
    lacking,
    dayMaster: { gan: pillars.find((pillar) => pillar.key === "day")!.gan, element: pillars.find((pillar) => pillar.key === "day")!.ganElement },
  };
}
