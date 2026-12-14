"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import SinglishInput from "@/components/SinglishInput";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { NAKSHATRAS, SIGNS } from "@/lib/astro/constants";
import { INVOKE, PURPOSES } from "@/lib/sethkavi/options";
import { composeMulti, composeSethKavi, maxMulti, maxVerses, parseOwnVerses, readPrompt, type SethPoem } from "@/lib/sethkavi/verses";
import { useLang } from "@/lib/i18n";

const label = (s: string) => { const m = /\((.+)\)$/.exec(s); return m ? m[1] : s; };

export default function SethKaviClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [purpose, setPurpose] = useState("birth");
  const [invoke, setInvoke] = useState("triple");
  const [verses, setVerses] = useState(4);
  const [nekatha, setNekatha] = useState("");
  const [lagna, setLagna] = useState("");
  const [showBirth, setShowBirth] = useState(false);
  const [mode, setMode] = useState<"guided" | "manual">("guided");
  const [prompt, setPrompt] = useState("");
  const [ownText, setOwnText] = useState("");
  const [res, setRes] = useState<SethPoem | null>(null);
  const [copied, setCopied] = useState(false);
  const [pngBusy, setPngBusy] = useState(false);
  const read = useMemo(() => readPrompt(prompt, NAKSHATRAS.map((n) => n.sinhala), SIGNS.map((s) => s.sinhala)), [prompt]);
  const own = useMemo(() => parseOwnVerses(ownText), [ownText]);
  const manual = { purposes: read.purposes, invokes: read.invokes.length ? read.invokes : [invoke], nekatha: read.nekatha || nekatha, lagna: read.lagna || lagna, own };
  const max = mode === "manual" ? maxMulti(manual) : maxVerses({ purpose, invoke, nekatha, lagna });
  const manualReady = !!name.trim() && (read.purposes.length > 0 || own.length > 0);

  const fromBirth = (input: BirthInput) => {
    const c = computeChart(input);
    setNekatha(NAKSHATRAS[c.planets.Moon.nakshatra].sinhala);
    setLagna(SIGNS[c.lagna.sign].sinhala);
    if (!name) setName(input.name);
    setShowBirth(false);
  };

  const compose = (again = false) => {
    const avoid = again && res ? res.verses.map((v) => v.id) : [];
    setRes(mode === "manual" ? composeMulti({ ...manual, name, verses }, Math.random, avoid) : composeSethKavi({ name, purpose, invoke, nekatha, lagna, verses }, Math.random, avoid));
  };

  const downloadPng = async () => {
    const el = document.getElementById("sethkavi-card");
    if (!el) return;
    setPngBusy(true);
    try {
      const { default: html2canvas } = await import("html2canvas-pro");
      const canvas = await html2canvas(el, { backgroundColor: "#0b0820", scale: 2 });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${name.replace(/[^\p{L}\p{N}\- ]+/gu, "").trim() || "seth kavi"} seth kavi.png`;
      a.click();
    } finally { setPngBusy(false); }
  };

  const text = res ? `${res.title}\n\n${res.verses.map((v) => v.lines.join("\n")).join("\n\n")}` : "";
  const field = "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🪷</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Seth Kavi", "සෙත් කවි")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Sinhala blessing verses for a newborn, a birthday, a wedding, recovery, exams, a new home, a business, a journey or a difficult planetary period — invoking the Triple Gem, the Sri Maha Bodhi or the gods, with the person's name, nekatha and lagna. A different combination every time.", "උපන් දරුවෙකුට, උපන්දිනයකට, මංගල්‍යයකට, සුවය පතා, විභාගයට, නව නිවසකට, ව්‍යාපාරයකට, ගමනකට හෝ ග්‍රහ අපල කාලයකට සෙත් කවි — තෙරුවන්, ශ්‍රී මහා බෝධිය හෝ දෙවිවරුන් සිහිපත් කරමින්, නම, නැකත හා ලග්නය සමඟ. සෑම වරම වෙනස් එකතුවක්.")}</p>
      </div>

      <div className="glass space-y-4 p-5">
        <div className="flex gap-1 rounded-xl bg-black/20 p-1">
          {([["guided", "📝", "Guided form", "පෝරමය"], ["manual", "✍️", "Manual prompt", "මගේම විස්තරය"]] as const).map(([m, icon, en, s]) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={`flex-1 rounded-lg px-3 py-2 text-sm ${mode === m ? "bg-amber-400/20 text-amber-100 ring-1 ring-amber-300/40" : "text-muted hover:bg-white/5"}`}>{icon} {T(en, s)}</button>
          ))}
        </div>
        {mode === "manual" && (
          <div className="space-y-3">
            <label className="block text-sm">{T("Describe what you want — who it is for, the occasion, the gods to invoke, nekatha / lagna. Tap අ to type in Singlish.", "ඔබට අවශ්‍ය දේ ලියන්න — කා සඳහාද, අවස්ථාව, ආරාධනා කළ යුතු දෙවිවරු, නැකත / ලග්නය. Singlish වලින් ලිවීමට අ ඔබන්න.")}
              <SinglishInput multiline rows={4} className={field} value={prompt} onChange={setPrompt} placeholder={T("e.g. අම්මාගේ 70 උපන්දිනයට, පත්තිනි හා කතරගම දෙවියන්ට, රෙහෙණ නැකත, නිරෝගී සුවය පතා", "උදා: අම්මාගේ 70 උපන්දිනයට, පත්තිනි හා කතරගම දෙවියන්ට, රෙහෙණ නැකත, නිරෝගී සුවය පතා")} />
            </label>
            <p className="rounded-lg bg-black/20 p-2 text-xs">
              🔎 {T("Understood", "තේරුම් ගත් දේ")}: {[
                ...read.purposes.map((k) => (si ? label(PURPOSES[k]) : PURPOSES[k].replace(/ \(.+\)$/, ""))),
                ...read.invokes.map((k) => (si ? label(INVOKE[k]) : INVOKE[k].replace(/ \(.+\)$/, "").split(" — ")[0])),
                read.nekatha && `${T("nekatha", "නැකත")} ${read.nekatha}`, read.lagna && `${T("lagna", "ලග්නය")} ${read.lagna}`,
              ].filter(Boolean).join(" · ") || T("nothing yet — mention the occasion (birthday, wedding, exam, journey, new house, illness…) and the gods", "තවම කිසිවක් නැත — අවස්ථාව (උපන්දිනය, විවාහය, විභාගය, ගමන, නව නිවස, අසනීපය…) හා දෙවිවරුන් සඳහන් කරන්න")}
            </p>
            <label className="block text-sm">{T("Your own verses (optional) — typed lines are added to the poem exactly as written; leave a blank line between verses.", "ඔබේම කවි (අවශ්‍ය නම්) — ලියන පේළි එලෙසම කවියට එක් වේ; කවි අතර හිස් පේළියක් තබන්න.")}
              <SinglishInput multiline rows={5} className={field} value={ownText} onChange={setOwnText} placeholder="..." />
            </label>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">{T("Name of the person (Sinhala is best)", "පුද්ගලයාගේ නම (සිංහලෙන්)")} *<SinglishInput value={name} onChange={setName} placeholder={T("e.g. නිමල්", "උදා: නිමල්")} /></label>
          <label className="text-sm">{T("Relationship (optional)", "සම්බන්ධතාව (අවශ්‍ය නම්)")}<input className={field} value={relation} onChange={(e) => setRelation(e.target.value)} maxLength={60} placeholder={T("e.g. our grandson", "උදා: අපේ මුනුපුරා")} /></label>
          {mode === "guided" && <label className="text-sm">{T("Purpose", "අරමුණ")}<select className={field} value={purpose} onChange={(e) => setPurpose(e.target.value)}>{Object.entries(PURPOSES).map(([k, v]) => <option key={k} value={k}>{si ? label(v) : v.replace(/ \(.+\)$/, "")}</option>)}</select></label>}
          <label className="text-sm">{mode === "manual" ? T("Invocation if none is named above", "ඉහත සඳහන් නොකළේ නම් ආරාධනාව") : T("Invocation", "ආරාධනාව")}<select className={field} value={invoke} onChange={(e) => setInvoke(e.target.value)}>{Object.entries(INVOKE).map(([k, v]) => <option key={k} value={k}>{si ? label(v) : v.replace(/ \(.+\)$/, "").split(" — ")[0]}</option>)}</select></label>
          <label className="text-sm">{T("Nekatha (optional)", "නැකත (අවශ්‍ය නම්)")}<select className={field} value={nekatha} onChange={(e) => setNekatha(e.target.value)}><option value="">—</option>{NAKSHATRAS.map((n) => <option key={n.index} value={n.sinhala}>{n.sinhala} ({n.name})</option>)}</select></label>
          <label className="text-sm">{T("Lagna (optional)", "ලග්නය (අවශ්‍ය නම්)")}<select className={field} value={lagna} onChange={(e) => setLagna(e.target.value)}><option value="">—</option>{SIGNS.map((s) => <option key={s.index} value={s.sinhala}>{s.sinhala} ({s.sanskrit})</option>)}</select></label>
          <label className="text-sm">{T("Number of verses", "කවි ගණන")} ({T("up to", "උපරිම")} {max})<input type="number" min={2} max={max} className={field} value={Math.min(verses, max)} onChange={(e) => setVerses(Math.min(max, Math.max(2, Number(e.target.value) || 4)))} /></label>
        </div>
        <button type="button" onClick={() => setShowBirth(!showBirth)} className="btn-ghost text-sm">🪐 {showBirth ? T("Hide birth details", "උපත් විස්තර සඟවන්න") : T("Fill nekatha & lagna from birth details", "උපත් විස්තර වලින් නැකත හා ලග්නය පුරවන්න")}</button>
        {showBirth && <BirthForm storageKey="astro.sethkavi" submitLabel={T("Use these details", "මෙම විස්තර භාවිත කරන්න")} onSubmit={fromBirth} />}
        <button type="button" disabled={mode === "manual" ? !manualReady : !name.trim()} onClick={() => compose()} className="btn-gold w-full disabled:opacity-50">{T("Compose seth kavi", "සෙත් කවි සකසන්න")}</button>
      </div>

      {res && (
        <div id="sethkavi-report" className="mt-8 space-y-3">
          <div id="sethkavi-card" className="glass p-6 text-center">
            <h2 className="font-display text-2xl text-amber-200">{res.title}</h2>
            <p className="text-sm text-muted">{[name, relation, nekatha, lagna].filter(Boolean).join(" · ")}</p>
            <div className="mt-6 space-y-6">
              {res.verses.map((v, i) => (
                <div key={i}>
                  {v.lines.map((l, j) => <p key={j} className="text-lg leading-relaxed">{l}</p>)}
                  {!si && <p className="mt-1 text-xs italic text-muted">{v.meaning}</p>}
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted">{T("Made from a bank of hand-written blessing verses. As with any seth kavi, have an elder, teacher or poet read it before it is used in a ceremony.", "අතින් ලියූ සෙත් පැතුම් කවි එකතුවකින් සකස් කළ කවි. ඕනෑම සෙත් කවියක් මෙන්, උත්සවයකදී භාවිතයට පෙර වැඩිහිටියෙකු, ගුරුවරයෙකු හෝ කවියෙකු ලවා කියවා බලන්න.")}</p>
          </div>
          <div className="no-print flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-ghost text-sm" onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "✓" : "📋"} {T("Copy", "පිටපත් කරන්න")}</button>
            <button type="button" className="btn-ghost text-sm" onClick={downloadPng} disabled={pngBusy}>🖼️ {pngBusy ? "…" : T("Download PNG", "PNG බාගන්න")}</button>
            <PdfButton targetId="sethkavi-report" filename={`${name || "seth kavi"} seth kavi`} />
            <button type="button" className="btn-ghost text-sm" onClick={() => compose(true)}>🔁 {T("Another combination", "වෙනත් එකතුවක්")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
