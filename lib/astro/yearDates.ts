// Exact dated events inside a calendar year: dasha/antardasha changes and sidereal sign changes
// (ingresses) of Jupiter, Saturn and Rahu, with the house counted from the natal Moon.
import { PLANETS, SIGNS, type PlanetId } from "./constants";
import { houseFrom, siderealLongitude, type Chart } from "./engine";

export interface YearEvent { date: Date; planet: PlanetId; text: [string, string] }

const DAY = 86400000;
const signAt = (p: PlanetId, t: number) => Math.floor(siderealLongitude(p, new Date(t)) / 30);

export function yearEvents(chart: Chart, year: number): YearEvent[] {
  const start = Date.UTC(year, 0, 1), end = Date.UTC(year + 1, 0, 1);
  const ev: YearEvent[] = [];
  // Dasha / antardasha beginnings
  for (const md of chart.dashas) {
    if (md.start.getTime() >= start && md.start.getTime() < end)
      ev.push({ date: md.start, planet: md.lord, text: [`${md.lord} MAHA DASHA begins — a new life chapter`, `${PLANETS[md.lord].sinhala} මහා දශාව ආරම්භය — ජීවිතයේ නව පරිච්ඡේදයක්`] });
    for (const s of md.sub)
      if (s.start.getTime() >= start && s.start.getTime() < end && s.start.getTime() !== md.start.getTime())
        ev.push({ date: s.start, planet: s.lord, text: [`${md.lord}–${s.lord} period begins`, `${PLANETS[md.lord].sinhala}–${PLANETS[s.lord].sinhala} අන්තර් දශාව ආරම්භය`] });
  }
  // Dasha Sandhi: the junction of two mahadashas — about 6 months either side of the change (Kerala practice).
  for (let i = 1; i < chart.dashas.length; i++) {
    const prev = chart.dashas[i - 1], next = chart.dashas[i];
    const from = next.start.getTime() - 182 * DAY;
    if (from >= start && from < end)
      ev.push({ date: new Date(from), planet: prev.lord, text: [`Dasha Sandhi begins (${prev.lord} → ${next.lord}) — a sensitive 12-month junction; avoid big risks, follow remedies`, `දශා සන්ධිය ආරම්භය (${PLANETS[prev.lord].sinhala} → ${PLANETS[next.lord].sinhala}) — සංවේදී මාස 12ක කාලයක්; විශාල අවදානම් වළකින්න, පිළියම් කරන්න`] });
    const to = next.start.getTime() + 182 * DAY;
    if (to >= start && to < end)
      ev.push({ date: new Date(to), planet: next.lord, text: [`Dasha Sandhi ends — ${next.lord} dasha settles`, `දශා සන්ධිය අවසන් — ${PLANETS[next.lord].sinhala} දශාව ස්ථාවර වේ`] });
  }
  // Ingresses of the slow planets
  const moon = chart.planets.Moon.sign;
  for (const p of ["Jupiter", "Saturn", "Rahu"] as PlanetId[]) {
    let prev = signAt(p, start);
    for (let t = start + 2 * DAY; t < end; t += 2 * DAY) {
      const s = signAt(p, t);
      if (s !== prev) {
        // refine to the day
        let d = t - 2 * DAY;
        while (signAt(p, d) === prev && d < t) d += DAY / 4;
        const h = houseFrom(moon, s);
        ev.push({ date: new Date(d), planet: p, text: [`${p} enters ${SIGNS[s].name} — house ${h} from your Moon`, `${PLANETS[p].sinhala} ${SIGNS[s].sinhala} රාශියට — ඔබේ චන්ද්‍රයාගෙන් ${h} වන භාවය`] });
        prev = s;
      }
    }
  }
  return ev.sort((a, b) => a.date.getTime() - b.date.getTime());
}
