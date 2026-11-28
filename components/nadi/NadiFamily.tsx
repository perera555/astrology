"use client";
import { useState } from "react";
import SinglishInput from "@/components/SinglishInput";
import { PLANETS, type PlanetId } from "@/lib/astro/constants";
import { lordOfHouse, type Chart } from "@/lib/astro/engine";

const MAL: PlanetId[] = ["Saturn", "Mars", "Rahu", "Ketu", "Sun"];
const BEN: PlanetId[] = ["Jupiter", "Venus", "Mercury", "Moon"];

/** Chart indication for a sibling house (3 = younger, 11 = elder) with its karaka. */
function siblingSign(chart: Chart, house: number) {
  const occ = Object.values(chart.planets).filter((p) => p.house === house).map((p) => p.id);
  const lord = chart.planets[lordOfHouse(chart.lagna.sign, house)];
  let s = 0;
  occ.forEach((o) => { if (BEN.includes(o)) s++; if (MAL.includes(o)) s--; });
  if (["Exalted", "Own sign", "Friendly"].includes(lord.dignity)) s++;
  if (lord.dignity === "Debilitated" || [6, 8, 12].includes(lord.house)) s--;
  return { occ, lord: lord.id, lordHouse: lord.house, s };
}

export default function NadiFamily({ chart, si }: { chart: Chart; si: boolean }) {
  const T = (en: string, s: string) => (si ? s : en);
  const pl = (id: PlanetId) => (si ? PLANETS[id].sinhala : id);
  const [f, setF] = useState({ father: "", mother: "", spouse: "", eb: "", yb: "", es: "", ys: "" });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const younger = siblingSign(chart, 3), elder = siblingSign(chart, 11);
  const n = (x: string) => (x === "" ? null : Number(x));
  const yTotal = (n(f.yb) ?? 0) + (n(f.ys) ?? 0), eTotal = (n(f.eb) ?? 0) + (n(f.es) ?? 0);
  const anyCount = [f.eb, f.yb, f.es, f.ys].some((x) => x !== "");
  const verdict = (sg: ReturnType<typeof siblingSign>, total: number) => {
    const chartSays = sg.s > 0 ? "many" : sg.s < 0 ? "few" : "some";
    const ok = chartSays === "many" ? total >= 2 : chartSays === "few" ? total <= 1 : true;
    return { chartSays, ok };
  };
  const vy = verdict(younger, yTotal), ve = verdict(elder, eTotal);
  const said = (c: string) => (c === "many" ? T("several siblings", "සහෝදරයන් කිහිප දෙනෙක්") : c === "few" ? T("few or none / distance from them", "අඩු ගණනක් හෝ නැත / ඔවුන්ගෙන් දුරස්ථ බව") : T("an average number", "සාමාන්‍ය ගණනක්"));
  const numIn = (k: keyof typeof f, label: string) => (
    <label className="text-sm"><span className="label">{label}</span><input type="number" min={0} max={15} className="input" value={f[k]} onChange={(e) => set(k)(e.target.value)} /></label>
  );

  return (
    <details className="glass p-6" open>
      <summary className="cursor-pointer font-display text-lg text-amber-100">👪 {T("Step 1 — Leaf identification: family details", "පියවර 1 — ඔලාව හඳුනා ගැනීම: පවුලේ විස්තර")}</summary>
      <p className="mt-3 text-sm text-muted">{T("In a traditional Nadi reading, the reader first confirms the parents' names and the number of brothers and sisters to find the right leaf, and only then reads the rest. Enter them here: they are added to your reading and checked against your chart. Nothing is saved.", "සාම්ප්‍රදායික නාඩි කියවීමේදී, නිවැරදි ඔලාව සොයා ගැනීමට පළමුව මව්පියන්ගේ නම් සහ සහෝදර සහෝදරියන් ගණන තහවුරු කර, ඉන් පසුවයි ඉතිරිය කියන්නේ. මෙහි ඇතුළත් කරන්න — ඒවා ඔබේ කියවීමට එකතු වී කේන්දරය සමඟ සසඳනු ලැබේ. කිසිවක් සුරකින්නේ නැත.")}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="text-sm"><span className="label">{T("Father's name", "පියාගේ නම")}</span><SinglishInput value={f.father} onChange={set("father")} /></label>
        <label className="text-sm"><span className="label">{T("Mother's name", "මවගේ නම")}</span><SinglishInput value={f.mother} onChange={set("mother")} /></label>
        <label className="text-sm"><span className="label">{T("Spouse's name (if married)", "සහකරුගේ නම (විවාහ නම්)")}</span><SinglishInput value={f.spouse} onChange={set("spouse")} /></label>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {numIn("eb", T("Elder brothers", "වැඩිමල් සහෝදරයන්"))}
        {numIn("es", T("Elder sisters", "වැඩිමල් සහෝදරියන්"))}
        {numIn("yb", T("Younger brothers", "බාල සහෝදරයන්"))}
        {numIn("ys", T("Younger sisters", "බාල සහෝදරියන්"))}
      </div>

      {(f.father || f.mother || f.spouse) && (
        <div className="mt-4 rounded-xl bg-amber-300/10 p-4 text-sm leading-relaxed">
          📜 {T("Leaf of", "ඔලාව")}: <b>{chart.input.name}</b>
          {f.father && <> · {T("father", "පියා")} <b>{f.father}</b></>}
          {f.mother && <> · {T("mother", "මව")} <b>{f.mother}</b></>}
          {f.spouse && <> · {T("spouse", "සහකරු")} <b>{f.spouse}</b></>}
          {anyCount && <> · {T("siblings", "සහෝදර සහෝදරියන්")}: {T("elder", "වැඩිමල්")} {eTotal}, {T("younger", "බාල")} {yTotal}</>}
        </div>
      )}

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {[{ t: T("Younger siblings — 3rd house & Mars", "බාල සහෝදර සහෝදරියන් — 3 වන භාවය සහ කුජ"), sg: younger, v: vy, total: yTotal, has: f.yb !== "" || f.ys !== "" },
          { t: T("Elder siblings — 11th house & Jupiter", "වැඩිමල් සහෝදර සහෝදරියන් — 11 වන භාවය සහ ගුරු"), sg: elder, v: ve, total: eTotal, has: f.eb !== "" || f.es !== "" }].map((x) => (
          <div key={x.t} className="rounded-xl border border-white/10 p-4 text-sm">
            <p className="font-semibold text-amber-100">{x.t}</p>
            <p className="mt-1">{T(`Lord ${x.sg.lord} in house ${x.sg.lordHouse}`, `අධිපති ${pl(x.sg.lord)} ${x.sg.lordHouse} වන භාවයේ`)}{x.sg.occ.length ? T(`; in the house: ${x.sg.occ.join(", ")}`, `; භාවයේ: ${x.sg.occ.map(pl).join(", ")}`) : ""}.</p>
            <p>{T("Chart shows", "කේන්දරය පෙන්වන්නේ")}: <b>{said(x.v.chartSays)}</b></p>
            {x.has && <p className={x.v.ok ? "text-emerald-300" : "text-amber-300"}>{x.v.ok ? T(`✓ Matches what you entered (${x.total}).`, `✓ ඔබ ඇතුළත් කළ ගණනට (${x.total}) ගැළපේ.`) : T(`△ You entered ${x.total} — check the birth time; a few minutes can change the lagna.`, `△ ඔබ ඇතුළත් කළේ ${x.total} — උපන් වේලාව පරීක්ෂා කරන්න; විනාඩි කිහිපයකින් ලග්නය වෙනස් විය හැක.`)}</p>}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">{T("Names cannot be calculated from a chart. Original palm-leaf readers find leaves that already contain the names. Here, the names you enter are written into your reading, and the sibling count is checked against the chart.", "නම් කේන්දරයකින් ගණනය කළ නොහැක — මුල් තල් කොළ කියවන්නන් නම් සහිත ඔලාවම සොයා ගනී. මෙහි ඔබ ඇතුළත් කරන නම් ඔබේ කියවීමට ලියැවෙන අතර, සහෝදර ගණන කේන්දරය සමඟ සසඳනු ලැබේ.")}</p>
    </details>
  );
}
