"use client";
import { useRef } from "react";
import { ChartDownload } from "@/components/Charts";

export const PGLYPH: Record<string, string> = { Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇", "North Node": "☊", "South Node": "☋" };
const SGLYPH = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

export interface WheelPoint { id: string; lon: number; label?: string; color?: string; small?: boolean }
interface Theme { bg: string; rim: string; line: string; inner: string; text: string; muted: string; accent: string }
const THEMES: Record<string, Theme> = {
  gold: { bg: "#120b05", rim: "#d6a756", line: "#5c4422", inner: "#1d1309", text: "#fdf0d5", muted: "#c9a56a", accent: "#fbbf24" },
  blue: { bg: "#06101f", rim: "#7dd3fc", line: "#1e3a5f", inner: "#0b1a30", text: "#e0f2fe", muted: "#93c5fd", accent: "#38bdf8" },
  green: { bg: "#06140f", rim: "#6ee7b7", line: "#1f4a3a", inner: "#0b2018", text: "#ecfdf5", muted: "#86efac", accent: "#34d399" },
  rose: { bg: "#160810", rim: "#f9a8d4", line: "#5b2142", inner: "#22101a", text: "#fdf2f8", muted: "#f0abfc", accent: "#f472b6" },
};

/** Zodiac wheel with Ascendant at 9 o'clock; optional quadrant house cusps (12 longitudes) and up to ~14 points. */
export default function QuadrantWheel({ asc, cusps, points, center, name, theme = "gold" }: { asc: number; cusps?: number[]; points: WheelPoint[]; center: string[]; name: string; theme?: keyof typeof THEMES }) {
  const ref = useRef<SVGSVGElement>(null);
  const t = THEMES[theme];
  const C = 312, R1 = 292, R2 = 250, R3 = 140;
  const ang = (lon: number) => Math.PI + ((lon - asc) * Math.PI) / 180;
  const pt = (lon: number, r: number) => [C + r * Math.cos(ang(lon)), C - r * Math.sin(ang(lon))];
  const sorted = [...points].sort((a, b) => a.lon - b.lon);
  const ring: number[] = [];
  sorted.forEach((p, i) => { ring[i] = i > 0 && p.lon - sorted[i - 1].lon < 7 ? (ring[i - 1] + 1) % 3 : 0; });
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label={name} style={{ background: t.bg, fontFamily: "'Noto Sans Symbols 2', 'Noto Sans', serif" }}>
        <circle cx={C} cy={C} r={R1} fill="none" stroke={t.rim} strokeWidth={2} />
        <circle cx={C} cy={C} r={R2} fill="none" stroke={t.line} />
        <circle cx={C} cy={C} r={R3} fill={t.inner} stroke={t.line} />
        {Array.from({ length: 12 }, (_, s) => {
          const [x1, y1] = pt(s * 30, R2), [x2, y2] = pt(s * 30, R1);
          const [tx, ty] = pt(s * 30 + 15, (R1 + R2) / 2);
          return <g key={s}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.line} /><text x={tx} y={ty + 6} textAnchor="middle" fontSize={18} fill={t.text}>{SGLYPH[s]}</text></g>;
        })}
        {(cusps ?? Array.from({ length: 12 }, (_, i) => Math.floor(asc / 30) * 30 + i * 30)).map((cu, i, arr) => {
          const [x1, y1] = pt(cu, R3), [x2, y2] = pt(cu, R2);
          const mid = cu + ((arr[(i + 1) % 12] - cu + 360) % 360) / 2;
          const [hx, hy] = pt(mid, R3 + 14);
          const angular = cusps && i % 3 === 0;
          return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={angular ? t.accent : t.line} strokeWidth={angular ? 2 : 1} /><text x={hx} y={hy + 4} textAnchor="middle" fontSize={11} fill={t.muted}>{i + 1}</text></g>;
        })}
        {sorted.map((p, i) => {
          const r = R2 - 30 - ring[i] * 30;
          const [x, y] = pt(p.lon, r);
          return (
            <g key={p.id}>
              <text x={x} y={y + 7} textAnchor="middle" fontSize={p.small ? 14 : 22} fill={p.color ?? t.text}>{p.label ?? PGLYPH[p.id] ?? p.id}</text>
              {!p.small && <text x={x} y={y + 21} textAnchor="middle" fontSize={9} fill={t.muted}>{Math.floor(p.lon % 30)}°</text>}
            </g>
          );
        })}
        {center.map((line, i) => <text key={i} x={C} y={C - 18 + i * 22} textAnchor="middle" fontSize={i === 0 ? 16 : 12} fontWeight={i === 0 ? 700 : 400} fill={i === 0 ? t.accent : t.text}>{line}</text>)}
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name={name} /></div>
    </div>
  );
}
