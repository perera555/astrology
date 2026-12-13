import { FRIENDS, SIGNS, type PlanetId } from "./constants";
import { houseFrom, type Chart } from "./engine";

/**
 * Kerala / South-Indian marriage matching — Dasa Porutham (10 checks) plus Chovva Dosham
 * and Papasamyam. Rules follow the common Kerala tradition; counts go from the bride's
 * star/rasi to the groom's (inclusive). Text = [English, Sinhala].
 * NOTE: pending review by a Kerala astrologer (docs/PHASE-1-AUDIT.md, decision 7).
 */
export type Verdict = "good" | "medium" | "bad";
export interface PoruthamCheck { id: string; name: [string, string]; verdict: Verdict; detail: [string, string] }
export interface PoruthamResult {
  checks: PoruthamCheck[];
  goodCount: number;
  rajjuOk: boolean;
  vedhaOk: boolean;
  chovva: { bride: number; groom: number; verdict: Verdict; detail: [string, string] };
  papa: { bride: number; groom: number; verdict: Verdict; detail: [string, string] };
  overall: Verdict;
}

// Gana: 0 Deva, 1 Manushya, 2 Rakshasa (index = nakshatra 0..26)
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const GANA_NAME: [string, string][] = [["Deva", "දේව"], ["Manushya", "මනුෂ්‍ය"], ["Rakshasa", "රාක්ෂ"]];

const YONI = ["horse", "elephant", "goat", "serpent", "serpent", "dog", "cat", "goat", "cat", "rat", "rat", "cow", "buffalo", "tiger", "buffalo", "tiger", "deer", "deer", "dog", "monkey", "mongoose", "monkey", "lion", "horse", "lion", "cow", "elephant"];
const YONI_SI: Record<string, string> = { horse: "අශ්ව", elephant: "ඇත්", goat: "එළු", serpent: "සර්ප", dog: "සුනඛ", cat: "බළල්", rat: "මී", cow: "ගව", buffalo: "මී හරක්", tiger: "ව්‍යාඝ්‍ර", deer: "මුව", monkey: "වානර", mongoose: "මුගටි", lion: "සිංහ" };
const YONI_ENEMY: [string, string][] = [["horse", "buffalo"], ["elephant", "lion"], ["goat", "monkey"], ["serpent", "mongoose"], ["dog", "deer"], ["cat", "rat"], ["cow", "tiger"]];

// Rajju by position in the 9-star cycle: Pada, Kati, Nabhi, Kantha, Siro, Kantha, Nabhi, Kati, Pada
const RAJJU_CYCLE = [0, 1, 2, 3, 4, 3, 2, 1, 0];
const RAJJU_NAME: [string, string][] = [["Pada (feet)", "පාද"], ["Kati (waist)", "කටි"], ["Nabhi (navel)", "නාභි"], ["Kantha (neck)", "කණ්ඨ"], ["Siro (head)", "ශිරෝ"]];

const VEDHA: [number, number][] = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 22], [4, 13], [13, 22]];

// Vasya: for each rasi, the rasis it attracts
const VASYA: number[][] = [[4, 7], [3, 6], [5], [7, 8], [6], [2, 11], [5, 9], [3], [11], [0, 10], [0], [9]];

const count = (from: number, to: number, n: number) => ((to - from + n) % n) + 1;

function relation(a: PlanetId, b: PlanetId): Verdict {
  if (a === b) return "good";
  const ab = FRIENDS[a], ba = FRIENDS[b];
  const f1 = ab?.friends.includes(b), f2 = ba?.friends.includes(a);
  const e1 = ab?.enemies.includes(b), e2 = ba?.enemies.includes(a);
  if (f1 && f2) return "good";
  if (e1 && e2) return "bad";
  if (e1 || e2) return f1 || f2 ? "medium" : "bad";
  return "medium";
}

