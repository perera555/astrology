"use client";
import { useEffect, useMemo, useState } from "react";
import BirthForm, { loadSavedBirth } from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import Remedies from "@/components/Remedies";
import Tilt from "@/components/Tilt";
import Tx from "@/components/Tx";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import ForeignSettlement from "@/components/ForeignSettlement";
import TenYearForecast from "@/components/TenYearForecast";
import { BURJ, MANAZIL, NUMBER_INFO, computePakistani, nameNumber } from "@/lib/pakistan/data";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";

export default function PakistanClient() {
  const { t } = useLang();
  const [input, setInput] = useState<BirthInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  const [urduName, setUrduName] = useState("");
  useEffect(() => {
    const s = loadSavedBirth();
    if (s) { setInput(s); setEditing(false); }
    setReady(true);
  }, []);
  const p = useMemo(() => (input ? computePakistani(input) : null), [input]);
  const nn = urduName.trim() ? nameNumber(urduName) : p?.name;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">☪️</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">Pakistani Horoscope · Ilm-e-Nujoom</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted"><Tx>Your Burj (zodiac sign) with Urdu names, ruling planet, lucky stone, day and number, the Moon's mansion (Manzil al-Qamar) and Abjad name numerology (Ilm-ul-Adad).</Tx></p>
      </div>
      {ready && (editing || !p) && <BirthForm onSubmit={(b) => { setInput(b); setEditing(false); trackEvent("horoscope"); }} />}
      {p && input && nn && !editing && (() => {
        const B = BURJ[p.burj];
        const MB = BURJ[p.moonBurj];
        const N = NUMBER_INFO[nn.number];
        const L = NUMBER_INFO[p.life];
        return (
          <div id="pakistan-report" className="space-y-10">
            <div className="glass grid gap-8 p-6 md:grid-cols-[260px_1fr] md:items-center">
              <Tilt>
                <div className="glass grid aspect-square place-items-center bg-gradient-to-br from-emerald-600/30 to-emerald-900/10 text-center">
                  <div className="pop">
                    <p className="text-6xl text-amber-200" dir="rtl">{B.urdu}</p>
                    <p className="mt-3 font-display text-2xl text-amber-100">Burj {B.name}</p>
                    <p className="text-sm text-muted">{B.en}</p>
                  </div>
                </div>
              </Tilt>
              <div>
                <h2 className="font-display text-3xl gold-text">{input.name}</h2>
                <p className="text-sm text-muted">{input.date} · {input.time} · {input.place}</p>
                <p className="mt-4 leading-relaxed"><Tx>{B.text}</Tx></p>
                <div className="no-print mt-4 flex flex-wrap gap-2">
                  <PdfButton targetId="pakistan-report" filename={`${input.name} ilm-e-nujoom`} />
                  <button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {t("edit")}</button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                ["Hakim Sitara (ruling planet)", B.planet],
                ["Anasir (element)", B.element],
                ["Khush-qismat Pathar (lucky stone)", B.stone],
                ["Mubarak Din (lucky day)", B.day],
                ["Lucky number", String(B.number)],
                ["Lucky colour", B.color],
                ["Moon Burj", `${MB.name} (${MB.en}) ${MB.urdu}`],
                ["Manzil al-Qamar", `${p.manzil + 1}. ${MANAZIL[p.manzil]}`],
              ].map(([k, v]) => (
                <div key={k} className="glass p-4">
                  <p className="text-xs text-muted">{k}</p>
                  <p className="mt-1 font-semibold text-amber-100">{v}</p>
                </div>
              ))}
            </div>

            <section className="grid gap-6 md:grid-cols-2">
              <div className="glass p-6">
                <h3 className="font-display text-xl text-amber-100">🔢 Ilm-ul-Adad — Name number</h3>
                <label className="label mt-3">Name in Urdu / Arabic script (optional, for true Abjad)</label>
                <input className="input text-right" dir="rtl" value={urduName} onChange={(e) => setUrduName(e.target.value)} placeholder="مثلاً: محمد علی" />
                <p className="mt-4 text-5xl font-display gold-text">{nn.number}</p>
                <p className="text-xs text-muted">{nn.method} · total {nn.total} · ruled by {N.planet}</p>
                <p className="mt-2 text-sm leading-relaxed"><Tx>{N.text}</Tx></p>
              </div>
              <div className="glass p-6">
                <h3 className="font-display text-xl text-amber-100">🌙 Life-path number (from date of birth)</h3>
                <p className="mt-4 text-5xl font-display gold-text">{p.life}</p>
                <p className="text-xs text-muted">Ruled by {L.planet}</p>
                <p className="mt-2 text-sm leading-relaxed"><Tx>{L.text}</Tx></p>
                <p className="mt-4 text-sm"><Tx>{`Your Moon is in Burj ${MB.name} — emotionally you carry the qualities of ${MB.en}. The Moon's mansion ${MANAZIL[p.manzil]} colours your intuition and timing.`}</Tx></p>
              </div>
            </section>

            <ForeignSettlement chart={computeChart(input)} />
            <TenYearForecast chart={computeChart(input)} />

            <Remedies
              planets={[
                { id: B.vedic, reasons: [`ruler of your Burj ${B.name}`] },
                ...(N.vedic !== B.vedic ? [{ id: N.vedic, reasons: [`ruler of your name number ${nn.number}`] }] : []),
              ]}
              intro="In Ilm-e-Nujoom, strengthening your ruling planet brings barakah. Alongside the traditional remedies below, sadaqah (charity), regular prayer, dua and good character are the strongest remedies for any difficulty."
            />
          </div>
        );
      })()}
    </div>
  );
}
