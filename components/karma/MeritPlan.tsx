"use client";
import * as Astronomy from "astronomy-engine";
import { PLANETS, type PlanetId } from "@/lib/astro/constants";

type T2 = [string, string];
const DAY: Partial<Record<PlanetId, T2>> = { Sun: ["Sunday", "ඉරිදා"], Moon: ["Monday", "සඳුදා"], Mars: ["Tuesday", "අඟහරුවාදා"], Mercury: ["Wednesday", "බදාදා"], Jupiter: ["Thursday", "බ්‍රහස්පතින්දා"], Venus: ["Friday", "සිකුරාදා"], Saturn: ["Saturday", "සෙනසුරාදා"] };
// Merit act that suits each planet (what to give / whom to serve)
const ACT: Partial<Record<PlanetId, T2>> = {
  Sun: ["light lamps at the temple, help your father, give wheat/red flowers, support a government school or hospital", "විහාරයේ පහන් දල්වන්න, පියාට උදව් කරන්න, තිරිඟු/රතු මල් පූජා කරන්න, රජයේ පාසලකට හෝ රෝහලකට උදව් කරන්න"],
  Moon: ["give milk rice and water, care for your mother and elderly women, set up a drinking-water stand (pan pandala)", "කිරිබත් සහ පැන් දන් දෙන්න, මව සහ වැඩිහිටි කාන්තාවන් රැකබලා ගන්න, පැන් පන්දලක් සාදන්න"],
  Mars: ["give blood, donate red lentils, help soldiers, police or brothers, care for land and trees", "ලේ දන් දෙන්න, රතු පරිප්පු දන් දෙන්න, හමුදා/පොලිස් හෝ සහෝදරයන්ට උදව් කරන්න, ඉඩම් සහ ගස් රැකබලා ගන්න"],
  Mercury: ["give books, pens and school items to children, teach someone for free, speak only truth", "ළමුන්ට පොත්, පෑන් සහ පාසල් උපකරණ දෙන්න, කෙනෙකුට නොමිලේ උගන්වන්න, සත්‍යය පමණක් කියන්න"],
  Jupiter: ["offer dana to monks, give yellow flowers and Dhamma books, support a Daham pasala, honour teachers", "භික්ෂූන් වහන්සේලාට දානය, කහ මල් සහ ධර්ම පොත් පූජා කරන්න, දහම් පාසලකට උදව් කරන්න, ගුරුවරුන්ට ගෞරව කරන්න"],
  Venus: ["offer white flowers, perfume and robes, help a poor girl's wedding or a woman in need, keep the 3rd precept", "සුදු මල්, සුවඳ සහ සිවුරු පූජා කරන්න, දුප්පත් දැරියකගේ විවාහයට හෝ අසරණ කාන්තාවකට උදව් කරන්න, තුන්වන සිල් පදය රකින්න"],
  Saturn: ["feed the poor, disabled and elderly, give sesame (thala) and black cloth, clean a temple or hospital", "දුප්පතුන්, ආබාධිතයන් සහ වැඩිහිටියන්ට ආහාර දෙන්න, තල සහ කළු රෙදි දන් දෙන්න, විහාරයක් හෝ රෝහලක් පිරිසිදු කරන්න"],
};
// Dasa Punya Kriya Vastu — the ten meritorious deeds (Buddhist)
const TEN: [T2, T2][] = [
  [["Dana (giving)", "දාන"], ["Give with a clear, happy mind — before, during and after giving.", "දීමට පෙර, දෙන විට සහ දුන් පසුත් පැහැදුණු සිතින් දෙන්න."]],
  [["Sila (virtue)", "සීල"], ["Keep the Five Precepts daily; Ata Sil on Poya days.", "දිනපතා පංච ශීලය; පොහොය දිනවල අට සිල්."]],
  [["Bhavana (meditation)", "භාවනා"], ["Metta and Anapanasati — even 10 minutes a day.", "මෛත්‍රී සහ ආනාපානසති — දිනකට විනාඩි 10ක් වුවද."]],
  [["Apachayana (respect)", "අපචායන"], ["Worship parents, elders, teachers and monks.", "දෙමාපියන්, වැඩිහිටියන්, ගුරුවරුන් සහ භික්ෂූන්ට වැඳ ගෞරව කරන්න."]],
  [["Veyyavacca (service)", "වෙය්‍යාවච්ච"], ["Serve with your body — temple shramadana, helping the sick.", "ශරීරයෙන් සේවය — විහාර ශ්‍රමදානය, රෝගීන්ට උදව්."]],
  [["Pattidana (sharing merit)", "පත්තිදාන"], ["Share every merit with departed relatives and all beings.", "සෑම පිනක්ම මියගිය ඥාතීන්ට සහ සියලු සත්වයන්ට අනුමෝදන් කරන්න."]],
  [["Pattanumodana (rejoicing)", "පත්තානුමෝදනා"], ["Rejoice in others' good deeds: say “Sadhu!” sincerely.", "අනුන්ගේ කුසල් දැක සතුටු වී අවංකව “සාධු!” කියන්න."]],
  [["Dhamma savana (listening)", "ධර්ම ශ්‍රවණ"], ["Listen to a Dhamma talk every week.", "සතියකට වරක් ධර්ම දේශනාවකට සවන් දෙන්න."]],
  [["Dhamma desana (teaching)", "ධර්ම දේශනා"], ["Share the Dhamma you know with family and children.", "ඔබ දන්නා ධර්මය පවුලට සහ දරුවන්ට කියා දෙන්න."]],
  [["Ditthujukamma (right view)", "දිට්ඨිජුකම්ම"], ["Believe in karma and its results — this protects all other merit.", "කර්මය සහ කර්ම ඵලය විශ්වාස කරන්න — මෙය අනෙක් සියලු පින් ආරක්ෂා කරයි."]],
];

