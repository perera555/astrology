"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { NAKSHATRAS, SIGNS } from "@/lib/astro/constants";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { porutham, type Verdict } from "@/lib/astro/porutham";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { poruthamReading } from "@/lib/readings/porutham";

const BADGE: Record<Verdict, string> = { good: "bg-emerald-400/20 text-emerald-200", medium: "bg-amber-300/20 text-amber-100", bad: "bg-rose-400/20 text-rose-200" };

export default function PoruthamClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const V = (v: Verdict) => (v === "good" ? T("✓ Good", "✓ හොඳයි") : v === "medium" ? T("~ Average", "~ මධ්‍යස්ථ") : T("✗ Not matching", "✗ නොගැළපේ"));
  const [bride, setBride] = useState<BirthInput | null>(null);
  const [groom, setGroom] = useState<BirthInput | null>(null);
  const bc = useMemo(() => (bride ? computeChart(bride) : null), [bride]);
  const gc = useMemo(() => (groom ? computeChart(groom) : null), [groom]);
  const res = useMemo(() => (bc && gc ? porutham(bc, gc) : null), [bc, gc]);
  const reading = useMemo(() => (bc && gc && res ? poruthamReading(bc, gc, res, new Date().getFullYear()) : null), [bc, gc, res]);

  const who = (c: NonNullable<typeof bc>, label: string) => (
    <div className="glass p-4 text-sm">
      <p className="text-xs text-muted">{label}</p>
      <p className="font-display text-xl text-amber-100">{c.input.name}</p>
      <p>{T("Star", "නැකත")}: {si ? NAKSHATRAS[c.planets.Moon.nakshatra].sinhala : NAKSHATRAS[c.planets.Moon.nakshatra].name} · {T("Rasi", "රාශිය")}: {si ? SIGNS[c.planets.Moon.sign].sinhala : SIGNS[c.planets.Moon.sign].sanskrit}</p>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">💞</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Marriage Matching — Porutham", "විවාහ ගැළපීම — පොරුත්තම්")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Kerala Dasa Porutham (10 checks) with Rajju, Vedha, Chovva Dosham and Papasamyam — from both birth charts.", "කේරළ දශ පොරුත්තම් (පරීක්ෂා 10) — රජ්ජු, වේධ, කුජ දෝෂ සහ පාපසාම්‍යය සමඟ — දෙදෙනාගේම උපන් විස්තර අනුව.")}</p>
      </div>

      {!bride && (
        <>
          <p className="mb-3 text-center font-semibold text-amber-100">① {T("Bride's birth details", "මනාලියගේ උපන් විස්තර")}</p>
          <BirthForm key="bride" storageKey="astro.bride" submitLabel={T("Next: groom →", "ඊළඟට: මනාලයා →")} onSubmit={(b) => setBride(b)} />
        </>
      )}
      {bride && !groom && (
        <>
          <p className="mb-3 text-center font-semibold text-amber-100">② {T("Groom's birth details", "මනාලයාගේ උපන් විස්තර")}</p>
          <BirthForm key="groom" storageKey="astro.groom" submitLabel={T("Check Porutham", "පොරුත්තම් බලන්න")} onSubmit={(b) => setGroom(b)} />
          <button type="button" onClick={() => setBride(null)} className="mt-3 text-sm text-muted underline">← {T("Back to bride", "මනාලිය වෙත ආපසු")}</button>
        </>
      )}

      {res && bc && gc && (
        <div id="porutham-report" className="space-y-5">
          <div className="grid gap-3 md:grid-cols-2">
            {who(bc, T("Bride", "මනාලිය"))}
            {who(gc, T("Groom", "මනාලයා"))}
          </div>

          <div className={`glass p-5 text-center ${BADGE[res.overall]}`}>
            <p className="font-display text-3xl">{res.goodCount} / 10</p>
            <p className="text-lg">{res.overall === "good" ? T("Good match", "හොඳ ගැළපීමක්") : res.overall === "medium" ? T("Average match — check with an astrologer", "මධ්‍යස්ථ ගැළපීමක් — ජ්‍යොතිෂවේදියෙකු සමඟ සාකච්ඡා කරන්න") : T("Not recommended", "නිර්දේශ නොකෙරේ")}</p>
            {(!res.rajjuOk || !res.vedhaOk) && <p className="mt-1 text-sm">{T("Rajju or Vedha is not matching — in Kerala tradition this is serious even if other checks pass.", "රජ්ජු හෝ වේධ නොගැළපේ — අනෙක් පරීක්ෂා හොඳ වුවද කේරළ සම්ප්‍රදායේ මෙය බරපතළයි.")}</p>}
          </div>

          <div className="space-y-2">
            {res.checks.map((c, i) => (
              <div key={c.id} className="glass flex flex-wrap items-start justify-between gap-2 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-amber-100">{i + 1}. {L(c.name)}</p>
                  <p className="text-sm text-muted">{L(c.detail)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs ${BADGE[c.verdict]}`}>{V(c.verdict)}</span>
              </div>
            ))}
            {[{ n: T("Chovva Dosham (Mars)", "කුජ දෝෂය"), r: res.chovva }, { n: T("Papasamyam", "පාපසාම්‍යය"), r: res.papa }].map(({ n, r }) => (
              <div key={n} className="glass flex flex-wrap items-start justify-between gap-2 border border-amber-300/20 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-amber-100">★ {n}</p>
                  <p className="text-sm text-muted">{L(r.detail)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs ${BADGE[r.verdict]}`}>{V(r.verdict)}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted">{T("Papasamyam here is a simple count (Sun, Mars, Saturn, Rahu in 1, 2, 4, 7, 8, 12 from Lagna, Moon and Venus). Traditional astrologers also weigh strengths — always confirm a marriage decision with an experienced astrologer.", "මෙහි පාපසාම්‍යය සරල ගණනකි (ලග්නය, චන්ද්‍ර, සිකුරු සිට 1, 2, 4, 7, 8, 12 හි රවි, කුජ, ශනි, රාහු). විවාහ තීරණයක් සැමවිටම පළපුරුදු ජ්‍යොතිෂවේදියෙකු සමඟ තහවුරු කරන්න.")}</p>

          {reading && <SystemReading r={reading} />}

          <div className="no-print flex flex-wrap justify-center gap-2">
            <PdfButton targetId="porutham-report" filename={`${bc.input.name} ${gc.input.name} porutham`} />
            <button type="button" onClick={() => { setBride(null); setGroom(null); }} className="btn-ghost text-sm">{T("New match", "නව ගැළපීමක්")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
