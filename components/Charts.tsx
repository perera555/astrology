"use client";
import { useRef } from "react";
import { PLANETS, SIGNS, type PlanetId } from "@/lib/astro/constants";

export interface ChartItem {
  id: PlanetId | "Lagna";
  sign: number;
  retro?: boolean;
}

const NI_POLYS: [number, number][][] = [
  [[150, 0], [225, 75], [150, 150], [75, 75]],
  [[0, 0], [150, 0], [75, 75]],
  [[0, 0], [75, 75], [0, 150]],
  [[0, 150], [75, 75], [150, 150], [75, 225]],
  [[0, 150], [75, 225], [0, 300]],
  [[0, 300], [75, 225], [150, 300]],
  [[150, 300], [75, 225], [150, 150], [225, 225]],
  [[150, 300], [225, 225], [300, 300]],
  [[300, 300], [225, 225], [300, 150]],
  [[300, 150], [225, 225], [150, 150], [225, 75]],
  [[300, 150], [225, 75], [300, 0]],
  [[300, 0], [225, 75], [150, 0]],
];
/** Download the chart SVG as .svg or a 2x-resolution .png (all client-side). */
export function ChartDownload({ svgRef, name }: { svgRef: React.RefObject<SVGSVGElement | null>; name: string }) {
  const serialize = () => {
    const svg = svgRef.current;
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "624");
    clone.setAttribute("height", "624");
    return new XMLSerializer().serializeToString(clone);
  };
  const save = (href: string, ext: string) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = `${name}.${ext}`;
    a.click();
  };
  const svgFile = () => {
    const xml = serialize();
    if (!xml) return;
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
    save(url, "svg");
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const pngFile = () => {
    const xml = serialize();
    if (!xml) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 1248;
      c.height = 1248;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#07051a";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      save(c.toDataURL("image/png"), "png");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  };
  return (
    <div className="no-print mt-2 flex justify-center gap-2 text-xs">
      <button type="button" onClick={pngFile} className="rounded-full bg-white/5 px-3 py-1 hover:bg-white/10">⬇ PNG</button>
      <button type="button" onClick={svgFile} className="rounded-full bg-white/5 px-3 py-1 hover:bg-white/10">⬇ SVG</button>
    </div>
  );
}

const centroid = (p: [number, number][]) => [p.reduce((a, b) => a + b[0], 0) / p.length, p.reduce((a, b) => a + b[1], 0) / p.length];

function label(it: ChartItem) {
  if (it.id === "Lagna") return { t: "Lg", c: "#e9c46a" };
  return { t: PLANETS[it.id].short + (it.retro && it.id !== "Rahu" && it.id !== "Ketu" ? "ᴿ" : ""), c: PLANETS[it.id].color };
}

/** Sri Lankan / North-Indian-style kendaraya: houses fixed, Lagna at top centre. */
export function SriLankanChart({ lagnaSign, items, title }: { lagnaSign: number; items: ChartItem[]; title?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  return (
    <figure className="w-full">
      <svg ref={ref} viewBox="-6 -6 312 312" className="w-full drop-shadow-[0_20px_40px_rgba(233,196,106,0.15)]">
        <defs>
          <linearGradient id="slbg" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#1d1550" />
            <stop offset="1" stopColor="#0b0826" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="300" height="300" fill="url(#slbg)" stroke="#e9c46a" strokeWidth="2.5" rx="4" />
        {NI_POLYS.map((poly, h) => {
          const sign = (lagnaSign + h) % 12;
          const here = items.filter((i) => i.sign === sign && i.id !== "Lagna");
          const [cx, cy] = centroid(poly);
          const small = h % 3 !== 0;
          return (
            <g key={h}>
              <polygon points={poly.map((p) => p.join(",")).join(" ")} fill={h === 0 ? "rgba(233,196,106,0.10)" : "transparent"} stroke="#e9c46a" strokeOpacity="0.7" strokeWidth="1.2" />
              <text x={cx} y={cy + (small ? (h < 6 && h > 0 ? -10 : -12) : -22)} textAnchor="middle" fontSize="9" fill="#a59fd0">{sign + 1}</text>
              {h === 0 && <text x={cx} y={cy - 34} textAnchor="middle" fontSize="8" fill="#e9c46a">LAGNA</text>}
              {here.map((it, k) => {
                const l = label(it);
                const cols = small ? 2 : 3;
                const dx = ((k % cols) - (Math.min(here.length, cols) - 1) / 2) * 20;
                const dy = Math.floor(k / cols) * 13;
                return (
                  <text key={it.id} x={cx + dx} y={cy + dy + (small ? 2 : -4)} textAnchor="middle" fontSize={small ? 10 : 12} fontWeight="600" fill={l.c}>{l.t}</text>
                );
              })}
            </g>
          );
        })}
      </svg>
      {title && <figcaption className="mt-2 text-center text-sm text-muted">{title}</figcaption>}
      <ChartDownload svgRef={ref} name={`kendaraya-${(title ?? "rasi").replace(/\s+/g, "-")}`} />
    </figure>
  );
}

const SI_POS: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0]];

