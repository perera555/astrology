"use client";
import { PLANETS, PLANET_IDS } from "@/lib/astro/constants";
import type { Chart, Dignity } from "@/lib/astro/engine";
import { useLang } from "@/lib/i18n";
import { DIG_SI, PL_SI } from "@/lib/si/base";

const DIG_INFO: Record<Dignity, { base: number; en: string; si: string }> = {
  Exalted: { base: 100, en: "Exalted — the planet's highest strength; it gives its best results.", si: "උච්ච — ග්‍රහයාගේ ඉහළම බලය; එහි කාරකත්වයන් උපරිම යහපත් ලෙස ලබා දෙයි." },
  "Own sign": { base: 85, en: "Own sign — at home; strong, stable and reliable results.", si: "ස්වක්ෂේත්‍ර — තම නිවසේ සිටීම; ශක්තිමත්, ස්ථාවර සහ විශ්වාසදායක ප්‍රතිඵල." },
  Friendly: { base: 70, en: "Friendly sign — a guest of a friend; helpful, supportive results.", si: "මිත්‍ර ක්ෂේත්‍ර — මිතුරෙකුගේ නිවසේ; සුබ, සහයෝගී ප්‍රතිඵල." },
  Neutral: { base: 55, en: "Neutral — results depend on the house and other planets.", si: "සම ක්ෂේත්‍ර — මධ්‍යස්ථයි; ප්‍රතිඵල භාවය සහ අනෙක් ග්‍රහයින් අනුව වෙනස් වේ." },
  Enemy: { base: 40, en: "Enemy sign — uncomfortable; results come with obstacles and effort.", si: "ශත්‍රු ක්ෂේත්‍ර — අපහසු තැනක; ප්‍රතිඵල බාධා සහ උත්සාහය සමඟ ලැබේ." },
  Debilitated: { base: 20, en: "Debilitated — weakest; its matters need remedies and conscious effort.", si: "නීච — දුර්වලම තත්ත්වය; එම ග්‍රහයාගේ කාරණාවලට පිළියම් සහ සවිඥානික උත්සාහය අවශ්‍යයි." },
};

export function planetStrength(chart: Chart) {
  return PLANET_IDS.map((id) => {
    const p = chart.planets[id];
    let s = DIG_INFO[p.dignity].base;
    if ([1, 4, 5, 7, 9, 10].includes(p.house)) s += 10;
    if ([6, 8, 12].includes(p.house)) s -= 10;
    if (p.combust) s -= 15;
    if (p.retrograde && id !== "Rahu" && id !== "Ketu" && id !== "Sun" && id !== "Moon") s += 5;
    return { id, p, score: Math.max(5, Math.min(100, s)) };
  });
}

export default function PlanetStrength({ chart }: { chart: Chart }) {
  const { lang, planet } = useLang();
  const si = lang === "si";
  const rows = planetStrength(chart);
  const word = (n: number) => (n >= 80 ? (si ? "ඉතා ශක්තිමත්" : "Very strong") : n >= 60 ? (si ? "ශක්තිමත්" : "Strong") : n >= 40 ? (si ? "මධ්‍යස්ථ" : "Moderate") : si ? "දුර්වල" : "Weak");
  return (
    <div className="glass mt-5 p-6">
      <p className="font-display text-xl text-amber-100">💪 {si ? "ග්‍රහ බලය — පැහැදිලි කිරීම" : "Planet strength (Bala) — explained"}</p>
      <div className="mt-4 space-y-3">
        {rows.map(({ id, p, score }) => (
          <div key={id}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span style={{ color: PLANETS[id].color }} className="font-semibold">{PLANETS[id].glyph} {planet(id)}</span>
              <span className="text-xs text-muted">{si ? DIG_SI[p.dignity] : p.dignity} · {si ? `${p.house} වන භාවය` : `house ${p.house}`}{p.combust ? (si ? " · අස්තංගත" : " · combust") : ""} · <b className="text-ink">{score}% {word(score)}</b></span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full" style={{ width: `${score}%`, background: score >= 60 ? "#34d399" : score >= 40 ? "#e9c46a" : "#fb7185" }} /></div>
            <p className="mt-1 text-xs text-muted">
              {si
                ? `${PL_SI[id]} ${score >= 60 ? "ශක්තිමත් නිසා එහි කාරකත්වයන් ඔබේ ජීවිතයේ පහසුවෙන් ඉටු වේ." : score >= 40 ? "මධ්‍යස්ථ නිසා එහි ප්‍රතිඵල උත්සාහය අනුව ලැබේ." : "දුර්වල නිසා එහි කාරණා සඳහා පිළියම් කිරීම ප්‍රයෝජනවත් වේ."}`
                : `${id} is ${word(score).toLowerCase()}: ${score >= 60 ? "its significations come to you easily." : score >= 40 ? "its results depend on your effort." : "remedies for this planet are helpful."}`}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-2 text-xs sm:grid-cols-2">
        {(Object.keys(DIG_INFO) as Dignity[]).map((d) => (
          <p key={d} className="rounded-lg border border-white/10 p-2">{si ? DIG_INFO[d].si : DIG_INFO[d].en}</p>
        ))}
        <p className="rounded-lg border border-white/10 p-2 sm:col-span-2">
          {si
            ? "කේන්ද්‍ර/ත්‍රිකෝණ භාවවල (1, 4, 5, 7, 9, 10) සිටීම බලය වැඩි කරයි; 6, 8, 12 භාව සහ ඉරු අසල අස්තංගත වීම බලය අඩු කරයි; වක්‍ර ග්‍රහයින්ට අමතර චේෂ්ටා බලයක් ඇත."
            : "Being in angles/trines (1, 4, 5, 7, 9, 10) adds strength; houses 6, 8, 12 and combustion by the Sun reduce it; retrograde planets gain extra motional strength (chesta bala)."}
        </p>
      </div>
    </div>
  );
}
