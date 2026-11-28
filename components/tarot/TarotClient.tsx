"use client";
import { useEffect, useMemo, useState } from "react";
import Tx from "@/components/Tx";
import Remedies, { type KarmaPlanet } from "@/components/Remedies";
import PdfButton from "@/components/PdfButton";
import { DECK, ROMAN, SPREADS, SUIT_INFO, fullCardReading, randomReversed, shuffle, type Suit, type TarotCard } from "@/lib/tarot/cards";
import { SPREAD_SI, UI_SI, cardSi, fullCardReadingSi, positionSi, summarySi } from "@/lib/tarot/si";
import { goalReading } from "@/lib/tarot/goal";
import type { PlanetId } from "@/lib/astro/constants";
import { useLang } from "@/lib/i18n";
import { trackEvent } from "@/lib/track";

interface Drawn {
  card: TarotCard;
  reversed: boolean;
}

const SUIT_STYLE: Record<Suit, { from: string; to: string; ink: string }> = {
  Major: { from: "#3b1d7a", to: "#120a33", ink: "#f5dc9b" },
  Wands: { from: "#7a2e12", to: "#2a0d07", ink: "#ffcf8a" },
  Cups: { from: "#123f7a", to: "#071a33", ink: "#a8d8ff" },
  Swords: { from: "#3a4256", to: "#12151f", ink: "#dfe7ff" },
  Pentacles: { from: "#1f5a2e", to: "#0a2412", ink: "#c9f2b0" },
};

export function CardFace({ card, reversed, si = false }: Drawn & { si?: boolean }) {
  const s = SUIT_STYLE[card.suit];
  const name = si ? cardSi(card).name : card.name;
  const top = card.suit === "Major" ? ROMAN[card.number] : si ? name.split(" ").slice(-1)[0] : card.name.split(" ")[0];
  return (
    <div className="flex h-full w-full flex-col items-center justify-between border-2 p-2 text-center" style={{ background: `radial-gradient(circle at 50% 35%, ${s.from}, ${s.to})`, borderColor: s.ink + "99", color: s.ink, borderRadius: "0.9rem", transform: reversed ? "rotate(180deg)" : undefined }}>
      <span className="font-display text-[0.7rem] tracking-widest">{top}</span>
      <div className="relative grid flex-1 place-items-center">
        <div className="absolute inset-2 rounded-full opacity-30" style={{ background: `conic-gradient(from 0deg, transparent, ${s.ink}, transparent 30%)` }} />
        <span className="relative text-4xl drop-shadow-[0_0_12px_currentColor] md:text-5xl">{card.symbol}</span>
      </div>
      <span className="text-[0.62rem] font-semibold leading-tight md:text-[0.7rem]">{name}</span>
    </div>
  );
}

function FlipCard({ drawn, flipped, label, si, onClick }: { drawn: Drawn; flipped: boolean; label: string; si: boolean; onClick?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button onClick={onClick} className={`flip h-44 w-28 md:h-56 md:w-36 ${flipped ? "flipped" : ""}`} aria-label={flipped ? drawn.card.name : "Reveal card"}>
        <div className="flip-inner">
          <div className="flip-face card-back grid place-items-center text-3xl text-amber-200/80">✶</div>
          <div className="flip-face flip-back"><CardFace {...drawn} si={si} /></div>
        </div>
      </button>
      <span className="max-w-36 text-center text-xs text-muted">{si ? label : <Tx>{label}</Tx>}</span>
    </div>
  );
}

const ELEMENT_PLANET: Record<Suit, PlanetId> = { Wands: "Sun", Cups: "Moon", Swords: "Mercury", Pentacles: "Saturn", Major: "Jupiter" };

