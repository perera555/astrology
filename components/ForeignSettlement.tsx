"use client";
import { useMemo } from "react";
import Tx from "@/components/Tx";
import { PLANETS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { foreignReading } from "@/lib/astro/foreign";
import { useLang } from "@/lib/i18n";

const fmt = (d: Date) => d.toLocaleDateString(undefined, { year: "numeric", month: "short" });

export default function ForeignSettlement({ chart }: { chart: Chart }) {
  const { planet } = useLang();
  const f = useMemo(() => foreignReading(chart), [chart]);
  const pct = Math.max(10, Math.min(95, Math.round((f.score / 8) * 100)));
  return (
    <section id="foreign" className="scroll-mt-28 fade-up">
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">✈️ Foreign Travel & PR — Which Country & When</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="glass p-6">
          <p className="text-sm text-muted">PR / settlement abroad</p>
          <p className="mt-1 font-display text-xl text-amber-100"><Tx>{f.verdict}</Tx></p>
          <div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-amber-300" style={{ width: `${pct}%` }} /></div>
          <ul className="mt-4 space-y-2 text-sm">
            {f.factors.map((x) => <li key={x.text}>{x.good ? "✅" : "○"} <Tx>{x.text}</Tx></li>)}
          </ul>
        </div>
        <div className="glass p-6">
          <p className="font-semibold text-amber-100">🌍 Which country / direction</p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed">
            {f.countries.map((c) => <li key={c}>➤ <Tx>{c}</Tx></li>)}
          </ul>
          <p className="mt-3 text-xs text-muted"><Tx>Directions follow the traditional Vedic sign directions and are shown as seen from Sri Lanka.</Tx></p>
        </div>
      </div>
      <div className="glass mt-5 p-6">
        <p className="font-semibold text-amber-100">📅 When — periods that open the door abroad</p>
        {f.next && (
          <p className="mt-2 text-sm">
            <Tx>{`Next opportunity: ${f.next.md}–${f.next.ad} period, ${fmt(f.next.start)} to ${fmt(f.next.end)} (age ${Math.floor(f.next.age)}).`}</Tx>
          </p>
        )}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {f.periods.map((p) => (
            <div key={p.start.toISOString()} className={`rounded-xl border px-4 py-3 text-sm ${p.strong ? "border-amber-300 bg-amber-300/10" : "border-white/10"} ${p.end < new Date() ? "opacity-50" : ""}`}>
              <span style={{ color: PLANETS[p.md].color }}>{planet(p.md)}</span> – <span style={{ color: PLANETS[p.ad].color }}>{planet(p.ad)}</span> {p.strong && "★"}
              <span className="block text-xs text-muted">{fmt(p.start)} → {fmt(p.end)} · age {Math.floor(p.age)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
