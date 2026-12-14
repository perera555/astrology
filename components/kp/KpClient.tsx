"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { SouthIndianChart, type ChartItem } from "@/components/Charts";
import { PLANETS, PLANET_IDS, SIGNS, type PlanetId } from "@/lib/astro/constants";
import type { BirthInput } from "@/lib/astro/engine";
import { kpChart, kpPromise, rulingPlanets } from "@/lib/kp/engine";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { kpReading } from "@/lib/readings/kp";

const dms = (lon: number) => {
  const d = lon % 30;
  return `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, "0")}′`;
};

export default function KpClient() {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const sName = (s: number) => (si ? SIGNS[s].sinhala : SIGNS[s].sanskrit);
  const P = (p: PlanetId) => <b style={{ color: PLANETS[p].color }}>{planet(p)}</b>;
  const [input, setInput] = useState<BirthInput | null>(null);
  const k = useMemo(() => (input ? kpChart(input) : null), [input]);
  const promise = useMemo(() => (k ? kpPromise(k) : []), [k]);
  const year = useMemo(() => (k ? new Date().getFullYear() : null), [k]);
  const reading = useMemo(() => (k && year ? kpReading(k, year) : null), [k, year]);
  const rp = useMemo(() => (input ? rulingPlanets(new Date(), input.lat, input.lon, input.timezone) : null), [input]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">⭐</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("KP Astrology (Krishnamurti Paddhati)", "කේ.පී. ජ්‍යොතිෂය (ක්‍රිෂ්ණමූර්ති පද්ධතිය)")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Prof. K. S. Krishnamurti's stellar system: Placidus house cusps, KP ayanamsa, star lord and sub lord of every planet and cusp, four-level significators and ruling planets. The cuspal sub lord decides whether an event is promised.", "මහාචාර්ය කේ. එස්. ක්‍රිෂ්ණමූර්තිගේ නක්ෂත්‍ර ක්‍රමය: ප්ලැසිඩස් භාව කෝණ, කේ.පී. අයනාංශය, සෑම ග්‍රහයෙකුගේම සහ භාවයකම නැකත් අධිපති සහ උප අධිපති, මට්ටම් හතරේ කාරකයින් සහ පාලක ග්‍රහයින්. සිදුවීමක් සිදු වේද යන්න භාව උප අධිපති තීරණය කරයි.")}</p>
      </div>

      {!k && <BirthForm storageKey="astro.kp" submitLabel={T("Cast KP chart", "කේ.පී. කේන්දරය සාදන්න")} onSubmit={setInput} />}

      {k && input && (
        <div id="kp-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-xs text-muted">{input.date} {input.time} · {input.place} · KP {T("ayanamsa", "අයනාංශය")} {k.ayanamsa.toFixed(4)}°</p>
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="kp-report" filename={`${input.name} KP`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass p-4">
              <SouthIndianChart lagnaSign={Math.floor(k.cusps[0] / 30)} items={PLANET_IDS.map((id) => ({ id, sign: Math.floor(k.planets[id].lon / 30) }) as ChartItem)} title="KP" tag="kp" />
            </div>
            {rp && (
              <div className="glass space-y-1 p-5 text-sm">
                <p className="font-display text-lg text-amber-100">🕰 {T("Ruling planets — right now", "පාලක ග්‍රහයින් — මේ මොහොතේ")}</p>
                <p>{T("Lagna sign lord", "ලග්න රාශි අධිපති")}: {P(rp.lagnaSign)}</p>
                <p>{T("Lagna star lord", "ලග්න නැකත් අධිපති")}: {P(rp.lagnaStar)}</p>
                <p>{T("Lagna sub lord", "ලග්න උප අධිපති")}: {P(rp.lagnaSub)}</p>
                <p>{T("Moon sign lord", "චන්ද්‍ර රාශි අධිපති")}: {P(rp.moonSign)}</p>
                <p>{T("Moon star lord", "චන්ද්‍ර නැකත් අධිපති")}: {P(rp.moonStar)}</p>
                <p>{T("Day lord", "දින අධිපති")}: {P(rp.day)}</p>
                <p className="pt-1 text-xs text-muted">{T("In KP, an event happens in the dasha/bhukti of planets that are also ruling planets at the time of judgement.", "කේ.පී. හි, සිදුවීමක් සිදු වන්නේ විනිශ්චය කරන මොහොතේ පාලක ග්‍රහයින් ද වන ග්‍රහයින්ගේ දශා/භුක්ති කාලයේය.")}</p>
              </div>
            )}
          </div>

          <section className="glass overflow-x-auto p-5">
            <p className="font-display text-lg text-amber-100">🏠 {T("Cusps (Placidus) — sign, star and sub lords", "භාව කෝණ (ප්ලැසිඩස්) — රාශි, නැකත් සහ උප අධිපතීන්")}</p>
            <table className="mt-2 w-full text-sm">
              <thead><tr className="text-left text-xs text-muted"><th className="py-1">#</th><th>{T("Cusp", "කෝණය")}</th><th>{T("Sign L.", "රාශි අ.")}</th><th>{T("Star L.", "නැකත් අ.")}</th><th>{T("Sub L.", "උප අ.")}</th></tr></thead>
              <tbody>
                {k.cusps.map((c, i) => (
                  <tr key={i} className="border-t border-white/10">
                    <td className="py-1">{i + 1}</td><td>{sName(Math.floor(c / 30))} {dms(c)}</td>
                    <td>{P(k.cuspLords[i].sign)}</td><td>{P(k.cuspLords[i].star)}</td><td>{P(k.cuspLords[i].sub)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="glass overflow-x-auto p-5">
            <p className="font-display text-lg text-amber-100">🪐 {T("Planets — star lord, sub lord and houses signified", "ග්‍රහයින් — නැකත් අධිපති, උප අධිපති සහ නියෝජනය කරන භාව")}</p>
            <table className="mt-2 w-full text-sm">
              <thead><tr className="text-left text-xs text-muted"><th className="py-1">{T("Planet", "ග්‍රහයා")}</th><th>{T("Position", "ස්ථානය")}</th><th>{T("House", "භාවය")}</th><th>{T("Star L.", "නැකත් අ.")}</th><th>{T("Sub L.", "උප අ.")}</th><th>{T("Signifies", "නියෝජනය")}</th></tr></thead>
              <tbody>
                {PLANET_IDS.map((id) => (
                  <tr key={id} className="border-t border-white/10">
                    <td className="py-1">{P(id)}</td><td>{sName(Math.floor(k.planets[id].lon / 30))} {dms(k.planets[id].lon)}</td><td>{k.planets[id].house}</td>
                    <td>{P(k.planets[id].lords.star)}</td><td>{P(k.planets[id].lords.sub)}</td><td>{k.planetHouses[id].join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🎯 {T("Is it promised? (cuspal sub lord)", "සිදු වේද? (භාව උප අධිපති)")}</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {promise.map((e) => (
                <div key={e.id} className={`rounded-xl border p-3 text-sm ${e.promised ? "border-emerald-400/40 bg-emerald-400/5" : "border-rose-400/30 bg-rose-400/5"}`}>
                  <p className="font-semibold">{e.promised ? "✅" : "⚠️"} {e.name[si ? 1 : 0]}</p>
                  <p className="text-xs text-muted">{T(`Cusp ${e.cusp} sub lord`, `${e.cusp} භාව උප අධිපති`)} {P(e.sub)} → {T("signifies", "නියෝජනය")} {e.sig.join(", ")}. {T(`Supporting: ${e.good.join(", ") || "none"}; denying: ${e.badHits.join(", ") || "none"}.`, `සහාය: ${e.good.join(", ") || "නැත"}; ප්‍රතික්ෂේප: ${e.badHits.join(", ") || "නැත"}.`)}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="glass overflow-x-auto p-5">
            <p className="font-display text-lg text-amber-100">📋 {T("Significators of houses (4 levels)", "භාව කාරකයින් (මට්ටම් 4)")}</p>
            <p className="text-xs text-muted">{T("A = planets in the star of occupants · B = occupants · C = planets in the star of the house lord · D = house lord", "A = භාවයේ සිටින ග්‍රහයින්ගේ නැකතේ සිටින ග්‍රහයින් · B = භාවයේ සිටින ග්‍රහයින් · C = භාවාධිපතියාගේ නැකතේ සිටින ග්‍රහයින් · D = භාවාධිපති")}</p>
            <table className="mt-2 w-full text-sm">
              <thead><tr className="text-left text-xs text-muted"><th className="py-1">#</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead>
              <tbody>
                {k.significators.map((s) => (
                  <tr key={s.house} className="border-t border-white/10">
                    <td className="py-1">{s.house}</td>
                    {s.levels.map((lv, i) => <td key={i}>{lv.length ? lv.map((p) => <span key={p} className="mr-1">{P(p)}</span>) : <span className="text-muted">—</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          {reading && <SystemReading r={reading} />}
          <p className="text-center text-xs text-muted">{T("KP ayanamsa per the Krishnamurti epoch value; mean node used for Rahu/Ketu. Small differences from other KP software are possible.", "කේ.පී. අයනාංශය ක්‍රිෂ්ණමූර්ති මූලික අගය අනුව; රාහු/කේතු සඳහා මධ්‍යම පාතය. අනෙක් කේ.පී. මෘදුකාංග සමඟ කුඩා වෙනස්කම් ඇති විය හැක.")}</p>
        </div>
      )}
    </div>
  );
}
