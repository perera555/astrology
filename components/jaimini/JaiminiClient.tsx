"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { SouthIndianChart, type ChartItem } from "@/components/Charts";
import { PLANETS, PLANET_IDS, SIGNS } from "@/lib/astro/constants";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { KARAKAMSA_TEXT, jaimini, signAspects } from "@/lib/jaimini/engine";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { jaiminiReading } from "@/lib/readings/jaimini";

export default function JaiminiClient() {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const sName = (s: number) => (si ? SIGNS[s].sinhala : SIGNS[s].sanskrit);
  const [input, setInput] = useState<BirthInput | null>(null);
  const chart = useMemo(() => (input ? computeChart(input) : null), [input]);
  const j = useMemo(() => (chart ? jaimini(chart) : null), [chart]);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
  const now = useMemo(() => (chart ? new Date() : null), [chart]);
  const reading = useMemo(() => (chart && now ? jaiminiReading(chart, now) : null), [chart, now]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🔱</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Jaimini Astrology", "ජෛමිනි ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Sage Jaimini's system: chara karakas (moving significators), Karakamsa, Arudha padas, sign aspects and Chara Dasha — different from the Parashari (Vimshottari) method.", "ජෛමිනි මුනිවරයාගේ ක්‍රමය: චර කාරක, කාරකාංශය, ආරූඪ පද, රාශි දෘෂ්ටි සහ චර දශාව — පරාශර (විංශෝත්තරී) ක්‍රමයට වෙනස්.")}</p>
      </div>

      {!chart && <BirthForm storageKey="astro.jaimini" submitLabel={T("Read Jaimini chart", "ජෛමිනි කේන්ද්‍රය කියවන්න")} onSubmit={setInput} />}

      {chart && j && now && (
        <div id="jaimini-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{chart.input.name}</h2>
              <p className="text-xs text-muted">{chart.input.date} {chart.input.time} · {chart.input.place}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="jaimini-report" filename={`${chart.input.name} jaimini`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass p-4">
              <SouthIndianChart lagnaSign={chart.lagna.sign} items={PLANET_IDS.map((id) => ({ id, sign: chart.planets[id].sign, retro: chart.planets[id].retrograde }) as ChartItem)} title={T("Rasi", "රාශි")} tag="jaimini-rasi" />
            </div>
            <div className="glass space-y-1 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">🎯 {T("Special points", "විශේෂ ලක්ෂ්‍ය")}</p>
              <p><b>{T("Karakamsa", "කාරකාංශය")}:</b> {sName(j.karakamsa)} — {T("navamsa of the Atmakaraka", "ආත්ම කාරකයාගේ නවාංශය")}</p>
              <p><b>{T("Arudha Lagna (AL)", "ආරූඪ ලග්නය (AL)")}:</b> {sName(j.arudhaLagna)} — {T("how the world sees you, status", "ලෝකය ඔබව දකින ආකාරය, තත්ත්වය")}</p>
              <p><b>{T("Upapada (UL)", "උපපදය (UL)")}:</b> {sName(j.upapada)} — {T("marriage and spouse", "විවාහය සහ සහකරු")}</p>
              <p className="pt-2 text-xs text-muted">{T("Signs aspecting your Lagna (rashi drishti)", "ඔබේ ලග්නයට දෘෂ්ටි කරන රාශි")}: {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((s) => signAspects(s).includes(chart.lagna.sign)).map(sName).join(", ")}</p>
            </div>
          </div>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🪐 {T("Chara karakas (7-karaka scheme)", "චර කාරක (කාරක 7 ක්‍රමය)")}</p>
            <table className="mt-2 w-full text-sm">
              <tbody>
                {j.karakas.map((k) => (
                  <tr key={k.code} className="border-t border-white/10">
                    <td className="py-1.5 font-semibold text-amber-200">{k.code}</td>
                    <td>{k.name[si ? 1 : 0]}</td>
                    <td style={{ color: PLANETS[k.id].color }} className="font-semibold">{planet(k.id)}</td>
                    <td className="text-right text-muted">{k.deg.toFixed(2)}°</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🕉 {T("Planets in your Karakamsa", "ඔබේ කාරකාංශයේ ග්‍රහයින්")} ({sName(j.karakamsa)})</p>
            {j.inKarakamsa.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{T("No planet occupies the Karakamsa in the navamsa; read its lord and aspects instead.", "නවාංශයේ කාරකාංශයේ ග්‍රහයෙකු නැත; එහි අධිපතියා සහ දෘෂ්ටි බලන්න.")}</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">{j.inKarakamsa.map((p) => <li key={p}><b style={{ color: PLANETS[p].color }}>{planet(p)}</b>: {KARAKAMSA_TEXT[p][si ? 1 : 0]}</li>)}</ul>
            )}
            <p className="mt-2 text-xs text-muted">{T("Paraphrased from Brihat Parashara Hora Shastra, ch. 33.", "බෘහත් පරාශර හෝරා ශාස්ත්‍රය 33 පරිච්ඡේදයෙන් සාරාංශ කර ඇත.")}</p>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🏛 {T("Arudha padas", "ආරූඪ පද")}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs sm:grid-cols-6">
              {j.padas.map((p) => <div key={p.house} className="rounded-lg bg-white/5 p-2"><b className="text-amber-200">A{p.house}</b><br />{sName(p.sign)}</div>)}
            </div>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">⏳ {T("Chara Dasha (K. N. Rao)", "චර දශාව (කේ. එන්. රාඕ)")}</p>
            <p className="text-xs text-muted">{T(`Starts from the Lagna and runs ${j.chara.direct ? "forward (zodiacal)" : "backward"}, because the 9th sign is ${j.chara.direct ? "odd-footed" : "even-footed"}.`, `ලග්නයෙන් ආරම්භ වී ${j.chara.direct ? "ඉදිරියට" : "පසුපසට"} යයි — 9 වන රාශිය ${j.chara.direct ? "ඔජ" : "යුග්ම"} පාද නිසා.`)}</p>
            <div className="mt-3 space-y-1 text-sm">
              {j.chara.periods.map((p) => {
                const cur = p.start <= now && p.end > now;
                return (
                  <div key={p.sign} className={`flex flex-wrap justify-between gap-2 rounded-lg px-3 py-1.5 ${cur ? "bg-amber-300/15 ring-1 ring-amber-300" : "bg-white/5"}`}>
                    <span><b>{sName(p.sign)}</b> · {p.years} {T("years", "වසර")}{cur && <span className="ml-2 text-amber-200">← {T("now", "දැන්")}</span>}</span>
                    <span className="text-muted">{fmt(p.start)} → {fmt(p.end)}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {reading && <SystemReading r={reading} />}

          <p className="text-center text-xs text-muted">{T("Scorpio and Aquarius have two lords (Mars/Ketu, Saturn/Rahu); the stronger is chosen by Jaimini's rules. Antardashas of Chara Dasha are not shown yet.", "වෘශ්චික සහ කුම්භ රාශිවලට අධිපතීන් දෙදෙනෙකි (කුජ/කේතු, ශනි/රාහු); ජෛමිනි නීති අනුව බලවත් අය තෝරා ඇත. චර දශාවේ අන්තර් දශා තවම පෙන්වා නැත.")}</p>
        </div>
      )}
    </div>
  );
}
