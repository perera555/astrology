"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import QuadrantWheel from "@/components/QuadrantWheel";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { SIGN_NAMES, SIGN_SI } from "@/lib/hellenistic/engine";
import { BEHENIAN, arabicChart, starLon } from "@/lib/arabic/engine";
import { arabicReading } from "@/lib/readings/arabic";
import { useLang } from "@/lib/i18n";

export default function ArabicClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? arabicChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? arabicReading(c, now.getFullYear()) : null), [c, now]);
  const sg = (s: number) => (si ? SIGN_SI[s] : SIGN_NAMES[s]);
  const pos = (lon: number) => `${sg(Math.floor(lon / 30))} ${Math.floor(lon % 30)}°${String(Math.floor(((lon % 1) * 60))).padStart(2, "0")}'`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">✨</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Arabic Astrology", "අරාබි ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The astrology of the Arabic-language scholars (8th–13th c.): al-Bīrūnī's Lot of Fortune and Lot of the Absent, and the fifteen Behenian fixed stars whose Arabic names we still use today.", "අරාබි භාෂා විද්වතුන්ගේ ජ්‍යොතිෂය (8–13 සියවස): අල්-බිරූනිගේ භාග්‍ය ලක්ෂ්‍යය සහ නොපෙනෙන දේ පිළිබඳ ලක්ෂ්‍යය, හා අදටත් අප භාවිත කරන අරාබි නම් සහිත බෙහෙනියන් ස්ථාවර තාරකා පහළොව.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.arabic" submitLabel={T("Cast the chart", "කේන්දරය සාදන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="arabic-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · {c.day ? T("day birth", "දහවල් උපත") : T("night birth", "රාත්‍රී උපත")}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="arabic-report" filename={`${input.name} arabic`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3">
              <QuadrantWheel asc={c.asc} name="arabic-chart" theme="gold"
                points={[
                  ...c.planets.map((p) => ({ id: p.id as string, lon: p.lon })),
                  { id: "Fortune", lon: c.fortune, label: "⊗", color: "#fbbf24", small: true },
                  { id: "Absent", lon: c.absent, label: "⊕", color: "#fbbf24", small: true },
                  ...BEHENIAN.map((s) => ({ id: s.id, lon: starLon(s, c.utc), label: "✶", color: s.tone > 0 ? "#86efac" : s.tone < 0 ? "#fca5a5" : "#e5e7eb", small: true })),
                ]}
                center={["⊗ Fortune · ⊕ Absent", "✶ Behenian stars", "whole-sign houses"]} />
            </div>
            <div className="glass space-y-2 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Lots (al-Bīrūnī)", "ලක්ෂ්‍ය (අල්-බිරූනි)")}</p>
              <p>⊗ {T("Fortune", "භාග්‍යය")}: <b>{pos(c.fortune)}</b> · {T("house", "භාවය")} {c.fortuneHouse} · {T("lord", "අධිපති")} {c.fortuneLord}</p>
              <p>⊕ {T("Absent (unseen & religion)", "නොපෙනෙන දේ හා ආගම")}: <b>{pos(c.absent)}</b> · {T("house", "භාවය")} {c.absentHouse} · {T("lord", "අධිපති")} {c.absentLord}</p>
              <p className="font-display pt-2 text-lg text-amber-100">✶ {T("Star contacts", "තාරකා සම්බන්ධතා")}</p>
              {c.contacts.length ? c.contacts.map((k, i) => <p key={i} className={k.star.tone > 0 ? "text-emerald-200" : k.star.tone < 0 ? "text-rose-200" : ""}>{k.point} ☌ {k.star.id} <span className="text-muted">({k.star.arabic}, {k.orb.toFixed(2)}°)</span></p>) : <p className="text-muted">{T("No close contacts with the Behenian stars.", "බෙහෙනියන් තාරකා සමඟ සමීප සම්බන්ධතා නැත.")}</p>}
            </div>
          </div>

          <section className="glass overflow-x-auto p-5">
            <p className="font-display text-lg text-amber-100">{T("The fifteen Behenian stars", "බෙහෙනියන් තාරකා පහළොව")}</p>
            <table className="mt-2 w-full text-left text-sm">
              <thead><tr className="text-muted"><th>{T("Star", "තාරකාව")}</th><th>{T("Arabic name", "අරාබි නම")}</th><th>{T("Meaning", "අර්ථය")}</th><th>{T("Position now", "දැන් ස්ථානය")}</th><th>{T("Nature (Ptolemy)", "ස්වභාවය (ටොලමි)")}</th></tr></thead>
              <tbody>{BEHENIAN.map((s) => <tr key={s.id} className="border-t border-white/10"><td className="py-1">{s.id}</td><td>{s.arabic}</td><td>{s.meaning[si ? 1 : 0]}</td><td>{pos(starLon(s, now))}</td><td>{s.nature.join(" & ")}</td></tr>)}</tbody>
            </table>
          </section>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
