"use client";
import { useState } from "react";
import PdfButton from "@/components/PdfButton";
import { PLANETS } from "@/lib/astro/constants";
import { useLang } from "@/lib/i18n";
import { CHALLENGE, KARMIC_DEBT, LESSON, LUCK, MERIT, MONTH_TEXT, MOOLANKA, NUM_PLANET } from "@/lib/numerology";
import { BIRTHDAY, CAREER, COMPOUND, CORE_MEAN, HEALTH, deepNumerology } from "@/lib/numerologyDeep";

const LOSHU = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];

export default function NumerologyClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const [dob, setDob] = useState("");
  const [name, setName] = useState("");
  const [go, setGo] = useState(false);
  const [twenty, setTwenty] = useState(false);
  const r = go && dob ? deepNumerology(dob, name, new Date(), twenty ? 10 : 0) : null;
  const dfmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
  const mshort = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { month: "short", year: "numeric" });
  const cm = (n: number | null) => (n ? L(CORE_MEAN[n] ?? CORE_MEAN[n % 9 || 9]) : "");
  const pl = (n: number) => (si ? PLANETS[NUM_PLANET[n]].sinhala : NUM_PLANET[n]);
  const mfmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "long" });

  const Card = ({ n, title, children }: { n: string; title: string; children: React.ReactNode }) => (
    <section className="glass fade-up p-6">
      <h3 className="flex items-center gap-3 font-display text-xl text-amber-100"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-amber-300/50 text-base">{n}</span>{title}</h3>
      <div className="mt-3 space-y-2 leading-relaxed">{children}</div>
    </section>
  );
  const Big = ({ n, label, sub }: { n: number | string; label: string; sub: string }) => (
    <div className="rounded-2xl border border-amber-300/30 bg-amber-300/5 p-4 text-center">
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
      <p className="font-display text-5xl gold-text">{n}</p>
      <p className="text-xs text-amber-200/80">{sub}</p>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">🔢</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Numerology", "අංක විද්‍යාව")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Your future, past karma and the way to build merit, read from your date of birth and name.", "ඔබේ උපන් දිනය සහ නම අනුව අනාගතය, පෙර කර්ම සහ පින් රැස් කර ගන්නා ආකාරය.")}</p>
      </div>

      <div className="glass no-print mb-6 grid gap-4 p-6 sm:grid-cols-[200px_1fr_auto] sm:items-end">
        <label><span className="label">{T("Date of birth", "උපන් දිනය")}</span><input type="date" className="input" value={dob} onChange={(e) => { setDob(e.target.value); setGo(false); }} /></label>
        <label><span className="label">{T("Name in English letters (for the name number)", "නම ඉංග්‍රීසි අකුරින් (නාම අංකය සඳහා)")}</span><input className="input" value={name} onChange={(e) => { setName(e.target.value); setGo(false); }} placeholder="e.g. Kasun Perera" /></label>
        <button className="btn-gold" disabled={!dob} onClick={() => setGo(true)}>{T("Read", "කියවන්න")}</button>
      </div>

      {r && (
        <div id="num-report" className="space-y-6">
          <div className="no-print flex justify-end"><PdfButton targetId="num-report" filename={`${name || "numerology"} numerology`} /></div>

          <Card n="1" title={T("Your core numbers", "ඔබේ ප්‍රධාන අංක")}>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Big n={r.moolanka} label={T("Moolanka (birth day)", "මූලාංකය (උපන් දිනය)")} sub={pl(r.moolanka)} />
              <Big n={r.bhagyanka} label={T("Bhagyanka (destiny)", "භාග්‍යාංකය")} sub={`${T("total", "එකතුව")} ${r.rawTotal} · ${pl(r.bhagyanka)}`} />
              <Big n={r.lifePath} label={T("Life path", "ජීවන මාර්ගය")} sub={r.lifePath > 9 ? T("master number", "ප්‍රධාන අංකය") : ""} />
              <Big n={r.nameNum ?? "—"} label={T("Name number", "නාම අංකය")} sub={r.nameNum ? `${T("total", "එකතුව")} ${r.nameRaw} · ${pl(r.nameNum)}` : T("add your name", "නම ඇතුළත් කරන්න")} />
            </div>
            <p><b>{T("Nature (Moolanka)", "ස්වභාවය (මූලාංකය)")}:</b> {L(MOOLANKA[r.moolanka])}</p>
            <p><b>{T("Life path", "ජීවන මාර්ගය")}:</b> {L(r.lifeText)}</p>
            {r.nameNum && (
              <p className={`rounded-lg px-3 py-2 ${r.nameOk ? "bg-emerald-400/10" : "bg-amber-400/10"}`}>
                {r.nameOk ? T(`✓ Your name number ${r.nameNum} is friendly to your birth numbers — the name supports you.`, `✓ ඔබේ නාම අංකය ${r.nameNum} උපන් අංකවලට මිත්‍රයි — නම ඔබට සහාය දෙයි.`) : T(`△ Your name number ${r.nameNum} does not fully match your birth numbers. Lucky name numbers for you: ${r.goodNameNums.join(", ")}. A small spelling change can align it.`, `△ ඔබේ නාම අංකය ${r.nameNum} උපන් අංකවලට සම්පූර්ණයෙන් නොගැළපේ. ඔබට වාසනාවන්ත නාම අංක: ${r.goodNameNums.join(", ")}. අකුරු වින්‍යාසයේ කුඩා වෙනසකින් එය ගැළපිය හැක.`)}
              </p>
            )}
          </Card>

          <Card n="1b" title={T("Deeper: name, soul and personality", "ගැඹුරු කියවීම: නම, ආත්මය සහ පෞරුෂය")}>
            <p><b>{T("Birthday", "උපන් දිනය")} {r.birthday}:</b> {T("you are", "ඔබ")} {L(BIRTHDAY[r.birthday])}.</p>
            {r.expression ? (
              <>
                <p><b>{T("Expression (full name)", "ප්‍රකාශන අංකය (සම්පූර්ණ නම)")} {r.expression}:</b> {T("your natural talents —", "ඔබේ ස්වභාවික දක්ෂතා —")} {cm(r.expression)}.</p>
                <p><b>{T("Soul urge (vowels)", "ආත්ම ආශාව (ස්වර)")} {r.soul}:</b> {T("what your heart truly wants —", "ඔබේ හදවත සැබවින්ම පතන දේ —")} {cm(r.soul)}.</p>
                <p><b>{T("Personality (consonants)", "පෞරුෂය (ව්‍යංජන)")} {r.personality}:</b> {T("how others see you —", "අනුන් ඔබව දකින ආකාරය —")} {cm(r.personality)}.</p>
                <p><b>{T("Maturity number", "පරිණත අංකය")} {r.maturity}:</b> {T("what you become after age 40 —", "වයස 40 න් පසු ඔබ බවට පත් වන දේ —")} {cm(r.maturity)}.</p>
                {r.compound && <p className="rounded-lg bg-white/5 px-3 py-2"><b>{T("Name compound", "නාම සංයුක්ත අංකය")} {r.compound} (Cheiro):</b> {L(COMPOUND[r.compound])}.</p>}
              </>
            ) : <p className="text-muted">{T("Add your name above for the name, soul and personality numbers.", "නාම, ආත්ම සහ පෞරුෂ අංක සඳහා ඉහත නම ඇතුළත් කරන්න.")}</p>}
            <p><b>💼 {T("Suitable careers", "ගැළපෙන රැකියා")}:</b> {L(CAREER[r.moolanka])}{r.bhagyanka !== r.moolanka ? `; ${L(CAREER[r.bhagyanka])}` : ""}.</p>
            <p><b>🩺 {T("Health — take care of", "සෞඛ්‍යය — සැලකිලිමත් වන්න")}:</b> {L(HEALTH[r.moolanka])}.</p>
            <p><b>💍 {T("Best partner numbers (Moolanka)", "ගැළපෙන සහකරු අංක (මූලාංකය)")}:</b> {r.partners.join(", ")} — {T("people born on dates that reduce to these numbers.", "මෙම අංකවලට අඩු වන දිනවල උපන් අය.")}</p>
            <p className="rounded-lg bg-amber-300/10 px-3 py-2">📆 {T("Today's personal day", "අද ඔබේ පෞද්ගලික දිනය")}: {r.today} — {L(MONTH_TEXT[r.today])}.</p>
          </Card>

          <Card n="2" title={T("Lucky days, colours, gem and numbers", "වාසනාවන්ත දින, වර්ණ, මැණික සහ අංක")}>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <p>📅 {T("Days", "දින")}: <b>{L(LUCK[r.moolanka].days)}</b></p>
              <p>🎨 {T("Colours", "වර්ණ")}: <b>{L(LUCK[r.moolanka].colours)}</b></p>
              <p>💎 {T("Gem", "මැණික")}: <b>{L(LUCK[r.moolanka].gem)}</b> <span className="text-muted">({T("wear only after an astrologer checks your chart", "ජ්‍යොතිෂවේදියෙකු හඳහන පරීක්ෂා කළ පසුව පමණක් පළඳින්න")})</span></p>
              <p>🔢 {T("Numbers", "අංක")}: <b>{LUCK[r.moolanka].nums.join(", ")}</b></p>
            </div>
          </Card>

          <Card n="3" title={T("Lo Shu grid", "ලෝ ෂු කොටුව")}>
            <div className="grid w-56 grid-cols-3 gap-1">
              {LOSHU.flat().map((n) => (
                <div key={n} className={`grid h-16 place-items-center rounded-lg border text-lg ${r.counts[n] ? "border-amber-300/50 bg-amber-300/10 text-amber-100" : "border-white/10 text-white/20"}`}>
                  {r.counts[n] ? String(n).repeat(r.counts[n]) : n}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted">{T("Digits of your birth date plus Moolanka and Bhagyanka. Empty boxes are the karmic lessons below.", "උපන් දිනයේ ඉලක්කම් සහ මූලාංකය, භාග්‍යාංකය. හිස් කොටු පහත කර්ම පාඩම් වේ.")}</p>
            {r.repeated.map((n) => <p key={n} className="text-sm">⚡ {T(`${n} appears ${r.counts[n]} times — the energy of ${pl(n)} is very strong; use it with balance.`, `${n} අංකය ${r.counts[n]} වරක් — ${pl(n)} ශක්තිය ඉතා ප්‍රබලයි; එය සමබරව යොදන්න.`)}</p>)}
          </Card>

          <Card n="4" title={T("Past karma in your numbers", "ඔබේ අංකවල පෙර කර්ම")}>
            <p className="font-semibold text-rose-200">{T("Karmic-debt numbers", "කර්ම ඍණ අංක")}</p>
            {r.debts.length ? r.debts.map((n) => <p key={n}>⚖️ {L(KARMIC_DEBT[n])}</p>) : <p>{T("No karmic-debt number (13, 14, 16, 19) — no heavy debt carried over.", "කර්ම ඍණ අංකයක් (13, 14, 16, 19) නැත — බර ණයක් රැගෙන ඇවිත් නැත.")}</p>}
            <p className="mt-3 font-semibold text-rose-200">{T("Karmic lessons (missing numbers)", "කර්ම පාඩම් (නැති අංක)")}</p>
            {r.missing.length ? r.missing.map((n) => <p key={n}>○ {L(LESSON[n])}</p>) : <p>{T("All numbers are present — a well-balanced soul.", "සියලු අංක ඇත — සමබර ආත්මයක්.")}</p>}
          </Card>

          <Card n="5" title={T("Your future — the four life pinnacles", "ඔබේ අනාගතය — ජීවිතයේ ශිඛර හතර")}>
            {r.pinnacles.map((p, i) => {
              const now = r.age >= p.ageFrom && (p.ageTo === null || r.age <= p.ageTo);
              return (
                <div key={i} className={`rounded-xl border px-4 py-3 ${now ? "border-amber-300 bg-amber-300/10" : "border-white/10"}`}>
                  <p className="font-semibold">{T(`Pinnacle ${i + 1}`, `ශිඛරය ${i + 1}`)} · {T("number", "අංකය")} {p.n} · {p.from}{p.to ? `–${p.to}` : "+"} ({T("age", "වයස")} {p.ageFrom}{p.ageTo !== null ? `–${p.ageTo}` : "+"}) {now && <span className="text-amber-200">— {T("now", "දැන්")}</span>}</p>
                  <p className="text-sm">{T("Theme", "තේමාව")}: {p.text ? L(p.text) : ""}</p>
                  <p className="text-sm text-muted">{T("Challenge", "අභියෝගය")} {p.challenge}: {L(CHALLENGE[p.challenge])}</p>
                </div>
              );
            })}
          </Card>

          <Card n="6" title={twenty ? T("20 years — past 10 + next 10", "වසර 20 — පසුගිය 10 + ඉදිරි 10") : T("Next 10 years — year by year", "ඉදිරි වසර 10 — වසරින් වසර")}>
            <div className="no-print flex gap-2 text-sm">
              <button type="button" onClick={() => setTwenty(false)} className={`rounded-full px-3 py-1.5 ${!twenty ? "bg-amber-300 text-black" : "bg-white/5"}`}>{T("Next 10", "ඉදිරි 10")}</button>
              <button type="button" onClick={() => setTwenty(true)} className={`rounded-full px-3 py-1.5 ${twenty ? "bg-amber-300 text-black" : "bg-white/5"}`}>{T("20 years (past 10 + next 10)", "වසර 20 (පසුගිය 10 + ඉදිරි 10)")}</button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {r.years.map((y) => (
                <div key={y.year} className={`rounded-xl border px-4 py-3 text-sm ${y.current ? "border-amber-300 bg-amber-300/10" : y.past ? "border-sky-300/30 bg-sky-300/5" : "border-white/10"}`}>
                  <p className="font-semibold text-amber-100">{y.year}–{y.year + 1} · {T("personal year", "පෞද්ගලික වසර")} {y.n}{y.past && <span className="ml-2 text-xs text-sky-200">{T("past", "අතීතය")}</span>}</p>
                  <p className="text-xs text-amber-200/80">📅 {dfmt(y.from)} → {dfmt(y.to)}</p>
                  <p className="mt-1">{si ? y.si : y.en}</p>
                  {y.best.length > 0 && <p className="mt-1 text-xs text-emerald-200">⭐ {T("Best months", "හොඳම මාස")}: {y.best.map(mshort).join(", ")}</p>}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted">{T("Each numerology year runs from one birthday to the next.", "සෑම අංක විද්‍යා වසරක්ම එක් උපන්දිනයක සිට ඊළඟ උපන්දිනය දක්වා ගණන් ගැනේ.")}</p>
          </Card>

          <Card n="7" title={T("Next 12 months — month by month", "ඉදිරි මාස 12 — මාසයෙන් මාසය")}>
            <div className="grid gap-2 sm:grid-cols-3">
              {r.months.map((m) => (
                <div key={m.date.toISOString()} className="rounded-lg border border-white/10 px-3 py-2 text-sm">
                  <b>{mfmt(m.date)}</b> · {m.n}<span className="block text-muted">{L(MONTH_TEXT[m.n])}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card n="8" title={T("How to build merit (pin) for your numbers", "ඔබේ අංක අනුව පින් රැස් කර ගන්නා ආකාරය")}>
            {[...new Set([r.moolanka, r.bhagyanka, ...(r.nameNum ? [r.nameNum] : [])])].map((n) => (
              <p key={n} className="rounded-lg border border-emerald-300/30 bg-emerald-300/5 px-3 py-2">🪷 <b>{n} · {pl(n)}</b> — {L(MERIT[n])}</p>
            ))}
            {r.missing.length > 0 && <p className="text-sm">{T(`For your missing numbers (${r.missing.join(", ")}), also do the merit of ${r.missing.map(pl).join(", ")} once a month to fill the lessons.`, `ඔබට නැති අංක (${r.missing.join(", ")}) සඳහා, මාසයකට වරක් ${r.missing.map(pl).join(", ")} පිනද කරන්න — එවිට කර්ම පාඩම් පිරේ.`)}</p>}
            <p className="text-sm text-muted">{T("Keep the Five Precepts, meditate on Metta daily, and share every merit with all beings.", "පංච ශීලය රකින්න, දිනපතා මෛත්‍රී භාවනා කරන්න, සෑම පිනක්ම සියලු සත්වයන්ට අනුමෝදන් කරන්න.")}</p>
          </Card>
        </div>
      )}
    </div>
  );
}
