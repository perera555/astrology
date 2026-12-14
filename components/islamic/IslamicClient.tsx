"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { HIJRI_MONTHS, MANSIONS, islamicChart, type IslamicChart } from "@/lib/islamic/engine";
import { islamicReading } from "@/lib/readings/islamic";
import { useLang } from "@/lib/i18n";

const PG: Record<string, string> = { Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄" };

function MansionWheel({ c }: { c: IslamicChart }) {
  const ref = useRef<SVGSVGElement>(null);
  const C = 312, R1 = 290, R2 = 220, R3 = 120;
  // 0° Aries at the top, counter-clockwise like the sky seen facing south
  const pt = (lon: number, r: number) => { const a = ((-90 - lon) * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const step = 360 / 28;
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label="Lunar mansions" style={{ background: "#071510", fontFamily: "'Noto Sans', sans-serif" }}>
        <circle cx={C} cy={C} r={R1} fill="none" stroke="#6ee7b7" strokeWidth={2} />
        <circle cx={C} cy={C} r={R2} fill="none" stroke="#1f4a3a" />
        <circle cx={C} cy={C} r={R3} fill="#0b2018" stroke="#1f4a3a" />
        {MANSIONS.map((m, i) => {
          const [x1, y1] = pt(i * step, R3), [x2, y2] = pt(i * step, R1);
          const [tx, ty] = pt(i * step + step / 2, (R1 + R2) / 2);
          const [nx, ny] = pt(i * step + step / 2, R2 - 18);
          const on = i === c.mansion;
          return (
            <g key={i}>
              {on && <path d={`M ${pt(i * step, R3).join(" ")} L ${pt(i * step, R1).join(" ")} A ${R1} ${R1} 0 0 0 ${pt((i + 1) * step, R1).join(" ")} L ${pt((i + 1) * step, R3).join(" ")} A ${R3} ${R3} 0 0 1 ${pt(i * step, R3).join(" ")}`} fill="#34d39933" />}
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1f4a3a" />
              <text x={tx} y={ty + 5} textAnchor="middle" fontSize={14} fontWeight={on ? 700 : 400} fill={on ? "#fbbf24" : "#a7f3d0"}>{i + 1}</text>
              <text x={nx} y={ny + 3} textAnchor="middle" fontSize={7.5} fill="#86efac">{m.name.replace(/^al-|^Sa'd /, "").slice(0, 10)}</text>
            </g>
          );
        })}
        {(() => { const [x, y] = pt(c.moon, R3 + 30); return <text x={x} y={y + 8} textAnchor="middle" fontSize={24} fill="#fbbf24">☽</text>; })()}
        {(() => { const [x, y] = pt(c.sun, R3 + 30); return <text x={x} y={y + 8} textAnchor="middle" fontSize={22} fill="#fde68a">☉</text>; })()}
        <text x={C} y={C - 16} textAnchor="middle" fontSize={15} fontWeight={700} fill="#34d399">{MANSIONS[c.mansion].name}</text>
        <text x={C} y={C + 6} textAnchor="middle" fontSize={12} fill="#ecfdf5">{c.hijri.day} {HIJRI_MONTHS[c.hijri.month - 1]} {c.hijri.year} AH</text>
        {c.hour && <text x={C} y={C + 26} textAnchor="middle" fontSize={12} fill="#86efac">day {PG[c.hour.dayRuler]} · hour {PG[c.hour.hourRuler]}</text>}
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="lunar-mansions" /></div>
    </div>
  );
}

export default function IslamicClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? islamicChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? islamicReading(c, now.getFullYear()) : null), [c, now]);
  const tm = (d: Date) => d.toLocaleTimeString(si ? "si-LK" : "en-GB", { hour: "2-digit", minute: "2-digit", timeZone: input?.timezone });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🌙</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Islamic-era Astrology", "ඉස්ලාමීය යුගයේ ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The 'ilm al-nujūm of the Islamic golden age: your Hijri birth date, the planetary day and hour of your birth from true sunrise and sunset, the Moon's mansion (Picatrix) and your yearly solar revolutions.", "ඉස්ලාමීය ස්වර්ණ යුගයේ 'ඉල්ම් අල්-නුජූම්': ඔබේ හිජ්රි උපන් දිනය, සත්‍ය හිරු උදා/බැසීමෙන් ගණනය කළ උපතේ ග්‍රහ දිනය හා හෝරාව, සඳුගේ මන්දිරය (පිකාට්‍රික්ස්) සහ වාර්ෂික සූර්ය ප්‍රත්‍යාවර්තන.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.islamic" submitLabel={T("Calculate", "ගණනය කරන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="islamic-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · {c.hijri.day} {HIJRI_MONTHS[c.hijri.month - 1]} {c.hijri.year} AH</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="islamic-report" filename={`${input.name} islamic-era`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3"><MansionWheel c={c} /></div>
            <div className="glass space-y-3 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">☽ {T("Lunar mansion", "චන්ද්‍ර මන්දිරය")}</p>
              <p><b>{c.mansion + 1}. {MANSIONS[c.mansion].name}</b> ({MANSIONS[c.mansion].agrippa})</p>
              <p className="text-muted">{si ? MANSIONS[c.mansion].si : MANSIONS[c.mansion].en}</p>
              <p className="font-display pt-2 text-lg text-amber-100">⏳ {T("Planetary day & hour", "ග්‍රහ දිනය හා හෝරාව")}</p>
              {c.hour ? (
                <>
                  <p>{T("Sunrise", "හිරු උදාව")} {tm(c.hour.sunrise)} · {T("Sunset", "හිරු බැසීම")} {tm(c.hour.sunset)}</p>
                  <p>{T("Day ruler", "දින අධිපති")}: <b>{PG[c.hour.dayRuler]} {c.hour.dayRuler}</b></p>
                  <p>{T("Hour", "හෝරාව")} {c.hour.hourNo}/24 ({c.hour.isDay ? T("day", "දිවා") : T("night", "රාත්‍රී")}, {c.hour.hourLengthMin.toFixed(0)} {T("min", "මිනි.")}) — {T("ruler", "අධිපති")}: <b>{PG[c.hour.hourRuler]} {c.hour.hourRuler}</b></p>
                </>
              ) : <p className="text-muted">{T("No sunrise/sunset at this latitude on this date.", "මෙම දිනයේ මෙම අක්ෂාංශයේ හිරු උදා/බැසීම නැත.")}</p>}
            </div>
          </div>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
