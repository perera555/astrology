"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import QuadrantWheel from "@/components/QuadrantWheel";
import SystemReading from "@/components/SystemReading";
import type { BirthInput } from "@/lib/astro/engine";
import { SIGN_NAMES, SIGN_SI } from "@/lib/hellenistic/engine";
import { evolutionaryChart } from "@/lib/evolutionary/engine";
import { evolutionaryReading } from "@/lib/readings/evolutionary";
import { useLang } from "@/lib/i18n";

export default function EvolutionaryClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const c = useMemo(() => (input ? evolutionaryChart(input) : null), [input]);
  const now = useMemo(() => (c ? new Date() : null), [c]);
  const reading = useMemo(() => (c && now ? evolutionaryReading(c, now.getFullYear()) : null), [c, now]);
  const sg = (s: number) => (si ? SIGN_SI[s] : SIGN_NAMES[s]);

  const keys = c ? [
    ["♇", T("Pluto — soul's core desire", "ප්ලූටෝ — ආත්මයේ මූලික ආශාව"), `${sg(c.pluto.sign)} · ${T("house", "භාවය")} ${c.pluto.house}`],
    ["⇄", T("Pluto Polarity Point — growth", "ප්‍රතිධ්‍රැව ලක්ෂ්‍යය — වර්ධනය"), `${sg(c.ppp.sign)} · ${T("house", "භාවය")} ${c.ppp.house}`],
    ["☋", T("South Node — the past", "දකුණු පාතය — අතීතය"), `${sg(c.south.sign)} · ${T("house", "භාවය")} ${c.south.house} · ${T("ruler", "අධිපති")} ${c.snRuler}`],
    ["☊", T("North Node — the path forward", "උතුරු පාතය — ඉදිරි මාවත"), `${sg(c.north.sign)} · ${T("house", "භාවය")} ${c.north.house} · ${T("ruler", "අධිපති")} ${c.nnRuler}`],
  ] : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🦋</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Evolutionary Astrology", "පරිණාමීය ජ්‍යොතිෂය")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Jeffrey Wolf Green's modern school: Pluto as the soul's core desire, the Pluto Polarity Point, the lunar nodes and their rulers, skipped steps and the outer-planet transits that drive growth.", "ජෙෆ්රි වුල්ෆ් ග්‍රීන්ගේ නූතන පාසල: ආත්මයේ මූලික ආශාව ලෙස ප්ලූටෝ, ප්‍රතිධ්‍රැව ලක්ෂ්‍යය, චන්ද්‍ර පාත සහ ඒවායේ අධිපතීන්, හා වර්ධනය මෙහෙයවන බාහිර ග්‍රහ ගෝචර.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.evolutionary" submitLabel={T("Read the soul's path", "ආත්මයේ මාවත කියවන්න")} onSubmit={setInput} />}

      {c && input && now && reading && (
        <div id="evolutionary-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">{input.date} · {input.time} · {input.place}{c.skipped ? ` · ${T("skipped steps", "මඟහැරුණු පියවර")}` : ""}</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="evolutionary-report" filename={`${input.name} evolutionary`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3">
              <QuadrantWheel asc={c.asc} cusps={c.cusps} name="evolutionary-chart" theme="green"
                points={[
                  ...c.points.map((p) => ({ id: p.id as string, lon: p.lon, color: p.id === "Pluto" ? "#f472b6" : undefined })),
                  { id: "North Node", lon: c.north.lon, color: "#fbbf24" },
                  { id: "South Node", lon: c.south.lon, color: "#fbbf24" },
                ]}
                center={["Pluto → PPP", `${SIGN_NAMES[c.pluto.sign]} → ${SIGN_NAMES[c.ppp.sign]}`, "Porphyry houses"]} />
            </div>
            <div className="glass space-y-3 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("The evolutionary axis", "පරිණාමීය අක්ෂය")}</p>
              {keys.map(([g, label, val]) => <div key={label}><p><b className="text-lg">{g}</b> {label}</p><p className="pl-6 text-muted">{val}</p></div>)}
              {c.plutoAspects.length > 0 && <p className="text-xs text-muted">{T("Pluto aspects", "ප්ලූටෝ දෘෂ්ටි")}: {c.plutoAspects.map((a) => `${a.asp.name} ${a.id} (${a.asp.orb.toFixed(1)}°)`).join(", ")}</p>}
            </div>
          </div>

          <SystemReading r={reading} />
        </div>
      )}
    </div>
  );
}
