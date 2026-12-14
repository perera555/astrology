"use client";
import { useEffect, useMemo, useState } from "react";
import BirthForm, { loadSavedBirth } from "@/components/BirthForm";
import Remedies, { type KarmaPlanet } from "@/components/Remedies";
import Tx from "@/components/Tx";
import PdfButton from "@/components/PdfButton";
import { ASC_SI, ASPECT_SI, ELEMENT_SI, PLANET_FUNCTION_SI, SIGN_STYLE_SI, SUN_SI, WHOUSE_SI, WMOON_SI, W_BODY_SI, W_SIGN_SI } from "@/lib/si/western";
import type { PlanetId } from "@/lib/astro/constants";
import { computeChart, formatDeg, type BirthInput } from "@/lib/astro/engine";
import ForeignSettlement from "@/components/ForeignSettlement";
import WesternYears from "./WesternYears";
import SystemReading from "@/components/SystemReading";
import { westernReading } from "@/lib/readings/western";
import { ord } from "@/lib/astro/readings";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";
import { ASC_TEXT, ASPECT_TEXT, MOON_TEXT, PLANET_FUNCTION, SIGN_STYLE, SUN_TEXT, WHOUSE, W_GLYPH, W_SIGNS, computeWestern, type WBody } from "@/lib/western/engine";

const ELEMENT_COLOR: Record<string, string> = { Fire: "#f97316", Earth: "#22c55e", Air: "#38bdf8", Water: "#818cf8" };
const TO_VEDIC: Partial<Record<WBody, PlanetId>> = { Sun: "Sun", Moon: "Moon", Mercury: "Mercury", Venus: "Venus", Mars: "Mars", Jupiter: "Jupiter", Saturn: "Saturn", Uranus: "Rahu", Neptune: "Ketu", Pluto: "Ketu" };

function Wheel({ w }: { w: ReturnType<typeof computeWestern> }) {
  const R = 150, cx = 160, cy = 160;
  // Ascendant on the left (9 o'clock), zodiac runs counter-clockwise
  const ang = (lon: number) => Math.PI - ((lon - w.asc) * Math.PI) / 180;
  const pt = (lon: number, r: number) => [cx + r * Math.cos(ang(lon)), cy - r * Math.sin(ang(lon))];
  return (
    <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-md drop-shadow-[0_20px_50px_rgba(129,140,248,0.25)]">
      <circle cx={cx} cy={cy} r={R} fill="#0f0b2e" stroke="#e9c46a" strokeWidth="2" />
      <circle cx={cx} cy={cy} r={R - 28} fill="none" stroke="#e9c46a" strokeOpacity="0.5" />
      <circle cx={cx} cy={cy} r={50} fill="#130e38" stroke="#e9c46a" strokeOpacity="0.4" />
      {W_SIGNS.map((s, i) => {
        const [x1, y1] = pt(i * 30, R - 28), [x2, y2] = pt(i * 30, R);
        const [tx, ty] = pt(i * 30 + 15, R - 14);
        return (
          <g key={s.name}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e9c46a" strokeOpacity="0.6" />
            <text x={tx} y={ty + 5} textAnchor="middle" fontSize="15" fill={ELEMENT_COLOR[s.element]}>{s.glyph}</text>
          </g>
        );
      })}
      {Array.from({ length: 12 }, (_, h) => {
        const lon = (w.ascSign + h) * 30;
        const [x1, y1] = pt(lon, 50), [x2, y2] = pt(lon, R - 28);
        const [tx, ty] = pt(lon + 15, 60);
        return (
          <g key={h}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a59fd0" strokeOpacity="0.25" />
            <text x={tx} y={ty + 3} textAnchor="middle" fontSize="8" fill="#a59fd0">{h + 1}</text>
          </g>
        );
      })}
      {w.aspects.filter((a) => a.type !== "Conjunction").slice(0, 14).map((a, i) => {
        const pa = w.points.find((p) => p.id === a.a)!, pb = w.points.find((p) => p.id === a.b)!;
        const [x1, y1] = pt(pa.lon, 48), [x2, y2] = pt(pb.lon, 48);
        const c = a.type === "Trine" || a.type === "Sextile" ? "#38bdf8" : "#f43f5e";
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeOpacity="0.5" strokeWidth="0.8" />;
      })}
      {w.points.map((p, i) => {
        const r = R - 44 - (i % 3) * 14;
        const [x, y] = pt(p.lon, r);
        return <text key={p.id} x={x} y={y + 5} textAnchor="middle" fontSize="14" fill="#f5dc9b">{W_GLYPH[p.id]}</text>;
      })}
      {(() => { const [x, y] = pt(w.asc, R + 2); return <text x={x - 14} y={y + 4} fontSize="9" fill="#e9c46a">AC</text>; })()}
    </svg>
  );
}

