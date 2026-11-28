"use client";
import { useMemo } from "react";
import type { BirthInput } from "@/lib/astro/engine";
import { RULER_SI, W_SIGN_SI, WY, westernYears } from "@/lib/western/yearly";

export default function WesternYears({ input, si }: { input: BirthInput; si: boolean }) {
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const sg = (i: number) => (si ? W_SIGN_SI[i] : WY.SIGN_EN[i]);
  const data = useMemo(() => westernYears(input), [input]);
  const h = (n: number) => (si ? `${n} වන භාවය` : `house ${n}`);
  return (
    <section className="fade-up">
      <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">🏛 {T("Next 10 years — year by year (Greek / Western method)", "ඉදිරි වසර 10 — වසරින් වසර (ග්‍රීක / බටහිර ක්‍රමය)")}</h2>
      <p className="mb-4 text-sm text-muted">{T("Each year runs from one solar return (the moment the Sun returns to its birth degree) to the next. Three classical methods are used: ① annual profections (Hellenistic Greek), ② the solar-return Ascendant, ③ Jupiter and Saturn transits.", "සෑම වසරක්ම එක් සූර්ය ප්‍රත්‍යාගමනයක (සූර්යයා උපන් අංශකයට නැවත පැමිණෙන මොහොත) සිට ඊළඟ එක දක්වා ගණන් ගැනේ. සම්භාව්‍ය ක්‍රම තුනක්: ① වාර්ෂික ප්‍රොෆෙක්ෂන් (හෙලනිස්ටික් ග්‍රීක), ② සූර්ය ප්‍රත්‍යාගමන ලග්නය, ③ ගුරු සහ සෙනසුරු ගෝචර.")}</p>
      <div className="space-y-4">
        {data.years.map((y, i) => (
          <article key={y.from} className={`glass p-5 ${i === 0 ? "ring-2 ring-amber-300" : ""}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl text-amber-100">{T(`Age ${y.age}`, `වයස ${y.age}`)} {i === 0 && <span className="text-sm text-amber-200">— {T("this year", "මෙම වසර")}</span>}</h3>
              <p className="text-xs text-muted">☉ {y.from} → {y.to}</p>
            </div>
            <ol className="mt-3 space-y-2 text-sm leading-relaxed">
              <li>
                <b>① {T("Profection", "ප්‍රොෆෙක්ෂන්")}:</b> {T(`the year activates ${h(y.house)} (${sg(y.profSign)})`, `මෙම වසර ${h(y.house)} (${sg(y.profSign)}) සක්‍රිය කරයි`)} — {L(WY.HOUSE_YEAR[y.house - 1])}.
                <span className="block">{T(`Lord of the Year: ${y.lord}`, `වසරේ අධිපති: ${RULER_SI[y.lord]}`)} — {L(WY.RULER_YEAR[y.lord])}.</span>
              </li>
              <li><b>② {T("Solar-return Ascendant", "ප්‍රත්‍යාගමන ලග්නය")}:</b> {sg(y.srAsc)} — {T(`the year's style and approach; its theme falls in your natal ${h(((y.srAsc - data.ascSign + 12) % 12) + 1)}`, `වසරේ ස්වභාවය; එහි තේමාව ඔබේ උපන් ${h(((y.srAsc - data.ascSign + 12) % 12) + 1)} ට වැටේ`)}: {L(WY.HOUSE_YEAR[(y.srAsc - data.ascSign + 12) % 12])}.</li>
              <li><b>③ ♃ {T("Jupiter", "ගුරු")}</b> {sg(y.jSign)} · {L(WY.JUP_H)} {L(WY.HOUSE_YEAR[y.jH - 1])}. &nbsp; <b>♄ {T("Saturn", "සෙනසුරු")}</b> {sg(y.sSign)} · {L(WY.SAT_H)} {L(WY.HOUSE_YEAR[y.sH - 1])}.</li>
            </ol>
            {y.markers.length > 0 && <div className="mt-3 space-y-1">{y.markers.map((m) => <p key={m[0]} className="rounded-lg bg-amber-300/10 px-3 py-1.5 text-sm">{L(m)}</p>)}</div>}
          </article>
        ))}
      </div>
    </section>
  );
}
