"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { computeChart, type BirthInput, type Chart } from "@/lib/astro/engine";
import { EVENTS, findMuhurtham, type MuhurthamDay, type MuhurthamEvent } from "@/lib/astro/muhurtham";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { muhurthamReading } from "@/lib/readings/muhurtham";

const WD: [string, string][] = [["Sun", "ඉරිදා"], ["Mon", "සඳුදා"], ["Tue", "අඟහරුවාදා"], ["Wed", "බදාදා"], ["Thu", "බ්‍රහස්පතින්දා"], ["Fri", "සිකුරාදා"], ["Sat", "සෙනසුරාදා"]];

export default function MuhurthamClient() {
  const { lang, nak } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [event, setEvent] = useState<MuhurthamEvent>("marriage");
  const [days, setDays] = useState(60);
  const [from, setFrom] = useState("");
  const [chart, setChart] = useState<Chart | null>(null);
  const [rows, setRows] = useState<MuhurthamDay[] | null>(null);
  const [showAll, setShowAll] = useState(false);

  const run = (b: BirthInput) => {
    const c = computeChart(b);
    const start = from ? new Date(`${from}T00:00:00Z`) : new Date();
    // begin ~12h before local midnight so the first sunrise found is that day's sunrise
    setChart(c);
    setRows(findMuhurtham(c, event, new Date(start.getTime() - 12 * 3600000), days));
  };
  const fmtTime = (d: Date) => d.toLocaleTimeString(si ? "si-LK" : "en-GB", { timeZone: chart?.input.timezone, hour: "2-digit", minute: "2-digit" });
  const good = rows?.filter((r) => r.ok) ?? [];
  const reading = useMemo(() => (chart && rows ? muhurthamReading(chart, event, rows) : null), [chart, rows, event]);
  const list = showAll ? rows ?? [] : good;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🗓️</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Muhurtham — Auspicious Days", "මුහුර්තය — සුබ දින")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Good days for marriage, house-warming or starting work — from the panchanga at sunrise, your birth star (Tara bala) and Moon sign (Chandra bala).", "විවාහය, ගෘහ ප්‍රවේශය හෝ කටයුතු ආරම්භයට සුබ දින — හිරු උදාවේ පංචාංගය, ඔබේ උපන් නැකත (තාරා බලය) සහ චන්ද්‍ර රාශිය (චන්ද්‍ර බලය) අනුව.")}</p>
      </div>

      {!rows && (
        <>
          <div className="glass mb-4 grid gap-3 p-5 text-sm md:grid-cols-3">
            <label className="flex flex-col gap-1">{T("Event", "කාර්යය")}
              <select value={event} onChange={(e) => setEvent(e.target.value as MuhurthamEvent)} className="rounded-lg border border-white/15 bg-[#120d36] px-2 py-2">
                {(Object.keys(EVENTS) as MuhurthamEvent[]).map((k) => <option key={k} value={k}>{EVENTS[k].name[si ? 1 : 0]}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1">{T("From date (empty = today)", "ආරම්භ දිනය (හිස් නම් අද)")}
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-2 py-2" />
            </label>
            <label className="flex flex-col gap-1">{T("How many days", "දින කීයක්")}
              <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="rounded-lg border border-white/15 bg-[#120d36] px-2 py-2">
                {[30, 60, 90, 180].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
          </div>
          <p className="mb-3 text-center text-sm text-muted">{T("Enter the birth details of the main person (for marriage: the bride or groom). The birth place is used for sunrise.", "ප්‍රධාන පුද්ගලයාගේ උපන් විස්තර ඇතුළත් කරන්න (විවාහයට: මනාලිය හෝ මනාලයා). හිරු උදාව සඳහා උපන් ස්ථානය භාවිතා වේ.")}</p>
          <BirthForm storageKey="astro.muhurtham" submitLabel={T("Find good days", "සුබ දින සොයන්න")} onSubmit={run} />
        </>
      )}

      {rows && chart && (
        <div id="muhurtham-report" className="space-y-4">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="font-display text-xl text-amber-100">{EVENTS[event].name[si ? 1 : 0]} — {chart.input.name}</p>
              <p className="text-sm text-muted">{T(`${good.length} good days in ${rows.length} days`, `දින ${rows.length}න් සුබ දින ${good.length}ක්`)} · {chart.input.place}</p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button type="button" onClick={() => setShowAll(!showAll)} className="btn-ghost text-sm">{showAll ? T("Only good days", "සුබ දින පමණක්") : T("Show every day", "සියලු දින")}</button>
              <PdfButton targetId="muhurtham-report" filename={`${chart.input.name} muhurtham`} />
              <button type="button" onClick={() => { setRows(null); setChart(null); }} className="btn-ghost text-sm">{T("New search", "නව සෙවීම")}</button>
            </div>
          </div>
          {list.length === 0 && <p className="glass p-5 text-center text-muted">{T("No day passes every rule in this range — try a longer period.", "මෙම කාලය තුළ සියලු නීති සපුරන දිනයක් නැත — දිගු කාලයක් උත්සාහ කරන්න.")}</p>}
          {list.map((r) => (
            <div key={r.date} className={`glass p-4 ${r.ok ? "border border-emerald-400/40" : "opacity-80"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-amber-100">{r.ok ? "✅" : "▫️"} {r.date} · {WD[r.weekday][si ? 1 : 0]}</p>
                <p className="text-xs text-muted">{T("Sunrise", "හිරු උදාව")} {fmtTime(r.sunrise)} · {T("Star", "නැකත")}: {nak(r.nakshatra)} · {T("Tithi", "තිථිය")} {r.tithi > 15 ? `${T("Krishna", "අව")} ${r.tithi - 15}` : `${T("Shukla", "පුර")} ${r.tithi}`}</p>
              </div>
              <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
                {r.reasons.map((x, i) => <li key={i} className={x.good ? "text-emerald-200" : "text-rose-200"}>{x.good ? "✓" : "✗"} {x.text[si ? 1 : 0]}</li>)}
              </ul>
            </div>
          ))}
          {reading && <SystemReading r={reading} />}
          <p className="text-center text-xs text-muted">{T("These are good days by the panchanga. The exact muhurtham time (lagna) on the day must be fixed by an astrologer.", "මේවා පංචාංගය අනුව සුබ දින වේ. එදින නිශ්චිත මුහුර්ත වේලාව (ලග්නය) ජ්‍යොතිෂවේදියෙකු විසින් නියම කළ යුතුය.")}</p>
        </div>
      )}
    </div>
  );
}
