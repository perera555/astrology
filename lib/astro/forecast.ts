import { HOUSES, PLANETS, type PlanetId } from "./constants";
import { currentTransits, houseFrom, lordOfHouse, type Chart } from "./engine";
import { ord } from "./readings";

export interface YearForecast {
  year: number;
  md: PlanetId;
  ad: PlanetId;
  stars: number;
  themes: string[];
  text: string;
  sadeSati: boolean;
}

const JUP_GOOD = [2, 5, 7, 9, 11];
const SAT_GOOD = [3, 6, 11];

/** Year-wise forecast combining Vimshottari dasha with Jupiter / Saturn / Rahu transits from the natal Moon. */
export function tenYearForecast(chart: Chart, years = 10, from = new Date().getFullYear()): YearForecast[] {
  const L = chart.lagna.sign;
  const moon = chart.planets.Moon.sign;
  const lords = {
    marriage: new Set<PlanetId>([lordOfHouse(L, 7), chart.input.gender === "female" ? "Mars" : "Venus", "Venus"]),
    career: new Set<PlanetId>([lordOfHouse(L, 10), "Saturn", "Sun"]),
    money: new Set<PlanetId>([lordOfHouse(L, 2), lordOfHouse(L, 11), "Jupiter"]),
    foreign: new Set<PlanetId>([lordOfHouse(L, 12), "Rahu", lordOfHouse(L, 9)]),
    children: new Set<PlanetId>([lordOfHouse(L, 5), "Jupiter"]),
    property: new Set<PlanetId>([lordOfHouse(L, 4), "Mars"]),
    health: new Set<PlanetId>([lordOfHouse(L, 6), lordOfHouse(L, 8)]),
  };
  const out: YearForecast[] = [];
  for (let i = 0; i < years; i++) {
    const year = from + i;
    const at = new Date(Date.UTC(year, 6, 1));
    const md = chart.dashas.find((d) => d.start <= at && d.end > at);
    const ad = md?.sub.find((s) => s.start <= at && s.end > at);
    if (!md || !ad) continue;
    const tr = currentTransits(at);
    const jh = houseFrom(moon, tr.Jupiter.sign);
    const sh = houseFrom(moon, tr.Saturn.sign);
    const rh = houseFrom(moon, tr.Rahu.sign);
    let score = 3;
    score += JUP_GOOD.includes(jh) ? 1 : [6, 8, 12].includes(jh) ? -0.5 : 0;
    score += SAT_GOOD.includes(sh) ? 1 : [12, 1, 2].includes(sh) ? -1 : [4, 8].includes(sh) ? -0.75 : 0;
    score += [3, 6, 11].includes(rh) ? 0.5 : [1, 8].includes(rh) ? -0.5 : 0;
    const adp = chart.planets[ad.lord];
    score += adp.dignity === "Exalted" || adp.dignity === "Own sign" ? 0.75 : adp.dignity === "Debilitated" ? -0.75 : 0;
    score += [1, 4, 5, 7, 9, 10, 11].includes(adp.house) ? 0.5 : [6, 8, 12].includes(adp.house) ? -0.5 : 0;
    const stars = Math.max(1, Math.min(5, Math.round(score)));

    const themes: string[] = [];
    const hit = (s: Set<PlanetId>) => s.has(ad.lord) || s.has(md.lord);
    if (hit(lords.career) || jh === 10 || sh === 10) themes.push("💼 Career");
    if (hit(lords.marriage) || jh === 7) themes.push("💍 Marriage & love");
    if (hit(lords.money) || jh === 11 || jh === 2) themes.push("💰 Money");
    if (hit(lords.foreign) || rh === 12 || rh === 9) themes.push("✈️ Foreign travel");
    if (hit(lords.children) || jh === 5) themes.push("👶 Children");
    if (hit(lords.property) || jh === 4) themes.push("🏠 Home & property");
    if (hit(lords.health) || sh === 8 || sh === 1) themes.push("🩺 Health care");
    if (!themes.length) themes.push("🌱 Personal growth");

    const sadeSati = [12, 1, 2].includes(sh);
    const parts = [
      `${md.lord}–${ad.lord} period: the focus falls on ${HOUSES[adp.house - 1].theme} (${ad.lord} rules this sub-period from your ${ord(adp.house)} house).`,
      JUP_GOOD.includes(jh)
        ? `Jupiter blesses the ${ord(jh)} from your Moon — growth and support in ${HOUSES[jh - 1].short}.`
        : `Jupiter in the ${ord(jh)} from your Moon asks for patience with ${HOUSES[jh - 1].short}.`,
      sadeSati
        ? `Sade Sati is active (Saturn ${ord(sh)} from Moon) — work hard, save money and follow Saturn remedies.`
        : SAT_GOOD.includes(sh)
          ? `Saturn in the ${ord(sh)} from your Moon rewards effort — steady gains and victory over obstacles.`
          : `Saturn in the ${ord(sh)} from your Moon brings responsibilities in ${HOUSES[sh - 1].short}.`,
      stars >= 4 ? `Overall a favourable year — act on opportunities.` : stars <= 2 ? `A testing year — avoid big risks, focus on health and remedies for ${ad.lord} (${PLANETS[ad.lord].sanskrit}).` : `A balanced year — steady progress through consistent effort.`,
    ];
    out.push({ year, md: md.lord, ad: ad.lord, stars, themes, text: parts.join(" "), sadeSati });
  }
  return out;
}