function Concentrate({ si, question, onDone }: { si: boolean; question: string; onDone: () => void }) {
  const [n, setN] = useState(6);
  useEffect(() => {
    if (n <= 0) { onDone(); return; }
    const id = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(id);
  }, [n, onDone]);
  return (
    <div className="glass fade-up mx-auto my-10 max-w-xl p-8 text-center">
      <div className="relative mx-auto grid h-40 w-40 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-amber-300/20 [animation-duration:3s]" />
        <span className="absolute inset-4 rounded-full border-2 border-amber-300/60 [animation:float_4s_ease-in-out_infinite]" />
        <span className="text-5xl">🧘</span>
      </div>
      <p className="mt-6 font-display text-2xl text-amber-100">{si ? "සිත එක් අරමුණකට යොමු කරන්න" : "Concentrate"}</p>
      <p className="mt-2 text-muted">
        {si
          ? "ඇස් වසා, සෙමින් හුස්ම ගෙන, ඔබේ ප්‍රශ්නය ගැන පමණක් සිතන්න. කාඩ්පත් ඔබේ ශක්තියට ප්‍රතිචාර දක්වයි."
          : "Close your eyes, breathe slowly, and hold only your question in mind. The cards respond to your energy."}
      </p>
      {question && <p className="mt-3 font-display text-lg text-amber-200">“{question}”</p>}
      <p className="mt-4 font-display text-4xl gold-text">{n}</p>
      <button className="mt-3 text-xs text-muted underline" onClick={onDone}>{si ? "මඟ හරින්න" : "Skip"}</button>
    </div>
  );
}

