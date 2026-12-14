"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import { PGLYPH } from "@/components/QuadrantWheel";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { dial90, uranianChart, type UranianChart } from "@/lib/uranian/engine";
import { U_KEY, picText, uranianReading } from "@/lib/readings/uranian";
import { useLang } from "@/lib/i18n";

const GL: Record<string, string> = { ...PGLYPH, "Aries Point": "AP", MC: "MC", Asc: "AS", Node: "☊", Cupido: "Cu", Hades: "Ha", Zeus: "Ze", Kronos: "Kr", Apollon: "Ap", Admetos: "Ad", Vulkanus: "Vu", Poseidon: "Po" };
const TNP = new Set(["Cupido", "Hades", "Zeus", "Kronos", "Apollon", "Admetos", "Vulkanus", "Poseidon"]);

function Dial({ c }: { c: UranianChart }) {
  const ref = useRef<SVGSVGElement>(null);
  const C = 312, R = 270;
  // 90° dial: 0° at the top, clockwise, 4° per degree of dial
  const pt = (d: number, r: number) => { const a = ((d * 4 - 90) * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const sorted = [...c.factors].map((f) => ({ ...f, d: dial90(f.lon) })).sort((a, b) => a.d - b.d);
  const ring: number[] = [];
  sorted.forEach((f, i) => { ring[i] = i > 0 && f.d - sorted[i - 1].d < 2.5 ? (ring[i - 1] + 1) % 4 : 0; });
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label="Uranian 90 degree dial" style={{ background: "#06101f", fontFamily: "'Noto Sans Symbols 2', 'Noto Sans', sans-serif" }}>
        <circle cx={C} cy={C} r={R} fill="none" stroke="#7dd3fc" strokeWidth={2} />
        <circle cx={C} cy={C} r={R - 40} fill="none" stroke="#1e3a5f" />
        {Array.from({ length: 90 }, (_, d) => { const [x1, y1] = pt(d, R), [x2, y2] = pt(d, R - (d % 5 === 0 ? 14 : 6)); return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7dd3fc" strokeWidth={d % 22.5 === 0 ? 2 : 0.6} />; })}
        {[0, 22.5, 45, 67.5].map((d) => { const [x, y] = pt(d, R + 16); return <text key={d} x={x} y={y + 4} textAnchor="middle" fontSize={11} fill="#93c5fd">{d === 0 ? "0° ♈♋♎♑" : d === 22.5 ? "22.5" : d === 45 ? "15° ♉♌♏♒" : "67.5"}</text>; })}
        {sorted.map((f, i) => {
          const r = R - 60 - ring[i] * 34;
          const [x, y] = pt(f.d, r), [lx, ly] = pt(f.d, R - 16), [lx2, ly2] = pt(f.d, r + 14);
          const col = f.personal ? "#fbbf24" : TNP.has(f.id) ? "#c4b5fd" : "#e0f2fe";
          return <g key={f.id}><line x1={lx} y1={ly} x2={lx2} y2={ly2} stroke={col} strokeWidth={0.6} opacity={0.6} /><text x={x} y={y + 6} textAnchor="middle" fontSize={TNP.has(f.id) || f.id.length > 2 && !PGLYPH[f.id] ? 13 : 19} fill={col}>{GL[f.id]}</text></g>;
        })}
        <text x={C} y={C - 6} textAnchor="middle" fontSize={16} fontWeight={700} fill="#38bdf8">90° dial</text>
        <text x={C} y={C + 16} textAnchor="middle" fontSize={11} fill="#93c5fd">gold = personal points · violet = TNPs</text>
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="uranian-dial" /></div>
    </div>
  );
}

export default function UranianClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? uranianChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? uranianReading(c, now.getFullYear()) : null), [c, now]);
  const [all, setAll] = useState(false);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🎯</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Uranian Astrology", "යුරේනියන් ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The Hamburg School of Alfred Witte (1920s): the 90° dial, midpoints, planetary pictures, personal points, solar-arc directions and the eight hypothetical Trans-Neptunian Points.", "ඇල්ෆ්‍රඩ් විට්ටේගේ හැම්බර්ග් පාසල (1920 ගණන්): 90° ඩයලය, මධ්‍ය ලක්ෂ්‍ය, ග්‍රහ රූප, පුද්ගලික ලක්ෂ්‍ය, සූර්ය-චාප දිශානති සහ උපකල්පිත ට්‍රාන්ස්-නෙප්චූනියන් ලක්ෂ්‍ය අට.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.uranian" submitLabel={T("Draw the dial", "ඩයලය සාදන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="uranian-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · {T("solar arc now", "වත්මන් සූර්ය චාපය")} {c.solarArc((now.getTime() - c.birthMs) / (365.25 * 86400000)).toFixed(2)}°</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="uranian-report" filename={`${input.name} uranian`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3"><Dial c={c} /></div>
            <div className="glass space-y-1 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Factors", "සාධක")}</p>
              {c.factors.map((f) => (
                <p key={f.id} className={f.personal ? "text-amber-200" : TNP.has(f.id) ? "text-violet-200" : ""}>
                  <b>{GL[f.id]}</b> {si ? U_KEY[f.id].name : f.id}: {Math.floor(f.lon % 30)}° {["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"][Math.floor(f.lon / 30)]} · {T("dial", "ඩයලය")} {dial90(f.lon).toFixed(1)}°{TNP.has(f.id) ? " *" : ""}
                </p>
              ))}
              <p className="pt-2 text-xs text-muted">* {T("hypothetical point (Witte/Sieggrün)", "උපකල්පිත ලක්ෂ්‍යය (විට්ටේ/සීග්‍රූන්)")}</p>
            </div>
          </div>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🧩 {T("Planetary pictures (within 1°)", "ග්‍රහ රූප (1° තුළ)")} — {c.pictures.length}</p>
            <div className="mt-2 space-y-1 text-sm">
              {c.pictures.slice(0, all ? undefined : 20).map((p, i) => <p key={i} className="rounded bg-white/5 px-2 py-1">{picText(p)[si ? 1 : 0]}</p>)}
            </div>
            {c.pictures.length > 20 && <button type="button" onClick={() => setAll(!all)} className="btn-ghost no-print mt-2 text-sm">{all ? T("Show fewer", "අඩුවෙන් පෙන්වන්න") : T(`Show all ${c.pictures.length}`, `සියල්ල පෙන්වන්න (${c.pictures.length})`)}</button>}
          </section>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
