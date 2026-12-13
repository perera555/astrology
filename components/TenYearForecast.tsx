"use client";
import { useMemo, useState } from "react";
import Tx from "@/components/Tx";
import { PLANETS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { tenYearForecast } from "@/lib/astro/forecast";
import { useLang } from "@/lib/i18n";
import { yearEvents } from "@/lib/astro/yearDates";

export default function TenYearForecast({ chart }: { chart: Chart }) {
  const { planet, lang } = useLang();
  const si = lang === "si";
  const thisYear = new Date().getFullYear();
  const birthYear = Number(chart.input.date.slice(0, 4));
  const [mode, setMode] = useState<"next10" | "twenty">("next10");
  const [refYear, setRefYear] = useState(thisYear);
  // 20-year view: 10 years before the reference year + the reference year + 10 after (never before birth).
  const from = mode === "twenty" ? Math.max(birthYear, refYear - 10) : thisYear;
  const count = mode === "twenty" ? refYear + 10 - from + 1 : 10;
  const years = useMemo(() => tenYearForecast(chart, count, from, si), [chart, count, from, si]);
  const events = useMemo(() => Object.fromEntries(years.map((y) => [y.year, yearEvents(chart, y.year)])), [chart, years]);
  const fd = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { timeZone: chart.input.timezone, year: "numeric", month: "long", day: "numeric" });
  return (
    <section id="forecast" className="scroll-mt-28 fade-up">
      <h2 className="mb-2 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">🔭 {mode === "twenty" ? (si ? "වසර 20 විශ්ලේෂණය — පසුගිය 10 + ඉදිරි 10" : "20-Year Analysis — Past 10 + Next 10") : si ? "ඉදිරි වසර 10 — වසරින් වසර" : "Next 10 Years — Year by Year"}</h2>
      <p className="mb-3 text-sm text-muted"><Tx>Each year combines your running Vimshottari dasha with the transits of Jupiter, Saturn and Rahu from your Moon sign.</Tx></p>
      <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
        <button type="button" onClick={() => setMode("next10")} className={`rounded-full px-3 py-1.5 ${mode === "next10" ? "bg-amber-300 text-black" : "bg-white/5"}`}>{si ? "ඉදිරි 10" : "Next 10"}</button>
        <button type="button" onClick={() => setMode("twenty")} className={`rounded-full px-3 py-1.5 ${mode === "twenty" ? "bg-amber-300 text-black" : "bg-white/5"}`}>{si ? "වසර 20 (පසුගිය 10 + ඉදිරි 10)" : "20 years (past 10 + next 10)"}</button>
        {mode === "twenty" && (
          <label className="flex items-center gap-2">
            {si ? "මධ්‍ය වසර" : "Reference year"}
            <input type="number" min={birthYear} max={thisYear + 50} value={refYear}
              onChange={(e) => { const v = Number(e.target.value); if (v >= birthYear && v <= thisYear + 50) setRefYear(v); }}
              className="w-24 rounded-lg border border-white/15 bg-white/5 px-2 py-1" />
          </label>
        )}
      </div>
      {mode === "twenty" && (
        <p className="mb-4 rounded-xl border border-sky-300/20 bg-sky-300/5 p-3 text-xs text-sky-100">
          {si ? "පසුගිය වසර සඳහා: එම වසරවල සැබෑවටම සිදු වූ දේ සමඟ සසඳා බලන්න — කේන්දරය නිවැරදිදැයි (උපන් වේලාව) තහවුරු කර ගැනීමට මෙය හොඳම ක්‍රමයයි." : "For past years: compare with what really happened — this is the best way to confirm that the birth time (and so the chart) is correct."}
        </p>
      )}
      <div className="relative space-y-4 border-l-2 border-amber-300/30 pl-6">
        {years.map((y) => (
          <div key={y.year} className="glass relative p-5">
            <span className="absolute -left-[2.15rem] top-6 grid h-5 w-5 place-items-center rounded-full border-2 border-amber-300 bg-[#07051a]" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-2xl text-amber-100">
                  {y.year}
                  {mode === "twenty" && (
                    <span className={`ml-2 rounded-full px-2 py-0.5 align-middle text-xs ${y.year < thisYear ? "bg-sky-400/20 text-sky-200" : y.year === thisYear ? "bg-amber-300/30 text-amber-100" : "bg-emerald-400/20 text-emerald-200"}`}>
                      {y.year < thisYear ? (si ? "අතීතය" : "Past") : y.year === thisYear ? (si ? "මෙම වසර" : "This year") : si ? "අනාගතය" : "Future"}
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted">📅 {fd(new Date(y.year, 0, 1))} → {fd(new Date(y.year, 11, 31))}</p>
              </div>
              <p className="text-lg text-amber-300" aria-label={`${y.stars} of 5`}>{"★".repeat(y.stars)}<span className="text-white/20">{"★".repeat(5 - y.stars)}</span></p>
            </div>
            <p className="text-xs text-muted">
              {si ? "දශාව" : "Dasha"}: <span style={{ color: PLANETS[y.md].color }}>{planet(y.md)}</span> – <span style={{ color: PLANETS[y.ad].color }}>{planet(y.ad)}</span>
              {y.sadeSati && <span className="ml-2 rounded-full bg-rose-400/20 px-2 py-0.5 text-rose-200">{si ? "සාඩේ සති" : "Sade Sati"}</span>}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {y.themes.map((t) => <span key={t} className="rounded-full bg-white/5 px-2.5 py-1 text-xs"><Tx>{t}</Tx></span>)}
            </div>
            {events[y.year]?.length > 0 && (
              <div className="mt-3 rounded-xl border border-amber-300/20 bg-amber-300/5 p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">🗓 {si ? "මෙම වසරේ නිශ්චිත දින" : "Exact dates this year"}</p>
                <ul className="mt-1 space-y-1 text-sm">
                  {events[y.year].map((e) => (
                    <li key={e.date.toISOString() + e.planet}><b style={{ color: PLANETS[e.planet].color }}>{fd(e.date)}</b> — {e.text[si ? 1 : 0]}</li>
                  ))}
                </ul>
              </div>
            )}
            <ol className="mt-4 space-y-2.5">
              {y.steps.map((st) => (
                <li key={st.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">{st.label}</p>
                  <p className="mt-1 text-sm leading-relaxed"><Tx>{st.text}</Tx></p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
