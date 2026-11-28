"use client";
import { useEffect, useState } from "react";
import Tx from "@/components/Tx";
import { loadSavedBirth } from "@/components/BirthForm";
import { numerology } from "@/lib/astro/prashna";
import { useLang } from "@/lib/i18n";
import { LIFE_PATH_SI, PERSONAL_YEAR_SI } from "@/lib/si/misc";

const STARS: Record<number, number> = { 1: 4, 2: 3, 3: 4, 4: 3, 5: 4, 6: 4, 7: 3, 8: 5, 9: 3 };

/** 10-year forecast for sections without a birth chart — needs only the date of birth. */
export default function TenYearNumerology({ intro }: { intro?: string }) {
  const { lang } = useLang();
  const si = lang === "si";
  const [dob, setDob] = useState("");
  useEffect(() => {
    const s = loadSavedBirth();
    if (s) setDob(s.date);
  }, []);
  const n = dob ? numerology(dob) : null;
  return (
    <section className="fade-up">
      <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">🔭 {si ? "ඉදිරි වසර 10 — වසරින් වසර" : "Next 10 Years — Year by Year"}</h2>
      <p className="mb-4 text-sm text-muted"><Tx>{intro ?? "Add your date of birth to see your year-by-year forecast for the next 10 years (numerology personal years)."}</Tx></p>
      <div className="no-print mb-4 max-w-xs">
        <input type="date" className="input" value={dob} onChange={(e) => setDob(e.target.value)} aria-label="Date of birth" />
      </div>
      {n && (
        <>
          <p className="mb-4 text-sm">{si ? `ජීවන මාර්ග අංකය ${n.life}: ${LIFE_PATH_SI[n.life] ?? n.lifeText}` : <Tx>{`Life-path ${n.life}: ${n.lifeText}`}</Tx>}</p>
          <div className="grid gap-4 md:grid-cols-2">
            {n.years.map((y) => (
              <div key={y.year} className="glass flex gap-4 p-5">
                <div className="text-center">
                  <p className="font-display text-2xl text-amber-100">{y.year}</p>
                  <p className="text-amber-300">{"★".repeat(STARS[y.num])}<span className="text-white/20">{"★".repeat(5 - STARS[y.num])}</span></p>
                </div>
                <p className="text-sm leading-relaxed">{si ? `පුද්ගලික වසර ${y.num}: ${PERSONAL_YEAR_SI[y.num]}` : <Tx>{`Personal year ${y.num}: ${y.text}`}</Tx>}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
