"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { SEVEN, SIGN_NAMES, SIGN_SI, type P7 } from "@/lib/hellenistic/engine";
import { firdarAt, medievalChart, type MedievalChart } from "@/lib/medieval/engine";
import { medievalReading } from "@/lib/readings/medieval";
import { useLang } from "@/lib/i18n";

const GLYPH: Record<string, string> = { Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄", "North Node": "☊", "South Node": "☋" };
const SGLYPH = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const P_SI: Record<string, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු", "North Node": "උතුරු පාතය", "South Node": "දකුණු පාතය" };
const TAG: Record<string, [string, string]> = { domicile: ["Domicile +5", "ස්වක්ෂේත්‍ර +5"], exaltation: ["Exaltation +4", "උච්ච +4"], triplicity: ["Triplicity +3", "ත්‍රිකෝණ +3"], term: ["Term +2", "සීමාව +2"], face: ["Face +1", "මුහුණ +1"], detriment: ["Detriment −5", "හානිය −5"], fall: ["Fall −4", "නීච −4"], peregrine: ["Peregrine −5", "පෙරග්‍රින් −5"] };

function Wheel({ c }: { c: MedievalChart }) {
  const ref = useRef<SVGSVGElement>(null);
  const C = 312, R1 = 292, R2 = 250, R3 = 150;
  const ang = (lon: number) => Math.PI + ((lon - c.asc) * Math.PI) / 180; // Ascendant at 9 o'clock, counter-clockwise
  const pt = (lon: number, r: number) => [C + r * Math.cos(ang(lon)), C - r * Math.sin(ang(lon))];
  const placed = [...c.planets].sort((a, b) => a.lon - b.lon).map((p, i, arr) => ({ ...p, r: R2 - 34 - (i > 0 && p.lon - arr[i - 1].lon < 7 ? 30 : 0) }));
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label="Medieval chart" style={{ background: "#120b05", fontFamily: "'Noto Sans Symbols 2', 'Noto Sans', serif" }}>
        <circle cx={C} cy={C} r={R1} fill="none" stroke="#d6a756" strokeWidth={2} />
        <circle cx={C} cy={C} r={R2} fill="none" stroke="#5c4422" />
        <circle cx={C} cy={C} r={R3} fill="#1d1309" stroke="#5c4422" />
        {Array.from({ length: 12 }, (_, s) => {
          const [x1, y1] = pt(s * 30, R2), [x2, y2] = pt(s * 30, R1);
          const [tx, ty] = pt(s * 30 + 15, (R1 + R2) / 2);
          return <g key={s}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5c4422" /><text x={tx} y={ty + 6} textAnchor="middle" fontSize={18} fill="#f3d9a4">{SGLYPH[s]}</text></g>;
        })}
        {c.cusps.map((cu, i) => {
          const [x1, y1] = pt(cu, R3), [x2, y2] = pt(cu, R2);
          const mid = cu + (((c.cusps[(i + 1) % 12] - cu + 360) % 360) / 2);
          const [hx, hy] = pt(mid, R3 + 14);
          const angle = i % 3 === 0;
          return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={angle ? "#f59e0b" : "#7a5a2c"} strokeWidth={angle ? 2 : 1} /><text x={hx} y={hy + 4} textAnchor="middle" fontSize={11} fill="#c9a56a">{i + 1}</text></g>;
        })}
        {placed.map((p) => {
          const [x, y] = pt(p.lon, p.r);
          const col = p.total >= 8 ? "#86efac" : p.total <= -8 ? "#fca5a5" : "#fdf0d5";
          return <g key={p.id}><text x={x} y={y + 7} textAnchor="middle" fontSize={22} fill={col}>{GLYPH[p.id]}</text><text x={x} y={y + 22} textAnchor="middle" fontSize={9} fill="#c9a56a">{Math.floor(p.deg)}°{p.retro ? "℞" : ""}</text></g>;
        })}
        {(() => { const [x, y] = pt(c.fortune, R3 + 40); return <text x={x} y={y + 5} textAnchor="middle" fontSize={16} fill="#fbbf24">⊗</text>; })()}
        <text x={C} y={C - 18} textAnchor="middle" fontSize={16} fontWeight={700} fill="#fbbf24">Almuten: {GLYPH[c.almuten]} {c.almuten}</text>
        <text x={C} y={C + 6} textAnchor="middle" fontSize={13} fill="#fdf0d5">{SIGN_NAMES[c.ascSign]} rising · {c.day ? "day" : "night"}</text>
        <text x={C} y={C + 26} textAnchor="middle" fontSize={11} fill="#c9a56a">Alcabitius houses · ⊗ Fortune</text>
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="medieval-chart" /></div>
    </div>
  );
}

