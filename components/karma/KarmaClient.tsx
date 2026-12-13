"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import { SriLankanChart } from "@/components/Charts";
import PdfButton from "@/components/PdfButton";
import { PLANETS, PLANET_IDS } from "@/lib/astro/constants";
import { computeChart, type BirthInput } from "@/lib/astro/engine";
import { AK_TEXT, DEBT_NUM, KETU_TEXT, RAHU_TEXT, RETRO_TEXT, SAT_H, pastKarma } from "@/lib/astro/pastKarma";
import { useLang } from "@/lib/i18n";
import MeritPlan from "./MeritPlan";
import KarmaD60 from "./KarmaD60";


export default function KarmaClient() {
  const { lang, sign } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const pl = (id: keyof typeof PLANETS) => (si ? PLANETS[id].sinhala : id);
  const [input, setInput] = useState<BirthInput | null>(null);
  const chart = useMemo(() => (input ? computeChart(input) : null), [input]);
  const k = useMemo(() => (chart ? pastKarma(chart) : null), [chart]);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short", day: "numeric" });

  const Card = ({ n, title, children }: { n: string; title: string; children: React.ReactNode }) => (
    <section className="glass fade-up p-6">
      <h3 className="flex items-center gap-3 font-display text-xl text-amber-100"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-amber-300/50 text-base">{n}</span>{title}</h3>
      <div className="mt-3 space-y-2 leading-relaxed">{children}</div>
    </section>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">☸️</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Past-Life Karma & Remedies", "පෙර සසර කර්ම සහ විසඳුම්")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("What karma you brought from past lives, the debts still to repay, when they ripen, and how to resolve them — read from your birth chart.", "ඔබ පෙර ආත්මවලින් රැගෙන ආ කර්ම, තවම ගෙවිය යුතු ඍණ, ඒවා පල දෙන කාලය සහ ඒවාට විසඳුම් — ඔබේ හඳහනින් කියවා ඇත.")}</p>
      </div>

      {(!chart || !k) && (
        <>
          <div className="glass mb-6 p-6 text-sm leading-relaxed">
            <p className="font-display text-lg text-amber-100">📖 {T("How past karma is seen in a horoscope", "පෙර කර්ම හඳහනෙන් බලන්නේ කෙසේද")}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>{T("Ketu — what you brought from past lives (skills and unfinished attachments).", "කේතු — පෙර ආත්මවලින් ගෙනා දේ (දක්ෂතා සහ නිම නොවූ බැඳීම්).")}</li>
              <li>{T("Rahu — the new lesson this life wants you to learn.", "රාහු — මෙම ජීවිතයේ ඉගෙන ගත යුතු නව පාඩම.")}</li>
              <li>{T("Atmakaraka (Jaimini) — the planet with the highest degree: the soul's main lesson.", "ආත්ම කාරකයා (ජෛමිනි) — වැඩිම අංශක ඇති ග්‍රහයා: ආත්මයේ ප්‍රධාන පාඩම.")}</li>
              <li>{T("5th & 9th houses — Purva Punya, the merit (pin) earned in past lives.", "5 සහ 9 භාව — පූර්ව පුණ්‍ය, පෙර ආත්මවල රැස් කළ පින.")}</li>
              <li>{T("Karmic debts (Rina) — Sun, Moon, Venus, Jupiter, Mars, Saturn, Mercury afflicted by Rahu/Ketu/Saturn.", "කර්ම ඍණ — රාහු/කේතු/සෙනසුරුගෙන් පීඩිත රවි, චන්ද්‍ර, සිකුරු, ගුරු, කුජ, ශනි, බුධ.")}</li>
              <li>{T("Retrograde planets, the 12th house, Saturn's house, the dasha timing and numerology debt numbers 13/14/16/19.", "වක්‍ර ග්‍රහයින්, 12 වන භාවය, සෙනසුරුගේ භාවය, දශා කාල සහ සංඛ්‍යා විද්‍යාවේ ඍණ අංක 13/14/16/19.")}</li>
            </ul>
          </div>
          <BirthForm submitLabel={T("Read past-life karma", "පෙර කර්ම කියවන්න")} onSubmit={(b) => { setInput(b); }} />
        </>
      )}

      {chart && k && (
        <div id="karma-report" className="space-y-6">
          <div className="glass grid gap-6 p-6 md:grid-cols-[1fr_260px] md:items-center">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{chart.input.name}</h2>
              <p className="text-sm text-muted">{chart.input.date} {chart.input.time} · {chart.input.place}</p>
              <div className="no-print mt-4 flex flex-wrap gap-2">
                <PdfButton targetId="karma-report" filename={`${chart.input.name} past karma`} />
                <button className="btn-ghost text-sm" onClick={() => setInput(null)}>✎ {T("New reading", "අලුත් කියවීමක්")}</button>
              </div>
            </div>
            <SriLankanChart lagnaSign={chart.lagna.sign} items={PLANET_IDS.map((id) => ({ id, sign: chart.planets[id].sign, retro: chart.planets[id].retrograde }))} />
          </div>

          <Card n="1" title={T(`What you brought — Ketu in house ${k.ketuH} (${sign(k.ketuSign)})`, `ඔබ රැගෙන ආ දේ — කේතු ${k.ketuH} වන භාවයේ (${sign(k.ketuSign)})`)}>
            <p>{L(KETU_TEXT[k.ketuH - 1])}</p>
          </Card>
          <Card n="2" title={T(`This life's lesson — Rahu in house ${k.rahuH} (${sign(k.rahuSign)})`, `මෙම ජීවිතයේ පාඩම — රාහු ${k.rahuH} වන භාවයේ (${sign(k.rahuSign)})`)}>
            <p>{L(RAHU_TEXT[k.rahuH - 1])}</p>
            <p className="text-sm text-muted">{T("Move from the Ketu side (comfort of the past) toward the Rahu side (growth).", "කේතු පැත්තෙන් (පෙර පුරුද්දේ සැනසීම) රාහු පැත්තට (වර්ධනය) ගමන් කරන්න.")}</p>
          </Card>
          <Card n="3" title={T(`Soul planet (Atmakaraka): ${k.ak}`, `ආත්ම කාරකයා: ${pl(k.ak)}`)}>
            <p>{L(AK_TEXT[k.ak]!)}</p>
            <p className="text-sm text-muted">{T(`${k.ak} has the highest degree (${chart.planets[k.ak].degInSign.toFixed(1)}°) of the seven planets.`, `ග්‍රහයින් හත අතරින් වැඩිම අංශක (${chart.planets[k.ak].degInSign.toFixed(1)}°) ඇත්තේ ${pl(k.ak)} ටයි.`)}</p>
          </Card>
          <Card n="4" title={T("Past merit (Purva Punya) — 5th & 9th houses", "පෙර පින (පූර්ව පුණ්‍ය) — 5 සහ 9 භාව")}>
            {k.merit.map((m) => (
              <p key={m.h}>
                <b>{T(`House ${m.h}`, `${m.h} වන භාවය`)}:</b> {T(`lord ${m.lord} in house ${m.lordHouse}`, `අධිපති ${pl(m.lord)} ${m.lordHouse} වන භාවයේ`)}{m.occ.length ? T(`, occupied by ${m.occ.join(", ")}`, `, එහි ${m.occ.map(pl).join(", ")}`) : ""} — {m.s > 0 ? T("strong merit", "ශක්තිමත් පින") : m.s < 0 ? T("weak — merit must be built now", "දුර්වලයි — දැන් පින් රැස් කළ යුතුයි") : T("average", "මධ්‍යස්ථයි")}
              </p>
            ))}
            <p className="rounded-lg bg-amber-300/10 px-3 py-2">{k.meritScore > 1 ? T("You brought good merit from past lives — help comes at the right moment. Keep doing good to protect it.", "ඔබ පෙර ආත්මවලින් හොඳ පිනක් රැගෙන ආවා — නිසි මොහොතේ උදව් ලැබේ. එය රැකීමට දිගටම යහපත කරන්න.") : k.meritScore < 0 ? T("Past merit is low, so results come through your own effort. Every act of dana, sila and bhavana now changes the future.", "පෙර පින අඩුයි, එබැවින් ප්‍රතිඵල ලැබෙන්නේ ඔබේම උත්සාහයෙනි. දැන් කරන සෑම දාන, සීල, භාවනාවක්ම අනාගතය වෙනස් කරයි.") : T("Mixed merit — some doors open easily, others need effort.", "මිශ්‍ර පින — සමහර දොරටු පහසුවෙන් විවෘත වේ, අනෙක්වාට උත්සාහය අවශ්‍යයි.")}</p>
          </Card>

          <Card n="5" title={T(`Karmic debts (Rina) found in your chart: ${k.debts.length}`, `ඔබේ හඳහනේ ඇති කර්ම ඍණ: ${k.debts.length}`)}>
            {k.debts.length === 0 && <p>{T("No major classical karmic debt combination is present.", "ප්‍රධාන සම්භාව්‍ය කර්ම ඍණ යෝගයක් නැත.")}</p>}
            {k.debts.map((d) => (
              <div key={d.id} className="rounded-xl border border-rose-300/30 bg-rose-300/5 p-4">
                <p className="font-semibold text-rose-100">⚖️ {L(d.name)}</p>
                <p className="mt-1 text-sm"><span className="text-muted">{T("Why", "හේතුව")}:</span> {L(d.why)}</p>
                <p className="text-sm"><span className="text-muted">{T("Effect", "බලපෑම")}:</span> {L(d.effect)}</p>
                <p className="mt-2 text-sm font-semibold text-emerald-200">🪷 {T("How to resolve (step by step)", "විසඳුම (පියවරෙන් පියවර)")}</p>
                <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">{d.remedy.map((r) => <li key={r[0]}>{L(r)}</li>)}</ol>
              </div>
            ))}
          </Card>

          <Card n="6" title={T("Unfinished karma, the 12th house and Saturn", "නිම නොවූ කර්ම, 12 වන භාවය සහ සෙනසුරු")}>
            {k.retro.length ? k.retro.map((r) => <p key={r}>↺ <b>{pl(r)} {T("retrograde", "වක්‍ර")}</b> — {RETRO_TEXT[r] ? L(RETRO_TEXT[r]!) : ""}</p>) : <p>{T("No retrograde planets — little unfinished karma carried over.", "වක්‍ර ග්‍රහයින් නැත — රැගෙන ආ නිම නොවූ කර්ම අඩුයි.")}</p>}
            <p>🕉 {T("12th house (liberation & past debts)", "12 වන භාවය (විමුක්තිය සහ පෙර ණය)")}: {k.twelfth.length ? k.twelfth.map(pl).join(", ") + " — " + T("these planets' matters bring expenses or spiritual lessons; giving freely in their area releases karma.", "මෙම ග්‍රහයින්ගේ කාරණා වියදම් හෝ අධ්‍යාත්මික පාඩම් ගෙනෙයි; එම ක්ෂේත්‍රයේ නොමසුරුව දීමෙන් කර්මය නිදහස් වේ.") : T("empty — no heavy past-life debt here.", "හිස් — මෙහි බර පෙර ණයක් නැත.")}</p>
            <p>🪐 {T(`Saturn in house ${k.satH}: this life's hard karma is worked out through ${SAT_H[k.satH - 1][0]}. Patience here brings lasting reward.`, `සෙනසුරු ${k.satH} වන භාවයේ: මෙම ජීවිතයේ දැඩි කර්මය ගෙවන්නේ ${SAT_H[k.satH - 1][1]} හරහායි. මෙහි ඉවසීම කල් පවතින ප්‍රතිඵල ගෙනෙයි.`)}</p>
          </Card>

          <Card n="7" title={T("When past karma ripens (dasha periods)", "පෙර කර්ම පල දෙන කාලය (දශා)")}>
            {k.ripen.map((r) => (
              <p key={r.start.toISOString()} className={`rounded-lg border px-3 py-2 ${r.running ? "border-amber-300 bg-amber-300/10" : "border-white/10"}`}>
                <b style={{ color: PLANETS[r.lord].color }}>{pl(r.lord)} {T("dasha", "මහා දශාව")}</b> · {fmt(r.start)} → {fmt(r.end)} {r.running && <span className="text-amber-200">— {T("running now", "දැන් ගෙවෙමින්")}</span>}
                <span className="block text-sm text-muted">{r.lord === "Ketu" ? T("Past-life karma returns to be finished; spiritual turning point.", "පෙර ආත්ම කර්මය නිම කිරීමට නැවත පැමිණේ; අධ්‍යාත්මික හැරවුම් ලක්ෂ්‍යයක්.") : r.lord === "Rahu" ? T("New karma and desires; foreign links; big lessons.", "නව කර්ම සහ ආශා; විදේශ සම්බන්ධතා; විශාල පාඩම්.") : r.lord === "Saturn" ? T("Karma is repaid through work and patience; reward after effort.", "වැඩ සහ ඉවසීම මගින් කර්මය ගෙවේ; උත්සාහයෙන් පසු ප්‍රතිඵල.") : T("The soul planet's period — the main life lesson becomes clear.", "ආත්ම කාරකයාගේ කාලය — ප්‍රධාන ජීවිත පාඩම පැහැදිලි වේ.")}</span>
              </p>
            ))}
            {k.ripen.length === 0 && <p className="text-muted">{T("No karmic dasha remains in the coming periods.", "ඉදිරි කාලවල කර්ම දශා නැත.")}</p>}
          </Card>

          <Card n="8" title={T("Numerology karmic-debt numbers", "සංඛ්‍යා විද්‍යාවේ කර්ම ඍණ අංක")}>
            <p className="text-sm text-muted">{T(`Birth-date digits total ${k.lifeTotal}.`, `උපන් දිනයේ ඉලක්කම් එකතුව ${k.lifeTotal}.`)}</p>
            {k.debtNums.length ? k.debtNums.map((n) => <p key={n}>🔢 {L(DEBT_NUM[n])}</p>) : <p>{T("No karmic-debt number (13, 14, 16, 19) in your birth date.", "ඔබේ උපන් දිනයේ කර්ම ඍණ අංකයක් (13, 14, 16, 19) නැත.")}</p>}
          </Card>

          <KarmaD60 chart={chart} />

          <MeritPlan si={si} lord5={k.merit[0].lord} lord9={k.merit[1].lord} weak={k.debts.map((d) => ({ pitru: "Sun", matru: "Moon", stri: "Venus", guru: "Jupiter", bhratru: "Mars", seva: "Saturn", vak: "Mercury" } as const)[d.id as "pitru"]).filter(Boolean)} />

          <Card n="9" title={T("General path to clear past karma (for everyone)", "පෙර කර්ම ගෙවා දැමීමේ පොදු මාර්ගය (සැමට)")}>
            <ol className="list-decimal space-y-1 pl-5">
              <li>{T("Dana — give regularly, especially on the weekday of your afflicted planet.", "දාන — නිතිපතා දන් දෙන්න, විශේෂයෙන් පීඩිත ග්‍රහයාගේ දිනයේ.")}</li>
              <li>{T("Sila — keep the Five Precepts; on Poya days observe Ata Sil.", "සීල — පංච ශීලය රකින්න; පොහොය දිනවල අට සිල් සමාදන් වන්න.")}</li>
              <li>{T("Bhavana — daily Metta meditation; radiate kindness even to those who hurt you.", "භාවනා — දිනපතා මෛත්‍රී භාවනාව; ඔබට හානි කළ අයටද මෛත්‍රිය පතුරුවන්න.")}</li>
              <li>{T("Bodhi Puja and pirith (Ratana, Karaniya Metta, Angulimala) for hard periods.", "අපහසු කාලවලට බෝධි පූජා සහ පිරිත් (රතන, කරණීය මෙත්ත, අංගුලිමාල).")}</li>
              <li>{T("Share merit (pin anumodana) with departed relatives and with all beings.", "මියගිය ඥාතීන්ට සහ සියලු සත්වයන්ට පින් අනුමෝදන් කරන්න.")}</li>
              <li>{T("Ask forgiveness and forgive — karma between people ends when both let go.", "සමාව අයදින්න සහ සමාව දෙන්න — දෙදෙනාම අත්හළ විට පුද්ගලයින් අතර කර්මය අවසන් වේ.")}</li>
            </ol>
          </Card>
          <p className="text-center text-xs text-muted">{T("Read with classical Vedic/Jaimini rules applied to your chart. Karma can always be changed by present actions.", "ඔබේ කේන්දරයට සම්භාව්‍ය වෛදික/ජෛමිනි නීති යොදා කියවා ඇත. වර්තමාන ක්‍රියාවෙන් කර්මය සැමවිටම වෙනස් කළ හැක.")}</p>
        </div>
      )}
    </div>
  );
}
