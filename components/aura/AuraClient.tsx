"use client";
import { useMemo, useState } from "react";
import PdfButton from "@/components/PdfButton";
import BirthForm from "@/components/BirthForm";
import { planetStrength } from "@/components/PlanetStrength";
import { computeChart } from "@/lib/astro/engine";
import type { PlanetId } from "@/lib/astro/constants";

// Classical planet → chakra and planet → aura colour links
const CHAKRA_PLANET: Record<string, PlanetId> = { root: "Saturn", sacral: "Jupiter", solar: "Mars", heart: "Venus", throat: "Mercury", third: "Moon", crown: "Ketu" };
const PLANET_COLOR: Record<PlanetId, AuraColor> = { Sun: "gold", Moon: "white", Mars: "red", Mercury: "green", Jupiter: "yellow", Venus: "pink", Saturn: "indigo", Rahu: "violet", Ketu: "violet" };
const ELEMENT_COLOR: AuraColor[] = ["red", "green", "yellow", "blue"]; // fire, earth, air, water by sign % 4
import { useLang } from "@/lib/i18n";
import { AURA, BYOSEN_STEPS, CHAKRAS, CLEANSE, QUIZ, SEE_STEPS, birthAura, scoreQuiz, yearAuras, type AuraColor } from "@/lib/aura";

type Tab = "guide" | "auto" | "japan" | "india" | "western" | "result";

