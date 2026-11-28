"use client";
import { useMemo } from "react";
import { NAKSHATRAS, PLANETS, type PlanetId } from "@/lib/astro/constants";
import { lordOfHouse, localToUtc, nakshatraOf, siderealLongitude, type Chart } from "@/lib/astro/engine";
import { favourablePeriods } from "@/lib/astro/nadi";
import { detectYogas } from "@/lib/astro/readings";
import { useLang } from "@/lib/i18n";
import * as Astronomy from "astronomy-engine";
import { fineWindows } from "@/lib/astro/dashaFine";
import { foreignReading } from "@/lib/astro/foreign";
import { explainPeriod } from "@/lib/si/nadi";
import { planetStrength } from "@/components/PlanetStrength";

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
      { icon: "💰", en: "Wealth increase", si: "ධනය වැඩි වීම", planets: ["Jupiter", H(2), H(11)] },
      { icon: "🎓", en: "Education success", si: "අධ්‍යාපන සාර්ථකත්වය", planets: ["Mercury", H(4), H(5)] },
      { icon: "✈️", en: "Work & live abroad / PR", si: "විදේශ රැකියාව / පදිංචිය (PR)", planets: ["Rahu", "Saturn", H(12), H(9), H(4)] },
      { icon: "📈", en: "Investment & business growth", si: "ආයෝජන සහ ව්‍යාපාර වර්ධනය", planets: ["Jupiter", "Mercury", H(2), H(11), H(5)] },
      { icon: "🎰", en: "Lottery / sudden luck", si: "ලොතරැයි / හදිසි වාසනාව", planets: ["Rahu", H(5), H(8), H(11)] },
    ];
    const now = new Date();
    return list.map((e) => {
      const ps = [...new Set(e.planets)];
      const periods = favourablePeriods(chart, ps, 0, 100).filter((x) => x.end > now);
      const strong = periods.filter((x) => x.strong);
      const picks = [...strong, ...periods.filter((x) => !x.strong)].sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, 2);
      const fine = fineWindows(chart, ps, 24).filter((w) => w.hits >= 2).slice(0, 2);
      return { ...e, picks, fine };
    });
  }, [chart, L, fem]);

  const foreign = useMemo(() => foreignReading(chart, si), [chart, si]);
  const invest = useMemo(() => {
    const st = Object.fromEntries(planetStrength(chart).map((r) => [r.id, r.score])) as Record<PlanetId, number>;
    const h4 = st[lordOfHouse(L, 4)] ?? 50;
    const opts: [number, string, string][] = [
      [(h4 + st.Mars) / 2 + (p.Saturn.house === 4 ? 10 : 0), "Property & land (houses, land, apartments)", "දේපළ සහ ඉඩම් (නිවාස, ඉඩම්, මහල් නිවාස)"],
      [st.Mercury + ([2, 5, 11].includes(p.Mercury.house) ? 10 : 0), "Shares, trading & your own business (stock market, CSE)", "කොටස්, වෙළඳාම සහ ස්වයං ව්‍යාපාර (කොටස් වෙළඳපොළ)"],
      [st.Jupiter + ([2, 9, 11].includes(p.Jupiter.house) ? 10 : 0), "Gold, fixed deposits, bonds & education", "රන්, ස්ථාවර තැන්පතු, බැඳුම්කර සහ අධ්‍යාපනය"],
      [st.Venus + ([2, 11, 4].includes(p.Venus.house) ? 10 : 0), "Vehicles, fashion, beauty, hotels & tourism", "වාහන, විලාසිතා, රූපලාවන්‍ය, හෝටල් සහ සංචාරක"],
      [st.Saturn + ([3, 6, 11].includes(p.Saturn.house) ? 10 : 0), "Long-term: agriculture, industry, construction, pensions", "දිගු කාලීන: කෘෂිකර්මය, කර්මාන්ත, ඉදිකිරීම්, විශ්‍රාම අරමුදල්"],
      [st.Rahu + ([3, 6, 10, 11].includes(p.Rahu.house) ? 10 : 0) - 10, "Foreign markets, technology & digital assets (high risk)", "විදේශ වෙළඳපොළ, තාක්ෂණය සහ ඩිජිටල් වත්කම් (ඉහළ අවදානම)"],
    ];
    return opts.sort((a, b) => b[0] - a[0]).slice(0, 4).map((o) => (si ? o[2] : o[1]));
  }, [chart, L, p, si]);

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
    const nums = [...new Set([NUM[NAKSHATRAS[p.Moon.nakshatra].lord], NUM[lordOfHouse(L, 1)], reduce(Number(chart.input.date.slice(8, 10))), NUM[l11]])];
    const tz = chart.input.timezone;
    const ORDER: PlanetId[] = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];
    const WEEK: PlanetId[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
    const obs = new Astronomy.Observer(chart.input.lat, chart.input.lon, 0);
    const tf = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
    const days: { date: Date; hours: string[] }[] = [];
    for (let i = 0; i < 30 && days.length < 6; i++) {
      const d = new Date(Date.now() + i * 86400000);
      const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
      const at = localToUtc(ymd, "08:00", tz);
      const t = (((nakshatraOf(siderealLongitude("Moon", at)) - p.Moon.nakshatra + 27) % 27) % 9);
      if (![1, 5, 8].includes(t)) continue;
      const midnight = localToUtc(ymd, "00:00", tz);
      const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, midnight, 1)?.date;
      const set = rise ? Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, rise, 1)?.date : undefined;
      const hours: string[] = [];
      if (rise && set) {
        const len = (set.getTime() - rise.getTime()) / 12;
        const [y, m, dd] = ymd.split("-").map(Number);
        const start = ORDER.indexOf(WEEK[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()]);
        for (let k = 0; k < 12; k++) {
          const lord = ORDER[(start + k) % 7];
          if (lord === "Jupiter" || lord === "Venus") {
            const a = new Date(rise.getTime() + k * len), b = new Date(rise.getTime() + (k + 1) * len);
            hours.push(`${tf.format(a)}–${tf.format(b)} (${si ? (lord === "Jupiter" ? "ගුරු හෝරාව" : "සිකුරු හෝරාව") : lord + " hora"})`);
          }
        }
      }
      days.push({ date: at, hours });
    }
    return { why, nums, days };
  }, [chart, L, p, si]);

  return (
    <section id="events" className="scroll-mt-28 fade-up">
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">🎯 {T("When will it happen — life events", "කවදා සිදුවේද — ජීවිත සිදුවීම්")}</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {events.map((e) => (
          <div key={e.en} className={`glass p-5 ${e.icon === "🎰" ? "ring-1 ring-amber-300/60" : ""}`}>
            <p className="font-semibold text-amber-100">{e.icon} {si ? e.si : e.en}</p>
            {e.icon === "✈️" && <p className="mt-1 text-sm">🏆 {si ? "සුදුසුම රට" : "Best country"}: <b className="text-amber-200">{foreign.best}</b> <span className="text-xs text-muted">({foreign.others.slice(0, 3).join(", ")})</span></p>}
            {e.icon === "📈" && (
              <div className="mt-1 text-sm">
                <p className="text-xs text-muted">{si ? "ඔබට ගැළපෙන ආයෝජන (පිළිවෙළින්)" : "Investments that suit you (in order)"}</p>
                <ol className="mt-1 list-decimal pl-5 text-xs">{invest.map((x) => <li key={x}>{x}</li>)}</ol>
              </div>
            )}
            {e.fine.length > 0 && (
              <div className="mt-2 rounded-lg bg-amber-300/10 p-2 text-xs">
                <p className="font-semibold text-amber-200">📍 {T("Nearest (month level)", "ළඟම කාලය (මාස අනුව)")}</p>
                {e.fine.map((w) => (
                  <p key={w.start.toISOString()} className="mt-1">
                    <b>{w.start.toLocaleDateString(si ? "si-LK" : "en-GB", { day: "numeric", month: "short", year: "numeric" })} → {w.end.toLocaleDateString(si ? "si-LK" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</b>
                    <span className="text-muted"> · {planet(w.md)}–{planet(w.ad)}–{planet(w.pd)}</span>
                    {w.start.getTime() < Date.now() ? <span className="text-emerald-300"> · {T("running now", "දැන් ක්‍රියාත්මකයි")}</span> : null}
                  </p>
                ))}
              </div>
            )}
            {e.picks.length ? (
              <ul className="mt-2 space-y-1.5 text-sm">
                {e.picks.map((x) => (
                  <li key={x.start.toISOString()}>
                    <b className="font-display text-lg text-amber-200">{x.start.getFullYear()}</b>{" "}
                    <span className="text-muted">{yearFmt(x.start)} → {yearFmt(x.end)}</span>{x.strong && " ★"}
                    <span className="block text-xs text-muted">
                      <span style={{ color: PLANETS[x.md].color }}>{planet(x.md)}</span>–<span style={{ color: PLANETS[x.ad].color }}>{planet(x.ad)}</span> {T("period", "කාලය")} · {T("age", "වයස")} {Math.floor(x.age)}
                    </span>
                    <span className="mt-1 block text-[0.7rem] leading-relaxed text-ink/80">💡 {explainPeriod(chart, x.md, x.ad, si)}</span>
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
        <ul className="mt-3 space-y-1 text-sm">{luck.why.map((w) => <li key={w}>✦ {w}</li>)}</ul>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted">{T("Your lucky numbers (planet numbers of your nakshatra lord, lagna lord, birth day and 11th lord)", "ඔබේ වාසනාවන්ත අංක (නැකත් අධිපති, ලග්නාධිපති, උපන් දිනය සහ 11 වන අධිපතිගේ ග්‍රහ අංක)")}</p>
            <p className="mt-1 flex flex-wrap gap-2">{luck.nums.map((n) => <span key={n} className="grid h-10 w-10 place-items-center rounded-full bg-amber-300 font-display text-lg text-[#1b1236]">{n}</span>)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">{T("Lucky days & hours in the next 30 days (Tara Bala + hora)", "ඉදිරි දින 30 තුළ වාසනාවන්ත දින සහ වේලාවන් (තාරා බලය + හෝරාව)")}</p>
            <ul className="mt-1 space-y-1 text-sm">
              {luck.days.length ? luck.days.map((d) => (
                <li key={d.date.toISOString()}><b>{d.date.toLocaleDateString(si ? "si-LK" : "en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</b>{d.hours.length ? <span className="block text-xs text-muted">{d.hours.join(" · ")}</span> : null}</li>
              )) : <li>—</li>}
            </ul>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted">{T("Lottery results are random — astrology shows favourable times, not guaranteed wins. Play only for fun, with money you can afford to lose.", "ලොතරැයි ප්‍රතිඵල අහඹුයි — ජ්‍යොතිෂය පෙන්වන්නේ වාසිදායක කාල මිස සහතික ජයග්‍රහණ නොවේ. විනෝදය සඳහා පමණක්, අහිමි වුවත් ප්‍රශ්නයක් නැති මුදලකින් පමණක් ක්‍රීඩා කරන්න.")}</p>
      </div>
    </section>
  );
}
