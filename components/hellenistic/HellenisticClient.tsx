"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { SIGN_GREEK, SIGN_NAMES, SIGN_SI, hellenisticChart, type HellenisticChart, type P7 } from "@/lib/hellenistic/engine";
import { hellenisticReading } from "@/lib/readings/hellenistic";
import { useLang } from "@/lib/i18n";

const GLYPH: Record<P7, string> = { Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄" };
const SGLYPH = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const P_SI: Record<P7, string> = { Sun: "ඉරු", Moon: "සඳු", Mercury: "බුධ", Venus: "සිකුරු", Mars: "කුජ", Jupiter: "ගුරු", Saturn: "සෙනසුරු" };
const LOT_GLYPH: Record<string, string> = { fortune: "⊗", spirit: "⊕", eros: "E", necessity: "N", courage: "C", victory: "V", nemesis: "Ne" };

function Wheel({ c }: { c: HellenisticChart }) {
  const ref = useRef<SVGSVGElement>(null);
  const C = 312, R1 = 290, R2 = 240, R3 = 150;
  // Ascendant sign starts at 9 o'clock; signs run counter-clockwise.
  const ang = (lon: number) => Math.PI - ((lon - c.ascSign * 30) * Math.PI) / 180;
  const pt = (lon: number, r: number) => [C + r * Math.cos(ang(lon)), C - r * Math.sin(ang(lon))];
  // spread planets that are close
  const placed = [...c.planets].sort((a, b) => a.lon - b.lon).map((p, i, arr) => ({ ...p, r: R2 - 30 - (i > 0 && p.lon - arr[i - 1].lon < 8 ? 28 : 0) }));
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label="Hellenistic chart" style={{ background: "#0b0820", fontFamily: "'Noto Sans Symbols 2', 'Noto Sans', sans-serif" }}>
        <circle cx={C} cy={C} r={R1} fill="none" stroke="#a78bfa" />
        <circle cx={C} cy={C} r={R2} fill="none" stroke="#3f3a66" />
        <circle cx={C} cy={C} r={R3} fill="#120e2b" stroke="#3f3a66" />
        {Array.from({ length: 12 }, (_, i) => {
          const s = (c.ascSign + i) % 12;
          const [x1, y1] = pt(s * 30, R3), [x2, y2] = pt(s * 30, R1);
          const [tx, ty] = pt(s * 30 + 15, (R1 + R2) / 2);
          const [hx, hy] = pt(s * 30 + 15, R3 + 16);
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3f3a66" />
              <text x={tx} y={ty + 4} textAnchor="middle" fontSize={20} fill={i === 0 ? "#fbbf24" : "#c4b5fd"}>{SGLYPH[s]}</text>
              <text x={hx} y={hy + 4} textAnchor="middle" fontSize={11} fill="#a5a3c7">{i + 1}</text>
            </g>
          );
        })}
        {(() => { const [x, y] = pt(c.asc, R1 + 12); return <text x={x} y={y} textAnchor="middle" fontSize={11} fill="#fbbf24">ASC</text>; })()}
        {(() => { const [x1, y1] = pt(c.mc, R3); const [x2, y2] = pt(c.mc, R1); return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fbbf24" strokeDasharray="4 4" />; })()}
        {placed.map((p) => {
          const [x, y] = pt(p.lon, p.r);
          const col = p.score >= 4 ? "#6ee7b7" : p.score <= -4 ? "#fca5a5" : "#e9e5ff";
          return (
            <g key={p.id}>
              <text x={x} y={y + 7} textAnchor="middle" fontSize={22} fill={col}>{GLYPH[p.id]}</text>
              <text x={x} y={y + 22} textAnchor="middle" fontSize={9} fill="#a5a3c7">{Math.floor(p.deg)}°{p.retro ? "℞" : ""}</text>
            </g>
          );
        })}
        {c.lots.slice(0, 2).map((l) => { const [x, y] = pt(l.lon, R3 + 40); return <text key={l.id} x={x} y={y + 5} textAnchor="middle" fontSize={16} fill="#fbbf24">{LOT_GLYPH[l.id]}</text>; })}
        <text x={C} y={C - 20} textAnchor="middle" fontSize={18} fontWeight={700} fill="#fbbf24">{c.day ? "☉ Day chart" : "☽ Night chart"}</text>
        <text x={C} y={C + 6} textAnchor="middle" fontSize={13} fill="#e9e5ff">{SIGN_NAMES[c.ascSign]} rising</text>
        <text x={C} y={C + 26} textAnchor="middle" fontSize={11} fill="#a5a3c7">whole-sign houses · ⊗ Fortune · ⊕ Spirit</text>
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="hellenistic-chart" /></div>
    </div>
  );
}

export default function HellenisticClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? hellenisticChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? hellenisticReading(c, now.getFullYear()) : null), [c, now]);
  const sg = (s: number) => (si ? SIGN_SI[s] : `${SIGN_NAMES[s]} (${SIGN_GREEK[s]})`);
  const pl = (p: P7) => (si ? P_SI[p] : p);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short" });
  const TAGS: Record<string, [string, string]> = { domicile: ["Domicile", "ස්වක්ෂේත්‍ර"], exaltation: ["Exaltation", "උච්ච"], triplicity: ["Triplicity", "ත්‍රිකෝණ"], bound: ["Bound", "සීමාව"], detriment: ["Detriment", "හානිය"], fall: ["Fall", "නීච"] };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🏺</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Hellenistic Astrology", "හෙලනිස්ටික් ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The original Greek-Egyptian astrology (1st c. BCE – 7th c. CE) of Dorotheus, Valens and Paulus: sect, whole-sign houses, bounds, the seven Hermetic Lots, annual profections and Zodiacal Releasing. A reconstructed historical system.", "ඩොරොතියස්, වැලන්ස් සහ පෝලස්ගේ මුල් ග්‍රීක-ඊජිප්තු ජ්‍යොතිෂය (ක්‍රි.පූ. 1 – ක්‍රි.ව. 7 සියවස): පක්ෂය, සම්පූර්ණ-රාශි භාව, සීමා, හර්මෙටික් ලක්ෂ්‍ය හත, වාර්ෂික ප්‍රොෆෙක්ෂන් සහ රාශි මුදාහැරීම. ප්‍රතිනිර්මාණය කළ ඓතිහාසික ක්‍රමයකි.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.hellenistic" submitLabel={T("Cast the chart", "කේන්දරය සාදන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="hellenistic-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · {c.day ? T("day chart (diurnal sect)", "දහවල් කේන්දරය") : T("night chart (nocturnal sect)", "රාත්‍රී කේන්දරය")}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="hellenistic-report" filename={`${input.name} hellenistic`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3"><Wheel c={c} /></div>
            <div className="glass space-y-1 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Planets & dignities", "ග්‍රහයින් සහ ගෞරව")}</p>
              {c.planets.map((p) => (
                <p key={p.id} className={p.score >= 4 ? "text-emerald-200" : p.score <= -4 ? "text-rose-200" : ""}>
                  <b>{GLYPH[p.id]} {pl(p.id)}</b> {sg(p.sign)} {Math.floor(p.deg)}° · {T("place", "ස්ථානය")} {p.house}{p.tags.length ? ` · ${p.tags.map((t) => TAGS[t][si ? 1 : 0]).join(", ")}` : ""}{p.joy ? T(" · in its joy", " · සතුටු ස්ථානය") : ""} · {T("bound of", "සීමාව")} {pl(p.bound)}{p.inSect ? "" : T(" · out of sect", " · පක්ෂයෙන් බැහැර")}
                </p>
              ))}
              <p className="pt-2 text-xs text-muted">{T(`Sect benefic ${c.sectBenefic}, sect malefic ${c.sectMalefic}, contrary malefic ${c.contraryMalefic}.`, `පක්ෂ ශුභ ${pl(c.sectBenefic)}, පක්ෂ පාප ${pl(c.sectMalefic)}, විරුද්ධ පාප ${pl(c.contraryMalefic)}.`)}</p>
            </div>
          </div>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🎯 {T("The seven Hermetic Lots (Paulus)", "හර්මෙටික් ලක්ෂ්‍ය හත (පෝලස්)")}</p>
            <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              {c.lots.map((l) => <p key={l.id}><b>{LOT_GLYPH[l.id]} {l.name[si ? 1 : 0]}</b>: {sg(l.sign)} {Math.floor(l.lon % 30)}° · {T("place", "ස්ථානය")} {l.house} · {T("lord", "අධිපති")} {pl(l.lord)}</p>)}
            </div>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🌀 {T("Zodiacal Releasing from Spirit (career & life direction)", "ආත්මයෙන් රාශි මුදාහැරීම (වෘත්තිය සහ ජීවිත දිශාව)")}</p>
            <p className="text-xs text-muted">{T("★★ = 10th from Fortune (major peak) · ★ = angular to Fortune · LB = loosing of the bond (turning point).", "★★ = භාග්‍යයෙන් 10 (ප්‍රධාන උච්චය) · ★ = භාග්‍යයට කේන්ද්‍ර · LB = බන්ධනය ලිහිල් වීම.")}</p>
            <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              {c.zrSpirit.filter((p) => p.start.getFullYear() < c.birthYear + 95).map((p) => {
                const cur = p.start <= now && p.end > now;
                return <p key={p.start.toISOString()} className={`rounded px-2 py-1 ${cur ? "bg-amber-300/15 ring-1 ring-amber-300" : "bg-white/5"}`}><b>{sg(p.sign)}</b> {p.peak === 2 ? "★★" : p.peak ? "★" : ""} · {fmt(p.start)} → {fmt(p.end)}{cur ? ` ← ${T("now", "දැන්")}` : ""}</p>;
              })}
            </div>
            {(() => {
              const cur = c.zrSpirit.find((p) => p.start <= now && p.end > now);
              if (!cur) return null;
              return (
                <div className="mt-3">
                  <p className="text-sm font-semibold text-amber-200">{T("Level 2 inside the current period", "වත්මන් කාලය තුළ 2 වන මට්ටම")}</p>
                  <div className="mt-1 grid gap-1 text-xs sm:grid-cols-3">
                    {cur.subs.map((s) => <p key={s.start.toISOString()} className={`rounded px-2 py-1 ${s.start <= now && s.end > now ? "bg-amber-300/15 ring-1 ring-amber-300" : "bg-white/5"}`}>{sg(s.sign)} {s.peak === 2 ? "★★" : s.peak ? "★" : ""}{s.lb ? " LB" : ""} · {fmt(s.start)}</p>)}
                  </div>
                </div>
              );
            })()}
          </section>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
