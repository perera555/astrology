"use client";
import { useMemo } from "react";
import { PLANETS, SIGNS } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { sripatiBhava } from "@/lib/astro/bhava";
import { useLang } from "@/lib/i18n";

const dms = (lon: number, si: boolean) => {
  const s = Math.floor(lon / 30);
  const d = lon - s * 30;
  return `${si ? SIGNS[s].sinhala : SIGNS[s].sanskrit} ${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, "0")}′`;
};

/** Sripati bhava chalit: cusp table + planets that move to another bhava. */
export default function BhavaPanel({ chart }: { chart: Chart }) {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const b = useMemo(() => sripatiBhava(chart), [chart]);
  return (
    <details className="glass mt-4 p-4 text-sm">
      <summary className="cursor-pointer font-display text-lg text-amber-100">🏛 {si ? "භාව චක්‍රය (ශ්‍රීපති) — භාව මධ්‍ය සහ සන්ධි" : "Bhava chart (Sripati) — cusps and sandhis"}</summary>
      {b.shifted.length > 0 ? (
        <div className="mt-3 rounded-xl border border-amber-300/30 bg-amber-300/5 p-3">
          <p className="text-xs font-semibold text-amber-200">{si ? "භාව වෙනස් වන ග්‍රහයින්" : "Planets that change house in the bhava chart"}</p>
          <ul className="mt-1 space-y-0.5">
            {b.shifted.map((s) => (
              <li key={s.id}><b style={{ color: PLANETS[s.id].color }}>{planet(s.id)}</b>: {si ? `රාශි චක්‍රයේ ${s.rasiHouse} භාවය → භාව චක්‍රයේ ${s.bhava} භාවය` : `rasi house ${s.rasiHouse} → bhava ${s.bhava}`}</li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-muted">{si ? "භාව ප්‍රතිඵල කියවීමේදී (විශේෂයෙන් ශ්‍රී ලාංකේය සම්ප්‍රදායේ) භාව චක්‍රයේ ස්ථානය සලකා බලනු ලැබේ." : "When reading house results (especially in Sri Lankan practice) the bhava placement is considered."}</p>
        </div>
      ) : (
        <p className="mt-3 text-muted">{si ? "සියලු ග්‍රහයින් රාශි සහ භාව චක්‍ර දෙකේම එකම භාවයේ සිටී." : "Every planet is in the same house in both the rasi and bhava charts."}</p>
      )}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-xs">
          <thead><tr className="text-left text-muted"><th className="py-1 pr-3">{si ? "භාවය" : "Bhava"}</th><th className="pr-3">{si ? "ආරම්භ සන්ධිය" : "Sandhi (start)"}</th><th>{si ? "භාව මධ්‍යය" : "Madhya (cusp)"}</th></tr></thead>
          <tbody>
            {b.madhya.map((m, i) => (
              <tr key={i} className="border-t border-white/10"><td className="py-1 pr-3">{i + 1}</td><td className="pr-3">{dms(b.sandhi[i], si)}</td><td>{dms(m, si)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
