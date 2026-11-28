"use client";
import Tx from "@/components/Tx";
import { HOUSES, PLANETS, REMEDIES, type PlanetId } from "@/lib/astro/constants";
import type { Chart } from "@/lib/astro/engine";
import { KARMA_PATH, LIFE_CHANGES } from "@/lib/astro/remedies";
import { KARMA_PATH_SI, MANTRA_SI, REMEDIES_UI_SI as U, REMEDY_SI } from "@/lib/astro/remedies-si";
import { HOUSES_SI } from "@/lib/si/base";
import { planetStrength } from "@/components/PlanetStrength";
import { useLang } from "@/lib/i18n";

export interface KarmaPlanet {
  id: PlanetId;
  reasons: string[];
}

const WEEK: [string, string][] = [["Sunday", "ඉරිදා"], ["Monday", "සඳුදා"], ["Tuesday", "අඟහරුවාදා"], ["Wednesday", "බදාදා"], ["Thursday", "බ්‍රහස්පතින්දා"], ["Friday", "සිකුරාදා"], ["Saturday", "සෙනසුරාදා"]];

/**
 * Personal karma remedies: ranked for this person (weakest planet first when a chart is given),
 * tied to the house each planet occupies, with a weekly plan built only from their planets.
 */
export default function Remedies({ planets, intro, note, chart }: { planets: KarmaPlanet[]; intro?: string; note?: string | null; chart?: Chart }) {
  const { planet, lang } = useLang();
  const si = lang === "si";
  const strength = chart ? Object.fromEntries(planetStrength(chart).map((r) => [r.id, r.score])) as Record<PlanetId, number> : null;
  const ranked = [...planets].sort((a, b) => (strength ? strength[a.id] - strength[b.id] : 0) || b.reasons.length - a.reasons.length);

  // Weekly plan from this person's planets only
  const plan = WEEK.map(([en, s]) => ({
    en, s,
    tasks: ranked.filter((k) => REMEDIES[k.id].day === en).map((k) => k.id),
  })).filter((d) => d.tasks.length);

  return (
    <section id="remedies" className="scroll-mt-28 fade-up">
      <h2 className="mb-2 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">{si ? U.title : "🪔 Karma Remedies & How to Change Your Life"}</h2>
      <p className="mb-5 max-w-3xl text-muted">
        {si ? "මෙම පිළියම් ඔබටම පමණක් ගැළපෙන ලෙස — ඔබේ ග්‍රහයින්ගේ බලය, ඔවුන් සිටින භාව සහ ඔබේ කියවීම අනුව — පිළිවෙළට සකසා ඇත. පළමු පිළියම වඩාත්ම වැදගත් වේ." : <Tx>{intro ?? "These remedies are arranged for you alone — by the strength of your planets, the houses they occupy and your reading. The first one matters most."}</Tx>}
      </p>
      {note && <p className="mb-5 rounded-xl border border-amber-300/40 bg-amber-300/10 p-4 text-sm"><Tx>{note}</Tx></p>}

      <div className="grid gap-5 md:grid-cols-2">
        {ranked.map(({ id, reasons }, idx) => {
          const r = REMEDIES[id];
          const s = REMEDY_SI[id];
          const house = chart?.planets[id].house;
          const lifeAll = si ? s.life : LIFE_CHANGES[id];
          const pick = house ? [lifeAll[house % 4], lifeAll[(house + 1) % 4]] : lifeAll.slice(0, 2);
          const sc = strength?.[id];
          return (
            <div key={id} className={`glass p-5 ${idx === 0 ? "ring-2 ring-rose-400/60" : ""}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-lg" style={{ color: PLANETS[id].color }}>
                  {PLANETS[id].glyph} {planet(id)} <span className="text-sm text-muted">· {PLANETS[id].sinhala}</span>
                </p>
                <span className={`rounded-full px-2 py-0.5 text-xs ${idx === 0 ? "bg-rose-400/20 text-rose-200" : "bg-amber-300/15 text-amber-200"}`}>
                  {idx === 0 ? (si ? "🔴 ප්‍රධාන පිළියම" : "🔴 Main remedy") : si ? `🟡 ${idx + 1} වන` : `🟡 #${idx + 1}`}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">{si ? `${U.why}: ` : ""}<Tx>{si ? reasons.join("; ") : `Why: ${reasons.join("; ")}.`}</Tx>{sc !== undefined ? ` · ${si ? "බලය" : "strength"} ${sc}%` : ""}</p>
              {house && (
                <p className="mt-2 rounded-lg bg-white/5 p-2 text-xs">
                  {si
                    ? `🏠 ${planet(id)} ඔබේ ${house} වන භාවයේ (${HOUSES_SI[house - 1].theme}) — මෙම පිළියම විශේෂයෙන් ${HOUSES_SI[house - 1].short} සඳහා උපකාරී වේ.`
                    : `🏠 ${id} is in your ${house}th house (${HOUSES[house - 1].theme}) — this remedy especially helps ${HOUSES[house - 1].short}.`}
                </p>
              )}
              <div className="mt-3 grid gap-2 text-sm">
                {si ? (
                  <>
                    <p>🕉 <b>{U.mantra}:</b> “{MANTRA_SI[id]}” — {U.times(s.day)}</p>
                    <p>🙏 <b>{U.worship}:</b> {s.deity}</p>
                    <p>🎁 <b>{U.charity}:</b> {s.charity}</p>
                    <p>💎 <b>{U.gem}:</b> {s.gem} <span className="text-xs text-muted">({U.gemNote})</span></p>
                  </>
                ) : (
                  <>
                    <p>🕉 <b>Mantra:</b> “{r.mantra}” — 108 times on {r.day}s</p>
                    <p>🙏 <b>Worship:</b> <Tx>{r.deity}</Tx></p>
                    <p>🎁 <b>Charity (dāna):</b> <Tx>{r.charity}</Tx></p>
                    <p>💎 <b>Gem:</b> {r.gem} <span className="text-xs text-muted">(<Tx>wear only after consulting an astrologer</Tx>)</span></p>
                  </>
                )}
              </div>
              <p className="mt-4 text-sm font-semibold text-amber-100">{si ? U.change : <Tx>What to change in your life</Tx>}</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {pick.map((x) => <li key={x}>✓ {si ? x : <Tx>{x}</Tx>}</li>)}
              </ul>
            </div>
          );
        })}
      </div>

      {plan.length > 0 && (
        <div className="glass mt-6 p-6">
          <p className="font-display text-xl text-amber-100">🗓 {si ? "ඔබේ සතිපතා පිළියම් සැලැස්ම" : "Your weekly remedy plan"}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {plan.map((d) => (
              <div key={d.en} className="rounded-xl border border-white/10 p-3 text-sm">
                <p className="font-semibold text-amber-200">{si ? d.s : d.en}</p>
                {d.tasks.map((id) => (
                  <p key={id} className="mt-1 text-xs">{PLANETS[id].glyph} {planet(id)}: {si ? `“${MANTRA_SI[id]}” 108 වරක් · ${REMEDY_SI[id].charity.split(";")[0]}` : `“${REMEDIES[id].mantra}” ×108 · ${REMEDIES[id].charity.split(";")[0]}`}</p>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <details className="glass mt-6 p-6">
        <summary className="cursor-pointer font-display text-lg text-amber-100">{si ? U.path : <>☸ <Tx>The path to overcome karma — for everyone</Tx></>}</summary>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(si ? KARMA_PATH_SI : KARMA_PATH).map((k) => (
            <div key={k.title}>
              <p className="font-semibold text-amber-200">{k.title}</p>
              <p className="text-sm leading-relaxed text-ink/90">{si ? k.text : <Tx>{k.text}</Tx>}</p>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
