"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import Remedies from "@/components/Remedies";
import PdfButton from "@/components/PdfButton";
import { PLANETS, REMEDIES, type PlanetId } from "@/lib/astro/constants";
import { computeChart, currentTransits, type BirthInput } from "@/lib/astro/engine";
import { LIFE_CHANGES, chartKarmaPlanets, saturnTransitNote } from "@/lib/astro/remedies";
import { REMEDY_SI } from "@/lib/astro/remedies-si";
import { KERALA_GENERAL, KERALA_PARIHARA } from "@/lib/astro/remediesKerala";
import { karmaReasonsSi } from "@/lib/si/templates";
import { useLang } from "@/lib/i18n";

type Tab = "lanka" | "kerala" | "other";

export default function RemediesClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const pl = (id: PlanetId) => (si ? PLANETS[id].sinhala : id);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [tab, setTab] = useState<Tab>("lanka");
  const chart = useMemo(() => (input ? computeChart(input) : null), [input]);
  const karma = useMemo(() => (chart ? chartKarmaPlanets(chart) : []), [chart]);
  // The current date is read only after a chart exists (never during prerender).
  const timing = useMemo(() => {
    if (!chart) return null;
    const now = new Date();
    const md = chart.dashas.find((d) => d.start <= now && d.end > now);
    const ad = md?.sub.find((s) => s.start <= now && s.end > now);
    return { md, ad, satNote: saturnTransitNote(chart, currentTransits(now).Saturn.sign) };
  }, [chart]);
  const md = timing?.md;
  const ad = timing?.ad;
  const satNote = timing?.satNote ?? null;
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short", day: "numeric" });

  const tabs: [Tab, string][] = [
    ["lanka", T("🇱🇰 Sri Lankan", "🇱🇰 ශ්‍රී ලාංකේය")],
    ["kerala", T("🌴 Kerala", "🌴 කේරළ")],
    ["other", T("🌍 Universal (life changes)", "🌍 පොදු (ජීවන වෙනස්කම්)")],
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🪔</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Remedies", "පිළියම්")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Remedies chosen from your own birth chart — Sri Lankan, Kerala and universal methods, with the timing that matters now.", "ඔබේම හඳහනෙන් තෝරාගත් පිළියම් — ශ්‍රී ලාංකේය, කේරළ සහ පොදු ක්‍රම, දැන් වැදගත් කාලය සමඟ.")}</p>
      </div>

      {!chart && <BirthForm submitLabel={T("Show my remedies", "මගේ පිළියම් පෙන්වන්න")} onSubmit={(b) => setInput(b)} />}

      {chart && (
        <div id="remedies-report" className="space-y-6">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{chart.input.name}</h2>
              {md && ad && (
                <p className="text-sm text-muted">
                  {T("Now running", "දැන් ගෙවෙන්නේ")}: <b style={{ color: PLANETS[md.lord].color }}>{pl(md.lord)}</b> – <b style={{ color: PLANETS[ad.lord].color }}>{pl(ad.lord)}</b> ({fmt(ad.start)} → {fmt(ad.end)})
                </p>
              )}
              {satNote && <p className="mt-1 text-sm text-rose-200">⚠️ {T(satNote, "සෙනසුරු ගෝචරය සංවේදී භාවයක — සෙනසුරු පිළියම් දැන් වැදගත්.")}</p>}
            </div>
            <div className="flex gap-2">
              <PdfButton targetId="remedies-report" filename={`${chart.input.name} remedies`} />
              <button type="button" onClick={() => setInput(null)} className="rounded-full bg-white/5 px-4 py-2 text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {tabs.map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-sm ${tab === id ? "bg-amber-300 text-black" : "bg-white/5"}`}>{label}</button>
            ))}
          </div>

          {tab === "lanka" && (
            <Remedies
              chart={chart}
              planets={karma.map((k) => (si ? { id: k.id, reasons: karmaReasonsSi(chart, k.id) } : k))}
              note={satNote ? T(satNote, "සෙනසුරු පිළියම් දැන් විශේෂයෙන් වැදගත්.") : null}
            />
          )}

          {tab === "kerala" && (
            <section className="space-y-4">
              <p className="rounded-xl border border-amber-300/30 bg-amber-300/5 p-3 text-xs text-amber-100">
                {T("Traditional Kerala parihara (Prasna Marga tradition). Do homams and poojas only through a temple or a qualified priest.", "සාම්ප්‍රදායික කේරළ පරිහාර (ප්‍රශ්න මාර්ග සම්ප්‍රදාය). හෝම සහ පූජා කරන්නේ දේවාලයක් හෝ සුදුසුකම් ලත් පූජකයෙකු හරහා පමණි.")}
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                {karma.map((k) => {
                  const r = KERALA_PARIHARA[k.id];
                  const reasons = si ? karmaReasonsSi(chart, k.id) : k.reasons;
                  return (
                    <div key={k.id} className="glass p-5">
                      <p className="font-display text-xl" style={{ color: PLANETS[k.id].color }}>{pl(k.id)}</p>
                      <p className="text-xs text-muted">{reasons.join(" · ")}</p>
                      <p className="mt-2 text-sm"><b>{T("Deity", "දෙවියන්")}:</b> {L(r.deity)}</p>
                      <p className="mt-1 text-sm"><b>{T("Vazhipadu (offering)", "වඩිපාඩු (පූජාව)")}:</b> {L(r.vazhipadu)}</p>
                      <p className="mt-1 text-sm"><b>{T("Prayer", "ප්‍රාර්ථනාව")}:</b> {r.prayer}</p>
                      <p className="mt-1 text-sm"><b>{T("Known temple", "ප්‍රසිද්ධ දේවාලය")}:</b> {r.temple}</p>
                      <p className="mt-1 text-xs text-muted">{T("Day", "දිනය")}: {si ? REMEDY_SI[k.id].day : REMEDIES[k.id].day}</p>
                    </div>
                  );
                })}
              </div>
              <div className="glass p-5">
                <p className="font-display text-lg text-amber-100">{T("Kerala remedies by life problem", "ජීවිත ගැටලුව අනුව කේරළ පිළියම්")}</p>
                <ul className="mt-2 space-y-2 text-sm">
                  {KERALA_GENERAL.map((g) => (
                    <li key={g.when[0]}><b>{L(g.when)}:</b> {L(g.what)}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {tab === "other" && (
            <section className="grid gap-4 md:grid-cols-2">
              {karma.map((k) => (
                <div key={k.id} className="glass p-5">
                  <p className="font-display text-xl" style={{ color: PLANETS[k.id].color }}>{pl(k.id)}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {(si ? REMEDY_SI[k.id].life : LIFE_CHANGES[k.id]).map((t) => <li key={t}>{t}</li>)}
                  </ul>
                  <p className="mt-2 text-xs text-muted">{T("Charity", "දානය")}: {si ? REMEDY_SI[k.id].charity : REMEDIES[k.id].charity}</p>
                </div>
              ))}
            </section>
          )}

          <p className="text-center text-xs text-muted">{T("Remedies support effort and good conduct; they never replace medical, legal or financial advice.", "පිළියම් උත්සාහයට සහ යහපත් හැසිරීමට සහාය වේ; වෛද්‍ය, නීති හෝ මූල්‍ය උපදෙස් වෙනුවට නොවේ.")}</p>
        </div>
      )}
    </div>
  );
}
