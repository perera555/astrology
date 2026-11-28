"use client";
import { advancedTarot, EL_SI, type Element } from "@/lib/tarot/advanced";
import type { TarotCard } from "@/lib/tarot/cards";
import { CardFace } from "./TarotClient";

const EL_ICON: Record<Element, string> = { Fire: "🔥", Water: "💧", Air: "🌬️", Earth: "🌍" };
const EL_COLOR: Record<Element, string> = { Fire: "bg-orange-400", Water: "bg-sky-400", Air: "bg-violet-300", Earth: "bg-emerald-400" };

export default function AdvancedTarot({ drawn, si }: { drawn: { card: TarotCard; reversed: boolean }[]; si: boolean }) {
  const a = advancedTarot(drawn, si);
  const T = (en: string, s: string) => (si ? s : en);
  const H = ({ n, children }: { n: string; children: React.ReactNode }) => (
    <h4 className="flex items-center gap-2 font-display text-lg text-amber-100"><span className="grid h-7 w-7 place-items-center rounded-full border border-amber-300/50 text-sm">{n}</span>{children}</h4>
  );
  return (
    <div className="glass fade-up space-y-8 p-6">
      <div>
        <h3 className="font-display text-2xl gold-text">🔮 {T("Advanced reading — professional techniques", "ගැඹුරු කියවීම — වෘත්තීය ටැරෝ ක්‍රම")}</h3>
        <p className="mt-1 text-sm text-muted">{T("Six classical methods professional readers use, worked out from the exact cards you drew.", "වෘත්තීය ටැරෝ කියන්නන් භාවිතා කරන සම්භාව්‍ය ක්‍රම හයක් — ඔබ ඇදි කාඩ්පත් අනුවම ගණනය කර ඇත.")}</p>
      </div>

      {/* 1 Quintessence */}
      <section className="grid gap-4 md:grid-cols-[120px_1fr] md:items-center">
        <div className="mx-auto h-44 w-28"><CardFace card={a.quint.card} reversed={false} si={si} /></div>
        <div>
          <H n="1">{T("Quintessence — the hidden heart of the reading", "සාරාංශ කාඩ්පත (Quintessence) — කියවීමේ සැඟවුණු හදවත")}</H>
          <p className="mt-2 text-sm text-muted">{T(`Add the numbers of your cards (Major Arcana and 1–10; court cards not counted): total ${a.quint.raw}, reduced to ${a.quint.card.number}.`, `ඔබේ කාඩ්පත්වල අංක එකතු කරන්න (මහා අර්කානා සහ 1–10; රාජ කාඩ්පත් නොගැනේ): එකතුව ${a.quint.raw}, එය ${a.quint.card.number} දක්වා අඩු කළ විට.`)}</p>
          <p className="mt-2 text-lg font-semibold text-amber-100">{a.quint.name}</p>
          <p className="mt-1 leading-relaxed">{a.quint.meaning}</p>
          <p className="mt-1 text-sm text-amber-200/80">{T("This is the lesson or energy that ties all your cards together.", "ඔබේ සියලු කාඩ්පත් එකට බැඳ තබන පාඩම හෝ ශක්තිය මෙයයි.")}</p>
        </div>
      </section>

      {/* 2 Element balance */}
      <section>
        <H n="2">{T("Element balance", "මූලද්‍රව්‍ය සමබරතාව")}</H>
        <div className="mt-3 space-y-2">
          {(Object.keys(a.counts) as Element[]).map((e) => (
            <div key={e} className="flex items-center gap-3 text-sm">
              <span className="w-28">{EL_ICON[e]} {si ? EL_SI[e] : e}</span>
              <div className="h-2 flex-1 rounded-full bg-white/10"><div className={`h-2 rounded-full ${EL_COLOR[e]}`} style={{ width: `${(a.counts[e] / a.total) * 100}%` }} /></div>
              <span className="w-16 text-right text-muted">{a.counts[e]} / {a.total}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">{T("Fire = action & passion · Water = feelings & love · Air = thoughts & communication · Earth = money, work & body. Major Arcana take their element from their astrological sign.", "ගින්න = ක්‍රියාව සහ ආශාව · ජලය = හැඟීම් සහ ආදරය · වාතය = සිතුවිලි සහ සන්නිවේදනය · පෘථිවිය = මුදල්, රැකියාව සහ ශරීරය. මහා අර්කානා කාඩ්පත්වලට මූලද්‍රව්‍යය ලැබෙන්නේ ඒවායේ රාශියෙනි.")}</p>
        {a.missing.map((m) => <p key={m} className="mt-2 rounded-lg bg-rose-400/10 px-3 py-2 text-sm">⚠️ {m}</p>)}
        <p className="mt-2 text-sm">{T(`Major Arcana: ${a.majors} of ${a.total}`, `මහා අර්කානා: ${a.total} න් ${a.majors}`)} — {a.majors / a.total >= 0.5 ? T("destiny and karma lead this matter.", "මෙම කාරණය මෙහෙයවන්නේ ඉරණම සහ කර්මයයි.") : a.majors ? T("fate plays a part, but your choices matter most.", "ඉරණමේ කොටසක් ඇත, නමුත් වැදගත්ම ඔබේ තේරීම්ය.") : T("the result is fully in your hands.", "ප්‍රතිඵලය සම්පූර්ණයෙන්ම ඔබේ අතේ ඇත.")}</p>
      </section>

      {/* 3 Elemental dignities */}
      {a.pairs.length > 0 && (
        <section>
          <H n="3">{T("Elemental dignities — how neighbouring cards affect each other", "මූලද්‍රව්‍ය සම්බන්ධතා — අසල්වැසි කාඩ්පත් එකිනෙකට බලපාන ආකාරය")}</H>
          <ul className="mt-3 space-y-2 text-sm">
            {a.pairs.map((p, i) => (
              <li key={i} className={`rounded-lg border px-3 py-2 ${p.kind === "enemy" ? "border-rose-400/40" : p.kind === "neutral" ? "border-white/10" : "border-emerald-400/40"}`}>
                <b>{p.a}</b> ↔ <b>{p.b}</b>: {p.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 4 Repeated numbers */}
      <section>
        <H n="4">{T("Repeated numbers", "නැවත නැවත එන අංක")}</H>
        {a.repeats.length ? a.repeats.map((r) => <p key={r.n} className="mt-2 text-sm">🔢 {r.text} <span className="text-muted">({r.cards.join(", ")})</span></p>)
          : <p className="mt-2 text-sm text-muted">{T("No number repeats — no single theme dominates.", "කිසිදු අංකයක් නැවත නොඑයි — එක් තේමාවක් පමණක් ආධිපත්‍යය නොදරයි.")}</p>}
      </section>

      {/* 5 Court cards */}
      <section>
        <H n="5">{T("People in the matter (court cards)", "කාරණයට සම්බන්ධ පුද්ගලයින් (රාජ කාඩ්පත්)")}</H>
        {a.people.length ? a.people.map((p, i) => <p key={i} className="mt-2 text-sm">👤 <b>{p.card}</b> — {p.text}</p>)
          : <p className="mt-2 text-sm text-muted">{T("No court cards — no other person plays a big role; it depends on you.", "රාජ කාඩ්පත් නැත — වෙනත් පුද්ගලයෙක් විශාල කාර්යභාරයක් නොකරයි; එය ඔබ මත රඳා පවතී.")}</p>}
      </section>

      {/* 6 Astrology & timing */}
      <section>
        <H n="6">{T("Astrology & timing of each card (Golden Dawn)", "එක් එක් කාඩ්පතේ ජ්‍යොතිෂ සම්බන්ධය සහ කාලය (ගෝල්ඩන් ඩෝන් ක්‍රමය)")}</H>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {a.astro.map((x, i) => (
            <div key={i} className="rounded-lg border border-white/10 px-3 py-2 text-sm">
              <b className="text-amber-100">{x.card}</b> — {x.label}
              {x.when && <span className="block text-xs text-amber-200/80">🗓 {T("Sun passes this sign:", "සූර්යයා මෙම රාශියේ ගමන් කරන කාලය:")} {x.when}</span>}
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">{T("In Golden Dawn tarot, the time the Sun passes a card's sign is a traditional window for that card's event.", "ගෝල්ඩන් ඩෝන් ටැරෝ ක්‍රමයේදී, කාඩ්පතේ රාශිය හරහා සූර්යයා ගමන් කරන කාලය එම සිදුවීමට සම්ප්‍රදායික කාල කවුළුවයි.")}</p>
      </section>
    </div>
  );
}
