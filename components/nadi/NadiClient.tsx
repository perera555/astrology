"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BirthForm, { loadSavedBirth } from "@/components/BirthForm";
import { SriLankanChart } from "@/components/Charts";
import Tx from "@/components/Tx";
import { NAKSHATRAS, PLANETS, PLANET_IDS } from "@/lib/astro/constants";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { NADI_TOPICS, THUMB_PATTERNS, buildNadiReading, favourablePeriods } from "@/lib/astro/nadi";
import { buildNadiReadingSi, explainPeriod } from "@/lib/si/nadi";
import { karmaReasonsSi } from "@/lib/si/templates";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";
import Remedies from "@/components/Remedies";
import PdfButton from "@/components/PdfButton";
import TenYearForecast from "@/components/TenYearForecast";
import { SLTimePanel } from "@/components/horoscope/HoroscopeClient";
import ForeignSettlement from "@/components/ForeignSettlement";
import NakshatraPanel from "@/components/NakshatraPanel";
import LifeEvents from "@/components/LifeEvents";
import { chartKarmaPlanets } from "@/lib/astro/remedies";
import { nadiVakyas } from "@/lib/astro/nadiVakya";
import NadiFamily from "./NadiFamily";

const fmt = (d: Date) => d.toLocaleDateString(undefined, { year: "numeric", month: "short" });