export default function TarotClient() {
  const { t, lang } = useLang();
  const si = lang === "si";
  const [spreadId, setSpreadId] = useState("future");
  const [question, setQuestion] = useState("");
  const [reversals, setReversals] = useState(true);
  const [deck, setDeck] = useState<TarotCard[]>(() => DECK);
  const [drawn, setDrawn] = useState<Drawn[]>([]);
  const [flipped, setFlipped] = useState<boolean[]>([]);
  const [focusing, setFocusing] = useState(false);
  const [shuffling, setShuffling] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  useEffect(() => setDeck(shuffle(DECK)), []);
  const spread = SPREADS.find((s) => s.id === spreadId)!;
  const need = spread.positions.length;
  const complete = drawn.length === need;
  const spreadName = (id: string, en: string) => (si ? SPREAD_SI[id]?.name ?? en : en);
  const pos = (i: number) => (si ? positionSi(spreadId, i, spread.positions[i]) : spread.positions[i]);

  function reset(newSpread?: string) {
    if (newSpread) setSpreadId(newSpread);
    setDrawn([]);
    setFlipped([]);
    setPicked(new Set());
    setDeck(shuffle(DECK));
  }

  function revealAll(n: number) {
    for (let i = 0; i < n; i++) setTimeout(() => setFlipped((f) => { const c = [...f]; c[i] = true; return c; }), 400 + i * 350);
  }

  function shuffleAndDraw() {
    setFocusing(false);
    setShuffling(true);
    setTimeout(() => {
      const d = shuffle(DECK);
      setDeck(d);
      const cards = d.slice(0, need).map((card) => ({ card, reversed: reversals && randomReversed() }));
      setDrawn(cards);
      setFlipped(cards.map(() => false));
      setShuffling(false);
      trackEvent("tarot");
      revealAll(cards.length);
      setTimeout(() => document.getElementById("tarot-spread")?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    }, 1400);
  }

  function drawRandom() {
    setDrawn([]);
    setFlipped([]);
    setPicked(new Set());
    setFocusing(true);
  }

  function pick(card: TarotCard) {
    if (complete || picked.has(card.id)) return;
    const idx = drawn.length;
    const next = [...drawn, { card, reversed: reversals && randomReversed() }];
    setPicked(new Set(picked).add(card.id));
    setDrawn(next);
    setFlipped([...flipped, false]);
    setTimeout(() => setFlipped((f) => { const c = [...f]; c[idx] = true; return c; }), 150);
    if (next.length === need) {
      trackEvent("tarot");
      setTimeout(() => document.getElementById("tarot-spread")?.scrollIntoView({ behavior: "smooth", block: "start" }), 700);
    }
  }

  const allRevealed = complete && flipped.every(Boolean);

  const summary = useMemo(() => {
    if (!complete) return null;
    const majors = drawn.filter((d) => d.card.suit === "Major").length;
    const rev = drawn.filter((d) => d.reversed).length;
    const counts: Partial<Record<Suit, number>> = {};
    drawn.forEach((d) => (counts[d.card.suit] = (counts[d.card.suit] ?? 0) + 1));
    const dominant = (Object.entries(counts) as [Suit, number][]).filter(([s]) => s !== "Major").sort((a, b) => b[1] - a[1])[0]?.[0] as Exclude<Suit, "Major"> | undefined;
    const yes = drawn.reduce((acc, d) => acc + (d.card.yesNo === "Yes" ? (d.reversed ? -0.5 : 1) : d.card.yesNo === "No" ? (d.reversed ? 0.5 : -1) : 0), 0);
    const last = drawn[drawn.length - 1];
    let lines: string[];
    if (si) lines = summarySi(majors, need, dominant, rev, last);
    else {
      lines = [];
      if (majors >= Math.ceil(need / 2)) lines.push(`${majors} Major Arcana cards appear — powerful forces of destiny and karma are at work. These are life lessons, not passing events.`);
      else if (majors > 0) lines.push(`${majors} Major Arcana card${majors > 1 ? "s" : ""} show${majors > 1 ? "" : "s"} where fate plays a strong role; the rest is in your hands.`);
      else lines.push("No Major Arcana — the situation is largely in your own hands; everyday choices decide the outcome.");
      if (dominant) lines.push(`The ${dominant} (${SUIT_INFO[dominant].element}) energy is dominant: the reading centres on ${SUIT_INFO[dominant].theme}.`);
      if (rev) lines.push(`${rev} reversed card${rev > 1 ? "s" : ""} point to blocked or internal energy — areas to work on consciously.`);
      lines.push(`Final message — ${last.card.name}${last.reversed ? " (reversed)" : ""}: ${last.reversed ? last.card.rev : last.card.up}`);
    }
    const karma: KarmaPlanet[] = [];
    const seen = new Set<PlanetId>();
    if (dominant) { karma.push({ id: ELEMENT_PLANET[dominant], reasons: [`${dominant} (${SUIT_INFO[dominant].element}) energy dominates your reading`] }); seen.add(ELEMENT_PLANET[dominant]); }
    drawn.filter((d) => d.reversed).forEach((d) => {
      const pl = ELEMENT_PLANET[d.card.suit];
      if (!seen.has(pl)) { seen.add(pl); karma.push({ id: pl, reasons: [`${d.card.name} appears reversed — ${d.card.keywords.rev.join(", ")}`] }); }
    });
    if (karma.length === 0) karma.push({ id: "Jupiter", reasons: ["blessings and guidance for the path shown by the Major Arcana"] });
    return { lines, yes, karma, goal: goalReading(drawn, spreadId, question, si) };
  }, [complete, drawn, need, si, spreadId, question]);

  useEffect(() => {
    if (!allRevealed || !summary) return;
    try {
      localStorage.setItem("astro.lastTarot", JSON.stringify({ spreadId, yes: summary.yes / Math.max(1, need), date: new Date().toISOString().slice(0, 10) }));
    } catch {}
  }, [allRevealed, summary, spreadId, need]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">🃏</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{t("t.title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">{t("t.sub")}</p>
      </div>

      <div className="no-print grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {SPREADS.map((s) => (
          <button key={s.id} onClick={() => reset(s.id)} className={`glass p-4 text-left transition hover:-translate-y-1 ${spreadId === s.id ? "ring-2 ring-amber-300" : ""}`}>
            <span className="text-2xl">{s.icon}</span>
            <span className="mt-2 block text-sm font-semibold text-amber-100">{si ? spreadName(s.id, s.name) : <Tx>{s.name}</Tx>}</span>
            <span className="block text-xs text-muted">{s.positions.length} {t("t.cards")}</span>
          </button>
        ))}
      </div>

      <div className="glass no-print mt-6 grid gap-4 p-5 md:grid-cols-[1fr_auto_auto] md:items-end">
        <div>
          <label className="label">{t("t.question")}</label>
          <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={si ? "උදා: මට මේ වසරේ විවාහ වෙන්න පුළුවන්ද? / නව රැකියාව ලැබේද?" : "e.g. Will I get married this year? / Will I get the new job?"} />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={reversals} onChange={(e) => setReversals(e.target.checked)} className="accent-amber-300" /> {si ? UI_SI.reversedCards : "Reversed cards"}
        </label>
        <button className="btn-gold" onClick={drawRandom} disabled={shuffling || focusing}>🔀 {t("t.random")} ({need})</button>
      </div>
      <p className="mt-2 text-center text-xs text-muted">{si ? SPREAD_SI[spreadId]?.description ?? spread.description : <Tx>{spread.description}</Tx>}</p>

      {focusing && <Concentrate si={si} question={question} onDone={shuffleAndDraw} />}

      {shuffling && (
        <div className="relative mx-auto my-16 h-56 w-36">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="shuffle-card card-back absolute inset-0 rounded-xl" style={{ animationDelay: `${i * 0.12}s`, zIndex: i }} />
          ))}
          <p className="absolute -bottom-10 w-full text-center text-sm text-amber-200">{si ? UI_SI.shuffling : "Shuffling the deck…"}</p>
        </div>
      )}

      {/* STEP 1 — choose cards from the deck */}
      {!shuffling && !focusing && !complete && (
        <div className="no-print mt-10">
          <div className="sticky top-16 z-20 -mx-4 border-b border-white/10 bg-[#07051a]/90 px-4 py-3 backdrop-blur">
            <p className="text-center text-sm">
              <b className="text-amber-200">{si ? UI_SI.step1 : "Step 1:"}</b> {si ? `🧘 ප්‍රශ්නය ගැන සිතමින් — ${UI_SI.tap}` : "🧘 Think of your question and tap the cards to choose them"} — <b className="text-amber-200">{drawn.length} / {need}</b> {t("t.cards")}
            </p>
            {drawn.length > 0 && (
              <div className="mt-2 flex justify-center gap-2 overflow-x-auto pb-1">
                {drawn.map((d, i) => (
                  <div key={i} className="flex shrink-0 flex-col items-center">
                    <div className="h-20 w-14 fade-up"><CardFace {...d} si={si} /></div>
                    <span className="text-[0.6rem] text-muted">{i + 1}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mx-auto mt-6 flex max-w-6xl flex-wrap justify-center" style={{ perspective: 1200 }}>
            {deck.map((c, i) => (
              <button key={c.id} onClick={() => pick(c)} disabled={picked.has(c.id)} className={`card-back -ml-6 h-24 w-16 rounded-lg transition duration-200 first:ml-0 hover:-translate-y-4 hover:rotate-0 md:h-28 md:w-[4.5rem] ${picked.has(c.id) ? "pointer-events-none opacity-0" : ""}`} style={{ transform: `rotate(${(i % 13) - 6}deg)` }} aria-label="Pick a card" />
            ))}
          </div>
        </div>
      )}

      {/* STEP 2 — the chosen cards in their positions */}
      {!shuffling && drawn.length > 0 && (
        <div id="tarot-spread" className="mt-10 scroll-mt-24">
          <p className="mb-4 text-center text-sm"><b className="text-amber-200">{si ? UI_SI.step2 : "Step 2:"}</b> {si ? UI_SI.chosen : "Your chosen cards"}</p>
          {question && <p className="mb-6 text-center font-display text-xl text-amber-100">“{question}”</p>}
          <div className="flex flex-wrap justify-center gap-5">
            {spread.positions.map((_, i) =>
              drawn[i] ? (
                <FlipCard key={i} si={si} drawn={drawn[i]} flipped={!!flipped[i]} label={`${i + 1}. ${pos(i)}`} onClick={() => setFlipped((f) => { const c = [...f]; c[i] = true; return c; })} />
              ) : (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="grid h-44 w-28 place-items-center rounded-xl border-2 border-dashed border-white/15 text-muted md:h-56 md:w-36">{i + 1}</div>
                  <span className="max-w-36 text-center text-xs text-muted">{pos(i)}</span>
                </div>
              ),
            )}
          </div>
        </div>
      )}

      {/* STEP 3 — the reading, card by card, under the chosen cards */}
      {!shuffling && drawn.some((_, i) => flipped[i]) && (
        <div id="tarot-report" className="mt-14 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-3xl gold-text"><span className="text-base text-amber-200">{si ? UI_SI.step3 : "Step 3 · "}</span>{spreadName(spreadId, spread.name)} — {si ? UI_SI.reading : "Reading"}</h2>
            {allRevealed && (
              <div className="no-print flex gap-2">
                <PdfButton targetId="tarot-report" filename={si ? "ටැරෝ කියවීම" : "tarot reading"} />
                <button className="btn-gold text-sm" onClick={() => reset()}>{t("t.again")}</button>
              </div>
            )}
          </div>
          {question && <p className="font-display text-lg text-amber-100">“{question}”</p>}
          {!complete && <p className="text-sm text-muted">{si ? UI_SI.more(need - drawn.length) : `Choose ${need - drawn.length} more card${need - drawn.length > 1 ? "s" : ""} to complete the reading — each card's meaning appears here as you choose it.`}</p>}

          {allRevealed && summary && (
            <div className="glass border-2 border-amber-300/50 bg-gradient-to-br from-amber-300/10 to-transparent p-6">
              <p className="font-display text-2xl text-amber-100">🎯 {si ? "ඔබේ ඉලක්කය" : "Your Goal"}</p>
              <div className="mt-4 grid gap-5 md:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">{si ? "ඉලක්කය කුමක්ද" : "What is the goal"}</p>
                  <p className="mt-1 text-lg font-semibold">{summary.goal.goal}</p>
                  <p className="mt-3 text-xs uppercase tracking-wider text-muted">{si ? "සාර්ථක වීමේ අවස්ථාව" : "Chance of success"}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-2 flex-1 rounded-full bg-white/10"><div className="h-2 rounded-full bg-amber-300" style={{ width: `${summary.goal.chance}%` }} /></div>
                    <span className="font-semibold text-amber-200">{summary.goal.chance}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">{si ? "ඉලක්කය සපුරා ගන්නේ කෙසේද" : "How to achieve it"}</p>
                  <ol className="mt-1 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
                    {summary.goal.steps.map((s) => <li key={s}>{si ? s : <Tx>{s}</Tx>}</li>)}
                  </ol>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">{si ? "කවදා සපුරා ගනීද" : "When it will be achieved"}</p>
                  <p className="mt-1 font-display text-4xl gold-text">{summary.goal.year}</p>
                  <p className="text-sm">{summary.goal.when}</p>
                  <p className="mt-2 text-xs text-muted">{si ? summary.goal.note : <Tx>{summary.goal.note}</Tx>}</p>
                </div>
              </div>
            </div>
          )}

          {allRevealed && summary && spreadId === "yesno" && (
            <div className="glass p-6 text-center">
              <p className="text-sm text-muted">{si ? UI_SI.answer : "The answer"}</p>
              <p className="font-display text-5xl gold-text">{summary.yes > 0.25 ? (si ? UI_SI.yes : "YES") : summary.yes < -0.25 ? (si ? UI_SI.no : "NO") : si ? UI_SI.maybe : "MAYBE"}</p>
            </div>
          )}
          <div className="space-y-5">
            {drawn.map((d, i) => flipped[i] && (
              <div key={i} className="glass fade-up flex flex-col gap-5 p-5 sm:flex-row">
                <div className="mx-auto h-48 w-32 shrink-0 sm:mx-0"><CardFace {...d} si={si} /></div>
                <div className="flex-1">
                  <p className="text-xs uppercase tracking-wider text-muted">{si ? UI_SI.card : "Card"} {i + 1} · {pos(i)}</p>
                  <p className="text-2xl font-semibold text-amber-100">{si ? cardSi(d.card).name : <span className="font-display">{d.card.name}</span>} {d.reversed && <span className="text-sm text-rose-300">{si ? UI_SI.reversed : "(Reversed)"}</span>}</p>
                  <p className="text-xs text-amber-200/80">{(si ? (d.reversed ? cardSi(d.card).kwRev : cardSi(d.card).kwUp) : d.reversed ? d.card.keywords.rev : d.card.keywords.up).join(" · ")}</p>
                  <div className="mt-3 space-y-2 text-sm leading-relaxed">
                    {si
                      ? fullCardReadingSi(d.card, d.reversed, spread.positions[i], spreadId, i).map((p) => <p key={p}>{p}</p>)
                      : fullCardReading(d.card, d.reversed, spread.positions[i], spreadId).map((p) => <p key={p}><Tx>{p}</Tx></p>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {allRevealed && summary && (
            <>
              <div className="glass p-6">
                <p className="font-display text-xl text-amber-100">{si ? UI_SI.overall : "✨ Overall message"}</p>
                <div className="mt-3 space-y-2 leading-relaxed">
                  {summary.lines.map((l) => <p key={l}>{si ? l : <Tx>{l}</Tx>}</p>)}
                </div>
              </div>
              <Remedies planets={summary.karma} intro="Tarot shows the energies around you; remedies help you work with them. Each suit is linked to a planet — Wands to the Sun, Cups to the Moon, Swords to Mercury, Pentacles to Saturn and the Major Arcana to Jupiter's guidance." />
            </>
          )}
        </div>
      )}
    </div>
  );
}
