"use client";
import { useMemo, useRef, useState, type MouseEvent } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import SystemReading from "@/components/SystemReading";
import { ChartDownload } from "@/components/Charts";
import { PGLYPH } from "@/components/QuadrantWheel";
import PlacePicker, { type Place } from "@/components/PlacePicker";
import type { BirthInput } from "@/lib/astro/engine";
import type { WBody } from "@/lib/western/engine";
import { CITIES, astroCartoChart, linesNear, wrap180, type AstroCartoChart } from "@/lib/astrocarto/engine";
import { LAND_PATH } from "@/lib/astrocarto/land";
import { AC_P_SI, ANGLE_TEXT, BODY_TEXT, astroCartoReading } from "@/lib/readings/astrocarto";
import { useLang } from "@/lib/i18n";

const COLOR: Record<WBody, string> = { Sun: "#fbbf24", Moon: "#e5e7eb", Mercury: "#a3e635", Venus: "#f472b6", Mars: "#ef4444", Jupiter: "#60a5fa", Saturn: "#a78bfa", Uranus: "#22d3ee", Neptune: "#2dd4bf", Pluto: "#fb923c" };
const X = (lon: number) => (lon + 180) * 2, Y = (lat: number) => (90 - lat) * 2 + 24;

/** Split a line of [lon, lat] points where it wraps around the date line. */
function segs(pts: [number, number][]) {
  const out: string[] = [];
  let cur = "";
  pts.forEach(([lo, la], i) => {
    if (i > 0 && Math.abs(lo - pts[i - 1][0]) > 180) { out.push(cur); cur = ""; }
    cur += `${cur ? "L" : "M"}${X(lo).toFixed(1)} ${Y(la).toFixed(1)}`;
  });
  if (cur) out.push(cur);
  return out;
}

function WorldMap({ c, show, home, onPick, pick }: { c: AstroCartoChart; show: Set<WBody>; home: Place; onPick: (lat: number, lon: number) => void; pick: [number, number] | null }) {
  const ref = useRef<SVGSVGElement>(null);
  const click = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 720, y = ((e.clientY - r.top) / r.height) * 384 - 24;
    if (y >= 0 && y <= 360) onPick(90 - y / 2, wrap180(x / 2 - 180));
  };
  return (
    <div>
      <svg ref={ref} viewBox="0 0 720 384" className="w-full cursor-crosshair" role="img" aria-label="Astrocartography map" onClick={click} style={{ background: "#0a1628", fontFamily: "'Noto Sans Symbols 2', 'Noto Sans', sans-serif" }}>
        <g transform="translate(0 24)"><path d={LAND_PATH} fill="#1f3a2e" stroke="#2f5a46" strokeWidth={0.5} /></g>
        {[-60, -30, 0, 30, 60].map((la) => <line key={la} x1={0} x2={720} y1={Y(la)} y2={Y(la)} stroke="#ffffff" strokeOpacity={la === 0 ? 0.18 : 0.07} />)}
        {c.lines.filter((l) => show.has(l.body)).map((l) => (
          <g key={l.body} stroke={COLOR[l.body]} fill="none" strokeWidth={1.4}>
            <line x1={X(l.mc)} x2={X(l.mc)} y1={24} y2={384} />
            <line x1={X(l.ic)} x2={X(l.ic)} y1={24} y2={384} strokeDasharray="5 4" />
            {segs(l.asc).map((d, i) => <path key={"a" + i} d={d} />)}
            {segs(l.dsc).map((d, i) => <path key={"d" + i} d={d} strokeDasharray="2 3" />)}
            <text x={X(l.mc)} y={16} textAnchor="middle" fontSize={13} fill={COLOR[l.body]} stroke="none">{PGLYPH[l.body]}</text>
            <text x={X(l.ic)} y={16} textAnchor="middle" fontSize={9} fill={COLOR[l.body]} stroke="none">{PGLYPH[l.body]}IC</text>
          </g>
        ))}
        {CITIES.map(([en, , la, lo]) => <circle key={en} cx={X(lo)} cy={Y(la)} r={1.3} fill="#cbd5e1" />)}
        <circle cx={X(c.birth.lon)} cy={Y(c.birth.lat)} r={4} fill="#fbbf24" stroke="#000" />
        <circle cx={X(home.lon)} cy={Y(home.lat)} r={4} fill="none" stroke="#fde68a" strokeWidth={2} />
        {pick && <path d={`M${X(pick[1]) - 5} ${Y(pick[0])}h10M${X(pick[1])} ${Y(pick[0]) - 5}v10`} stroke="#fff" strokeWidth={2} />}
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="astrocartography" /></div>
    </div>
  );
}

