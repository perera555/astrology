"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import QuadrantWheel from "@/components/QuadrantWheel";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { SIGN_NAMES, SIGN_SI } from "@/lib/hellenistic/engine";
import { ELEMENT, JMONTHS, nowruzChart, persianChart } from "@/lib/persian/engine";
import { persianReading } from "@/lib/readings/persian";
import { useLang } from "@/lib/i18n";

export default function PersianClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? persianChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? persianReading(c, now.getFullYear()) : null), [c, now]);
  const nz = useMemo(() => (c && now ? nowruzChart(c, now.getUTCMonth() < 2 || (now.getUTCMonth() === 2 && now.getUTCDate() < 20) ? now.getFullYear() - 1 : now.getFullYear()) : null), [c, now]);
  const sg = (s: number) => (si ? SIGN_SI[s] : SIGN_NAMES[s]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🕌</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Persian Astrology", "පර්සියානු ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The Persian tradition of the Sasanian court, Māshā'allāh and Abū Ma'shar: your birth date in the Persian solar calendar with its Zoroastrian guardian names, the great Jupiter–Saturn conjunction of your era and the yearly Nowruz chart.", "සසානියානු රාජ සභාව, මාෂා අල්ලාහ් සහ අබූ මාෂාර්ගේ පර්සියානු සම්ප්‍රදාය: සොරොස්ට්‍රියානු ආරක්ෂක නම් සමඟ පර්සියානු සූර්ය දින දර්ශනයේ ඔබේ උපන් දිනය, ඔබේ යුගයේ ගුරු-සෙනසුරු මහා යුතිය සහ වාර්ෂික නව්රූස් කේන්දරය.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.persian" submitLabel={T("Cast the chart", "කේන්දරය සාදන්න")} onSubmit={setInput} />}

      {c && input && now && reading && nz && (
        <div id="persian-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place} · {c.jalali.day} {JMONTHS[c.jalali.month - 1]} {c.jalali.year} AP</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="persian-report" filename={`${input.name} persian`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3">
              <QuadrantWheel asc={c.asc} name="persian-chart" theme="blue"
                points={[...c.planets.map((p) => ({ id: p.id as string, lon: p.lon })), { id: "GC", lon: c.gcBefore.lon, label: "♃♄", color: "#fbbf24", small: true }]}
                center={[`${c.jalali.day} ${JMONTHS[c.jalali.month - 1]} ${c.jalali.year}`, `${c.zday[0]} · ${c.zmonth[0]}`, "whole-sign · ♃♄ = birth great conjunction"]} />
            </div>
            <div className="glass space-y-3 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">📅 {T("Persian calendar", "පර්සියානු දින දර්ශනය")}</p>
              <p>{T("Solar Hijri date", "සූර්ය හිජ්රි දිනය")}: <b>{c.jalali.day} {JMONTHS[c.jalali.month - 1]} {c.jalali.year}</b></p>
              <p>{T("Day guardian", "දින ආරක්ෂකයා")}: <b>{c.zday[0]}</b> — {si ? c.zday[2] : c.zday[1]}</p>
              <p>{T("Month guardian", "මාස ආරක්ෂකයා")}: <b>{c.zmonth[0]}</b> — {si ? c.zmonth[2] : c.zmonth[1]}</p>
              <p className="font-display pt-2 text-lg text-amber-100">♃♄ {T("Great conjunctions", "මහා යුති")}</p>
              <p>{T("Before birth", "උපතට පෙර")}: <b>{c.gcBefore.date.toISOString().slice(0, 10)}</b> · {sg(c.gcBefore.sign)} {Math.floor(c.gcBefore.lon % 30)}° · {ELEMENT[c.gcBefore.element][si ? 1 : 0]}</p>
              {c.gcAfter && <p>{T("Next after birth", "උපතට පසු")}: {c.gcAfter.date.toISOString().slice(0, 10)} · {sg(c.gcAfter.sign)}</p>}
              <p className="font-display pt-2 text-lg text-amber-100">🌱 {T("This year's Nowruz", "මෙම වසරේ නව්රූස්")}</p>
              <p>{nz.equinox.toISOString().slice(0, 16).replace("T", " ")} UT · {T("Asc", "ලග්නය")} {sg(nz.sign)} → {T("your house", "ඔබේ භාවය")} {nz.natalHouse} · {T("Lord of the Year", "වසරේ අධිපති")} {nz.lord}</p>
            </div>
          </div>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
