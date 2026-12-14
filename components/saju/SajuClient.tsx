"use client";
import { useMemo, useRef, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import { ChartDownload } from "@/components/Charts";
import type { BirthInput } from "@/lib/astro/engine";
import {
  ANIMAL_EN, ANIMAL_KO, BRANCH_HANJA, BRANCH_KO, DM_TEXT, ELEMENTS, HIDDEN, STAGES, STEM_HANJA, STEM_KO, TEN_GODS,
  branchEl, computeSaju, seun, stage, stemEl, strength, tenGod, type Pillar, type Saju,
} from "@/lib/saju/engine";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { sajuReading } from "@/lib/readings/saju";

function PillarsSvg({ s, title }: { s: Saju; title: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const cols: { label: string; p: Pillar; day?: boolean }[] = [
    { label: "시주 時", p: s.pillars.hour }, { label: "일주 日", p: s.pillars.day, day: true },
    { label: "월주 月", p: s.pillars.month }, { label: "년주 年", p: s.pillars.year },
  ];
  const W = 150;
  return (
    <div>
      <svg ref={ref} viewBox="0 0 624 624" className="w-full" role="img" aria-label={title} style={{ background: "#0b0820", fontFamily: "'Noto Sans KR', 'Noto Sans', sans-serif" }}>
        <text x={312} y={40} textAnchor="middle" fontSize={24} fontWeight={700} fill="#fbbf24">사주팔자 四柱八字</text>
        {cols.map((c, i) => {
          const x = 12 + i * (W + 3);
          const se = ELEMENTS[stemEl(c.p.stem)], be = ELEMENTS[branchEl(c.p.branch)];
          const god = c.day ? "일간 日干" : `${TEN_GODS[tenGod(s.dmStem, c.p.stem)].ko} ${TEN_GODS[tenGod(s.dmStem, c.p.stem)].hanja}`;
          const bgod = TEN_GODS[tenGod(s.dmStem, HIDDEN[c.p.branch][0])];
          return (
            <g key={c.label}>
              <text x={x + W / 2} y={78} textAnchor="middle" fontSize={15} fill="#c4b5fd">{c.label}</text>
              <text x={x + W / 2} y={104} textAnchor="middle" fontSize={13} fill={c.day ? "#fbbf24" : "#e9e5ff"}>{god}</text>
              <rect x={x} y={114} width={W} height={150} rx={12} fill={se.color + "22"} stroke={c.day ? "#fbbf24" : se.color} strokeWidth={c.day ? 3 : 1.5} />
              <text x={x + W / 2} y={196} textAnchor="middle" fontSize={68} fontWeight={700} fill={se.color}>{STEM_HANJA[c.p.stem]}</text>
              <text x={x + W / 2} y={248} textAnchor="middle" fontSize={16} fill="#e9e5ff">{STEM_KO[c.p.stem]} · {se.ko}{se.hanja}</text>
              <rect x={x} y={272} width={W} height={150} rx={12} fill={be.color + "22"} stroke={be.color} strokeWidth={1.5} />
              <text x={x + W / 2} y={354} textAnchor="middle" fontSize={68} fontWeight={700} fill={be.color}>{BRANCH_HANJA[c.p.branch]}</text>
              <text x={x + W / 2} y={406} textAnchor="middle" fontSize={16} fill="#e9e5ff">{BRANCH_KO[c.p.branch]} · {ANIMAL_KO[c.p.branch]}</text>
              <text x={x + W / 2} y={448} textAnchor="middle" fontSize={13} fill="#e9e5ff">{bgod.ko} {bgod.hanja}</text>
              <text x={x + W / 2} y={474} textAnchor="middle" fontSize={14} fill="#a5a3c7">{HIDDEN[c.p.branch].map((h) => STEM_HANJA[h]).join(" ")}</text>
              <text x={x + W / 2} y={500} textAnchor="middle" fontSize={14} fill="#c4b5fd">{STAGES[stage(s.dmStem, c.p.branch)].ko} {STAGES[stage(s.dmStem, c.p.branch)].hanja}</text>
            </g>
          );
        })}
        {ELEMENTS.map((e, i) => (
          <g key={e.en}>
            <rect x={40 + i * 112} y={530} width={Math.max(4, s.count[i] * 12)} height={18} rx={4} fill={e.color} />
            <text x={40 + i * 112} y={570} fontSize={14} fill="#e9e5ff">{e.ko}{e.hanja} {s.count[i]}</text>
          </g>
        ))}
        <text x={312} y={606} textAnchor="middle" fontSize={11} fill="#a5a3c7">지장간 · 12운성 · 십성 — {s.offsetMin ? `LMT ${s.offsetMin > 0 ? "+" : ""}${s.offsetMin}분` : "civil time"}</text>
      </svg>
      <div className="no-print mt-2 flex justify-center"><ChartDownload svgRef={ref} name="saju" /></div>
    </div>
  );
}

export default function SajuClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [lmt, setLmt] = useState(true);
  const [year, setYear] = useState<number | null>(null);
  const s = useMemo(() => (input ? computeSaju(input, { lmt }) : null), [input, lmt]);
  const st = useMemo(() => (s ? strength(s) : null), [s]);
  const reading = useMemo(() => (s && input ? sajuReading(s, input.gender, new Date().getFullYear()) : null), [s, input]);
  const years = useMemo(() => (s && year ? Array.from({ length: 10 }, (_, i) => seun(s, year - 2 + i)) : []), [s, year]);
  const gp = (p: Pillar) => `${STEM_HANJA[p.stem]}${BRANCH_HANJA[p.branch]} (${STEM_KO[p.stem]}${BRANCH_KO[p.branch]})`;
  const god = (i: number) => `${TEN_GODS[i].ko} ${TEN_GODS[i].hanja} — ${si ? TEN_GODS[i].si : TEN_GODS[i].en}`;
  const elName = (i: number) => `${ELEMENTS[i].ko} ${ELEMENTS[i].hanja} (${si ? ELEMENTS[i].si : ELEMENTS[i].en})`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🇰🇷</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Korean Saju — Four Pillars (사주팔자)", "කොරියානු සජු — කුළුණු හතර (사주팔자)")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Eight characters from your birth year, month, day and hour, as read in Korea: Ten Gods (십성), hidden stems (지장간), the 12 life stages (12운성), 10-year luck pillars (대운) and yearly pillars (세운).", "කොරියාවේ කියවන ආකාරයට උපන් වසර, මාසය, දිනය සහ පැයෙන් අක්ෂර අටක්: දස දෙවිවරු, සැඟවුණු කඳන්, ජීවිත අවධි 12, අවුරුදු 10 වාසනා කුළුණු සහ වාර්ෂික කුළුණු.")}</p>
      </div>

      {!s && (
        <>
          <label className="mx-auto mb-4 flex max-w-xl items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={lmt} onChange={(e) => setLmt(e.target.checked)} />
            {T("Correct the clock to local solar time by longitude (Korean practice — about −32 min in Seoul)", "දේශාංශය අනුව දේශීය සූර්ය වේලාවට නිවැරදි කරන්න (කොරියානු පුරුද්ද — සෝල්හි මිනිත්තු −32 පමණ)")}
          </label>
          <BirthForm storageKey="astro.saju" submitLabel={T("Cast Saju", "සජු සාදන්න")} onSubmit={(b) => { setInput(b); setYear(new Date().getFullYear()); }} />
        </>
      )}

      {s && st && input && year && (
        <div id="saju-report" className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">
                {T("Lunar (음력)", "චන්ද්‍ර")}: {s.lunar.year}-{s.lunar.month}{s.lunar.leap ? " 윤" : ""}-{s.lunar.day} · {T("year of the", "වසර")} {ANIMAL_KO[s.pillars.year.branch]} ({ANIMAL_EN[s.pillars.year.branch]})
                {s.offsetMin !== 0 && <> · {T("solar-time clock", "සූර්ය වේලාව")} {s.clock.date} {String(s.clock.hour).padStart(2, "0")}:{String(s.clock.minute).padStart(2, "0")} ({s.offsetMin > 0 ? "+" : ""}{s.offsetMin} min)</>}
              </p>
              {s.lateZi && <p className="text-xs text-amber-300">{T("Born in the late 자시 (23:00–24:00): the day pillar uses the next day.", "රාත්‍රී 11–12 අතර උපත: දින කුළුණ ඊළඟ දිනයෙන්.")}</p>}
            </div>
            <div className="no-print flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1 text-xs text-muted"><input type="checkbox" checked={lmt} onChange={(e) => setLmt(e.target.checked)} /> {T("solar time", "සූර්ය වේලාව")}</label>
              <PdfButton targetId="saju-report" filename={`${input.name} saju`} />
              <button type="button" onClick={() => setInput(null)} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3"><PillarsSvg s={s} title="Saju" /></div>
            <div className="glass space-y-2 p-5 text-sm">
              <p className="font-display text-lg text-amber-100">{T("Day Master (일간)", "දින ස්වාමියා (일간)")}: {STEM_HANJA[s.dmStem]} {STEM_KO[s.dmStem]}</p>
              <p>{DM_TEXT[s.dmStem][si ? 1 : 0]}</p>
              <p><b>{T("Strength", "ශක්තිය")}:</b> {st.strong ? T("strong (신강)", "ශක්තිමත් (신강)") : T("weak (신약)", "දුර්වල (신약)")} — {Math.round(st.ratio * 100)}% {T("support", "සහාය")}{st.monthSupport ? T(", supported by the month", ", මාසයේ සහාය ඇත") : ""}</p>
              <p className="text-muted">{st.strong
                ? T(`A strong day master benefits from what drains or controls it: ${elName((stemEl(s.dmStem) + 1) % 5)}, ${elName((stemEl(s.dmStem) + 2) % 5)} and ${elName((stemEl(s.dmStem) + 3) % 5)}.`, `ශක්තිමත් දින ස්වාමියාට එය අඩු කරන/පාලනය කරන දේ හිතකරයි: ${elName((stemEl(s.dmStem) + 1) % 5)}, ${elName((stemEl(s.dmStem) + 2) % 5)}, ${elName((stemEl(s.dmStem) + 3) % 5)}.`)
                : T(`A weak day master benefits from support: ${elName(stemEl(s.dmStem))} and ${elName((stemEl(s.dmStem) + 4) % 5)}.`, `දුර්වල දින ස්වාමියාට සහාය හිතකරයි: ${elName(stemEl(s.dmStem))}, ${elName((stemEl(s.dmStem) + 4) % 5)}.`)}</p>
              <p className="pt-2 font-semibold text-amber-200">{T("Five elements (weighted with hidden stems)", "පංච මූලද්‍රව්‍ය (සැඟවුණු කඳන් සමඟ)")}</p>
              {ELEMENTS.map((e, i) => (
                <div key={e.en} className="flex items-center gap-2">
                  <span className="w-28">{e.ko}{e.hanja} {si ? e.si : e.en}</span>
                  <span className="h-2 rounded" style={{ width: `${(s.weighted[i] / 8) * 100}%`, background: e.color }} />
                  <span className="text-muted">{s.weighted[i].toFixed(1)}</span>
                </div>
              ))}
              {s.count.some((c) => c === 0) && <p className="text-amber-300">{T("Missing element", "නැති මූලද්‍රව්‍යය")}: {s.count.map((c, i) => (c === 0 ? elName(i) : null)).filter(Boolean).join(", ")}</p>}
            </div>
          </div>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">🧭 {T("Ten Gods in the chart (십성)", "කේන්දරයේ දස දෙවිවරු (십성)")}</p>
            <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              {[["시주", s.pillars.hour], ["월주", s.pillars.month], ["년주", s.pillars.year]].map(([lab, p]) => {
                const g = tenGod(s.dmStem, (p as Pillar).stem);
                return <p key={lab as string}><b>{lab as string} {STEM_HANJA[(p as Pillar).stem]}</b>: {god(g)} — {TEN_GODS[g].text[si ? 1 : 0]}</p>;
              })}
              {[s.pillars.hour, s.pillars.day, s.pillars.month, s.pillars.year].map((p, i) => {
                const g = tenGod(s.dmStem, HIDDEN[p.branch][0]);
                return <p key={"b" + i}><b>{["시지", "일지", "월지", "년지"][i]} {BRANCH_HANJA[p.branch]}</b>: {god(g)} — {TEN_GODS[g].text[si ? 1 : 0]}</p>;
              })}
            </div>
          </section>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">⏳ {T("10-year luck pillars (대운)", "අවුරුදු 10 වාසනා කුළුණු (대운)")}</p>
            <p className="text-xs text-muted">{T(`Direction: ${s.forward ? "forward" : "backward"} · ${s.startYears.toFixed(1)} years to the first change (days to the ${s.forward ? "next" : "previous"} solar term ÷ 3) → 대운수 ${s.startAge}.`, `දිශාව: ${s.forward ? "ඉදිරියට" : "පසුපසට"} · පළමු වෙනසට අවුරුදු ${s.startYears.toFixed(1)} → 대운수 ${s.startAge}.`)}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {s.daeun.map((d) => {
                const age = year - s.birthYear;
                const now = age >= d.age && age < d.age + 10;
                return (
                  <div key={d.age} className={`rounded-lg border p-3 text-center text-sm ${now ? "border-amber-300 bg-amber-300/10" : "border-white/10"}`}>
                    <p className="text-muted">{T("age", "වයස")} {d.age}–{d.age + 9}</p>
                    <p className="text-2xl font-bold" style={{ color: ELEMENTS[stemEl(d.stem)].color }}>{STEM_HANJA[d.stem]}<span style={{ color: ELEMENTS[branchEl(d.branch)].color }}>{BRANCH_HANJA[d.branch]}</span></p>
                    <p className="text-xs">{TEN_GODS[d.god].ko} · {STAGES[d.stage].ko}</p>
                    <p className="text-xs text-muted">{s.birthYear + d.age}–{s.birthYear + d.age + 9}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="glass p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-lg text-amber-100">📅 {T("Yearly pillars (세운)", "වාර්ෂික කුළුණු (세운)")}</p>
              <div className="no-print flex gap-2">
                <button type="button" onClick={() => setYear(year - 10)} className="btn-ghost text-sm">← 10</button>
                <button type="button" onClick={() => setYear(year + 10)} className="btn-ghost text-sm">10 →</button>
              </div>
            </div>
            <div className="mt-2 space-y-1 text-sm">
              {years.map((y) => (
                <p key={y.year} className={y.year === new Date().getFullYear() ? "text-amber-200" : ""}>
                  <b>{y.year}</b> {gp(y)} · {T("age", "වයස")} {y.internationalAge} ({T("Korean age", "කොරියානු වයස")} {y.koreanAge}) · {god(y.god)} · {STAGES[y.stage].ko}
                  {y.clashDay && <span className="text-rose-300"> · {T("clashes the day branch (일지 충) — changes at home/relationships", "දින ශාඛාව ගැටේ — නිවස/සබඳතා වෙනස්")}</span>}
                  {y.clashYear && <span className="text-rose-300"> · {T("clashes the year branch — 'samjae'-like unsettled year", "වසර ශාඛාව ගැටේ — නොසන්සුන් වසරක්")}</span>}
                  {y.combineDay && <span className="text-emerald-300"> · {T("combines with the day branch (육합) — good for partnership", "දින ශාඛාව සමඟ එක්වේ — හවුල්කාරිත්වයට හොඳයි")}</span>}
                </p>
              ))}
            </div>
          </section>

          {reading && <SystemReading r={reading} />}

          <section className="glass p-5 text-xs text-muted">
            <p className="font-semibold text-amber-200">{T("Method", "ක්‍රමය")}</p>
            <p>{T("Year changes at 입춘 (Sun 315°), months at the 12 절기 — exact instants from astronomy-engine. Day pillar from the Julian Day Number (2000-01-01 = 戊午), day starts at 23:00. Hour stem by the 五鼠遁 rule. Hidden stems use the main/middle/residual qi table; luck pillars start at (days to solar term ÷ 3) years. Strength is a simple weighted count, not a full 격국/용신 analysis. Korean lunar date uses a UTC+9 astronomical calendar. Traditional guidance, not certainty.", "වසර 입춘 (සූර්ය 315°) දී, මාස 절기 12 දී වෙනස් වේ — astronomy-engine නිශ්චිත මොහොත්. දින කුළුණ ජූලියන් දින අංකයෙන්; දිනය රාත්‍රී 11 ට ඇරඹේ. ශක්තිය සරල බර ගණනයකි. සම්ප්‍රදායික මඟපෙන්වීමකි, නිශ්චිත නොවේ.")}</p>
          </section>
        </div>
      )}
    </div>
  );
}
