"use client";
import { useCallback, useEffect, useState } from "react";
import { YogiFigure } from "@/components/Yogi";
import PdfButton from "@/components/PdfButton";
import Tx from "@/components/Tx";
import Remedies from "@/components/Remedies";
import { NAKSHATRAS, REMEDIES } from "@/lib/astro/constants";
import { PRASHNA_TOPICS, judgePrashna } from "@/lib/astro/prashna";
import { useLang } from "@/lib/i18n";
import { PL_SI } from "@/lib/si/base";
import { NAK_SI } from "@/lib/si/readings";
import { UI_SI_MAP } from "@/lib/si/misc";
import { MANTRA_SI, REMEDY_SI } from "@/lib/astro/remedies-si";
import { trackEvent } from "@/lib/track";
import SinglishInput from "@/components/SinglishInput";

const PLACE = { place: "Colombo, Sri Lanka", lat: 6.9271, lon: 79.8612, timezone: "Asia/Colombo" };

const HOW = {
  si: [
    ["🧘 ධ්‍යානය (භාවනාව)", "පැරණි යෝගීන් සහ ඍෂිවරුන් දිගු කාලයක් භාවනා කර සිත සම්පූර්ණයෙන් නිශ්චල කළහ. නිශ්චල සිත දියෙහි පිළිබිඹුවක් මෙන් පැහැදිලිව දේවල් දකී."],
    ["👁 දිව්‍ය චක්ෂුව", "බෞද්ධ සහ වෛදික සම්ප්‍රදායන්හි, ගැඹුරු සමාධියෙන් ලැබෙන ‘දිව්‍ය චක්ෂුව’ (දිබ්බ චක්ඛු) මගින් සත්වයන්ගේ කර්මය සහ එහි ප්‍රතිඵල දැකිය හැකි බව සඳහන් වේ."],
    ["📜 නාඩි ඍෂිවරු", "අගස්ත්‍ය, භෘගු වැනි ඍෂිවරු භාවනාවෙන් දුටු දේ තල් කොළවල ලියා තැබූ බව නාඩි සම්ප්‍රදාය පවසයි."],
    ["❓ ප්‍රශ්න ශාස්ත්‍රය", "යෝගියෙක් ප්‍රශ්නයක් ඇසූ මොහොතේ ග්‍රහ පිහිටීම කියවයි — එම මොහොතේ සිත සහ විශ්වය එකට ගැළපේ යැයි විශ්වාස කෙරේ. මෙම පිටුවේ කියවීම එම ක්‍රමයට ගණනය කෙරේ."],
  ],
  en: [
    ["🧘 Dhyana (meditation)", "The ancient yogis and rishis meditated until the mind became completely still. A still mind sees clearly, like a reflection on calm water."],
    ["👁 The divine eye", "Buddhist and Vedic traditions describe the ‘divine eye’ (dibba cakkhu), gained through deep samadhi, which sees beings' karma and where it leads."],
    ["📜 The Nadi rishis", "The Nadi tradition says sages such as Agastya and Bhrigu wrote what they saw in meditation on palm leaves."],
    ["❓ Prashna", "A yogi reads the planets at the exact moment a question is asked — the mind and the cosmos are believed to align in that moment. This page calculates its reading that way."],
  ],
};

