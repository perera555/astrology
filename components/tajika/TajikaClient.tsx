"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { SriLankanChart, type ChartItem } from "@/components/Charts";
import { PLANETS, PLANET_IDS, SIGNS } from "@/lib/astro/constants";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { varshaphal } from "@/lib/tajika/engine";
import SystemReading from "@/components/SystemReading";
import { tajikaReading } from "@/lib/readings/tajika";
import { useLang } from "@/lib/i18n";

export default function TajikaClient() {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const sName = (s: number) => (si ? SIGNS[s].sinhala : SIGNS[s].sanskrit);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const natal = useMemo(() => (input ? computeChart(input) : null), [input]);
  const v = useMemo(() => (natal && year ? varshaphal(natal, year) : null), [natal, year]);
  const thisYear = useMemo(() => (natal ? new Date().getFullYear() : null), [natal]);
  const reading = useMemo(() => (natal && v && thisYear ? tajikaReading(natal, v, thisYear) : null), [natal, v, thisYear]);
  const tz = natal?.input.timezone;
  const fdt = (d: Date) => d.toLocaleString(si ? "si-LK" : "en-GB", { timeZone: tz, year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  const fd = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { timeZone: tz, year: "numeric", month: "short", day: "numeric" });
  const birthYear = input ? Number(input.date.slice(0, 4)) : 0;

  const start = (b: BirthInput) => {
    setInput(b);
    const by = Number(b.date.slice(0, 4));
    const today = new Date();
    const md = b.date.slice(5);
    const thisYearBirthday = `${today.getFullYear()}-${md}`;
    setYear(Math.max(by + 1, today.toISOString().slice(0, 10) >= thisYearBirthday ? today.getFullYear() : today.getFullYear() - 1));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">📅</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Tajika — Annual Horoscope (Varshaphal)", "තාජික — වාර්ෂික කේන්දරය (වර්ෂඵල)")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("The Indo-Persian annual chart: cast for the exact moment the Sun returns to its birth position each year. Muntha, year office-bearers, Tajika aspects (Ithasala/Ishrafa), Sahams and Mudda Dasha.", "ඉන්දු-පර්සියානු වාර්ෂික කේන්දරය: සෑම වසරකම සූර්යයා උපන් ස්ථානයට ආපසු එන නිශ්චිත මොහොතට සාදයි. මුන්තා, වසරේ අධිකාරීන්, තාජික දෘෂ්ටි (ඉත්ථසාල/ඉශ්රාෆ), සහම් සහ මුද්දා දශාව.")}</p>
      </div>

      {!natal && <BirthForm storageKey="astro.tajika" submitLabel={T("Cast annual chart", "වාර්ෂික කේන්දරය සාදන්න")} onSubmit={start} />}

      {natal && v && year && (
        <div id="tajika-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{natal.input.name} — {year}/{year + 1}</h2>
              <p className="text-sm text-muted">{T("Varsha pravesha (year begins)", "වර්ෂ ප්‍රවේශය")}: <b className="text-amber-100">{fdt(v.moment)}</b> · {T("age", "වයස")} {v.age}</p>
            </div>
            <div className="no-print flex flex-wrap items-center gap-2">
              <button type="button" disabled={year <= birthYear + 1} onClick={() => setYear(year - 1)} className="btn-ghost text-sm">← {year - 1}</button>
              <button type="button" onClick={() => setYear(year + 1)} className="btn-ghost text-sm">{year + 1} →</button>
              <PdfButton targetId="tajika-report" filename={`${natal.input.name} varshaphal ${year}`} />
              <button type="button" onClick={() => { setInput(null); setYear(null); }} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass p-4">
              <SriLankanChart lagnaSign={v.annual.lagna.sign} items={PLANET_IDS.map((id) => ({ id, sign: v.annual.planets[id].sign, retro: v.annual.planets[id].retrograde }) as ChartItem)} title={T(`Annual chart ${year}`, `${year} වාර්ෂික කේන්දරය`)} />
            </div>
            <div className="glass space-y-2 p-5 text-sm">
              <p><b>{T("Annual Lagna", "වර්ෂ ලග්නය")}:</b> {sName(v.annual.lagna.sign)}</p>
              <p><b>{T("Muntha", "මුන්තා")}:</b> {sName(v.munthaSign)} — {T(`house ${v.munthaHouse} of the annual chart`, `වාර්ෂික කේන්දරයේ ${v.munthaHouse} වන භාවය`)} {[1, 2, 3, 9, 10, 11].includes(v.munthaHouse) ? <span className="text-emerald-300">({T("favourable", "සුබයි")})</span> : [4, 6, 7, 8, 12].includes(v.munthaHouse) ? <span className="text-rose-300">({T("difficult", "අපහසුයි")})</span> : null}</p>
              <p><b>{T("Year begins in the", "වසර ආරම්භය")}:</b> {v.day ? T("day (Sun above the horizon)", "දහවල (සූර්යයා ක්ෂිතිජයට ඉහළින්)") : T("night (Sun below the horizon)", "රාත්‍රිය (සූර්යයා ක්ෂිතිජයට පහළින්)")}</p>
              <p className="pt-2 font-semibold text-amber-200">{T("Office-bearers of the year (adhikaris)", "වසරේ අධිකාරීන්")}</p>
              {v.adhikaris.map((a) => <p key={a.role[0]}>{a.role[si ? 1 : 0]}: <b style={{ color: PLANETS[a.planet].color }}>{planet(a.planet)}</b></p>)}
              <p className="text-xs text-muted">{T("The year lord is the strongest of these that aspects the annual Lagna (Pancha-vargiya bala — not computed yet).", "වර්ෂාධිපති වන්නේ මොවුන්ගෙන් වර්ෂ ලග්නයට දෘෂ්ටි කරන බලවත්ම ග්‍රහයාය (පංච වර්ගීය බලය — තවම ගණනය නොකෙරේ).")}</p>
            </div>
          </div>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🔗 {T("Tajika aspects", "තාජික දෘෂ්ටි")}</p>
            <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              {v.aspects.map((a) => (
                <p key={a.a + a.b + a.name[0]} className={a.kind === "friendly" ? "text-emerald-200" : "text-rose-200"}>
                  <b style={{ color: PLANETS[a.a].color }}>{planet(a.a)}</b> – <b style={{ color: PLANETS[a.b].color }}>{planet(a.b)}</b>: {a.name[si ? 1 : 0]} · {a.orb.toFixed(1)}° · {a.applying ? T("Ithasala (applying — will happen)", "ඉත්ථසාල (ළංවෙමින් — සිදු වේ)") : T("Ishrafa (separating — passing)", "ඉශ්රාෆ (ඈත්වෙමින් — පසු වී යයි)")}
                </p>
              ))}
            </div>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">✳️ {T("Sahams (sensitive points)", "සහම් (සංවේදී ලක්ෂ්‍ය)")}</p>
            <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
              {v.sahams.map((s) => <div key={s.name[0]} className="rounded-lg bg-white/5 p-3"><b>{s.name[si ? 1 : 0]}</b><br />{sName(Math.floor(s.lon / 30))} {(s.lon % 30).toFixed(1)}°</div>)}
            </div>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">⏳ {T("Mudda Dasha (periods within this year)", "මුද්දා දශාව (මෙම වසර තුළ කාල)")}</p>
            <div className="mt-2 space-y-1 text-sm">
              {v.mudda.map((m) => (
                <div key={m.lord} className="flex flex-wrap justify-between gap-2 rounded-lg bg-white/5 px-3 py-1.5">
                  <span><b style={{ color: PLANETS[m.lord].color }}>{planet(m.lord)}</b> · {m.days} {T("days", "දින")}</span>
                  <span className="text-muted">{fd(m.start)} → {fd(m.end)}</span>
                </div>
              ))}
            </div>
          </section>
          {reading && <SystemReading r={reading} />}
          <p className="text-center text-xs text-muted">{T("Method: Tajika Neelakanthi. Sidereal (Lahiri) solar return at the birth place.", "ක්‍රමය: තාජික නීලකණ්ඨී. උපන් ස්ථානයේ සායන (ලාහිරි) සූර්ය ප්‍රත්‍යාගමනය.")}</p>
        </div>
      )}
    </div>
  );
}
