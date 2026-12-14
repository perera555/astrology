"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { BAB_SIGNS, GODS, babylonianChart, type BabylonianChart } from "@/lib/babylonian/engine";
import { babylonianReading } from "@/lib/readings/babylonian";
import { useLang } from "@/lib/i18n";

const PG: Record<string, string> = { Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄" };

function Tablet({ c }: { c: BabylonianChart }) {
  const ref = useRef<SVGSVGElement>(null);
  const C = 312, R1 = 290, R2 = 225, R3 = 150;
  const pt = (lon: number, r: number) => { const a = ((-90 - lon) * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const sorted = [...c.planets].sort((a, b) => a.lon - b.lon);
  const ring: number[] = [];
  sorted.forEach((p, i) => { ring[i] = i > 0 && p.lon - sorted[i - 1].lon < 8 ? (ring[i - 1] + 1) % 3 : 0; });
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label="Babylonian zodiac" style={{ background: "#2a1d10", fontFamily: "'Noto Sans', sans-serif" }}>
        <circle cx={C} cy={C} r={R1} fill="#3b2a17" stroke="#c8a165" strokeWidth={3} />
        <circle cx={C} cy={C} r={R2} fill="#33240f" stroke="#7a5c33" />
        <circle cx={C} cy={C} r={R3} fill="#2a1d10" stroke="#7a5c33" />
        {BAB_SIGNS.map((s, i) => {
          const [x1, y1] = pt(i * 30, R2), [x2, y2] = pt(i * 30, R1);
          const [tx, ty] = pt(i * 30 + 15, (R1 + R2) / 2 + 8), [ex, ey] = pt(i * 30 + 15, (R1 + R2) / 2 - 12);
          return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7a5c33" /><text x={ex} y={ey} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#f3d9a4">{s.akk.length > 12 ? s.akk.slice(0, 11) + "…" : s.akk}</text><text x={tx} y={ty} textAnchor="middle" fontSize={8.5} fill="#d6b98a">{s.en.replace(/^the /, "")}</text></g>;
        })}
        {sorted.map((p, i) => {
          const [x, y] = pt(p.lon, R2 - 28 - ring[i] * 30);
          return <g key={p.id} opacity={p.visible ? 1 : 0.45}><text x={x} y={y + 7} textAnchor="middle" fontSize={22} fill={GODS[p.id].tone > 0 ? "#bbf7d0" : GODS[p.id].tone < 0 ? "#fecaca" : "#fef3c7"}>{PG[p.id]}</text><text x={x} y={y + 21} textAnchor="middle" fontSize={8.5} fill="#d6b98a">{GODS[p.id].god.split(" ")[0]}</text></g>;
        })}
        <text x={C} y={C - 14} textAnchor="middle" fontSize={16} fontWeight={700} fill="#fbbf24">Babylonian zodiac</text>
        <text x={C} y={C + 8} textAnchor="middle" fontSize={11} fill="#f3d9a4">sidereal · Huber {c.ayanamsa.toFixed(2)}°</text>
        <text x={C} y={C + 26} textAnchor="middle" fontSize={10} fill="#d6b98a">faded = hidden in the Sun's light</text>
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="babylonian-chart" /></div>
    </div>
  );
}

export default function BabylonianClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? babylonianChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? babylonianReading(c, now.getFullYear()) : null), [c, now]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🏛️</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Babylonian Astrology", "බැබිලෝනියානු ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The world's oldest horoscopes (Babylon, c. 410 BCE): the sidereal zodiac with its Akkadian sign names, the planets as stars of the gods, their visibility at birth, the micro-zodiac and eclipses. A reconstructed historical system.", "ලෝකයේ පැරණිතම කේන්දර (බැබිලෝනිය, ක්‍රි.පූ. 410 පමණ): අක්කාඩියානු රාශි නාම සහිත නාක්ෂත්‍රික රාශි චක්‍රය, දෙවිවරුන්ගේ තාරකා ලෙස ග්‍රහයින්, උපතේදී ඔවුන්ගේ දෘශ්‍යතාව, ක්ෂුද්‍ර-රාශි චක්‍රය හා ග්‍රහණ. ප්‍රතිනිර්මාණය කළ ඓතිහාසික ක්‍රමයකි.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.babylonian" submitLabel={T("Read the tablet", "පුවරුව කියවන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="babylonian-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · {T("Moon age", "සඳුගේ වයස")} {c.moonAge.toFixed(1)} {T("days", "දින")}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="babylonian-report" filename={`${input.name} babylonian`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3"><Tablet c={c} /></div>
            <div className="glass space-y-2 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Stars of the gods", "දෙවිවරුන්ගේ තාරකා")}</p>
              {c.planets.map((p) => (
                <div key={p.id} className={p.visible ? "" : "opacity-60"}>
                  <p><b>{PG[p.id]} {GODS[p.id].god}</b> · {BAB_SIGNS[p.sign].akk} {Math.floor(p.deg)}°</p>
                  <p className="pl-5 text-xs text-muted">{si ? BAB_SIGNS[p.sign].si : BAB_SIGNS[p.sign].en}{p.id !== "Sun" && p.id !== "Moon" ? ` · ${p.visible ? (p.morning ? T("morning star", "උදෑසන තාරකාව") : T("evening star", "සවස තාරකාව")) : T("invisible", "අදෘශ්‍යමාන")} (${p.elong.toFixed(0)}°)` : ""} · {T("dodecatemorion", "ක්ෂුද්‍ර රාශිය")} {BAB_SIGNS[p.dodec].akk}</p>
                </div>
              ))}
              {c.birthEclipses.length > 0 && <p className="pt-2 text-xs text-muted">🌑 {T("Eclipses ±6 months", "ග්‍රහණ ±මාස 6")}: {c.birthEclipses.map((e) => `${e.kind === "lunar" ? T("lunar", "චන්ද්‍ර") : T("solar", "සූර්ය")} ${e.date.toISOString().slice(0, 10)}`).join(", ")}</p>}
            </div>
          </div>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