export default function YogiClient() {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const [topic, setTopic] = useState("job");
  const [question, setQuestion] = useState("");
  const [phase, setPhase] = useState<"idle" | "meditate" | "done">("idle");
  const [left, setLeft] = useState(60);
  const [breath, setBreath] = useState<"in" | "hold" | "out">("in");
  const [result, setResult] = useState<ReturnType<typeof judgePrashna> | null>(null);

  const finish = useCallback(() => {
    setResult(judgePrashna(topic, PLACE));
    setPhase("done");
    trackEvent("horoscope");
    setTimeout(() => document.getElementById("yogi-report")?.scrollIntoView({ behavior: "smooth" }), 200);
  }, [topic]);

  useEffect(() => {
    if (phase !== "meditate") return;
    if (left <= 0) { finish(); return; }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    const cycle = (60 - left) % 12;
    setBreath(cycle < 4 ? "in" : cycle < 6 ? "hold" : "out");
    return () => clearTimeout(t);
  }, [phase, left, finish]);

  const T = (en: string, s: string) => (si ? s : en);
  const nk = result ? NAKSHATRAS[result.chart.planets.Moon.nakshatra] : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <YogiFigure size={230} />
        <h1 className="mt-2 font-display text-4xl gold-text md:text-5xl">{T("Yogi Meditation Reading", "යෝගී භාවනා අනාවැකි")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("How meditating yogis see the future — and a guided meditation after which the yogi reads your moment.", "භාවනා කරන යෝගීන් අනාගතය දකින ආකාරය — සහ ඔබ භාවනා කළ පසු යෝගී තුමා ඔබේ මොහොත කියවයි.")}</p>
      </div>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        {HOW[si ? "si" : "en"].map(([h, b]) => (
          <div key={h} className="glass p-5">
            <p className="font-display text-lg text-amber-100">{h}</p>
            <p className="mt-2 text-sm leading-relaxed">{b}</p>
          </div>
        ))}
      </section>

      {phase === "idle" && (
        <section className="glass mt-10 space-y-5 p-6">
          <p className="font-display text-xl text-amber-100">{T("1. Choose what you want to know", "1. ඔබට දැනගැනීමට අවශ්‍ය දේ තෝරන්න")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {PRASHNA_TOPICS.map((x) => (
              <button key={x.id} onClick={() => setTopic(x.id)} className={`rounded-xl border px-3 py-3 text-sm ${topic === x.id ? "border-amber-300 bg-amber-300/15" : "border-white/10 hover:border-white/30"}`}>
                <span className="text-xl">{x.icon}</span><br />{si ? UI_SI_MAP[x.name] ?? x.name : x.name}
              </button>
            ))}
          </div>
          <SinglishInput value={question} onChange={setQuestion} placeholder={T("Your question (optional)", "ඔබේ ප්‍රශ්නය (අත්‍යවශ්‍ය නැත)")} />
          <p className="font-display text-xl text-amber-100">{T("2. Meditate for one minute", "2. විනාඩියක් භාවනා කරන්න")}</p>
          <p className="text-sm text-muted">{T("Sit comfortably, close your eyes and follow the breathing circle. Keep your question in your heart.", "සුවපහසුව වාඩි වී, ඇස් වසා, හුස්ම රවුම අනුගමනය කරන්න. ඔබේ ප්‍රශ්නය හදවතේ තබා ගන්න.")}</p>
          <button className="btn-gold" onClick={() => { setLeft(60); setPhase("meditate"); }}>🧘 {T("Begin meditation", "භාවනාව අරඹන්න")}</button>
        </section>
      )}

      {phase === "meditate" && (
        <section className="glass mt-10 p-8 text-center">
          <div className="relative mx-auto grid h-56 w-56 place-items-center">
            <div className="absolute inset-0 rounded-full bg-amber-300/15 transition-transform ease-in-out" style={{ transform: `scale(${breath === "in" ? 1 : breath === "hold" ? 1 : 0.55})`, transitionDuration: breath === "hold" ? "0s" : "4s" }} />
            <span className="relative font-display text-2xl text-amber-100">
              {breath === "in" ? T("Breathe in…", "හුස්ම ගන්න…") : breath === "hold" ? T("Hold…", "රඳවා ගන්න…") : T("Breathe out…", "හුස්ම පිට කරන්න…")}
            </span>
          </div>
          <p className="mt-6 font-display text-4xl gold-text">{left}</p>
          {question && <p className="mt-2 text-amber-200">“{question}”</p>}
          <button className="mt-4 text-xs text-muted underline" onClick={finish}>{T("Finish now", "දැන් අවසන් කරන්න")}</button>
        </section>
      )}

      {phase === "done" && result && nk && (
        <section id="yogi-report" className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-3xl gold-text">{T("The yogi's vision", "යෝගී තුමාගේ දර්ශනය")}</h2>
            <div className="no-print flex gap-2">
              <PdfButton targetId="yogi-report" filename={si ? "යෝගී අනාවැකි" : "yogi reading"} />
              <button className="btn-ghost text-sm" onClick={() => { setPhase("idle"); setResult(null); }}>{T("Meditate again", "නැවත භාවනා කරන්න")}</button>
            </div>
          </div>
          <div className="glass grid gap-6 p-6 md:grid-cols-[200px_1fr] md:items-center">
            <YogiFigure size={180} />
            <div className="space-y-3 leading-relaxed">
              <p><b className="text-amber-200">{T("Energy of this moment:", "මෙම මොහොතේ ශක්තිය:")}</b> {si ? `චන්ද්‍රයා ${nk.sinhala} නැකතේ ගමන් කරයි. ${NAK_SI[nk.index]}` : `The Moon is in ${nk.name}. ${nk.name} brings the energy of ${nk.deity.toLowerCase()}.`}</p>
              <p><b className="text-amber-200">{T("The answer:", "පිළිතුර:")}</b> <span className={`font-display text-2xl ${result.verdict === "YES" ? "text-emerald-300" : result.verdict === "NO" ? "text-rose-300" : "text-amber-300"}`}>{si ? { YES: "ඔව්", NO: "නැත", DELAYED: "ප්‍රමාද වී සිදු වේ" }[result.verdict] : result.verdict}</span></p>
              <p><b className="text-amber-200">{T("When:", "කවදාද:")}</b> {si ? { "soon — within weeks": "ඉක්මනින් — සති කිහිපයක් ඇතුළත", "slowly — after some months": "සෙමින් — මාස කිහිපයකට පසු", "in stages — within a few months": "අදියර වශයෙන් — මාස කිහිපයක් ඇතුළත" }[result.timing] ?? result.timing : result.timing}</p>
              <p><b className="text-amber-200">{T("What to do:", "කළ යුතු දේ:")}</b> {si ? `${PL_SI[result.houseLord]} ග්‍රහයා ශක්තිමත් කරන්න — ${REMEDY_SI[result.houseLord].day} දිනවල “${MANTRA_SI[result.houseLord]}” මන්ත්‍රය 108 වරක් ජප කරන්න, දිනපතා භාවනා කර කුසල් කරන්න.` : `Strengthen ${result.houseLord} — chant “${REMEDIES[result.houseLord].mantra}” 108 times on ${REMEDIES[result.houseLord].day}s, meditate daily and do good deeds.`}</p>
              <p className="text-sm text-muted">{T(`Moment lord: ${nk.lord} · your matter's lord: ${result.houseLord}`, `මොහොතේ අධිපති: ${planet(nk.lord)} · ඔබේ කාරණයේ අධිපති: ${planet(result.houseLord)}`)}</p>
            </div>
          </div>
          <div className="glass p-6">
            <p className="font-display text-lg text-amber-100">🔍 {T("Why — the signs the yogi saw", "ඇයි — යෝගී තුමා දුටු ලකුණු")}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {result.reasons.map((r) => (
                <li key={r.text} className={r.good ? "text-emerald-200" : "text-rose-200"}>{r.good ? "✓" : "✗"} {si && r.si ? r.si : <Tx>{r.text}</Tx>}</li>
              ))}
            </ul>
          </div>
          <Remedies planets={[{ id: result.houseLord, reasons: [si ? "ඔබ ඇසූ කාරණයේ අධිපති" : "lord of the matter you asked about"] }, { id: nk.lord, reasons: [si ? "මෙම මොහොතේ නැකත් අධිපති" : "lord of this moment's nakshatra"] }].filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)} />
        </section>
      )}
    </div>
  );
}
