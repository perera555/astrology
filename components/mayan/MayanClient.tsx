"use client";
import { useEffect, useMemo, useState } from "react";
import BirthForm, { loadSavedBirth } from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import Remedies from "@/components/Remedies";
import Tilt from "@/components/Tilt";
import Tx from "@/components/Tx";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import ForeignSettlement from "@/components/ForeignSettlement";
import { DAY_SIGNS, TONES, mayanBirth } from "@/lib/mayan/data";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";

export default function MayanClient() {
  const { t } = useLang();
  const [input, setInput] = useState<BirthInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const s = loadSavedBirth();
    if (s) { setInput(s); setEditing(false); }
    setReady(true);
  }, []);
  const m = useMemo(() => (input ? mayanBirth(input.date) : null), [input]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">🗿</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">Mayan Horoscope (Americas)</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted"><Tx>Your birth day in the sacred 260-day Tzolk'in calendar of the Maya of Mexico and Central America — day sign (nawal), galactic tone, Haab' date and Long Count.</Tx></p>
      </div>
      {ready && (editing || !m) && <BirthForm onSubmit={(b) => { setInput(b); setEditing(false); trackEvent("horoscope"); }} />}
      {m && input && !editing && (() => {
        const S = DAY_SIGNS[m.sign];
        return (
          <div id="mayan-report" className="space-y-10">
            <div className="glass grid gap-8 p-6 md:grid-cols-[260px_1fr] md:items-center">
              <Tilt>
                <div className="glass grid aspect-square place-items-center bg-gradient-to-br from-teal-500/30 to-amber-700/10 text-center">
                  <div className="pop">
                    <p className="text-7xl">{S.emoji}</p>
                    <p className="mt-2 font-display text-3xl text-amber-100">{m.tone} {S.name}</p>
                    <p className="text-sm text-muted">{S.meaning}</p>
                  </div>
                </div>
              </Tilt>
              <div>
                <h2 className="font-display text-3xl gold-text">{input.name}</h2>
                <p className="text-sm text-muted">{input.date} · {input.place}</p>
                <p className="mt-4 leading-relaxed"><Tx>{`Your day sign (nawal) is ${S.name} — ${S.meaning}. ${S.text}`}</Tx></p>
                <p className="mt-3 leading-relaxed"><Tx>{`Your galactic tone is ${m.tone}: ${TONES[m.tone - 1]}. It describes how you express the energy of ${S.name}.`}</Tx></p>
                <div className="no-print mt-4 flex flex-wrap gap-2">
                  <PdfButton targetId="mayan-report" filename={`${input.name} mayan horoscope`} />
                  <button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {t("edit")}</button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[["Tzolk'in", `${m.tone} ${S.name}`], ["Haab'", m.haab], ["Long Count", m.longCount], ["Direction", S.dir]].map(([k, v]) => (
                <div key={k} className="glass p-4"><p className="text-xs text-muted">{k}</p><p className="mt-1 font-semibold text-amber-100">{v}</p></div>
              ))}
            </div>
            <section>
              <h2 className="mb-4 font-display text-2xl text-amber-100">🔭 Next 10 years — your Tzolk'in birthday tone</h2>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5">
                {Array.from({ length: 10 }, (_, i) => {
                  const y = new Date().getFullYear() + i;
                  const b = mayanBirth(`${y}-${input.date.slice(5)}`);
                  return (
                    <div key={y} className="glass p-4">
                      <p className="font-display text-lg text-amber-100">{y}</p>
                      <p className="text-sm">{DAY_SIGNS[b.sign].emoji} {b.tone} {DAY_SIGNS[b.sign].name}</p>
                      <p className="mt-1 text-xs text-muted"><Tx>{TONES[b.tone - 1]}</Tx></p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-muted"><Tx>The energy of the Tzolk'in day on your birthday each year colours the theme of that year.</Tx></p>
            </section>
            <ForeignSettlement chart={computeChart(input)} />
            <Remedies planets={[{ id: S.planet, reasons: [`the energy of your day sign ${S.name}`] }]} />
          </div>
        );
      })()}
    </div>
  );
}
