"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BirthForm, { loadSavedBirth } from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import type { BirthInput } from "@/lib/astro/engine";
import { progressions, sunSignForecast, synastry, transits } from "@/lib/american/engine";
import { ASPECT_NAME, BODY_THEME, COMPOSITE_STYLE, NATAL_THEME, PHASE_TEXT, SIGN_EN, SIGN_GLYPH, SIGN_SI, SOLAR_HOUSE, SYN_PAIR } from "@/lib/american/texts";
import { W_BODY_SI } from "@/lib/si/western";
import type { WBody } from "@/lib/western/engine";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";
import SystemReading from "@/components/SystemReading";
import { americanReading } from "@/lib/readings/american";

type Tab = "reading" | "sun" | "natal" | "transits" | "prog" | "syn";

export default function AmericanClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (pair: [string, string]) => pair[si ? 1 : 0];
  const SN = (i: number) => `${SIGN_GLYPH[i]} ${si ? SIGN_SI[i] : SIGN_EN[i]}`;
  const BN = (b: string) => (si ? (W_BODY_SI as Record<string, string>)[b] ?? (b === "Asc" ? "ලග්නය" : b === "MC" ? "MC" : b) : b === "Asc" ? "Ascendant" : b);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  const [tab, setTab] = useState<Tab>("sun");
  const [input, setInput] = useState<BirthInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  const [partner, setPartner] = useState<BirthInput | null>(null);
  const [sunDate, setSunDate] = useState("");

  useEffect(() => {
    const s = loadSavedBirth();
    if (s) { setInput(s); setEditing(false); setSunDate(s.date); }
    setReady(true);
  }, []);

  const sun = useMemo(() => (sunDate ? sunSignForecast(sunDate) : null), [sunDate]);
  const tr = useMemo(() => (input && tab === "transits" ? transits(input) : []), [input, tab]);
  const pr = useMemo(() => (input && tab === "prog" ? progressions(input) : null), [input, tab]);
  const reading = useMemo(() => (input && tab === "reading" ? americanReading(input, new Date()) : null), [input, tab]);
  const syn = useMemo(() => (input && partner ? synastry(input, partner) : null), [input, partner]);

  const TABS: [Tab, string, string][] = [
    ["reading", "📜 Full reading", "📜 සම්පූර්ණ පලාපල"],
    ["sun", "☀️ Sun sign", "☀️ සූර්ය රාශිය"], ["natal", "🌌 Natal chart", "🌌 උපන් කේන්දරය"], ["transits", "🔄 Transits", "🔄 ගෝචර"],
    ["prog", "📈 Progressions", "📈 ප්‍රගමන"], ["syn", "💞 Synastry & composite", "💞 ගැළපීම සහ සංයුක්ත"],
  ];
  const needsBirth = tab === "reading" || tab === "transits" || tab === "prog" || tab === "syn";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">🇺🇸</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("American Astrology", "ඇමරිකානු ජ්‍යොතිෂ ක්‍රමය")}</h1>
        <p className="mx-auto mt-3 max-w-3xl text-muted">{T("Modern Western astrology as used in the United States — tropical zodiac, Sun signs, natal charts, transits, progressions and relationship charts. Used mainly for self-reflection and personal growth.", "ඇමරිකා එක්සත් ජනපදයේ භාවිත වන නවීන බටහිර ජ්‍යොතිෂය — සායන රාශි චක්‍රය, සූර්ය රාශි, උපන් කේන්දර, ගෝචර, ප්‍රගමන සහ සබඳතා කේන්දර. ප්‍රධාන වශයෙන් ස්වයං අවබෝධය සහ පෞද්ගලික වර්ධනය සඳහා භාවිත වේ.")}</p>
      </div>

      <div className="no-print mb-8 flex flex-wrap justify-center gap-2">
        {TABS.map(([id, en, s]) => (
          <button key={id} onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-sm ${tab === id ? "bg-amber-300 font-semibold text-[#1b1236]" : "border border-white/15 text-muted hover:text-ink"}`}>{si ? s : en}</button>
        ))}
      </div>

      {tab === "sun" && (
        <section id="am-report" className="space-y-6">
          <div className="glass flex flex-wrap items-end gap-4 p-6">
            <div className="min-w-56 flex-1">
              <label className="label">{T("Date of birth (no time needed)", "උපන් දිනය (වේලාව අවශ්‍ය නැත)")}</label>
              <input type="date" className="input" value={sunDate} onChange={(e) => { setSunDate(e.target.value); trackEvent("horoscope"); }} />
            </div>
            {sun && <PdfButton targetId="am-report" filename={si ? "සූර්ය රාශි අනාවැකි" : "sun sign forecast"} />}
          </div>
          {sun && (
            <>
              <div className="glass p-6 text-center">
                <p className="text-sm text-muted">{T("Your Sun sign", "ඔබේ සූර්ය රාශිය")}</p>
                <p className="mt-1 font-display text-5xl gold-text">{SN(sun.sign)}</p>
                <p className="mt-2 text-xs text-muted">{T("Tropical zodiac — the sign shown in American newspapers and magazines.", "සායන රාශි චක්‍රය — ඇමරිකානු පුවත්පත් සහ සඟරාවල දක්වන රාශිය.")}</p>
              </div>
              <div className="glass p-6">
                <p className="font-display text-xl text-amber-100">📅 {T(`This month for ${SIGN_EN[sun.sign]}`, `මෙම මාසය — ${SIGN_SI[sun.sign]} රාශියට`)}</p>
                <p className="mt-1 text-xs text-muted">{T("Where each planet is now, counted from your Sun sign (solar houses).", "දැන් එක් එක් ග්‍රහයා සිටින තැන, ඔබේ සූර්ය රාශියේ සිට ගණන් කර (සූර්ය භාව).")}</p>
                <ul className="mt-4 space-y-3">
                  {sun.items.map((it) => (
                    <li key={it.body} className="rounded-xl border border-white/10 p-3 text-sm">
                      <b className="text-amber-200">{BN(it.body)}</b> {T("in", "")} {SN(it.sign)} {si ? "රාශියේ" : ""} · {si ? `${it.house} වන සූර්ය භාවය` : `solar house ${it.house}`}
                      <span className="block text-muted">{si ? `${BODY_THEME[it.body as WBody][1]} ${SOLAR_HOUSE[it.house - 1][1]} ක්ෂේත්‍රයේ ක්‍රියාත්මකයි.` : `${BODY_THEME[it.body as WBody][0]} is active in your ${SOLAR_HOUSE[it.house - 1][0]}.`}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </section>
      )}

      {tab === "natal" && (
        <section className="glass p-6 text-center">
          <p className="leading-relaxed">{T("The full American/Western natal chart — Rising sign, Moon and all planets, the 12 houses and aspects — is on the Western page, calculated with the tropical zodiac.", "සම්පූර්ණ ඇමරිකානු/බටහිර උපන් කේන්දරය — ලග්නය, චන්ද්‍රයා සහ සියලු ග්‍රහයින්, භාව 12 සහ දෘෂ්ටි — සායන රාශි චක්‍රයෙන් ගණනය කර බටහිර පිටුවේ ඇත.")}</p>
          <Link href="/western" className="btn-gold mt-4 inline-block">🏛 {T("Open my natal chart", "මගේ උපන් කේන්දරය විවෘත කරන්න")}</Link>
        </section>
      )}

      {needsBirth && ready && (editing || !input) && (
        <BirthForm submitLabel={T("Calculate", "ගණනය කරන්න")} onSubmit={(b) => { setInput(b); setEditing(false); trackEvent("horoscope"); }} />
      )}

      {tab === "reading" && input && !editing && reading && (
        <section id="am-report" className="space-y-4">
          <div className="no-print flex flex-wrap justify-end gap-2"><PdfButton targetId="am-report" filename={si ? "ඇමරිකානු පලාපල" : "american reading"} /><button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {T("Edit", "වෙනස් කරන්න")}</button></div>
          <SystemReading r={reading} />
        </section>
      )}

      {tab === "transits" && input && !editing && (
        <section id="am-report" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-amber-100">🔄 {T("Transits — the next 12 months with exact dates", "ගෝචර — ඉදිරි මාස 12, නිශ්චිත දින සමඟ")}</h2>
            <div className="no-print flex gap-2"><PdfButton targetId="am-report" filename={si ? "ගෝචර" : "transits"} /><button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {T("Edit", "වෙනස් කරන්න")}</button></div>
          </div>
          <p className="text-xs text-muted">{T("Each line is a planet in the sky today forming an exact angle to a planet in your birth chart. The date shown is when it is exact; the effect is felt across the whole window.", "සෑම පේළියක්ම අද අහසේ සිටින ග්‍රහයෙක් ඔබේ උපන් කේන්දරයේ ග්‍රහයෙකුට නිශ්චිත කෝණයක් සාදන අවස්ථාවකි. දක්වා ඇති දිනය නිශ්චිත වන දිනයයි; බලපෑම සම්පූර්ණ කාලය පුරා දැනේ.")}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {tr.map((h, i) => (
              <div key={i} className={`glass p-4 text-sm ${h.good > 0 ? "border-emerald-400/40" : h.good < 0 ? "border-rose-400/40" : ""}`}>
                <p className="font-semibold">{h.good > 0 ? "✅" : h.good < 0 ? "⚠️" : "🔆"} {si ? `${BN(h.transiter)}, උපන් ${BN(h.natal)} සමඟ ${ASPECT_NAME[h.type][1]}` : `${h.transiter} ${ASPECT_NAME[h.type][0]} natal ${BN(h.natal)}`}</p>
                <p className="text-xs text-amber-200">{T("Exact", "නිශ්චිත")}: <b>{fmt(h.exact)}</b> · {fmt(h.start)} → {fmt(h.end)}</p>
                <p className="mt-1 text-muted">{si
                  ? `${BODY_THEME[h.transiter][1]} ${NATAL_THEME[h.natal][1]} වෙත ${h.good > 0 ? "සහයෝගයෙන් අවස්ථා ගෙන එයි" : h.good < 0 ? "අභියෝග සහ වර්ධනය සඳහා පීඩනය ගෙන එයි" : "තීව්‍රව බලපායි"}.`
                  : `${BODY_THEME[h.transiter][0]} ${h.good > 0 ? "supports" : h.good < 0 ? "challenges" : "intensifies"} ${NATAL_THEME[h.natal][0]}.`}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "prog" && input && !editing && pr && (
        <section id="am-report" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-amber-100">📈 {T("Secondary progressions", "ද්විතීයික ප්‍රගමන")}</h2>
            <div className="no-print flex gap-2"><PdfButton targetId="am-report" filename={si ? "ප්‍රගමන" : "progressions"} /><button className="btn-ghost text-sm" onClick={() => setEditing(true)}>✎ {T("Edit", "වෙනස් කරන්න")}</button></div>
          </div>
          <p className="text-xs text-muted">{T("“A day for a year”: the sky one day after your birth describes your first year, two days your second, and so on — showing how your personality matures.", "“දිනයකට වසරක්”: ඔබ උපන් පසු පළමු දිනයේ අහස පළමු වසරද, දෙවන දිනය දෙවන වසරද විස්තර කරයි — ඔබේ පෞරුෂය පරිණත වන ආකාරය පෙන්වයි.")}</p>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="glass p-5"><p className="text-xs text-muted">{T("Progressed Sun", "ප්‍රගමන සූර්යයා")}</p><p className="font-display text-2xl text-amber-100">{SN(pr.sunSign)}</p><p className="text-xs text-muted">{T("your current core focus", "ඔබේ වර්තමාන මූලික අවධානය")}</p></div>
            <div className="glass p-5"><p className="text-xs text-muted">{T("Progressed Moon", "ප්‍රගමන චන්ද්‍රයා")}</p><p className="font-display text-2xl text-amber-100">{SN(pr.moonSign)}</p><p className="text-xs text-muted">{T("your emotional needs now", "ඔබේ වර්තමාන චිත්තවේගීය අවශ්‍යතා")}</p></div>
            <div className="glass p-5"><p className="text-xs text-muted">{T("Progressed lunar phase", "ප්‍රගමන චන්ද්‍ර අදියර")}</p><p className="mt-1 text-sm">{L(PHASE_TEXT[pr.phase])}</p></div>
          </div>
          <div className="glass p-5">
            <p className="font-semibold text-amber-100">🌙 {T("When your progressed Moon changes sign (new chapters)", "ඔබේ ප්‍රගමන චන්ද්‍රයා රාශිය වෙනස් කරන කාල (නව පරිච්ඡේද)")}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {pr.changes.map((c) => <li key={c.date.toISOString()}><b className="text-amber-200">{fmt(c.date)}</b> → {SN(c.sign)} — {si ? COMPOSITE_STYLE[c.sign][1] : COMPOSITE_STYLE[c.sign][0]}</li>)}
            </ul>
          </div>
        </section>
      )}

      {tab === "syn" && input && !editing && (
        <section className="space-y-6">
          <div className="glass p-5 text-sm">{T("Person 1", "පුද්ගලයා 1")}: <b>{input.name}</b> · {input.date} {input.time} · {input.place} <button className="ml-2 text-xs underline" onClick={() => setEditing(true)}>✎</button></div>
          <div>
            <p className="mb-2 font-display text-lg text-amber-100">{T("Person 2 — partner, family member or business partner", "පුද්ගලයා 2 — සහකරු, පවුලේ සාමාජිකයෙක් හෝ ව්‍යාපාරික හවුල්කරු")}</p>
            <PartnerForm onSubmit={setPartner} label={T("Compare charts", "කේන්දර සසඳන්න")} />
          </div>
          {syn && partner && (
            <div id="am-report" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-amber-100">💞 {input.name} & {partner.name}</h2>
                <PdfButton targetId="am-report" filename={si ? "ගැළපීම" : "synastry"} />
              </div>
              <div className="glass p-6 text-center">
                <p className="text-sm text-muted">{T("Aspects between your charts", "ඔබ දෙදෙනාගේ කේන්දර අතර දෘෂ්ටි")}</p>
                <p className="mt-1 text-lg"><span className="text-emerald-300">✅ {syn.harmonious} {T("harmonious", "සුබ")}</span> · <span className="text-rose-300">⚠️ {syn.challenging} {T("challenging", "අභියෝගාත්මක")}</span></p>
                <p className="mt-2 text-sm">{syn.harmonious > syn.challenging * 1.5 ? T("A naturally easy, supportive connection.", "ස්වභාවයෙන්ම පහසු, සහයෝගී සම්බන්ධයක්.") : syn.challenging > syn.harmonious ? T("A dynamic connection with real lessons — it grows through patience and communication.", "සැබෑ පාඩම් සහිත ගතික සම්බන්ධයක් — ඉවසීම සහ සන්නිවේදනයෙන් වර්ධනය වේ.") : T("A balanced connection — strengths and challenges in equal measure.", "සමබර සම්බන්ධයක් — ශක්තීන් සහ අභියෝග සමානව.")}</p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {syn.list.slice(0, 14).map((x, i) => {
                  const key = x.a === "Saturn" || x.b === "Saturn" ? "Saturn" : x.a === "Asc" || x.b === "Asc" ? "Asc" : SYN_PAIR[`${x.a}-${x.b}`] ? `${x.a}-${x.b}` : SYN_PAIR[`${x.b}-${x.a}`] ? `${x.b}-${x.a}` : "";
                  return (
                    <div key={i} className="glass p-4 text-sm">
                      <p className="font-semibold">{x.good > 0 ? "✅" : x.good < 0 ? "⚠️" : "🔆"} {input.name}{si ? "ගේ" : "'s"} {BN(x.a)} {si ? ASPECT_NAME[x.type][1] : ASPECT_NAME[x.type][0]} {partner.name}{si ? "ගේ" : "'s"} {BN(x.b)}</p>
                      {key && <p className="mt-1 text-muted">{L(SYN_PAIR[key])}</p>}
                    </div>
                  );
                })}
              </div>
              <div className="glass p-6">
                <p className="font-display text-xl text-amber-100">🔗 {T("Composite chart — the relationship itself", "සංයුක්ත කේන්දරය — සම්බන්ධතාවයම")}</p>
                <p className="mt-1 text-xs text-muted">{T("Built from the midpoints of both charts.", "කේන්දර දෙකේ මධ්‍ය ලක්ෂ්‍යවලින් ගොඩනගා ඇත.")}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {syn.composite.map((c) => (
                    <li key={c.id}><b className="text-amber-200">{BN(c.id)}</b> — {SN(c.sign)}: {si ? `සම්බන්ධතාවයේ ${BODY_THEME[c.id][1]} ${COMPOSITE_STYLE[c.sign][1]} ලෙස ප්‍රකාශ වේ.` : `the relationship's ${BODY_THEME[c.id][0]} is ${COMPOSITE_STYLE[c.sign][0]}.`}</li>
                  ))}
                  <li><b className="text-amber-200">{BN("Asc")}</b> — {SN(syn.compAsc)}: {si ? `අන් අයට ඔබ දෙදෙනා ${COMPOSITE_STYLE[syn.compAsc][1]} යුවළක් ලෙස පෙනේ.` : `others see you as a ${COMPOSITE_STYLE[syn.compAsc][0]} pair.`}</li>
                </ul>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

/** Second person's details — saved separately so the main person's details stay unchanged. */
function PartnerForm({ onSubmit, label }: { onSubmit: (b: BirthInput) => void; label: string }) {
  return <BirthForm storageKey="astro.partner" submitLabel={label} onSubmit={onSubmit} />;
}
