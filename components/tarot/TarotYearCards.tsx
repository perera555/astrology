"use client";
import { useState } from "react";
import { DECK, ROMAN } from "@/lib/tarot/cards";
import { cardSi } from "@/lib/tarot/si";

/**
 * Tarot birth cards and year cards (Mary K. Greer, "Who Are You in the Tarot?").
 * Birth: month + day + year → add digits until ≤ 22 (22 = The Fool, 0); a two-digit result
 * also gives its digit-sum card (e.g. 19 → 10 → 1). Year card: month + day + that year.
 */
const digitSum = (n: number) => String(n).split("").reduce((a, b) => a + Number(b), 0);
export function greerChain(total: number): number[] {
  let n = total;
  while (n > 22) n = digitSum(n);
  const chain = [n === 22 ? 0 : n];
  let k = n === 22 ? 0 : n;
  while (k >= 10) { k = digitSum(k); chain.push(k); }
  return chain;
}

export default function TarotYearCards({ si }: { si: boolean }) {
  const T = (en: string, s: string) => (si ? s : en);
  const [dob, setDob] = useState("");
  const [data, setData] = useState<{ birth: number[]; years: { year: number; card: number; current: boolean }[] } | null>(null);
  const major = (n: number) => DECK[n];
  const name = (n: number) => (si ? cardSi(major(n)).name : major(n).name);

  const run = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return;
    const [y, m, d] = dob.split("-").map(Number);
    const now = new Date();
    const cur = now.getMonth() + 1 > m || (now.getMonth() + 1 === m && now.getDate() >= d) ? now.getFullYear() : now.getFullYear() - 1;
    const first = Math.max(y, cur - 10);
    setData({
      birth: greerChain(m + d + y),
      years: Array.from({ length: cur + 10 - first + 1 }, (_, i) => {
        const yr = first + i;
        return { year: yr, card: greerChain(m + d + yr)[0], current: yr === cur };
      }),
    });
  };

  return (
    <section className="glass mt-8 p-6">
      <h2 className="font-display text-2xl text-amber-100">🎴 {T("Your birth cards & year cards (20 years)", "ඔබේ උපන් කාඩ්පත් සහ වසර කාඩ්පත් (වසර 20)")}</h2>
      <p className="mt-1 text-sm text-muted">{T("Mary Greer's method: the Major Arcana card of your soul (birth) and the card that rules each year from one birthday to the next — past 10 and next 10 years.", "මේරි ග්‍රියර් ක්‍රමය: ඔබේ ආත්මයේ (උපන්) ප්‍රධාන කාඩ්පත සහ එක් උපන්දිනයක සිට ඊළඟ උපන්දිනය දක්වා සෑම වසරක්ම පාලනය කරන කාඩ්පත — පසුගිය 10 සහ ඉදිරි 10.")}</p>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <label className="flex flex-col text-sm">{T("Date of birth", "උපන් දිනය")}
          <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-2 py-2" />
        </label>
        <button type="button" onClick={run} className="btn-gold text-sm">{T("Show my cards", "මගේ කාඩ්පත් පෙන්වන්න")}</button>
      </div>
      {data && (
        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-amber-300/30 bg-amber-300/5 p-4">
            <p className="text-sm font-semibold text-amber-200">{T("Birth (soul & personality) cards", "උපන් (ආත්මය සහ පෞරුෂය) කාඩ්පත්")}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {data.birth.map((n) => (
                <div key={n} className="rounded-lg bg-white/5 px-3 py-2 text-sm">
                  <b className="text-amber-100">{ROMAN[n]} · {major(n).symbol} {name(n)}</b>
                  <p className="text-xs text-muted">{si ? cardSi(major(n)).up : major(n).up}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {data.years.map((y) => (
              <div key={y.year} className={`rounded-xl border p-3 text-sm ${y.current ? "border-amber-300 bg-amber-300/10" : y.year < data.years.find((x) => x.current)!.year ? "border-sky-300/30 bg-sky-300/5" : "border-white/10"}`}>
                <p className="font-semibold text-amber-100">{y.year}–{y.year + 1} · {ROMAN[y.card]} {major(y.card).symbol} {name(y.card)}</p>
                <p className="text-xs text-muted">{(si ? cardSi(major(y.card)).kwUp : major(y.card).keywords.up).join(", ")}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
