"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import ShadbalaPanel from "@/components/ShadbalaPanel";
import AshtakavargaPanel from "@/components/AshtakavargaPanel";
import { KeralaChart, ML_SIGNS, type ChartItem } from "@/components/Charts";
import { NAKSHATRAS, PLANETS, PLANET_IDS, SIGNS } from "@/lib/astro/constants";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { shadbala } from "@/lib/astro/shadbala";
import { KERALA_PARIHARA } from "@/lib/astro/remediesKerala";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { keralaReading } from "@/lib/readings/kerala";

const NK_ML = ["അശ്വതി", "ഭരണി", "കാർത്തിക", "രോഹിണി", "മകയിരം", "തിരുവാതിര", "പുണർതം", "പൂയം", "ആയില്യം", "മകം", "പൂരം", "ഉത്രം", "അത്തം", "ചിത്തിര", "ചോതി", "വിശാഖം", "അനിഴം", "തൃക്കേട്ട", "മൂലം", "പൂരാടം", "ഉത്രാടം", "തിരുവോണം", "അവിട്ടം", "ചതയം", "പൂരുരുട്ടാതി", "ഉത്രട്ടാതി", "രേവതി"];

/** Kollavarsham (Malayalam Era): the year begins when the Sun enters sidereal Leo (Chingam). */
function kollavarsham(date: string, sunSign: number) {
  const y = Number(date.slice(0, 4));
  const m = Number(date.slice(5, 7));
  // Chingam (Sun in Leo) starts mid-August; Sun in Leo..Pisces after August → new ME year
  const afterChingam = m >= 8 && sunSign >= 4 ? true : m >= 9;
  return { year: afterChingam ? y - 824 : y - 825, month: ML_SIGNS[sunSign] };
}

