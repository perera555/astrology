"use client";
import { useState } from "react";
import Tx from "@/components/Tx";
import { useLang } from "@/lib/i18n";
import { AREA_META, type Bi, type SystemReading as SR } from "@/lib/readings/types";

const BADGE = {
  1: { cls: "border-emerald-400/60 bg-emerald-400/10 text-emerald-200", t: ["Favourable", "සුබයි"] },
  0: { cls: "border-white/20 bg-white/5 text-ink", t: ["Mixed", "මිශ්‍රයි"] },
  [-1]: { cls: "border-rose-400/60 bg-rose-400/10 text-rose-200", t: ["Needs care", "සැලකිලිමත් වන්න"] },
} as const;

/** The detailed written reading shown on every system page (same layout everywhere). */
export default function SystemReading({ r }: { r: SR }) {
  const { lang } = useLang();
  const si = lang === "si";
  const [showWhy, setShowWhy] = useState(true);
  // Sinhala has hand-written text; other non-English languages use the translator.
  const S = ({ b }: { b: Bi }) => (si ? <>{b[1]}</> : lang === "en" ? <>{b[0]}</> : <Tx>{b[0]}</Tx>);
  const good = r.areas.filter((a) => a.score > 0);
  const care = r.areas.filter((a) => a.score < 0);

  return (
    <section className="space-y-6">
      <div className="glass border-2 border-amber-300/50 bg-gradient-to-br from-amber-300/10 to-transparent p-6">
        <h2 className="font-display text-2xl text-amber-100">📖 {si ? "සම්පූර්ණ පලාපල" : "Your full reading"} — <S b={r.name} /></h2>
        <div className="mt-3 space-y-3 leading-relaxed">
          {r.overview.map((b, i) => <p key={i}><S b={b} /></p>)}
        </div>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <p>🌟 <b>{si ? "ශක්තිමත් අංශ" : "Strong areas"}:</b> {good.length ? good.map((a) => `${AREA_META[a.area].icon} ${AREA_META[a.area].name[si ? 1 : 0]}`).join(", ") : (si ? "විශේෂයෙන් නැත" : "none stand out")}</p>
          <p>🛡 <b>{si ? "සැලකිලිමත් විය යුතු අංශ" : "Areas needing care"}:</b> {care.length ? care.map((a) => `${AREA_META[a.area].icon} ${AREA_META[a.area].name[si ? 1 : 0]}`).join(", ") : (si ? "ප්‍රබල අභියෝග නැත" : "no strong challenges")}</p>
        </div>
      </div>

      <div className="no-print flex justify-end">
        <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={showWhy} onChange={(e) => setShowWhy(e.target.checked)} /> {si ? "හේතු පෙන්වන්න" : "Show the reasons from your chart"}</label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {r.areas.map((a) => {
          const m = AREA_META[a.area];
          const bd = BADGE[a.score];
          return (
            <div key={a.area} className="glass p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-lg text-amber-100">{m.icon} {m.name[si ? 1 : 0]}</p>
                <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${bd.cls}`}>{bd.t[si ? 1 : 0]}</span>
              </div>
              <div className="mt-2 space-y-2 text-sm leading-relaxed">
                {a.text.map((b, i) => <p key={i}><S b={b} /></p>)}
              </div>
              {showWhy && a.why.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 border-t border-white/10 pl-5 pt-2 text-xs text-muted">
                  {a.why.map((b, i) => <li key={i}><S b={b} /></li>)}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {r.timing.length > 0 && (() => {
        const Item = ({ t }: { t: SR["timing"][number] }) => (
          <div className={`rounded-lg border p-3 text-sm ${t.current ? "border-amber-300 bg-amber-300/10" : t.score > 0 ? "border-emerald-400/40" : t.score < 0 ? "border-rose-400/40" : "border-white/10"}`}>
            <p className="font-semibold">{t.score > 0 ? "✅ " : t.score < 0 ? "⚠️ " : "➖ "}<S b={t.when} />{t.current && <span className="ml-2 text-xs text-amber-300">← {si ? "දැන්" : "now"}</span>}</p>
            <p className="mt-1 leading-relaxed text-ink/90"><S b={t.text} /></p>
          </div>
        );
        const past = r.timing.filter((t) => t.past);
        const rest = r.timing.filter((t) => !t.past);
        return (
          <div className="glass p-5">
            <p className="font-display text-lg text-amber-100">⏳ {si ? "කාලය — පසුගිය අවුරුදු 10, දැන් සහ ඉදිරි අවුරුදු 10" : "Timing — the past 10 years, now and the next 10 years"}</p>
            {past.length > 0 && (
              <details className="mt-3" open>
                <summary className="cursor-pointer text-sm font-semibold text-muted">⏪ {si ? "පසුගිය කාලය (ඔබට සිදු වූ දේ සමඟ සසඳා බලන්න)" : "The past (compare with what really happened to you)"}</summary>
                <div className="mt-2 space-y-2">{past.map((t, i) => <Item key={i} t={t} />)}</div>
              </details>
            )}
            <p className="mt-4 text-sm font-semibold text-muted">⏩ {si ? "දැන් සහ අනාගතය" : "Now and the future"}</p>
            <div className="mt-2 space-y-2">{rest.map((t, i) => <Item key={i} t={t} />)}</div>
          </div>
        );
      })()}

      {(r.advice.length > 0 || r.remedies.length > 0) && (
        <div className="grid gap-4 lg:grid-cols-2">
          {r.advice.length > 0 && (
            <div className="glass p-5">
              <p className="font-display text-lg text-amber-100">🧭 {si ? "උපදෙස්" : "Advice"}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">{r.advice.map((b, i) => <li key={i}><S b={b} /></li>)}</ul>
            </div>
          )}
          {r.remedies.length > 0 && (
            <div className="glass p-5">
              <p className="font-display text-lg text-amber-100">🪔 {si ? "සම්ප්‍රදායික පිළියම්" : "Traditional remedies"}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">{r.remedies.map((b, i) => <li key={i}><S b={b} /></li>)}</ul>
              <p className="mt-2 text-xs text-muted">{si ? "මේවා එම සම්ප්‍රදායේ පුරුදු වේ; වෛද්‍ය, නීති හෝ මූල්‍ය උපදෙස් වෙනුවට නොවේ." : "These are the practices of this tradition — not a replacement for medical, legal or financial advice."}</p>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-muted">ⓘ <S b={r.method} /></p>
    </section>
  );
}