/** Mars in 2, 4, 7, 8 or 12 from Lagna, Moon and Venus — number of reference points afflicted (0..3). */
export function chovvaCount(c: Chart): number {
  const m = c.planets.Mars.sign;
  return [c.lagna.sign, c.planets.Moon.sign, c.planets.Venus.sign].filter((r) => [2, 4, 7, 8, 12].includes(houseFrom(r, m))).length;
}

/** Papasamyam (simple count): Sun, Mars, Saturn, Rahu in 1, 2, 4, 7, 8, 12 from Lagna, Moon and Venus. */
export function papaCount(c: Chart): number {
  const mal: PlanetId[] = ["Sun", "Mars", "Saturn", "Rahu"];
  let n = 0;
  for (const r of [c.lagna.sign, c.planets.Moon.sign, c.planets.Venus.sign])
    for (const p of mal) if ([1, 2, 4, 7, 8, 12].includes(houseFrom(r, c.planets[p].sign))) n++;
  return n;
}

export function porutham(bride: Chart, groom: Chart): PoruthamResult {
  const bs = bride.planets.Moon.nakshatra, gs = groom.planets.Moon.nakshatra;
  const br = bride.planets.Moon.sign, gr = groom.planets.Moon.sign;
  const n = count(bs, gs, 27);
  const checks: PoruthamCheck[] = [];
  const add = (id: string, name: [string, string], verdict: Verdict, detail: [string, string]) => checks.push({ id, name, verdict, detail });

  const rem = n % 9;
  add("dinam", ["Dinam (star)", "දිනම් (නැකත)"], [2, 4, 6, 8, 0].includes(rem) ? "good" : "bad",
    [`Count from bride's star to groom's star = ${n} (remainder ${rem} after 9).`, `මනාලියගේ නැකතේ සිට මනාලයාගේ නැකතට ගණන = ${n} (9න් බෙදූ ශේෂය ${rem}).`]);

  const bg = GANA[bs], gg = GANA[gs];
  const gv: Verdict = bg === gg ? "good" : bg !== 2 && gg !== 2 ? "medium" : "bad";
  add("ganam", ["Ganam (nature)", "ගණය (ස්වභාවය)"], gv,
    [`Bride ${GANA_NAME[bg][0]}, groom ${GANA_NAME[gg][0]}.`, `මනාලිය ${GANA_NAME[bg][1]}, මනාලයා ${GANA_NAME[gg][1]}.`]);

  add("mahendram", ["Mahendram (progeny & wealth)", "මහේන්ද්‍රම් (දරුවන් සහ ධනය)"], [4, 7, 10, 13, 16, 19, 22, 25].includes(n) ? "good" : "bad",
    [`Star count ${n}; good when it is 4, 7, 10, 13, 16, 19, 22 or 25.`, `නැකත් ගණන ${n}; 4, 7, 10, 13, 16, 19, 22, 25 නම් හොඳයි.`]);

  add("streeDeergham", ["Stree Deergham (wife's wellbeing)", "ස්ත්‍රී දීර්ඝම් (බිරිඳගේ යහපත)"], n > 13 ? "good" : n > 7 ? "medium" : "bad",
    [`Star count ${n}; more than 13 is good.`, `නැකත් ගණන ${n}; 13ට වැඩි නම් හොඳයි.`]);

  const by = YONI[bs], gy = YONI[gs];
  const enemy = YONI_ENEMY.some(([a, b]) => (a === by && b === gy) || (a === gy && b === by));
  add("yoni", ["Yoni (physical harmony)", "යෝනි (ශාරීරික ගැළපීම)"], by === gy ? "good" : enemy ? "bad" : "medium",
    [`Bride ${by}, groom ${gy}${enemy ? " — enemy animals" : ""}.`, `මනාලිය ${YONI_SI[by]}, මනාලයා ${YONI_SI[gy]}${enemy ? " — සතුරු සතුන්" : ""}.`]);

  const rc = count(br, gr, 12);
  add("rasi", ["Rasi (moon signs)", "රාශි (චන්ද්‍ර රාශි)"], [2, 6, 8, 12].includes(rc) ? "bad" : "good",
    [`Count from bride's rasi to groom's rasi = ${rc}; 2, 6, 8 and 12 are avoided.`, `මනාලියගේ රාශියේ සිට මනාලයාගේ රාශියට ගණන = ${rc}; 2, 6, 8, 12 නොගැළපේ.`]);

  const bl = SIGNS[br].lord, gl = SIGNS[gr].lord;
  add("rasiAdhipathi", ["Rasi Adhipathi (sign lords)", "රාශි අධිපති"], relation(bl, gl),
    [`Lords ${bl} and ${gl}.`, `අධිපතීන් ${bl} සහ ${gl}.`]);

  const vas = VASYA[br].includes(gr) || VASYA[gr].includes(br);
  add("vasyam", ["Vasyam (attraction)", "වශ්‍යම් (ආකර්ෂණය)"], vas ? "good" : "medium",
    [vas ? "The two moon signs attract each other." : "No special attraction between the moon signs.", vas ? "චන්ද්‍ර රාශි දෙක එකිනෙකා ආකර්ෂණය කරයි." : "රාශි අතර විශේෂ ආකර්ෂණයක් නැත."]);

  const brj = RAJJU_CYCLE[bs % 9], grj = RAJJU_CYCLE[gs % 9];
  const rajjuOk = brj !== grj;
  add("rajju", ["Rajju (long married life)", "රජ්ජු (දිගු විවාහ ජීවිතය)"], rajjuOk ? "good" : "bad",
    [`Bride ${RAJJU_NAME[brj][0]}, groom ${RAJJU_NAME[grj][0]}${rajjuOk ? "" : " — same Rajju (serious)"}.`, `මනාලිය ${RAJJU_NAME[brj][1]}, මනාලයා ${RAJJU_NAME[grj][1]}${rajjuOk ? "" : " — එකම රජ්ජුව (බරපතළ)"}.`]);

  const vedhaOk = !VEDHA.some(([a, b]) => (a === bs && b === gs) || (a === gs && b === bs));
  add("vedha", ["Vedha (obstruction)", "වේධ (බාධා)"], vedhaOk ? "good" : "bad",
    [vedhaOk ? "No Vedha between the stars." : "The two stars are in Vedha (mutual obstruction).", vedhaOk ? "නැකත් අතර වේධයක් නැත." : "නැකත් දෙක වේධයේ (බාධා) ඇත."]);

  const cb = chovvaCount(bride), cg = chovvaCount(groom);
  const chovva = {
    bride: cb, groom: cg,
    verdict: (cb > 0) === (cg > 0) ? "good" : Math.abs(cb - cg) === 1 ? "medium" : "bad",
    detail: [`Chovva (Mars) dosham points — bride ${cb}/3, groom ${cg}/3. Best when both have it or both don't.`, `කුජ දෝෂ ලකුණු — මනාලිය ${cb}/3, මනාලයා ${cg}/3. දෙදෙනාටම ඇත්නම් හෝ දෙදෙනාටම නැත්නම් හොඳයි.`],
  } as PoruthamResult["chovva"];

  const pb = papaCount(bride), pg = papaCount(groom);
  const papa = {
    bride: pb, groom: pg,
    verdict: pg >= pb ? "good" : pb - pg <= 2 ? "medium" : "bad",
    detail: [`Papasamyam (malefic count) — bride ${pb}, groom ${pg}. The groom's count should be equal or higher.`, `පාපසාම්‍යය (පාප ග්‍රහ ගණන) — මනාලිය ${pb}, මනාලයා ${pg}. මනාලයාගේ ගණන සමාන හෝ වැඩි විය යුතුය.`],
  } as PoruthamResult["papa"];

  const goodCount = checks.filter((c) => c.verdict === "good").length + checks.filter((c) => c.verdict === "medium").length * 0.5;
  const overall: Verdict = !rajjuOk || !vedhaOk ? "bad" : goodCount >= 6 && chovva.verdict !== "bad" ? "good" : goodCount >= 4.5 ? "medium" : "bad";
  return { checks, goodCount, rajjuOk, vedhaOk, chovva, papa, overall };
}
