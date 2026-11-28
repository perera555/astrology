"use client";
import { useState } from "react";
import PdfButton from "@/components/PdfButton";
import TenYearNumerology from "@/components/TenYearNumerology";
import Remedies from "@/components/Remedies";
import Tx from "@/components/Tx";
import type { PlanetId } from "@/lib/astro/constants";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";

interface Reading {
  features: { feature: string; observation: string; meaning: string }[];
  personality: string;
  future: Record<"career" | "love" | "wealth" | "family" | "luckyPeriod" | "advice", string>;
  planets: PlanetId[];
}

async function toJpeg(file: File) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

const FUTURE_LABELS: [keyof Reading["future"], string][] = [
  ["career", "💼 Career"], ["love", "💍 Love & marriage"], ["wealth", "💰 Wealth"], ["family", "👨‍👩‍👧 Family"], ["luckyPeriod", "🍀 Lucky period"], ["advice", "🪔 Advice"],
];

export default function FaceClient() {
  const { t } = useLang();
  const [gender, setGender] = useState<"male" | "female">("male");
  const [face, setFace] = useState<File | null>(null);
  const [body, setBody] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [r, setR] = useState<Reading | null>(null);

  async function read() {
    if (!face) return;
    setBusy(true);
    setErr("");
    setR(null);
    try {
      const payload = { face: await toJpeg(face), body: body ? await toJpeg(body) : undefined, gender, consent };
      const res = await fetch("/api/face", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setR(d);
      trackEvent("palm");
      setTimeout(() => document.getElementById("face-report")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      setErr((e as Error).message || "Reading failed.");
    } finally {
      setBusy(false);
    }
  }

  const Slot = ({ file, set, label, hint }: { file: File | null; set: (f: File | null) => void; label: string; hint: string }) => (
    <label className="grid aspect-[3/4] cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-amber-300/40 bg-black/20 text-center text-sm text-muted hover:border-amber-300">
      {file ? <img src={URL.createObjectURL(file)} alt={label} className="h-full w-full object-cover" /> : <span>📷<br /><b className="text-amber-100">{label}</b><br /><span className="text-xs">{hint}</span></span>}
      <input type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => set(e.target.files?.[0] ?? null)} />
    </label>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">🧘</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">Face & Body Reading</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted"><Tx>Samudrika Lakshana Shastra (ලක්ෂණ ශාස්ත්‍රය) — the ancient science of reading character and fortune from the face and body. Upload your photo and receive your reading and future.</Tx></p>
      </div>

      <div className="glass grid gap-6 p-6 md:grid-cols-[1fr_1fr_1.2fr]">
        <Slot file={face} set={setFace} label="Face photo (required)" hint="Front-facing, good light, no sunglasses" />
        <Slot file={body} set={setBody} label="Full-body photo (optional)" hint="Standing straight, whole body visible" />
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            {(["male", "female"] as const).map((g) => (
              <button key={g} onClick={() => setGender(g)} className={`rounded-xl border px-3 py-2 text-sm ${gender === g ? "border-amber-300 bg-amber-300/15" : "border-white/15 text-muted"}`}>
                {g === "male" ? `👨 ${t("form.gents")}` : `👩 ${t("form.ladies")}`}
              </button>
            ))}
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1 accent-amber-300" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span><Tx>This is my own photo, or I have the person's permission to use it.</Tx></span>
          </label>
          <p className="text-xs text-muted"><Tx>Photos are sent to an AI service only to create your reading and are not stored. The reading is for spiritual reflection and guidance.</Tx></p>
          <button className="btn-gold mt-auto" disabled={!face || !consent || busy} onClick={read}>{busy ? "🔍 Reading your features…" : "✦ Read my face & future"}</button>
          {err && <p className="text-sm text-rose-300">{err}</p>}
        </div>
      </div>

      {r && (
        <div id="face-report" className="mt-12 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-3xl gold-text">Your Lakshana Reading</h2>
            <PdfButton targetId="face-report" filename="face reading" />
          </div>
          <div className="glass p-6 text-lg leading-relaxed"><Tx>{r.personality}</Tx></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {r.features.map((f) => (
              <div key={f.feature} className="glass p-5">
                <p className="font-semibold text-amber-100"><Tx>{f.feature}</Tx></p>
                <p className="text-xs text-muted"><Tx>{f.observation}</Tx></p>
                <p className="mt-2 text-sm leading-relaxed"><Tx>{f.meaning}</Tx></p>
              </div>
            ))}
          </div>
          <h3 className="font-display text-2xl text-amber-100">🔭 Your Future</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {FUTURE_LABELS.filter(([k]) => r.future?.[k]).map(([k, l]) => (
              <div key={k} className="glass p-5">
                <p className="font-semibold text-amber-100">{l}</p>
                <p className="mt-2 text-sm leading-relaxed"><Tx>{r.future[k]}</Tx></p>
              </div>
            ))}
          </div>
          <TenYearNumerology intro="Your features show your nature; add your date of birth to see your next 10 years, year by year." />
          {r.planets.length > 0 && <Remedies planets={r.planets.map((id) => ({ id, reasons: ["associated with the features your reading highlights"] }))} />}
        </div>
      )}
    </div>
  );
}