export default function AstroCartoClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [here, setHere] = useState<Place | null>(null);
  const [show, setShow] = useState<Set<WBody>>(new Set(["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"]));
  const [pick, setPick] = useState<[number, number] | null>(null);
  const c = useMemo(() => (input ? astroCartoChart(input) : null), [input]);
  const home = useMemo(() => here ?? (input ? { place: input.place, lat: input.lat, lon: input.lon, timezone: input.timezone } : null), [here, input]);
  const reading = useMemo(() => (c && home ? astroCartoReading(c, home) : null), [c, home]);
  const near = c && pick ? linesNear(c, pick[0], pick[1]) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🗺️</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Astrocartography", "ඇස්ට්‍රෝකාටෝග්‍රැෆි")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Your planet lines on the world map: where each planet was rising, culminating, setting or below you at birth — and which cities are best for career, money, love, home and study.", "ලෝක සිතියමේ ඔබේ ග්‍රහ රේඛා: උපතේදී සෑම ග්‍රහයෙක්ම උදා වෙමින්, මුදුනේ, අස්ත වෙමින් හෝ පහළින් සිටි තැන් — හා වෘත්තිය, මුදල්, ආදරය, නිවස හා අධ්‍යාපනය සඳහා හොඳම නගර.")}</p>
      </div>

      {!input && <BirthForm storageKey="astro.astrocarto" submitLabel={T("Draw my map", "මගේ සිතියම අඳින්න")} onSubmit={(b) => { setInput(b); setHere(null); setPick(null); }} />}

      {input && c && home && reading && (
        <div id="astrocarto-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="astrocarto-report" filename={`${input.name} astrocartography`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="glass p-4"><PlacePicker label={T("Where you live now", "ඔබ දැන් ජීවත් වන ස්ථානය")} value={home} onChange={setHere} /></div>

          <div className="glass space-y-3 p-3">
            <div className="no-print flex flex-wrap justify-center gap-1.5">
              {c.lines.map((l) => (
                <button key={l.body} type="button" onClick={() => setShow((s) => { const n = new Set(s); if (n.has(l.body)) n.delete(l.body); else n.add(l.body); return n; })}
                  className={`rounded-full border px-2.5 py-1 text-xs ${show.has(l.body) ? "border-white/40" : "border-white/10 opacity-40"}`} style={{ color: COLOR[l.body] }}>
                  {PGLYPH[l.body]} {si ? AC_P_SI[l.body] : l.body}
                </button>
              ))}
            </div>
            <WorldMap c={c} show={show} home={home} pick={pick} onPick={(la, lo) => setPick([la, lo])} />
            <p className="text-center text-xs text-muted">{T("Solid vertical = MC · dashed vertical = IC · solid curve = rising (ASC) · dotted curve = setting (DSC). ● birthplace · ○ where you live. Tap the map to check any place.", "ඍජු සිරස් = MC · කඩ සිරස් = IC · ඍජු වක්‍ර = උදා (ASC) · තිත් වක්‍ර = අස්ත (DSC). ● උපන් ස්ථානය · ○ ජීවත් වන තැන. ඕනෑම ස්ථානයක් බැලීමට සිතියම තට්ටු කරන්න.")}</p>
          </div>

          {pick && (
            <div className="glass p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Selected point", "තෝරාගත් ස්ථානය")} · {pick[0].toFixed(1)}°, {pick[1].toFixed(1)}°</p>
              {near.length ? near.map((n, i) => (
                <p key={i} className="mt-1"><b style={{ color: COLOR[n.body] }}>{PGLYPH[n.body]} {si ? AC_P_SI[n.body] : n.body} {n.angle}</b> · {n.km} km — {ANGLE_TEXT[n.angle][si ? 1 : 0]}; {BODY_TEXT[n.body][si ? 1 : 0]}.</p>
              )) : <p className="mt-1 text-muted">{T("No planet line within 800 km.", "කි.මී. 800 ඇතුළත ග්‍රහ රේඛා නැත.")}</p>}
            </div>
          )}

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
