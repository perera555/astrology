"use client";
import { useEffect, useState } from "react";
import Tx from "@/components/Tx";
import { HAND_GUIDE, PALM_FEATURES } from "@/lib/palm/data";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";
import Remedies, { type KarmaPlanet } from "@/components/Remedies";
import PdfButton from "@/components/PdfButton";
import PalmPic from "@/components/palm/PalmPic";
import { PALM_SI } from "@/lib/si/misc";
import { PL_SI } from "@/lib/si/base";
import TenYearNumerology from "@/components/TenYearNumerology";
import type { PlanetId } from "@/lib/astro/constants";

// Palm features → ruling planet (Samudrika Shastra)
const LINE_PLANET: Record<string, PlanetId> = { heart: "Venus", head: "Mercury", life: "Mars", fate: "Saturn", sun: "Sun", marriage: "Venus", thumb: "Mars" };
const MOUNT_PLANET: Record<string, PlanetId> = { jupiter: "Jupiter", saturn: "Saturn", apollo: "Sun", mercury: "Mercury", venus: "Venus", luna: "Moon", mars: "Mars" };
const WEAK = ["chained", "broken", "short", "none", "wavy", "close", "straight", "many"];

function palmKarma(sel: Record<string, string>, si = false): KarmaPlanet[] {
  const m = new Map<PlanetId, string[]>();
  const add = (id: PlanetId, r: string) => m.set(id, [...(m.get(id) ?? []), r]);
  for (const [f, o] of Object.entries(sel)) {
    if (LINE_PLANET[f] && WEAK.includes(o)) add(LINE_PLANET[f], si ? `ඔබේ ${PALM_FEATURES.find((x) => x.id === f)?.sinhala ?? f} දුර්වලයි (${PALM_SI[f]?.options[o]?.[0] ?? o}) — ${PL_SI[LINE_PLANET[f]]} ශක්තිමත් කරන්න` : `your ${f} line is ${o} — strengthen ${LINE_PLANET[f]}`);
  }
  if (sel.mount && MOUNT_PLANET[sel.mount]) add(MOUNT_PLANET[sel.mount], si ? "ඔබේ වඩාත්ම කැපී පෙනෙන පර්වතය — එහි ශක්තිය හොඳින් යොදා ගැනීමට මෙම ග්‍රහයා සමබරව තබා ගන්න" : "your most prominent mount — keep this planet balanced so its strength is used well");
  if (m.size === 0) add("Jupiter", si ? "සාමාන්‍ය ආරක්ෂාව සහ වාසනාව" : "general protection and good fortune");
  return [...m.entries()].map(([id, reasons]) => ({ id, reasons }));
}

function PalmDiagram({ active, flip }: { active: string | null; flip: boolean }) {
  const on = (id: string) => (active === id ? 1 : 0.35);
  const w = (id: string) => (active === id ? 5 : 3);
  return (
    <svg viewBox="0 0 300 400" className="w-full max-w-xs drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)]" style={{ transform: flip ? "scaleX(-1)" : undefined }}>
      <defs>
        <linearGradient id="skin" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#3a2d6e" />
          <stop offset="1" stopColor="#1b1446" />
        </linearGradient>
      </defs>
      {/* hand outline: LEFT palm facing the viewer (thumb on the left) */}
      <path d="M95 390 C70 330 60 280 62 240 C40 215 18 180 22 160 C28 145 48 150 60 170 L80 200 L78 90 C78 72 100 70 102 90 L108 175 L112 60 C112 40 138 40 138 60 L140 170 L148 70 C150 50 176 52 174 72 L170 180 L186 100 C190 82 214 86 210 106 L196 220 C200 270 200 320 205 390 Z" fill="url(#skin)" stroke="#e9c46a" strokeWidth="2" />
      {/* mounts */}
      <g opacity={active === "mount" ? 0.9 : 0.25} fill="#14b8a6">
        <circle cx="95" cy="190" r="12" /><circle cx="125" cy="182" r="12" /><circle cx="155" cy="185" r="12" /><circle cx="182" cy="200" r="11" />
        <ellipse cx="95" cy="300" rx="24" ry="34" /><ellipse cx="178" cy="310" rx="18" ry="34" />
      </g>
      <path d="M190 215 C160 205 120 210 92 222" stroke="#f43f5e" strokeWidth={w("heart")} opacity={on("heart")} fill="none" strokeLinecap="round" />
      <path d="M190 250 C150 240 115 238 85 230" stroke="#38bdf8" strokeWidth={w("head")} opacity={on("head")} fill="none" strokeLinecap="round" />
      <path d="M85 232 C110 270 115 320 112 370" stroke="#22c55e" strokeWidth={w("life")} opacity={on("life")} fill="none" strokeLinecap="round" />
      <path d="M140 375 C140 320 138 260 134 205" stroke="#a78bfa" strokeWidth={w("fate")} opacity={on("fate")} fill="none" strokeLinecap="round" />
      <path d="M165 340 C163 300 160 250 158 205" stroke="#f97316" strokeWidth={w("sun")} opacity={on("sun")} fill="none" strokeLinecap="round" strokeDasharray="6 5" />
      <g stroke="#ec4899" strokeWidth={w("marriage")} opacity={on("marriage")} strokeLinecap="round">
        <line x1="194" y1="196" x2="182" y2="196" /><line x1="195" y1="204" x2="184" y2="204" />
      </g>
      <path d="M62 240 C50 220 32 190 28 165" stroke="#eab308" strokeWidth={w("thumb")} opacity={on("thumb")} fill="none" />
      <rect x="2" y="2" width="296" height="396" fill="none" stroke={active === "shape" ? "#fbbf24" : "transparent"} strokeWidth="2" rx="20" />
    </svg>
  );
}

