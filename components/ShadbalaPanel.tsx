"use client";
import { useMemo } from "react";
import { PLANETS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { shadbala } from "@/lib/astro/shadbala";
import { useLang } from "@/lib/i18n";

/** Shadbala table: six strengths in rupas, required minimum and ratio. */
export default function ShadbalaPanel({ chart }: { chart: Chart }) {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const rows = useMemo(() => shadbala(chart), [chart]);
  const r1 = (v: number) => (v / 60).toFixed(2);
  const cols: [keyof (typeof rows)[number], string, string][] = [
    ["sthana", "Sthana", "ස්ථාන"], ["dig", "Dig", "දික්"], ["kala", "Kala", "කාල"], ["chesta", "Chesta", "චේෂ්ටා"], ["naisargika", "Naisargika", "නෛසර්ගික"], ["drik", "Drik", "දෘක්"],
  ];
  return (
    <section id="shadbala" className="scroll-mt-28 fade-up">
      <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">💪 {si ? "ෂඩ්බලය (ග්‍රහ බල හය)" : "Shadbala (six-fold strength)"}</h2>
      <p className="mb-4 text-sm text-muted">
        {si
          ? "බෘහත් පරාශර හෝරා ශාස්ත්‍රය (27 පරිච්ඡේදය) අනුව රූප වලින්. අවශ්‍ය අවම ප්‍රමාණයට වඩා (අනුපාතය ≥ 1) ඇති ග්‍රහයා ශක්තිමත්ය."
          : "Per Brihat Parashara Hora Shastra (ch. 27), in rupas. A planet above its required minimum (ratio ≥ 1) is strong."}
      </p>
      <div className="glass overflow-x-auto p-4">
        <table className="w-full text-center text-sm">
          <thead>
            <tr className="text-xs text-muted">
              <th className="py-1 text-left">{si ? "ග්‍රහයා" : "Planet"}</th>
              {cols.map(([, en, s]) => <th key={en}>{si ? s : en}</th>)}
              <th>{si ? "එකතුව" : "Total"}</th><th>{si ? "අවශ්‍ය" : "Need"}</th><th>{si ? "අනුපාතය" : "Ratio"}</th>
            </tr>
          </thead>
          <tbody>
            {[...rows].sort((a, b) => b.ratio - a.ratio).map((r) => (
              <tr key={r.id} className="border-t border-white/10">
                <td className="py-1.5 text-left font-semibold" style={{ color: PLANETS[r.id].color }}>{planet(r.id)}</td>
                {cols.map(([k]) => <td key={k}>{r1(r[k] as number)}</td>)}
                <td className="font-semibold">{r.rupas.toFixed(2)}</td>
                <td className="text-muted">{(r.required / 60).toFixed(1)}</td>
                <td className={r.ratio >= 1 ? "text-emerald-300" : "text-rose-300"}>{r.ratio.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">
        {si
          ? "සටහන: අබ්ද සහ මාස බලය (සෘෂ්ටි ආරම්භයේ සිට දින ගණන අවශ්‍යයි) සහ ග්‍රහ යුද්ධ බලය මෙහි ඇතුළත් නොවේ; බුධ සුබ ග්‍රහයෙකු ලෙස ගෙන ඇත. ජ්‍යොතිෂ මෘදුකාංග අතර කුඩා වෙනස්කම් සාමාන්‍යයි."
          : "Note: Abda and Masa bala (need a creation-epoch day count) and Yuddha bala are not included; Mercury is taken as a benefic. Small differences between astrology programs are normal."}
      </p>
    </section>
  );
}
