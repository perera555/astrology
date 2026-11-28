"use client";
import { useMemo } from "react";
import { PLANETS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { ACHIEVEMENTS, monthlyCards } from "@/lib/astro/monthly";
import { useLang } from "@/lib/i18n";

export default function MonthlyCards({ chart }: { chart: Chart }) {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const cards = useMemo(() => monthlyCards(chart), [chart]);
  const mName = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { month: "long", year: "numeric" });
  const dName = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { day: "numeric", month: "short", timeZone: chart.input.timezone });
  return (
    <section id="monthly" className="scroll-mt-28 fade-up">
      <h2 className="mb-2 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">📅 {si ? "මාසික ජයග්‍රහණ කාඩ්පත් — ඉදිරි මාස 12" : "Monthly achievement cards — next 12 months"}</h2>
      <p className="mb-5 text-sm text-muted">{si ? "සෑම මාසයකම ක්‍රියාත්මක වන ප්‍රත්‍යන්තර දශා අධිපතියා ඔබේ කේන්දරයේ සිටින භාවය සහ පාලනය කරන භාව අනුව එම මාසයේ සාක්ෂාත් කර ගත හැකි දේ; හොඳම දින තාරා බලය අනුව." : "What each month favours, from the houses your running pratyantar-dasha lord occupies and rules in your chart; best dates from Tara Bala."}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <div key={c.month.toISOString()} className={`glass relative overflow-hidden p-5 ${i === 0 ? "ring-2 ring-amber-300/70" : ""}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-xl text-amber-100">{mName(c.month)}</p>
                {i === 0 && <p className="text-xs text-emerald-300">{si ? "මෙම මාසය" : "This month"}</p>}
              </div>
              <p className="text-amber-300">{"★".repeat(c.stars)}<span className="text-white/20">{"★".repeat(5 - c.stars)}</span></p>
            </div>
            <p className="mt-3 text-xs uppercase tracking-wider text-muted">{si ? "මෙම මාසයේ ඔබට සාක්ෂාත් කර ගත හැකි දේ" : "What you can achieve this month"}</p>
            <ul className="mt-1 space-y-1.5 text-sm">
              {c.areas.map((h) => (
                <li key={h}><span className="mr-1">{ACHIEVEMENTS[h - 1][0]}</span>{ACHIEVEMENTS[h - 1][si ? 2 : 1]}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">
              {si ? "දශාව" : "Dasha"}: <span style={{ color: PLANETS[c.md].color }}>{planet(c.md)}</span>–<span style={{ color: PLANETS[c.ad].color }}>{planet(c.ad)}</span>–<span style={{ color: PLANETS[c.pd].color }}>{planet(c.pd)}</span>
            </p>
            {c.bestDays.length > 0 && <p className="mt-1 text-xs">🗓 {si ? "හොඳම දින" : "Best dates"}: <b>{c.bestDays.map(dName).join(" · ")}</b></p>}
          </div>
        ))}
      </div>
    </section>
  );
}
