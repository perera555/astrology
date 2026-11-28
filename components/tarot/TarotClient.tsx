"use client";
import { useEffect, useMemo, useState } from "react";
import Tx from "@/components/Tx";
import Remedies, { type KarmaPlanet } from "@/components/Remedies";
import PdfButton from "@/components/PdfButton";
import { DECK, ROMAN, SPREADS, SUIT_INFO, fullCardReading, randomReversed, shuffle, type Suit, type TarotCard } from "@/lib/tarot/cards";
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

export function CardFace({ card, reversed }: Drawn) {
  const s = SUIT_STYLE[card.suit];
  const top = card.suit === "Major" ? ROMAN[card.number] : card.name.split(" ")[0];
  return (
    <div className="flex h-full w-full flex-col items-center justify-between border-2 p-2 text-center" style={{ background: `radial-gradient(circle at 50% 35%, ${s.from}, ${s.to})`, borderColor: s.ink + "99", color: s.ink, borderRadius: "0.9rem", transform: reversed ? "rotate(180deg)" : undefined }}>
      <span className="font-display text-[0.7rem] tracking-widest">{top}</span>
      <div className="relative grid flex-1 place-items-center">
        <div className="absolute inset-2 rounded-full opacity-30" style={{ background: `conic-gradient(from 0deg, transparent, ${s.ink}, transparent 30%)` }} />
        <span className="relative text-4xl drop-shadow-[0_0_12px_currentColor] md:text-5xl">{card.symbol}</span>
      </div>
      <span className="font-display text-[0.62rem] leading-tight md:text-[0.7rem]">{card.name}</span>
    </div>
  );
}

function FlipCard({ drawn, flipped, label, onClick }: { drawn: Drawn; flipped: boolean; label: string; onClick?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button onClick={onClick} className={`flip h-44 w-28 md:h-56 md:w-36 ${flipped ? "flipped" : ""}`} aria-label={flipped ? drawn.card.name : "Reveal card"}>
        <div className="flip-inner">
          <div className="flip-face card-back grid place-items-center text-3xl text-amber-200/80">✶</div>
          <div className="flip-face flip-back"><CardFace {...drawn} /></div>
        </div>
      </button>
      <span className="max-w-36 text-center text-xs text-muted"><Tx>{label}</Tx></span>
    </div>
  );
}

const ELEMENT_PLANET: Record<Suit, PlanetId> = { Wands: "Sun", Cups: "Moon", Swords: "Mercury", Pentacles: "Saturn", Major: "Jupiter" };

