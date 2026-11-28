"use client";
import { useMemo } from "react";
import Tx from "@/components/Tx";
import { NAKSHATRAS, PLANETS, REMEDIES, type PlanetId } from "@/lib/astro/constants";
import { localToUtc, nakshatraOf, siderealLongitude, type Chart } from "@/lib/astro/engine";
import { NAKSHATRA_TEXT } from "@/lib/astro/readings";
import { useLang } from "@/lib/i18n";
import { NAK_SI } from "@/lib/si/readings";
import { PL_SI } from "@/lib/si/base";

const TARAS = [
  { en: "Janma (birth)", si: "ජන්ම තාරාව", good: 0, en2: "Mixed — be careful with health and big decisions.", si2: "මිශ්‍රයි — සෞඛ්‍යය සහ විශාල තීරණ ගැන සැලකිලිමත් වන්න." },
  { en: "Sampat (wealth)", si: "සම්පත් තාරාව", good: 1, en2: "Good — wealth, gains and success.", si2: "සුබයි — ධනය, ලාභ සහ සාර්ථකත්වය." },
  { en: "Vipat (danger)", si: "විපත් තාරාව", good: -1, en2: "Avoid — losses, obstacles and accidents.", si2: "වළකින්න — පාඩු, බාධා සහ අනතුරු." },
  { en: "Kshema (well-being)", si: "ක්ෂේම තාරාව", good: 1, en2: "Good — comfort, safety and prosperity.", si2: "සුබයි — සුවය, ආරක්ෂාව සහ සමෘද්ධිය." },
  { en: "Pratyak (obstacles)", si: "ප්‍රත්‍යක් තාරාව", good: -1, en2: "Avoid — opposition and delays.", si2: "වළකින්න — විරුද්ධත්වය සහ ප්‍රමාද." },
  { en: "Sadhana (achievement)", si: "සාධක තාරාව", good: 1, en2: "Very good — achievement of goals.", si2: "ඉතා සුබයි — ඉලක්ක සපුරා ගැනීම." },
  { en: "Vadha (destruction)", si: "වධ තාරාව", good: -2, en2: "Most unfavourable — do not start anything important.", si2: "ඉතා අසුබයි — වැදගත් කිසිවක් ආරම්භ නොකරන්න." },
  { en: "Mitra (friend)", si: "මිත්‍ර තාරාව", good: 1, en2: "Good — help from friends, harmony.", si2: "සුබයි — මිතුරන්ගෙන් උදව්, සමගිය." },
  { en: "Parama Mitra (best friend)", si: "පරම මිත්‍ර තාරාව", good: 2, en2: "Excellent — the best days for new beginnings.", si2: "විශිෂ්ටයි — නව ආරම්භ සඳහා හොඳම දින." },
];

const LORD_COLOR: Record<PlanetId, [string, string]> = {
  Sun: ["Red / orange", "රතු / තැඹිලි"], Moon: ["White / silver", "සුදු / රිදී"], Mars: ["Red", "රතු"], Mercury: ["Green", "කොළ"], Jupiter: ["Yellow / gold", "කහ / රන්වන්"],
  Venus: ["White / pink", "සුදු / රෝස"], Saturn: ["Black / dark blue", "කළු / තද නිල්"], Rahu: ["Smoky grey", "දුම් අළු"], Ketu: ["Multi-colour", "විවිධ වර්ණ"],
};
const GANA_SI = { Deva: "දේව ගණය — කාරුණික, ආධ්‍යාත්මික, උදාර ස්වභාවය", Manushya: "මනුෂ්‍ය ගණය — සමබර, ලෞකික, මිනිසුන් සමඟ හොඳින් ගනුදෙනු කරන", Rakshasa: "රාක්ෂ ගණය — ප්‍රබල කැමැත්ත, නිර්භීත, ස්වාධීන ස්වභාවය" };
const GANA_EN = { Deva: "Deva gana — kind, spiritual, noble nature", Manushya: "Manushya gana — balanced, worldly, good with people", Rakshasa: "Rakshasa gana — strong-willed, bold, independent nature" };

const tara = (birth: number, day: number) => ((((day - birth + 27) % 27)) % 9);

