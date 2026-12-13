"use client";
import { useRef, useState } from "react";
import { ChartDownload } from "@/components/Charts";
import { STEM_ZH, BRANCH_ZH } from "@/lib/eastern/lunar";
import { CHANGSHENG, HUA, JU_NAME, PALACES, STARS, type ZiweiChart } from "@/lib/ziwei/engine";

// Traditional square layout: 巳午未申 across the top, 寅丑子亥 across the bottom.
const CELL: Record<number, [number, number]> = { 5: [0, 0], 6: [0, 1], 7: [0, 2], 8: [0, 3], 9: [1, 3], 10: [2, 3], 11: [3, 3], 0: [3, 2], 1: [3, 1], 2: [3, 0], 3: [2, 0], 4: [1, 0] };
const KIND_COLOR = { major: "#fbbf24", lucky: "#6ee7b7", malefic: "#fca5a5", other: "#93c5fd" } as const;
const HUA_COLOR = ["#34d399", "#60a5fa", "#c4b5fd", "#f87171"];

export default function ZiweiChartSvg({ c, variant, title, center, highlight, onSelect, selected }: {
  c: ZiweiChart;
  variant: "cn" | "vn";
  title: string;
  center: string[];
  highlight?: number | null;
  onSelect?: (b: number) => void;
  selected?: number | null;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [zoom, setZoom] = useState(false);
  const S = 156;
  const vn = variant === "vn";
  const starLabel = (id: string) => (vn ? STARS[id].vi : STARS[id].zh);
  return (
    <div>
      <div className={zoom ? "overflow-auto" : ""}>
        <svg ref={ref} viewBox="0 0 624 624" className={zoom ? "w-[200%] max-w-none" : "w-full"} role="img" aria-label={title} style={{ background: "#0b0820", fontFamily: "'Noto Sans', 'Noto Sans SC', sans-serif" }}>
          {c.palaces.map((p) => {
            const [r, col] = CELL[p.branch];
            const x = col * S, y = r * S;
            const isMing = p.branch === c.ming;
            const hl = highlight === p.branch;
            const sel = selected === p.branch;
            const majors = p.stars.filter((s) => STARS[s].kind === "major");
            const minors = p.stars.filter((s) => STARS[s].kind !== "major");
            return (
              <g key={p.branch} onClick={() => onSelect?.(p.branch)} style={{ cursor: onSelect ? "pointer" : undefined }}>
                <rect x={x + 1} y={y + 1} width={S - 2} height={S - 2} rx={6} fill={sel ? "#3b2a63" : hl ? "#2a1f4d" : "#120e2b"} stroke={isMing ? "#fbbf24" : hl ? "#a78bfa" : "#3f3a66"} strokeWidth={isMing || hl ? 2.5 : 1} />
                {majors.map((s, i) => {
                  const h = p.hua.find((hh) => hh.star === s);
                  return (
                    <g key={s}>
                      <text x={x + 8} y={y + 20 + i * 19} fontSize={vn ? 12 : 15} fontWeight={700} fill={KIND_COLOR.major}>{starLabel(s)}</text>
                      {h && <text x={x + (vn ? 82 : 46)} y={y + 20 + i * 19} fontSize={11} fontWeight={700} fill={HUA_COLOR[h.type]}>{vn ? HUA[h.type].vi.replace("Hóa ", "") : HUA[h.type].zh.slice(1)}</text>}
                    </g>
                  );
                })}
                {minors.map((s, i) => {
                  const h = p.hua.find((hh) => hh.star === s);
                  return (
                    <text key={s} x={x + 8 + (i % 2) * 72} y={y + 62 + Math.floor(i / 2) * 15} fontSize={vn ? 10 : 12} fill={KIND_COLOR[STARS[s].kind]}>
                      {starLabel(s)}{h ? (vn ? ` ${HUA[h.type].vi.replace("Hóa ", "")}` : HUA[h.type].zh.slice(1)) : ""}
                    </text>
                  );
                })}
                <text x={x + 8} y={y + S - 26} fontSize={10} fill="#a5a3c7">{vn ? CHANGSHENG[p.changsheng].vi : CHANGSHENG[p.changsheng].zh} · {p.decade[0]}–{p.decade[1]}</text>
                <text x={x + 8} y={y + S - 9} fontSize={12} fontWeight={700} fill={isMing ? "#fbbf24" : "#e9e5ff"}>{vn ? PALACES[p.name].vi : PALACES[p.name].zh}{p.body ? (vn ? " (Thân)" : "·身") : ""}</text>
                <text x={x + S - 8} y={y + S - 9} fontSize={13} textAnchor="end" fill="#c4b5fd">{STEM_ZH[p.stem]}{BRANCH_ZH[p.branch]}</text>
              </g>
            );
          })}
          <rect x={S + 4} y={S + 4} width={2 * S - 8} height={2 * S - 8} rx={10} fill="#0f0b25" stroke="#3f3a66" />
          <text x={2 * S} y={S + 40} textAnchor="middle" fontSize={22} fontWeight={700} fill="#fbbf24">{vn ? "Lá Số Tử Vi" : "紫微斗數命盤"}</text>
          {center.map((line, i) => (
            <text key={i} x={2 * S} y={S + 78 + i * 24} textAnchor="middle" fontSize={14} fill="#e9e5ff">{line}</text>
          ))}
          <text x={2 * S} y={3 * S - 16} textAnchor="middle" fontSize={13} fill="#c4b5fd">{vn ? JU_NAME[c.ju].vi : JU_NAME[c.ju].zh}</text>
        </svg>
      </div>
      <div className="no-print mt-2 flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={() => setZoom(!zoom)} className="btn-ghost text-xs">{zoom ? "−" : "+"} Zoom</button>
        <ChartDownload svgRef={ref} name={vn ? "la-so-tu-vi" : "ziwei-chart"} />
      </div>
    </div>
  );
}
