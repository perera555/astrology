"use client";
import { useMemo, useState } from "react";
import { PLANETS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { lifeAnalysis } from "@/lib/astro/lifeAnalysis";
import { useLang } from "@/lib/i18n";

/** Life analysis in 20 categories, each with its factors and the dasha periods that activate it (±10 years). */
export default function LifeAnalysis({ chart }: { chart: Chart }) {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const rows = useMemo(() => lifeAnalysis(chart), [chart]);
  const [open, setOpen] = useState<string | null>(null);
  const now = new Date();
  const fd = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { timeZone: chart.input.timezone, year: "numeric", month: "short", day: "numeric" });
  const word = (n: number) => (n >= 70 ? (si ? "ඉතා හොඳයි" : "Very good") : n >= 55 ? (si ? "හොඳයි" : "Good") : n >= 40 ? (si ? "මධ්‍යස්ථ" : "Average") : si ? "උත්සාහය/පිළියම් අවශ්‍යයි" : "Needs effort / remedies");

  return (
    <section id="life" className="scroll-mt-28 fade-up">
      <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">🧭 {si ? "ජීවිත විශ්ලේෂණය — ක්ෂේත්‍ර 20" : "Life Analysis — 20 Areas"}</h2>
      <p className="mb-5 text-sm text-muted">
        {si
          ? "සෑම ක්ෂේත්‍රයකම ලකුණු ගණනය කළේ: භාවාධිපතියාගේ බලය, කාරක ග්‍රහයාගේ බලය, භාවයේ සිටින ග්‍රහයින් සහ ගුරු/සෙනසුරු දෘෂ්ටිය අනුවයි. එක් එක් හේතුව බැලීමට ක්ෂේත්‍රය ඔබන්න."
          : "Each score is computed from the house lord's strength, the karaka's strength, planets in the house and Jupiter/Saturn aspects. Tap an area to see every factor."}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map((r) => {
          const isOpen = open === r.cat.id;
          const nowP = r.periods.find((p) => p.start <= now && p.end > now);
          const next = r.periods.find((p) => p.start > now);
          return (
            <div key={r.cat.id} className="glass p-4">
              <button type="button" onClick={() => setOpen(isOpen ? null : r.cat.id)} className="w-full text-left">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-amber-100">{r.cat.icon} {r.cat.name[si ? 1 : 0]}</p>
                  <p className="text-amber-300">{"★".repeat(r.stars)}<span className="text-white/20">{"★".repeat(5 - r.stars)}</span></p>
                </div>
                <div className="mt-2 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full" style={{ width: `${r.score}%`, background: r.score >= 55 ? "#34d399" : r.score >= 40 ? "#e9c46a" : "#fb7185" }} /></div>
                <p className="mt-1 text-xs text-muted">{r.score}% · {word(r.score)}{nowP ? (si ? " · 🔥 දැන් සක්‍රීයයි" : " · 🔥 active now") : ""}</p>
              </button>
              {isOpen && (
                <div className="mt-3 space-y-2 text-sm">
                  <ul className="space-y-1">
                    {r.factors.map((f, i) => (
                      <li key={i} className={f.effect >= 0 ? "text-emerald-200" : "text-rose-200"}>{f.effect >= 0 ? "＋" : "－"} {f.text[si ? 1 : 0]}</li>
                    ))}
                  </ul>
                  <div className="rounded-xl border border-amber-300/20 bg-amber-300/5 p-2">
                    <p className="text-xs font-semibold text-amber-200">🗓 {si ? "මෙම ක්ෂේත්‍රය සක්‍රීය වන දශා කාල (පසුගිය 10 – ඉදිරි 10)" : "Dasha periods that activate this area (past 10 – next 10 years)"}</p>
                    {r.periods.length === 0 ? (
                      <p className="text-xs text-muted">{si ? "මෙම වසර 20 තුළ සෘජු දශා සක්‍රීයවීමක් නැත." : "No direct dasha activation within these 20 years."}</p>
                    ) : (
                      <ul className="mt-1 space-y-0.5 text-xs">
                        {r.periods.map((p) => (
                          <li key={p.start.toISOString()} className={p === nowP ? "font-bold text-amber-100" : p === next ? "text-emerald-200" : p.end < now ? "text-muted" : ""}>
                            <span style={{ color: PLANETS[p.lord].color }}>{planet(p.lord)}</span>–<span style={{ color: PLANETS[p.sub].color }}>{planet(p.sub)}</span>: {fd(p.start)} → {fd(p.end)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
