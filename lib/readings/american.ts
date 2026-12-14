// Written reading for American (modern psychological) astrology — built from its OWN techniques:
// Sun-sign solar houses (the newspaper method), the slow planets' current solar houses, secondary progressions
// (progressed Sun, Moon, Venus, Mercury and the progressed lunar phase), exact-date transits for the next 12 months,
// and a 21-year timeline of outer-planet life cycles (Saturn return, Uranus opposition, Neptune/Pluto squares…)
// plus outer-planet transits to the natal Sun, Moon, Venus, Ascendant and Midheaven.
import type { BirthInput } from "../astro/engine";
import { MOON_PHASES, progressedLon, progressions, transits, type NatalPoint, type TransitHit } from "../american/engine";
import { ASPECT_NAME, BODY_THEME, COMPOSITE_STYLE, NATAL_THEME, PHASE_TEXT, SOLAR_HOUSE } from "../american/texts";
import { SUN_SI, W_BODY_SI, W_SIGN_SI } from "../si/western";
import { SUN_TEXT, W_SIGNS, computeWestern, tropical, type WBody } from "../western/engine";
import { bi, scoreOf, type AreaReading, type Bi, type RArea, type SystemReading, type TimingItem } from "./types";

const SLOW: WBody[] = ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const PHASE_SI = ["නව", "වර්ධන", "පළමු කාර්තු", "ගිබස්", "පුර", "බෙදාහැරීමේ", "අවසාන කාර්තු", "බාල්සමික්"];
const phaseBody = (i: number, l: 0 | 1) => PHASE_TEXT[i][l].split(" — ").slice(1).join(" — ");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dEn = (d: Date) => `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const dSi = (d: Date) => `${d.getUTCFullYear()}/${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
const PT_SI = (p: NatalPoint) => (p === "Asc" ? "ලග්නය" : p === "MC" ? "මධ්‍ය අහස (MC)" : W_BODY_SI[p]);
const PT_EN = (p: NatalPoint) => (p === "Asc" ? "Ascendant" : p === "MC" ? "Midheaven" : p);

/** What each slow planet does in a solar house. */
const SLOW_IN: Record<string, Bi> = {
  Jupiter: ["opens doors and brings growth and helpful people", "දොරටු විවර කර වර්ධනය හා උදව් කරන අය ගෙන එයි"],
  Saturn: ["asks for patience, discipline and hard work — what you build now lasts", "ඉවසීම, විනය හා වෙහෙස ඉල්ලයි — දැන් ගොඩනගන දේ කල් පවතී"],
  Uranus: ["brings sudden changes, surprises and a need for freedom", "හදිසි වෙනස්කම්, පුදුම හා නිදහසේ අවශ්‍යතාව ගෙන එයි"],
  Neptune: ["brings ideals and inspiration but also confusion — check facts twice", "පරමාදර්ශ හා ආශ්වාදය ගෙන එන නමුත් ව්‍යාකූලත්වයද — කරුණු දෙවරක් පරීක්ෂා කරන්න"],
  Pluto: ["transforms this area from the roots — old forms end, stronger ones are born", "මෙම අංශය මුලින්ම පරිවර්තනය කරයි — පැරණි දේ අවසන් වී ශක්තිමත් දේ උපදී"],
};

export function americanReading(input: BirthInput, now: Date): SystemReading {
  const w = computeWestern(input);
  const year = now.getUTCFullYear();
  const birthYear = Number(input.date.slice(0, 4));
  const pt = (id: WBody) => w.points.find((p) => p.id === id)!;
  const sunSign = pt("Sun").sign;
  const solarHouse = (lon: number) => ((Math.floor(lon / 30) - sunSign + 12) % 12) + 1;
  const solarSign = (h: number) => (sunSign + h - 1) % 12;

  // Current slow planets and their solar houses.
  const slowNow = SLOW.map((b) => { const lon = tropical(b, now); return { b, sign: Math.floor(lon / 30), house: solarHouse(lon) }; });
  // Exact-date transits for the next 12 months.
  const hits: TransitHit[] = transits(input, 365, now);
  // Progressions now.
  const pr = progressions(input, 0, now);
  const progSign = (b: WBody) => Math.floor(progressedLon(input, b, now) / 30);

  const hitLine = (h: TransitHit): Bi => bi(
    `${h.transiter} ${ASPECT_NAME[h.type][0]} natal ${PT_EN(h.natal)} — exact ${dEn(h.exact)} (felt ${dEn(h.start)} → ${dEn(h.end)}): ${BODY_THEME[h.transiter][0]} ${h.good > 0 ? "supports" : h.good < 0 ? "challenges" : "intensifies"} ${NATAL_THEME[h.natal][0]}.`,
    `${W_BODY_SI[h.transiter]}, උපන් ${PT_SI(h.natal)} සමඟ ${ASPECT_NAME[h.type][1]} — නිශ්චිත දිනය ${dSi(h.exact)} (බලපෑම ${dSi(h.start)} → ${dSi(h.end)}): ${BODY_THEME[h.transiter][1]} ${NATAL_THEME[h.natal][1]} වෙත ${h.good > 0 ? "සහාය දෙයි" : h.good < 0 ? "අභියෝග කරයි" : "තීව්‍ර කරයි"}.`,
  );
  const solarHouseText = (h: number): Bi => {
    const occ = slowNow.filter((x) => x.house === h);
    return bi(
      `Solar house ${h} (${SOLAR_HOUSE[h - 1][0]}) is ${W_SIGNS[solarSign(h)].name} for a ${W_SIGNS[sunSign].name} Sun. ${occ.length ? occ.map((x) => `${x.b} is passing through it now and ${SLOW_IN[x.b][0]}`).join("; ") + "." : "No slow planet is passing through it now — this area runs on its usual rhythm."}`,
      `${W_SIGN_SI[sunSign]} සූර්යයාට ${h} වැනි සූර්ය භාවය (${SOLAR_HOUSE[h - 1][1]}) ${W_SIGN_SI[solarSign(h)]} රාශියයි. ${occ.length ? occ.map((x) => `දැන් ${W_BODY_SI[x.b]} එය හරහා ගමන් කරමින් ${SLOW_IN[x.b][1]}`).join("; ") + "." : "දැන් කිසිදු මන්දගාමී ග්‍රහයෙක් එහි නැත — මෙම අංශය සාමාන්‍ය රිද්මයෙන් ගලා යයි."}`,
    );
  };
  const area = (a: RArea, houses: number[], points: NatalPoint[], extra: Bi[] = []): AreaReading => {
    const hs = hits.filter((h) => points.includes(h.natal));
    let s = hs.reduce((acc, h) => acc + (h.transiter === "Mars" ? h.good * 0.25 : h.good * (h.transiter === "Jupiter" ? 1 : 0.75)), 0);
    for (const x of slowNow) if (houses.includes(x.house)) s += x.b === "Jupiter" ? 1 : x.b === "Saturn" ? -0.5 : x.b === "Pluto" || x.b === "Uranus" ? -0.25 : 0;
    const shown = hs.filter((h) => h.transiter !== "Mars").slice(0, 4);
    return {
      area: a, score: scoreOf(s, 1, -1),
      text: [
        ...houses.map(solarHouseText),
        ...extra,
        shown.length
          ? bi(`Transits to ${points.map(PT_EN).join(", ")} in the next 12 months:`, `ඉදිරි මාස 12 තුළ ${points.map(PT_SI).join(", ")} වෙත ගෝචර:`)
          : bi(`No major slow-planet transit touches ${points.map(PT_EN).join(", ")} in the next 12 months — a steady year for this area.`, `ඉදිරි මාස 12 තුළ ${points.map(PT_SI).join(", ")} වෙත ප්‍රධාන මන්දගාමී ගෝචරයක් නැත — මෙම අංශයට ස්ථාවර වසරකි.`),
        ...shown.map(hitLine),
      ],
      why: [bi(`Read from solar houses ${houses.join(", ")} (counted from the Sun sign) and transits to natal ${points.map(PT_EN).join(", ")}.`, `සූර්ය භාව ${houses.join(", ")} (සූර්ය රාශියේ සිට) හා උපන් ${points.map(PT_SI).join(", ")} වෙත ගෝචර අනුව.`)],
    };
  };

  const ps = pr.sunSign, pm = pr.moonSign, pv = progSign("Venus"), pme = progSign("Mercury");
  const areas: AreaReading[] = [
    { area: "personality", score: 0, why: [bi("Sun sign, progressed Sun, progressed Moon and the progressed lunar phase.", "සූර්ය රාශිය, ප්‍රගමන සූර්යයා, ප්‍රගමන චන්ද්‍රයා හා ප්‍රගමන චන්ද්‍ර අදියර.")], text: [
      bi(`American astrology starts with the Sun sign. Yours is ${W_SIGNS[sunSign].name}: ${SUN_TEXT[sunSign]}`, `ඇමරිකානු ජ්‍යොතිෂය සූර්ය රාශියෙන් ආරම්භ වේ. ඔබේ සූර්ය රාශිය ${W_SIGN_SI[sunSign]}: ${SUN_SI[sunSign]}`),
      ps === sunSign
        ? bi(`Your progressed Sun is still in ${W_SIGNS[ps].name} at age ${Math.floor(pr.age)} — your core focus is the same as at birth, only deeper.`, `වයස ${Math.floor(pr.age)} දී ඔබේ ප්‍රගමන සූර්යයා තවමත් ${W_SIGN_SI[ps]} හි — මූලික අවධානය උපතේදී මෙන්ම, වඩා ගැඹුරින්.`)
        : bi(`Your progressed Sun has moved into ${W_SIGNS[ps].name} (age ${Math.floor(pr.age)}): your character has matured and now shows a ${COMPOSITE_STYLE[ps][0]} side on top of your ${W_SIGNS[sunSign].name} nature.`, `ඔබේ ප්‍රගමන සූර්යයා ${W_SIGN_SI[ps]} වෙත පැමිණ ඇත (වයස ${Math.floor(pr.age)}): ඔබේ ${W_SIGN_SI[sunSign]} ස්වභාවයට උඩින් දැන් ${COMPOSITE_STYLE[ps][1]} පැත්තක් පෙනේ.`),
      bi(`Progressed Moon in ${W_SIGNS[pm].name} (it changes sign about every 2½ years): emotionally you now need life to be ${COMPOSITE_STYLE[pm][0]}.`, `ප්‍රගමන චන්ද්‍රයා ${W_SIGN_SI[pm]} හි (වසර 2½කට වරක් රාශිය මාරු වේ): දැන් හැඟීම්වලින් ඔබට ${COMPOSITE_STYLE[pm][1]} ජීවිතයක් අවශ්‍යයි.`),
      bi(`Progressed lunar phase — ${MOON_PHASES[pr.phase]}: ${phaseBody(pr.phase, 0)} (each phase lasts about 3½ years in a 30-year cycle).`, `ප්‍රගමන චන්ද්‍ර අදියර — ${PHASE_SI[pr.phase]}: ${phaseBody(pr.phase, 1)} (වසර 30 චක්‍රයක සෑම අදියරක්ම වසර 3½ක් පමණ).`),
      ...hits.filter((h) => h.natal === "Sun" || h.natal === "Asc").filter((h) => h.transiter !== "Mars").slice(0, 3).map(hitLine),
    ] },
    area("career", [10, 6], ["MC", "Sun", "Saturn"], [bi(`Natal Midheaven in ${W_SIGNS[Math.floor(w.mc / 30)].name}: your public role is ${COMPOSITE_STYLE[Math.floor(w.mc / 30)][0]}.`, `උපන් මධ්‍ය අහස ${W_SIGN_SI[Math.floor(w.mc / 30)]} හි: ඔබේ පොදු භූමිකාව ${COMPOSITE_STYLE[Math.floor(w.mc / 30)][1]}.`)]),
    area("money", [2, 8], ["Venus", "Jupiter"]),
    area("marriage", [7, 5], ["Venus", "Moon"], [bi(`Progressed Venus in ${W_SIGNS[pv].name}${pv !== pt("Venus").sign ? ` (born in ${W_SIGNS[pt("Venus").sign].name})` : ""}: in love you now look for a bond that is ${COMPOSITE_STYLE[pv][0]}.`, `ප්‍රගමන සිකුරු ${W_SIGN_SI[pv]} හි${pv !== pt("Venus").sign ? ` (උපතේදී ${W_SIGN_SI[pt("Venus").sign]})` : ""}: ආදරයේදී ඔබ දැන් ${COMPOSITE_STYLE[pv][1]} බැඳීමක් සොයයි.`)]),
    area("health", [1, 6], ["Asc", "Mars", "Sun"], [bi("Astrology shows tendencies only — please see a doctor for any health concern.", "ජ්‍යොතිෂය නැඹුරු පමණක් පෙන්වයි — ඕනෑම සෞඛ්‍ය ගැටලුවකට වෛද්‍යවරයෙකු හමුවන්න.")]),
    area("family", [4], ["Moon"], [bi(`The progressed Moon in ${W_SIGNS[pm].name} colours home life: ${COMPOSITE_STYLE[pm][0]}.`, `${W_SIGN_SI[pm]} හි ප්‍රගමන චන්ද්‍රයා ගෘහ ජීවිතයට බලපායි: ${COMPOSITE_STYLE[pm][1]}.`)]),
    area("education", [3, 9], ["Mercury", "Jupiter"], [bi(`Progressed Mercury in ${W_SIGNS[pme].name}: you now learn best in a way that is ${COMPOSITE_STYLE[pme][0]}.`, `ප්‍රගමන බුධ ${W_SIGN_SI[pme]} හි: ඔබ දැන් හොඳින්ම ඉගෙන ගන්නේ ${COMPOSITE_STYLE[pme][1]} ආකාරයෙනි.`)]),
    area("spiritual", [12, 8], ["Moon", "Sun"], [bi(`In the progressed ${MOON_PHASES[pr.phase]} phase, inner growth comes through: ${phaseBody(pr.phase, 0)}`, `ප්‍රගමන ${PHASE_SI[pr.phase]} අදියරේදී අභ්‍යන්තර වර්ධනය ලැබෙන්නේ: ${phaseBody(pr.phase, 1)}`)]),
  ];

  // Timeline: 10 years back → 10 forward. Each year (1 July): life-cycle transits, outer planets to personal points,
  // progressed Moon sign and progressed lunar phase.
  const natal = { Sun: pt("Sun").lon, Moon: pt("Moon").lon, Venus: pt("Venus").lon, Asc: w.asc, MC: w.mc };
  const CYCLE: { body: WBody; natalOf: WBody; angle: number; orb: number; en: string; si: string; v: number }[] = [
    { body: "Jupiter", natalOf: "Jupiter", angle: 0, orb: 5, en: "Jupiter return — a new 12-year cycle of growth and opportunity", si: "ගුරු ආපසු පැමිණීම — වර්ධනයේ හා අවස්ථාවල නව වසර 12 චක්‍රයක්", v: 1 },
    { body: "Saturn", natalOf: "Saturn", angle: 0, orb: 5, en: "Saturn return — the great test of adulthood: commitments, career and responsibility are rebuilt", si: "සෙනසුරු ආපසු පැමිණීම — වැඩිහිටි භාවයේ මහා පරීක්ෂාව: බැඳීම්, වෘත්තිය හා වගකීම් නැවත ගොඩනැගේ", v: -1 },
    { body: "Saturn", natalOf: "Saturn", angle: 180, orb: 5, en: "Saturn opposition — a half-way check on what you built", si: "සෙනසුරු සප්තම දෘෂ්ටිය — ගොඩනැගූ දේ අර්ධ මාර්ගයේ පරීක්ෂාව", v: -0.5 },
    { body: "Uranus", natalOf: "Uranus", angle: 180, orb: 4, en: "Uranus opposition (the mid-life awakening) — a strong urge for freedom and change", si: "යුරේනස් සප්තම දෘෂ්ටිය (මැදි වියේ අවදි වීම) — නිදහස හා වෙනස සඳහා දැඩි ආශාව", v: -0.5 },
    { body: "Uranus", natalOf: "Uranus", angle: 90, orb: 4, en: "Uranus square — breaking free of early patterns", si: "යුරේනස් කේන්ද්‍ර දෘෂ්ටිය — මුල් රටා බිඳ නිදහස් වීම", v: -0.5 },
    { body: "Neptune", natalOf: "Neptune", angle: 90, orb: 3, en: "Neptune square — old dreams dissolve; search for real meaning", si: "නෙප්චූන් කේන්ද්‍ර දෘෂ්ටිය — පැරණි සිහින දිය වී සැබෑ අරුත සෙවීම", v: -0.5 },
    { body: "Pluto", natalOf: "Pluto", angle: 90, orb: 3, en: "Pluto square — deep personal transformation and facing power issues", si: "ප්ලූටෝ කේන්ද්‍ර දෘෂ්ටිය — ගැඹුරු පෞද්ගලික පරිවර්තනය හා බල ගැටලුවලට මුහුණ දීම", v: -0.5 },
  ];
  const OUTER: WBody[] = ["Saturn", "Uranus", "Neptune", "Pluto"];
  const TGT: [keyof typeof natal, string, string][] = [["Sun", "Sun", "සූර්යයා"], ["Moon", "Moon", "චන්ද්‍රයා"], ["Venus", "Venus", "සිකුරු"], ["Asc", "Ascendant", "ලග්නය"], ["MC", "Midheaven", "මධ්‍ය අහස"]];
  const ASP: [string, string, number][] = [["conjunct", "යුතියේ", 0], ["square", "කේන්ද්‍ර දෘෂ්ටියේ", 90], ["trine", "ත්‍රිකෝණයේ", 120], ["opposite", "සප්තම දෘෂ්ටියේ", 180]];
  const timing: TimingItem[] = [];
  for (let y = year - 10; y <= year + 10; y++) {
    if (y < birthYear) continue;
    const d = new Date(Date.UTC(y, 6, 1));
    const en: string[] = [], si: string[] = [];
    let s = 0;
    for (const c of CYCLE) {
      if (Math.abs(sep(tropical(c.body, d), pt(c.natalOf).lon) - c.angle) <= c.orb) { en.push(c.en); si.push(c.si); s += c.v; }
    }
    for (const b of OUTER) {
      const lon = tropical(b, d);
      for (const [k, ten, tsi] of TGT) for (const [an, asi, ang] of ASP) {
        if (Math.abs(sep(lon, natal[k]) - ang) > (b === "Saturn" ? 4 : 2.5)) continue;
        en.push(`${b} ${an} ${ten}`); si.push(`${W_BODY_SI[b]} ${tsi} සමඟ ${asi}`);
        s += ang === 120 ? 0.5 : b === "Neptune" && ang === 0 ? -0.25 : -0.5;
      }
    }
    const pm = Math.floor(progressedLon(input, "Moon", d) / 30);
    const ph = Math.floor(((((progressedLon(input, "Moon", d) - progressedLon(input, "Sun", d)) % 360) + 360) % 360) / 45);
    timing.push({
      when: bi(`${y} · progressed Moon ${W_SIGNS[pm].name} · ${MOON_PHASES[ph]} phase`, `${y} · ප්‍රගමන චන්ද්‍රයා ${W_SIGN_SI[pm]} · ${PHASE_SI[ph]} අදියර`),
      text: bi(
        `${en.length ? en.join("; ") + "." : "No major outer-planet cycle touches your key points — a year to follow your own plans."} Emotional tone: ${COMPOSITE_STYLE[pm][0]}. ${s >= 0.5 ? "Supportive year." : s <= -1 ? "A year of big inner and outer change — go slowly and stay honest with yourself; it leads to growth." : ""}`.trim(),
        `${si.length ? si.join("; ") + "." : "ඔබේ ප්‍රධාන ලක්ෂ්‍යවලට ප්‍රධාන බාහිර ග්‍රහ චක්‍රයක් නැත — ඔබේම සැලසුම් අනුගමනය කිරීමට වසරකි."} හැඟීම්බර ස්වභාවය: ${COMPOSITE_STYLE[pm][1]}. ${s >= 0.5 ? "සහාය ලැබෙන වසරකි." : s <= -1 ? "අභ්‍යන්තර හා බාහිර විශාල වෙනස්කම් ඇති වසරකි — සෙමින් යන්න, ඔබටම අවංක වන්න; එය වර්ධනයට මඟ පාදයි." : ""}`.trim(),
      ),
      score: scoreOf(s, 0.5, -1), current: y === year, past: y < year,
    });
  }

  const hard = hits.filter((h) => h.good < 0 && h.transiter !== "Mars" && h.transiter !== "Jupiter");
  return {
    id: "american",
    name: bi("American astrology", "ඇමරිකානු ජ්‍යොතිෂය"),
    overview: [
      bi(`American astrology is modern, psychological Western astrology. It reads your ${W_SIGNS[sunSign].name} Sun sign through solar houses (the 12 life areas counted from the Sun sign), follows how you mature through secondary progressions ("a day for a year"), and times events with exact-date transits.`, `ඇමරිකානු ජ්‍යොතිෂය නූතන, මනෝවිද්‍යාත්මක බටහිර ජ්‍යොතිෂයයි. එය ඔබේ ${W_SIGN_SI[sunSign]} සූර්ය රාශිය සූර්ය භාව (සූර්ය රාශියේ සිට ගණන් කරන ජීවන අංශ 12) හරහා කියවයි, ද්විතීයික ප්‍රගමන ("දිනයකට වසරක්") මගින් ඔබ පරිණත වන ආකාරය අනුගමනය කරයි, නිශ්චිත දින සහිත ගෝචරවලින් සිදුවීම් කාලනිර්ණය කරයි.`),
      bi(`Right now: ${slowNow.map((x) => `${x.b} in solar house ${x.house}`).join(", ")}. Progressed Moon in ${W_SIGNS[pm].name}, ${MOON_PHASES[pr.phase]} phase. ${hits.filter((h) => h.transiter !== "Mars").length} slow-planet transits become exact in the next 12 months.`, `දැන්: ${slowNow.map((x) => `${W_BODY_SI[x.b]} ${x.house} වැනි සූර්ය භාවයේ`).join(", ")}. ප්‍රගමන චන්ද්‍රයා ${W_SIGN_SI[pm]} හි, ${PHASE_SI[pr.phase]} අදියර. ඉදිරි මාස 12 තුළ මන්දගාමී ග්‍රහ ගෝචර ${hits.filter((h) => h.transiter !== "Mars").length}ක් නිශ්චිත වේ.`),
    ],
    areas,
    timing,
    advice: [
      bi("Use Jupiter transits (green) to launch, apply, ask and expand; use Saturn transits to finish, commit and simplify.", "දියත් කිරීමට, අයදුම් කිරීමට, ඉල්ලීමට හා ව්‍යාප්ත කිරීමට ගුරු ගෝචර (කොළ) භාවිත කරන්න; අවසන් කිරීමට, කැපවීමට හා සරල කිරීමට සෙනසුරු ගෝචර භාවිත කරන්න."),
      bi(`When your progressed Moon changes sign (about every 2½ years) a new emotional chapter starts — notice what you need now and adjust your home and routines.`, `ප්‍රගමන චන්ද්‍රයා රාශිය මාරු කරන විට (වසර 2½කට වරක්) නව හැඟීම්බර පරිච්ඡේදයක් ආරම්භ වේ — දැන් ඔබට අවශ්‍ය දේ හඳුනාගෙන නිවස හා චර්යාව සකසන්න.`),
    ],
    remedies: [
      ...hard.slice(0, 3).map((h) => bi(`For ${h.transiter} ${ASPECT_NAME[h.type][0]} your ${PT_EN(h.natal)} (around ${dEn(h.exact)}): don't fight the pressure — ${h.transiter === "Saturn" ? "plan, keep promises small and realistic, and rest well" : h.transiter === "Uranus" ? "leave room for change, avoid rash decisions, and keep a backup plan" : h.transiter === "Neptune" ? "get facts in writing, avoid escapism, meditate or pray" : "let go of control, face what is hidden, and talk to someone you trust"}.`, `${dSi(h.exact)} පමණ ඔබේ ${PT_SI(h.natal)} සමඟ ${W_BODY_SI[h.transiter]} ${ASPECT_NAME[h.type][1]} සඳහා: පීඩනයට එරෙහිව සටන් නොකරන්න — ${h.transiter === "Saturn" ? "සැලසුම් කරන්න, පොරොන්දු කුඩා හා යථාර්ථවාදී කරන්න, හොඳින් විවේක ගන්න" : h.transiter === "Uranus" ? "වෙනසට ඉඩ දෙන්න, ඉක්මන් තීරණ වළකින්න, විකල්ප සැලැස්මක් තබා ගන්න" : h.transiter === "Neptune" ? "කරුණු ලිඛිතව ලබා ගන්න, පලායාම වළකින්න, භාවනා හෝ යාච්ඤා කරන්න" : "පාලනය අත්හරින්න, සැඟවුණු දේට මුහුණ දෙන්න, විශ්වාසවන්ත අයෙකු සමඟ කතා කරන්න"}.`)),
      bi("The American approach to remedies is awareness and self-work: journaling at each progressed New Moon phase, setting intentions on Jupiter transits, and counselling or honest talk during Pluto and Saturn periods.", "ඇමරිකානු ක්‍රමයේ පිළියම දැනුවත්භාවය හා ස්වයං වැඩයි: සෑම ප්‍රගමන නව චන්ද්‍ර අදියරකම දිනපොත ලිවීම, ගුරු ගෝචරවලදී අරමුණු තැබීම, ප්ලූටෝ හා සෙනසුරු කාලවලදී උපදේශනය හෝ අවංක කතාබහ."),
    ],
    method: bi("Tropical zodiac (astronomy-engine). Solar houses counted from the Sun sign; current slow planets' solar houses; secondary progressions (birth + age in days); transits found day by day for the next 365 days (orb 1°, Mars 1.5°); timeline = 1 July each year: outer-planet life cycles to their own natal places and Saturn/Uranus/Neptune/Pluto aspects to natal Sun, Moon, Venus, Ascendant and Midheaven (orb 4° Saturn, 2.5° others), with the progressed Moon sign and lunar phase.", "සායන රාශි චක්‍රය; සූර්ය රාශියේ සිට සූර්ය භාව; ද්විතීයික ප්‍රගමන; ඉදිරි දින 365 ගෝචර; කාල රේඛාව = වාර්ෂික බාහිර ග්‍රහ චක්‍ර හා ප්‍රගමන චන්ද්‍රයා."),
  };
}
