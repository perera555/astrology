// Pratyantar (sub-sub) dasha windows — month-level timing.
import { DASHA_ORDER, DASHA_YEARS, type PlanetId } from "./constants";
import type { Chart } from "./engine";

export interface FineWindow {
  md: PlanetId;
  ad: PlanetId;
  pd: PlanetId;
  start: Date;
  end: Date;
  hits: number; // how many of md/ad/pd are significators
}

/** Pratyantar periods in the next `months` months where the sub-sub lord is a significator. */
export function fineWindows(chart: Chart, significators: PlanetId[], months = 36): FineWindow[] {
  const set = new Set(significators);
  const now = Date.now();
  const until = now + months * 30.44 * 86400000;
  const out: FineWindow[] = [];
  for (const md of chart.dashas) {
    if (md.end.getTime() < now || md.start.getTime() > until) continue;
    for (const ad of md.sub) {
      if (ad.end.getTime() < now || ad.start.getTime() > until) continue;
      const D = ad.end.getTime() - ad.start.getTime();
      let t = ad.start.getTime();
      const i = DASHA_ORDER.indexOf(ad.lord);
      for (let k = 0; k < 9; k++) {
        const pd = DASHA_ORDER[(i + k) % 9];
        const len = (D * DASHA_YEARS[pd]) / 120;
        const s = t, e = t + len;
        t = e;
        if (e < now || s > until || !set.has(pd)) continue;
        const hits = [md.lord, ad.lord, pd].filter((x) => set.has(x)).length;
        out.push({ md: md.lord, ad: ad.lord, pd, start: new Date(s), end: new Date(e), hits });
      }
    }
  }
  return out;
}
