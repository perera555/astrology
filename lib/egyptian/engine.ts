// Egyptian decans: 36 star-groups of Egyptian astronomy (star-clocks from c. 2100 BCE) whose risings marked the
// hours of the night; Hellenistic astrology mapped them onto 10° divisions of the (tropical) zodiac and gave each a
// planetary ruler in Chaldean order ("faces"). Names: Ancient Egyptian (Budge) and Greco-Egyptian columns of the
// Wikipedia "Decan" table (Budge pp. 304–308; Gundel). Rulers: the Chaldean faces (Ptolemy/Lilly table).
// Reconstructed historical system: no per-decan meanings are invented — readings use each decan's planetary ruler.
import { computeWestern } from "../western/engine";
import type { BirthInput } from "../astro/engine";
import { SEVEN, dignities, dignityScore, type P7 } from "../hellenistic/engine";
import { faceLord } from "../medieval/engine";
import * as Astronomy from "astronomy-engine";

const norm = (x: number) => ((x % 360) + 360) % 360;
export const DECANS: [string, string][] = [
  ["Khent-kheru", "Chont-har"], ["Qeṭ", "Chont-chre"], ["Sasaqeṭ", "Si-ket"],
  ["Ārt", "Xau"], ["Khau", "Arat"], ["Remen-ḥeru-an-Saḥ", "Remen-hare"],
  ["Mestcher-Saḥ", "Thosalk"], ["Remen-kher-Saḥ", "Uaret"], ["A-Saḥ", "Phu-hor"],
  ["Sepṭet", "Sopdet"], ["Ṭepā-Kenmut", "Seta"], ["Kenmut", "Knum"],
  ["Kher-khept-Kenmut", "Char-Knum"], ["Ḥā-tchat", "Ha-tet"], ["Peḥui-tchat", "Phu-tet"],
  ["Themat-ḥert", "Tom"], ["Themat-khert", "Uste-bikot"], ["Usthȧ", "Aposot"],
  ["Bekathȧ", "Sob-chos"], ["Ṭepā-khentet", "Tpa-chont"], ["Khentet-ḥert", "Chont-har"],
  ["Khentet-khert", "Spt-chne"], ["Themes-en-khentet", "Sesme"], ["Sapt-khennu", "Si-sesme"],
  ["Ḥer-ab-uȧa", "Hre-ua"], ["Shesmu", "Sesme"], ["Kenmu", "Konime"],
  ["Semṭet", "Smat"], ["Ṭepā-semṭ", "Srat"], ["Sert", "Si-srat"],
  ["Sasa-sert", "Tpa-chu"], ["Kher-khept-sert", "Chu"], ["Khukhu", "Tpa-biu"],
  ["Baba", "Biu"], ["Khent-ḥeru", "Chont-har"], ["Ḥer-ȧb-khentu", "Tpi-biu"],
];
export const decanOf = (lon: number) => Math.floor(norm(lon) / 10);
export const decanRuler = (i: number): P7 => faceLord(i * 10 + 5);

export function egyptianChart(input: BirthInput) {
  const w = computeWestern(input);
  const pos = Object.fromEntries(w.points.filter((p) => (SEVEN as string[]).includes(p.id)).map((p) => [p.id, p.lon])) as Record<P7, number>;
  const day = norm(pos.Sun - w.asc) > 180;
  const strength = (p: P7) => dignityScore(dignities(p, pos[p], day));
  const pt = (id: string, lon: number) => { const d = decanOf(lon); return { id, lon, decan: d, ruler: decanRuler(d), ownFace: id === decanRuler(d) }; };
  const points = [pt("Asc", w.asc), pt("MC", w.mc), pt("Desc", norm(w.asc + 180)), ...SEVEN.map((p) => pt(p, pos[p]))];
  return { utc: w.utc, asc: w.asc, ascSign: w.ascSign, mc: w.mc, day, points, strength: Object.fromEntries(SEVEN.map((p) => [p, strength(p)])) as Record<P7, number>, birthYear: Number(input.date.slice(0, 4)) };
}
export type EgyptianChart = ReturnType<typeof egyptianChart>;

export const slowDecan = (body: "Jupiter" | "Saturn", d: Date) => decanOf(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], d, true)).elon);
