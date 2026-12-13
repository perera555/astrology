"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { YogiLoading } from "@/components/Yogi";
import BirthForm, { loadSavedBirth } from "@/components/BirthForm";
import { VARGAS, vargaSign, type VargaId } from "@/lib/astro/varga";
import { KeralaChart, SriLankanChart, SouthIndianChart, type ChartItem } from "@/components/Charts";
import { DASHA_TEXT, PLANET_IN_HOUSE, currentDasha, detectYogas, ord, personalitySummary, transitReport } from "@/lib/astro/readings";
import { HOUSES, NAKSHATRAS, PLANETS, PLANET_IDS, SIGNS, WEEKDAYS } from "@/lib/astro/constants";
import { chartFromPositions, computeChart, formatDeg, lordOfHouse, type BirthInput, type Chart } from "@/lib/astro/engine";
import type { PlanetId } from "@/lib/astro/constants";
import { searchSL } from "@/lib/places/srilanka";
import { sriLankanTime } from "@/lib/astro/sltime";
import { DIG_SI, HOUSES_SI } from "@/lib/si/base";
import { dashaExtraSi, houseLineSi, karmaReasonsSi, personalitySi, transitSi, yogaSi } from "@/lib/si/templates";
import { DASHA_SI } from "@/lib/si/readings";
import { SADE_SATI_STEPS, doshaSteps } from "@/lib/si/nadi";
import { yogaActivation } from "@/lib/astro/yogaTiming";
import { siLookup } from "@/lib/si/map";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";
import Tx from "@/components/Tx";
import Remedies from "@/components/Remedies";
import LifeAnalysis from "@/components/LifeAnalysis";
import BhavaPanel from "@/components/BhavaPanel";
import AshtakavargaPanel from "@/components/AshtakavargaPanel";
import ShadbalaPanel from "@/components/ShadbalaPanel";
import PdfButton from "@/components/PdfButton";
import TenYearForecast from "@/components/TenYearForecast";
import ForeignSettlement from "@/components/ForeignSettlement";
import NakshatraPanel from "@/components/NakshatraPanel";
import MonthlyCards from "@/components/MonthlyCards";
import LifeEvents from "@/components/LifeEvents";
import PlanetStrength from "@/components/PlanetStrength";
import { chartKarmaPlanets, saturnTransitNote } from "@/lib/astro/remedies";

const fmtDate = (d: Date) => d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

export function Section({ id, title, children, icon }: { id: string; title: string; icon?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 fade-up">
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">
        {icon && <span>{icon}</span>}
        {title}
      </h2>
      {children}
    </section>
  );
}

function NavamsaNote({ chart }: { chart: Chart }) {
  const { lang } = useLang();
  const span = 30 / 9;
  const into = chart.lagna.longitude % span;
  const minutes = Math.min(into, span - into) * 4; // ascendant moves ~1° per 4 minutes
  if (minutes > 6) return null;
  const si = lang === "si";
  const nav = chart.lagna.navamsaSign;
  const earlier = into < span / 2;
  const other = (nav + (earlier ? 11 : 1)) % 12;
  const m = Math.max(1, Math.round(minutes));
  return (
    <p className="mt-3 rounded-xl border border-amber-300/30 bg-amber-300/5 p-3 text-xs">
      {si
        ? `ℹ️ ඔබ දුන් වේලාව අනුව නවාංශක ලග්නය ${SIGNS[nav].sinhala} වේ. (උපන් වේලාව මිනිත්තු ${m}ක් ${earlier ? "කලින්" : "පසුව"} නම් එය ${SIGNS[other].sinhala} වේ — ඔබේ හඳහනේ ලියා ඇති නවාංශකය සමඟ සසඳන්න.)`
        : `ℹ️ With the time you gave, the Navamsa lagna is ${SIGNS[nav].name} (${SIGNS[nav].sanskrit}). (If the birth was about ${m} minute(s) ${earlier ? "earlier" : "later"}, it would be ${SIGNS[other].sanskrit} — compare with the Navamsa written in your horoscope.)`}
    </p>
  );
}

