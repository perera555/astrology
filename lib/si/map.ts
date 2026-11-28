// English → Sinhala lookup used by <Tx> when the language is Sinhala (no API needed).
import { PLANET_IDS } from "../astro/constants";
import { DASHA_TEXT, LAGNA_TEXT, MOON_SIGN_TEXT, NAKSHATRA_TEXT, PLANET_IN_HOUSE } from "../astro/readings";
import { LIFE_PATH, PERSONAL_YEAR } from "../astro/prashna";
import { PALM_FEATURES, HAND_GUIDE } from "../palm/data";
import { DASHA_SI, LAGNA_SI, MOON_SI, NAK_SI, PIH_SI } from "./readings";
import { HAND_SI, LIFE_PATH_SI, PALM_SI, PERSONAL_YEAR_SI, UI_SI_MAP } from "./misc";

const map = new Map<string, string>();
const zip = (en: readonly string[], si: readonly string[]) => en.forEach((e, i) => si[i] && map.set(e, si[i]));

zip(LAGNA_TEXT, LAGNA_SI);
zip(MOON_SIGN_TEXT, MOON_SI);
zip(NAKSHATRA_TEXT, NAK_SI);
PLANET_IDS.forEach((id) => {
  zip(PLANET_IN_HOUSE[id], PIH_SI[id]);
  map.set(DASHA_TEXT[id], DASHA_SI[id]);
});
Object.entries(LIFE_PATH).forEach(([k, v]) => LIFE_PATH_SI[Number(k)] && map.set(v, LIFE_PATH_SI[Number(k)]));
Object.entries(PERSONAL_YEAR).forEach(([k, v]) => PERSONAL_YEAR_SI[Number(k)] && map.set(v, PERSONAL_YEAR_SI[Number(k)]));
PALM_FEATURES.forEach((f) => {
  const s = PALM_SI[f.id];
  if (!s) return;
  map.set(f.hint, s.hint);
  f.options.forEach((o) => {
    const so = s.options[o.id];
    if (so) {
      map.set(o.label, so[0]);
      map.set(o.reading, so[1]);
    }
  });
});
(Object.keys(HAND_GUIDE) as (keyof typeof HAND_GUIDE)[]).forEach((k) => map.set(HAND_GUIDE[k], HAND_SI[k]));
Object.entries(UI_SI_MAP).forEach(([en, si]) => map.set(en, si));

export function siLookup(text: string): string | undefined {
  return map.get(text);
}
