"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import SystemReading from "@/components/SystemReading";
import QuadrantWheel, { PGLYPH } from "@/components/QuadrantWheel";
import PlacePicker, { type Place } from "@/components/PlacePicker";
import type { BirthInput } from "@/lib/astro/engine";
import { SIGN_NAMES, SIGN_SI } from "@/lib/hellenistic/engine";
import { lunarReturnChart } from "@/lib/lunarreturn/engine";
import { LR_HOUSE, LR_P_SI, lunarReturnReading } from "@/lib/readings/lunarreturn";
import { useLang } from "@/lib/i18n";

export default function LunarReturnClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [here, setHere] = useState<Place | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const at = useMemo(() => here ?? (input ? { place: input.place, lat: input.lat, lon: input.lon, timezone: input.timezone } : null), [here, input]);
  const now = useMemo(() => (input ? new Date() : null), [input]);
  const c = useMemo(() => (input && at && now ? lunarReturnChart(input, at, now) : null), [input, at, now]);
  const reading = useMemo(() => (c && now ? lunarReturnReading(c, now) : null), [c, now]);
  const sel = c ? c.returns[pick ?? c.current] : null;
  const dt = (d: Date) => d.toLocaleString(si ? "si-LK" : "en-GB", { timeZone: at?.timezone, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🌕</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Lunar Return", "ලූනර් රිටර්න්")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Every 27–28 days the Moon returns to its exact birth position. The chart for that moment describes the month ahead — see the current month, the coming year of returns, and the best months to start things.", "සෑම දින 27–28 කට වරක් සඳු ඔබේ උපන් ස්ථානයට නැවත පැමිණේ. එම මොහොතේ කේන්දරය ඉදිරි මාසය විස්තර කරයි — වත්මන් මාසය, ඉදිරි වසරේ චක්‍ර, හා දේවල් ආරම්භ කිරීමට හොඳම මාස.")}</p>
      </div>

      {!input && <BirthForm storageKey="astro.lunarreturn" submitLabel={T("Find my lunar returns", "මගේ ලූනර් රිටර්න් සොයන්න")} onSubmit={(b) => { setInput(b); setPick(null); setHere(null); }} />}

      {input && c && sel && reading && at && (
        <div id="lunarreturn-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="lunarreturn-report" filename={`${input.name} lunar return`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="glass p-4"><PlacePicker label={T("Where you are now (returns are cast for this place)", "ඔබ දැන් සිටින ස්ථානය (චක්‍ර ගණනය කරන්නේ මෙයටයි)")} value={at} onChange={(p) => { setHere(p); setPick(null); }} /></div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3">
              <QuadrantWheel asc={sel.asc} name="lunar-return" theme="blue"
                points={[...sel.points.map((p) => ({ id: p.id, lon: p.lon, label: PGLYPH[p.id] })), { id: "MC", lon: sel.mc, label: "MC", small: true }]}
                center={[T("Lunar Return", "ලූනර් රිටර්න්"), dt(sel.t), `${T("Moon in house", "සඳු භාවය")} ${sel.moonHouse}`]} />
            </div>
            <div className="glass space-y-1 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Returns", "චක්‍ර")}</p>
              <div className="max-h-[30rem] space-y-1 overflow-auto pr-1">
                {c.returns.map((r, i) => (
                  <button key={i} type="button" onClick={() => setPick(i)} className={`block w-full rounded-lg px-2 py-1.5 text-left ${r === sel ? "bg-amber-400/20 text-amber-100" : "hover:bg-white/5"} ${i < c.current ? "opacity-60" : ""}`}>
                    <span className="font-semibold">{dt(r.t)}</span>{i === c.current && <span className="ml-1 text-xs text-amber-300">● {T("now", "දැන්")}</span>}
                    <span className="block text-xs text-muted">{T("Asc", "ලග්නය")} {si ? SIGN_SI[r.ascSign] : SIGN_NAMES[r.ascSign]} · {T("Moon focus", "සඳු අවධානය")}: {LR_HOUSE[r.moonHouse - 1][si ? 1 : 0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="glass p-5 text-sm">
            <p className="font-display text-lg text-amber-100">{T("Selected return", "තෝරාගත් චක්‍රය")} · {dt(sel.t)}</p>
            <div className="mt-2 grid gap-1 sm:grid-cols-2">
              {sel.points.map((p) => (
                <p key={p.id}>{PGLYPH[p.id]} <b>{si ? LR_P_SI[p.id] : p.id}</b> · {si ? SIGN_SI[p.sign] : SIGN_NAMES[p.sign]} {(p.lon % 30).toFixed(1)}° · {T("house", "භාවය")} {p.house}{[1, 4, 7, 10].includes(p.house) ? ` · ${T("angular", "කේන්ද්‍ර")}` : ""}</p>
              ))}
            </div>
          </div>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
