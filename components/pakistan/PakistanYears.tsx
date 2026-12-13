"use client";
import { useMemo, useState } from "react";
import type { BirthInput } from "@/lib/astro/engine";
import { ADAD_YEAR, FIRDAR, pakistaniYears } from "@/lib/pakistan/yearly";

export default function PakistanYears({ input, si }: { input: BirthInput; si: boolean }) {
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const [twenty, setTwenty] = useState(false);
  const data = useMemo(() => (twenty ? pakistaniYears(input, 21, new Date(), 10) : pakistaniYears(input)), [input, twenty]);
  const fd = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
  return (
    <section className="fade-up">
      <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">☪️ {twenty ? T("20 years — past 10 + next 10 (Ilm-e-Nujoom)", "වසර 20 — පසුගිය 10 + ඉදිරි 10 (ඉල්ම්-එ-නුජූම් ක්‍රමය)") : T("Next 10 years — year by year (Ilm-e-Nujoom)", "ඉදිරි වසර 10 — වසරින් වසර (ඉල්ම්-එ-නුජූම් ක්‍රමය)")}</h2>
      <div className="mb-3 flex gap-2 text-sm">
        <button type="button" onClick={() => setTwenty(false)} className={`rounded-full px-3 py-1.5 ${!twenty ? "bg-amber-300 text-black" : "bg-white/5"}`}>{T("Next 10", "ඉදිරි 10")}</button>
        <button type="button" onClick={() => setTwenty(true)} className={`rounded-full px-3 py-1.5 ${twenty ? "bg-amber-300 text-black" : "bg-white/5"}`}>{T("20 years (past 10 + next 10)", "වසර 20 (පසුගිය 10 + ඉදිරි 10)")}</button>
      </div>
      <p className="mb-4 text-sm text-muted">{T(`Three Perso-Arabic methods: ① Firdaria (فردار) — the classical time-lord periods; you were born in the ${data.day ? "day (Sun above the horizon)" : "night (Sun below the horizon)"}, so the ${data.day ? "day" : "night"} order is used. ② The Hijri year. ③ The yearly number (سال کا عدد) from Ilm-ul-Adad.`, `පර්සියානු-අරාබි ක්‍රම තුනක්: ① ෆිර්දාරියා (فردار) — සම්භාව්‍ය කාල අධිපති ක්‍රමය; ඔබ උපන්නේ ${data.day ? "දහවල් (සූර්යයා ක්ෂිතිජයට ඉහළින්)" : "රාත්‍රියේ (සූර්යයා ක්ෂිතිජයට පහළින්)"}, එබැවින් ${data.day ? "දිවා" : "රාත්‍රී"} අනුපිළිවෙළ භාවිතා වේ. ② හිජ්රි වර්ෂය. ③ ඉල්ම්-උල්-අදද් අනුව වසරේ අංකය (سال کا عدد).`)}</p>
      <div className="space-y-4">
        {data.years.map((y) => (
          <article key={y.year} className={`glass p-5 ${y.current ? "ring-2 ring-amber-300" : y.past ? "opacity-90" : ""}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl text-amber-100">{y.year}–{y.year + 1} · {T("age", "වයස")} {y.age} {y.current && <span className="text-sm text-amber-200">— {T("this year", "මෙම වසර")}</span>}{y.past && <span className="ml-2 rounded-full bg-sky-400/20 px-2 py-0.5 text-xs text-sky-200">{T("past — check against what happened", "අතීතය — සිදු වූ දේ සමඟ සසඳන්න")}</span>}</h3>
              <p className="text-xs text-muted">📅 {fd(y.from)} → {fd(y.to)} · {T("Hijri", "හිජ්රි")} {y.hijri}</p>
            </div>
            <ol className="mt-3 space-y-2 text-sm leading-relaxed">
              <li><b>① {T("Firdar", "ෆිර්දාර්")}:</b> {L(FIRDAR.FL_NAME[y.lord])}{y.sub && y.sub !== y.lord ? ` / ${L(FIRDAR.FL_NAME[y.sub])}` : ""} — {L(FIRDAR.FL_TEXT[y.lord])}{y.sub && y.sub !== y.lord ? `; ${T("with", "සමඟ")} ${L(FIRDAR.FL_TEXT[y.sub])}` : ""}.</li>
              {y.changes.map((c) => (
                <li key={c.date.toISOString()} className="rounded-lg bg-amber-300/10 px-3 py-1.5">🗓 <b>{fd(c.date)}</b> — {T("new period", "නව කාලය")}: {L(FIRDAR.FL_NAME[c.lord])}{c.sub && c.sub !== c.lord ? ` / ${L(FIRDAR.FL_NAME[c.sub])}` : ""}</li>
              ))}
              <li><b>③ {T("Year number", "වසරේ අංකය")} {y.adad}:</b> {L(ADAD_YEAR[y.adad])}.</li>
            </ol>
          </article>
        ))}
      </div>
    </section>
  );
}
