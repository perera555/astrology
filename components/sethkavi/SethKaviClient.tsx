"use client";
import { useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { NAKSHATRAS, SIGNS } from "@/lib/astro/constants";
import { INVOKE, PURPOSES } from "@/lib/sethkavi/options";
import { useLang } from "@/lib/i18n";

interface Result { title: string; verses: { lines: string[]; meaning: string }[]; note: string }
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
  const [prompt, setPrompt] = useState("");
  const [showBirth, setShowBirth] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  const fromBirth = (input: BirthInput) => {
    const c = computeChart(input);
    setNekatha(NAKSHATRAS[c.planets.Moon.nakshatra].sinhala);
    setLagna(SIGNS[c.lagna.sign].sinhala);
    if (!name) setName(input.name);
    setShowBirth(false);
  };

  const compose = async () => {
    setBusy(true); setErr(""); setRes(null);
    try {
      const r = await fetch("/api/seth-kavi", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, relation, purpose, invoke, verses, nekatha, lagna, prompt }) });
      const d = await r.json();
      if (!r.ok) setErr(d.error ?? "Error"); else setRes(d);
    } catch { setErr(T("Network error — please try again.", "ජාල දෝෂයකි — නැවත උත්සාහ කරන්න.")); }
    setBusy(false);
  };
  const text = res ? `${res.title}\n\n${res.verses.map((v) => v.lines.join("\n")).join("\n\n")}` : "";
  const field = "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🪷</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Seth Kavi", "සෙත් කවි")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Compose traditional Sinhala blessing verses (සිව්පද with එළිසමය) for a newborn, a birthday, a wedding, recovery, exams, a new home or a journey — with the person's name, nekatha and lagna.", "උපන් දරුවෙකුට, උපන්දිනයකට, මංගල්‍යයකට, සුවය පතා, විභාගයට, නව නිවසකට හෝ ගමනකට — නම, නැකත හා ලග්නය සමඟ සම්ප්‍රදායික සිව්පද සෙත් කවි රචනා කරන්න.")}</p>
      </div>

      <div className="glass space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">{T("Name of the person", "පුද්ගලයාගේ නම")} *<input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></label>
          <label className="text-sm">{T("Relationship (optional)", "සම්බන්ධතාව (අවශ්‍ය නම්)")}<input className={field} value={relation} onChange={(e) => setRelation(e.target.value)} maxLength={60} placeholder={T("e.g. our grandson", "උදා: අපේ මුනුපුරා")} /></label>
          <label className="text-sm">{T("Purpose", "අරමුණ")}<select className={field} value={purpose} onChange={(e) => setPurpose(e.target.value)}>{Object.entries(PURPOSES).map(([k, v]) => <option key={k} value={k}>{si ? label(v) : v.replace(/ \(.+\)$/, "")}</option>)}<option value="">{T("Other — describe below", "වෙනත් — පහත විස්තර කරන්න")}</option></select></label>
          <label className="text-sm">{T("Invocation", "ආරාධනාව")}<select className={field} value={invoke} onChange={(e) => setInvoke(e.target.value)}>{Object.entries(INVOKE).map(([k, v]) => <option key={k} value={k}>{si ? label(v) : v.replace(/ \(.+\)$/, "")}</option>)}</select></label>
          <label className="text-sm">{T("Nekatha (optional)", "නැකත (අවශ්‍ය නම්)")}<select className={field} value={nekatha} onChange={(e) => setNekatha(e.target.value)}><option value="">—</option>{NAKSHATRAS.map((n) => <option key={n.index} value={n.sinhala}>{n.sinhala} ({n.name})</option>)}</select></label>
          <label className="text-sm">{T("Lagna (optional)", "ලග්නය (අවශ්‍ය නම්)")}<select className={field} value={lagna} onChange={(e) => setLagna(e.target.value)}><option value="">—</option>{SIGNS.map((s) => <option key={s.index} value={s.sinhala}>{s.sinhala} ({s.sanskrit})</option>)}</select></label>
          <label className="text-sm">{T("Number of verses", "කවි ගණන")}<input type="number" min={2} max={8} className={field} value={verses} onChange={(e) => setVerses(Math.min(8, Math.max(2, Number(e.target.value) || 4)))} /></label>
        </div>
        <button type="button" onClick={() => setShowBirth(!showBirth)} className="btn-ghost text-sm">🪐 {showBirth ? T("Hide birth details", "උපත් විස්තර සඟවන්න") : T("Fill nekatha & lagna from birth details", "උපත් විස්තර වලින් නැකත හා ලග්නය පුරවන්න")}</button>
        {showBirth && <BirthForm storageKey="astro.sethkavi" submitLabel={T("Use these details", "මෙම විස්තර භාවිත කරන්න")} onSubmit={fromBirth} />}
        <label className="block text-sm">{T("Your wishes / prompt (optional) — what should the verses say?", "ඔබේ පැතුම් (අවශ්‍ය නම්) — කවිවල කුමක් කිව යුතුද?")}
          <textarea className={`${field} min-h-24`} value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={600} placeholder={T("e.g. She is starting university in Colombo; wish her courage, good friends and success.", "උදා: ඇය කොළඹ විශ්වවිද්‍යාලයට ඇතුළු වේ; ධෛර්යය, හොඳ මිතුරන් හා සාර්ථකත්වය පතන්න.")} />
          <span className="text-xs text-muted">{prompt.length}/600</span>
        </label>
        <button type="button" disabled={busy || !name.trim()} onClick={compose} className="btn-gold w-full disabled:opacity-50">{busy ? T("Composing…", "රචනා කරමින්…") : T("Compose seth kavi", "සෙත් කවි රචනා කරන්න")}</button>
        {err && <p className="rounded bg-rose-500/15 p-3 text-sm text-rose-200">{err}</p>}
      </div>

      {res && (
        <div id="sethkavi-report" className="glass mt-8 p-6 text-center">
          <h2 className="font-display text-2xl text-amber-200">{res.title}</h2>
          <p className="text-sm text-muted">{name}{nekatha ? ` · ${nekatha}` : ""}{lagna ? ` · ${lagna}` : ""}</p>
          <div className="mt-6 space-y-6">
            {res.verses.map((v, i) => (
              <div key={i}>
                {v.lines.map((l, j) => <p key={j} className="text-lg leading-relaxed">{l}</p>)}
                {!si && v.meaning && <p className="mt-1 text-xs italic text-muted">{v.meaning}</p>}
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted">{T("Composed with AI assistance. As with any seth kavi, have an elder, teacher or poet read it before it is used in a ceremony.", "AI සහායෙන් රචනා කළ කවි. ඕනෑම සෙත් කවියක් මෙන්, උත්සවයකදී භාවිතයට පෙර වැඩිහිටියෙකු, ගුරුවරයෙකු හෝ කවියෙකු ලවා කියවා බලන්න.")}</p>
          <div className="no-print mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-ghost text-sm" onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "✓" : "📋"} {T("Copy", "පිටපත් කරන්න")}</button>
            <PdfButton targetId="sethkavi-report" filename={`${name} seth kavi`} />
            <button type="button" className="btn-ghost text-sm" onClick={compose} disabled={busy}>🔁 {T("Compose again", "නැවත රචනා කරන්න")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
