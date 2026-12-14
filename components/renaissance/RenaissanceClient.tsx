"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import QuadrantWheel, { PGLYPH } from "@/components/QuadrantWheel";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { SIGN_NAMES, SIGN_SI } from "@/lib/hellenistic/engine";
import { TEMPERAMENT, renaissanceChart } from "@/lib/renaissance/engine";
import { renaissanceReading } from "@/lib/readings/renaissance";
import { useLang } from "@/lib/i18n";

const P_SI: Record<string, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };

export default function RenaissanceClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? renaissanceChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? renaissanceReading(c, now.getFullYear()) : null), [c, now]);
  const sg = (s: number) => (si ? SIGN_SI[s] : SIGN_NAMES[s]);
  const pl = (p: string) => (si ? P_SI[p] : p);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">📜</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Renaissance Astrology", "පුනරුද ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The astrology of William Lilly (Christian Astrology, 1647) and Jean-Baptiste Morin (Astrologia Gallica, 1661): Regiomontanus houses, Lilly's table of fortitudes and debilities, the four temperaments, primary directions and solar revolutions.", "විලියම් ලිලී (1647) සහ ජීන්-බැප්ටිස්ට් මොරින් (1661)ගේ ජ්‍යොතිෂය: රෙජියොමොන්ටානස් භාව, ලිලීගේ ශක්ති-දුර්වලතා වගුව, ස්වභාව හතර, ප්‍රාථමික දිශානති සහ සූර්ය ප්‍රත්‍යාවර්තන.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.renaissance" submitLabel={T("Erect the figure", "කේන්දරය සාදන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="renaissance-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · {T("temperament", "ස්වභාවය")}: {TEMPERAMENT[c.temperament][si ? 1 : 0]}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="renaissance-report" filename={`${input.name} renaissance`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3">
              <QuadrantWheel asc={c.asc} cusps={c.cusps} name="renaissance-chart" theme="rose"
                points={c.planets.map((p) => ({ id: p.id, lon: p.lon, color: p.total >= 10 ? "#86efac" : p.total <= -10 ? "#fca5a5" : undefined }))}
                center={[TEMPERAMENT[c.temperament][0], `${SIGN_NAMES[Math.floor(c.asc / 30)]} rising`, "Regiomontanus houses"]} />
            </div>
            <div className="glass space-y-2 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Lilly's fortitudes & debilities", "ලිලීගේ ශක්ති හා දුර්වලතා")}</p>
              {[...c.planets].sort((a, b) => b.total - a.total).map((p) => (
                <details key={p.id} className={p.total >= 10 ? "text-emerald-200" : p.total <= -10 ? "text-rose-200" : ""}>
                  <summary className="cursor-pointer"><b>{PGLYPH[p.id]} {pl(p.id)} {p.total > 0 ? "+" : ""}{p.total}</b> · {sg(p.sign)} {Math.floor(p.deg)}° · {T("house", "භාවය")} {p.house}</summary>
                  <p className="pl-5 text-xs text-muted">{T("Essential", "මූලික")}: {p.ess.map((f) => `${f[si ? 1 : 0]} ${f[2] > 0 ? "+" : ""}${f[2]}`).join(", ")} ({p.essScore})</p>
                  <p className="pl-5 text-xs text-muted">{T("Accidental", "අහඹු")}: {p.acc.map((f) => `${f[si ? 1 : 0]} ${f[2] > 0 ? "+" : ""}${f[2]}`).join(", ")} ({p.accScore})</p>
                </details>
              ))}
            </div>
          </div>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🌡️ {T("Temperament (the four humours)", "ස්වභාවය (හියුමර්ස් හතර)")}</p>
            <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              {c.factors.map((f, i) => <p key={i}>{f.name[si ? 1 : 0]}: <b>{f.q.join(" + ")}</b></p>)}
            </div>
            <p className="mt-2 text-sm">{T("Hot", "උණුසුම්")} {c.tally.hot} · {T("Cold", "සීතල")} {c.tally.cold} · {T("Moist", "තෙත්")} {c.tally.moist} · {T("Dry", "වියළි")} {c.tally.dry} → <b className="text-amber-200">{TEMPERAMENT[c.temperament][si ? 1 : 0]}</b></p>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">➶ {T("Primary directions to the angles (Naibod key)", "කේන්ද්‍රවලට ප්‍රාථමික දිශානති (නයිබොඩ් යතුර)")}</p>
            <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              {c.directions.filter((d) => d.age < 90).map((d) => {
                const past = d.date < now;
                return <p key={d.promissor + d.angle} className={`rounded px-2 py-1 ${past ? "bg-white/5 text-muted" : "bg-amber-300/10"} ${d.nature > 0 ? "border-l-2 border-emerald-400" : d.nature < 0 ? "border-l-2 border-rose-400" : ""}`}>{si ? d.promissorSi : d.promissor} → {d.angle === "MC" ? T("MC", "මධ්‍ය අහස") : T("Asc", "ලග්නය")} · {T("age", "වයස")} {d.age.toFixed(1)} ({d.date.getUTCFullYear()})</p>;
              })}
            </div>
          </section>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
