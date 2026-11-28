"use client";
import { DAY_SIGNS, TONES, mayanBirth } from "@/lib/mayan/data";

const SIGN_SI = ["කිඹුලා / මානෙල්", "සුළඟ", "රාත්‍රිය / නිවස", "බීජය / බඩ ඉරිඟු", "සර්පයා", "මරණය / පරිවර්තනය", "මුවා", "තරුව / හාවා", "ජලය / පූජාව", "බල්ලා", "වඳුරා / ශිල්පියා", "මාර්ගය / තණකොළ", "බට ගස", "ජගුවර් (කොටියා)", "රාජාලියා", "බකමූණා / ප්‍රඥාව", "පෘථිවිය / භූමිකම්පාව", "ගල් පිහිය / කැඩපත", "කුණාටුව", "සූර්යයා / අධිපති"];
const TONE_SI = ["එකමුතුව — ආරම්භ සහ අරමුණ", "ද්විත්වය — අභියෝග සහ සමබරතාව", "රිද්මය — චලනය සහ සේවය", "මිනුම — ස්ථාවරත්වය සහ හැඩය", "දීප්තිය — බලය සහ නායකත්වය", "සමානාත්මතාව — ගලායාම සහ සංවිධානය", "සමපාත වීම — ආත්ම විමර්ශනය සහ ගුප්ත බව", "අවංකභාවය — සමගිය සහ යුක්තිය", "අභිප්‍රාය — ඉවසීම සහ සම්පූර්ණ කිරීම", "ප්‍රකාශ වීම — ඉටුවීම සහ සාර්ථකත්වය", "විමුක්තිය — අත්හැරීම සහ නිදහස් වීම", "සහයෝගය — අවබෝධය සහ බෙදා ගැනීම", "පැවැත්ම — ඉහළ නැඟීම සහ අවසන් ඉටුවීම"];
const DIR: Record<string, [string, string]> = {
  East: ["East — new beginnings, fresh energy, start projects", "නැගෙනහිර — නව ආරම්භ, නැවුම් ශක්තිය, ව්‍යාපෘති අරඹන්න"],
  North: ["North — wisdom, reflection, learning and planning", "උතුර — ප්‍රඥාව, නැවත සිතීම, ඉගෙනීම සහ සැලසුම්"],
  West: ["West — transformation, endings and inner change", "බටහිර — පරිවර්තනය, අවසාන සහ අභ්‍යන්තර වෙනස"],
  South: ["South — growth, abundance and harvest of effort", "දකුණ — වර්ධනය, සමෘද්ධිය සහ උත්සාහයේ අස්වැන්න"],
};
const DIR_SI: Record<string, string> = { East: "නැගෙනහිර", North: "උතුර", West: "බටහිර", South: "දකුණ" };

/** Tzolk'in day of the Haab' new year (0 Pop) on or before the given date — the Year Bearer. */
function yearBearer(date: Date) {
  for (let i = 0; i < 366; i++) {
    const d = new Date(date.getTime() - i * 86400000);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const b = mayanBirth(iso);
    if (b.haab.startsWith("0 Pop")) return { ...b, date: d };
  }
  return null;
}

export default function MayanYears({ birthDate, si }: { birthDate: string; si: boolean }) {
  const T = (en: string, s: string) => (si ? s : en);
  const now = new Date();
  const [, bm, bd] = birthDate.split("-").map(Number);
  const start = now >= new Date(now.getFullYear(), bm - 1, bd) ? now.getFullYear() : now.getFullYear() - 1;
  const fd = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
  return (
    <section className="fade-up">
      <h2 className="mb-2 font-display text-2xl text-amber-100 md:text-3xl">🗿 {T("Next 10 years — year by year (Maya calendar)", "ඉදිරි වසර 10 — වසරින් වසර (මායා දින දර්ශනය)")}</h2>
      <p className="mb-4 text-sm text-muted">{T("Two Maya methods: ① the Tzolk'in day on your birthday each year (its sign and tone set the year's personal theme); ② the Year Bearer — the Tzolk'in day that begins the Haab' new year (0 Pop), whose direction colours the whole year.", "මායා ක්‍රම දෙකක්: ① සෑම වසරකම ඔබේ උපන්දිනයේ ට්සොල්කින් දිනය (එහි ලකුණ සහ ස්වරය වසරේ පෞද්ගලික තේමාව තීරණය කරයි); ② වසර දරන්නා (Year Bearer) — හාබ් අලුත් අවුරුද්ද (0 Pop) ආරම්භ වන ට්සොල්කින් දිනය; එහි දිශාව මුළු වසරටම බලපායි.")}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {Array.from({ length: 10 }, (_, i) => {
          const y = start + i;
          const bday = new Date(y, bm - 1, bd);
          const b = mayanBirth(`${y}-${String(bm).padStart(2, "0")}-${String(bd).padStart(2, "0")}`);
          const S = DAY_SIGNS[b.sign];
          const yb = yearBearer(bday);
          return (
            <article key={y} className={`glass p-5 ${i === 0 ? "ring-2 ring-amber-300" : ""}`}>
              <p className="font-display text-xl text-amber-100">{y}–{y + 1} {i === 0 && <span className="text-sm text-amber-200">— {T("this year", "මෙම වසර")}</span>}</p>
              <p className="text-xs text-muted">📅 {fd(bday)} → {fd(new Date(y + 1, bm - 1, bd - 1))}</p>
              <p className="mt-2 text-sm"><b>① {S.emoji} {b.tone} {S.name}</b> ({si ? SIGN_SI[b.sign] : S.meaning}) — {T("tone", "ස්වරය")} {b.tone}: {si ? TONE_SI[b.tone - 1] : TONES[b.tone - 1]}.</p>
              {yb && (
                <p className="mt-1 text-sm"><b>② {T("Year Bearer", "වසර දරන්නා")}: {DAY_SIGNS[yb.sign].emoji} {yb.tone} {DAY_SIGNS[yb.sign].name}</b> ({T("from", "සිට")} {fd(yb.date)}) — {T("direction", "දිශාව")} {si ? DIR_SI[DAY_SIGNS[yb.sign].dir] : DAY_SIGNS[yb.sign].dir}: {DIR[DAY_SIGNS[yb.sign].dir][si ? 1 : 0]}.</p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
