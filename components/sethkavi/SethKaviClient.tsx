"use client";
import { useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { NAKSHATRAS, SIGNS } from "@/lib/astro/constants";
import { INVOKE, PURPOSES } from "@/lib/sethkavi/options";
import { useLang } from "@/lib/i18n";

interface Result { understood?: string; title: string; verses: { lines: string[]; meaning: string }[]; note: string }
interface Upload { name: string; type: string; data: string; preview?: string }
type Mode = "guided" | "manual" | "upload";
const label = (s: string) => { const m = /\((.+)\)$/.exec(s); return m ? m[1] : s; };
const MAX_PDF = 3 * 1024 * 1024;

/** Read a file as base64; photos are shrunk to ≤1600 px JPEG so uploads stay small. */
async function readUpload(f: File): Promise<Upload> {
  if (f.type === "application/pdf") {
    if (f.size > MAX_PDF) throw new Error("big");
    const buf = new Uint8Array(await f.arrayBuffer());
    let s = "";
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return { name: f.name, type: f.type, data: btoa(s) };
  }
  if (!f.type.startsWith("image/")) throw new Error("type");
  const url = URL.createObjectURL(f);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
    const jpg = c.toDataURL("image/jpeg", 0.85);
    return { name: f.name, type: "image/jpeg", data: jpg.split(",")[1], preview: jpg };
  } finally { URL.revokeObjectURL(url); }
}

