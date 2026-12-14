"use client";
import { useMemo, useState } from "react";
import BirthForm from "@/components/BirthForm";
import PdfButton from "@/components/PdfButton";
import ZiweiChartSvg from "@/components/ziwei/ZiweiChartSvg";
import { STEM_ZH, BRANCH_ZH } from "@/lib/eastern/lunar";
import type { BirthInput } from "@/lib/astro/engine";
import { annualView, CHANGSHENG, HUA, JU_NAME, PALACES, STARS, STAR_TEXT, ziweiChart } from "@/lib/ziwei/engine";
import { useLang } from "@/lib/i18n";
import SystemReading from "@/components/SystemReading";
import { ziweiReading } from "@/lib/readings/ziwei";

const ANIMAL_CN = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
// Vietnamese zodiac: Buffalo instead of Ox, Cat instead of Rabbit.
const ANIMAL_VN = ["Tý (Chuột)", "Sửu (Trâu)", "Dần (Hổ)", "Mão (Mèo)", "Thìn (Rồng)", "Tỵ (Rắn)", "Ngọ (Ngựa)", "Mùi (Dê)", "Thân (Khỉ)", "Dậu (Gà)", "Tuất (Chó)", "Hợi (Lợn)"];
const CAN_VN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const HUA_CLASS = ["text-emerald-300", "text-sky-300", "text-violet-300", "text-rose-300"];

