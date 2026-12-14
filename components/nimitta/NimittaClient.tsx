"use client";
import { useState } from "react";
import { SriLankanChart } from "@/components/Charts";
import PdfButton from "@/components/PdfButton";
import Remedies from "@/components/Remedies";
import { YogiLoading } from "@/components/Yogi";
import { PLANET_IDS } from "@/lib/astro/constants";
import { PRASHNA_TOPICS } from "@/lib/astro/prashna";
import { readNimitta } from "@/lib/astro/nimitta";
import { useLang } from "@/lib/i18n";
import { SL_DISTRICTS, SL_TOWNS } from "@/lib/places/srilanka";
import { UI_SI_MAP } from "@/lib/si/misc";
import { QUESTIONS } from "@/lib/astro/questions";
import SinglishInput from "@/components/SinglishInput";
import { localToUtc } from "@/lib/astro/engine";
import { useEffect } from "react";
import { trackEvent } from "@/lib/track";
import { useMemo } from "react";
import { nimittaDetail } from "@/lib/readings/nimitta";

type Place = { place: string; lat: number; lon: number; timezone: string };

export default function NimittaClient() {
  const { lang, sign, nak } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const [topic, setTopic] = useState("job");
  const [question, setQuestion] = useState("");
  const [num, setNum] = useState("");
  const [district, setDistrict] = useState("Colombo");
  const [place, setPlace] = useState<Place | null>(null);
  const [geo, setGeo] = useState("");
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<ReturnType<typeof readNimitta> | null>(null);
  const [askDate, setAskDate] = useState("");
  const [askTime, setAskTime] = useState("");
  const [live, setLive] = useState(true);
  const [clock, setClock] = useState<Date | null>(null);
  const setNow = () => {
    const d = new Date();
    setClock(d);
    setAskDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    setAskTime(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
  };
  useEffect(() => {
    if (!live) return;
    setNow();
    const t = setInterval(setNow, 1000);
    return () => clearInterval(t);
  }, [live]);

  const detail = useMemo(() => (r ? nimittaDetail(r) : null), [r]);

  function myLocation() {
    if (!navigator.geolocation) return setGeo(T("Location not available.", "ස්ථානය ලබා ගත නොහැක."));
    setGeo(T("Finding your location…", "ඔබේ ස්ථානය සොයමින්…"));
    navigator.geolocation.getCurrentPosition(
      (pos) => { setPlace({ place: T("My current location", "මගේ වර්තමාන ස්ථානය"), lat: pos.coords.latitude, lon: pos.coords.longitude, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }); setGeo("✓"); },
      () => setGeo(T("Could not get location — choose a town.", "ස්ථානය ලබා ගත නොහැකි විය — නගරයක් තෝරන්න.")),
    );
  }

  function read() {
    if (!place) return;
    setBusy(true);
    setR(null);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">🔮</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Nimitta — Omen of the Moment", "නිමිති බැලීම — නිමිති ශාස්ත්‍රය")}</h1>
        <p className="mx-auto mt-3 max-w-3xl text-muted">{T("The way a Sri Lankan astrologer reads a question: from the exact moment it is asked — the Prashna lagna, the star and tithi of that moment, the weekday, and the number you choose (Arudha). No birth details are needed.", "ශ්‍රී ලාංකේය ජ්‍යොතිෂවේදියෙකු ප්‍රශ්නයක් කියවන ආකාරය: ප්‍රශ්නය අසන නිශ්චිත මොහොත අනුව — ප්‍රශ්න ලග්නය, එම මොහොතේ නැකත සහ තිථිය, වාරය සහ ඔබ තෝරන අංකය (ආරූඪය). උපන් විස්තර අවශ්‍ය නැත.")}</p>
      </div>

      <div className="glass space-y-5 p-6">
        <div>
          <p className="label">① {T("What is your question about?", "ඔබේ ප්‍රශ්නය කුමක් ගැනද?")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {PRASHNA_TOPICS.map((x) => (
              <button key={x.id} onClick={() => { setTopic(x.id); setQuestion(""); }} className={`rounded-xl border px-3 py-3 text-sm ${topic === x.id ? "border-amber-300 bg-amber-300/15" : "border-white/10 hover:border-white/30"}`}>
                <span className="text-xl">{x.icon}</span><br />{si ? UI_SI_MAP[x.name] ?? x.name : x.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">② {T("Say your question in your mind (or write it)", "ඔබේ ප්‍රශ්නය සිතින් කියන්න (හෝ ලියන්න)")}</label>
          <div className="mb-2 flex flex-wrap gap-2">
            {(QUESTIONS[topic] ?? []).map(([s2, en]) => {
              const q = si ? s2 : en;
              return (
                <button key={en} type="button" onClick={() => setQuestion(q)} className={`rounded-full border px-3 py-1.5 text-xs transition ${question === q ? "border-amber-300 bg-amber-300/15 text-amber-100" : "border-white/15 text-muted hover:border-white/40 hover:text-ink"}`}>
                  {q}
                </button>
              );
            })}
          </div>
          <SinglishInput value={question} onChange={setQuestion} placeholder={T("Choose a question above, or type your own", "ඉහතින් ප්‍රශ්නයක් තෝරන්න, නැතහොත් ඔබේම ප්‍රශ්නය ලියන්න")} />
        </div>
        <div>
          <label className="label">③ {T("Think of your question and say a number from 1 to 108 (optional)", "ප්‍රශ්නය සිතා 1 සිට 108 දක්වා අංකයක් කියන්න (අත්‍යවශ්‍ය නැත)")}</label>
          <input className="input max-w-40" inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="1–108" />
        </div>
        <div>
          <p className="label">④ {T("Where are you right now?", "ඔබ දැන් සිටින්නේ කොහේද?")}</p>
          <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
            <select className="input" value={district} onChange={(e) => setDistrict(e.target.value)}>
              {SL_DISTRICTS.map((d) => <option key={d.name} value={d.name}>{d.name} · {d.si}</option>)}
            </select>
            <select className="input" value="" onChange={(e) => { const x = SL_TOWNS.find((t) => t.district === district && t.name === e.target.value); if (x) setPlace({ place: `${x.name}, Sri Lanka`, lat: x.lat, lon: x.lon, timezone: "Asia/Colombo" }); }}>
              <option value="">{T("Choose town…", "නගරය තෝරන්න…")}</option>
              {SL_TOWNS.filter((x) => x.district === district).sort((a, b) => a.name.localeCompare(b.name)).map((x) => <option key={x.name}>{x.name}</option>)}
            </select>
            <button className="btn-ghost text-sm" onClick={myLocation}>📍 {T("My location (any country)", "මගේ ස්ථානය (ඕනෑම රටක)")}</button>
          </div>
          <p className="mt-1 text-xs text-muted">{place ? `✓ ${place.place}` : T("Not chosen yet", "තවම තෝරා නැත")} {geo && `· ${geo}`}</p>
        </div>
        <div>
          <p className="label">⑤ {T("Date & time the question is asked (an astrologer writes this down)", "ප්‍රශ්නය අසන දිනය සහ වේලාව (ජ්‍යොතිෂවේදියා ලියා ගන්නා වේලාව)")}</p>
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" className="input max-w-44" value={askDate} onChange={(e) => { setLive(false); setAskDate(e.target.value); }} />
            <input type="time" className="input max-w-32" value={askTime} onChange={(e) => { setLive(false); setAskTime(e.target.value); }} />
            <button type="button" className="btn-ghost text-xs" onClick={() => { setLive(true); setNow(); }}>🕐 {T("Now", "දැන්")}</button>
          </div>
          {live && clock && (
            <p className="mt-2 inline-flex items-center gap-2 rounded-lg border border-emerald-300/40 bg-emerald-300/10 px-3 py-1 text-sm text-emerald-100">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
              {T("Live", "සජීවී")} · {clock.toLocaleDateString(si ? "si-LK" : "en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} · {clock.toLocaleTimeString("en-GB")}
            </p>
          )}
          {!live && <p className="mt-2 text-sm text-amber-200">✍️ {T("Using the time you entered", "ඔබ ඇතුළත් කළ වේලාව භාවිතා වේ")} — {askDate} {askTime}</p>}
          <p className="mt-1 text-xs text-muted">{T("Nimitta is read from the exact moment of asking. Leave it as now, or enter the time written down when you asked.", "නිමිත්ත කියවන්නේ ප්‍රශ්නය ඇසූ නිශ්චිත මොහොත අනුවයි. දැන් වේලාව තබන්න, නැතහොත් ඔබ ඇසූ විට ලියා ගත් වේලාව ඇතුළත් කරන්න.")}</p>
        </div>
        <button className="btn-gold" disabled={!place || busy} onClick={read}>🔮 {T("Read the omen of this moment", "මෙම මොහොතේ නිමිත්ත බලන්න")}</button>
      </div>

      {busy && place && (
        <YogiLoading si={si} ms={2500} onDone={() => {
          const n = Number(num);
          const at = live ? new Date() : askDate && askTime ? localToUtc(askDate, askTime, place.timezone) : new Date();
          setR(readNimitta(topic, place, n >= 1 && n <= 108 ? n : null, at));
          setBusy(false);
          trackEvent("horoscope");
          setTimeout(() => document.getElementById("nimitta-report")?.scrollIntoView({ behavior: "smooth" }), 100);
        }} />
      )}

      {r && (
        <div id="nimitta-report" className="mt-10 space-y-6">
          <div className="glass flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <p className="text-sm text-muted">{r.topic.icon} {si ? UI_SI_MAP[r.topic.name] ?? r.topic.name : r.topic.name}{question && ` — “${question}”`}</p>
              <p className={`font-display text-6xl ${r.verdict === "YES" ? "text-emerald-300" : r.verdict === "NO" ? "text-rose-300" : "text-amber-300"}`}>
                {si ? { YES: "ඔව්", NO: "නැත", DELAYED: "ප්‍රමාද වී" }[r.verdict] : r.verdict}
              </p>
              <p className="mt-1 text-sm">{T("When", "කවදාද")}: {si ? ({ "soon — within weeks": "ඉක්මනින් — සති කිහිපයක් ඇතුළත", "slowly — after some months": "සෙමින් — මාස කිහිපයකට පසු", "in stages — within a few months": "අදියර වශයෙන් — මාස කිහිපයක් ඇතුළත" } as Record<string, string>)[r.timing] ?? r.timing : r.timing}</p>
            </div>
            <PdfButton targetId="nimitta-report" filename={si ? "නිමිති බැලීම" : "nimitta reading"} />
          </div>

          <div className="glass border-2 border-amber-300/50 bg-gradient-to-br from-amber-300/10 to-transparent p-6">
            <p className="font-display text-xl text-amber-100">📜 {T("Explanation", "විග්‍රහය")}</p>
            <p className="mt-2 leading-relaxed">{r.explanation(si, question)}</p>
            {r.verdict !== "NO" && (
              <p className="mt-3 text-sm">📅 <b>{T("Expected time", "අපේක්ෂිත කාලය")}:</b> <b className="font-display text-lg text-amber-200">{r.from.toLocaleDateString(si ? "si-LK" : "en-GB", { month: "long", year: "numeric" })} – {r.to.toLocaleDateString(si ? "si-LK" : "en-GB", { month: "long", year: "numeric" })}</b></p>
            )}
          </div>

          {detail && (
            <div className="space-y-4">
              <p className="font-display text-2xl text-amber-100">📖 {T("Detailed explanation — factor by factor", "සවිස්තර විග්‍රහය — කරුණෙන් කරුණ")}</p>
              {detail.sections.map((x, i) => (
                <div key={i} className={`glass p-5 ${x.score > 0 ? "border-emerald-400/40" : x.score < 0 ? "border-rose-400/40" : ""}`}>
                  <p className="font-display text-lg text-amber-100">{x.icon} {L(x.title)} <span className="ml-1 text-sm">{x.score > 0 ? "✅" : x.score < 0 ? "⚠️" : "➖"}</span></p>
                  <div className="mt-2 space-y-2 text-sm leading-relaxed">{x.text.map((t, j) => <p key={j}>{L(t)}</p>)}</div>
                </div>
              ))}
              <div className="glass p-5">
                <p className="font-display text-lg text-amber-100">📅 {T("Month by month — the next 12 months", "මාසයෙන් මාසය — ඉදිරි මාස 12")}</p>
                <p className="mt-1 text-xs text-muted">{T("From the real transits of the Sun, Jupiter, Saturn, Mars and the lord of the matter over the house of your question.", "ඔබේ ප්‍රශ්නයේ භාවයට රවි, ගුරු, සෙනසුරු, කුජ හා කාරණයේ අධිපතිගේ සැබෑ ගෝචර අනුව.")}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {detail.months.map((m, i) => (
                    <li key={i} className={`rounded-xl border p-3 ${m.score > 0 ? "border-emerald-400/40 bg-emerald-400/5" : m.score < 0 ? "border-rose-400/40 bg-rose-400/5" : "border-white/10"}`}>
                      <b className="text-amber-200">{m.score > 0 ? "✅" : m.score < 0 ? "⚠️" : "➖"} {L(m.when)}</b>{m.current && <span className="ml-2 rounded-full bg-amber-300/30 px-2 py-0.5 text-xs">{T("this month", "මෙම මාසය")}</span>}
                      <span className="block text-muted">{L(m.text)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-[1fr_260px]">
            <ol className="space-y-3">
              {r.steps.map((s, i) => (
                <li key={i} className={`glass p-4 ${s.good > 0 ? "border-emerald-400/40" : s.good < 0 ? "border-rose-400/40" : ""}`}>
                  <p className="font-semibold">{s.good > 0 ? "✅" : s.good < 0 ? "⚠️" : "➖"} {i + 1}. {L(s.title)}</p>
                  <p className="mt-1 text-sm text-muted">{L(s.detail)}</p>
                </li>
              ))}
            </ol>
            <div>
              <SriLankanChart lagnaSign={r.chart.lagna.sign} items={PLANET_IDS.map((id) => ({ id, sign: r.chart.planets[id].sign, retro: r.chart.planets[id].retrograde }))} />
              <p className="mt-1 text-center text-xs text-muted">{T("Prashna lagna", "ප්‍රශ්න ලග්නය")}: {sign(r.chart.lagna.sign)} · {r.chart.utc.toLocaleString(si ? "si-LK" : "en-GB", { timeZone: r.chart.input.timezone })}</p>
              <div className="mt-3 rounded-xl border border-amber-300/20 bg-amber-300/5 p-3 text-xs">
                <p className="mb-1 font-semibold text-amber-200">☸ {T("Panchanga of this moment", "මෙම මොහොතේ පංචාංගය")}</p>
                <p>{T("Tithi", "තිථිය")}: <b>{si ? `${r.chart.panchanga.paksha === "Shukla" ? "පුර" : "අව"} පක්ෂය · ${r.chart.panchanga.tithi.replace(/^(Shukla|Krishna) /, "")}` : r.chart.panchanga.tithi}</b></p>
                <p>{T("Nakshatra", "නැකත")}: <b>{nak(r.chart.planets.Moon.nakshatra)}</b> · {T("pada", "පාදය")} {r.chart.planets.Moon.pada}</p>
                <p>{T("Yoga", "යෝගය")}: <b>{r.chart.panchanga.yoga}</b>{["Vyatipata", "Vaidhriti"].includes(r.chart.panchanga.yoga) && <span className="text-rose-300"> — {T("inauspicious yoga", "අසුබ යෝගයක්")}</span>}</p>
                <p>{T("Karana", "කරණය")}: <b>{r.chart.panchanga.karana}</b>{r.chart.panchanga.karana === "Vishti" && <span className="text-rose-300"> — {T("Vishti (Bhadra): avoid starting things", "විෂ්ටි (භද්‍රා): කටයුතු ආරම්භ නොකරන්න")}</span>}</p>
              </div>
            </div>
          </div>

          <Remedies chart={r.chart} planets={[{ id: r.houseLord, reasons: [si ? "ඔබ ඇසූ කාරණයේ අධිපති" : "lord of the matter you asked about"] }, ...(r.lagnaLord !== r.houseLord ? [{ id: r.lagnaLord, reasons: [si ? "ප්‍රශ්න ලග්නාධිපති (ප්‍රශ්නය අසන ඔබ)" : "lord of the Prashna lagna (you, the asker)"] }] : [])]} />
        </div>
      )}
    </div>
  );
}