export default function KeralaClient() {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const [input, setInput] = useState<BirthInput | null>(null);
  const chart = useMemo(() => (input ? computeChart(input) : null), [input]);
  const sb = useMemo(() => (chart ? shadbala(chart) : []), [chart]);
  const reading = useMemo(() => (chart ? keralaReading(chart, new Date().getFullYear()) : null), [chart]);
  const info = useMemo(() => {
    if (!chart) return null;
    const now = new Date();
    const md = chart.dashas.find((d) => d.start <= now && d.end > now);
    const ad = md?.sub.find((s) => s.start <= now && s.end > now);
    const idx = md ? chart.dashas.indexOf(md) : -1;
    const half = 182 * 86400000;
    const sandhi = md && ((md.end.getTime() - now.getTime() < half && chart.dashas[idx + 1]) || (now.getTime() - md.start.getTime() < half && idx > 0));
    return { md, ad, sandhi, kv: kollavarsham(chart.input.date, chart.planets.Sun.sign) };
  }, [chart]);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
  const rasi: ChartItem[] = chart ? PLANET_IDS.map((id) => ({ id, sign: chart.planets[id].sign, retro: chart.planets[id].retrograde })) : [];
  const nav: ChartItem[] = chart ? PLANET_IDS.map((id) => ({ id, sign: chart.planets[id].navamsaSign })) : [];
  const weak = sb.filter((r) => r.ratio < 1).sort((a, b) => a.ratio - b.ratio);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🌴</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Kerala Jyothisham", "කේරළ ජ්‍යොතිෂය")}</h1>
        <p className="mt-1 text-lg text-amber-200">കേരള ജ്യോതിഷം</p>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The Kerala tradition: South-Indian style chart with Malayalam names, Kollavarsham date, Shadbala, Ashtakavarga, Dasha Sandhi, Kerala parihara, Porutham and Muhurtham.", "කේරළ සම්ප්‍රදාය: මලයාලම් නම් සහිත දකුණු ඉන්දියානු කේන්ද්‍රය, කොල්ලම් වර්ෂ දිනය, ෂඩ්බලය, අෂ්ටකවර්ගය, දශා සන්ධිය, කේරළ පරිහාර, පොරුත්තම් සහ මුහුර්තය.")}</p>
      </div>

      {!chart && (
        <>
          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            <Link href="/porutham" className="glass p-4 hover:bg-white/10">💞 <b>{T("Marriage matching (Porutham)", "විවාහ ගැළපීම (පොරුත්තම්)")}</b><p className="text-xs text-muted">{T("10 poruthams + Chovva dosham + Papasamyam", "පොරුත්තම් 10 + කුජ දෝෂ + පාපසාම්‍යය")}</p></Link>
            <Link href="/muhurtham" className="glass p-4 hover:bg-white/10">🗓️ <b>{T("Muhurtham (good days)", "මුහුර්තය (සුබ දින)")}</b><p className="text-xs text-muted">{T("Marriage, house-warming, new work", "විවාහය, ගෘහ ප්‍රවේශය, නව කටයුතු")}</p></Link>
          </div>
          <BirthForm storageKey="astro.kerala" submitLabel={T("Cast Kerala horoscope", "කේරළ ජාතකය සාදන්න")} onSubmit={setInput} />
        </>
      )}

      {chart && info && (
        <div id="kerala-report" className="space-y-10">
          <div className="glass flex flex-wrap items-start justify-between gap-4 p-6">
            <div className="space-y-1 text-sm">
              <h2 className="font-display text-2xl text-amber-100">{chart.input.name}</h2>
              <p>{T("Birth star (Janma nakshatram)", "උපන් නැකත")}: <b>{NK_ML[chart.planets.Moon.nakshatra]}</b> ({si ? NAKSHATRAS[chart.planets.Moon.nakshatra].sinhala : NAKSHATRAS[chart.planets.Moon.nakshatra].name}) · {T("pada", "පාදය")} {chart.planets.Moon.pada}</p>
              <p>{T("Koor (Moon sign)", "කූර් (චන්ද්‍ර රාශිය)")}: <b>{ML_SIGNS[chart.planets.Moon.sign]}</b> ({si ? SIGNS[chart.planets.Moon.sign].sinhala : SIGNS[chart.planets.Moon.sign].sanskrit}) · {T("Lagnam", "ලග්නය")}: <b>{ML_SIGNS[chart.lagna.sign]}</b></p>
              <p>{T("Kollavarsham (Malayalam Era)", "කොල්ලම් වර්ෂය")}: <b>ME {info.kv.year}, {info.kv.month}</b></p>
              {info.md && info.ad && (
                <p>{T("Running dasha", "දැන් දශාව")}: <b style={{ color: PLANETS[info.md.lord].color }}>{planet(info.md.lord)}</b> – <b style={{ color: PLANETS[info.ad.lord].color }}>{planet(info.ad.lord)}</b> ({fmt(info.ad.start)} → {fmt(info.ad.end)})</p>
              )}
              {info.sandhi && <p className="rounded-lg bg-rose-400/15 px-2 py-1 text-rose-200">⚠️ {T("You are in Dasha Sandhi (junction of two mahadashas) — avoid big risks and follow the parihara below.", "ඔබ දැන් දශා සන්ධියේ (මහා දශා දෙකක හන්දිය) — විශාල අවදානම් වළකින්න, පහත පරිහාර කරන්න.")}</p>}
            </div>
            <div className="no-print flex gap-2">
              <PdfButton targetId="kerala-report" filename={`${chart.input.name} kerala`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass p-4"><KeralaChart lagnaSign={chart.lagna.sign} items={rasi} title="രാശി" /></div>
            <div className="glass p-4"><KeralaChart lagnaSign={chart.lagna.navamsaSign} items={nav} title="നവാംശം" /></div>
          </div>

          <ShadbalaPanel chart={chart} />
          <AshtakavargaPanel chart={chart} />

          <section>
            <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">🪔 {T("Kerala parihara for your weak planets", "දුර්වල ග්‍රහයින් සඳහා කේරළ පරිහාර")}</h2>
            <p className="mb-4 text-sm text-muted">{T("Chosen from Shadbala: planets below their required strength.", "ෂඩ්බලය අනුව තෝරා ඇත: අවශ්‍ය බලයට වඩා අඩු ග්‍රහයින්.")}</p>
            {weak.length === 0 ? (
              <p className="glass p-4 text-sm">{T("Every planet meets its required Shadbala — no special parihara is needed.", "සියලු ග්‍රහයින් අවශ්‍ය ෂඩ්බලය සපුරයි — විශේෂ පරිහාරයක් අවශ්‍ය නැත.")}</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {weak.map((w) => {
                  const r = KERALA_PARIHARA[w.id];
                  return (
                    <div key={w.id} className="glass p-5 text-sm">
                      <p className="font-display text-xl" style={{ color: PLANETS[w.id].color }}>{planet(w.id)} <span className="text-xs text-muted">({T("strength", "බලය")} {Math.round(w.ratio * 100)}%)</span></p>
                      <p className="mt-2"><b>{T("Deity", "දෙවියන්")}:</b> {L(r.deity)}</p>
                      <p className="mt-1"><b>{T("Vazhipadu", "වඩිපාඩු")}:</b> {L(r.vazhipadu)}</p>
                      <p className="mt-1"><b>{T("Prayer", "ප්‍රාර්ථනාව")}:</b> {r.prayer}</p>
                      <p className="mt-1 text-xs text-muted">{T("Known temple", "ප්‍රසිද්ධ දේවාලය")}: {r.temple}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {reading && <SystemReading r={reading} />}

          <div className="no-print grid gap-3 sm:grid-cols-3">
            <Link href="/porutham" className="glass p-4 text-center hover:bg-white/10">💞 {T("Porutham", "පොරුත්තම්")}</Link>
            <Link href="/muhurtham" className="glass p-4 text-center hover:bg-white/10">🗓️ {T("Muhurtham", "මුහුර්තය")}</Link>
            <Link href="/remedies" className="glass p-4 text-center hover:bg-white/10">🪔 {T("All remedies", "සියලු පිළියම්")}</Link>
          </div>
          <p className="text-center text-xs text-muted">{T("Kerala content is pending review by a Kerala astrologer.", "කේරළ අන්තර්ගතය කේරළ ජ්‍යොතිෂවේදියෙකු විසින් සමාලෝචනය කිරීමට නියමිතයි.")}</p>
        </div>
      )}
    </div>
  );
}