export default function NakshatraPanel({ chart }: { chart: Chart }) {
  const { lang, nak } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const b = chart.planets.Moon.nakshatra;
  const N = NAKSHATRAS[b];
  const tz = chart.input.timezone;

  const days = useMemo(() => {
    const out: { date: Date; nk: number; t: number }[] = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today.getTime() + i * 86400000);
      const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
      const at = localToUtc(ymd, "08:00", tz);
      const nk = nakshatraOf(siderealLongitude("Moon", at));
      out.push({ date: at, nk, t: tara(b, nk) });
    }
    return out;
  }, [b, tz]);

  const good = NAKSHATRAS.filter((_, i) => TARAS[tara(b, i)].good > 0).map((x) => x.index);
  const bad = NAKSHATRAS.filter((_, i) => TARAS[tara(b, i)].good < 0).map((x) => x.index);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: tz });

  return (
    <section id="nakshatra" className="scroll-mt-28 fade-up">
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">⭐ {T("Nakshatra Analysis — what happens & when", "නැකත අනුව විග්‍රහය — මොනවද වෙන්නේ, කොයි කාලෙද")}</h2>

      <div className="glass grid gap-6 p-6 md:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="text-sm text-muted">{T("Your birth nakshatra", "ඔබේ උපන් නැකත")}</p>
          <p className="font-display text-4xl gold-text">{nak(b)}</p>
          <p className="text-sm text-muted">{T("Pada", "පාදය")} {chart.planets.Moon.pada} · {T("Lord", "අධිපති")} {si ? PL_SI[N.lord] : N.lord}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <p><span className="text-muted">{T("Deity", "දේවතාවා")}:</span> {N.deity}</p>
            <p><span className="text-muted">{T("Symbol", "සංකේතය")}:</span> {N.symbol}</p>
            <p><span className="text-muted">{T("Yoni", "යෝනිය")}:</span> {N.yoni}</p>
            <p><span className="text-muted">{T("Nadi", "නාඩිය")}:</span> {N.nadi}</p>
            <p><span className="text-muted">{T("Lucky day", "වාසනාවන්ත දිනය")}:</span> {REMEDIES[N.lord].day}</p>
            <p><span className="text-muted">{T("Lucky colour", "වාසනාවන්ත වර්ණය")}:</span> {LORD_COLOR[N.lord][si ? 1 : 0]}</p>
            <p className="col-span-2"><span className="text-muted">{T("Gem", "මැණික")}:</span> {REMEDIES[N.lord].gem}</p>
          </div>
        </div>
        <div className="space-y-3 text-sm leading-relaxed">
          <p>{si ? NAK_SI[b] : NAKSHATRA_TEXT[b]}</p>
          <p>{si ? GANA_SI[N.gana] : GANA_EN[N.gana]}.</p>
          <p>{si
            ? `ඔබේ විංශෝත්තරී දශා ආරම්භ වූයේ ඔබේ නැකත් අධිපති ${PL_SI[N.lord]} දශාවෙන්. ${PL_SI[N.lord]} ග්‍රහයාගේ කාලවලදී ඔබේ නැකතේ ගුණාංග වඩාත් ප්‍රබලව ක්‍රියාත්මක වේ.`
            : `Your Vimshottari dasha sequence began with the dasha of your nakshatra lord ${N.lord}. In ${N.lord}'s periods the qualities of your nakshatra act most strongly.`}</p>
          <p><b className="text-emerald-300">{T("Favourable nakshatras for you", "ඔබට සුබ නැකත්")}:</b> {good.map((i) => nak(i)).join(", ")}</p>
          <p><b className="text-rose-300">{T("Nakshatras to be careful with", "ඔබට අසුබ නැකත්")}:</b> {bad.map((i) => nak(i)).join(", ")}</p>
        </div>
      </div>

      <div className="glass mt-5 p-6">
        <p className="font-display text-xl text-amber-100">🔢 {T("Tara Bala — the 9 star groups", "තාරා බලය — නැකත් කණ්ඩායම් 9")}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TARAS.map((t, i) => (
            <div key={t.en} className={`rounded-xl border p-3 text-sm ${t.good > 0 ? "border-emerald-400/40" : t.good < 0 ? "border-rose-400/40" : "border-amber-300/40"}`}>
              <p className="font-semibold">{i + 1}. {si ? t.si : t.en}</p>
              <p className="text-xs text-muted">{si ? t.si2 : t.en2}</p>
              <p className="mt-1 text-xs">{NAKSHATRAS.filter((_, k) => tara(b, k) === i).map((x) => nak(x.index)).join(" · ")}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass mt-5 p-6">
        <p className="font-display text-xl text-amber-100">📅 {T("Next 30 days — good and bad days for you", "ඉදිරි දින 30 — ඔබට සුබ සහ අසුබ දින")}</p>
        <p className="mt-1 text-xs text-muted"><Tx>{si ? "එක් එක් දිනයේ උදෑසන චන්ද්‍රයා සිටින නැකත සහ ඔබේ උපන් නැකත අනුව (තාරා බලය) ගණනය කර ඇත." : "Calculated from the Moon's nakshatra each morning compared with your birth nakshatra (Tara Bala)."}</Tx></p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {days.map((d) => {
            const t = TARAS[d.t];
            const icon = t.good >= 1 ? "✅" : t.good === 0 ? "⚠️" : "⛔";
            return (
              <div key={d.date.toISOString()} className={`rounded-xl border p-2.5 text-xs ${t.good >= 2 ? "border-emerald-300 bg-emerald-400/10" : t.good > 0 ? "border-emerald-400/30" : t.good < -1 ? "border-rose-400 bg-rose-400/10" : t.good < 0 ? "border-rose-400/30" : "border-amber-300/40"}`}>
                <p className="font-semibold">{icon} {fmt(d.date)}</p>
                <p className="text-muted">{nak(d.nk)}</p>
                <p>{si ? t.si : t.en.split(" ")[0]}</p>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted">✅ {T("good — start new work, travel, sign agreements", "සුබයි — නව වැඩ, ගමන්, ගිවිසුම් අරඹන්න")} · ⚠️ {T("careful", "සැලකිලිමත් වන්න")} · ⛔ {T("avoid important beginnings", "වැදගත් ආරම්භ වළකින්න")}</p>
      </div>
      <p className="sr-only" style={{ color: PLANETS[N.lord].color }} />
    </section>
  );
}