export default function ZiweiClient({ variant }: { variant: "cn" | "vn" }) {
  const { lang } = useLang();
  const si = lang === "si";
  const vn = variant === "vn";
  const T = (en: string, s: string) => (si ? s : en);
  const [input, setInput] = useState<BirthInput | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const c = useMemo(() => (input ? ziweiChart(input, vn ? "VN" : "CN") : null), [input, vn]);
  const yv = useMemo(() => (c && year ? annualView(c, year) : null), [c, year]);
  const reading = useMemo(() => (c ? ziweiReading(c, variant, new Date().getFullYear()) : null), [c, variant]);
  const starName = (id: string) => (vn ? `${STARS[id].vi}` : `${STARS[id].zh} ${STARS[id].py}`) + ` (${STARS[id].en})`;
  const palName = (i: number) => `${vn ? PALACES[i].vi : PALACES[i].zh} — ${si ? PALACES[i].si : PALACES[i].en}`;
  const yearLabel = (y: number, s: number, b: number) => (vn ? `${CAN_VN[s]} ${ANIMAL_VN[b]}` : `${STEM_ZH[s]}${BRANCH_ZH[b]} ${ANIMAL_CN[b]}`) + ` ${y}`;

  const start = (b: BirthInput) => { setInput(b); setYear(new Date().getFullYear()); setSel(null); };
  const ming = c ? c.palaces[c.ming] : null;
  const detail = c && sel !== null ? c.palaces[sel] : ming;
  const prefix = vn ? "tuvi" : "ziwei";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="float text-5xl">{vn ? "🇻🇳" : "🟣"}</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">
          {vn ? T("Tử Vi Đẩu Số — Vietnamese Purple Star", "ටූ වී — වියට්නාම දම් තරු ජ්‍යොතිෂය") : T("Zi Wei Dou Shu — Purple Star Astrology", "සි වෙයි දෝ ෂූ — දම් තරු ජ්‍යොතිෂය")}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">
          {vn
            ? T("The Vietnamese form of the Purple Star system: a 12-palace chart from the Vietnamese lunar calendar (UTC+7), with Vietnamese star names, the Cat and Buffalo zodiac and the Tràng Sinh cycle.", "වියට්නාම චන්ද්‍ර දින දර්ශනයෙන් (UTC+7) සාදන භාව 12 ක කේන්දරය — වියට්නාම තරු නම්, බළලා සහ මීහරකා සහිත රාශි චක්‍රය.")
            : T("The Chinese 'emperor star' system: 14 major stars and helpers are placed in 12 palaces from your lunar birth date and hour. Shows the Four Transformations, 10-year decades and the annual palace.", "චීන 'අධිරාජ තරු' ක්‍රමය: චන්ද්‍ර උපන් දිනය හා පැයෙන් ප්‍රධාන තරු 14 ක් භාව 12 ක තබයි. සිව් පරිවර්තන, අවුරුදු 10 දශක සහ වාර්ෂික භාවය.")}
        </p>
      </div>

      {!c && <BirthForm storageKey={`astro.${prefix}`} submitLabel={T("Cast the chart", "කේන්දරය සාදන්න")} onSubmit={start} />}

      {c && input && ming && year && yv && (
        <div id={`${prefix}-report`} className="space-y-8">
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl text-amber-100">{input.name}</h2>
              <p className="text-sm text-muted">
                {T("Lunar birth date", "චන්ද්‍ර උපන් දිනය")}: <b className="text-amber-100">{yearLabel(c.lunar.year, c.yStem, c.yBranch)}</b>, {T("month", "මාසය")} {c.lunar.month}{c.lunar.leap ? T(" (leap)", " (අධික)") : ""}, {T("day", "දිනය")} {c.lunar.day} · {T("hour", "පැය")} {BRANCH_ZH[c.hour]}
              </p>
              {c.dayShifted && <p className="text-xs text-amber-300">{T("Born after 23:00 — the Zi hour starts the next day, so the next lunar day is used.", "රාත්‍රී 11 න් පසු උපත — සී පැය ඊළඟ දිනය අරඹයි, එබැවින් ඊළඟ චන්ද්‍ර දිනය භාවිතා වේ.")}</p>}
              {c.lunar.leap && <p className="text-xs text-amber-300">{T(`Leap month: days 1–15 are read as month ${c.lunar.month}, days 16+ as the next month (chart month ${c.chartMonth}).`, `අධික මාසය: දින 1–15 මාසය ${c.lunar.month} ලෙස, 16+ ඊළඟ මාසය ලෙස (කේන්දර මාසය ${c.chartMonth}).`)}</p>}
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <PdfButton targetId={`${prefix}-report`} filename={`${input.name} ${vn ? "tu vi" : "zi wei"}`} />
              <button type="button" onClick={() => { setInput(null); setYear(null); }} className="btn-ghost text-sm">{T("New", "නව")}</button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="glass p-3">
              <ZiweiChartSvg
                c={c}
                variant={variant}
                title={vn ? "Lá số Tử Vi" : "Zi Wei chart"}
                center={[input.name, yearLabel(c.lunar.year, c.yStem, c.yBranch), `${vn ? "Tháng" : "月"} ${c.lunar.month}${c.lunar.leap ? "*" : ""} · ${vn ? "Ngày" : "日"} ${c.lunar.day} · ${BRANCH_ZH[c.hour]}`, `${input.gender === "female" ? (vn ? "Nữ" : "女") : (vn ? "Nam" : "男")} · ${c.forward ? (vn ? "thuận" : "順行") : (vn ? "nghịch" : "逆行")}`]}
                highlight={yv.branch}
                selected={sel}
                onSelect={(b) => setSel(sel === b ? null : b)}
              />
              <p className="mt-2 text-center text-xs text-muted">{T("Tap a palace for details. Gold border = Life palace; violet = this year's palace.", "විස්තර සඳහා භාවයක් ඔබන්න. රන් රාමුව = ජීවිත භාවය; දම් = මේ වසරේ භාවය.")}</p>
            </div>

            <div className="space-y-4">
              <div className="glass space-y-1 p-5 text-sm">
                <p><b>{T("Life palace", "ජීවිත භාවය")}:</b> {STEM_ZH[ming.stem]}{BRANCH_ZH[ming.branch]}</p>
                <p><b>{T("Body palace", "ශරීර භාවය")}:</b> {BRANCH_ZH[c.shen]} — {palName(c.palaces[c.shen].name)}</p>
                <p><b>{T("Element bureau", "මූලද්‍රව්‍ය කාණ්ඩය")}:</b> {vn ? JU_NAME[c.ju].vi : JU_NAME[c.ju].zh} ({JU_NAME[c.ju].en}) — {T(`first decade starts at age ${c.ju}`, `පළමු දශකය වයස ${c.ju} දී`)}</p>
                <p><b>{T("Decades run", "දශක ගමන")}:</b> {c.forward ? T("clockwise (yang male / yin female)", "දක්ෂිණාවර්ත (යං පිරිමි / යින් ගැහැණු)") : T("anticlockwise (yin male / yang female)", "වාමාවර්ත (යින් පිරිමි / යං ගැහැණු)")}{input.gender === "other" ? T(" — 'other' gender uses the male direction", " — 'වෙනත්' සඳහා පිරිමි දිශාව") : ""}</p>
                <p className="pt-2 font-semibold text-amber-200">{T("Birth-year Four Transformations", "උපන් වසරේ සිව් පරිවර්තන")}</p>
                {c.palaces.flatMap((p) => p.hua.map((h) => (
                  <p key={h.star} className={HUA_CLASS[h.type]}>{vn ? HUA[h.type].vi : HUA[h.type].zh} ({si ? HUA[h.type].si : HUA[h.type].en}): {starName(h.star)} — {palName(p.name)}</p>
                )))}
              </div>

              {detail && (
                <div className="glass space-y-2 p-5 text-sm">
                  <p className="font-display text-lg text-amber-100">{palName(detail.name)} · {STEM_ZH[detail.stem]}{BRANCH_ZH[detail.branch]}</p>
                  <p className="text-muted">{T("Decade", "දශකය")}: {T("age", "වයස")} {detail.decade[0]}–{detail.decade[1]} · {vn ? CHANGSHENG[detail.changsheng].vi : CHANGSHENG[detail.changsheng].zh} ({CHANGSHENG[detail.changsheng].en})</p>
                  {detail.stars.filter((s) => STARS[s].kind === "major").length === 0 && (
                    <p className="text-muted">{T(`Empty palace — borrow the major stars of the opposite palace (${BRANCH_ZH[(detail.branch + 6) % 12]}).`, `හිස් භාවය — ප්‍රතිවිරුද්ධ භාවයේ (${BRANCH_ZH[(detail.branch + 6) % 12]}) ප්‍රධාන තරු ගනී.`)}</p>
                  )}
                  {detail.stars.map((s) => (
                    <div key={s}>
                      <p className={STARS[s].kind === "major" ? "font-semibold text-amber-200" : STARS[s].kind === "malefic" ? "text-rose-300" : "text-emerald-300"}>{starName(s)}</p>
                      {STAR_TEXT[s] && <p className="text-ink/90">{si ? STAR_TEXT[s].si : STAR_TEXT[s].en}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <section className="glass p-5">
            <p className="font-display text-lg text-amber-100">⏳ {T("Ten-year decades (大限)", "අවුරුදු දහයේ දශක")}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {[...c.palaces].sort((a, b) => a.decade[0] - b.decade[0]).map((p) => {
                const now = yv.age >= p.decade[0] && yv.age <= p.decade[1];
                return (
                  <div key={p.branch} className={`rounded-lg border p-3 text-sm ${now ? "border-amber-300 bg-amber-300/10" : "border-white/10"}`}>
                    <p className="font-semibold">{T("Age", "වයස")} {p.decade[0]}–{p.decade[1]} · {palName(p.name)}</p>
                    <p className="text-muted">{p.stars.filter((s) => STARS[s].kind === "major").map((s) => (vn ? STARS[s].vi : STARS[s].zh)).join(", ") || T("empty — borrows opposite", "හිස් — ප්‍රතිවිරුද්ධය")}</p>
                    {now && <p className="text-xs text-amber-300">{T("← current decade", "← වත්මන් දශකය")}</p>}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="glass p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-lg text-amber-100">📅 {T("Annual chart (流年)", "වාර්ෂික කේන්දරය")} — {yearLabel(year, yv.stem, yv.branch)}</p>
              <div className="no-print flex gap-2">
                <button type="button" onClick={() => setYear(year - 1)} className="btn-ghost text-sm">← {year - 1}</button>
                <button type="button" onClick={() => setYear(year + 1)} className="btn-ghost text-sm">{year + 1} →</button>
              </div>
            </div>
            <div className="mt-2 space-y-1 text-sm">
              <p>{T("Nominal age", "නාමික වයස")} {yv.age} · {T("year palace", "වසරේ භාවය")}: <b>{palName(yv.palace.name)}</b> ({BRANCH_ZH[yv.branch]}) — {yv.palace.stars.filter((s) => STARS[s].kind === "major").map(starName).join(", ") || T("empty palace", "හිස් භාවය")}</p>
              {yv.decade && <p>{T("Inside the decade of", "දශකය")}: <b>{palName(yv.decade.name)}</b> ({yv.decade.decade[0]}–{yv.decade.decade[1]})</p>}
              {yv.hua.map((h) => (
                <p key={h.type} className={HUA_CLASS[h.type]}>{vn ? HUA[h.type].vi : HUA[h.type].zh}: {starName(h.star)} → {h.branch >= 0 ? palName(c.palaces[h.branch].name) : "—"}</p>
              ))}
              <p className="text-xs text-muted">{T("Prosperity (祿) marks where the year brings gain, Obstacle (忌) where it brings trouble. Read the year palace together with the decade palace.", "සමෘද්ධිය (祿) වසර ලාභ ගෙනෙන තැනත්, බාධාව (忌) කරදර ගෙනෙන තැනත් පෙන්වයි.")}</p>
            </div>
          </section>

          {reading && <SystemReading r={reading} />}

          <section className="glass p-5 text-xs text-muted">
            <p className="font-semibold text-amber-200">{T("Method", "ක්‍රමය")}</p>
            <p>{T(
              `Lunar date from an astronomical ${vn ? "Vietnamese (UTC+7)" : "Chinese (UTC+8)"} lunisolar calendar, checked against ICU and Hong Kong Observatory tables. Classical placement rules (紫微斗數全書): Life palace from month and hour; bureau from the Na Yin of the Life palace stem-branch; Zi Wei from bureau and day; 14 major stars, 14 auxiliary stars; Four Transformations by year stem (庚: 太陽 武曲 太陰 天同 — schools differ). Clock time is used (no true-solar-time correction). Star brightness and minor stars are not shown. Traditional guidance, not certainty.`,
              `${vn ? "වියට්නාම (UTC+7)" : "චීන (UTC+8)"} තාරකා විද්‍යාත්මක චන්ද්‍ර-සූර්ය දින දර්ශනයෙන් චන්ද්‍ර දිනය; ICU සහ හොංකොං නිරීක්ෂණාගාර වගු සමඟ පරීක්ෂා කර ඇත. සම්භාව්‍ය නීති (紫微斗數全書). ඔරලෝසු වේලාව භාවිතා වේ. සම්ප්‍රදායික මඟපෙන්වීමකි, නිශ්චිත නොවේ.`,
            )}</p>
          </section>
        </div>
      )}
    </div>
  );
}
