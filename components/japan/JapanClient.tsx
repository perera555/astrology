"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import type { BirthInput } from "@/lib/astro/engine";
import {
  ANIMAL_EN, BRANCH_JA, BRANCH_KANJI, CHOKU, DIR_JA, PALACE_DIR, ROKUYO, STAR_TEXT, STARS9, STEM_JA, STEM_KANJI,
  dayNotes, eho, japaneseChart, yearBoard,
} from "@/lib/japan/engine";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { japanReading } from "@/lib/readings/japan";

function BoardSvg({ yb, honmei }: { yb: ReturnType<typeof yearBoard>; honmei: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const tags: Record<string, string[]> = {};
  const add = (d: string, t: string) => (tags[d] = [...(tags[d] ?? []), t]);
  add(yb.gooh, "五黄殺"); add(yb.anken, "暗剣殺"); add(yb.saiha, "歳破"); add(yb.honmeiSatsu, "本命殺"); add(yb.honmeiTeki, "本命的殺");
  yb.lucky.forEach((l) => add(l.dir, "吉"));
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label="Kyusei year board" style={{ background: "#0b0820", fontFamily: "'Noto Sans JP', 'Noto Sans', sans-serif" }}>
        <text x={312} y={36} textAnchor="middle" fontSize={22} fontWeight={700} fill="#fbbf24">{yb.year}年 年盤 · {STARS9[yb.center - 1].kanji}中宮</text>
        <text x={312} y={62} textAnchor="middle" fontSize={13} fill="#c4b5fd">南 (South) ↑ — traditional orientation</text>
        {yb.board.map((n, i) => {
          const x = 72 + (i % 3) * 162, y = 80 + Math.floor(i / 3) * 162;
          const d = PALACE_DIR[i];
          const t = tags[d] ?? [];
          const bad = t.some((s) => s !== "吉");
          const good = t.includes("吉") && !bad;
          return (
            <g key={i}>
              <rect x={x} y={y} width={156} height={156} rx={10} fill={bad ? "#4c0519" : good ? "#064e3b" : "#120e2b"} stroke={n === honmei ? "#fbbf24" : "#3f3a66"} strokeWidth={n === honmei ? 3 : 1} />
              <text x={x + 10} y={y + 22} fontSize={13} fill="#a5a3c7">{DIR_JA[d]} {d}</text>
              <text x={x + 78} y={y + 82} textAnchor="middle" fontSize={44} fontWeight={700} fill={STARS9[n - 1].color}>{n}</text>
              <text x={x + 78} y={y + 106} textAnchor="middle" fontSize={13} fill="#e9e5ff">{STARS9[n - 1].kanji}</text>
              <text x={x + 78} y={y + 140} textAnchor="middle" fontSize={12} fontWeight={700} fill={bad ? "#fda4af" : "#6ee7b7"}>{t.join(" ")}</text>
            </g>
          );
        })}
        <text x={312} y={590} textAnchor="middle" fontSize={12} fill="#a5a3c7">Gold = your natal star · red = unlucky direction · green = lucky direction</text>
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name={`kyusei-${yb.year}`} /></div>
    </div>
  );
}

