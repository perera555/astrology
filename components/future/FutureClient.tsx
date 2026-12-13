"use client";
import Link from "next/link";
import { useState } from "react";
import { SriLankanChart } from "@/components/Charts";
import PdfButton from "@/components/PdfButton";
import Remedies from "@/components/Remedies";
import Tx from "@/components/Tx";
import { PLANET_IDS } from "@/lib/astro/constants";
import { PRASHNA_TOPICS, judgePrashna, numerology } from "@/lib/astro/prashna";
import { useLang } from "@/lib/i18n";
import { SL_DISTRICTS, SL_TOWNS } from "@/lib/places/srilanka";
import { trackEvent } from "@/lib/track";
import SinglishInput from "@/components/SinglishInput";

type Place = { place: string; lat: number; lon: number; timezone: string };
const COLOMBO: Place = { place: "Colombo, Sri Lanka", lat: 6.9271, lon: 79.8612, timezone: "Asia/Colombo" };

export default function FutureClient() {
  const { t, sign, lang } = useLang();
  const [topic, setTopic] = useState("job");
  const [question, setQuestion] = useState("");
  const [place, setPlace] = useState<Place>(COLOMBO);
  const [district, setDistrict] = useState("Colombo");
  const [result, setResult] = useState<ReturnType<typeof judgePrashna> | null>(null);
  const [dob, setDob] = useState("");
  const [num, setNum] = useState<ReturnType<typeof numerology> | null>(null);
  const [geoMsg, setGeoMsg] = useState("");

  function useMyLocation() {
    if (!navigator.geolocation) return setGeoMsg("Location is not available on this device.");
    setGeoMsg("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPlace({ place: "My current location", lat: pos.coords.latitude, lon: pos.coords.longitude, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
        setGeoMsg("✓ Using your current location");
      },
      () => setGeoMsg("Could not get location — please choose a town."),
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-10 text-center">
        <p className="text-5xl float">🔮</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">Future Without a Horoscope</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">
          <Tx>No birth time? No horoscope? These traditional methods read your future without one.</Tx>
        </p>
        <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
          <a href="#prashna" className="glass p-4 hover:ring-1 hover:ring-amber-300"><b className="text-amber-100">❓ Prashna (ප්‍රශ්න ශාස්ත්‍රය)</b><p className="text-xs text-muted"><Tx>Ask a question — answered from the chart of this moment. Nothing about your birth is needed.</Tx></p></a>
          <a href="#numerology" className="glass p-4 hover:ring-1 hover:ring-amber-300"><b className="text-amber-100">🔢 Numerology (සංඛ්‍යා ශාස්ත්‍රය)</b><p className="text-xs text-muted"><Tx>Only your date of birth — life path and a 10-year forecast.</Tx></p></a>
          <Link href="/tarot" className="glass p-4 hover:ring-1 hover:ring-amber-300"><b className="text-amber-100">🃏 Tarot</b><p className="text-xs text-muted"><Tx>Nothing needed — shuffle and draw your future.</Tx></p></Link>
        </div>
      </div>

      {/* PRASHNA */}
      <section id="prashna" className="scroll-mt-24 space-y-6">
        <h2 className="font-display text-3xl text-amber-100">❓ Prashna — Horary Astrology</h2>
        <div className="glass space-y-5 p-6">
          <div>
            <p className="label">{t("topic.q")}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {PRASHNA_TOPICS.map((x) => (
                <button key={x.id} onClick={() => setTopic(x.id)} className={`rounded-xl border px-3 py-3 text-sm transition ${topic === x.id ? "border-amber-300 bg-amber-300/15" : "border-white/10 hover:border-white/30"}`}>
                  <span className="text-xl">{x.icon}</span><br /><Tx>{x.name}</Tx>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">{t("t.question")}</label>
            <SinglishInput value={question} onChange={setQuestion} placeholder="e.g. Will I get the job I applied for?" />
            <p className="mt-1 text-xs text-muted"><Tx>Think of your question sincerely before pressing the button — Prashna reads the moment you ask.</Tx></p>
          </div>
          <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
            <select className="input" value={district} onChange={(e) => setDistrict(e.target.value)}>
              {SL_DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}
            </select>
            <select className="input" onChange={(e) => { const x = SL_TOWNS.find((t) => t.district === district && t.name === e.target.value); if (x) setPlace({ place: `${x.name}, Sri Lanka`, lat: x.lat, lon: x.lon, timezone: "Asia/Colombo" }); }} value="">
              <option value="">Where are you now? (town)</option>
              {SL_TOWNS.filter((x) => x.district === district).sort((a, b) => a.name.localeCompare(b.name)).map((x) => <option key={x.name}>{x.name}</option>)}
            </select>
            <button className="btn-ghost text-sm" onClick={useMyLocation}>📍 Use my location (any country)</button>
          </div>
          <p className="text-xs text-muted">Location: {place.place} {geoMsg && `· ${geoMsg}`}</p>
          <button className="btn-gold" onClick={() => { setResult(judgePrashna(topic, place)); trackEvent("horoscope"); setTimeout(() => document.getElementById("prashna-result")?.scrollIntoView({ behavior: "smooth" }), 50); }}>
            ✦ Cast the Prashna chart now
          </button>
        </div>

        {result && (
          <div id="prashna-result" className="glass fade-up scroll-mt-24 space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted">{result.topic.icon} <Tx>{result.topic.name}</Tx>{question && ` — “${question}”`}</p>
                <p className={`font-display text-6xl ${result.verdict === "YES" ? "text-emerald-300" : result.verdict === "NO" ? "text-rose-300" : "text-amber-300"}`}>{result.verdict}</p>
              </div>
              <PdfButton targetId="prashna-result" filename="prashna answer" />
            </div>
            <p className="text-lg leading-relaxed"><Tx>{result.summary}</Tx></p>
            <div className="grid gap-6 md:grid-cols-[1fr_280px]">
              <ul className="space-y-2 text-sm">
                {result.reasons.map((r) => <li key={r.text}>{r.good ? "✅" : "⚠️"} {lang === "si" && r.si ? r.si : <Tx>{r.text}</Tx>}</li>)}
              </ul>
              <div>
                <SriLankanChart lagnaSign={result.chart.lagna.sign} items={PLANET_IDS.map((id) => ({ id, sign: result.chart.planets[id].sign, retro: result.chart.planets[id].retrograde }))} />
                <p className="mt-1 text-center text-xs text-muted">Prashna lagna: {sign(result.chart.lagna.sign)} · {result.chart.utc.toISOString().slice(0, 16).replace("T", " ")} UTC</p>
              </div>
            </div>
            <Remedies planets={[{ id: result.houseLord, reasons: ["lord of the matter you asked about"] }, ...(result.lagnaLord !== result.houseLord ? [{ id: result.lagnaLord, reasons: ["lord of the Prashna lagna (you, the questioner)"] }] : [])]} />
          </div>
        )}
      </section>

      {/* NUMEROLOGY */}
      <section id="numerology" className="mt-16 scroll-mt-24 space-y-6">
        <h2 className="font-display text-3xl text-amber-100">🔢 Numerology — date of birth only</h2>
        <div className="glass flex flex-wrap items-end gap-4 p-6">
          <div className="min-w-56 flex-1">
            <label className="label">{t("form.date")}</label>
            <input type="date" className="input" value={dob} onChange={(e) => setDob(e.target.value)} />
          </div>
          <button className="btn-gold" disabled={!dob} onClick={() => { setNum(numerology(dob)); trackEvent("horoscope"); }}>✦ Show my 10-year future</button>
        </div>
        {num && (
          <div id="numerology-result" className="space-y-6">
            <div className="glass flex flex-wrap items-center gap-6 p-6">
              <p className="font-display text-7xl gold-text">{num.life}</p>
              <div className="flex-1">
                <p className="text-sm text-muted">Life-path number</p>
                <p className="text-lg leading-relaxed"><Tx>{num.lifeText}</Tx></p>
              </div>
              <PdfButton targetId="numerology-result" filename="numerology forecast" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {num.years.map((y) => (
                <div key={y.year} className="glass flex gap-4 p-5">
                  <div className="text-center"><p className="font-display text-2xl text-amber-100">{y.year}</p><p className="text-3xl gold-text">{y.num}</p></div>
                  <p className="text-sm leading-relaxed"><Tx>{`Personal year ${y.num}: ${y.text}`}</Tx></p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
