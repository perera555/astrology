"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import type { BirthInput } from "@/lib/astro/engine";
import { useLang } from "@/lib/i18n";
import { P_SI, SIGN_EN, SIGN_SI, ptolemy, type P7 } from "@/lib/ptolemy";

export default function PtolemyClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const pl = (p: P7) => (si ? P_SI[p] : p);
  const sg = (i: number) => (si ? SIGN_SI[i] : SIGN_EN[i]);
  const [input, setInput] = useState<BirthInput | null>(null);
  const r = useMemo(() => (input ? ptolemy(input) : null), [input]);
  const fd = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
  const h = (n: number) => (si ? `${n} වන භාවය` : `house ${n}`);

  const Card = ({ n, title, children }: { n: string; title: string; children: React.ReactNode }) => (
    <section className="glass fade-up p-6">
      <h3 className="flex items-center gap-3 font-display text-xl text-amber-100"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-amber-300/50 text-base">{n}</span>{title}</h3>
      <div className="mt-3 space-y-2 leading-relaxed">{children}</div>
    </section>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">📖</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Ptolemy — Tetrabiblos", "ටොලමි ක්‍රමය — ටෙට්‍රාබිබ්ලෝස්")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The classical method of Claudius Ptolemy (Alexandria, 2nd century AD), the foundation of Western astrology: dignities, temperament, mind, profession, marriage, wealth, the Seven Ages of Man and annual profections.", "ක්ලෝඩියස් ටොලමිගේ (ඇලෙක්සැන්ඩ්‍රියාව, ක්‍රි.ව. 2 වන සියවස) සම්භාව්‍ය ක්‍රමය — බටහිර ජ්‍යොතිෂයේ පදනම: ග්‍රහ බලය, ස්වභාවය, මනස, රැකියාව, විවාහය, ධනය, මිනිස් ජීවිතයේ වයස් හත සහ වාර්ෂික ප්‍රොෆෙක්ෂන්.")}</p>
      </div>

      {!r && <BirthForm submitLabel={T("Read by Ptolemy", "ටොලමි ක්‍රමයට කියවන්න")} onSubmit={(b) => setInput(b)} />}

      {r && input && (
        <div id="ptolemy-report" className="space-y-6">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-6">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} {input.time} · {input.place} · {T("Ascendant", "ලග්නය")} {sg(r.ascSign)} · {r.day ? T("day chart ☀️", "දිවා කේන්දරය ☀️") : T("night chart 🌙", "රාත්‍රී කේන්දරය 🌙")}</p>
            </div>
            <div className="no-print flex gap-2"><PdfButton targetId="ptolemy-report" filename={`${input.name} ptolemy`} /><button className="btn-ghost text-sm" onClick={() => setInput(null)}>✎ {T("New reading", "අලුත් කියවීමක්")}</button></div>
          </div>

          <Card n="1" title={T("Planet strength — Ptolemy's essential dignities", "ග්‍රහ බලය — ටොලමිගේ මූලික ගෞරව")}>
            <div className="grid gap-2 sm:grid-cols-2">
              {r.dign.map((d) => (
                <div key={d.p} className={`rounded-lg border px-3 py-2 text-sm ${d.score >= 4 ? "border-emerald-400/40" : d.score < 0 ? "border-rose-400/40" : "border-white/10"}`}>
                  <b>{pl(d.p)}</b> — {sg(d.sign)}, {h(d.house)} · <b>{d.score > 0 ? "+" : ""}{d.score}</b>
                  <span className="block text-xs text-muted">{d.tags.map(L).join(" · ")}</span>
                </div>
              ))}
            </div>
            <p className="text-sm">{T(`Strongest: ${r.strongest.p} — its matters bring your best results. Weakest: ${r.weakest.p} — its matters need care.`, `වඩාත්ම බලවත්: ${pl(r.strongest.p)} — එහි කාරණා ඔබට හොඳම ප්‍රතිඵල ගෙනෙයි. වඩාත්ම දුර්වල: ${pl(r.weakest.p)} — එහි කාරණා ගැන සැලකිලිමත් වන්න.`)}</p>
          </Card>

          <Card n="2" title={T("Temperament (Tetrabiblos III.11)", "ශරීර ස්වභාවය (ටෙට්‍රාබිබ්ලෝස් III.11)")}>
            <p><b>{T("From the Ascendant", "ලග්නයෙන්")}:</b> {L(r.HUM[r.temp[0]])}.</p>
            <p><b>{T("From the Moon", "චන්ද්‍රයාගෙන්")}:</b> {L(r.HUM[r.temp[1]])}.</p>
          </Card>

          <Card n="3" title={T("Mind and emotions (III.13)", "මනස සහ හැඟීම් (III.13)")}>
            <p><b>{T(`Mind — Mercury in ${sg(r.soul.mercury.sign)}`, `මනස — බුධ ${sg(r.soul.mercury.sign)} රාශියේ`)}:</b> {L(r.soul.mercury.text)}.</p>
            {r.soul.mercury.flav.map((f) => <p key={f[0]} className="text-sm text-muted">• {L(f)}.</p>)}
            <p><b>{T(`Emotions — Moon in ${sg(r.soul.moon.sign)}`, `හැඟීම් — චන්ද්‍ර ${sg(r.soul.moon.sign)} රාශියේ`)}:</b> {L(r.soul.moon.text)}.</p>
            {r.soul.moon.flav.map((f) => <p key={f[0]} className="text-sm text-muted">• {L(f)}.</p>)}
          </Card>

          <Card n="4" title={T(`Profession (IV.4) — ruler of action: ${r.actor}`, `රැකියාව (IV.4) — ක්‍රියා අධිපති: ${pl(r.actor as P7)}`)}>
            <p>{L(r.PROF[r.actor])}.</p>
            {r.profFlav.map((f) => <p key={f[0]} className="text-sm">• {L(f)}.</p>)}
            <p className="text-xs text-muted">{T("Ptolemy takes Mercury, Venus or Mars — the one in the 10th house, or else the one rising before the Sun and nearest to it.", "ටොලමි බුධ, සිකුරු හෝ කුජ ගනී — 10 වන භාවයේ ඇති එක, නැතහොත් සූර්යයාට පෙර උදා වන සහ ඔහුට ළඟම ඇති එක.")}</p>
          </Card>

          <Card n="5" title={T(`Marriage (IV.5) — significator: ${r.sig}`, `විවාහය (IV.5) — කාරකයා: ${pl(r.sig)}`)}>
            <p className="text-xs text-muted">{T("Ptolemy judges a man's marriage from the Moon and a woman's from the Sun.", "ටොලමි පුරුෂයෙකුගේ විවාහය චන්ද්‍රයාගෙන්ද, කාන්තාවකගේ විවාහය සූර්යයාගෙන්ද විනිශ්චය කරයි.")}</p>
            {r.mar.map((m) => <p key={m[0]}>• {L(m)}</p>)}
          </Card>

          <Card n="6" title={T("Wealth — Lot of Fortune (IV.2)", "ධනය — භාග්‍ය ලක්ෂ්‍යය (Lot of Fortune, IV.2)")}>
            <p>{T(`The Lot of Fortune falls in ${sg(r.lotSign)}, ${h(r.lotHouse)}; its ruler is ${r.lotLord} (strength ${r.lotLordD.score}).`, `භාග්‍ය ලක්ෂ්‍යය ${sg(r.lotSign)} රාශියේ, ${h(r.lotHouse)}; එහි අධිපති ${pl(r.lotLord)} (බලය ${r.lotLordD.score}).`)}</p>
            <p>{r.lotLordD.score >= 4 ? T("A strong ruler — good, lasting wealth through its matters.", "බලවත් අධිපතියෙක් — එහි කාරණා හරහා හොඳ, කල් පවතින ධනය.") : r.lotLordD.score < 0 ? T("A weak ruler — money comes and goes; save carefully and avoid risky loans.", "දුර්වල අධිපතියෙක් — මුදල් එයි, යයි; ප්‍රවේශමෙන් ඉතිරි කර, අවදානම් ණයවලින් වළකින්න.") : T("A moderate ruler — steady income through your own effort.", "මධ්‍යස්ථ අධිපතියෙක් — ඔබේම උත්සාහයෙන් ස්ථාවර ආදායමක්.")}</p>
            <p className="text-sm text-muted">{T("Money comes through", "මුදල් ලැබෙන්නේ")}: {L(r.HOUSE_YEAR[r.lotHouse - 1])}.</p>
          </Card>

          <Card n="7" title={T("The Seven Ages of Man (IV.10)", "මිනිස් ජීවිතයේ වයස් හත (IV.10)")}>
            <div className="space-y-2">
              {r.ages.map((a) => (
                <p key={a.p} className={`rounded-lg border px-3 py-2 text-sm ${a.now ? "border-amber-300 bg-amber-300/10" : "border-white/10"}`}>
                  <b>{pl(a.p)}</b> · {T("age", "වයස")} {a.a}–{a.b < 120 ? a.b : "+"} ({a.from}–{a.b < 120 ? a.to : ""}) — {L(a.t)} {a.now && <b className="text-amber-200">← {T("you are here", "ඔබ දැන් මෙහි")}</b>}
                </p>
              ))}
            </div>
          </Card>

          <section className="fade-up">
            <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">🔭 {T("Next 10 years — year by year (Ptolemy's annual profections)", "ඉදිරි වසර 10 — වසරින් වසර (ටොලමිගේ වාර්ෂික ප්‍රොෆෙක්ෂන්)")}</h2>
            <p className="mb-4 text-sm text-muted">{T("In Tetrabiblos IV.10, each place in the chart moves forward one sign a year. The Ascendant shows the year's main matter and its lord; the Sun shows honour and career, the Moon the body and home, and the Lot of Fortune money.", "ටෙට්‍රාබිබ්ලෝස් IV.10 අනුව, කේන්දරයේ සෑම ස්ථානයක්ම වසරකට එක් රාශියක් ඉදිරියට යයි. ලග්නය වසරේ ප්‍රධාන කාරණය සහ එහි අධිපති පෙන්වයි; සූර්යයා ගෞරවය සහ රැකියාව, චන්ද්‍රයා ශරීරය සහ නිවස, භාග්‍ය ලක්ෂ්‍යය මුදල් පෙන්වයි.")}</p>
            <div className="space-y-4">
              {r.years.map((y, i) => (
                <article key={y.year} className={`glass p-5 ${i === 0 ? "ring-2 ring-amber-300" : ""}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl text-amber-100">{y.year}–{y.year + 1} · {T("age", "වයස")} {y.age} {i === 0 && <span className="text-sm text-amber-200">— {T("this year", "මෙම වසර")}</span>}</h3>
                    <p className="text-xs text-muted">📅 {fd(y.from)} → {fd(y.to)}</p>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm leading-relaxed">
                    <li>🌅 <b>{T("Ascendant", "ලග්නය")} → {h(y.house)} ({sg(y.ascS)})</b>: {L(r.HOUSE_YEAR[y.house - 1])}. {T(`Lord of the year: ${y.lord}`, `වසරේ අධිපති: ${pl(y.lord)}`)} ({T("strength", "බලය")} {y.lordScore}) — {y.lordScore >= 4 ? T("a strong, successful year", "බලවත්, සාර්ථක වසරක්") : y.lordScore < 0 ? T("a weak lord — expect effort and delays", "දුර්වල අධිපතියෙක් — උත්සාහය සහ ප්‍රමාද අපේක්ෂා කරන්න") : T("a moderate year", "මධ්‍යස්ථ වසරක්")}.</li>
                    <li>☀️ <b>{T("Sun (honour, career)", "සූර්යයා (ගෞරවය, රැකියාව)")} → {h(y.sunH)}</b>: {L(r.HOUSE_YEAR[y.sunH - 1])}.</li>
                    <li>🌙 <b>{T("Moon (body, home)", "චන්ද්‍රයා (ශරීරය, නිවස)")} → {h(y.moonH)}</b>: {L(r.HOUSE_YEAR[y.moonH - 1])}.</li>
                    <li>💰 <b>{T("Lot of Fortune (money)", "භාග්‍ය ලක්ෂ්‍යය (මුදල්)")} → {h(y.lotH)}</b>: {L(r.HOUSE_YEAR[y.lotH - 1])}.</li>
                    <li className="text-muted">⏳ {T(`Age ruler: ${y.ageRuler}`, `වයසේ අධිපති: ${pl(y.ageRuler)}`)}</li>
                  </ul>
                </article>
              ))}
            </div>
          </section>
          <p className="text-center text-xs text-muted">{T("Calculated with Ptolemy's rules (tropical zodiac, whole-sign houses). Ptolemy's length-of-life method is deliberately not included.", "ටොලමිගේ නීති අනුව ගණනය කර ඇත (සායන රාශි චක්‍රය, සම්පූර්ණ රාශි භාව). ආයුෂ ගණනය කිරීමේ ක්‍රමය හිතාමතාම ඇතුළත් කර නැත.")}</p>
        </div>
      )}
    </div>
  );
}
