"use client";
import { useMemo } from "react";
import Tx from "@/components/Tx";
import { PLANETS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { foreignReading } from "@/lib/astro/foreign";
import { useLang } from "@/lib/i18n";
import { explainPeriod } from "@/lib/si/nadi";
import { fineWindows } from "@/lib/astro/dashaFine";

const fmt = (d: Date) => d.toLocaleDateString(undefined, { year: "numeric", month: "short" });

export default function ForeignSettlement({ chart }: { chart: Chart }) {
  const { planet, lang } = useLang();
  const si = lang === "si";
  const f = useMemo(() => foreignReading(chart, si), [chart, si]);
  const fine = useMemo(() => fineWindows(chart, f.significators, 36).sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, 8), [chart, f.significators]);
  const fmtD = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <section id="foreign" className="scroll-mt-28 fade-up">
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">✈️ {si ? "විදේශ ගමන් සහ PR — කුමන රටද, කවදාද" : "Foreign Travel & PR — Which Country & When"}</h2>
      <div className="glass mb-5 border-2 border-amber-300/60 bg-gradient-to-br from-amber-300/15 to-transparent p-6 text-center">
        <p className="text-sm text-muted">{si ? "🏆 යෝජිත රට (දිශාව සහ ග්‍රහයා අනුව)" : "🏆 Suggested country (by direction & planet)"}</p>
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
          {(fine[0] || f.next) && (
            <div className="mt-3 rounded-xl border border-amber-300/50 bg-amber-300/10 p-3 text-sm">
              {fine[0] && (
                <p>📍 <b>{si ? "ළඟම කාලය" : "Nearest window"}:</b> <b className="font-display text-lg text-amber-200">{fine[0].start.getFullYear()}</b> — {fmtD(fine[0].start)} → {fmtD(fine[0].end)} <span className="text-xs text-muted">({planet(fine[0].md)}–{planet(fine[0].ad)}–{planet(fine[0].pd)}){fine[0].start.getTime() < Date.now() ? (si ? " · දැන් ක්‍රියාත්මකයි" : " · running now") : ""}</span></p>
              )}
              {f.next && (
                <p className="mt-1">📅 <b>{si ? "ප්‍රධාන කාලය" : "Main period"}:</b> <b className="font-display text-lg text-amber-200">{f.next.start.getFullYear()}</b> — {fmtD(f.next.start)} → {fmtD(f.next.end)} <span className="text-xs text-muted">({planet(f.next.md)}–{planet(f.next.ad)}, {si ? "වයස" : "age"} {Math.floor(f.next.age)})</span></p>
              )}
            </div>
          )}
          <ul className="mt-4 space-y-2 text-sm">
            {f.factors.map((x) => <li key={x.text}>{x.good ? "✅" : "○"} <Tx>{x.text}</Tx></li>)}
          </ul>
        </div>
        <div className="glass p-6">
          <p className="font-semibold text-amber-100">🌍 {si ? "කුමන රටද / දිශාව" : "Which country / direction"}</p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed">
            {f.countries.map((c) => <li key={c}>➤ <Tx>{c}</Tx></li>)}
          </ul>
          <p className="mt-3 text-xs text-muted">{si ? "දිශාවන් සාම්ප්‍රදායික වෛදික රාශි දිශා අනුවයි (මේෂ නැගෙනහිර, වෘෂභ දකුණ, මිථුන බටහිර, කටක උතුර). එම දිශාවේ රටවල් ශ්‍රී ලංකාවේ සිට බලා යෝජනා කර ඇත — නිශ්චිත රට පිළිබඳ පැරණි ග්‍රන්ථවල සඳහනක් නැත." : "Directions follow the traditional Vedic sign directions (Aries east, Taurus south, Gemini west, Cancer north). Countries in that direction are suggestions as seen from Sri Lanka — the classical texts do not name specific countries."}</p>
        </div>
      </div>
      {fine.length > 0 && (
        <div className="glass mt-5 border border-amber-300/50 p-6">
          <p className="font-semibold text-amber-100">📍 {si ? "ළඟම කාල — මාස අනුව (ප්‍රත්‍යන්තර දශා)" : "Nearest windows — month by month (pratyantar dasha)"}</p>
          <p className="mt-1 text-xs text-muted">{si ? `විදේශ කාරක ග්‍රහයින් (${f.significators.map((x) => planet(x)).join(", ")}) ප්‍රත්‍යන්තර දශාව පාලනය කරන කාල. ●●● = මහා, අන්තර් සහ ප්‍රත්‍යන්තර අධිපතීන් තිදෙනාම කාරකයින්.` : `Sub-sub periods ruled by the foreign significators (${f.significators.join(", ")}). ●●● = all three dasha lords are significators.`}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {fine.map((w) => (
              <div key={w.start.toISOString()} className={`rounded-xl border p-3 text-sm ${w.hits >= 2 ? "border-amber-300 bg-amber-300/10" : "border-white/10"}`}>
                <p><b className="text-amber-100">{fmtD(w.start)} → {fmtD(w.end)}</b> <span className="text-amber-300">{"●".repeat(w.hits)}</span>{w.start.getTime() < Date.now() ? <span className="ml-1 text-xs text-emerald-300">{si ? "· දැන් ක්‍රියාත්මකයි" : "· running now"}</span> : null}</p>
                <p className="text-xs text-muted">{planet(w.md)} – {planet(w.ad)} – {planet(w.pd)}</p>
                <p className="mt-1 text-[0.7rem] text-ink/80">💡 {explainPeriod(chart, w.ad, w.pd, si)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="glass mt-5 p-6">
        <p className="font-semibold text-amber-100">📅 {si ? "කවදාද — විදේශගත වීමට දොර විවර වන කාල" : "When — periods that open the door abroad"}</p>
        {f.next && (
          <p className="mt-2 text-sm">
            {si ? `ඊළඟ අවස්ථාව: ${planet(f.next.md)}–${planet(f.next.ad)} කාලය, ${fmt(f.next.start)} සිට ${fmt(f.next.end)} දක්වා (වයස ${Math.floor(f.next.age)}).` : `Next opportunity: ${f.next.md}–${f.next.ad} period, ${fmt(f.next.start)} to ${fmt(f.next.end)} (age ${Math.floor(f.next.age)}).`}
          </p>
        )}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {f.periods.map((p) => (
            <div key={p.start.toISOString()} className={`rounded-xl border px-4 py-3 text-sm ${p.strong ? "border-amber-300 bg-amber-300/10" : "border-white/10"} ${p.end < new Date() ? "opacity-70" : ""}`}>
              <span style={{ color: PLANETS[p.md].color }}>{planet(p.md)}</span> – <span style={{ color: PLANETS[p.ad].color }}>{planet(p.ad)}</span> {p.strong && "★"}
              <span className="block text-xs text-muted">{fmt(p.start)} → {fmt(p.end)} · {si ? "වයස" : "age"} {Math.floor(p.age)} {p.end < new Date() ? (si ? "· අතීත" : "· past") : p.start < new Date() ? (si ? "· දැන් ක්‍රියාත්මකයි" : "· running now") : ""}</span>
              <span className="mt-1 block text-[0.7rem] leading-relaxed text-ink/80">💡 {explainPeriod(chart, p.md, p.ad, si)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