export default function AuraClient() {
  const { lang } = useLang();
  const si = lang === "si";
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: [string, string]) => p[si ? 1 : 0];
  const [tab, setTab] = useState<Tab>("guide");
  const [dob, setDob] = useState("");
  const [answers, setAnswers] = useState<(number | null)[]>(QUIZ.map(() => null));
  const [rate, setRate] = useState<Record<string, number[]>>(Object.fromEntries(CHAKRAS.map((c) => [c.id, [0, 0]])));
  const [felt, setFelt] = useState<Record<string, boolean>>({});
  const [seen, setSeen] = useState<AuraColor | "">("");
  const [auto, setAuto] = useState<{ planet: PlanetId; planetColor: AuraColor; lagnaColor: AuraColor; name: string } | null>(null);
  const runAuto = (b: Parameters<typeof computeChart>[0]) => {
    const chart = computeChart(b);
    const ps = planetStrength(chart);
    const sc = Object.fromEntries(ps.map((x) => [x.id, x.score])) as Record<PlanetId, number>;
    // chakra levels from the strength of each chakra's planet (1–5)
    const lv = (id: string) => Math.max(1, Math.min(5, Math.round(1 + (sc[CHAKRA_PLANET[id]] / 100) * 4)));
    setRate(Object.fromEntries(CHAKRAS.map((c) => [c.id, [lv(c.id), lv(c.id)]])));
    setFelt(Object.fromEntries(CHAKRAS.map((c) => [c.id, sc[CHAKRA_PLANET[c.id]] < 40])));
    setDob(b.date);
    const top = [...ps].filter((x) => x.id !== "Rahu" && x.id !== "Ketu").sort((a, b2) => b2.score - a.score)[0].id;
    setAuto({ planet: top, planetColor: PLANET_COLOR[top], lagnaColor: ELEMENT_COLOR[chart.lagna.sign % 4], name: b.name });
    setTab("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const quiz = useMemo(() => scoreQuiz(answers), [answers]);
  const quizDone = answers.filter((a) => a !== null).length;
  const chakra = CHAKRAS.map((c) => { const r = rate[c.id]; const done = r[0] && r[1]; const avg = done ? (r[0] + r[1]) / 2 : 0; return { ...c, avg: felt[c.id] && avg ? Math.max(1, avg - 1) : avg, done }; });
  const chakraDone = chakra.every((c) => c.done);
  const weak = chakra.filter((c) => c.done && c.avg <= 2.5);
  const strong = chakra.filter((c) => c.done && c.avg >= 4);
  const ba = dob ? birthAura(dob) : null;

  // Combined result: votes from each method
  const votes: Record<string, number> = {};
  const vote = (c: AuraColor | undefined, w: number) => { if (c) votes[c] = (votes[c] ?? 0) + w; };
  if (ba) vote(ba.color, 2);
  quiz.slice(0, 2).forEach((q, i) => vote(q.c, i === 0 ? 3 : 1.5));
  if (chakraDone) [...chakra].sort((a, b) => b.avg - a.avg).slice(0, 1).forEach((c) => vote(c.color, 2));
  if (seen) vote(seen, 2);
  if (auto) { vote(auto.planetColor, 3); vote(auto.lagnaColor, 2); }
  const combined = (Object.entries(votes) as [AuraColor, number][]).sort((a, b) => b[1] - a[1]);
  const main = combined[0]?.[0];

  const TABS: [Tab, string, string][] = [["guide", "📘 How to check", "📘 පරීක්ෂා කරන ආකාරය"], ["auto", "⚡ Automatic (no questions)", "⚡ ස්වයංක්‍රීය (ප්‍රශ්න නැත)"], ["japan", "🇯🇵 Japan", "🇯🇵 ජපානය"], ["india", "🇮🇳 India", "🇮🇳 ඉන්දියාව"], ["western", "🌍 Western", "🌍 බටහිර"], ["result", "✨ My aura result", "✨ මගේ ඕරා ප්‍රතිඵලය"]];
  const Swatch = ({ c, size = "h-10 w-10" }: { c: AuraColor; size?: string }) => <span className={`inline-block shrink-0 rounded-full ${size}`} style={{ background: `radial-gradient(circle, ${AURA[c].hex} 0%, ${AURA[c].hex}55 60%, transparent 75%)`, boxShadow: `0 0 24px ${AURA[c].hex}` }} />;
  const Next = ({ to, label }: { to: Tab; label: string }) => <button className="btn-gold mt-6" onClick={() => { setTab(to); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{label} →</button>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 text-center">
        <p className="float text-5xl">🌈</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{T("Aura Reading", "ඕරා කියවීම")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{T("Check your aura the way it is done in Japan, India and the West — no equipment needed, only this computer, your hands and a few minutes.", "ජපානය, ඉන්දියාව සහ බටහිර රටවල කරන ආකාරයට ඔබේ ඕරාව පරීක්ෂා කරන්න — කිසිදු උපකරණයක් අවශ්‍ය නැත, මෙම පරිගණකය, ඔබේ අත් සහ විනාඩි කිහිපයක් පමණයි.")}</p>
      </div>

      <div className="no-print mb-6 flex flex-wrap justify-center gap-2">
        {TABS.map(([id, en, s]) => <button key={id} onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-sm transition ${tab === id ? "bg-amber-300 text-[#1b1236]" : "border border-white/15 hover:border-white/40"}`}>{si ? s : en}</button>)}
      </div>

      {tab === "guide" && (
        <section className="glass space-y-4 p-6 leading-relaxed">
          <h2 className="font-display text-2xl text-amber-100">{T("What is an aura, and how do we check it?", "ඕරාව යනු කුමක්ද, අපි එය පරීක්ෂා කරන්නේ කෙසේද?")}</h2>
          <p>{T("The aura is believed to be a field of light and energy around every person. Its colours are said to show your nature, mood and health of mind.", "ඕරාව යනු සෑම පුද්ගලයෙකු වටාම ඇති ආලෝක සහ ශක්ති ක්ෂේත්‍රයක් ලෙස විශ්වාස කෙරේ. එහි වර්ණ ඔබේ ස්වභාවය, මනෝභාවය සහ මානසික සෞඛ්‍යය පෙන්වන බව කියැවේ.")}</p>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-white/10 p-4"><b>🇯🇵 {T("Japan", "ජපානය")}</b><p className="mt-1 text-sm">{T("Aura cameras (hand sensors) and Reiki's Byosen hand scan. Here: the Byosen scan with your own hands.", "ඕරා කැමරා (අත් සංවේදක) සහ රේකි බියෝසෙන් අත් පරීක්ෂාව. මෙහි: ඔබේම අත්වලින් බියෝසෙන් පරීක්ෂාව.")}</p></div>
            <div className="rounded-xl border border-white/10 p-4"><b>🇮🇳 {T("India", "ඉන්දියාව")}</b><p className="mt-1 text-sm">{T("The seven chakras — each with its own colour. Here: a 14-question chakra check.", "චක්‍ර හත — එක් එක් චක්‍රයට වෙනම වර්ණයක්. මෙහි: ප්‍රශ්න 14ක චක්‍ර පරීක්ෂාව.")}</p></div>
            <div className="rounded-xl border border-white/10 p-4"><b>🌍 {T("Western", "බටහිර")}</b><p className="mt-1 text-sm">{T("Aura-colour reading, birth-date colour and learning to see the aura. Here: a 10-question test and a seeing exercise.", "ඕරා වර්ණ කියවීම, උපන් දින වර්ණය සහ ඕරාව දැකීමට ඉගෙනීම. මෙහි: ප්‍රශ්න 10ක පරීක්ෂණයක් සහ දැකීමේ අභ්‍යාසයක්.")}</p></div>
          </div>
          <div className="rounded-xl border border-amber-300/40 bg-amber-300/10 p-4">
            <p className="font-semibold text-amber-100">⚡ {T("Don't want to answer questions?", "ප්‍රශ්නවලට පිළිතුරු දීමට අවශ්‍ය නැද්ද?")}</p>
            <p className="mt-1 text-sm">{T("Use the Automatic tab: enter only the birth date, time and place — the app fills in every answer from the horoscope.", "ස්වයංක්‍රීය ටැබය භාවිතා කරන්න: උපන් දිනය, වේලාව සහ ස්ථානය පමණක් ඇතුළත් කරන්න — යෙදුම හඳහනෙන් සියලු පිළිතුරු ස්වයංක්‍රීයව පුරවයි.")}</p>
            <button className="btn-gold mt-3" onClick={() => setTab("auto")}>⚡ {T("Automatic aura", "ස්වයංක්‍රීය ඕරාව")} →</button>
          </div>
          <p className="font-semibold text-emerald-200">{T("Or do it yourself — follow the tabs in order: Japan → India → Western → My aura result. Each takes 2–5 minutes.", "ටැබ් අනුපිළිවෙළින් කරන්න: ජපානය → ඉන්දියාව → බටහිර → මගේ ඕරා ප්‍රතිඵලය. එක් එක් එකට විනාඩි 2–5ක් ගත වේ.")}</p>
          <p className="text-xs text-muted">{T("Aura reading is a spiritual and traditional practice, not a medical test. Nothing is saved.", "ඕරා කියවීම අධ්‍යාත්මික සහ සාම්ප්‍රදායික පුරුද්දකි, වෛද්‍ය පරීක්ෂණයක් නොවේ. කිසිවක් සුරකින්නේ නැත.")}</p>
          <Next to="japan" label={T("Start with Japan", "ජපානයෙන් අරඹන්න")} />
        </section>
      )}

      {tab === "auto" && (
        <section className="space-y-4">
          <div className="glass p-6 text-sm leading-relaxed">
            <p className="font-display text-xl text-amber-100">⚡ {T("Automatic aura — from your horoscope", "ස්වයංක්‍රීය ඕරාව — ඔබේ හඳහනෙන්")}</p>
            <p className="mt-2">{T("No questions and no equipment. The app calculates your chart and fills everything in:", "ප්‍රශ්න නැත, උපකරණ නැත. යෙදුම ඔබේ කේන්දරය ගණනය කර සියල්ල පුරවයි:")}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>{T("Each chakra's level from the strength of its planet (Root–Saturn, Sacral–Jupiter, Solar plexus–Mars, Heart–Venus, Throat–Mercury, Third eye–Moon, Crown–Ketu).", "එක් එක් චක්‍රයේ මට්ටම එහි ග්‍රහයාගේ බලයෙන් (මූලාධාර–සෙනසුරු, ස්වාධිෂ්ඨාන–ගුරු, මණිපූර–කුජ, අනාහත–සිකුරු, විශුද්ධ–බුධ, ආඥා–සඳු, සහස්‍රාර–කේතු).")}</li>
              <li>{T("Weak planets mark the places where the Byosen scan would feel blocked energy.", "දුර්වල ග්‍රහයින් බියෝසෙන් පරීක්ෂාවේදී ශක්තිය අවහිර වූ තැන් ලෙස සලකුණු වේ.")}</li>
              <li>{T("Aura colour from your strongest planet, your lagna element and your birth date.", "ඕරා වර්ණය ඔබේ බලවත්ම ග්‍රහයා, ලග්නයේ මූලද්‍රව්‍යය සහ උපන් දිනයෙන්.")}</li>
            </ul>
          </div>
          <BirthForm submitLabel={T("Get my aura automatically", "මගේ ඕරාව ස්වයංක්‍රීයව ලබා ගන්න")} onSubmit={runAuto} />
        </section>
      )}

      {tab === "japan" && (
        <section className="glass p-6">
          <h2 className="font-display text-2xl text-amber-100">🇯🇵 {T("Japan — Reiki Byosen hand scan", "ජපානය — රේකි බියෝසෙන් අත් පරීක්ෂාව")}</h2>
          <p className="mt-1 text-sm text-muted">{T("Japanese aura cameras need hand sensors. Without equipment, Japanese Reiki uses the hands themselves to feel the energy field. Do these steps now:", "ජපන් ඕරා කැමරාවලට අත් සංවේදක අවශ්‍යයි. උපකරණ නැතිව, ජපන් රේකි ක්‍රමය ශක්ති ක්ෂේත්‍රය දැනීමට අත්ම භාවිතා කරයි. මෙම පියවර දැන් කරන්න:")}</p>
          <ol className="mt-4 space-y-2">{BYOSEN_STEPS.map((s, i) => <li key={i} className="flex gap-3 rounded-lg border border-white/10 px-3 py-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-300/20 text-sm">{i + 1}</span><span>{L(s)}</span></li>)}</ol>
          <p className="mt-5 font-semibold text-amber-100">{T("Where did you feel heat, cold, tingling or heaviness? (tick all)", "උණුසුම, සීතල, කිති කැවීම හෝ බර බව දැනුණේ කොතැනද? (සියල්ල සලකුණු කරන්න)")}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {CHAKRAS.map((c) => (
              <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm">
                <input type="checkbox" checked={!!felt[c.id]} onChange={(e) => setFelt({ ...felt, [c.id]: e.target.checked })} className="accent-amber-300" />
                <Swatch c={c.color} size="h-4 w-4" /> {L(c.place)} <span className="text-muted">({L(c.name)})</span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{T("Places you marked are where energy may be blocked — they will be included in the chakra result.", "ඔබ සලකුණු කළ ස්ථාන ශක්තිය අවහිර විය හැකි තැන්ය — ඒවා චක්‍ර ප්‍රතිඵලයට ඇතුළත් වේ.")}</p>
          <Next to="india" label={T("Next: India", "ඊළඟ: ඉන්දියාව")} />
        </section>
      )}

      {tab === "india" && (
        <section className="glass p-6">
          <h2 className="font-display text-2xl text-amber-100">🇮🇳 {T("India — seven chakra check", "ඉන්දියාව — චක්‍ර හතේ පරීක්ෂාව")}</h2>
          <p className="mt-1 text-sm text-muted">{T("For each sentence choose 1 (not true) to 5 (very true).", "සෑම වාක්‍යයක් සඳහාම 1 (සත්‍ය නොවේ) සිට 5 (ඉතා සත්‍යයි) දක්වා තෝරන්න.")}</p>
          <div className="mt-4 space-y-4">
            {CHAKRAS.map((c) => (
              <div key={c.id} className="rounded-xl border border-white/10 p-4">
                <p className="flex items-center gap-2 font-semibold"><Swatch c={c.color} size="h-5 w-5" /> {L(c.name)} · <span className="text-sm text-muted">{L(c.place)}</span></p>
                {c.qs.map((q, qi) => (
                  <div key={qi} className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span>{L(q)}</span>
                    <span className="flex gap-1">{[1, 2, 3, 4, 5].map((v) => (
                      <button key={v} onClick={() => { const r = [...rate[c.id]]; r[qi] = v; setRate({ ...rate, [c.id]: r }); }} className={`h-8 w-8 rounded-full text-sm ${rate[c.id][qi] === v ? "bg-amber-300 text-[#1b1236]" : "border border-white/15"}`}>{v}</button>
                    ))}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          {chakraDone && (
            <div className="mt-5 space-y-2">
              {chakra.map((c) => (
                <div key={c.id} className="flex items-center gap-3 text-sm">
                  <span className="w-40">{L(c.name)}</span>
                  <div className="h-2 flex-1 rounded-full bg-white/10"><div className="h-2 rounded-full" style={{ width: `${(c.avg / 5) * 100}%`, background: AURA[c.color].hex }} /></div>
                  <span className="w-10 text-right">{c.avg.toFixed(1)}</span>
                </div>
              ))}
            </div>
          )}
          <Next to="western" label={T("Next: Western", "ඊළඟ: බටහිර")} />
        </section>
      )}

      {tab === "western" && (
        <section className="glass space-y-6 p-6">
          <h2 className="font-display text-2xl text-amber-100">🌍 {T("Western — aura colour", "බටහිර — ඕරා වර්ණය")}</h2>
          <div>
            <p className="font-semibold text-amber-100">① {T("Birth-date aura colour", "උපන් දින ඕරා වර්ණය")}</p>
            <input type="date" className="input mt-2 max-w-xs" value={dob} onChange={(e) => setDob(e.target.value)} />
            {ba && <p className="mt-2 flex items-center gap-3"><Swatch c={ba.color} /> {T(`Number ${ba.n} → ${AURA[ba.color].name[0]}`, `අංකය ${ba.n} → ${AURA[ba.color].name[1]}`)}: {L(AURA[ba.color].meaning)}</p>}
          </div>
          <div>
            <p className="font-semibold text-amber-100">② {T(`Aura colour test (${quizDone}/${QUIZ.length})`, `ඕරා වර්ණ පරීක්ෂණය (${quizDone}/${QUIZ.length})`)}</p>
            <div className="mt-2 space-y-3">
              {QUIZ.map((q, qi) => (
                <div key={qi} className="rounded-xl border border-white/10 p-3">
                  <p className="text-sm font-semibold">{qi + 1}. {L(q.q)}</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">{q.a.map((a, ai) => (
                    <button key={ai} onClick={() => { const n = [...answers]; n[qi] = ai; setAnswers(n); }} className={`rounded-lg px-3 py-2 text-left text-sm ${answers[qi] === ai ? "bg-amber-300 text-[#1b1236]" : "border border-white/15 hover:border-white/40"}`}>{L(a[0])}</button>
                  ))}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="font-semibold text-amber-100">③ {T("Learn to see your aura (optional)", "ඔබේ ඕරාව දැකීමට ඉගෙන ගන්න (අත්‍යවශ්‍ය නැත)")}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{SEE_STEPS.map((s, i) => <li key={i}>{L(s)}</li>)}</ol>
            <p className="mt-3 text-sm">{T("Colour I saw:", "මා දුටු වර්ණය:")}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {(Object.keys(AURA) as AuraColor[]).map((c) => <button key={c} onClick={() => setSeen(seen === c ? "" : c)} className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs ${seen === c ? "ring-2 ring-amber-300" : "border border-white/15"}`}><Swatch c={c} size="h-3 w-3" /> {L(AURA[c].name)}</button>)}
            </div>
          </div>
          <Next to="result" label={T("See my aura result", "මගේ ඕරා ප්‍රතිඵලය බලන්න")} />
        </section>
      )}

      {tab === "result" && (
        <div id="aura-report" className="space-y-6">
          {!main ? (
            <p className="glass p-6 text-center">{T("Complete at least one tab (Japan, India or Western) to see your aura.", "ඔබේ ඕරාව බැලීමට අවම වශයෙන් එක් ටැබයක් (ජපානය, ඉන්දියාව හෝ බටහිර) සම්පූර්ණ කරන්න.")}</p>
          ) : (
            <>
              <div className="no-print flex justify-end"><PdfButton targetId="aura-report" filename="aura reading" /></div>
              <section className="glass flex flex-col items-center gap-4 p-8 text-center">
                <div className="relative grid h-48 w-48 place-items-center">
                  {combined.slice(0, 3).reverse().map(([c], i, arr) => <span key={c} className="absolute rounded-full" style={{ inset: `${(arr.length - 1 - i) * 14}px`, background: `radial-gradient(circle, ${AURA[c].hex}cc 0%, ${AURA[c].hex}33 65%, transparent 75%)` }} />)}
                  <span className="relative text-5xl">🧘</span>
                </div>
                <h2 className="font-display text-3xl" style={{ color: AURA[main].hex }}>{T(`Your aura: ${AURA[main].name[0]}`, `ඔබේ ඕරාව: ${AURA[main].name[1]}`)}</h2>
                <p className="max-w-xl">{L(AURA[main].meaning)}</p>
                {combined[1] && <p className="text-sm text-muted">{T("Second colour", "දෙවන වර්ණය")}: <b style={{ color: AURA[combined[1][0]].hex }}>{L(AURA[combined[1][0]].name)}</b> — {L(AURA[combined[1][0]].meaning)}</p>}
              </section>
              <section className="glass grid gap-4 p-6 md:grid-cols-3">
                <div><p className="font-semibold text-emerald-200">💪 {T("Strengths", "ශක්තීන්")}</p><p className="text-sm">{L(AURA[main].strength)}</p></div>
                <div><p className="font-semibold text-rose-200">⚠️ {T("Take care of", "සැලකිලිමත් වන්න")}</p><p className="text-sm">{L(AURA[main].care)}</p></div>
                <div><p className="font-semibold text-amber-200">💼 {T("Suitable work", "ගැළපෙන රැකියා")}</p><p className="text-sm">{L(AURA[main].career)}</p></div>
              </section>
              <section className="glass p-6 text-sm">
                <p className="font-semibold text-amber-100">{T("How each method voted", "එක් එක් ක්‍රමය දුන් ප්‍රතිඵලය")}</p>
                <ul className="mt-2 space-y-1">
                  {auto && <li>⚡ {T("From the horoscope", "හඳහනෙන්")}: {T("strongest planet", "බලවත්ම ග්‍රහයා")} {auto.planet} → {L(AURA[auto.planetColor].name)}; {T("lagna element", "ලග්න මූලද්‍රව්‍යය")} → {L(AURA[auto.lagnaColor].name)}</li>}
                  {ba && <li>🌍 {T("Birth date", "උපන් දිනය")}: {L(AURA[ba.color].name)}</li>}
                  {quiz[0] && <li>🌍 {T("Colour test", "වර්ණ පරීක්ෂණය")}: {quiz.slice(0, 3).map((q) => `${L(AURA[q.c].name)} ${q.pct}%`).join(", ")}</li>}
                  {chakraDone && <li>🇮🇳 {T("Strongest chakra", "බලවත්ම චක්‍රය")}: {L([...chakra].sort((a, b) => b.avg - a.avg)[0].name)}</li>}
                  {Object.values(felt).some(Boolean) && <li>🇯🇵 {T("Byosen — energy felt at", "බියෝසෙන් — ශක්තිය දැනුණු තැන්")}: {CHAKRAS.filter((c) => felt[c.id]).map((c) => L(c.place)).join(", ")}</li>}
                  {seen && <li>👁 {T("Colour you saw", "ඔබ දුටු වර්ණය")}: {L(AURA[seen].name)}</li>}
                </ul>
              </section>
              {(weak.length > 0 || strong.length > 0) && (
                <section className="glass p-6">
                  <p className="font-semibold text-amber-100">🇮🇳 {T("Chakra balance", "චක්‍ර සමබරතාව")}</p>
                  {strong.length > 0 && <p className="mt-2 text-sm text-emerald-200">✓ {T("Strong", "බලවත්")}: {strong.map((c) => L(c.name)).join(", ")}</p>}
                  {weak.map((c) => <p key={c.id} className="mt-2 rounded-lg border border-rose-300/30 px-3 py-2 text-sm"><b>{L(c.name)}</b> {T("is weak", "දුර්වලයි")} — {T("mantra", "මන්ත්‍රය")} <b>{c.mantra}</b> × 108; {L(c.fix)}.</p>)}
                </section>
              )}
              {dob && (
                <section className="glass p-6">
                  <p className="font-display text-xl text-amber-100">🔭 {T("Your aura colour for the next 10 years", "ඉදිරි වසර 10 සඳහා ඔබේ ඕරා වර්ණය")}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {yearAuras(dob).map((y) => (
                      <div key={y.year} className="flex items-center gap-3 rounded-lg border border-white/10 px-3 py-2 text-sm">
                        <Swatch c={y.color} size="h-6 w-6" />
                        <span><b>{y.from.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short", day: "numeric" })} → {y.to.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "short", day: "numeric" })}</b> · {L(AURA[y.color].name)} — {L(AURA[y.color].meaning)}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <section className="glass p-6">
                <p className="font-semibold text-amber-100">🧼 {T("How to cleanse and strengthen your aura", "ඔබේ ඕරාව පිරිසිදු කර ශක්තිමත් කරන ආකාරය")}</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{CLEANSE.map((c) => <li key={c[0]}>{L(c)}</li>)}</ol>
              </section>
              <p className="text-center text-xs text-muted">{T("Aura reading is a spiritual practice and not a medical or scientific measurement.", "ඕරා කියවීම අධ්‍යාත්මික පුරුද්දකි; වෛද්‍ය හෝ විද්‍යාත්මක මිනුමක් නොවේ.")}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
