"use client";
import { useMemo } from "react";
import { PLANETS, SIGNS } from "@/lib/astro/constants";
import { currentTransits, type Chart } from "@/lib/astro/engine";
import { AV_PLANETS, ashtakavarga, transitBindus } from "@/lib/astro/ashtakavarga";
import { useLang } from "@/lib/i18n";

/** Ashtakavarga: SAV by house, BAV table, and today's Jupiter/Saturn transit bindus. */
export default function AshtakavargaPanel({ chart }: { chart: Chart }) {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const av = useMemo(() => ashtakavarga(chart), [chart]);
  const tr = useMemo(() => currentTransits(new Date()), []);
  const L = chart.lagna.sign;
  const houses = Array.from({ length: 12 }, (_, h) => (L + h) % 12);
  const sName = (s: number) => (si ? SIGNS[s].sinhala : SIGNS[s].sanskrit);
  const color = (n: number) => (n >= 30 ? "#34d399" : n >= 25 ? "#e9c46a" : "#fb7185");

  return (
    <section id="ashtaka" className="scroll-mt-28 fade-up">
      <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">🔢 {si ? "අෂ්ටකවර්ගය" : "Ashtakavarga"}</h2>
      <p className="mb-4 text-sm text-muted">
        {si
          ? "සෑම භාවයකටම ග්‍රහයින් 7 සහ ලග්නය දෙන සුබ ලකුණු (බින්දු). සර්වාෂ්ටකවර්ගයේ 28ට වැඩි භාව ශක්තිමත්; 25ට අඩු භාව දුර්වලයි. මුළු එකතුව සැමවිටම 337 වේ."
          : "Benefic points (bindus) that the 7 planets and the Lagna give to each house. In Sarvashtakavarga, houses above 28 are strong and below 25 are weak. The total is always 337."}
      </p>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {houses.map((s, h) => (
          <div key={h} className="glass p-3 text-center">
            <p className="text-xs text-muted">{si ? `${h + 1} භාවය` : `House ${h + 1}`}</p>
            <p className="font-display text-2xl" style={{ color: color(av.sav[s]) }}>{av.sav[s]}</p>
            <p className="text-[10px] text-muted">{sName(s)}</p>
          </div>
        ))}
      </div>

      <div className="glass mt-4 p-4">
        <p className="text-sm font-semibold text-amber-100">{si ? "දැන් ගෝචරය — බින්දු අනුව" : "Current transits by bindus"}</p>
        <ul className="mt-2 space-y-1 text-sm">
          {(["Jupiter", "Saturn"] as const).map((p) => {
            const s = tr[p].sign;
            const b = transitBindus(av, p, s);
            return (
              <li key={p}>
                <b style={{ color: PLANETS[p].color }}>{planet(p)}</b> {si ? `${sName(s)} රාශියේ` : `in ${sName(s)}`}: {si ? "ස්වකීය බින්දු" : "own bindus"} <b>{b.own}/8</b>, SAV <b>{b.sav}</b> —{" "}
                {b.quality === "good" ? (si ? "හොඳ ප්‍රතිඵල" : "good results") : b.quality === "medium" ? (si ? "මධ්‍යස්ථ" : "average") : si ? "දුර්වල — පිළියම් ප්‍රයෝජනවත්" : "weak — remedies help"}
              </li>
            );
          })}
        </ul>
      </div>

      <details className="glass mt-4 p-4">
        <summary className="cursor-pointer text-sm font-semibold text-amber-100">{si ? "භින්නාෂ්ටකවර්ග වගුව (ග්‍රහ අනුව)" : "Bhinnashtakavarga table (per planet)"}</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-center text-xs">
            <thead>
              <tr className="text-muted"><th className="py-1 text-left">{si ? "ග්‍රහයා" : "Planet"}</th>{houses.map((_, h) => <th key={h}>{h + 1}</th>)}<th>Σ</th></tr>
            </thead>
            <tbody>
              {AV_PLANETS.map((p) => (
                <tr key={p} className="border-t border-white/10">
                  <td className="py-1 text-left" style={{ color: PLANETS[p].color }}>{planet(p)}</td>
                  {houses.map((s, h) => <td key={h} className={av.bav[p][s] >= 5 ? "text-emerald-300" : av.bav[p][s] <= 2 ? "text-rose-300" : ""}>{av.bav[p][s]}</td>)}
                  <td className="text-muted">{av.bav[p].reduce((a, b) => a + b, 0)}</td>
                </tr>
              ))}
              <tr className="border-t border-amber-300/40 font-semibold">
                <td className="py-1 text-left">SAV</td>
                {houses.map((s, h) => <td key={h} style={{ color: color(av.sav[s]) }}>{av.sav[s]}</td>)}
                <td>{av.sav.reduce((a, b) => a + b, 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
