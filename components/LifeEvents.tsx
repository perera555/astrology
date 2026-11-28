"use client";
import { useMemo } from "react";
import { NAKSHATRAS, PLANETS, type PlanetId } from "@/lib/astro/constants";
import { lordOfHouse, localToUtc, nakshatraOf, siderealLongitude, type Chart } from "@/lib/astro/engine";
import { favourablePeriods } from "@/lib/astro/nadi";
import { detectYogas } from "@/lib/astro/readings";
import { useLang } from "@/lib/i18n";

const NUM: Record<PlanetId, number> = { Sun: 1, Moon: 2, Jupiter: 3, Rahu: 4, Mercury: 5, Venus: 6, Ketu: 7, Saturn: 8, Mars: 9 };
const reduce = (n: number) => { while (n > 9) n = String(n).split("").reduce((a, b) => a + Number(b), 0); return n; };

export default function LifeEvents({ chart }: { chart: Chart }) {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = chart.lagna.sign;
  const p = chart.planets;
  const fem = chart.input.gender === "female";
  const yearFmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short" });

  const events = useMemo(() => {
    const H = (n: number) => lordOfHouse(L, n);
    const list: { icon: string; en: string; si: string; planets: PlanetId[] }[] = [
      { icon: "💍", en: "Marriage", si: "විවාහය", planets: [fem ? "Mars" : "Venus", H(7), H(2)] },
      { icon: "💼", en: "New job / promotion", si: "නව රැකියාව / උසස්වීම", planets: ["Saturn", H(10), H(6)] },
      { icon: "🏠", en: "House / land", si: "නිවස / ඉඩම", planets: [H(4), "Mars"] },
      { icon: "🚗", en: "Vehicle", si: "වාහනය", planets: ["Venus", H(4)] },
      { icon: "👶", en: "Children", si: "දරුවන්", planets: ["Jupiter", H(5)] },
      { icon: "✈️", en: "Going abroad", si: "විදේශගත වීම", planets: ["Rahu", H(12), H(9)] },
      { icon: "💰", en: "Wealth increase", si: "ධනය වැඩි වීම", planets: ["Jupiter", H(2), H(11)] },
      { icon: "🎓", en: "Education success", si: "අධ්‍යාපන සාර්ථකත්වය", planets: ["Mercury", H(4), H(5)] },
      { icon: "🎰", en: "Lottery / sudden luck", si: "ලොතරැයි / හදිසි වාසනාව", planets: ["Rahu", H(5), H(8), H(11)] },
    ];
    const now = new Date();
    return list.map((e) => {
      const ps = [...new Set(e.planets)];
      const periods = favourablePeriods(chart, ps, 0, 100).filter((x) => x.end > now);
      const strong = periods.filter((x) => x.strong);
      const picks = [...strong, ...periods.filter((x) => !x.strong)].sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, 2);
      return { ...e, picks };
    });
  }, [chart, L, fem]);

  // Lottery / sudden-wealth potential
  const luck = useMemo(() => {
    let s = 0;
    const why: string[] = [];
    const add = (pts: number, en: string, sin: string) => { s += pts; why.push(si ? sin : en); };
    const l5 = lordOfHouse(L, 5), l8 = lordOfHouse(L, 8), l11 = lordOfHouse(L, 11);
    if ([5, 8, 11].includes(p.Rahu.house)) add(2, `Rahu in the ${p.Rahu.house}th house — sudden, unexpected gains.`, `රාහු ${p.Rahu.house} වන භාවයේ — හදිසි, බලාපොරොත්තු නොවූ ලාභ.`);
    if (p[l5].house === 11 || p[l11].house === 5) add(2, "5th–11th house connection — gains from speculation.", "5–11 භාව සම්බන්ධය — සමපේක්ෂණයෙන් ලාභ.");
    if ([2, 11].includes(p[l8].house)) add(1.5, "8th lord in a wealth house — windfalls and inheritance.", "8 වන අධිපති ධන භාවයක — අනපේක්ෂිත ධනය සහ උරුමය.");
    if ([2, 5, 9, 11].includes(p.Jupiter.house)) add(1, "Jupiter blesses a wealth/luck house.", "ගුරු ධන / වාසනා භාවයකට ආශීර්වාද කරයි.");
    if ([2, 11].includes(p.Venus.house)) add(1, "Venus in a wealth house — comforts and money.", "සිකුරු ධන භාවයක — සැප සහ මුදල්.");
    if (detectYogas(chart).some((y) => y.name === "Dhana Yoga" && y.present)) add(1.5, "Dhana yoga present.", "ධන යෝගය ඇත.");
    if (!why.length) add(0, "No strong sudden-wealth combinations — wealth comes mainly through steady work.", "ප්‍රබල හදිසි ධන යෝග නැත — ධනය ප්‍රධාන වශයෙන් ස්ථාවර වෙහෙස මහන්සියෙන් ලැබේ.");
    const pct = Math.max(10, Math.min(90, 20 + s * 9));
    const nums = [...new Set([NUM[NAKSHATRAS[p.Moon.nakshatra].lord], NUM[lordOfHouse(L, 1)], reduce(Number(chart.input.date.slice(8, 10))), NUM[l11]])];
    const tz = chart.input.timezone;
    const days: Date[] = [];
    for (let i = 0; i < 30 && days.length < 6; i++) {
      const d = new Date(Date.now() + i * 86400000);
      const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
      const at = localToUtc(ymd, "08:00", tz);
      const t = (((nakshatraOf(siderealLongitude("Moon", at)) - p.Moon.nakshatra + 27) % 27) % 9);
      if ([1, 5, 8].includes(t)) days.push(at);
    }
    return { pct, why, nums, days };
  }, [chart, L, p, si]);

  return (
    <section id="events" className="scroll-mt-28 fade-up">
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">🎯 {T("When will it happen — life events", "කවදා සිදුවේද — ජීවිත සිදුවීම්")}</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {events.map((e) => (
          <div key={e.en} className={`glass p-5 ${e.icon === "🎰" ? "ring-1 ring-amber-300/60" : ""}`}>
            <p className="font-semibold text-amber-100">{e.icon} {si ? e.si : e.en}</p>
            {e.picks.length ? (
              <ul className="mt-2 space-y-1.5 text-sm">
                {e.picks.map((x) => (
                  <li key={x.start.toISOString()}>
                    <b className="font-display text-lg text-amber-200">{x.start.getFullYear()}</b>{" "}
                    <span className="text-muted">{yearFmt(x.start)} → {yearFmt(x.end)}</span>{x.strong && " ★"}
                    <span className="block text-xs text-muted">
                      <span style={{ color: PLANETS[x.md].color }}>{planet(x.md)}</span>–<span style={{ color: PLANETS[x.ad].color }}>{planet(x.ad)}</span> {T("period", "කාලය")} · {T("age", "වයස")} {Math.floor(x.age)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">{T("No strong period found in the coming years.", "ඉදිරි වසරවල ප්‍රබල කාලයක් හමු නොවීය.")}</p>
            )}
          </div>
        ))}
      </div>

      <div className="glass mt-5 border border-amber-300/40 p-6">
        <p className="font-display text-xl text-amber-100">🎰 {T("Lottery & sudden luck", "ලොතරැයි සහ හදිසි වාසනාව")}</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 rounded-full bg-white/10"><div className="h-2 rounded-full bg-amber-300" style={{ width: `${luck.pct}%` }} /></div>
          <span className="font-semibold text-amber-200">{luck.pct}%</span>
        </div>
        <ul className="mt-3 space-y-1 text-sm">{luck.why.map((w) => <li key={w}>✦ {w}</li>)}</ul>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted">{T("Your lucky numbers", "ඔබේ වාසනාවන්ත අංක")}</p>
            <p className="mt-1 flex flex-wrap gap-2">{luck.nums.map((n) => <span key={n} className="grid h-10 w-10 place-items-center rounded-full bg-amber-300 font-display text-lg text-[#1b1236]">{n}</span>)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">{T("Lucky days in the next 30 days", "ඉදිරි දින 30 තුළ වාසනාවන්ත දින")}</p>
            <p className="mt-1 text-sm">{luck.days.map((d) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { weekday: "short", day: "numeric", month: "short" })).join(" · ") || "—"}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted">{T("Lottery results are random — astrology shows favourable times, not guaranteed wins. Play only for fun, with money you can afford to lose.", "ලොතරැයි ප්‍රතිඵල අහඹුයි — ජ්‍යොතිෂය පෙන්වන්නේ වාසිදායක කාල මිස සහතික ජයග්‍රහණ නොවේ. විනෝදය සඳහා පමණක්, අහිමි වුවත් ප්‍රශ්නයක් නැති මුදලකින් පමණක් ක්‍රීඩා කරන්න.")}</p>
      </div>
    </section>
  );
}