export default function JapanClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [today, setToday] = useState<string | null>(null);
  const c = useMemo(() => (input ? japaneseChart(input) : null), [input]);
  const yb = useMemo(() => (c && year ? yearBoard(year, c.honmei) : null), [c, year]);
  const td = useMemo(() => (today ? dayNotes(today) : null), [today]);
  const reading = useMemo(() => (c && input ? japanReading(c, input.gender, Number(input.date.slice(0, 4)), new Date().getFullYear()) : null), [c, input]);
  const ehoY = year ? eho(year) : null;
  const eto = (s: number, b: number) => `${STEM_KANJI[s]}${BRANCH_KANJI[b]} (${STEM_JA[s]}・${BRANCH_JA[b]})`;
  const dirName = (d: string) => `${DIR_JA[d]} ${d}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">⛩️</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Japanese Onmyōdō & Kyūsei (Nine Star Ki)", "ජපන් ඔන්මියෝදෝ සහ කියුසෙයි (තරු නවය)")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The Japanese calendar arts: your Nine Star Ki natal star, the year's lucky and unlucky directions, the lucky direction (ehō), and day notes from the old calendar — rokuyō and the twelve day-officers.", "ජපන් දින දර්ශන කලාව: ඔබේ කියුසෙයි උපන් තරුව, වසරේ සුබ හා අසුබ දිශා, ඒහෝ සුබ දිශාව සහ පැරණි දින දර්ශනයේ දින සටහන් — රොකුයෝ සහ දින නිලධාරීන් දොළොස.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.japan" submitLabel={T("Read my stars", "මගේ තරු කියවන්න")} onSubmit={(b) => { setInput(b); const n = new Date(); setYear(n.getFullYear()); setToday(n.toISOString().slice(0, 10)); }} />}

      {c && input && yb && year && ehoY && (
        <div id="japan-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{T("Year (from Risshun)", "වසර (රිස්ෂුන් සිට)")}: {eto(c.yStem, c.yBranch)} — {ANIMAL_EN[c.yBranch]} · {T("old-calendar birth date", "පැරණි දින දර්ශන උපන් දිනය")} {c.lunar.year}/{c.lunar.leap ? "閏" : ""}{c.lunar.month}/{c.lunar.day}</p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <PdfButton targetId="japan-report" filename={`${input.name} kyusei`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3">
              <BoardSvg yb={yb} honmei={c.honmei} />
              <div className="no-print mt-2 flex justify-center gap-2">
                <button type="button" onClick={() => setYear(year - 1)} className="btn-ghost text-sm">← {year - 1}</button>
                <button type="button" onClick={() => setYear(year + 1)} className="btn-ghost text-sm">{year + 1} →</button>
              </div>
            </div>
            <div className="glass space-y-2 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Natal star (本命星)", "උපන් තරුව (本命星)")}: <span style={{ color: STARS9[c.honmei - 1].color }}>{STARS9[c.honmei - 1].kanji}</span></p>
              <p>{STARS9[c.honmei - 1].en} — {STAR_TEXT[c.honmei][si ? 1 : 0]}</p>
              <p className="pt-1"><b>{T("Month star (月命星)", "මාස තරුව (月命星)")}:</b> {STARS9[c.getsumei - 1].kanji} — {STAR_TEXT[c.getsumei][si ? 1 : 0]}</p>
              <p className="pt-2 font-semibold text-amber-200">{year} {T("directions", "දිශා")}</p>
              <p className="text-emerald-300">{T("Lucky", "සුබ")}: {yb.lucky.length ? yb.lucky.map((l) => `${dirName(l.dir)} (${STARS9[l.star - 1].kanji})`).join(", ") : T("none this year — stay with familiar places", "මේ වසරේ නැත")}</p>
              <p className="text-rose-300">五黄殺 {dirName(yb.gooh)} · 暗剣殺 {dirName(yb.anken)} · 歳破 {dirName(yb.saiha)}</p>
              <p className="text-rose-300">本命殺 {dirName(yb.honmeiSatsu)} · 本命的殺 {dirName(yb.honmeiTeki)}</p>
              <p className="text-xs text-muted">{T("Avoid moving house, long trips or starting ventures towards the red directions this year (directions are measured from your home).", "මේ වසරේ රතු දිශාවලට නිවස මාරු කිරීම, දිගු ගමන් හෝ නව ව්‍යාපාර ආරම්භය වළකින්න (නිවසේ සිට මනිනු ලැබේ).")}</p>
              <p className="pt-2"><b>{T("Ehō (lucky direction for the year)", "ඒහෝ (වසරේ සුබ දිශාව)")}:</b> {ehoY.ja} {ehoY.dir} ({ehoY.deg}°) — {T("face this way to eat ehō-maki on Setsubun and for new-year prayers.", "සෙට්සුබුන් දිනයේ ඒහෝ-මකි කෑමට සහ අලුත් අවුරුදු යාච්ඤාවලට මෙම දිශාවට මුහුණලා සිටින්න.")}</p>
            </div>
          </div>

          <section className="glass p-5 text-sm">
            <p className="font-display text-lg text-amber-100">🗓️ {T("Your birth day in the old calendar (暦注)", "පැරණි දින දර්ශනයේ ඔබේ උපන් දිනය")}</p>
            <p>{T("Day", "දිනය")} {eto(c.day.stem, c.day.branch)} · 六曜 <b>{ROKUYO[c.rokuyo].kanji}</b> — {ROKUYO[c.rokuyo].en} · 十二直 <b>{CHOKU[c.choku].kanji}</b> — {CHOKU[c.choku].en}</p>
          </section>

          {td && today && (
            <section className="glass p-5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-lg text-amber-100">📅 {T("Day checker", "දින පරීක්ෂකය")}</p>
                <input type="date" value={today} onChange={(e) => e.target.value && setToday(e.target.value)} className="no-print rounded-lg border border-white/15 bg-transparent px-2 py-1" />
              </div>
              <p className="mt-2">{today}: {T("old calendar", "පැරණි දින දර්ශනය")} {td.lunar.month}/{td.lunar.day} · {eto(td.day.stem, td.day.branch)}</p>
              <p>六曜 <b>{ROKUYO[td.rokuyo].kanji}</b> ({ROKUYO[td.rokuyo].ja}) — {ROKUYO[td.rokuyo].en}</p>
              <p>十二直 <b>{CHOKU[td.choku].kanji}</b> — {CHOKU[td.choku].en}</p>
            </section>
          )}

          {reading && <SystemReading r={reading} />}

          <section className="glass p-5 text-xs text-muted">
            <p className="font-semibold text-amber-200">{T("Method & history", "ක්‍රමය සහ ඉතිහාසය")}</p>
            <p>{T("Onmyōdō (陰陽道) was the court divination of Heian Japan, based on Chinese yin-yang and five-element lore and calendar notes. Kyūsei kigaku (Nine Star Ki) is a modern systematisation (1924) of the older nine-star lore — presented here as such. Year starts at Risshun (Sun 315°, exact). Year star cycle: 1999 = 一白. Month star: Feb = 八白 (years 1/4/7), 二黒 (2/5/8), 五黄 (3/6/9), descending. Rokuyō from the Japanese lunar calendar (JST, astronomical). Jūni-choku = day branch relative to the solar-month branch. Traditional guidance, not certainty.", "ඔන්මියෝදෝ යනු හේයන් ජපානයේ රාජ සභා පේන කීමයි. කියුසෙයි කිගකු යනු පැරණි තරු නවයේ නූතන (1924) ක්‍රමවත් කිරීමකි. වසර රිස්ෂුන් (සූර්ය 315°) සිට. සම්ප්‍රදායික මඟපෙන්වීමකි, නිශ්චිත නොවේ.")}</p>
          </section>
        </div>
      )}
    </div>
  );
}
