// Written reading for Uranian astrology — from planetary pictures on the 90° dial and solar-arc directions.
// Each factor's keywords follow the Hamburg School's standard meanings; pictures are read as
// "A/B = C: C activates the combination of A and B" — no invented positions, only computed contacts.
import { solarArcHits, type Picture, type UranianChart } from "../uranian/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

export const U_KEY: Record<string, { en: string; si: string; tone: number; name: string }> = {
  "Aries Point": { en: "the world, the public, recognition", si: "ලෝකය, මහජනතාව, පිළිගැනීම", tone: 0, name: "ආරිස් ලක්ෂ්‍යය" },
  MC: { en: "the self, the soul, goals", si: "ආත්මය, ඉලක්ක", tone: 0, name: "මධ්‍ය අහස" },
  Asc: { en: "your surroundings, the place, other people around you", si: "වටපිටාව, ස්ථානය, අවට මිනිසුන්", tone: 0, name: "ලග්නය" },
  Node: { en: "connections, associations, contacts", si: "සම්බන්ධතා, සංගම්", tone: 0, name: "පාතය" },
  Sun: { en: "the body, vitality, men, the day", si: "ශරීරය, ජීව ශක්තිය, පිරිමින්", tone: 1, name: "ඉරු" },
  Moon: { en: "feelings, the soul, women, the public mood", si: "හැඟීම්, ගැහැනුන්, මහජන මනෝභාවය", tone: 0, name: "සඳු" },
  Mercury: { en: "thinking, speech, news, travel", si: "චින්තනය, කථනය, පුවත්, ගමන්", tone: 0, name: "බුධ" },
  Venus: { en: "love, beauty, art, pleasure", si: "ආදරය, අලංකාරය, කලාව, සතුට", tone: 2, name: "සිකුරු" },
  Mars: { en: "energy, action, men, conflict", si: "ශක්තිය, ක්‍රියාව, ගැටුම්", tone: -1, name: "කුජ" },
  Jupiter: { en: "happiness, growth, abundance, success", si: "සතුට, වර්ධනය, බහුලත්වය, සාර්ථකත්වය", tone: 2, name: "ගුරු" },
  Saturn: { en: "separation, restriction, seriousness, endurance", si: "වෙන්වීම, සීමා, බැරෑරුම්කම, ඉවසීම", tone: -2, name: "සෙනසුරු" },
  Uranus: { en: "sudden change, tension, innovation", si: "හදිසි වෙනස, ආතතිය, නවෝත්පාදනය", tone: -1, name: "යුරේනස්" },
  Neptune: { en: "dissolution, the unreal, inspiration, illusion", si: "දියවීම, මායාව, ආශ්වාදය", tone: -1, name: "නෙප්චූන්" },
  Pluto: { en: "transformation, power, the masses", si: "පරිවර්තනය, බලය, ජනකාය", tone: 0, name: "ප්ලූටෝ" },
  Cupido: { en: "family, groups, art, marriage, community", si: "පවුල, කණ්ඩායම්, කලාව, විවාහය, ප්‍රජාව", tone: 1, name: "කියුපිඩෝ" },
  Hades: { en: "the past, the hidden, decay, illness, poverty — also deep research", si: "අතීතය, සැඟවුණු දේ, දිරාපත්වීම, රෝග, දිළිඳුකම — ගැඹුරු පර්යේෂණය ද", tone: -2, name: "හේඩීස්" },
  Zeus: { en: "leadership, creative drive, machines, fire, procreation", si: "නායකත්වය, නිර්මාණ ශක්තිය, යන්ත්‍ර, ගින්න", tone: 1, name: "සියුස්" },
  Kronos: { en: "authority, high position, expertise, the boss", si: "බලධාරිත්වය, ඉහළ තනතුර, ප්‍රවීණත්වය, ප්‍රධානියා", tone: 1, name: "ක්‍රොනොස්" },
  Apollon: { en: "expansion, commerce, science, wide success", si: "ව්‍යාප්තිය, වාණිජ්‍යය, විද්‍යාව, පුළුල් සාර්ථකත්වය", tone: 2, name: "ඇපලෝන්" },
  Admetos: { en: "depth, endurance, stagnation, land and raw materials", si: "ගැඹුර, ඉවසීම, එකතැන පල්වීම, ඉඩම් හා අමුද්‍රව්‍ය", tone: -1, name: "ඇඩ්මෙටොස්" },
  Vulkanus: { en: "immense force, intensity, power", si: "අතිමහත් බලය, තීව්‍රතාව", tone: 0, name: "වල්කනස්" },
  Poseidon: { en: "spirit, ideas, truth, enlightenment", si: "ආත්මය, අදහස්, සත්‍යය, බුද්ධිය", tone: 1, name: "පොසයිඩන්" },
};
const nm = (id: string): Bi => [id, U_KEY[id]?.name ?? id];
const tone = (ids: string[]) => ids.reduce((s, id) => s + (U_KEY[id]?.tone ?? 0), 0);
export const picText = (p: Picture): Bi => [
  `${p.a}/${p.b} = ${p.c} (orb ${p.orb.toFixed(2)}°): ${U_KEY[p.c].en} is tied to the meeting of ${U_KEY[p.a].en} and ${U_KEY[p.b].en}.`,
  `${nm(p.a)[1]}/${nm(p.b)[1]} = ${nm(p.c)[1]} (පරතරය ${p.orb.toFixed(2)}°): ${U_KEY[p.c].si} — ${U_KEY[p.a].si} සහ ${U_KEY[p.b].si} එක්වීමට බැඳී ඇත.`,
];

