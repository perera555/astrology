"use client";
import { useMemo } from "react";
import { PLANETS, PLANET_IDS, SIGNS } from "@/lib/astro/constants";
import { dignityOf, type Chart } from "@/lib/astro/engine";
import { vargaSign } from "@/lib/astro/varga";
import { SouthIndianChart, type ChartItem } from "@/components/Charts";
import { useLang } from "@/lib/i18n";

const PLANET_AREA: Record<string, [string, string]> = {
  Sun: ["father, authority, the soul", "පියා, බලය, ආත්මය"],
  Moon: ["mother, mind, emotions", "මව, මනස, හැඟීම්"],
  Mars: ["siblings, land, courage", "සහෝදරයන්, ඉඩම්, ධෛර්යය"],
  Mercury: ["speech, learning, trade", "කථනය, අධ්‍යාපනය, වෙළඳාම"],
  Jupiter: ["teachers, children, dharma", "ගුරුවරු, දරුවන්, ධර්මය"],
  Venus: ["spouse, love, comforts", "සහකරු, ආදරය, සැප"],
  Saturn: ["service, servants, longevity", "සේවය, සේවකයන්, ආයුෂ"],
  Rahu: ["desires, foreign ties", "ආශාවන්, විදේශ බැඳීම්"],
  Ketu: ["detachment, spiritual merit", "නොඇලීම, අධ්‍යාත්මික පින"],
};

/** D60 Shashtiamsa — Parashara's chart of past-life karma: dignity of each planet in D60. */
export default function KarmaD60({ chart }: { chart: Chart }) {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const rows = useMemo(() => PLANET_IDS.map((id) => {
    const s = vargaSign(chart.planets[id].longitude, "D60");
    return { id, s, dig: dignityOf(id, s) };
  }), [chart]);
  const lagna = vargaSign(chart.lagna.longitude, "D60");
  const items: ChartItem[] = rows.map((r) => ({ id: r.id, sign: r.s }));
  const good = rows.filter((r) => r.dig === "Exalted" || r.dig === "Own sign");
  const hard = rows.filter((r) => r.dig === "Debilitated" || r.dig === "Enemy");

  return (
    <section className="glass fade-up p-6">
      <h3 className="font-display text-xl text-amber-100">🕉 {si ? "D60 ෂෂ්ඨ්‍යංශ — පෙර ආත්ම කර්ම චක්‍රය" : "D60 Shashtiamsa — the chart of past-life karma"}</h3>
      <p className="mt-2 text-sm text-muted">
        {si
          ? "පරාශර මුනිවරයා D60 චක්‍රය පෙර ආත්මවල කර්ම පෙන්වන වැදගත්ම වර්ග චක්‍රය ලෙස සලකයි. D60 හි උච්ච/ස්වක්ෂේත්‍ර ග්‍රහයා පෙර ආත්ම පින පෙන්වයි; නීච/ශත්‍රු ග්‍රහයා මෙම ජීවිතයේ විසඳිය යුතු කර්මය පෙන්වයි. (D60 සඳහා උපන් වේලාව මිනිත්තු 2ක් ඇතුළත නිවැරදි විය යුතුය.)"
          : "Parashara treats D60 as the most important divisional chart for past-life karma. A planet exalted or in its own sign in D60 shows merit brought from past lives; a debilitated or enemy-sign planet shows karma to resolve now. (D60 needs a birth time accurate to about 2 minutes.)"}
      </p>
      <div className="mt-4 grid gap-6 md:grid-cols-[260px_1fr]">
        <SouthIndianChart lagnaSign={lagna} items={items} title="D60" tag="d60" />
        <div className="space-y-3 text-sm">
          {good.length > 0 && (
            <div className="rounded-xl border border-emerald-300/30 bg-emerald-300/5 p-3">
              <p className="font-semibold text-emerald-200">🪷 {si ? "පෙර ආත්ම පින (ශක්තිමත්)" : "Past-life merit (strong)"}</p>
              {good.map((r) => <p key={r.id}><b style={{ color: PLANETS[r.id].color }}>{planet(r.id)}</b> — {si ? SIGNS[r.s].sinhala : SIGNS[r.s].sanskrit} ({si ? (r.dig === "Exalted" ? "උච්ච" : "ස්වක්ෂේත්‍ර") : r.dig}): {PLANET_AREA[r.id][si ? 1 : 0]}</p>)}
            </div>
          )}
          {hard.length > 0 && (
            <div className="rounded-xl border border-rose-300/30 bg-rose-300/5 p-3">
              <p className="font-semibold text-rose-200">⚖️ {si ? "විසඳිය යුතු කර්ම" : "Karma to resolve"}</p>
              {hard.map((r) => <p key={r.id}><b style={{ color: PLANETS[r.id].color }}>{planet(r.id)}</b> — {si ? SIGNS[r.s].sinhala : SIGNS[r.s].sanskrit} ({si ? (r.dig === "Debilitated" ? "නීච" : "ශත්‍රු") : r.dig}): {PLANET_AREA[r.id][si ? 1 : 0]}</p>)}
            </div>
          )}
          {good.length === 0 && hard.length === 0 && <p>{si ? "D60 හි ග්‍රහයින් මධ්‍යස්ථ තත්ත්වයේ — සමබර කර්ම." : "Planets in D60 are in neutral or friendly signs — balanced karma."}</p>}
        </div>
      </div>
    </section>
  );
}