export default function WesternClient() {
  const { t, lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s2: string) => (si ? s2 : en);
  const SN = (i: number) => (si ? W_SIGN_SI[i] : W_SIGNS[i].name);
  const BN = (b: WBody) => (si ? W_BODY_SI[b] : b);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const s = loadSavedBirth();
    if (s) { setInput(s); setEditing(false); }
    setReady(true);
  }, []);
  const w = useMemo(() => (input ? computeWestern(input) : null), [input]);
  const reading = useMemo(() => (w && input ? westernReading(w, Number(input.date.slice(0, 4)), new Date().getFullYear()) : null), [w, input]);
  const P = (id: WBody) => w!.points.find((p) => p.id === id)!;

  const karma = useMemo<KarmaPlanet[]>(() => {
    if (!w) return [];
    const m = new Map<PlanetId, string[]>();
    w.aspects.filter((a) => a.type === "Square" || a.type === "Opposition").slice(0, 6).forEach((a) => {
      const id = TO_VEDIC[a.b] ?? TO_VEDIC[a.a];
      if (id) m.set(id, [...(m.get(id) ?? []), `${a.a} ${a.type.toLowerCase()} ${a.b}`]);
    });
    if (!m.size) m.set("Saturn", ["Saturn's life lessons"]);
    return [...m.entries()].map(([id, reasons]) => ({ id, reasons }));
  }, [w]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">🏛</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Western (Greek) Horoscope", "බටහිර (ග්‍රීක) කේන්දරය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The Hellenistic tradition of Ptolemy and Vettius Valens — tropical zodiac, whole-sign houses, all ten planets and their aspects.", "ටොලමි සහ වෙට්ටියස් වැලන්ස්ගේ හෙලනිස්ටික් සම්ප්‍රදාය — සායන (ට්‍රොපිකල්) රාශි චක්‍රය, සම්පූර්ණ රාශි භාව, ග්‍රහයින් දහය සහ ඔවුන්ගේ දෘෂ්ටි.")}</p>
      </div>
      {ready && (editing || !w) && <BirthForm onSubmit={(b) => { setInput(b); setEditing(false); trackEvent("horoscope"); }} />}
      {w && input && !editing && (
        <div id="western-report" className="space-y-12">
          <div className="glass grid gap-8 p-6 md:grid-cols-2 md:items-center">
            <Wheel w={w} />
            <div>
              <h2 className="font-display text-3xl gold-text">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place}</p>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[[T("☉ Sun", "☉ සූර්ය රාශිය"), P("Sun").sign], [T("☽ Moon", "☽ චන්ද්‍ර රාශිය"), P("Moon").sign], [T("AC Rising", "AC ලග්නය"), w.ascSign]].map(([l, s]) => (
                  <div key={l as string} className="glass p-3">
                    <p className="text-xs text-muted">{l}</p>
                    <p className="text-3xl">{W_SIGNS[s as number].glyph}</p>
                    <p className="font-semibold text-amber-100">{SN(s as number)}</p>
                    <p className="text-[0.65rem] text-muted">{W_SIGNS[s as number].greek}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted">{T("Ascendant", "ලග්නය")} {formatDeg(w.asc % 30)} {SN(w.ascSign)} · {T("Midheaven", "මධ්‍ය ආකාශය (MC)")} {formatDeg(w.mc % 30)} {SN(Math.floor(w.mc / 30))}</p>
              <div className="no-print mt-4 flex gap-2">
                <PdfButton targetId="western-report" filename={`${input.name} western horoscope`} />
                <button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {t("edit")}</button>
                <button className="btn-ghost text-sm" onClick={() => window.print()}>🖨 {t("print")}</button>
              </div>
            </div>
          </div>

          <section>
            <h2 className="mb-4 font-display text-2xl text-amber-100">✨ {T("The Big Three", "ප්‍රධාන තුන (සූර්ය, චන්ද්‍ර, ලග්නය)")}</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {(si ? [SUN_SI[P("Sun").sign], WMOON_SI[P("Moon").sign], ASC_SI[w.ascSign]] : [SUN_TEXT[P("Sun").sign], MOON_TEXT[P("Moon").sign], ASC_TEXT[w.ascSign]]).map((x) => (
                <div key={x} className="glass p-5 leading-relaxed"><Tx>{x}</Tx></div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-display text-2xl text-amber-100">🌌 {T("Planets in Signs & Houses", "රාශි සහ භාවවල ග්‍රහයින්")}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {w.points.map((p) => (
                <div key={p.id} className="glass p-5">
                  <p className="font-semibold text-amber-100">{W_GLYPH[p.id]} {si ? `${W_SIGNS[p.sign].glyph} ${SN(p.sign)} රාශියේ ${BN(p.id)}` : `${p.id} in ${W_SIGNS[p.sign].glyph} ${W_SIGNS[p.sign].name}`} {p.retro && <span className="text-xs text-sky-300">℞</span>}</p>
                  <p className="text-xs text-muted">{formatDeg(p.deg)} · {si ? `${p.house} වන භාවය` : `${ord(p.house)} house`}</p>
                  <p className="mt-2 text-sm leading-relaxed">
                    {si ? `ඔබේ ${PLANET_FUNCTION_SI[p.id]} ${SIGN_STYLE_SI[p.sign]} ප්‍රකාශ වන අතර එය ${WHOUSE_SI[p.house - 1]} කෙරෙහි යොමු වේ.${p.retro ? " වක්‍ර නිසා මෙම ශක්තිය ඇතුළතින් ක්‍රියා කර මෙනෙහි කිරීමෙන් පරිණත වේ." : ""}` : `Your ${PLANET_FUNCTION[p.id]} expresses ${SIGN_STYLE[p.sign]}, focused on ${WHOUSE[p.house - 1]}.${p.retro ? " Being retrograde, this energy works inwardly and matures with reflection." : ""}`}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="glass p-6">
              <h3 className="font-display text-xl text-amber-100">🔥 {T("Elements", "මූලද්‍රව්‍ය")}</h3>
              {Object.entries(w.elements).map(([k, v]) => {
                const total = Object.values(w.elements).reduce((a, b) => a + b, 0);
                return (
                  <div key={k} className="mt-3">
                    <div className="flex justify-between text-sm"><span>{si ? ELEMENT_SI[k] : k}</span><span className="text-muted">{Math.round((v / total) * 100)}%</span></div>
                    <div className="mt-1 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full" style={{ width: `${(v / total) * 100}%`, background: ELEMENT_COLOR[k] }} /></div>
                  </div>
                );
              })}
              <p className="mt-4 text-sm">
                {(() => { const e = Object.entries(w.elements).sort((a, b) => b[1] - a[1])[0][0]; const m = Object.entries(w.modalities).sort((a, b) => b[1] - a[1])[0][0]; return si ? `ඔබේ ප්‍රබලම මූලද්‍රව්‍යය ${ELEMENT_SI[e]} වන අතර ප්‍රබලම ගුණය ${ELEMENT_SI[m]} වේ.` : `Your strongest element is ${e} and your strongest mode is ${m}.`; })()}
              </p>
            </div>
            <div className="glass p-6">
              <h3 className="font-display text-xl text-amber-100">📐 {T("Major Aspects", "ප්‍රධාන දෘෂ්ටි")}</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {w.aspects.slice(0, 12).map((a, i) => (
                  <li key={i}>
                    <span className={a.type === "Square" || a.type === "Opposition" ? "text-rose-300" : "text-sky-300"}>{W_GLYPH[a.a]} {si ? ASPECT_SI[a.type][0] : a.type} {W_GLYPH[a.b]}</span>{" "}
                    <span className="text-muted">({a.orb.toFixed(1)}°)</span> — {si ? `${BN(a.a)} සහ ${BN(a.b)} ${ASPECT_SI[a.type][1]}.` : `${a.a} and ${a.b} ${ASPECT_TEXT[a.type]}.`}
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <WesternYears input={input} si={si} />
          {reading && <SystemReading r={reading} />}
          <Remedies planets={karma} intro="Hard aspects (squares and oppositions) show where karma creates tension in a Western chart. These traditional remedies and life changes help turn that tension into growth." />
        </div>
      )}
    </div>
  );
}
