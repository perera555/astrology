"use client";
import { useEffect, useMemo, useState } from "react";
import BirthForm, { loadSavedBirth } from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import Remedies from "@/components/Remedies";
import Tilt from "@/components/Tilt";
import Tx from "@/components/Tx";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import ForeignSettlement from "@/components/ForeignSettlement";
import { ANIMALS, DAY_MASTER_TEXT, ELEMENT_PLANET, ELEMENT_TEXT, STEMS, computeEastern, yearForecast, type Element } from "@/lib/eastern/engine";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";

const EL_COLOR: Record<Element, string> = { Wood: "#22c55e", Fire: "#ef4444", Earth: "#eab308", Metal: "#e5e7eb", Water: "#38bdf8" };

export default function EasternClient() {
  const { t } = useLang();
  const [input, setInput] = useState<BirthInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const s = loadSavedBirth();
    if (s) { setInput(s); setEditing(false); }
    setReady(true);
  }, []);
  const e = useMemo(() => (input ? computeEastern(input) : null), [input]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">🐉</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">Eastern (Chinese) Horoscope</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted"><Tx>Your zodiac animal, the five elements and the Four Pillars of Destiny (BaZi) — the ancient astrology of China, Japan, Korea and Vietnam.</Tx></p>
      </div>
      {ready && (editing || !e) && <BirthForm onSubmit={(b) => { setInput(b); setEditing(false); trackEvent("horoscope"); }} />}
      {e && input && !editing && (() => {
        const A = ANIMALS[e.animal];
        const fc = yearForecast(e.animal);
        const dmKey = `${e.dayMaster.el}${e.dayMaster.yang ? "+" : "-"}`;
        const sorted = (Object.entries(e.count) as [Element, number][]).sort((a, b) => b[1] - a[1]);
        const weakest = sorted[sorted.length - 1][0];
        const strongest = sorted[0][0];
        return (
          <div id="eastern-report" className="space-y-12">
            <div className="glass grid gap-8 p-6 md:grid-cols-[260px_1fr] md:items-center">
              <Tilt>
                <div className="glass grid aspect-square place-items-center bg-gradient-to-br from-red-600/30 to-amber-500/10 text-center">
                  <div className="pop">
                    <p className="text-8xl">{A.emoji}</p>
                    <p className="mt-2 font-display text-2xl text-amber-100">{e.yearElement} {A.name}</p>
                    <p className="text-3xl text-amber-200">{STEMS[e.pillars[0].stem].zh}{A.zh}</p>
                  </div>
                </div>
              </Tilt>
              <div>
                <h2 className="font-display text-3xl gold-text">{input.name}</h2>
                <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · Chinese year {e.chineseYear} ({e.yang ? "Yang" : "Yin"})</p>
                <p className="mt-4 leading-relaxed"><Tx>{`As a ${A.name}, you are ${A.traits}`}</Tx></p>
                <p className="mt-2 text-sm text-muted">Lucky numbers & colours: {A.lucky}</p>
                <div className="no-print mt-4 flex flex-wrap gap-2">
                  <PdfButton targetId="eastern-report" filename={`${input.name} chinese horoscope`} />
                  <button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {t("edit")}</button>
                </div>
              </div>
            </div>

            <section>
              <h2 className="mb-4 font-display text-2xl text-amber-100">🏮 Four Pillars of Destiny (BaZi · 八字)</h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {e.pillars.map((p) => (
                  <div key={p.label} className={`glass p-5 text-center ${p.label === "Day" ? "ring-2 ring-amber-300/70" : ""}`}>
                    <p className="text-xs uppercase tracking-wider text-muted">{p.label} pillar{p.label === "Day" ? " · Day Master" : ""}</p>
                    <p className="mt-2 text-4xl" style={{ color: EL_COLOR[STEMS[p.stem].el] }}>{STEMS[p.stem].zh}</p>
                    <p className="text-xs text-muted">{STEMS[p.stem].py} · {STEMS[p.stem].yang ? "Yang" : "Yin"} {STEMS[p.stem].el}</p>
                    <p className="mt-2 text-4xl" style={{ color: EL_COLOR[ANIMALS[p.branch].el] }}>{ANIMALS[p.branch].zh}</p>
                    <p className="text-xs text-muted">{ANIMALS[p.branch].emoji} {ANIMALS[p.branch].name} · {ANIMALS[p.branch].el}</p>
                  </div>
                ))}
              </div>
              <div className="glass mt-4 p-5 leading-relaxed"><Tx>{DAY_MASTER_TEXT[dmKey]}</Tx></div>
            </section>

            <section className="grid gap-6 md:grid-cols-2">
              <div className="glass p-6">
                <h3 className="font-display text-xl text-amber-100">☯ Five Elements balance</h3>
                {sorted.map(([k, v]) => (
                  <div key={k} className="mt-3">
                    <div className="flex justify-between text-sm"><span style={{ color: EL_COLOR[k] }}>{k}</span><span className="text-muted">{v} / 8</span></div>
                    <div className="mt-1 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full" style={{ width: `${(v / 8) * 100}%`, background: EL_COLOR[k] }} /></div>
                  </div>
                ))}
                <p className="mt-4 text-sm"><Tx>{`${ELEMENT_TEXT[strongest]} Your weakest element is ${weakest} — strengthening it brings balance and luck.`}</Tx></p>
              </div>
              <div className="glass p-6">
                <h3 className="font-display text-xl text-amber-100">💞 Compatibility</h3>
                <p className="mt-3 text-sm text-muted">Best matches</p>
                <div className="mt-2 flex gap-3">{A.best.map((b) => <span key={b} className="rounded-xl bg-emerald-400/15 px-3 py-2 text-sm">{ANIMALS[b].emoji} {ANIMALS[b].name}</span>)}</div>
                <p className="mt-4 text-sm text-muted">Challenging match</p>
                <span className="mt-2 inline-block rounded-xl bg-rose-400/15 px-3 py-2 text-sm">{ANIMALS[A.clash].emoji} {ANIMALS[A.clash].name}</span>
                <h3 className="mt-6 font-display text-xl text-amber-100">📅 {fc.year} — Year of the {fc.yearName}</h3>
                <p className="mt-2 text-sm leading-relaxed"><Tx>{fc.text}</Tx></p>
              </div>
            </section>

            <section>
              <h2 className="mb-4 font-display text-2xl text-amber-100">🔭 Next 10 Years — Year by Year</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 10 }, (_, i) => {
                  const f = yearForecast(e.animal, new Date(Date.UTC(new Date().getFullYear() + i, 6, 1)));
                  return (
                    <div key={f.year} className="glass p-5">
                      <p className="font-display text-xl text-amber-100">{f.year} · {f.yearName}</p>
                      <p className="mt-2 text-sm leading-relaxed"><Tx>{f.text}</Tx></p>
                    </div>
                  );
                })}
              </div>
            </section>

            <ForeignSettlement chart={computeChart(input)} />

            <Remedies
              planets={[{ id: ELEMENT_PLANET[weakest], reasons: [`${weakest} is your weakest element — in Chinese astronomy ${weakest} is the planet ${ELEMENT_PLANET[weakest]}`] }]}
              intro="In Chinese metaphysics, balance of the five elements brings harmony. Strengthen your weakest element with its planet's remedies, its colour and its season."
            />
          </div>
        );
      })()}
    </div>
  );
}
