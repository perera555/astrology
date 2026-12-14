"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { SIGN_NAMES, SIGN_SI } from "@/lib/hellenistic/engine";
import { DECANS, decanRuler, egyptianChart, type EgyptianChart } from "@/lib/egyptian/engine";
import { egyptianReading } from "@/lib/readings/egyptian";
import { useLang } from "@/lib/i18n";

const PG: Record<string, string> = { Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄", Asc: "AC", MC: "MC", Desc: "DC" };
const SG = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

function DecanWheel({ c }: { c: EgyptianChart }) {
  const ref = useRef<SVGSVGElement>(null);
  const C = 312, R1 = 295, R2 = 250, R3 = 200, R4 = 130;
  const pt = (lon: number, r: number) => { const a = Math.PI + ((lon - c.asc) * Math.PI) / 180; return [C + r * Math.cos(a), C - r * Math.sin(a)]; };
  const occupied = new Set(c.points.map((p) => p.decan));
  const pts = [...c.points].sort((a, b) => a.lon - b.lon);
  const ring: number[] = [];
  pts.forEach((p, i) => { ring[i] = i > 0 && p.lon - pts[i - 1].lon < 7 ? (ring[i - 1] + 1) % 3 : 0; });
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label="Egyptian decans" style={{ background: "#10131f", fontFamily: "'Noto Sans Symbols 2', 'Noto Sans', sans-serif" }}>
        <circle cx={C} cy={C} r={R1} fill="#1a1f33" stroke="#e8c26a" strokeWidth={2} />
        <circle cx={C} cy={C} r={R2} fill="#151a2b" stroke="#3a4266" />
        <circle cx={C} cy={C} r={R3} fill="#10131f" stroke="#3a4266" />
        <circle cx={C} cy={C} r={R4} fill="#0c0f1a" stroke="#3a4266" />
        {DECANS.map((d, i) => {
          const [x1, y1] = pt(i * 10, R3), [x2, y2] = pt(i * 10, i % 3 === 0 ? R1 : R2);
          const [tx, ty] = pt(i * 10 + 5, (R2 + R3) / 2);
          return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 3 === 0 ? "#e8c26a" : "#3a4266"} /><text x={tx} y={ty + 4} textAnchor="middle" fontSize={11} fill={occupied.has(i) ? "#fbbf24" : "#aab2d5"} fontWeight={occupied.has(i) ? 700 : 400}>{PG[decanRuler(i)]}</text></g>;
        })}
        {SG.map((g, s) => { const [x, y] = pt(s * 30 + 15, (R1 + R2) / 2); return <text key={s} x={x} y={y + 6} textAnchor="middle" fontSize={18} fill="#f5e6b8">{g}</text>; })}
        {pts.map((p, i) => { const [x, y] = pt(p.lon, R3 - 22 - ring[i] * 24); return <text key={p.id} x={x} y={y + 6} textAnchor="middle" fontSize={p.id.length > 2 && !["Sun", "Moon", "Mars", "Venus", "Mercury", "Jupiter", "Saturn"].includes(p.id) ? 11 : 19} fill={p.id === "Asc" ? "#fbbf24" : "#e5e9ff"}>{PG[p.id]}</text>; })}
        <text x={C} y={C - 12} textAnchor="middle" fontSize={15} fontWeight={700} fill="#e8c26a">{DECANS[c.points[0].decan][0]}</text>
        <text x={C} y={C + 8} textAnchor="middle" fontSize={11} fill="#e5e9ff">rising decan · {c.points[0].ruler}</text>
        <text x={C} y={C + 26} textAnchor="middle" fontSize={10} fill="#aab2d5">36 decans · face rulers</text>
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="egyptian-decans" /></div>
    </div>
  );
}

export default function EgyptianClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? egyptianChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? egyptianReading(c, now.getFullYear()) : null), [c, now]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">𓂀</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Egyptian Decans", "ඊජිප්තු දශාංශ")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The 36 decans of Egyptian star-clocks, later used by Hellenistic astrologers in Egypt as 10° divisions of the zodiac: your rising 'hour-star', the decan of every planet with its Egyptian and Greek names, and its planetary ruler.", "ඊජිප්තු තාරකා-ඔරලෝසුවල දශාංශ 36, පසුව ඊජිප්තුවේ හෙලනිස්ටික් ජ්‍යොතිෂවේදීන් රාශි චක්‍රයේ 10° කොටස් ලෙස භාවිත කළ ඒවා: ඔබේ උදා 'හෝරා-තාරකාව', ඊජිප්තු හා ග්‍රීක නම් සහිතව සෑම ග්‍රහයෙකුගේම දශාංශය හා එහි අධිපතියා.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.egyptian" submitLabel={T("Find my decans", "මගේ දශාංශ සොයන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="egyptian-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="egyptian-report" filename={`${input.name} egyptian decans`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3"><DecanWheel c={c} /></div>
            <div className="glass space-y-2 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Your decans", "ඔබේ දශාංශ")}</p>
              {c.points.map((p) => (
                <div key={p.id}>
                  <p><b>{PG[p.id]} {p.id}</b> · {T("decan", "දශාංශය")} {p.decan + 1} · <span className="text-amber-200">{DECANS[p.decan][0]}</span></p>
                  <p className="pl-5 text-xs text-muted">{T("Greek", "ග්‍රීක")} {DECANS[p.decan][1]} · {si ? SIGN_SI[Math.floor(p.decan / 3)] : SIGN_NAMES[Math.floor(p.decan / 3)]} {(p.decan % 3) * 10}–{(p.decan % 3) * 10 + 10}° · {T("ruler", "අධිපති")} {p.ruler}{p.ownFace ? ` (${T("own face", "ස්වකීය මුහුණ")})` : ""}</p>
                </div>
              ))}
            </div>
          </div>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