export default function MedievalClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? medievalChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? medievalReading(c, now.getFullYear()) : null), [c, now]);
  const sg = (s: number) => (si ? SIGN_SI[s] : SIGN_NAMES[s]);
  const pl = (p: string) => (si ? P_SI[p] : p);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short" });
  const curF = c && now ? firdarAt(c.firdaria, now) : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🏰</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Medieval Astrology", "මධ්‍යකාලීන ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The Perso-Arabic and Latin astrology of Māshā'allāh, Abū Ma'shar, al-Qabīṣī and Guido Bonatti (c. 750–1500): Alcabitius houses, the five essential dignities, accidental dignities, the Almuten Figuris and the Persian Firdaria periods.", "මාෂා අල්ලාහ්, අබූ මාෂාර්, අල්-කබීසී සහ ගයිඩෝ බොනට්ටිගේ පර්සෝ-අරාබි සහ ලතින් ජ්‍යොතිෂය (ක්‍රි.ව. 750–1500): අල්කබිටියස් භාව, මූලික ගෞරව පහ, අහඹු ගෞරව, අල්මුටෙන් ෆිගුරිස් සහ පර්සියානු ෆිර්දාරියා කාල.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.medieval" submitLabel={T("Cast the chart", "කේන්දරය සාදන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="medieval-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · {c.day ? T("day birth", "දහවල් උපත") : T("night birth", "රාත්‍රී උපත")}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="medieval-report" filename={`${input.name} medieval`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3"><Wheel c={c} /></div>
            <div className="glass space-y-2 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Dignity scores", "ගෞරව ලකුණු")}</p>
              {[...c.planets].sort((a, b) => b.total - a.total).map((p) => (
                <div key={p.id} className={p.total >= 8 ? "text-emerald-200" : p.total <= -8 ? "text-rose-200" : ""}>
                  <b>{GLYPH[p.id]} {pl(p.id)} {p.total > 0 ? "+" : ""}{p.total}</b> · {sg(p.sign)} {Math.floor(p.deg)}° · {T("house", "භාවය")} {p.house}
                  <p className="text-xs text-muted">{p.tags.map((t) => TAG[t][si ? 1 : 0]).join(", ")} · {p.acc.map((a) => `${a[si ? 1 : 0]} ${a[2] > 0 ? "+" : ""}${a[2]}`).join(", ")}</p>
                </div>
              ))}
            </div>
          </div>

          <section className="glass overflow-x-auto p-5">
            <p className="font-display text-lg text-amber-100">👑 {T("Almuten Figuris — ruler of the nativity", "අල්මුටෙන් ෆිගුරිස් — උපතේ පාලකයා")}</p>
            <table className="mt-2 w-full text-center text-sm">
              <thead><tr className="text-muted"><th className="text-left">{T("Place", "ස්ථානය")}</th>{SEVEN.map((p) => <th key={p}>{GLYPH[p]}</th>)}</tr></thead>
              <tbody>
                {c.almutenTable.map((r) => <tr key={r.id} className="border-t border-white/10"><td className="py-1 text-left">{r.name[si ? 1 : 0]} ({sg(Math.floor(r.lon / 30))} {Math.floor(r.lon % 30)}°)</td>{SEVEN.map((p) => <td key={p}>{r.scores[p] || ""}</td>)}</tr>)}
                <tr className="border-t border-amber-300/40 font-bold"><td className="py-1 text-left">{T("Total", "එකතුව")}</td>{SEVEN.map((p: P7) => <td key={p} className={p === c.almuten ? "text-amber-300" : ""}>{c.almutenTotals[p]}</td>)}</tr>
              </tbody>
            </table>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">⏳ {T("Firdaria (Persian time-lords)", "ෆිර්දාරියා (පර්සියානු කාල අධිපතීන්)")}</p>
            <div className="mt-2 grid gap-1 text-sm sm:grid-cols-3">
              {c.firdaria.filter((f) => f.start.getFullYear() < c.birthYear + 90).map((f) => {
                const cur = f.start <= now && f.end > now;
                return <p key={+f.start} className={`rounded px-2 py-1 ${cur ? "bg-amber-300/15 ring-1 ring-amber-300" : "bg-white/5"}`}><b>{GLYPH[f.lord]} {pl(f.lord)}</b> · {fmt(f.start)} → {fmt(f.end)}{cur ? ` ← ${T("now", "දැන්")}` : ""}</p>;
              })}
            </div>
            {curF?.major && curF.major.subs.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-semibold text-amber-200">{T("Sub-periods of the current firdar", "වත්මන් ෆිර්දාරයේ උප කාල")}</p>
                <div className="mt-1 grid gap-1 text-xs sm:grid-cols-4">
                  {curF.major.subs.map((s) => <p key={+s.start} className={`rounded px-2 py-1 ${s === curF.sub ? "bg-amber-300/15 ring-1 ring-amber-300" : "bg-white/5"}`}>{GLYPH[s.lord]} {pl(s.lord)} · {fmt(s.start)}</p>)}
                </div>
              </div>
            )}
          </section>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