export default function NadiClient() {
  const { t, planet, nak, sign, lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  const [topic, setTopic] = useState("all");
  const [thumb, setThumb] = useState<string | null>(null);
  const [thumbImg, setThumbImg] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadSavedBirth();
    if (saved) {
      setInput(saved);
      setEditing(false);
    }
    setReady(true);
  }, []);

  const chart = useMemo(() => (input ? computeChart(input) : null), [input]);
  const kandams = useMemo(() => (chart ? (si ? buildNadiReadingSi(chart) : buildNadiReading(chart)) : []), [chart, si]);
  const vakyaMode = topic === "vakya";
  const tp = NADI_TOPICS.find((x) => x.id === topic) ?? NADI_TOPICS[0];
  const periods = useMemo(() => (chart && !vakyaMode && tp.periodPlanets(chart).length ? favourablePeriods(chart, [...new Set(tp.periodPlanets(chart))], 0, 110).filter((x) => x.end.getTime() > Date.now() - 2 * 365 * 86400000).slice(0, 12) : []), [chart, tp, vakyaMode]);
  const isLady = input?.gender === "female";
  const pattern = THUMB_PATTERNS.find((p) => p.id === thumb);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">📜</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{t("n.title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{t("n.sub")}</p>
      </div>

      {ready && (editing || !chart) && (
        <BirthForm
          submitLabel={t("form.nadi")}
          onSubmit={(b) => {
            setInput(b);
            setEditing(false);
            trackEvent("nadi");
          }}
        />
      )}

      {chart && !editing && (
        <div id="nadi-report" className="space-y-10">
          <div className="glass grid gap-6 p-6 md:grid-cols-[1fr_280px] md:items-center">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{chart.input.name}</h2>
              <p className="text-sm text-muted">
                {isLady ? "👩 " + t("form.ladies") : "👨 " + t("form.gents")} · {chart.input.date} {chart.input.time} · {chart.input.place}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-3">
                <p><span className="text-muted">{t("lagna")}:</span> {sign(chart.lagna.sign)}</p>
                <p><span className="text-muted">{t("moonSign")}:</span> {sign(chart.planets.Moon.sign)}</p>
                <p><span className="text-muted">{t("nakshatra")}:</span> {nak(chart.planets.Moon.nakshatra)}</p>
                <p><span className="text-muted">Nadi:</span> {NAKSHATRAS[chart.planets.Moon.nakshatra].nadi}</p>
                <p><span className="text-muted">Gana:</span> {NAKSHATRAS[chart.planets.Moon.nakshatra].gana}</p>
                <p><span className="text-muted">{T("Self karaka", "ආත්ම කාරකයා")}:</span> {planet(isLady ? "Venus" : "Jupiter")}</p>
              </div>
              <div className="no-print mt-5 flex flex-wrap gap-2">
                <PdfButton targetId="nadi-report" filename={`${chart.input.name} nadi reading`} />
                <button className="btn-gold text-sm" onClick={() => { setTopic("vakya"); setTimeout(() => document.getElementById("nadi-vakya")?.scrollIntoView({ behavior: "smooth" }), 50); }}>📜 {T("Nadi Vakya", "නාඩි වාක්‍ය")}</button>
                <button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {t("edit")}</button>
                <button className="btn-ghost text-sm" onClick={() => window.print()}>🖨 {t("print")}</button>
                <Link className="btn-ghost text-sm" href="/horoscope">🪐 {t("nav.horoscope")}</Link>
              </div>
            </div>
            <SriLankanChart lagnaSign={chart.lagna.sign} items={PLANET_IDS.map((id) => ({ id, sign: chart.planets[id].sign, retro: chart.planets[id].retrograde }))} />
          </div>

          <SLTimePanel chart={chart} />

          <NadiFamily chart={chart} si={si} />

          {/* Thumb impression (optional) */}
          <details className="glass p-6 no-print">
            <summary className="cursor-pointer font-display text-lg text-amber-100">👍 {T("Thumb impression (optional)", "ඇඟිලි සලකුණ (අත්‍යවශ්‍ය නැත)")} — {isLady ? T("Ladies: LEFT thumb", "කාන්තා: වම් මාපට ඇඟිල්ල") : T("Gents: RIGHT thumb", "පුරුෂ: දකුණු මාපට ඇඟිල්ල")}</summary>
            <p className="mt-3 text-sm text-muted">
              {T("In traditional Nadi (palm-leaf) reading, the thumbprint is used only to find your leaf bundle — gents give the right thumb, ladies give the left thumb.", "සාම්ප්‍රදායික නාඩි (තල් කොළ) කියවීමේදී මාපට ඇඟිලි සලකුණ භාවිත කරන්නේ ඔබේ කොළ මිටිය සොයා ගැනීමට පමණි — පිරිමි දකුණු මාපට ඇඟිල්ල, ගැහැණු වම් මාපට ඇඟිල්ල දෙති.")}
              It is not required here: all chapters below are calculated from your birth chart. If you like, upload a clear photo and choose the pattern you see.
            </p>
            <div className="mt-4 grid gap-6 md:grid-cols-[200px_1fr]">
              <label className="grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-amber-300/40 bg-black/20 text-center text-sm text-muted hover:border-amber-300">
                {thumbImg ? <img src={thumbImg} alt="Thumb" className="h-full w-full object-cover" /> : <span>📷<br />{T("Upload thumb photo", "මාපට ඇඟිල්ලේ ඡායාරූපය")}<br /><span className="text-xs">{T("(stays on your device)", "(ඔබේ උපාංගයේ පමණි)")}</span></span>}
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setThumbImg(URL.createObjectURL(f)); }} />
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                {THUMB_PATTERNS.map((p) => (
                  <button key={p.id} onClick={() => setThumb(p.id)} className={`rounded-xl border p-3 text-left text-sm transition ${thumb === p.id ? "border-amber-300 bg-amber-300/10" : "border-white/10 hover:border-white/30"}`}>
                    <b className="text-amber-100">{p.name}</b>
                    <span className="block text-xs text-muted">{T("Tamil", "දෙමළ")}: {p.tamil}</span>
                  </button>
                ))}
              </div>
            </div>
            {pattern && <p className="mt-4 rounded-xl bg-amber-300/10 p-4 text-sm"><Tx>{pattern.meaning}</Tx></p>}
          </details>

          {/* Topic */}
          <div>
            <h2 className="mb-4 font-display text-2xl text-amber-100">{t("topic.q")}</h2>
            <div className="no-print grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {NADI_TOPICS.map((x) => (
                <button key={x.id} onClick={() => setTopic(x.id)} className={`glass p-4 text-center transition hover:-translate-y-1 ${topic === x.id ? "ring-2 ring-amber-300" : ""}`}>
                  <span className="text-3xl">{x.icon}</span>
                  <span className="mt-2 block text-sm font-semibold"><Tx>{x.name}</Tx></span>
                </button>
              ))}
              <button onClick={() => setTopic("vakya")} className={`glass p-4 text-center transition hover:-translate-y-1 ${vakyaMode ? "ring-2 ring-amber-300" : ""}`}>
                <span className="text-3xl">📜</span>
                <span className="mt-2 block text-sm font-semibold">{T("Nadi Vakya (leaf sentences)", "නාඩි වාක්‍ය")}</span>
              </button>
            </div>
          </div>

          {periods.length > 0 && (
            <div className="glass p-6">
              <h3 className="font-display text-xl text-amber-100">⏳ <Tx>{tp.periodLabel}</Tx></h3>
              <p className="mt-1 text-xs text-muted">{si ? `මෙම මාතෘකාවේ කාරක ග්‍රහයින් (${[...new Set(tp.periodPlanets(chart))].map((x) => planet(x)).join(", ")}) පාලනය කරන විංශෝත්තරී අන්තර් දශා. ★ = දශා අධිපතීන් දෙදෙනාම කාරකයින් (වඩාත්ම ප්‍රබල).` : `Vimshottari sub-periods ruled by the significators of this topic (${[...new Set(tp.periodPlanets(chart))].join(", ")}). ★ = both dasha lords are significators (strongest).`}</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {periods.map((p) => (
                  <div key={p.start.toISOString()} className={`rounded-xl border px-4 py-3 text-sm ${p.strong ? "border-amber-300 bg-amber-300/10" : "border-white/10"}`}>
                    <span style={{ color: PLANETS[p.md].color }}>{planet(p.md)}</span> – <span style={{ color: PLANETS[p.ad].color }}>{planet(p.ad)}</span> {p.strong && "★"}
                    <span className="block text-xs text-muted">{fmt(p.start)} → {fmt(p.end)} · {T("age", "වයස")} {Math.floor(p.age)}</span>
                    <span className="mt-2 block text-xs leading-relaxed">💡 {explainPeriod(chart, p.md, p.ad, si)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(() => {
            if (!vakyaMode) {
              const rel = new Set(tp.periodPlanets(chart));
              const tvs = nadiVakyas(chart, si).filter((v) => rel.has(v.a) || rel.has(v.b));
              if (!tvs.length) return null;
              return (
                <div className="glass fade-up p-6">
                  <h3 className="font-display text-xl text-amber-100">📜 {T("Nadi Vakya for this topic", "මෙම මාතෘකාවට අදාළ නාඩි වාක්‍ය")} — <Tx>{tp.name}</Tx></h3>
                  <ol className="mt-4 space-y-3">
                    {tvs.map((v, i) => (
                      <li key={i} className="rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3">
                        <span className="text-xs text-amber-200">{i + 1}. <span style={{ color: PLANETS[v.a].color }}>●</span> <span style={{ color: PLANETS[v.b].color }}>●</span> {v.relation}</span>
                        <p className="mt-1 leading-relaxed">{v.text}</p>
                      </li>
                    ))}
                  </ol>
                  <button className="btn-ghost mt-4 text-sm no-print" onClick={() => setTopic("vakya")}>📜 {T("See all Nadi Vakya", "සියලු නාඩි වාක්‍ය බලන්න")}</button>
                </div>
              );
            }
            const vs = nadiVakyas(chart, si);
            return (
              <div id="nadi-vakya" className="glass fade-up p-6">
                <h3 className="font-display text-xl text-amber-100">📜 {T("Nadi Vakya — palm-leaf sentences", "නාඩි වාක්‍ය — තල් කොළ වාක්‍ය")}</h3>
                <p className="mt-1 text-sm text-muted">{T("Classical Bhrigu Nandi Nadi sentences, one for each pair of planets that is connected in your chart (same sign, 2nd, 12th, 5th, 9th or 7th).", "ඔබේ කේන්දරයේ සම්බන්ධ වී ඇති (එකම රාශිය, 2, 12, 5, 9 හෝ 7) සෑම ග්‍රහ යුගලයක් සඳහාම සම්භාව්‍ය භෘගු නන්දි නාඩි වාක්‍යය.")}</p>
                <ol className="mt-4 space-y-3">
                  {vs.map((v, i) => (
                    <li key={i} className="rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3">
                      <span className="text-xs text-amber-200">{i + 1}. <span style={{ color: PLANETS[v.a].color }}>●</span> <span style={{ color: PLANETS[v.b].color }}>●</span> {v.relation}</span>
                      <p className="mt-1 leading-relaxed">{v.text}</p>
                    </li>
                  ))}
                </ol>
                {!vs.length && <p className="mt-4 text-muted">{T("No classical planet pairs are connected in this chart.", "මෙම කේන්දරයේ සම්බන්ධ වූ සම්භාව්‍ය ග්‍රහ යුගල නැත.")}</p>}
              </div>
            );
          })()}

          <div className="space-y-5">
            {!vakyaMode && kandams.filter((k) => tp.kandams.includes(k.n)).sort((a, b) => tp.kandams.indexOf(a.n) - tp.kandams.indexOf(b.n)).map((k) => (
              <article key={k.n} className="glass fade-up overflow-hidden">
                <div className="flex items-center gap-4 border-b border-white/10 bg-gradient-to-r from-amber-300/15 to-transparent px-6 py-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-amber-300/50 font-display text-lg text-amber-200">{k.n}</span>
                  <div>
                    <h3 className="font-display text-xl text-amber-100">{T("Kandam", "කාණ්ඩය")} {k.n} — {k.title}</h3>
                    <p className="text-sm text-muted"><Tx>{k.subtitle}</Tx></p>
                  </div>
                </div>
                <div className="space-y-3 px-6 py-5 leading-relaxed">
                  {k.paragraphs.map((p, i) => <p key={i}><Tx>{p}</Tx></p>)}
                </div>
              </article>
            ))}
          </div>
          <Remedies chart={chart} planets={chartKarmaPlanets(chart).map((k) => (si ? { id: k.id, reasons: karmaReasonsSi(chart, k.id) } : k))} intro="Nadi texts say the Shanti Kandam reveals past-life karma and its remedies. These are the planets carrying karma in your leaf, with the traditional pariharam and the life changes that ease them." />
          <p className="text-center text-xs text-muted">
            {T("This Nadi-method reading applies Bhrigu Nandi Nadi rules and the traditional Kandam structure to your birth chart. Original Nadi leaf readings are performed by Nadi readers from palm-leaf manuscripts.", "මෙම නාඩි ක්‍රම කියවීම භෘගු නන්දි නාඩි නීති සහ සාම්ප්‍රදායික කාණ්ඩ ව්‍යුහය ඔබේ කේන්දරයට යොදයි. මුල් නාඩි කොළ කියවීම් නාඩි කියන්නන් විසින් තල් කොළ පොත්වලින් සිදු කරනු ලැබේ.")}
          </p>
        </div>
      )}
    </div>
  );
}
