import type { PlanetId } from "./constants";
import { houseFrom, type Chart } from "./engine";

/** Practical life changes that ease each planet's karma (karma is changed by action — kriya). */
export const LIFE_CHANGES: Record<PlanetId, string[]> = {
  Sun: [
    "Wake before sunrise and offer water to the rising Sun (Surya namaskar / Arghya).",
    "Respect and care for your father and elders; mend any quarrel with authority figures.",
    "Keep your word and avoid ego and pride — lead by serving.",
    "Build a regular routine and look after your heart and eyesight.",
  ],
  Moon: [
    "Honour and care for your mother; spend time near water and nature.",
    "Meditate daily to calm the mind; keep a regular sleep schedule.",
    "Drink enough water, avoid alcohol and reduce late-night screen time.",
    "Observe Poya (full-moon) days with sil (precepts) or quiet reflection.",
  ],
  Mars: [
    "Channel energy into sport, exercise or physical work every day.",
    "Control anger — count to ten, walk away, speak later.",
    "Support your brothers and sisters; resolve land or property disputes peacefully.",
    "Donate blood or help people in emergencies; drive carefully.",
  ],
  Mercury: [
    "Keep learning: read, study a language or a new skill each year.",
    "Speak truthfully and kindly; avoid gossip and lies in business.",
    "Keep accounts clean and honest; help children with their education.",
    "Calm a busy mind with breathing exercises (pranayama/ānāpānasati).",
  ],
  Jupiter: [
    "Respect teachers, monks and gurus; seek wise counsel before big decisions.",
    "Give knowledge freely — teach, mentor or support a school.",
    "Live by dharma: honesty, gratitude and generosity bring Jupiter's grace.",
    "Watch weight and liver health; avoid over-indulgence.",
  ],
  Venus: [
    "Treat your spouse/partner and all women with respect and kindness.",
    "Keep your surroundings clean and beautiful; enjoy art and music in moderation.",
    "Avoid excess in pleasures, spending and luxury.",
    "Be faithful in relationships — loyalty strengthens Venus.",
  ],
  Saturn: [
    "Be disciplined and punctual; finish what you start.",
    "Serve the elderly, the poor, labourers and the disabled — this is Saturn's greatest remedy.",
    "Accept delays with patience; work honestly even when no one is watching.",
    "Avoid alcohol, meat on Saturdays and dishonest shortcuts.",
  ],
  Rahu: [
    "Avoid shortcuts, gambling, intoxicants and deceptive deals.",
    "Stay grounded: keep a simple daily routine and reduce anxiety and overthinking.",
    "Respect people of all backgrounds; help outcasts and stray animals.",
    "Use technology wisely and limit social-media obsession.",
  ],
  Ketu: [
    "Develop a spiritual practice — meditation, chanting or pilgrimage.",
    "Let go of past grudges; practise forgiveness daily.",
    "Feed dogs and help spiritual or charitable institutions.",
    "Stay focused — finish tasks before starting new ones.",
  ],
};

export const KARMA_PATH: { title: string; text: string }[] = [
  { title: "Sīla — moral conduct", text: "Keep the five precepts: no harm to living beings, no stealing, no sexual misconduct, no false speech, no intoxicants. Good conduct is the root that weakens negative karma." },
  { title: "Dāna — generosity", text: "Give regularly — food, time, money or knowledge — without expecting return. Giving on your weak planet's day multiplies the benefit." },
  { title: "Bhāvanā — meditation", text: "Ten to twenty minutes of daily meditation (mettā / loving-kindness or breath) calms the Moon and Mercury and reduces the impact of difficult periods." },
  { title: "Sevā — service", text: "Serve parents, elders, teachers and the needy. Service is the most powerful remedy for Saturn, Rahu and Ketu karma." },
  { title: "Prāyaścitta — making amends", text: "Apologise sincerely to those you have hurt and repair what you can. Karma eases when the heart changes and actions follow." },
  { title: "Puṇya — merit-making", text: "Bodhi Pooja, Pirith chanting, Navagraha Shanthi, temple worship or almsgiving (dāna) on auspicious days create merit that protects you during hard dasha periods." },
  { title: "Purushakāra — your effort", text: "Astrology shows tendencies, not a fixed fate. Your effort (purushakāra) and good actions today are the karma that shapes tomorrow." },
];

/** Planets needing remedies in a chart, with the reason. */
export function chartKarmaPlanets(chart: Chart, now = new Date()): { id: PlanetId; reasons: string[] }[] {
  const out = new Map<PlanetId, string[]>();
  const add = (id: PlanetId, r: string) => out.set(id, [...(out.get(id) ?? []), r]);
  for (const p of Object.values(chart.planets)) {
    if (p.dignity === "Debilitated") add(p.id, "debilitated (neecha)");
    if (p.combust) add(p.id, "combust by the Sun");
    if ([6, 8, 12].includes(p.house) && p.id !== "Rahu" && p.id !== "Ketu") add(p.id, `placed in the ${p.house}th house (dusthana)`);
    if (p.dignity === "Enemy") add(p.id, "in an enemy sign");
  }
  const md = chart.dashas.find((d) => d.start <= now && d.end > now);
  if (md) add(md.lord, "lord of your current Mahadasha");
  const ad = md?.sub.find((s) => s.start <= now && s.end > now);
  if (ad && ad.lord !== md?.lord) add(ad.lord, "lord of your current Antardasha");
  add("Rahu", "Rahu–Ketu axis (karmic nodes) — present in every chart");
  add("Ketu", "Rahu–Ketu axis (karmic nodes) — past-life karma");
  return [...out.entries()].map(([id, reasons]) => ({ id, reasons }));
}

export function saturnTransitNote(chart: Chart, saturnSign: number) {
  const h = houseFrom(chart.planets.Moon.sign, saturnSign);
  if ([12, 1, 2].includes(h)) return "Sade Sati is running — Saturn remedies are especially important now.";
  if (h === 8 || h === 4) return "Saturn transits a sensitive house from your Moon — follow Saturn remedies.";
  return null;
}