export default function SethKaviClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [mode, setMode] = useState<Mode>("guided");
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [purpose, setPurpose] = useState("birth");
  const [invoke, setInvoke] = useState("triple");
  const [verses, setVerses] = useState(4);
  const [nekatha, setNekatha] = useState("");
  const [lagna, setLagna] = useState("");
  const [prompt, setPrompt] = useState("");
  const [upload, setUpload] = useState<Upload | null>(null);
  const [showBirth, setShowBirth] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const [pngBusy, setPngBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const fromBirth = (input: BirthInput) => {
    const c = computeChart(input);
    setNekatha(NAKSHATRAS[c.planets.Moon.nakshatra].sinhala);
    setLagna(SIGNS[c.lagna.sign].sinhala);
    if (!name) setName(input.name);
    setShowBirth(false);
  };

  const onFile = async (f?: File) => {
    if (!f) return;
    setErr("");
    try { setUpload(await readUpload(f)); }
    catch (e) { setErr((e as Error).message === "big" ? T("The PDF is too large — please use one under 3 MB.", "PDF ගොනුව විශාල වැඩියි — MB 3 ට අඩු ගොනුවක් භාවිත කරන්න.") : T("Please choose a PDF or an image (PNG, JPG, WebP).", "PDF හෝ රූපයක් (PNG, JPG, WebP) තෝරන්න.")); }
    if (fileRef.current) fileRef.current.value = "";
  };

  const canCompose = mode === "guided" ? !!name.trim() : mode === "manual" ? prompt.trim().length >= 10 : !!upload;
  const compose = async (again = false) => {
    const avoid = again && res ? res.verses.flatMap((v) => v.lines).slice(0, 16) : [];
    setBusy(true); setErr(""); setRes(null);
    try {
      const body = {
        name, relation, invoke, verses, nekatha, lagna, prompt,
        purpose: mode === "guided" ? purpose : "",
        file: mode === "upload" && upload ? { type: upload.type, data: upload.data } : undefined,
        avoid,
      };
      const r = await fetch("/api/seth-kavi", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({ error: r.status === 413 ? "The file is too large." : "Error" }));
      if (!r.ok) setErr(d.error ?? "Error"); else setRes(d);
    } catch { setErr(T("Network error — please try again.", "ජාල දෝෂයකි — නැවත උත්සාහ කරන්න.")); }
    setBusy(false);
  };

  const downloadPng = async () => {
    const el = document.getElementById("sethkavi-card");
    if (!el) return;
    setPngBusy(true);
    try {
      const { default: html2canvas } = await import("html2canvas-pro");
      const canvas = await html2canvas(el, { backgroundColor: "#0b0820", scale: 2, ignoreElements: (n) => n.classList?.contains("no-print") });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${(name || res?.title || "seth kavi").replace(/[^\p{L}\p{N}\- ]+/gu, "").trim() || "seth kavi"}.png`;
      a.click();
    } finally { setPngBusy(false); }
  };

  const text = res ? `${res.title}\n\n${res.verses.map((v) => v.lines.join("\n")).join("\n\n")}` : "";
  const field = "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm";
  const tab = (m: Mode, icon: string, en: string, s: string) => (
    <button type="button" onClick={() => { setMode(m); setErr(""); }} className={`flex-1 rounded-lg px-3 py-2 text-sm ${mode === m ? "bg-amber-400/20 text-amber-100 ring-1 ring-amber-300/40" : "text-muted hover:bg-white/5"}`}>{icon} {T(en, s)}</button>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🪷</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Seth Kavi", "සෙත් කවි")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Compose traditional Sinhala blessing verses (සිව්පද with එළිසමය) — from a simple form, from your own written prompt, or from a PDF or photo you upload (an old seth kavi, notes, a letter or a family story).", "සම්ප්‍රදායික සිව්පද සෙත් කවි රචනා කරන්න — සරල පෝරමයකින්, ඔබම ලියන විස්තරයකින්, හෝ ඔබ උඩුගත කරන PDF හෝ ඡායාරූපයකින් (පැරණි සෙත් කවියක්, සටහන්, ලිපියක් හෝ පවුලේ කතාවක්).")}</p>
      </div>

      <div className="glass space-y-4 p-5">
        <div className="flex gap-1 rounded-xl bg-black/20 p-1">
          {tab("guided", "📝", "Guided form", "පෝරමය")}
          {tab("manual", "✍️", "Manual prompt", "මගේම විස්තරය")}
          {tab("upload", "📎", "From upload", "උඩුගත කිරීමෙන්")}
        </div>

        {mode === "upload" && (
          <div className="space-y-2 rounded-xl border border-dashed border-amber-300/30 p-4 text-center"
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
            {!upload ? (
              <>
                <p className="text-sm">{T("Upload a PDF or a photo — the AI will read it and write seth kavi based on it.", "PDF හෝ ඡායාරූපයක් උඩුගත කරන්න — AI එය කියවා ඒ අනුව සෙත් කවි ලියයි.")}</p>
                <p className="text-xs text-muted">{T("e.g. an old seth kavi to rewrite, handwritten wishes, an invitation, a letter about the person. PDF up to 3 MB; photos are shrunk automatically.", "උදා: නැවත ලිවීමට පැරණි සෙත් කවියක්, අතින් ලියූ පැතුම්, ආරාධනා පත්‍රයක්, පුද්ගලයා ගැන ලිපියක්. PDF MB 3 දක්වා; ඡායාරූප ස්වයංක්‍රීයව කුඩා කෙරේ.")}</p>
                <button type="button" className="btn-ghost text-sm" onClick={() => fileRef.current?.click()}>📎 {T("Choose PDF or image", "PDF හෝ රූපය තෝරන්න")}</button>
              </>
            ) : (
              <div className="flex items-center justify-center gap-3">
                {upload.preview ? <img src={upload.preview} alt="" className="h-20 w-20 rounded object-cover" /> : <span className="text-4xl">📄</span>}
                <div className="text-left text-sm">
                  <p className="font-semibold">{upload.name}</p>
                  <button type="button" className="text-xs text-rose-300 underline" onClick={() => setUpload(null)}>{T("Remove", "ඉවත් කරන්න")}</button>
                </div>
              </div>
            )}
            <input ref={fileRef} type="file" accept="application/pdf,image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">{T("Name of the person", "පුද්ගලයාගේ නම")}{mode === "guided" ? " *" : ` (${T("optional", "අවශ්‍ය නම්")})`}<input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></label>
          <label className="text-sm">{T("Relationship (optional)", "සම්බන්ධතාව (අවශ්‍ය නම්)")}<input className={field} value={relation} onChange={(e) => setRelation(e.target.value)} maxLength={60} placeholder={T("e.g. our grandson", "උදා: අපේ මුනුපුරා")} /></label>
          {mode === "guided" && <label className="text-sm">{T("Purpose", "අරමුණ")}<select className={field} value={purpose} onChange={(e) => setPurpose(e.target.value)}>{Object.entries(PURPOSES).map(([k, v]) => <option key={k} value={k}>{si ? label(v) : v.replace(/ \(.+\)$/, "")}</option>)}<option value="">{T("Other — describe below", "වෙනත් — පහත විස්තර කරන්න")}</option></select></label>}
          <label className="text-sm">{T("Invocation", "ආරාධනාව")}<select className={field} value={invoke} onChange={(e) => setInvoke(e.target.value)}>{Object.entries(INVOKE).map(([k, v]) => <option key={k} value={k}>{si ? label(v) : v.replace(/ \(.+\)$/, "").split(" — ")[0]}</option>)}</select></label>
          {mode === "guided" && <>
            <label className="text-sm">{T("Nekatha (optional)", "නැකත (අවශ්‍ය නම්)")}<select className={field} value={nekatha} onChange={(e) => setNekatha(e.target.value)}><option value="">—</option>{NAKSHATRAS.map((n) => <option key={n.index} value={n.sinhala}>{n.sinhala} ({n.name})</option>)}</select></label>
            <label className="text-sm">{T("Lagna (optional)", "ලග්නය (අවශ්‍ය නම්)")}<select className={field} value={lagna} onChange={(e) => setLagna(e.target.value)}><option value="">—</option>{SIGNS.map((s) => <option key={s.index} value={s.sinhala}>{s.sinhala} ({s.sanskrit})</option>)}</select></label>
          </>}
          <label className="text-sm">{T("Number of verses", "කවි ගණන")}<input type="number" min={2} max={8} className={field} value={verses} onChange={(e) => setVerses(Math.min(8, Math.max(2, Number(e.target.value) || 4)))} /></label>
        </div>
        {mode === "guided" && <>
          <button type="button" onClick={() => setShowBirth(!showBirth)} className="btn-ghost text-sm">🪐 {showBirth ? T("Hide birth details", "උපත් විස්තර සඟවන්න") : T("Fill nekatha & lagna from birth details", "උපත් විස්තර වලින් නැකත හා ලග්නය පුරවන්න")}</button>
          {showBirth && <BirthForm storageKey="astro.sethkavi" submitLabel={T("Use these details", "මෙම විස්තර භාවිත කරන්න")} onSubmit={fromBirth} />}
        </>}
        <label className="block text-sm">
          {mode === "manual" ? T("Write your own prompt — describe exactly what the seth kavi should say *", "ඔබේම විස්තරය ලියන්න — සෙත් කවියේ කුමක් කිව යුතුද යන්න හරියටම ලියන්න *")
            : mode === "upload" ? T("Extra instructions for the upload (optional)", "උඩුගත කිරීම සඳහා අමතර උපදෙස් (අවශ්‍ය නම්)")
            : T("Your wishes / prompt (optional) — what should the verses say?", "ඔබේ පැතුම් (අවශ්‍ය නම්) — කවිවල කුමක් කිව යුතුද?")}
          <textarea className={`${field} ${mode === "manual" ? "min-h-48" : "min-h-24"}`} value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={2000}
            placeholder={mode === "manual"
              ? T("e.g. Seth kavi for my mother Kusuma's 70th birthday. She was a teacher in Galle for 35 years, loves her garden and her five grandchildren. Wish her good health, long life and peace. Mention the Kataragama deviyo.", "උදා: මගේ අම්මා කුසුමාගේ 70 වැනි උපන්දිනයට සෙත් කවි. ඇය වසර 35ක් ගාල්ලේ ගුරුවරියක් ලෙස සේවය කළා, ඇගේ වත්තට හා මුණුබුරු මිණිබිරියන් පස්දෙනාට ආදරෙයි. නිදුක් නිරෝගී සුවය, දීර්ඝායුෂ හා සාමය පතන්න. කතරගම දෙවියන් සිහිපත් කරන්න.")
              : mode === "upload" ? T("e.g. Rewrite this old seth kavi for my granddaughter Nethmi, keep the same style.", "උදා: මෙම පැරණි සෙත් කවිය මගේ මිණිබිරිය නෙත්මි සඳහා නැවත ලියන්න, එකම ශෛලිය තබාගන්න.")
              : T("e.g. She is starting university in Colombo; wish her courage, good friends and success.", "උදා: ඇය කොළඹ විශ්වවිද්‍යාලයට ඇතුළු වේ; ධෛර්යය, හොඳ මිතුරන් හා සාර්ථකත්වය පතන්න.")} />
          <span className="text-xs text-muted">{prompt.length}/2000</span>
        </label>
        <button type="button" disabled={busy || !canCompose} onClick={() => compose()} className="btn-gold w-full disabled:opacity-50">{busy ? T("Composing…", "රචනා කරමින්…") : T("Compose seth kavi", "සෙත් කවි රචනා කරන්න")}</button>
        {err && <p className="rounded bg-rose-500/15 p-3 text-sm text-rose-200">{err}</p>}
      </div>

      {res && (
        <div id="sethkavi-report" className="mt-8 space-y-3">
          {res.understood && <p className="no-print glass p-3 text-xs text-muted">🔎 {T("What the AI understood:", "AI තේරුම් ගත් දේ:")} {res.understood}</p>}
          <div id="sethkavi-card" className="glass p-6 text-center">
            <h2 className="font-display text-2xl text-amber-200">{res.title}</h2>
            {(name || nekatha || lagna) && <p className="text-sm text-muted">{[name, nekatha, lagna].filter(Boolean).join(" · ")}</p>}
            <div className="mt-6 space-y-6">
              {res.verses.map((v, i) => (
                <div key={i}>
                  {v.lines.map((l, j) => <p key={j} className="text-lg leading-relaxed">{l}</p>)}
                  {!si && v.meaning && <p className="mt-1 text-xs italic text-muted">{v.meaning}</p>}
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted">{T("Composed with AI assistance. As with any seth kavi, have an elder, teacher or poet read it before it is used in a ceremony.", "AI සහායෙන් රචනා කළ කවි. ඕනෑම සෙත් කවියක් මෙන්, උත්සවයකදී භාවිතයට පෙර වැඩිහිටියෙකු, ගුරුවරයෙකු හෝ කවියෙකු ලවා කියවා බලන්න.")}</p>
          </div>
          <div className="no-print flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-ghost text-sm" onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "✓" : "📋"} {T("Copy", "පිටපත් කරන්න")}</button>
            <button type="button" className="btn-ghost text-sm" onClick={downloadPng} disabled={pngBusy}>🖼️ {pngBusy ? "…" : T("Download PNG", "PNG බාගන්න")}</button>
            <PdfButton targetId="sethkavi-report" filename={`${name || "seth kavi"} seth kavi`} />
            <button type="button" className="btn-ghost text-sm" onClick={() => compose(true)} disabled={busy}>🔁 {T("Compose again", "නැවත රචනා කරන්න")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