/** Malayalam rasi names (Medam … Meenam) used in Kerala charts. */
export const ML_SIGNS = ["മേടം", "ഇടവം", "മിഥുനം", "കർക്കടകം", "ചിങ്ങം", "കന്നി", "തുലാം", "വൃശ്ചികം", "ധനു", "മകരം", "കുംഭം", "മീനം"];

/** South-Indian chart: signs fixed, Pisces top-left. `signNames` lets the Kerala variant show Malayalam names. */
export function SouthIndianChart({ lagnaSign, items, title, signNames, tag = "south-indian" }: { lagnaSign: number; items: ChartItem[]; title?: string; signNames?: string[]; tag?: string }) {
  const s = 75;
  const ref = useRef<SVGSVGElement>(null);
  return (
    <figure className="w-full">
      <svg ref={ref} viewBox="-6 -6 312 312" className="w-full drop-shadow-[0_20px_40px_rgba(233,196,106,0.15)]">
        <rect x="0" y="0" width="300" height="300" fill="#120d36" stroke="#e9c46a" strokeWidth="2.5" rx="4" />
        {SI_POS.map(([r, c], sign) => {
          const x = c * s, y = r * s;
          const here = items.filter((i) => i.sign === sign && i.id !== "Lagna");
          const isLagna = sign === lagnaSign;
          return (
            <g key={sign}>
              <rect x={x} y={y} width={s} height={s} fill={isLagna ? "rgba(233,196,106,0.12)" : "transparent"} stroke="#e9c46a" strokeOpacity="0.7" />
              {isLagna && <line x1={x} y1={y + 18} x2={x + 18} y2={y} stroke="#e9c46a" strokeWidth="1.5" />}
              <text x={x + s - 5} y={y + 12} textAnchor="end" fontSize="8" fill="#a59fd0">{signNames?.[sign] ?? SIGNS[sign].sanskrit}</text>
              {here.map((it, k) => {
                const l = label(it);
                return (
                  <text key={it.id} x={x + 12 + (k % 3) * 22} y={y + 32 + Math.floor(k / 3) * 15} fontSize="11" fontWeight="600" fill={l.c}>{l.t}</text>
                );
              })}
            </g>
          );
        })}
        <rect x={s} y={s} width={s * 2} height={s * 2} fill="#0b0826" stroke="#e9c46a" strokeOpacity="0.7" />
        <text x="150" y="146" textAnchor="middle" fontSize="13" fill="#e9c46a" fontFamily="serif">{title ?? "Rasi"}</text>
        <text x="150" y="164" textAnchor="middle" fontSize="9" fill="#a59fd0">{signNames ? `ലഗ്നം: ${signNames[lagnaSign]}` : `Lagna: ${SIGNS[lagnaSign].sanskrit}`}</text>
      </svg>
      <ChartDownload svgRef={ref} name={`${tag}-${(title ?? "rasi").replace(/\s+/g, "-")}`} />
    </figure>
  );
}

/** Kerala chart: South-Indian layout (signs fixed) with Malayalam rasi names and the diagonal lagna mark. */
export function KeralaChart(props: { lagnaSign: number; items: ChartItem[]; title?: string }) {
  return <SouthIndianChart {...props} signNames={ML_SIGNS} tag="kerala" />;
}
