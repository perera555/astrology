"use client";
import Tx from "@/components/Tx";
import { PLANETS, REMEDIES, type PlanetId } from "@/lib/astro/constants";
import { KARMA_PATH, LIFE_CHANGES } from "@/lib/astro/remedies";
import { KARMA_PATH_SI, MANTRA_SI, REMEDIES_UI_SI as U, REMEDY_SI } from "@/lib/astro/remedies-si";
import { useLang } from "@/lib/i18n";

export interface KarmaPlanet {
  id: PlanetId;
  reasons: string[];
}

/** Karma remedies & life-change guidance, shared by every reading section. Built-in Sinhala; other languages auto-translate. */
export default function Remedies({ planets, intro, note }: { planets: KarmaPlanet[]; intro?: string; note?: string | null }) {
  const { planet, lang } = useLang();
  const si = lang === "si";
  return (
    <section id="remedies" className="scroll-mt-28 fade-up">
      <h2 className="mb-2 flex items-center gap-3 font-display text-2xl text-amber-100 md:text-3xl">{si ? U.title : "🪔 Karma Remedies & How to Change Your Life"}</h2>
      <p className="mb-5 max-w-3xl text-muted">
        {si ? U.intro : <Tx>{intro ?? "Karma is not a punishment — it is the result of past actions, and it can be eased by present actions. Below are the planets carrying karma for you, the traditional remedies (pariharam) and the practical life changes that make the biggest difference."}</Tx>}
      </p>
      {note && <p className="mb-5 rounded-xl border border-amber-300/40 bg-amber-300/10 p-4 text-sm"><Tx>{note}</Tx></p>}
      <div className="grid gap-5 md:grid-cols-2">
        {planets.map(({ id, reasons }) => {
          const r = REMEDIES[id];
          const s = REMEDY_SI[id];
          return (
            <div key={id} className="glass p-5">
              <p className="font-display text-lg" style={{ color: PLANETS[id].color }}>
                {PLANETS[id].glyph} {planet(id)} <span className="text-sm text-muted">· {PLANETS[id].sinhala}</span>
              </p>
              <p className="mt-1 text-xs text-muted">{si ? `${U.why}: ` : ""}<Tx>{si ? reasons.join("; ") : `Why: ${reasons.join("; ")}.`}</Tx></p>
              <div className="mt-4 grid gap-2 text-sm">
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
                {(si ? s.life : LIFE_CHANGES[id]).map((x) => <li key={x}>✓ {si ? x : <Tx>{x}</Tx>}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="glass mt-6 p-6">
        <p className="font-display text-xl text-amber-100">{si ? U.path : <>☸ <Tx>The path to overcome karma — for everyone</Tx></>}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(si ? KARMA_PATH_SI : KARMA_PATH).map((k) => (
            <div key={k.title}>
              <p className="font-semibold text-amber-200">{k.title}</p>
              <p className="text-sm leading-relaxed text-ink/90">{si ? k.text : <Tx>{k.text}</Tx>}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