const AREAS: [AreaReading["area"], string[], Bi][] = [
  ["personality", ["Asc", "MC", "Sun"], ["Pictures touching MC (the self), Asc (your surroundings) and the Sun (the body) describe who you are.", "MC (ආත්මය), ලග්නය (වටපිටාව) සහ ඉරු (ශරීරය) ස්පර්ශ කරන රූප ඔබ කවුදැයි විස්තර කරයි."]],
  ["career", ["MC", "Kronos", "Saturn", "Aries Point", "Zeus"], ["Career is read from MC, Kronos (authority), Zeus (drive), Saturn and the Aries Point (public recognition).", "වෘත්තිය MC, ක්‍රොනොස් (බලය), සියුස් (උත්සාහය), සෙනසුරු සහ ආරිස් ලක්ෂ්‍යය (මහජන පිළිගැනීම) මගින් කියවේ."]],
  ["money", ["Jupiter", "Apollon", "Venus"], ["Wealth pictures involve Jupiter (abundance), Apollon (commerce) and Venus (possessions).", "ධන රූප ගුරු (බහුලත්වය), ඇපලෝන් (වාණිජ්‍යය) සහ සිකුරු (දේපළ) සම්බන්ධ වේ."]],
  ["marriage", ["Venus", "Cupido", "Moon", "Node"], ["Love and marriage come from Venus, Cupido (marriage, family), the Moon and the Node (connections).", "ආදරය හා විවාහය සිකුරු, කියුපිඩෝ (විවාහය, පවුල), සඳු සහ පාතය (සම්බන්ධතා) මගින්."]],
  ["health", ["Sun", "Asc", "Hades", "Saturn", "Mars"], ["Health is watched through the Sun and Asc (body) and their contacts with Hades, Saturn and Mars.", "සෞඛ්‍යය ඉරු සහ ලග්නය (ශරීරය) හේඩීස්, සෙනසුරු සහ කුජ සමඟ ඇති සම්බන්ධතා හරහා."]],
  ["family", ["Cupido", "Moon", "Admetos"], ["Family and home come from Cupido (family), the Moon (mother, home) and Admetos (land, roots).", "පවුල හා නිවස කියුපිඩෝ, සඳු (මව, නිවස) සහ ඇඩ්මෙටොස් (ඉඩම, මුල්) මගින්."]],
  ["spiritual", ["Poseidon", "Neptune", "Apollon"], ["Spiritual and intellectual life: Poseidon (truth, spirit), Neptune and Apollon (science).", "ආධ්‍යාත්මික හා බුද්ධිමය ජීවිතය: පොසයිඩන්, නෙප්චූන් සහ ඇපලෝන්."]],
];

