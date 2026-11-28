// Traditional Sri Lankan / Indian (Buddhist) time: Buddha Varsha, lunar month, sunrise and Ishta Kala in ghati (පැය) & vighati.
import * as Astronomy from "astronomy-engine";
import { localToUtc, siderealLongitude, type Chart } from "./engine";

const MONTH_EN = ["Bak", "Vesak", "Poson", "Esala", "Nikini", "Binara", "Vap", "Il", "Unduvap", "Duruthu", "Navam", "Medin"];
const MONTH_SI = ["බක්", "වෙසක්", "පොසොන්", "ඇසළ", "නිකිණි", "බිනර", "වප්", "ඉල්", "උඳුවප්", "දුරුතු", "නවම්", "මැදින්"];
const MONTH_SKT = ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashvina", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna"];

const DAY = 86400000;

function lastNewMoonBefore(date: Date) {
  let nm = Astronomy.SearchMoonPhase(0, new Date(date.getTime() - 32 * DAY), 35)!.date;
  for (;;) {
    const next = Astronomy.SearchMoonPhase(0, new Date(nm.getTime() + DAY), 35)!.date;
    if (next > date) return nm;
    nm = next;
  }
}

/** Amanta lunar month index (0 = Chaitra/Bak) for a date. */
function lunarMonth(date: Date) {
  const nm = lastNewMoonBefore(date);
  const sunSign = Math.floor(siderealLongitude("Sun", nm) / 30);
  return (sunSign + 1) % 12;
}

/** Vesak full moon of a Gregorian year (full moon of the Vaishakha month). */
function vesak(year: number) {
  let t = Astronomy.SearchMoonPhase(0, new Date(Date.UTC(year, 2, 1)), 40)!.date;
  for (let i = 0; i < 4; i++) {
    if (lunarMonth(new Date(t.getTime() + DAY)) === 1) return Astronomy.SearchMoonPhase(180, t, 20)!.date;
    t = Astronomy.SearchMoonPhase(0, new Date(t.getTime() + DAY), 35)!.date;
  }
  return new Date(Date.UTC(year, 4, 15));
}

export function sriLankanTime(chart: Chart) {
  const { date, timezone, lat, lon } = chart.input;
  const birth = chart.utc;
  const obs = new Astronomy.Observer(lat, lon, 0);
  const midnight = localToUtc(date, "00:00", timezone);
  let sunrise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, midnight, 1)?.date ?? new Date(midnight.getTime() + 6 * 3600000);
  if (birth < sunrise) sunrise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, new Date(midnight.getTime() - DAY), 1)?.date ?? new Date(sunrise.getTime() - DAY);
  const minutes = (birth.getTime() - sunrise.getTime()) / 60000;
  const ghati = Math.floor(minutes / 24);
  const vighati = Math.round(((minutes / 24) - ghati) * 60);
  const m = lunarMonth(birth);
  const year = birth.getUTCFullYear();
  const be = birth >= vesak(year) ? year + 544 : year + 543;
  const sunriseLocal = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit" }).format(sunrise);
  return {
    buddhaVarsha: be,
    monthEn: MONTH_EN[m],
    monthSi: MONTH_SI[m],
    monthSkt: MONTH_SKT[m],
    sunriseLocal,
    ghati,
    vighati: vighati === 60 ? 59 : vighati,
  };
}
