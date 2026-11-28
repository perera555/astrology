"use client";
import { useMemo } from "react";
import Tx from "@/components/Tx";
import { PLANETS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { tenYearForecast } from "@/lib/astro/forecast";
import { useLang } from "@/lib/i18n";

export default function TenYearForecast({ chart }: { chart: Chart }) {
  const { planet, lang } = useLang();
  const si = lang === "si";
  const years = useMemo(() => tenYearForecast(chart, 10, new Date().getFullYear(), si), [chart, si]);
  return (
    <section id="forecast" className="scroll-mt-28 fade-up">
      <h2 className="mb-2 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">🔭 {si ? "ඉදිරි වසර 10 — වසරින් වසර" : "Next 10 Years — Year by Year"}</h2>
      <p className="mb-5 text-sm text-muted"><Tx>Each year combines your running Vimshottari dasha with the transits of Jupiter, Saturn and Rahu from your Moon sign.</Tx></p>
      <div className="relative space-y-4 border-l-2 border-amber-300/30 pl-6">
        {years.map((y) => (
          <div key={y.year} className="glass relative p-5">
            <span className="absolute -left-[2.15rem] top-6 grid h-5 w-5 place-items-center rounded-full border-2 border-amber-300 bg-[#07051a]" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-2xl text-amber-100">{y.year}</p>
              <p className="text-lg text-amber-300" aria-label={`${y.stars} of 5`}>{"★".repeat(y.stars)}<span className="text-white/20">{"★".repeat(5 - y.stars)}</span></p>
            </div>
            <p className="text-xs text-muted">
              {si ? "දශාව" : "Dasha"}: <span style={{ color: PLANETS[y.md].color }}>{planet(y.md)}</span> – <span style={{ color: PLANETS[y.ad].color }}>{planet(y.ad)}</span>
              {y.sadeSati && <span className="ml-2 rounded-full bg-rose-400/20 px-2 py-0.5 text-rose-200">{si ? "සාඩේ සති" : "Sade Sati"}</span>}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {y.themes.map((t) => <span key={t} className="rounded-full bg-white/5 px-2.5 py-1 text-xs"><Tx>{t}</Tx></span>)}
            </div>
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