export function uranianReading(c: UranianChart, now: number): SystemReading {
  const areas: AreaReading[] = AREAS.map(([area, keys, intro]) => {
    const ps = c.pictures.filter((p) => keys.includes(p.c) || keys.includes(p.a) || keys.includes(p.b)).slice(0, 5);
    const s = ps.reduce((a, p) => a + tone([p.a, p.b, p.c]), 0) / Math.max(1, ps.length);
    return {
      area, score: scoreOf(s, 1.5, -1),
      text: [intro, ...(ps.length ? ps.map(picText) : [bi("No exact pictures (within 1°) touch these factors — this area runs on its natal sign placements rather than strong configurations.", "මෙම සාධක ස්පර්ශ කරන නිවැරදි රූප (1° තුළ) නැත — මෙම අංශය ශක්තිමත් වින්‍යාසවලට වඩා ස්වභාවික පිහිටීම් මත ක්‍රියා කරයි.")])],
      why: ps.map((p) => bi(`${p.a} ${c.factors.find((f) => f.id === p.a)!.lon.toFixed(1)}°, ${p.b} ${c.factors.find((f) => f.id === p.b)!.lon.toFixed(1)}° → midpoint on the 90° dial ${(((c.factors.find((f) => f.id === p.a)!.lon + c.factors.find((f) => f.id === p.b)!.lon) / 2) % 90).toFixed(1)}°, ${p.c} at ${(c.factors.find((f) => f.id === p.c)!.lon % 90).toFixed(1)}°`, `${nm(p.a)[1]} ${c.factors.find((f) => f.id === p.a)!.lon.toFixed(1)}°, ${nm(p.b)[1]} ${c.factors.find((f) => f.id === p.b)!.lon.toFixed(1)}° → 90° ඩයලයේ මධ්‍ය ලක්ෂ්‍යය, ${nm(p.c)[1]} ${(c.factors.find((f) => f.id === p.c)!.lon % 90).toFixed(1)}°`)),
    };
  });

  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    const age = y + 0.5 - (c.birthYear + 0.5);
    if (age < 0) continue;
    const arc = c.solarArc(age);
    const hits = solarArcHits(c, arc).filter((h) => h.directed !== h.natal).slice(0, 4);
    const s = hits.reduce((a, h) => a + tone([h.directed, ...h.natal.split("/")]), 0) / Math.max(1, hits.length);
    const desc = (h: { directed: string; natal: string }): Bi => {
      const parts = h.natal.split("/");
      return [`solar-arc ${h.directed} (${U_KEY[h.directed]?.en}) reaches ${h.natal} (${parts.map((p) => U_KEY[p]?.en).join(" + ")})`, `සූර්ය-චාප ${nm(h.directed)[1]} (${U_KEY[h.directed]?.si}) → ${parts.map((p) => nm(p)[1]).join("/")} (${parts.map((p) => U_KEY[p]?.si).join(" + ")})`];
    };
    timing.push({
      when: bi(`${y} · age ${Math.round(age)} · solar arc ${arc.toFixed(1)}°`, `${y} · වයස ${Math.round(age)} · සූර්ය චාපය ${arc.toFixed(1)}°`),
      text: hits.length
        ? bi(`Active directions: ${hits.map((h) => desc(h)[0]).join("; ")}.`, `සක්‍රිය දිශානති: ${hits.map((h) => desc(h)[1]).join("; ")}.`)
        : bi("No exact solar-arc contacts this year — a quieter, consolidating year.", "මෙම වසරේ නිවැරදි සූර්ය-චාප සම්බන්ධතා නැත — නිහඬ, ස්ථාවර කරන වසරකි."),
      score: hits.length ? scoreOf(s, 1.5, -1) : 0, current: y === now, past: y < now,
    });
  }

  const strongest = c.pictures.slice(0, 3);
  return {
    id: "uranian",
    name: bi("Uranian astrology (Hamburg School)", "යුරේනියන් ජ්‍යොතිෂය (හැම්බර්ග් පාසල)"),
    overview: [
      bi(`The Hamburg School ignores signs and houses as the main tool and looks only at exact geometry on the 90° dial. Your chart has ${c.pictures.length} planetary pictures within 1°. The tightest: ${strongest.map((p) => `${p.a}/${p.b} = ${p.c}`).join(", ")}.`, `හැම්බර්ග් පාසල රාශි හා භාව ප්‍රධාන මෙවලම ලෙස නොසලකා 90° ඩයලයේ නිවැරදි ජ්‍යාමිතිය පමණක් බලයි. ඔබේ කේන්දරයේ 1° තුළ ග්‍රහ රූප ${c.pictures.length}ක් ඇත. වඩාත් නිවැරදි: ${strongest.map((p) => `${nm(p.a)[1]}/${nm(p.b)[1]} = ${nm(p.c)[1]}`).join(", ")}.`),
      bi("Note: the eight Trans-Neptunian Points (Cupido to Poseidon) are hypothetical points defined by Alfred Witte and Friedrich Sieggrün — not real planets.", "සටහන: ට්‍රාන්ස්-නෙප්චූනියන් ලක්ෂ්‍ය අට (කියුපිඩෝ සිට පොසයිඩන් දක්වා) ඇල්ෆ්‍රඩ් විට්ටේ සහ ෆ්‍රෙඩ්රික් සීග්‍රූන් නිර්වචනය කළ උපකල්පිත ලක්ෂ්‍ය වේ — සැබෑ ග්‍රහලෝක නොවේ."),
    ],
    areas,
    timing,
    advice: [
      bi(`Your tightest picture, ${strongest[0] ? `${strongest[0].a}/${strongest[0].b} = ${strongest[0].c}` : "—"}, is a lifelong theme — use it consciously.`, `ඔබේ වඩාත් නිවැරදි රූපය ${strongest[0] ? `${nm(strongest[0].a)[1]}/${nm(strongest[0].b)[1]} = ${nm(strongest[0].c)[1]}` : "—"} ජීවිත කාලීන තේමාවකි — එය සවිඥානිකව භාවිත කරන්න.`),
      bi("Watch the years in the timeline where solar-arc Saturn, Hades or Mars reach your personal points; plan launches for years when Jupiter, Venus, Apollon or Kronos do.", "සූර්ය-චාප සෙනසුරු, හේඩීස් හෝ කුජ ඔබේ පුද්ගලික ලක්ෂ්‍යවලට පැමිණෙන වසර ගැන සැලකිලිමත් වන්න; ගුරු, සිකුරු, ඇපලෝන් හෝ ක්‍රොනොස් පැමිණෙන වසරවල ආරම්භ සැලසුම් කරන්න."),
    ],
    remedies: [
      bi("Uranian astrology is a technical, predictive method and prescribes no rituals. Its 'remedy' is foresight: know when a difficult direction is exact (it lasts roughly a year on either side of 1°) and prepare.", "යුරේනියන් ජ්‍යොතිෂය තාක්ෂණික, පුරෝකථන ක්‍රමයක් වන අතර චාරිත්‍ර නියම නොකරයි. එහි 'පිළියම' පූර්ව දැනුමයි: අපහසු දිශානතියක් නිවැරදි වන විට දැන සූදානම් වන්න."),
      bi("Use the good pictures actively: Witte taught that a configuration expresses at its best when you choose its highest meaning (e.g. Saturn as discipline rather than loss).", "හොඳ රූප ක්‍රියාශීලීව භාවිත කරන්න: විට්ටේ ඉගැන්වූයේ ඔබ එහි ඉහළම අර්ථය තෝරාගත් විට වින්‍යාසය හොඳින්ම ප්‍රකාශ වන බවයි (උදා: සෙනසුරු පාඩුවක් නොව විනයක් ලෙස)."),
    ],
    method: bi("Hamburg School: tropical zodiac, 90° dial, planetary pictures within 1°, personal points (Aries Point, MC, Asc, mean Node, Sun, Moon), solar-arc directions (secondary-progressed Sun arc) to factors and personal midpoints. TNP positions from the Witte/Sieggrün/Neely elements (Swiss Ephemeris seorbel.txt), verified against Swiss Ephemeris to 0.01°.", "හැම්බර්ග් පාසල: 90° ඩයලය, 1° තුළ ග්‍රහ රූප, පුද්ගලික ලක්ෂ්‍ය, සූර්ය-චාප දිශානති; TNP ස්ථාන ස්විස් එෆෙමෙරිස් මූලද්‍රව්‍ය අනුව."),
  };
}
