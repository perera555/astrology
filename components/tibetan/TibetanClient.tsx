"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import type { BirthInput } from "@/lib/astro/engine";
import { ELEMENT_ROLE, MEWA, REL_TEXT, T_ANIMALS, T_ELEMENTS, tibetanChart, yearReading, type TibetanChart } from "@/lib/tibetan/engine";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { tibetanReading } from "@/lib/readings/tibetan";

const LOSHU = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const KEYS = ["la", "sog", "lu", "wangthang"] as const;

function TibetanSvg({ c }: { c: TibetanChart }) {
  const ref = useRef<SVGSVGElement>(null);
  const shift = c.mewa - 5;
  const cell = (n: number) => ((n - 1 + shift + 90) % 9) + 1;
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label="Tibetan chart" style={{ background: "#0b0820", fontFamily: "'Noto Serif Tibetan', 'Noto Sans', sans-serif" }}>
        <text x={312} y={38} textAnchor="middle" fontSize={22} fontWeight={700} fill="#fbbf24">{T_ELEMENTS[c.wangthang].bo}{T_ANIMALS[c.branch].bo} · {T_ELEMENTS[c.wangthang].en} {T_ANIMALS[c.branch].en}</text>
        {/* Mewa magic square */}
        <text x={160} y={78} textAnchor="middle" fontSize={15} fill="#c4b5fd">Mewa (sme ba dgu)</text>
        {LOSHU.map((n, i) => {
          const v = cell(n);
          const m = MEWA[v - 1];
          const x = 25 + (i % 3) * 90, y = 92 + Math.floor(i / 3) * 90;
          return (
            <g key={i}>
              <rect x={x} y={y} width={86} height={86} rx={8} fill={m.color} fillOpacity={0.85} stroke={i === 4 ? "#fbbf24" : "#3f3a66"} strokeWidth={i === 4 ? 4 : 1} />
              <text x={x + 43} y={y + 54} textAnchor="middle" fontSize={34} fontWeight={700} fill={["#f8fafc", "#eab308", "#22c55e"].includes(m.color) ? "#111" : "#fff"}>{v}</text>
            </g>
          );
        })}
        <text x={160} y={386} textAnchor="middle" fontSize={14} fill="#e9e5ff">{c.mewa} {MEWA[c.mewa - 1].en} ({MEWA[c.mewa - 1].bo}) — {T_ELEMENTS[MEWA[c.mewa - 1].el].en}</text>
        {/* Five personal elements */}
        <text x={466} y={78} textAnchor="middle" fontSize={15} fill="#c4b5fd">Personal elements</text>
        {KEYS.map((k, i) => {
          const e = T_ELEMENTS[c[k]];
          return (
            <g key={k}>
              <rect x={330} y={92 + i * 68} width={272} height={60} rx={10} fill={e.color + "22"} stroke={e.color} />
              <text x={346} y={120 + i * 68} fontSize={16} fontWeight={700} fill="#e9e5ff">{["La", "Sog", "Lu", "Wangthang"][i]}</text>
              <text x={346} y={142 + i * 68} fontSize={11} fill="#a5a3c7">{["soul", "life force", "body", "power"][i]}</text>
              <text x={586} y={130 + i * 68} textAnchor="end" fontSize={22} fontWeight={700} fill={e.color}>{e.bo} {e.en}</text>
            </g>
          );
        })}
        {/* Element cycle */}
        {T_ELEMENTS.map((e, i) => {
          const a = (-90 + i * 72) * (Math.PI / 180);
          const x = 312 + Math.cos(a) * 80, y = 510 + Math.sin(a) * 80;
          const used = KEYS.filter((k) => c[k] === i).map((k) => k[0].toUpperCase()).join("");
          return (
            <g key={e.en}>
              <circle cx={x} cy={y} r={26} fill={e.color + "33"} stroke={e.color} strokeWidth={used ? 3 : 1} />
              <text x={x} y={y + 2} textAnchor="middle" fontSize={11} fill="#e9e5ff">{e.en}</text>
              {used && <text x={x} y={y + 16} textAnchor="middle" fontSize={10} fontWeight={700} fill="#fbbf24">{used}</text>}
            </g>
          );
        })}
        <text x={312} y={514} textAnchor="middle" fontSize={11} fill="#a5a3c7">→ produces</text>
        <text x={40} y={610} fontSize={11} fill="#a5a3c7">Rabjung {c.rabjung.cycle}, year {c.rabjung.year} · Phugpa calendar</text>
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="tibetan-chart" /></div>
    </div>
  );
}