export default function TarotClient() {
  const { t } = useLang();
  const [spreadId, setSpreadId] = useState("future");
  const [question, setQuestion] = useState("");
  const [reversals, setReversals] = useState(true);
  const [deck, setDeck] = useState<TarotCard[]>(() => DECK);
  const [drawn, setDrawn] = useState<Drawn[]>([]);
  const [flipped, setFlipped] = useState<boolean[]>([]);
  const [shuffling, setShuffling] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  useEffect(() => setDeck(shuffle(DECK)), []);
  const spread = SPREADS.find((s) => s.id === spreadId)!;
  const need = spread.positions.length;
  const complete = drawn.length === need;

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

  function drawRandom() {
    setShuffling(true);
    setDrawn([]);
    setFlipped([]);
    setPicked(new Set());
    setTimeout(() => {
      const d = shuffle(DECK);
      setDeck(d);
      const cards = d.slice(0, need).map((card) => ({ card, reversed: reversals && randomReversed() }));
      setDrawn(cards);
      setFlipped(cards.map(() => false));
      setShuffling(false);
      trackEvent("tarot");
      revealAll(cards.length);
    }, 1400);
  }

  function pick(card: TarotCard) {
    if (complete || picked.has(card.id)) return;
    const next = [...drawn, { card, reversed: reversals && randomReversed() }];
    setPicked(new Set(picked).add(card.id));
    setDrawn(next);
    setFlipped([...flipped, false]);
    if (next.length === need) {
      trackEvent("tarot");
      revealAll(next.length);
    }
  }

  const allRevealed = complete && flipped.every(Boolean);

  const summary = useMemo(() => {
    if (!complete) return null;
    const majors = drawn.filter((d) => d.card.suit === "Major").length;
    const rev = drawn.filter((d) => d.reversed).length;
    const counts: Partial<Record<Suit, number>> = {};
    drawn.forEach((d) => (counts[d.card.suit] = (counts[d.card.suit] ?? 0) + 1));
    const dominant = (Object.entries(counts) as [Suit, number][]).filter(([s]) => s !== "Major").sort((a, b) => b[1] - a[1])[0]?.[0];
    const yes = drawn.reduce((acc, d) => acc + (d.card.yesNo === "Yes" ? (d.reversed ? -0.5 : 1) : d.card.yesNo === "No" ? (d.reversed ? 0.5 : -1) : 0), 0);
    const lines: string[] = [];
    if (majors >= Math.ceil(need / 2)) lines.push(`${majors} Major Arcana cards appear — powerful forces of destiny and karma are at work. These are life lessons, not passing events.`);
    else if (majors > 0) lines.push(`${majors} Major Arcana card${majors > 1 ? "s" : ""} show${majors > 1 ? "" : "s"} where fate plays a strong role; the rest is in your hands.`);
    else lines.push("No Major Arcana — the situation is largely in your own hands; everyday choices decide the outcome.");
    if (dominant) lines.push(`The ${dominant} (${SUIT_INFO[dominant as Exclude<Suit, "Major">].element}) energy is dominant: the reading centres on ${SUIT_INFO[dominant as Exclude<Suit, "Major">].theme}.`);
    if (rev) lines.push(`${rev} reversed card${rev > 1 ? "s" : ""} point to blocked or internal energy — areas to work on consciously.`);
    const last = drawn[drawn.length - 1];
    lines.push(`Final message — ${last.card.name}${last.reversed ? " (reversed)" : ""}: ${last.reversed ? last.card.rev : last.card.up}`);
    const karma: KarmaPlanet[] = [];
    const seen = new Set<PlanetId>();
    if (dominant) { karma.push({ id: ELEMENT_PLANET[dominant], reasons: [`${dominant} (${SUIT_INFO[dominant as Exclude<Suit, "Major">].element}) energy dominates your reading`] }); seen.add(ELEMENT_PLANET[dominant]); }
    drawn.filter((d) => d.reversed).forEach((d) => {
      const pl = ELEMENT_PLANET[d.card.suit];
      if (!seen.has(pl)) { seen.add(pl); karma.push({ id: pl, reasons: [`${d.card.name} appears reversed — ${d.card.keywords.rev.join(", ")}`] }); }
    });
    if (karma.length === 0) karma.push({ id: "Jupiter", reasons: ["blessings and guidance for the path shown by the Major Arcana"] });
    return { lines, yes, karma };
  }, [complete, drawn, need]);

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
            <span className="mt-2 block text-sm font-semibold text-amber-100"><Tx>{s.name}</Tx></span>
            <span className="block text-xs text-muted">{s.positions.length} {t("t.cards")}</span>
          </button>
        ))}
      </div>

      <div className="glass no-print mt-6 grid gap-4 p-5 md:grid-cols-[1fr_auto_auto] md:items-end">
        <div>
          <label className="label">{t("t.question")}</label>
          <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. Will I get married this year? / Will I get the new job?" />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={reversals} onChange={(e) => setReversals(e.target.checked)} className="accent-amber-300" /> Reversed cards
        </label>
        <button className="btn-gold" onClick={drawRandom} disabled={shuffling}>🔀 {t("t.random")} ({need})</button>
      </div>
      <p className="mt-2 text-center text-xs text-muted"><Tx>{spread.description}</Tx></p>

      {shuffling && (
        <div className="relative mx-auto my-16 h-56 w-36">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="shuffle-card card-back absolute inset-0 rounded-xl" style={{ animationDelay: `${i * 0.12}s`, zIndex: i }} />
          ))}
          <p className="absolute -bottom-10 w-full text-center text-sm text-amber-200">Shuffling the deck…</p>
        </div>
      )}

      {!shuffling && drawn.length > 0 && (
        <div className="mt-10">
          {question && <p className="mb-6 text-center font-display text-xl text-amber-100">“{question}”</p>}
          <div className="flex flex-wrap justify-center gap-5">
            {spread.positions.map((pos, i) =>
              drawn[i] ? (
                <FlipCard key={i} drawn={drawn[i]} flipped={!!flipped[i]} label={`${i + 1}. ${pos}`} onClick={() => setFlipped((f) => { const c = [...f]; c[i] = true; return c; })} />
              ) : (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="grid h-44 w-28 place-items-center rounded-xl border-2 border-dashed border-white/15 text-muted md:h-56 md:w-36">{i + 1}</div>
                  <span className="max-w-36 text-center text-xs text-muted"><Tx>{pos}</Tx></span>
                </div>
              ),
            )}
          </div>
        </div>
      )}

      {!shuffling && !complete && (
        <div className="no-print mt-12">
          <p className="mb-4 text-center text-sm text-muted">
            {t("t.pick")} — {drawn.length}/{need}
          </p>
          <div className="mx-auto flex max-w-6xl flex-wrap justify-center" style={{ perspective: 1200 }}>
            {deck.map((c, i) => (
              <button key={c.id} onClick={() => pick(c)} disabled={picked.has(c.id)} className={`card-back -ml-6 h-24 w-16 rounded-lg transition duration-200 first:ml-0 hover:-translate-y-4 hover:rotate-0 md:h-28 md:w-[4.5rem] ${picked.has(c.id) ? "opacity-0" : ""}`} style={{ transform: `rotate(${(i % 13) - 6}deg)` }} aria-label="Pick a card" />
            ))}
          </div>
        </div>
      )}

      {allRevealed && summary && (
        <div id="tarot-report" className="mt-14 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-3xl gold-text"><Tx>{spread.name}</Tx> — Reading</h2>
            <div className="no-print flex gap-2">
              <PdfButton targetId="tarot-report" filename="tarot reading" />
              <button className="btn-ghost text-sm" onClick={() => window.print()}>🖨 {t("print")}</button>
              <button className="btn-gold text-sm" onClick={() => reset()}>{t("t.again")}</button>
            </div>
          </div>
          {spreadId === "yesno" && (
            <div className="glass p-6 text-center">
              <p className="text-sm text-muted">The answer</p>
              <p className="font-display text-5xl gold-text">{summary.yes > 0.25 ? "YES" : summary.yes < -0.25 ? "NO" : "MAYBE"}</p>
            </div>
          )}
          <div className="space-y-5">
            {drawn.map((d, i) => (
              <div key={i} className="glass fade-up flex flex-col gap-5 p-5 sm:flex-row">
                <div className="mx-auto h-48 w-32 shrink-0 sm:mx-0"><CardFace {...d} /></div>
                <div className="flex-1">
                  <p className="text-xs uppercase tracking-wider text-muted">Card {i + 1} · <Tx>{spread.positions[i]}</Tx></p>
                  <p className="font-display text-2xl text-amber-100">{d.card.name} {d.reversed && <span className="text-sm text-rose-300">(Reversed)</span>}</p>
                  <p className="text-xs text-amber-200/80">{(d.reversed ? d.card.keywords.rev : d.card.keywords.up).join(" · ")}</p>
                  <div className="mt-3 space-y-2 text-sm leading-relaxed">
                    {fullCardReading(d.card, d.reversed, spread.positions[i], spreadId).map((p) => <p key={p}><Tx>{p}</Tx></p>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="glass p-6">
            <p className="font-display text-xl text-amber-100">✨ Overall message</p>
            <div className="mt-3 space-y-2 leading-relaxed">
              {summary.lines.map((l) => <p key={l}><Tx>{l}</Tx></p>)}
            </div>
          </div>
          <Remedies planets={summary.karma} intro="Tarot shows the energies around you; remedies help you work with them. Each suit is linked to a planet — Wands to the Sun, Cups to the Moon, Swords to Mercury, Pentacles to Saturn and the Major Arcana to Jupiter's guidance." />
        </div>
      )}
    </div>
  );
}
