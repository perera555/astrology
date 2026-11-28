"use client";
import { useMemo } from "react";
import Tx from "@/components/Tx";
import { PLANETS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { foreignReading } from "@/lib/astro/foreign";
import { useLang } from "@/lib/i18n";

const fmt = (d: Date) => d.toLocaleDateString(undefined, { year: "numeric", month: "short" });

export default function ForeignSettlement({ chart }: { chart: Chart }) {
  const { planet, lang } = useLang();
  const si = lang === "si";
  const f = useMemo(() => foreignReading(chart, si), [chart, si]);
  const pct = Math.max(10, Math.min(95, Math.round((f.score / 8) * 100)));
  return (
    <section id="foreign" className="scroll-mt-28 fade-up">
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">✈️ {si ? "විදේශ ගමන් සහ PR — කුමන රටද, කවදාද" : "Foreign Travel & PR — Which Country & When"}</h2>
      <div className="glass mb-5 border-2 border-amber-300/60 bg-gradient-to-br from-amber-300/15 to-transparent p-6 text-center">
        <p className="text-sm text-muted">{si ? "🏆 ඔබට වඩාත්ම සුදුසු රට" : "🏆 Best country for you"}</p>
        <p className="mt-1 font-display text-4xl gold-text md:text-5xl">{f.best}</p>
        <p className="mx-auto mt-2 max-w-2xl text-sm">{f.bestReason}</p>
        {f.others.length > 0 && (
          <div className="mt-4">
            <p className="text-xs text-muted">{si ? "අනෙකුත් සුදුසු රටවල් (පිළිවෙළින්)" : "Other suitable countries (in order)"}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {f.others.map((c, i) => <span key={c} className="rounded-full border border-white/15 px-3 py-1 text-sm">{i + 2}. {c}</span>)}
            </div>
          </div>
        )}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="glass p-6">
          <p className="text-sm text-muted">{si ? "PR / විදේශ පදිංචිය" : "PR / settlement abroad"}</p>
          <p className="mt-1 font-display text-xl text-amber-100"><Tx>{f.verdict}</Tx></p>
          <div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-amber-300" style={{ width: `${pct}%` }} /></div>
          <ul className="mt-4 space-y-2 text-sm">
            {f.factors.map((x) => <li key={x.text}>{x.good ? "✅" : "○"} <Tx>{x.text}</Tx></li>)}
          </ul>
        </div>
        <div className="glass p-6">
          <p className="font-semibold text-amber-100">🌍 {si ? "කුමන රටද / දිශාව" : "Which country / direction"}</p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed">
            {f.countries.map((c) => <li key={c}>➤ <Tx>{c}</Tx></li>)}
          </ul>
          <p className="mt-3 text-xs text-muted"><Tx>Directions follow the traditional Vedic sign directions and are shown as seen from Sri Lanka.</Tx></p>
        </div>
      </div>
      <div className="glass mt-5 p-6">
        <p className="font-semibold text-amber-100">📅 {si ? "කවදාද — විදේශගත වීමට දොර විවර වන කාල" : "When — periods that open the door abroad"}</p>
        {f.next && (
          <p className="mt-2 text-sm">
            {si ? `ඊළඟ අවස්ථාව: ${planet(f.next.md)}–${planet(f.next.ad)} කාලය, ${fmt(f.next.start)} සිට ${fmt(f.next.end)} දක්වා (වයස ${Math.floor(f.next.age)}).` : `Next opportunity: ${f.next.md}–${f.next.ad} period, ${fmt(f.next.start)} to ${fmt(f.next.end)} (age ${Math.floor(f.next.age)}).`}
          </p>
        )}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {f.periods.map((p) => (
            <div key={p.start.toISOString()} className={`rounded-xl border px-4 py-3 text-sm ${p.strong ? "border-amber-300 bg-amber-300/10" : "border-white/10"} ${p.end < new Date() ? "opacity-50" : ""}`}>
              <span style={{ color: PLANETS[p.md].color }}>{planet(p.md)}</span> – <span style={{ color: PLANETS[p.ad].color }}>{planet(p.ad)}</span> {p.strong && "★"}
              <span className="block text-xs text-muted">{fmt(p.start)} → {fmt(p.end)} · {si ? "වයස" : "age"} {Math.floor(p.age)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
