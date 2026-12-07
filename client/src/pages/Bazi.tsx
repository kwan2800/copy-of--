import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Compass, Sparkles } from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";
import { SiteHeader, SiteFooter } from "@/components/SiteLayout";
import { calculateBazi, getFiveYearAdvice, type BaziResult, type Element } from "@/lib/bazi";

const ELEMENTS: Array<{ key: Element; color: string; note: string }> = [
  { key: "木", color: "#78a98b", note: "生長、仁慈、創意" },
  { key: "火", color: "#d98a67", note: "熱情、行動、光明" },
  { key: "土", color: "#c3a36b", note: "承載、穩定、務實" },
  { key: "金", color: "#c9c6b8", note: "原則、決斷、清晰" },
  { key: "水", color: "#7095bd", note: "智慧、流動、直覺" },
];

const ELEMENT_DETAILS: Record<Element, { meaning: string; lacking: string; practice: string }> = {
  木: { meaning: "木行象徵成長、創意、仁慈、方向與彈性。它像植物一樣，代表願意學習、向上伸展，也代表在變化中保留生命力。", lacking: "木行較少時，未必是能力不足，而是可能較少主動開新局、表達長期願景，或在需要改變時容易停留在原本的安全位置。", practice: "可以由小規模開始：訂一個三至十二個月的學習方向、每星期接觸一個新想法，並找可信任的人交流。重點不是勉強自己冒險，而是讓生活重新有「向前生長」的空間。" },
  火: { meaning: "火行象徵熱情、行動、光明、表達與感染力，代表把內在想法帶到外界，令事情被看見、被感受到。", lacking: "火行較少時，可能較少主動曝光或即時表達，即使有能力，也容易等到準備完美才讓別人看見。", practice: "可練習把一件作品、想法或感受在小範圍表達出來，並安排適量休息，讓行動力變成穩定火光而不是短暫爆發。" },
  土: { meaning: "土行象徵承載、穩定、務實、信任與生活根基，代表把理想化成可重複、可依靠的日常。", lacking: "土行較少時，可能較容易有很多想法與變化，但生活節奏、財務安排或承諾未必有足夠承托。", practice: "可從固定作息、整理預算、完成一項長期小習慣開始，先建立能夠承載自己的底盤，再追求更大的變化。" },
  金: { meaning: "金行象徵原則、決斷、清晰、界線與收斂，代表分辨重要與不重要，並在適當時候作出取捨。", lacking: "金行較少時，可能較難拒絕不適合的邀請，或在多個方向之間反覆衡量，令時間和心力被分散。", practice: "可寫下三項不可退讓的原則，定期清理低回報承諾，練習用清楚而不傷人的方式表達界線。" },
  水: { meaning: "水行象徵智慧、流動、直覺、聆聽與適應力，代表先觀察環境，再以柔軟方式尋找可行的路。", lacking: "水行較少時，可能較快進入行動或結論，較少留空間聆聽內在感受與外界資訊。", practice: "可安排閱讀、散步、書寫或安靜對話，讓資訊沉澱後再決定；同時保留彈性，不必一次決定所有未來。" },
};

function getPromptDetail(result: BaziResult) {
  const element = result.lacking[0] ?? result.dominant;
  const detail = ELEMENT_DETAILS[element];
  const status = result.lacking.includes(element)
    ? `目前命盤未見${element}行的天干或地支主氣`
    : result.elementCounts[element] >= 3
      ? `目前命盤${element}行相對較旺,共有 ${result.elementCounts[element]} 個可見位置`
      : `目前命盤有${element}行,可以把它當作調整生活節奏的參考`;
  return { element, detail, status };
}

function defaultDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function Bazi() {
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("12:00");
  const [useTime, setUseTime] = useState(true);
  const [result, setResult] = useState<BaziResult | null>(null);
  const [error, setError] = useState("");

  const chartData = useMemo(() => result ? ELEMENTS.map(({ key }) => ({ element: key, value: result.elementCounts[key], fullMark: 8 })) : [], [result]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setResult(calculateBazi(date, time, useTime));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "排盤時發生問題,請再試一次");
    }
  }

  return (
    <div className="night-sky min-h-screen">
      <SiteHeader />
      <main className="container relative z-10 pb-24 pt-28 md:pt-32">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-gold"><ArrowLeft className="h-4 w-4" />返回山門</Link>
        <div className="mx-auto max-w-6xl">
          <header className="mb-10 max-w-2xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-gold"><Compass className="h-4 w-4" />命盤 · 五行</p>
            <h1 className="font-brand text-4xl font-black md:text-6xl">八字<span className="text-gold-glow">五行</span></h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">輸入出生日期與時間,以節氣排出三柱或四柱。這是一份自我探索用的傳統文化工具,不是醫療、法律或財務建議。</p>
          </header>

          <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
            <form onSubmit={submit} className="h-fit rounded-3xl border border-primary/20 bg-card/70 p-6 shadow-2xl backdrop-blur-xl">
              <div className="mb-6 flex items-center gap-3"><span className="rounded-xl bg-primary/15 p-3 text-gold"><Sparkles className="h-5 w-5" /></span><div><h2 className="font-brand text-xl font-bold">靜心入盤</h2><p className="text-xs text-muted-foreground">以公曆出生資料計算</p></div></div>
              <label className="mb-4 block text-sm"><span className="mb-2 block text-muted-foreground">出生日期</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-primary/20 bg-background/60 px-3 py-3 text-foreground outline-none focus:border-primary" required /></label>
              <label className="mb-5 block text-sm"><span className="mb-2 block text-muted-foreground">出生時間 <span className="text-xs text-gold">（24 小時制）</span></span><input type="text" inputMode="numeric" autoComplete="off" placeholder="HH:mm，例如 20:30" value={time} onChange={(e) => setTime(e.target.value.replace(/[^0-9:]/g, "").slice(0, 5))} disabled={!useTime} required={useTime} aria-label="出生時間（24小時制，格式 HH:mm）" className="w-full rounded-xl border border-primary/20 bg-background/60 px-3 py-3 text-foreground outline-none focus:border-primary disabled:opacity-40" /><span className="mt-1 block text-xs text-muted-foreground">請輸入 00:00–23:59；輸入「01」會按 01:00 處理，不會出現上午／下午。</span></label>
              <label className="mb-6 flex items-start gap-3 rounded-xl border border-primary/15 bg-background/30 p-3 text-sm"><input type="checkbox" checked={useTime} onChange={(e) => setUseTime(e.target.checked)} className="mt-1 accent-[var(--gold)]" /><span><strong className="block">加入時柱</strong><span className="text-xs text-muted-foreground">關閉後以三柱排盤,適合不確定出生時間時使用。</span></span></label>
              {error && <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-red-200">{error}</p>}
              <button type="submit" className="press-scale w-full rounded-full bg-primary px-5 py-3.5 font-bold text-primary-foreground shadow-lg">開始排盤</button>
            </form>

            <section className="min-h-[520px] rounded-3xl border border-primary/20 bg-[oklch(0.16_0.025_280_/_65%)] p-5 shadow-2xl backdrop-blur-xl md:p-8">
              {!result ? <div className="flex min-h-[470px] flex-col items-center justify-center text-center"><div className="mb-5 rounded-full border border-primary/25 bg-primary/10 p-5 text-gold"><Compass className="h-10 w-10" /></div><h2 className="font-brand text-2xl font-bold">等你把出生資料帶進山門</h2><p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">小僧會先排出命盤,再用五行雷達圖整理當中的氣勢分布。</p></div> : <BaziResultView result={result} chartData={chartData} />}
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function BaziResultView({ result, chartData }: { result: BaziResult; chartData: Array<{ element: string; value: number; fullMark: number }> }) {
  const fiveYears = getFiveYearAdvice(new Date().getFullYear(), result);
  return <div className="space-y-8">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs tracking-[0.25em] text-gold">YOUR FOUR PILLARS</p><h2 className="mt-2 font-brand text-3xl font-black">你的命盤</h2></div><div className="text-right text-xs text-muted-foreground"><p>本次輸入：{result.input.date} · {result.input.useTime ? result.input.time : "未提供出生時間"}</p><p>換算公曆：{result.solarText}</p><p>{result.lunarText}</p></div></div>
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{result.pillars.map((pillar) => <div key={pillar.key} className="rounded-2xl border border-primary/20 bg-card/60 p-4 text-center"><p className="mb-3 text-xs text-muted-foreground">{pillar.label}</p><p className="font-brand text-3xl font-black text-gold">{pillar.ganzhi}</p><p className="mt-2 text-xs text-muted-foreground">{pillar.ganElement} · {pillar.zhiElement}</p></div>)}</div>
    <div className="grid items-center gap-8 md:grid-cols-[1fr_1.15fr]"><div className="h-[280px] min-w-0"><ResponsiveContainer width="100%" height="100%"><RadarChart data={chartData} outerRadius="72%"><PolarGrid stroke="rgba(201,166,90,.3)" /><PolarAngleAxis dataKey="element" tick={{ fill: "#eadfbf", fontSize: 14 }} /><PolarRadiusAxis angle={90} domain={[0, 8]} tick={false} axisLine={false} /><Radar name="五行" dataKey="value" stroke="#d7ad5a" fill="#d7ad5a" fillOpacity={0.35} /></RadarChart></ResponsiveContainer></div><div className="space-y-3">{ELEMENTS.map(({ key, color, note }) => <div key={key} className="flex items-center gap-3 rounded-xl border border-primary/10 bg-background/30 px-3 py-2"><span className="h-3 w-3 rounded-full" style={{ background: color }} /><span className="w-6 font-brand text-lg font-bold">{key}</span><span className="text-sm text-muted-foreground">{note}</span><strong className="ml-auto text-gold">{result.elementCounts[key]}</strong></div>)}</div></div>
    <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-primary/15 bg-primary/5 p-4"><p className="text-xs text-muted-foreground">日主</p><p className="mt-1 font-brand text-xl font-bold">{result.dayMaster.gan} · {result.dayMaster.element}行</p></div><div className="rounded-2xl border border-primary/15 bg-primary/5 p-4"><p className="text-xs text-muted-foreground">命盤提示</p><p className="mt-1 font-brand text-xl font-bold">{result.lacking.length ? `可留意${result.lacking.join("、")}行的象徵` : `五行皆見,以${result.dominant}行較旺`}</p>{(() => { const prompt = getPromptDetail(result); return <div className="mt-4 border-t border-primary/15 pt-4 text-sm leading-relaxed text-muted-foreground"><p className="text-xs text-gold">{prompt.status}</p><p className="mt-2"><strong className="text-foreground">{prompt.element}行代表：</strong>{prompt.detail.meaning}</p><p className="mt-2"><strong className="text-foreground">對你的提醒：</strong>{prompt.detail.lacking}</p><p className="mt-2"><strong className="text-foreground">可以怎樣做：</strong>{prompt.detail.practice}</p></div>; })()}</div></div>
    <div className="border-t border-primary/15 pt-8"><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs tracking-[0.25em] text-gold">FIVE-YEAR COMPASS</p><h3 className="mt-2 font-brand text-2xl font-black">未來五年行動建議</h3></div><p className="max-w-sm text-right text-xs leading-relaxed text-muted-foreground">以流年干支與五行作為規劃提示,不是固定命運,每年都由你的選擇落地。</p></div><div className="grid gap-4">{fiveYears.map((advice) => <article key={advice.year} className="rounded-2xl border border-primary/15 bg-background/30 p-5 transition-colors hover:border-primary/35"><div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><div><span className="font-brand text-2xl font-black text-gold">{advice.year}</span><span className="ml-2 rounded-full border border-primary/25 px-2 py-1 text-xs text-muted-foreground">{advice.yearPillar} · {advice.element}行</span></div><p className="mt-2 text-sm font-semibold text-foreground">{advice.symbol}</p><p className="mt-1 text-xs tracking-wide text-gold">{advice.keywords}</p></div><span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs text-gold">{advice.theme.split(" · ")[0]}</span></div><p className="mb-3 text-xs text-gold">命盤對照：{advice.balanceNote}</p><p className="mb-4 text-sm leading-relaxed text-muted-foreground">{advice.reading}</p><div className="grid gap-3 text-sm leading-relaxed text-muted-foreground sm:grid-cols-2"><p><strong className="text-foreground">工作</strong><br />{advice.work}</p><p><strong className="text-foreground">財務</strong><br />{advice.money}</p><p><strong className="text-foreground">關係</strong><br />{advice.relationship}</p><p><strong className="text-foreground">身心</strong><br />{advice.wellbeing}</p></div><div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm"><strong className="text-gold">今年可以做：</strong> {advice.action}</div></article>)}</div></div>
  </div>;
}