export default function TibetanClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const c = useMemo(() => (input ? tibetanChart(input.date, input.gender) : null), [input]);
  const years = useMemo(() => (c && year ? Array.from({ length: 10 }, (_, i) => yearReading(c, year - 2 + i)) : []), [c, year]);
  const reading = useMemo(() => (c ? tibetanReading(c, new Date().getFullYear()) : null), [c]);
  const el = (i: number) => `${T_ELEMENTS[i].en} ${T_ELEMENTS[i].bo}${si ? ` (${T_ELEMENTS[i].si})` : ""}`;
  const strongest = c ? KEYS.filter((k) => c[k] === c.sog) : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🏔️</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Tibetan Astrology (Jung-tsi)", "ටිබෙට් ජ්‍යොතිෂය (ජුං-ට්සි)")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Tibetan elemental astrology: your year animal and element, the four personal elements (soul, life force, body, power), the birth Mewa number, obstacle years and your Tibetan (Phugpa) calendar date.", "ටිබෙට් මූලද්‍රව්‍ය ජ්‍යොතිෂය: උපන් වසරේ සත්වයා හා මූලද්‍රව්‍යය, පුද්ගලික මූලද්‍රව්‍ය හතර (ආත්මය, ජීවන බලය, ශරීරය, බලය), උපන් මේවා අංකය, බාධක වසර සහ ටිබෙට් (ෆුග්පා) දින දර්ශන දිනය.")}</p>
      </div>

      {!c && <BirthForm storageKey="astro.tibetan" submitLabel={T("Cast Tibetan chart", "ටිබෙට් කේන්දරය සාදන්න")} onSubmit={(b) => { setInput(b); setYear(new Date().getFullYear()); }} />}

      {c && input && year && (
        <div id="tibetan-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">
                {T("Born in the", "උපත")} <b className="text-amber-100">{c.male ? T("male", "පුරුෂ") : T("female", "ස්ත්‍රී")} {T_ELEMENTS[c.wangthang].en} {T_ANIMALS[c.branch].en}</b> {T("year", "වසර")} ({T("from Losar", "ලොසාර් සිට")} {c.losarDate}) · Rabjung {c.rabjung.cycle}/{c.rabjung.year}
              </p>
              <p className="text-sm text-muted">
                {T("Tibetan date", "ටිබෙට් දිනය")}: {T("year", "වසර")} {c.td.year}, {T("month", "මාසය")} {c.td.month}{c.td.leapMonth ? T(" (leap)", " (අධික)") : ""}, {T("day", "දිනය")} {c.td.day}{c.td.leapDay ? T(" (repeated day)", " (දෙවරක් එන දිනය)") : ""}
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <PdfButton targetId="tibetan-report" filename={`${input.name} tibetan`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3"><TibetanSvg c={c} /></div>
            <div className="glass space-y-3 p-5 text-sm">
              {KEYS.map((k) => (
                <div key={k}>
                  <p className="font-semibold text-amber-200">{ELEMENT_ROLE[k][si ? 1 : 0]}: <span style={{ color: T_ELEMENTS[c[k]].color }}>{el(c[k])}</span></p>
                  <p className="text-muted">{ELEMENT_ROLE[k][2]}</p>
                </div>
              ))}
              <p className="text-xs text-muted">{T(`Lu (body) follows the 60-year table (${c.nayin}). La is the "mother" of Sog. Wangthang is the year element.`, `ලූ 60-වසර වගුව අනුව (${c.nayin}). ලා යනු සොග්හි "මව" යි. වංතං යනු වසරේ මූලද්‍රව්‍යයයි.`)}</p>
              {strongest.length > 1 && <p className="text-emerald-300">{T("Several elements share your life-force element — a stable, consistent nature.", "මූලද්‍රව්‍ය කිහිපයක් ජීවන බලයට සමානයි — ස්ථාවර ස්වභාවයක්.")}</p>}
              <p className="pt-2"><b>{T("Birth Mewa", "උපන් මේවා")}:</b> {c.mewa} {MEWA[c.mewa - 1].en} — {T("element", "මූලද්‍රව්‍යය")} {el(MEWA[c.mewa - 1].el)}</p>
            </div>
          </div>

          <section className="glass p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-lg text-amber-100">📅 {T("Year-by-year (lo rtsis)", "වසරින් වසර")}</p>
              <div className="no-print flex gap-2">
                <button type="button" onClick={() => setYear(year - 10)} className="btn-ghost text-sm">← 10</button>
                <button type="button" onClick={() => setYear(year + 10)} className="btn-ghost text-sm">10 →</button>
              </div>
            </div>
            <div className="mt-3 space-y-3 text-sm">
              {years.map((y) => (
                <div key={y.year} className={`rounded-lg border p-3 ${y.lokhag || y.dunzur ? "border-rose-400/50" : y.score >= 3 ? "border-emerald-400/50" : "border-white/10"}`}>
                  <p className="font-semibold">{y.year} — {T_ELEMENTS[y.wangthang].en} {T_ANIMALS[y.branch].en} · {T("Tibetan age", "ටිබෙට් වයස")} {y.age} · Mewa {y.mewa} · {T("score", "ලකුණු")} {y.score > 0 ? "+" : ""}{y.score}</p>
                  <p className="text-muted">{KEYS.map((k) => `${["La", "Sog", "Lu", "Wangthang"][KEYS.indexOf(k)]}: ${REL_TEXT[y.rel[k]][si ? 1 : 0]}`).join(" · ")}</p>
                  {y.lokhag && <p className="text-rose-300">{T("Lo-kag (own-animal year) — an obstacle year: traditionally prayers, prayer flags, saving lives and care in travel are advised.", "ලො-කග් (තමාගේම සත්ව වසර) — බාධක වසරක්: යාච්ඤා, යාච්ඤා කොඩි, ජීවිත බේරීම සහ ගමන්වල සැලකිල්ල.")}</p>}
                  {y.dunzur && <p className="text-rose-300">{T("Dün-zur (7th-sign year) — opposition: be careful with conflicts and health.", "දුන්-සුර් (7 වන ලකුණ) — විරුද්ධත්වය: ගැටුම් හා සෞඛ්‍යය ගැන සැලකිලිමත් වන්න.")}</p>}
                </div>
              ))}
            </div>
          </section>

          {reading && <SystemReading r={reading} />}

          <section className="glass p-5 text-xs text-muted">
            <p className="font-semibold text-amber-200">{T("Method & background", "ක්‍රමය සහ පසුබිම")}</p>
            <p>{T("Tibetan astrology combines Chinese elemental astrology (nag rtsis, introduced from China) with Indian Kālacakra astronomy (skar rtsis). The animal year starts at Losar, computed with the Phugpa calendar algorithm (Reingold & Dershowitz; Janson 2014), checked against published Losar dates. Mewa uses the descending 9-year cycle (1999 = 1 White). Element relations: mother (supports), son (drains), friend (you control), enemy (controls you). Lungta (wind horse) and Parkha are not computed because published tables differ or need the mother's age. Traditional guidance, not certainty — consult a Tibetan astrologer (tsi-pa) for rituals.", "ටිබෙට් ජ්‍යොතිෂය චීන මූලද්‍රව්‍ය ජ්‍යොතිෂය සහ ඉන්දියානු කාලචක්‍ර තාරකා විද්‍යාව ඒකාබද්ධ කරයි. සත්ව වසර ලොසාර් සිට — ෆුග්පා ගණිතයෙන්, ප්‍රකාශිත ලොසාර් දින සමඟ පරීක්ෂා කර ඇත. ලුංග්ටා සහ පර්ඛා ගණනය නොකෙරේ. සම්ප්‍රදායික මඟපෙන්වීමකි, නිශ්චිත නොවේ.")}</p>
          </section>
        </div>
      )}
    </div>
  );
}