function nextPoyas(n: number) {
  const out: Date[] = [];
  let t = new Date();
  for (let i = 0; i < n; i++) {
    const f = Astronomy.SearchMoonPhase(180, t, 40);
    if (!f) break;
    out.push(f.date);
    t = new Date(f.date.getTime() + 86400000);
  }
  return out;
}

export default function MeritPlan({ lord5, lord9, weak, si }: { lord5: PlanetId; lord9: PlanetId; weak: PlanetId[]; si: boolean }) {
  const T = (en: string, s: string) => (si ? s : en);
  const L = (p: T2) => p[si ? 1 : 0];
  const pl = (id: PlanetId) => (si ? PLANETS[id].sinhala : id);
  const lords = [...new Set([lord9, lord5, ...weak])].filter((x) => ACT[x]).slice(0, 4);
  const poyas = nextPoyas(6);
  const fmt = (d: Date) => d.toLocaleDateString(si ? "si-LK" : "en-GB", { timeZone: "Asia/Colombo", weekday: "short", year: "numeric", month: "long", day: "numeric" });
  return (
    <section className="glass fade-up p-6">
      <h3 className="flex items-center gap-3 font-display text-xl text-amber-100"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-amber-300/50 text-base">🪷</span>{T("How to make your merit (pin) stronger", "පින බලවත් කිරීමට කළ යුතු දේ")}</h3>

      <p className="mt-4 font-semibold text-emerald-200">{T("A · Your personal merit plan (from your chart)", "අ · ඔබේ පුද්ගලික පින් සැලැස්ම (ඔබේ හඳහන අනුව)")}</p>
      <p className="text-sm text-muted">{T(`Merit is ruled by the 9th house (lord ${lord9}) and 5th house (lord ${lord5}). Acts on their days give the strongest result for you.`, `පින පාලනය කරන්නේ 9 වන භාවය (අධිපති ${pl(lord9)}) සහ 5 වන භාවය (අධිපති ${pl(lord5)}). ඔවුන්ගේ දිනවල කරන කුසල් ඔබට වඩාත්ම බලවත් ප්‍රතිඵල දෙයි.`)}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {lords.map((p) => (
          <div key={p} className="rounded-xl border border-emerald-300/30 bg-emerald-300/5 p-4 text-sm">
            <p className="font-semibold" style={{ color: PLANETS[p].color }}>{pl(p)} · {L(DAY[p]!)} {p === lord9 ? T("(9th lord — fortune)", "(9 වන අධිපති — භාග්‍යය)") : p === lord5 ? T("(5th lord — past merit)", "(5 වන අධිපති — පූර්ව පුණ්‍ය)") : T("(weak planet — repair)", "(දුර්වල ග්‍රහයා — යථා තත්ත්වයට)")}</p>
            <p className="mt-1">{L(ACT[p]!)}.</p>
          </div>
        ))}
      </div>

      <p className="mt-5 font-semibold text-emerald-200">{T("B · Coming Poya days (strongest days for merit)", "ආ · ඉදිරි පොහොය දින (පින් සඳහා වඩාත් බලවත් දින)")}</p>
      <div className="mt-2 flex flex-wrap gap-2 text-sm">{poyas.map((d) => <span key={d.toISOString()} className="rounded-lg border border-amber-300/30 px-3 py-1">🌕 {fmt(d)}</span>)}</div>
      <p className="mt-1 text-xs text-muted">{T("Exact full-moon dates (Sri Lanka time). The official Poya day can be one day before when the full moon falls early in the morning.", "නිශ්චිත පුර පසළොස්වක දින (ශ්‍රී ලංකා වේලාව). පුන් සඳ උදෑසනම යෙදෙන විට නිල පොහොය දිනය එක් දිනක් කලින් විය හැක.")}</p>

      <p className="mt-5 font-semibold text-emerald-200">{T("C · The ten meritorious deeds (Dasa Punya Kriya)", "ඇ · දස පුණ්‍ය ක්‍රියා")}</p>
      <ol className="mt-2 grid gap-2 sm:grid-cols-2">
        {TEN.map(([n, d], i) => (
          <li key={n[0]} className="rounded-lg border border-white/10 px-3 py-2 text-sm"><b>{i + 1}. {L(n)}</b> — {L(d)}</li>
        ))}
      </ol>

      <p className="mt-5 font-semibold text-emerald-200">{T("D · Make the merit powerful", "ඈ · පින බලවත් කරගන්නා ආකාරය")}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        <li>{T("Give to the virtuous (Sangha) and to those in real need — the field decides the fruit.", "සිල්වතුන්ට (සංඝයා) සහ සැබෑ අවශ්‍යතා ඇති අයට දෙන්න — කෙත අනුව ඵලය තීරණය වේ.")}</li>
        <li>{T("Give what you earned honestly, with your own hands, with respect.", "අවංකව උපයාගත් දෙය, ඔබේම අතින්, ගෞරවයෙන් දෙන්න.")}</li>
        <li>{T("Remember the good deed later and rejoice — this multiplies it.", "පසුවද කළ කුසල සිහිකර සතුටු වන්න — එය පින වැඩි කරයි.")}</li>
        <li>{T("Make a wish (prarthana) for Nibbana and for all beings' happiness after every merit.", "සෑම පිනකින් පසුම නිර්වාණය සහ සියලු සත්වයන්ගේ සුවය පතන්න.")}</li>
      </ul>
    </section>
  );
}
