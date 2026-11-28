"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BirthForm, { loadSavedBirth } from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import Remedies from "@/components/Remedies";
import { YogiLoading } from "@/components/Yogi";
import { combinedAnalysis, type Extras } from "@/lib/combined";
import type { BirthInput } from "@/lib/astro/engine";
import { useLang } from "@/lib/i18n";
import { ANIMALS } from "@/lib/eastern/engine";
import { W_SIGNS } from "@/lib/western/engine";
import { trackEvent } from "@/lib/track";

function loadExtras(): Extras {
  const read = <T,>(k: string) => { try { const r = localStorage.getItem(k); return r ? (JSON.parse(r) as T) : undefined; } catch { return undefined; } };
  return { tarot: read("astro.lastTarot"), palm: read("astro.palm") };
}

export default function CombinedClient() {
  const { lang, sign, nak, planet } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  const [extras, setExtras] = useState<Extras>({});
  const [thinking, setThinking] = useState(false);

  useEffect(() => {
    const s = loadSavedBirth();
    if (s) { setInput(s); setEditing(false); }
    setExtras(loadExtras());
    setReady(true);
  }, []);

  const r = useMemo(() => (input ? combinedAnalysis(input, extras, si) : null), [input, extras, si]);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  const RES = { strong: ["✅ Strong", "✅ ශක්තිමත්"], mixed: ["➖ Mixed", "➖ මිශ්‍ර"], challenging: ["⚠️ Needs care", "⚠️ සැලකිලිමත් විය යුතුයි"] } as const;
  const icon = (n: number) => (n > 0 ? "✅" : n < 0 ? "⚠️" : "➖");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">🔱</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("All Systems Together", "සියල්ල එක්ව — සම්පූර්ණ විශ්ලේෂණය")}</h1>
        <p className="mx-auto mt-3 max-w-3xl text-muted">{T("Sri Lankan / Indian, Nadi, Western, Chinese, Pakistani, numerology, tarot and palm — each system judged by its own rules, then tallied step by step into one final result.", "ශ්‍රී ලාංකේය / ඉන්දියානු, නාඩි, බටහිර, චීන, පාකිස්තාන, සංඛ්‍යා ශාස්ත්‍රය, ටැරෝ සහ අත්ල — සෑම ක්‍රමයක්ම එහිම නීති අනුව විනිශ්චය කර, පියවරෙන් පියවර එකතු කර එක් අවසාන ප්‍රතිඵලයක් ලබා දෙයි.")}</p>
      </div>

      {ready && (editing || !r) && <BirthForm submitLabel={T("Analyse everything", "සියල්ල විශ්ලේෂණය කරන්න")} onSubmit={(b) => { setInput(b); setEditing(false); setThinking(true); trackEvent("horoscope"); }} />}
      {thinking && <YogiLoading si={si} ms={3000} onDone={() => setThinking(false)} />}

      {r && input && !editing && !thinking && (
        <div id="combined-report" className="space-y-10">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="font-display text-2xl gold-text">{input.name}</p>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="combined-report" filename={si ? "සම්පූර්ණ විශ්ලේෂණය" : "combined analysis"} />
              <button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {T("Edit", "වෙනස් කරන්න")}</button>
            </div>
          </div>

          {/* STEP 1 */}
          <section>
            <h2 className="mb-3 font-display text-2xl text-amber-100">① {T("Data gathered from every system", "සෑම ක්‍රමයකින්ම එකතු කළ දත්ත")}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["🪐", T("Sri Lankan / Indian", "ශ්‍රී ලාංකේය / ඉන්දියානු"), `${T("Lagna", "ලග්නය")}: ${sign(r.facts.lagna)} · ${T("Nakshatra", "නැකත")}: ${nak(r.facts.moonNak)}`],
                ["📜", T("Nadi", "නාඩි"), T("Karaka planets and their connections", "කාරක ග්‍රහයින් සහ ඔවුන්ගේ සම්බන්ධතා")],
                ["🏛", T("Western (Greek)", "බටහිර (ග්‍රීක)"), `☉ ${W_SIGNS[r.facts.western.points[0].sign].name} · AC ${W_SIGNS[r.facts.western.ascSign].name}`],
                ["🐉", T("Chinese", "චීන"), `${r.facts.eastern.yearElement} ${ANIMALS[r.facts.eastern.animal].name}`],
                ["☪️", T("Pakistani", "පාකිස්තාන"), `Burj ${r.facts.pakistani.burj.name} (${r.facts.pakistani.burj.urdu})`],
                ["🔢", T("Numerology", "සංඛ්‍යා ශාස්ත්‍රය"), `${T("Life path", "ජීවන මාර්ගය")} ${r.facts.numerology.life} · ${T("personal year", "පුද්ගලික වසර")} ${r.facts.numerology.years[0].num}`],
                ["🃏", T("Tarot", "ටැරෝ"), extras.tarot ? T(`Last reading ${extras.tarot.date}`, `අවසාන කියවීම ${extras.tarot.date}`) : T("Not done yet", "තවම කර නැත")],
                ["✋", T("Palm", "අත්ල"), extras.palm ? T("Saved palm reading", "සුරැකි අත්ල කියවීම") : T("Not done yet", "තවම කර නැත")],
              ].map(([i, h, d]) => (
                <div key={h} className="glass p-4 text-sm"><p className="font-semibold text-amber-100">{i} {h}</p><p className="mt-1 text-muted">{d}</p></div>
              ))}
            </div>
            {(!extras.tarot || !extras.palm) && (
              <p className="mt-3 text-xs text-muted">
                {T("For an even fuller result, also do a ", "වඩාත් සම්පූර්ණ ප්‍රතිඵලයක් සඳහා ")}
                {!extras.tarot && <Link href="/tarot" className="text-amber-200 underline">{T("tarot reading", "ටැරෝ කියවීමක්")}</Link>}
                {!extras.tarot && !extras.palm && T(" and a ", " සහ ")}
                {!extras.palm && <Link href="/palm" className="text-amber-200 underline">{T("palm reading", "අත්ල කියවීමක්")}</Link>}
                {T(" on this device, then come back.", " මෙම උපාංගයේ කර නැවත පැමිණෙන්න.")}
              </p>
            )}
          </section>

          {/* STEP 2 */}
          <section>
            <h2 className="mb-3 font-display text-2xl text-amber-100">② {T("Each life area — what every system says", "සෑම ජීවිත අංශයක්ම — එක් එක් ක්‍රමය කියන දේ")}</h2>
            <div className="space-y-4">
              {r.tally.map((t) => (
                <details key={t.area.id} className="glass p-5" open>
                  <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-lg text-amber-100">{t.area.icon} {si ? t.area.si : t.area.en}</span>
                    <span className="text-sm">✅ {t.pos} · ➖ {t.neu} · ⚠️ {t.neg}</span>
                  </summary>
                  <table className="mt-3 w-full text-sm">
                    <tbody>
                      {t.rows.map((row, i) => (
                        <tr key={i} className="border-t border-white/5 align-top">
                          <td className="w-8 py-2">{icon(row.v)}</td>
                          <td className="w-48 py-2 pr-3 font-semibold">{row.system}</td>
                          <td className="py-2 text-muted">{row.why}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              ))}
            </div>
          </section>

          {/* STEP 3 */}
          <section>
            <h2 className="mb-3 font-display text-2xl text-amber-100">③ {T("The tally — final result for each area", "එකතුව — එක් එක් අංශයේ අවසාන ප්‍රතිඵලය")}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {r.tally.map((t) => (
                <div key={t.area.id} className={`glass p-5 ${t.result === "strong" ? "border-emerald-400/50" : t.result === "challenging" ? "border-rose-400/50" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-amber-100">{t.area.icon} {si ? t.area.si : t.area.en}</p>
                    <p className="text-sm font-semibold">{RES[t.result as keyof typeof RES][si ? 1 : 0]}</p>
                  </div>
                  <p className="mt-1 text-xs text-muted">{si ? `ක්‍රම ${t.rows.length}න් ${t.pos}ක් සුබයි, ${t.neg}ක් අභියෝගාත්මකයි.` : `${t.pos} of ${t.rows.length} systems positive, ${t.neg} challenging.`}</p>
                  <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="bg-emerald-400" style={{ width: `${(t.pos / Math.max(1, t.rows.length)) * 100}%` }} />
                    <div className="bg-white/30" style={{ width: `${(t.neu / Math.max(1, t.rows.length)) * 100}%` }} />
                    <div className="bg-rose-400" style={{ width: `${(t.neg / Math.max(1, t.rows.length)) * 100}%` }} />
                  </div>
                  {r.timing[t.area.id].length > 0 && (
                    <p className="mt-3 text-xs">
                      📅 {T("Best upcoming time", "ළඟම සුබ කාලය")}: {r.timing[t.area.id].map((w) => `${fmt(w.start)} → ${fmt(w.end)}`).join(" · ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* STEP 4 */}
          <section className="glass border-2 border-amber-300/60 bg-gradient-to-br from-amber-300/10 to-transparent p-6">
            <h2 className="font-display text-2xl text-amber-100">④ {T("Best result — everything combined", "හොඳම ප්‍රතිඵලය — සියල්ල එක්ව")}</h2>
            {(() => {
              const sorted = [...r.tally].sort((a, b) => (b.pos - b.neg) - (a.pos - a.neg));
              const best = sorted.filter((x) => x.result === "strong");
              const care = sorted.filter((x) => x.result === "challenging");
              const nextAll = (Object.values(r.timing).flat()).sort((a, b) => a.start.getTime() - b.start.getTime())[0];
              return (
                <div className="mt-4 space-y-3 leading-relaxed">
                  <p>🌟 <b>{T("Your strongest areas", "ඔබේ ශක්තිමත්ම අංශ")}:</b> {(best.length ? best : sorted.slice(0, 2)).map((x) => `${x.area.icon} ${si ? x.area.si : x.area.en}`).join(", ")} — {T("most systems agree these are favoured. Put your main effort here.", "බොහෝ ක්‍රම මේවා වාසිදායක බව එකඟ වේ. ඔබේ ප්‍රධාන උත්සාහය මෙහි යොදවන්න.")}</p>
                  <p>🛡 <b>{T("Areas that need care", "සැලකිලිමත් විය යුතු අංශ")}:</b> {care.length ? care.map((x) => `${x.area.icon} ${si ? x.area.si : x.area.en}`).join(", ") : T("none strongly challenged", "ප්‍රබල අභියෝග නැත")} — {T("take decisions slowly here and follow the remedies.", "මෙහි තීරණ සෙමින් ගෙන පිළියම් අනුගමනය කරන්න.")}</p>
                  {nextAll && <p>📅 <b>{T("Next important period", "ඊළඟ වැදගත් කාලය")}:</b> {fmt(nextAll.start)} → {fmt(nextAll.end)} ({planet(nextAll.md)}–{planet(nextAll.ad)}–{planet(nextAll.pd)})</p>}
                  <p>🪔 <b>{T("Main remedy", "ප්‍රධාන පිළියම")}:</b> {T(`strengthen ${r.weakest}, your weakest planet (details below).`, `ඔබේ දුර්වලම ග්‍රහයා වන ${planet(r.weakest)} ශක්තිමත් කරන්න (විස්තර පහතින්).`)}</p>
                  <p className="text-xs text-muted">{T(`How this was worked out: ${r.systems.length} systems were each judged by their own traditional rules; the result for each area is simply how many systems agree. Timings come from your Vimshottari dasha.`, `මෙය ගණනය කළ ආකාරය: ක්‍රම ${r.systems.length}ක් එක් එක් ක්‍රමයේම සාම්ප්‍රදායික නීති අනුව විනිශ්චය කර, එක් එක් අංශයේ ප්‍රතිඵලය ලෙස දක්වන්නේ එකඟ වන ක්‍රම ගණනයි. කාල නිර්ණය ඔබේ විංශෝත්තරී දශාවෙනි.`)}</p>
                </div>
              );
            })()}
          </section>

          <Remedies planets={[{ id: r.weakest, reasons: [si ? "සියලු ක්‍රම අනුව ඔබේ දුර්වලම ග්‍රහයා" : "your weakest planet across the analysis"] }]} />
        </div>
      )}
    </div>
  );
}