export function ChartPair({ chart }: { chart: Chart }) {
  const { t, lang } = useLang();
  const [style, setStyle] = useState<"sl" | "si" | "kl">("sl");
  const rasi: ChartItem[] = PLANET_IDS.map((id) => ({ id, sign: chart.planets[id].sign, retro: chart.planets[id].retrograde }));
  const [varga, setVarga] = useState<VargaId>("D9");
  const vInfo = VARGAS.find((v) => v.id === varga)!;
  const nav: ChartItem[] = PLANET_IDS.map((id) => ({ id, sign: vargaSign(chart.planets[id].longitude, varga) }));
  const vLagna = vargaSign(chart.lagna.longitude, varga);
  const C = style === "sl" ? SriLankanChart : style === "kl" ? KeralaChart : SouthIndianChart;
  return (
    <div>
      <div className="no-print mb-4 flex items-center gap-2 text-sm">
        <span className="text-muted">{t("chart.style")}:</span>
        {(["sl", "si", "kl"] as const).map((s) => (
          <button key={s} onClick={() => setStyle(s)} className={`rounded-full px-3 py-1 ${style === s ? "bg-amber-300 text-[#1b1236]" : "border border-white/15 text-muted"}`}>
            {s === "kl" ? "Kerala (കേരളം)" : t(s === "sl" ? "chart.sl" : "chart.si")}
          </button>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass p-4"><C lagnaSign={chart.lagna.sign} items={rasi} title={t("chart.rasi")} /></div>
        <div className="glass p-4"><C lagnaSign={vLagna} items={nav} title={varga === "D9" ? t("chart.navamsa") : `${varga} ${vInfo.name[lang === "si" ? 1 : 0]}`} />
          <div className="no-print mt-3 flex flex-wrap justify-center gap-1">
            {VARGAS.filter((v) => v.id !== "D1").map((v) => (
              <button key={v.id} type="button" onClick={() => setVarga(v.id)} title={v.topic[lang === "si" ? 1 : 0]} className={`rounded-full px-2 py-0.5 text-xs ${varga === v.id ? "bg-amber-300 text-[#1b1236]" : "border border-white/15 text-muted"}`}>{v.id}</button>
            ))}
          </div>
          <p className="mt-1 text-center text-xs text-muted">{vInfo.topic[lang === "si" ? 1 : 0]}</p></div>
      </div>
      <NavamsaNote chart={chart} />
      <BhavaPanel chart={chart} />
      <p className="mt-3 text-xs text-muted">Su Sun · Mo Moon · Ma Mars · Me Mercury · Ju Jupiter · Ve Venus · Sa Saturn · Ra Rahu · Ke Ketu · ᴿ retrograde. Sri Lankan style: Lagna is the top house, houses run anti-clockwise; numbers are sign numbers (1 = Mesha).</p>
    </div>
  );
}

export function SLTimePanel({ chart }: { chart: Chart }) {
  const s = useMemo(() => sriLankanTime(chart), [chart]);
  const p = chart.panchanga;
  return (
    <div className="glass p-5">
      <p className="font-display text-lg text-amber-100">☸ ඉන්දියානු / බෞද්ධ කාලය · Indian & Buddhist time</p>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
        <div><p className="text-xs text-muted">බුද්ධ වර්ෂ (Buddha Varsha)</p><p className="text-lg font-semibold text-amber-100">{s.buddhaVarsha}</p></div>
        <div><p className="text-xs text-muted">චන්ද්‍ර මාසය (Lunar month)</p><p className="text-lg font-semibold text-amber-100">{s.monthSi} මස</p><p className="text-xs text-muted">{s.monthEn} · {s.monthSkt}</p></div>
        <div><p className="text-xs text-muted">පක්ෂය · තිථිය</p><p className="font-semibold text-amber-100">{p.paksha === "Shukla" ? "පුර පක්ෂය" : "අව පක්ෂය"}</p><p className="text-xs text-muted">{p.tithi}</p></div>
        <div><p className="text-xs text-muted">හිරු උදාව (Sunrise)</p><p className="text-lg font-semibold text-amber-100">{s.sunriseLocal}</p></div>
        <div><p className="text-xs text-muted">ඉෂ්ට කාලය — හිරු උදාවේ සිට</p><p className="text-lg font-semibold text-amber-100">පැය {s.ghati} යි විනාඩි {s.vighati}</p><p className="text-xs text-muted">{s.ghati} ghati {s.vighati} vighati (1 පැය = මිනිත්තු 24)</p></div>
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="glass p-4">
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold text-amber-100">{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </div>
  );
}

export function HoroscopeReport({ chart, onEdit }: { chart: Chart; onEdit: () => void }) {
  const { t, sign, planet, nak, lang } = useLang();
  const si = lang === "si";
  const L = (en: string, s: string) => (si ? s : en);
  const p = chart.planets;
  const moonNk = NAKSHATRAS[p.Moon.nakshatra];
  const pers = personalitySummary(chart);
  const ps = personalitySi(chart);
  const yogas = useMemo(() => detectYogas(chart).map((y) => (si ? { ...y, key: y.name, ...yogaSi(y, chart) } : { ...y, key: y.name })), [chart, si]);
  const trEn = useMemo(() => transitReport(chart), [chart]);
  const trSi = useMemo(() => transitSi(chart), [chart]);
  const tr = si ? trSi : trEn;
  const { md, ad } = currentDasha(chart);
  const [openMd, setOpenMd] = useState<number | null>(null);
  const wd = WEEKDAYS[chart.panchanga.weekday];

  const nav = [
    ["chart", t("chart.rasi")], ["facts", t("tab.overview")], ["planets", t("tab.planets")], ["reading", t("tab.reading")],
    ["houses", "12 Houses"], ["yogas", t("tab.yogas")], ["dasha", t("tab.dasha")], ["transit", t("tab.transit")], ["monthly", "📅 මාසික"], ["nakshatra", "⭐ නැකත"], ["events", "🎯 කවදාද"], ["foreign", "✈️ PR / Abroad"], ["life", "🧭 Life 20"], ["shadbala", "💪 Shadbala"], ["ashtaka", "🔢 Ashtakavarga"], ["forecast", "🔭 10/20 Years"], ["remedies", "🪔 Remedies"],
  ];

  return (
    <div id="horoscope-report" className="space-y-14">
      <div className="glass flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl gold-text md:text-4xl">{chart.input.name}</h1>
          <p className="mt-1 text-muted">
            {chart.input.gender === "female" ? "👩" : "👨"} {chart.input.date} · {chart.input.time} · {chart.input.place}
          </p>
          <p className="text-xs text-muted">
            {chart.input.lat.toFixed(4)}°, {chart.input.lon.toFixed(4)}° · {chart.input.timezone} · UTC {chart.utc.toISOString().slice(0, 16).replace("T", " ")} · Lahiri ayanamsa {formatDeg(chart.ayanamsa)}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <PdfButton targetId="horoscope-report" filename={`${chart.input.name} horoscope`} />
          <button onClick={() => window.print()} className="btn-ghost text-sm">🖨 {t("print")}</button>
          <button onClick={onEdit} className="btn-ghost text-sm">✎ {t("edit")}</button>
          <Link href="/nadi" className="btn-gold text-sm">📜 {t("nav.nadi")} →</Link>
        </div>
      </div>

      <div className="no-print sticky top-16 z-30 -mx-4 overflow-x-auto bg-[#07051a]/80 px-4 py-2 backdrop-blur">
        <div className="flex gap-2 whitespace-nowrap">
          {nav.map(([id, l]) => (
            <a key={id} href={`#${id}`} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-muted hover:border-amber-300/50 hover:text-amber-100">{l}</a>
          ))}
        </div>
      </div>

      <SLTimePanel chart={chart} />

      <Section id="chart" title={`${t("chart.rasi")} & ${t("chart.navamsa")}`} icon="🪐">
        <ChartPair chart={chart} />
      </Section>

      <Section id="facts" title={t("tab.overview")} icon="✨">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label={t("lagna")} value={sign(chart.lagna.sign)} sub={`${formatDeg(chart.lagna.degInSign)} · ${nak(chart.lagna.nakshatra)}`} />
          <Stat label={t("moonSign")} value={sign(p.Moon.sign)} sub={`${formatDeg(p.Moon.degInSign)}`} />
          <Stat label={t("nakshatra")} value={`${nak(moonNk.index)} · pada ${p.Moon.pada}`} sub={`Lord ${moonNk.lord} · Deity ${moonNk.deity}`} />
          <Stat label={L("Sun sign", "සූර්ය රාශිය")} value={sign(p.Sun.sign)} sub={formatDeg(p.Sun.degInSign)} />
          <Stat label={L("Weekday (Vara)", "උපන් දිනය (වාරය)")} value={si ? wd.sinhala : wd.name} sub={si ? `අධිපති ${planet(wd.lord)}` : `${wd.sinhala} · lord ${wd.lord}`} />
          <Stat label={L("Tithi", "තිථිය")} value={chart.panchanga.tithi} />
          <Stat label={L("Yoga · Karana", "යෝගය · කරණය")} value={chart.panchanga.yoga} sub={`${L("Karana", "කරණය")}: ${chart.panchanga.karana}`} />
          <Stat label={L("Gana · Nadi · Yoni", "ගණය · නාඩිය · යෝනිය")} value={si ? { Deva: "දේව ගණ", Manushya: "මනුෂ්‍ය ගණ", Rakshasa: "රාක්ෂ ගණ" }[moonNk.gana] : moonNk.gana} sub={`${moonNk.nadi} · ${moonNk.yoni}`} />
          <Stat label={L("Current Mahadasha", "වර්තමාන මහා දශාව")} value={md ? planet(md.lord) : "—"} sub={md ? `${fmtDate(md.start)} → ${fmtDate(md.end)}` : ""} />
          <Stat label={L("Current Antardasha", "වර්තමාන අන්තර් දශාව")} value={ad ? planet(ad.lord) : "—"} sub={ad ? `${fmtDate(ad.start)} → ${fmtDate(ad.end)}` : ""} />
          <Stat label={L("Sade Sati", "සාඩේ සති (සත්වසර අපල)")} value={trSi.running ? L("Running", "ක්‍රියාත්මකයි") : L("Not running", "ක්‍රියාත්මක නැත")} />
          <Stat label={L("Lagna lord", "ලග්නාධිපති")} value={planet(SIGNS[chart.lagna.sign].lord)} sub={si ? `${p[SIGNS[chart.lagna.sign].lord].house} වන භාවයේ` : `in ${ord(p[SIGNS[chart.lagna.sign].lord].house)} house`} />
        </div>
      </Section>

      <Section id="planets" title={t("tab.planets")} icon="🌌">
        <div className="glass overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-muted">
              <tr className="border-b border-white/10">
                {(si ? ["ග්‍රහයා", "රාශිය", "අංශක", "නැකත", "පාදය", "භාවය", "නවාංශකය", "බලය", "තත්ත්වය"] : ["Planet", "Sign", "Degree", "Nakshatra", "Pada", "House", "Navamsa", "Dignity", "Status"]).map((h) => <th key={h} className="px-4 py-3">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/5 bg-amber-300/5">
                <td className="px-4 py-2.5 font-semibold text-amber-200">Lg {t("lagna")}</td>
                <td className="px-4">{sign(chart.lagna.sign)}</td>
                <td className="px-4">{formatDeg(chart.lagna.degInSign)}</td>
                <td className="px-4">{nak(chart.lagna.nakshatra)}</td>
                <td className="px-4">{chart.lagna.pada}</td>
                <td className="px-4">1</td>
                <td className="px-4">{SIGNS[chart.lagna.navamsaSign].sanskrit}</td>
                <td className="px-4">—</td><td className="px-4">—</td>
              </tr>
              {PLANET_IDS.map((id) => {
                const x = p[id];
                return (
                  <tr key={id} className="border-b border-white/5">
                    <td className="px-4 py-2.5 font-semibold" style={{ color: PLANETS[id].color }}>{PLANETS[id].glyph} {planet(id)}</td>
                    <td className="px-4">{sign(x.sign)}</td>
                    <td className="px-4">{formatDeg(x.degInSign)}</td>
                    <td className="px-4">{nak(x.nakshatra)}</td>
                    <td className="px-4">{x.pada}</td>
                    <td className="px-4">{x.house}</td>
                    <td className="px-4">{SIGNS[x.navamsaSign].sanskrit}</td>
                    <td className={`px-4 ${x.dignity === "Exalted" || x.dignity === "Own sign" ? "text-emerald-300" : x.dignity === "Debilitated" ? "text-rose-300" : ""}`}>{x.dignity}</td>
                    <td className="px-4 text-xs text-muted">{[x.retrograde && id !== "Rahu" && id !== "Ketu" ? "Retrograde" : "", x.combust ? "Combust" : ""].filter(Boolean).join(", ") || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PlanetStrength chart={chart} />
      </Section>

      <Section id="reading" title={t("tab.reading")} icon="📖">
        <div className="grid gap-5 md:grid-cols-2">
          {[
            [`${t("lagna")} — ${sign(chart.lagna.sign)}`, pers.lagna],
            [`${t("moonSign")} — ${sign(p.Moon.sign)}`, pers.moon],
            [`${t("nakshatra")} — ${nak(moonNk.index)}`, si ? `${siLookup(pers.nakshatra) ?? pers.nakshatra} ${ps.nakExtra(moonNk.index)}` : `${pers.nakshatra} Symbol: ${moonNk.symbol}. Deity: ${moonNk.deity}. Ruled by ${moonNk.lord}.`],
            [L("Sun — the soul", "ඉරු — ආත්මය"), si ? `${ps.sun} ${siLookup(PLANET_IN_HOUSE.Sun[p.Sun.house - 1]) ?? ""}` : pers.sun],
            [L("Lagna lord — life direction", "ලග්නාධිපති — ජීවන දිශාව"), si ? ps.lagnaLord : pers.lagnaLord],
          ].map(([h, body]) => (
            <div key={h} className="glass p-6">
              <h3 className="font-display text-lg text-amber-100">{h}</h3>
              <p className="mt-2 leading-relaxed text-ink/90"><Tx>{body}</Tx></p>
            </div>
          ))}
        </div>
        <h3 className="mt-10 mb-4 font-display text-xl text-amber-100">{L("Planets in your houses", "ඔබේ භාවවල ග්‍රහයින්")}</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {PLANET_IDS.map((id) => {
            const x = p[id];
            return (
              <div key={id} className="glass p-5">
                <p className="text-sm" style={{ color: PLANETS[id].color }}>{PLANETS[id].glyph} {planet(id)} <span className="text-muted">· {PLANETS[id].sinhala}</span></p>
                <p className="mt-1 text-xs text-muted">{si ? `${x.house} වන භාවය` : `${ord(x.house)} house`} · {sign(x.sign)} · {si ? DIG_SI[x.dignity] : x.dignity}{x.retrograde && id !== "Rahu" && id !== "Ketu" ? L(" · retrograde", " · වක්‍ර") : ""}{x.combust ? L(" · combust", " · අස්තංගත") : ""}</p>
                <p className="mt-3 text-sm leading-relaxed"><Tx>{PLANET_IN_HOUSE[id][x.house - 1]}</Tx></p>
                {x.dignity === "Exalted" && <p className="mt-2 text-xs text-emerald-300">{L(`Exalted — ${id} gives its very best results: ${PLANETS[id].signifies}.`, `උච්ච — ${planet(id)} උපරිම යහපත් ප්‍රතිඵල ලබා දෙයි.`)}</p>}
                {x.dignity === "Debilitated" && <p className="mt-2 text-xs text-rose-300">{L(`Debilitated — matters of ${PLANETS[id].signifies.split(",").slice(0, 3).join(",")} need conscious effort. See the remedies below.`, `නීච — ${planet(id)} සම්බන්ධ කාරණාවලට සවිඥානික උත්සාහය අවශ්‍යයි. පහත පිළියම් බලන්න.`)}</p>}
                {x.retrograde && id !== "Rahu" && id !== "Ketu" && id !== "Sun" && id !== "Moon" && <p className="mt-2 text-xs text-sky-300">{L("Retrograde — results are internalised and often come after a delay or repetition.", "වක්‍ර — ප්‍රතිඵල ඇතුළතට හැරී, බොහෝවිට ප්‍රමාදයකින් හෝ නැවත නැවත පැමිණේ.")}</p>}
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="houses" title={L("The 12 Houses (Bhava)", "භාව 12")} icon="🏛">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {HOUSES.map((h) => {
            const s = (chart.lagna.sign + h.n - 1) % 12;
            const lord = lordOfHouse(chart.lagna.sign, h.n);
            const occ = PLANET_IDS.filter((id) => p[id].house === h.n);
            const lp = p[lord];
            const strong = lp.dignity === "Exalted" || lp.dignity === "Own sign" || [1, 4, 5, 7, 9, 10, 11].includes(lp.house);
            return (
              <div key={h.n} className="glass p-5">
                <div className="flex items-baseline justify-between">
                  <p className="font-display text-amber-100">{si ? `${h.n} වන · ${HOUSES_SI[h.n - 1].name}` : `${ord(h.n)} · ${h.name}`}</p>
                  <p className="text-xs text-muted">{sign(s)}</p>
                </div>
                <p className="mt-1 text-xs text-muted">{si ? HOUSES_SI[h.n - 1].theme : h.theme}</p>
                <p className="mt-3 text-sm">
                  <b style={{ color: PLANETS[lord].color }}>{planet(lord)}</b> →{" "}
                  {si ? houseLineSi(h.n, lord, lp.house, lp.dignity, strong) : <Tx>{`The lord ${lord} is in the ${ord(lp.house)} house (${lp.dignity.toLowerCase()}). ${strong ? `This supports ${h.short} — results flow well, especially in ${lord}'s dasha.` : `Matters of ${h.short} need patience and effort; they improve with maturity and remedies.`}`}</Tx>}
                </p>
                <p className="mt-2 text-sm text-muted">{occ.length ? `${L("Occupants", "සිටින ග්‍රහයින්")}: ${occ.map((o) => planet(o)).join(", ")}.` : L("No planets — judged by its lord.", "ග්‍රහයින් නැත — අධිපතියා අනුව විනිශ්චය කෙරේ.")}</p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="yogas" title={t("tab.yogas")} icon="🔱">
        <div className="grid gap-4 md:grid-cols-2">
          {yogas.filter((y) => y.present).map((y) => (
            <div key={y.name} className={`glass border-l-4 p-5 ${y.type === "good" ? "border-l-emerald-400" : "border-l-rose-400"}`}>
              <p className="font-semibold text-amber-100">{y.type === "good" ? "✅" : "⚠️"} {y.name}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/90"><Tx>{y.description}</Tx></p>
              {yogaActivation(y.key, chart).length > 0 && (
                <div className="mt-3 rounded-xl border border-white/10 p-3">
                  <p className="text-xs font-semibold text-amber-200">⏳ {si ? (y.type === "good" ? "යෝගය ප්‍රතිඵල දෙන කාලය" : "දෝෂය ක්‍රියාත්මක වන කාලය — පිළියම් වඩාත් වැදගත් කාලය") : (y.type === "good" ? "When this yoga gives results" : "When this dosha is active — the most important time for remedies")}</p>
                  <ul className="mt-1.5 space-y-1 text-xs">
                    {yogaActivation(y.key, chart).map((x) => (
                      <li key={x.start.toISOString()}>
                        <b className="font-display text-base text-amber-100">{x.start.getFullYear()}</b> · {fmtDate(x.start)} → {fmtDate(x.end)} · {planet(x.md)}–{planet(x.ad)} {si ? "කාලය" : "period"} · {si ? "වයස" : "age"} {Math.floor(x.age)}{x.strong ? " ★" : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {y.type === "challenging" && doshaSteps(y.key, chart, si).length > 0 && (
                <div className="mt-3 rounded-xl bg-amber-300/10 p-3">
                  <p className="text-xs font-semibold text-amber-200">🪔 {si ? "පිළියම් — පියවරෙන් පියවර" : "Remedies — step by step"}</p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed">
                    {doshaSteps(y.key, chart, si).map((st) => <li key={st}>{st}</li>)}
                  </ol>
                </div>
              )}
            </div>
          ))}
        </div>
        <details className="glass mt-4 p-5">
          <summary className="cursor-pointer text-sm text-muted">{L("Yogas checked but not present in this chart", "පරීක්ෂා කළ නමුත් මෙම කේන්දරයේ නොමැති යෝග")} ({yogas.filter((y) => !y.present).length})</summary>
          <ul className="mt-3 grid gap-2 text-sm text-muted md:grid-cols-2">
            {yogas.filter((y) => !y.present).map((y) => <li key={y.name}>○ {y.name}</li>)}
          </ul>
        </details>
      </Section>

      <Section id="dasha" title={`${t("tab.dasha")} — Vimshottari`} icon="⏳">
        <div className="space-y-3">
          {chart.dashas.map((d, i) => {
            const now = d.start <= new Date() && d.end > new Date();
            const x = p[d.lord];
            return (
              <div key={i} className={`glass p-5 ${now ? "ring-2 ring-amber-300/70" : ""}`}>
                <button className="flex w-full flex-wrap items-center justify-between gap-2 text-left" onClick={() => setOpenMd(openMd === i ? null : i)}>
                  <span className="font-display text-lg" style={{ color: PLANETS[d.lord].color }}>
                    {PLANETS[d.lord].glyph} {planet(d.lord)} Mahadasha {now && <span className="ml-2 rounded-full bg-amber-300 px-2 py-0.5 text-xs text-[#1b1236]">NOW</span>}
                  </span>
                  <span className="text-sm text-muted">{fmtDate(d.start)} → {fmtDate(d.end)} {openMd === i ? "▲" : "▼"}</span>
                </button>
                <p className="mt-2 text-sm leading-relaxed">
                  {si ? `${DASHA_SI[d.lord]} ${dashaExtraSi(d.lord, x.house, x.dignity)}` : <Tx>{`${DASHA_TEXT[d.lord]} In your chart ${d.lord} sits in the ${ord(x.house)} house (${HOUSES[x.house - 1].short}), ${x.dignity.toLowerCase()}, so this period especially activates ${HOUSES[x.house - 1].theme}.`}</Tx>}
                </p>
                {openMd === i && (
                  <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    {d.sub.map((s) => {
                      const sn = s.start <= new Date() && s.end > new Date();
                      return (
                        <div key={s.start.toISOString()} className={`rounded-lg border px-3 py-2 ${sn ? "border-amber-300 bg-amber-300/10" : "border-white/10"}`}>
                          <span style={{ color: PLANETS[s.lord].color }}>{planet(d.lord)}–{planet(s.lord)}</span>
                          <span className="block text-xs text-muted">{fmtDate(s.start)} → {fmtDate(s.end)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="transit" title={t("tab.transit")} icon="🛰">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="glass p-5">
            <p className="font-semibold text-amber-100">♄ {L("Saturn — Sade Sati check", "සෙනසුරු — සාඩේ සති පරීක්ෂාව")}</p>
            <p className="mt-2 text-sm"><Tx>{tr.sadeSati}</Tx></p>
            {tr.ashtama && <p className="mt-2 text-sm text-rose-300"><Tx>{tr.ashtama}</Tx></p>}
            {(trSi.running || tr.ashtama) && (
              <div className="mt-3 rounded-xl bg-amber-300/10 p-3">
                <p className="text-xs font-semibold text-amber-200">🪔 {si ? "සෙනසුරු පිළියම් — පියවරෙන් පියවර" : "Saturn remedies — step by step"}</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs">{SADE_SATI_STEPS[si ? "si" : "en"].map((st) => <li key={st}>{st}</li>)}</ol>
              </div>
            )}
            <p className="mt-2 text-xs text-muted">{si ? `ගෝචර සෙනසුරු ඔබේ චන්ද්‍ර රාශියෙන් ${tr.satFromMoon} වන ස්ථානයේ.` : `Transit Saturn is in the ${ord(tr.satFromMoon)} from your Moon sign.`}</p>
          </div>
          <div className="glass p-5">
            <p className="font-semibold text-amber-100">♃ Jupiter transit</p>
            <p className="mt-2 text-sm"><Tx>{tr.jup}</Tx></p>
          </div>
        </div>
        <div className="glass mt-4 grid grid-cols-3 gap-3 p-5 text-sm md:grid-cols-9">
          {PLANET_IDS.map((id) => (
            <div key={id} className="text-center">
              <p style={{ color: PLANETS[id].color }}>{PLANETS[id].glyph} {planet(id)}</p>
              <p className="text-xs text-muted">{SIGNS[tr.transits[id].sign].sanskrit}</p>
              <p className="text-xs text-muted">{formatDeg(tr.transits[id].longitude % 30)}</p>
            </div>
          ))}
        </div>
      </Section>

      <MonthlyCards chart={chart} />

      <NakshatraPanel chart={chart} />

      <LifeEvents chart={chart} />

      <ForeignSettlement chart={chart} />

      <LifeAnalysis chart={chart} />

      <ShadbalaPanel chart={chart} />

      <AshtakavargaPanel chart={chart} />

      <TenYearForecast chart={chart} />

      <Remedies
        chart={chart}
        planets={chartKarmaPlanets(chart).map((k) => (si ? { id: k.id, reasons: karmaReasonsSi(chart, k.id) } : k))}
        note={si ? (trSi.running ? "සාඩේ සති ක්‍රියාත්මකයි — සෙනසුරු පිළියම් දැන් විශේෂයෙන් වැදගත්." : null) : saturnTransitNote(chart, tr.transits.Saturn.sign)}
      />
    </div>
  );
}

type UploadResult = {
  lagnaSign: number | null;
  planets: Partial<Record<PlanetId, number>>;
  birth: { name: string | null; date: string | null; time: string | null; place: string | null };
  nakshatra: string | null;
  confidence: string;
  note: string;
};

async function resolvePlace(name: string | null) {
  const fallback = { place: "Colombo, Sri Lanka", lat: 6.9271, lon: 79.8612, timezone: "Asia/Colombo" };
  if (!name) return fallback;
  const sl = searchSL(name, 1)[0];
  if (sl) return { place: `${sl.name}, Sri Lanka`, lat: sl.lat, lon: sl.lon, timezone: "Asia/Colombo" };
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&format=json`);
    const g = (await r.json()).results?.[0];
    if (g) return { place: [g.name, g.country].filter(Boolean).join(", "), lat: g.latitude, lon: g.longitude, timezone: g.timezone };
  } catch {}
  return fallback;
}

function UploadHoroscope({ onChart }: { onChart: (c: Chart & { approximate: boolean }, info: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function onFile(file: File) {
    setBusy(true);
    setErr("");
    try {
      const bmp = await createImageBitmap(file);
      const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * s);
      c.height = Math.round(bmp.height * s);
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
      const res = await fetch("/api/horoscope-read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: c.toDataURL("image/jpeg", 0.9) }) });
      const d = (await res.json()) as UploadResult & { error?: string };
      if (!res.ok) throw new Error(d.error);
      const loc = await resolvePlace(d.birth.place);
      const input: BirthInput = { name: d.birth.name || "Uploaded horoscope", gender: "male", date: d.birth.date ?? "2000-01-01", time: d.birth.time ?? "12:00", ...loc };
      const chart = chartFromPositions(computeChart(input), d.lagnaSign, d.planets);
      const full = Boolean(d.birth.date && d.birth.time);
      if (!full) chart.approximate = true;
      onChart(chart, `Read from your uploaded horoscope (confidence: ${d.confidence}). ${d.note} ${full ? "" : "Birth date/time were not readable, so dasha dates and the 10-year forecast are approximate."}`);
      trackEvent("horoscope");
    } catch (e) {
      setErr((e as Error).message || "Could not read the horoscope.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="glass mt-6 flex flex-col items-center gap-3 p-6 text-center md:flex-row md:text-left">
      <span className="text-4xl">📤</span>
      <div className="flex-1">
        <p className="font-display text-lg text-amber-100">Already have a horoscope? Upload it</p>
        <p className="text-sm text-muted">Take a clear photo of your handwritten or printed kendaraya (Sinhala, Tamil or English). We read the Lagna, the planets and any birth details written on it, then give the full reading.</p>
        {err && <p className="mt-2 text-sm text-rose-300">{err}</p>}
      </div>
      <label className={`btn-gold cursor-pointer ${busy ? "opacity-60" : ""}`}>
        {busy ? "🔍 Reading horoscope…" : "📷 Upload horoscope photo"}
        <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }} />
      </label>
    </div>
  );
}

export default function HoroscopeClient() {
  const { t } = useLang();
  const [input, setInput] = useState<BirthInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  const [uploaded, setUploaded] = useState<{ chart: Chart & { approximate: boolean }; info: string } | null>(null);
  const [yogi, setYogi] = useState(false);
  const { lang } = useLang();
  const stopYogi = useCallback(() => setYogi(false), []);
  const onLive = useCallback((b: BirthInput) => { setInput(b); setUploaded(null); }, []);
  useEffect(() => {
    const saved = loadSavedBirth();
    if (saved) {
      setInput(saved);
      setEditing(false);
    }
    setReady(true);
  }, []);
  const chart = useMemo(() => (input ? computeChart(input) : null), [input]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {(editing || (!chart && !uploaded)) && ready && (
        <>
          <div className="mb-8 text-center">
            <h1 className="font-display text-4xl gold-text md:text-5xl">{t("h.title")}</h1>
            <p className="mt-3 text-muted">{t("h.sub")}</p>
          </div>
          <BirthForm
            onLive={onLive}
            onSubmit={(b) => {
              setInput(b);
              setUploaded(null);
              setEditing(false);
              setYogi(true);
              trackEvent("horoscope");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
          <UploadHoroscope
            onChart={(c, info) => {
              setUploaded({ chart: c, info });
              setEditing(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
          {chart && !uploaded && (
            <div className="mt-10">
              <p className="mb-4 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-3 text-center text-sm text-emerald-200">
                {lang === "si" ? "⚡ ඔබ විස්තර වෙනස් කරන විට පහත හඳහන ස්වයංක්‍රීයව යාවත්කාලීන වේ." : "⚡ The horoscope below updates automatically as you change the details."}
              </p>
              <HoroscopeReport chart={chart} onEdit={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
            </div>
          )}
        </>
      )}
      {yogi && <YogiLoading si={lang === "si"} onDone={stopYogi} />}
      {uploaded && !editing && (
        <>
          <p className="mb-6 rounded-xl border border-amber-300/40 bg-amber-300/10 p-4 text-sm">📤 <Tx>{uploaded.info}</Tx></p>
          <HoroscopeReport chart={uploaded.chart} onEdit={() => setEditing(true)} />
        </>
      )}
      {!yogi && !uploaded && chart && !editing && <HoroscopeReport chart={chart} onEdit={() => setEditing(true)} />}
    </div>
  );
}