export default function PalmClient() {
  const { t, lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s2: string) => (si ? s2 : en);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [sel, setSel] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string | null>("heart");
  const [img, setImg] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!show) return;
    try { localStorage.setItem("astro.palm", JSON.stringify(sel)); } catch {}
  }, [show, sel]);
  const [analysing, setAnalysing] = useState(false);
  const [aiMsg, setAiMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [uncertain, setUncertain] = useState<string[]>([]);

  async function onPhoto(file: File) {
    setImg(URL.createObjectURL(file));
    setAiMsg(null);
    setAnalysing(true);
    try {
      // Resize to max 1280px JPEG before sending
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * scale);
      c.height = Math.round(bmp.height * scale);
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
      const image = c.toDataURL("image/jpeg", 0.85);
      const r = await fetch("/api/palm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image, gender }) });
      const d = await r.json();
      if (r.status === 503) throw new Error(lang === "si" ? "ස්වයංක්‍රීය අත්ල විශ්ලේෂණය තවම සක්‍රිය කර නැත (වෙබ් අඩවියේ AI යතුර එකතු කළ යුතුයි). එතෙක් පහත ප්‍රශ්නවලට ඔබේ අත්ල බලා පිළිතුරු තෝරන්න." : "Automatic palm analysis is not switched on yet (the site's AI key must be added). Until then, please look at your palm and choose the answers below.");
      if (!r.ok) throw new Error(d.error);
      setSel((s) => ({ ...s, ...d.selections }));
      setUncertain(d.uncertain ?? []);
      setAiMsg({ ok: true, text: si ? `✓ ප්‍රශ්න ${PALM_FEATURES.length}න් ${Object.keys(d.selections).length}කට ස්වයංක්‍රීයව පිළිතුරු දෙන ලදී. ඕනෑම පිළිතුරක් වෙනස් කළ හැක — කියවීම වහාම යාවත්කාලීන වේ.` : `✓ ${Object.keys(d.selections).length} of ${PALM_FEATURES.length} questions answered automatically. ${d.note ?? ""} You can change any answer — the reading updates instantly.` });
      if (Object.keys(d.selections).length) {
        setShow(true);
        trackEvent("palm");
        setTimeout(() => document.getElementById("palm-result")?.scrollIntoView({ behavior: "smooth" }), 150);
      }
    } catch (e) {
      setAiMsg({ ok: false, text: (e as Error).message || "Automatic analysis failed — please choose the options manually." });
    } finally {
      setAnalysing(false);
    }
  }

  const done = PALM_FEATURES.filter((f) => sel[f.id]).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">✋</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{t("p.title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{t("p.sub")}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="glass p-5">
            <div className="grid grid-cols-2 gap-2">
              {(["male", "female"] as const).map((g) => (
                <button key={g} onClick={() => setGender(g)} className={`rounded-xl border px-3 py-2 text-sm ${gender === g ? "border-amber-300 bg-amber-300/15" : "border-white/15 text-muted"}`}>
                  {g === "male" ? `👨 ${t("form.gents")}` : `👩 ${t("form.ladies")}`}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted"><Tx>{HAND_GUIDE[gender]}</Tx></p>
          </div>
          <div className="glass grid place-items-center p-5">
            {img ? (
              <img src={img} alt="Your palm" className="max-h-96 rounded-xl object-contain" />
            ) : (
              <>
                {/* The base drawing is a LEFT palm (thumb on the viewer's left); mirror it for gents' right hand */}
                <PalmDiagram active={active} flip={gender === "male"} />
                <p className="mt-2 rounded-full bg-amber-300/15 px-3 py-1 text-sm font-semibold text-amber-200">
                  {gender === "male" ? T("👨 Gents — RIGHT hand", "👨 පිරිමි — දකුණු අත") : T("👩 Ladies — LEFT hand", "👩 ගැහැණු — වම් අත")}
                </p>
              </>
            )}
            <label className="btn-ghost mt-4 cursor-pointer text-sm">
              📷 {img ? T("Change photo", "ඡායාරූපය වෙනස් කරන්න") : si ? `${gender === "female" ? "වම්" : "දකුණු"} අත්ලේ ඡායාරූපය යවන්න` : `Upload ${gender === "female" ? "LEFT" : "RIGHT"} palm photo`}
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPhoto(f); }} />
            </label>
            {analysing && <p className="mt-3 animate-pulse text-sm text-amber-200">🔍 {T("Reading your palm lines…", "ඔබේ අත්ලේ රේඛා කියවමින්…")}</p>}
            {aiMsg && <p className={`mt-3 rounded-lg p-2 text-xs ${aiMsg.ok ? "bg-emerald-400/15 text-emerald-200" : "bg-rose-400/15 text-rose-200"}`}>{aiMsg.text}</p>}
            {img && <button className="mt-2 text-xs text-muted underline" onClick={() => setImg(null)}>{T("Show line diagram", "රේඛා රූප සටහන පෙන්වන්න")}</button>}
            <p className="mt-2 text-center text-xs text-muted">
              {T("One palm is enough. Take the photo in good light with the palm open and flat. The photo is sent to an AI service to detect the lines automatically and is not stored. You can still change any choice.", "එක් අත්ලක් ප්‍රමාණවත්. හොඳ ආලෝකයේ, අත්ල විවෘතව සහ පැතලිව ඡායාරූපය ගන්න. රේඛා ස්වයංක්‍රීයව හඳුනා ගැනීමට ඡායාරූපය AI සේවාවකට යවන අතර එය ගබඩා නොකෙරේ. ඔබට ඕනෑම පිළිතුරක් වෙනස් කළ හැක. ඔබේ අත්ල බලා, පහත එක් එක් පින්තූරය සමඟ සසඳා තෝරන්නත් පුළුවන්.")}
            </p>
          </div>
        </aside>

        <div className="space-y-5">
          {PALM_FEATURES.map((f, idx) => (
            <div key={f.id} className={`glass p-5 transition ${active === f.id ? "ring-1 ring-amber-300/60" : ""}`} onMouseEnter={() => setActive(f.id)} onFocus={() => setActive(f.id)}>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg" style={{ color: f.color }}>{idx + 1}. {si ? f.sinhala : <>{f.title} <span className="text-sm text-muted">· {f.sinhala}</span></>}</h3>
                {sel[f.id] && <span className={`text-xs ${uncertain.includes(f.id) ? "text-amber-300" : "text-emerald-300"}`}>{uncertain.includes(f.id) ? T("? please check", "? කරුණාකර පරීක්ෂා කරන්න") : "✓"}</span>}
              </div>
              <p className="mt-1 text-sm text-muted"><Tx>{f.hint}</Tx></p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {f.options.map((o) => (
                  <button key={o.id} onClick={() => { setSel({ ...sel, [f.id]: o.id }); setActive(f.id); }} className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition ${sel[f.id] === o.id ? "border-amber-300 bg-amber-300/10 text-amber-50" : "border-white/10 hover:border-white/30"}`}>
                    <PalmPic feature={f.id} option={o.id} color={f.color} flip={gender === "male"} />
                    <span><Tx>{o.label}</Tx></span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-sm text-muted">{done} / {PALM_FEATURES.length} {T("selected", "තෝරා ඇත")}</p>
            <button className="btn-gold" disabled={done === 0} onClick={() => { setShow(true); trackEvent("palm"); setTimeout(() => document.getElementById("palm-result")?.scrollIntoView({ behavior: "smooth" }), 50); }}>
              {t("p.read")} ✦
            </button>
          </div>

          {show && (
            <div id="palm-result" className="glass fade-up scroll-mt-24 p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-3xl gold-text">{T("Your Complete Palm Reading", "ඔබේ සම්පූර්ණ අත්ල කියවීම")}</h2>
                <div className="flex gap-2">
                  <PdfButton targetId="palm-result" filename={si ? "අත්ල කියවීම" : "palm reading"} />
                  <button className="btn-ghost no-print text-sm" onClick={() => window.print()}>🖨 {t("print")}</button>
                </div>
              </div>
              <p className="mt-1 text-sm text-muted">{gender === "male" ? T("Gents — right hand", "පිරිමි — දකුණු අත") : T("Ladies — left hand", "ගැහැණු — වම් අත")} · {T("Hasta Samudrika Shastra", "හස්ත සාමුද්‍රිකා ශාස්ත්‍රය")}</p>
              <div className="mt-6 space-y-5">
                {PALM_FEATURES.filter((f) => sel[f.id]).map((f) => {
                  const o = f.options.find((x) => x.id === sel[f.id])!;
                  return (
                    <div key={f.id} className="border-l-4 pl-4" style={{ borderColor: f.color }}>
                      <p className="font-semibold" style={{ color: f.color }}>{si ? f.sinhala : f.title} — <Tx>{o.label}</Tx></p>
                      <p className="mt-1 leading-relaxed"><Tx>{o.reading}</Tx></p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-8 rounded-2xl bg-amber-300/10 p-5">
                <p className="font-display text-lg text-amber-100">✨ {T("Summary", "සාරාංශය")}</p>
                <p className="mt-2 leading-relaxed">
                  {si ? `ඔබේ අත ${sel.shape ? (PALM_SI.shape.options[sel.shape]?.[0].split(" — ")[0] ?? "") + " ශක්තිය" : "අද්විතීය ශක්ති මිශ්‍රණයක්"} පෙන්වයි. ${sel.fate === "deep" || sel.fate === "life" ? "ඉරණම ඔබේ වෘත්තියට ප්‍රබලව සහාය දක්වයි." : sel.fate === "none" ? "ඔබ ස්ථිර මාර්ගවලින් තොරව ඔබේම ඉරණම ලියයි." : "ඔබේ වෘත්තිය පරිච්ඡේද කිහිපයක් හරහා වර්ධනය වේ."} ${sel.heart === "curved" || sel.heart === "jupiter" ? "ආදරයේදී ඔබ උණුසුම්, පක්ෂපාතී සහ ත්‍යාගශීලීයි." : "ආදරයේදී ඔබ ප්‍රායෝගික සහ ස්ථාවරයි."} මතක තබා ගන්න: අත්ලේ රේඛා ඔබේ ක්‍රියා අනුව කාලයත් සමඟ වෙනස් වේ — ඔබේ උත්සාහය ඔබේ අනාගතය හැඩගස්වයි.` : <Tx>{`Your hand reveals ${sel.shape ? PALM_FEATURES[0].options.find((o) => o.id === sel.shape)!.label.split(" — ")[0].toLowerCase() + " energy" : "a unique blend of energies"}. ${sel.fate === "deep" || sel.fate === "life" ? "Destiny strongly supports your career." : sel.fate === "none" ? "You write your own destiny, free of fixed paths." : "Your career evolves through several chapters."} ${sel.heart === "curved" || sel.heart === "jupiter" ? "In love you are warm, loyal and giving." : "In love you are practical and steady."} Remember: the lines of the palm change over time with your actions — your effort shapes your future.`}</Tx>}
                </p>
              </div>
              <div className="mt-10">
                <TenYearNumerology intro="Palm lines show tendencies; add your date of birth to see how they unfold year by year over the next 10 years." />
              </div>
              <div className="mt-10">
                <Remedies planets={palmKarma(sel, si)} intro="In Samudrika Shastra every line and mount is ruled by a planet. Weak, broken or chained lines show karma to work on — and lines do change as you change your actions. Here are the remedies for the planets your palm highlights." />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
