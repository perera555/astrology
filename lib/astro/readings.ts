import { HOUSES, NAKSHATRAS, PLANETS, SIGNS, type PlanetId } from "./constants";
import { currentTransits, houseFrom, lordOfHouse, type Chart } from "./engine";

export const LAGNA_TEXT: string[] = [
  "Mesha (Aries) Lagna gives a pioneering, courageous and energetic nature. You act quickly, love challenges and prefer to lead rather than follow. Mars as your lagna lord brings a strong body, quick temper that cools fast, and success through initiative. Learn patience and finish what you start.",
  "Vrishabha (Taurus) Lagna gives a steady, patient and pleasure-loving nature. Venus as lagna lord grants charm, an artistic eye, love of good food, music and comfort, and a strong drive to build lasting wealth. You are loyal and reliable, though stubborn once your mind is made up.",
  "Mithuna (Gemini) Lagna gives a quick, curious and communicative mind. Mercury as lagna lord brings wit, adaptability, talent for languages, trade, writing and technology. You enjoy variety and learning; guard against scattering your energy across too many projects.",
  "Kataka (Cancer) Lagna gives a caring, sensitive and intuitive nature. The Moon as lagna lord makes you deeply attached to home, mother and family, with a strong memory and imagination. Your moods move like tides; emotional security is the key to your success.",
  "Simha (Leo) Lagna gives a royal, dignified and generous personality. With the Sun as lagna lord you are a natural leader with strong willpower, pride and a wish to be respected. Government, management and creative leadership suit you. Avoid ego clashes.",
  "Kanya (Virgo) Lagna gives a practical, analytical and service-minded nature. Mercury as lagna lord brings intelligence, attention to detail, skill in health, accounts, writing and analysis. You are modest and helpful but can worry too much — trust yourself more.",
  "Thula (Libra) Lagna gives a balanced, diplomatic and refined nature. Venus as lagna lord grants beauty, social grace, a love of fairness, art and partnership. You are a natural negotiator; business and law suit you. Avoid indecision when life demands a firm choice.",
  "Vrischika (Scorpio) Lagna gives an intense, determined and secretive nature. Mars as lagna lord brings deep willpower, research ability, resilience and the power to transform. You feel deeply and remember everything; channel that power into healing, research or strategy.",
  "Dhanu (Sagittarius) Lagna gives an optimistic, honest and philosophical nature. Jupiter as lagna lord blesses you with wisdom, faith, good fortune, love of travel and higher learning. Teaching, law, religion and advising suit you. Speak truth with kindness.",
  "Makara (Capricorn) Lagna gives a disciplined, ambitious and responsible nature. Saturn as lagna lord brings slow but solid rise, endurance and practical wisdom. Success grows steadily with age. Make room for joy and rest alongside hard work.",
  "Kumbha (Aquarius) Lagna gives an independent, humanitarian and inventive nature. Saturn as lagna lord gives a serious, thoughtful mind interested in science, technology, society and service. You value friendship and ideals; you may be ahead of your time.",
  "Meena (Pisces) Lagna gives a compassionate, imaginative and spiritual nature. Jupiter as lagna lord grants kindness, intuition, artistic and devotional talent. You absorb the feelings of others easily; protect your energy and set healthy boundaries.",
];

export const MOON_SIGN_TEXT: string[] = [
  "Moon in Mesha: an energetic, impulsive mind that needs action and independence. Emotions flare and settle quickly.",
  "Moon in Vrishabha (exalted): a calm, stable and contented mind. Strong attachment to family, beauty and security. A very fortunate placement.",
  "Moon in Mithuna: a restless, curious mind that loves conversation, reading and travel. Emotions are processed by talking them through.",
  "Moon in Kataka (own sign): a deeply caring, nurturing mind with powerful intuition and strong bond with the mother.",
  "Moon in Simha: a proud, warm-hearted mind that needs recognition and loyalty. Generous, dramatic and protective of loved ones.",
  "Moon in Kanya: a practical, analytical mind. You show love through service and care, but must avoid overthinking and worry.",
  "Moon in Thula: a sociable, harmony-seeking mind. Relationships and beauty bring emotional fulfilment; dislike of conflict.",
  "Moon in Vrischika (debilitated): an intense, private and deeply emotional mind. Great inner strength develops through life's tests; meditation is healing.",
  "Moon in Dhanu: an optimistic, freedom-loving mind drawn to philosophy, religion and travel. Honest and generous emotions.",
  "Moon in Makara: a serious, disciplined mind that controls emotions. Responsible and hard-working; learn to express feelings.",
  "Moon in Kumbha: a detached, humanitarian mind with original ideas. Friendship and causes matter deeply to you.",
  "Moon in Meena: a dreamy, compassionate and spiritual mind. Highly intuitive, artistic and sensitive to surroundings.",
];

export const NAKSHATRA_TEXT: string[] = [
  "Ashwini natives are quick, healing and pioneering — the swift horsemen of the gods. You start things fast, love helping others and have a youthful spirit.",
  "Bharani natives carry the energy of creation and restraint. Strong-willed, responsible and passionate, you can bear heavy burdens and transform them.",
  "Krittika natives are sharp, purifying and fiery. Honest to the point of bluntness, you cut through falsehood and protect those you love.",
  "Rohini natives are charming, creative and fertile in ideas. Lovers of beauty, comfort and nature, you attract wealth and affection.",
  "Mrigashira natives are seekers — curious, gentle and searching. You love travel, research and learning, always looking for something more.",
  "Ardra natives experience storms that clear the air. Intelligent, intense and transformative, you grow strongest after challenges.",
  "Punarvasu natives are blessed with renewal and return of light. Optimistic, generous and spiritual, you rise again after every fall.",
  "Pushya natives are nourishing and protective — the most auspicious nakshatra. Dutiful, wise and caring, you support many people.",
  "Ashlesha natives are perceptive and mystical, with serpent-like wisdom. Insightful, persuasive and intuitive; use your power ethically.",
  "Magha natives carry royal and ancestral power. Dignified, traditional and proud, you honour your lineage and command respect.",
  "Purva Phalguni natives are pleasure-loving, artistic and affectionate. Creative and social, you bring joy, rest and romance into life.",
  "Uttara Phalguni natives are generous, reliable friends and patrons. Kind, organized and helpful, you excel in partnerships and service.",
  "Hasta natives are skilful with the hands — clever, crafty and humorous. Healing, art, handicraft and business all flourish for you.",
  "Chitra natives are brilliant designers and makers. Attractive, stylish and creative, you build beautiful things and love to shine.",
  "Swati natives are independent like the wind. Flexible, diplomatic and business-minded, you seek freedom and balance.",
  "Vishakha natives are goal-oriented and determined. Ambitious and passionate, you pursue your aims until victory is reached.",
  "Anuradha natives are devoted friends and organisers. Loyal, disciplined and spiritual, you succeed through cooperation, often far from home.",
  "Jyeshtha natives are protective elders — courageous, resourceful and responsible. You rise to leadership, though you may feel alone at the top.",
  "Mula natives go to the root of things. Philosophical, investigative and bold, you uproot the old to find deeper truth.",
  "Purva Ashadha natives are invincible in spirit. Proud, persuasive and purifying, you inspire others and rarely give up.",
  "Uttara Ashadha natives win lasting victories. Ethical, responsible and patient, your success comes through righteousness and endurance.",
  "Shravana natives are great listeners and learners. Wise, well-informed and devoted, you gain through knowledge and good reputation.",
  "Dhanishta natives are rhythmic, wealthy and generous. Musical, ambitious and social, you shine in groups and gain prosperity.",
  "Shatabhisha natives are healers with a hundred physicians. Secretive, scientific and philosophical, you seek truth and cure.",
  "Purva Bhadrapada natives are intense idealists. Passionate, spiritual and sometimes extreme, you are capable of great sacrifice.",
  "Uttara Bhadrapada natives are calm, deep and wise. Self-controlled and compassionate, you carry the serenity of the deep ocean.",
  "Revati natives are gentle guides and nourishers. Kind, creative and spiritual, you protect travellers and the weak.",
];

/** Planet-in-house short interpretations [planet][house-1]. */
export const PLANET_IN_HOUSE: Record<PlanetId, string[]> = {
  Sun: [
    "Strong personality, leadership, good vitality and self-respect; may be proud or dominating.",
    "Earnings through government or authority; strong speech; family pride. Guard eyesight.",
    "Courageous and self-made; success through effort, writing or media. Good relations with authorities.",
    "Desire for property and status at home; possible tension in domestic peace. Father influences home life.",
    "Intelligent, proud of children; talent in politics, speculation, leadership in education.",
    "Victory over enemies, good health, success in service and competition. Excellent placement.",
    "Strong-willed partner; ego conflicts in marriage are possible. Business with government.",
    "Interest in research and occult; take care of health and heart; possible inheritance.",
    "Fortunate, religious, respectful of father and teachers; gains from government and travel.",
    "Excellent for career — status, fame, authority and possible government position. Digbala (directional strength).",
    "Gains from powerful people and government; ambitions fulfilled; influential friends.",
    "Expenses on status; work abroad or in hospitals/large institutions; spiritual inclination.",
  ],
  Moon: [
    "Attractive, emotional, popular and imaginative; mood follows the lunar phases.",
    "Sweet speech, wealth through family, food, liquids or public; fluctuating finances.",
    "Creative mind, love of travel, close bonds with siblings; talent in writing and arts.",
    "Very happy home life, love for mother, property and vehicles. Digbala (directional strength).",
    "Intelligent, emotional bond with children, creative and romantic nature.",
    "Mind affected by worries and work; care for digestion and emotional health. Service to others.",
    "Charming, emotional spouse; public dealings and business with people flourish.",
    "Emotional ups and downs; intuitive and psychic; care for health of mother and mind.",
    "Religious, fortunate, fond of pilgrimage and travel; blessings from mother.",
    "Public career, fame, work related to people, care, food or travel; changes in profession.",
    "Many friends, gains through women and the public; wishes fulfilled.",
    "Imaginative, spiritual, may live or travel abroad; expenses on comfort; care for sleep.",
  ],
  Mars: [
    "Bold, energetic, athletic and competitive; quick temper. Kuja dosha consideration for marriage.",
    "Harsh speech; earnings through land, engineering or technical work. Kuja dosha consideration.",
    "Very courageous; success through effort, sports, defence or technical skills. Excellent placement.",
    "Owns land/property but domestic quarrels possible. Kuja dosha consideration.",
    "Sharp intellect, competitive; strong-willed children; interest in sports and strategy.",
    "Defeats enemies, strong immunity; success in police, military, surgery, law. Excellent.",
    "Passionate but argumentative partnership. Kuja dosha — matching with care is advised.",
    "Sudden events, accidents or surgery possible; research ability. Kuja dosha consideration.",
    "Adventurous, independent beliefs; may differ with father or teachers; fortune through effort.",
    "Powerful career in engineering, defence, management, sports or surgery. Digbala.",
    "Gains through land, siblings, and bold action; ambitious goals achieved.",
    "Expenses, hidden enemies or travel abroad; manage anger and sleep. Kuja dosha consideration.",
  ],
  Mercury: [
    "Intelligent, youthful, witty and communicative; good at business and study. Digbala.",
    "Eloquent speech, wealth through trade, writing, teaching or accounting.",
    "Skilled communicator, writer, media or IT professional; good relations with siblings.",
    "Well educated, comfortable home, interest in books, vehicles and real estate.",
    "Sharp intellect, success in education, mathematics, speculation and creative writing.",
    "Analytical and clever with problems; careers in health, law, accounts or service.",
    "Intelligent, youthful partner; success in business partnerships and trade.",
    "Research-minded, interest in occult and secrets; gains through insurance or inheritance.",
    "Learned, interest in philosophy, higher studies and publishing; fortunate journeys.",
    "Career in business, communication, IT, teaching, banking or writing.",
    "Gains through intellect, trade and friends; multiple sources of income.",
    "Imaginative mind, foreign trade, spiritual studies; avoid nervous overthinking.",
  ],
  Jupiter: [
    "Wise, respected, ethical and fortunate; good health and protection by divine grace. Digbala.",
    "Wealthy family, sweet and truthful speech, good education; accumulates savings.",
    "Optimistic effort, good siblings; success through communication and teaching.",
    "Happy home, good mother, property, vehicles and higher education.",
    "Blessed with good children, intelligence, past-life merit and spiritual wisdom.",
    "Overcomes enemies by wisdom; career in service, law or medicine; watch weight and liver.",
    "Good, virtuous spouse; success in partnerships, law and counselling.",
    "Long life, interest in spirituality and occult; gains through inheritance.",
    "Highly fortunate, religious, respected father and teachers; excellent placement.",
    "Respected career in teaching, law, banking, advising or religion.",
    "Large gains, influential friends, fulfilment of desires and good elder siblings.",
    "Spiritual, charitable, may live abroad; expenses on good causes; moksha inclination.",
  ],
  Venus: [
    "Beautiful, charming, artistic and comfort-loving; attracts love and luxury.",
    "Sweet speech, wealth, good food, family harmony and artistic talents.",
    "Artistic communication, music, media and design; loving siblings.",
    "Luxurious home, beautiful vehicles, happiness and good relationship with mother. Digbala.",
    "Romantic, creative, artistic children; success in arts and entertainment.",
    "Challenges in love or health of reproductive system; service in arts/beauty fields.",
    "Attractive, loving spouse and happy marriage; success in business partnerships.",
    "Gains through spouse or inheritance; secret romance; interest in tantra and occult.",
    "Fortunate, devoted to arts and religion; gains through travel and foreign ties.",
    "Career in arts, fashion, beauty, hospitality, finance or entertainment.",
    "Wealth, luxury, many friends, gains through women and the arts.",
    "Enjoyment of pleasures, foreign travel, comfortable bed-life; expenses on luxuries.",
  ],
  Saturn: [
    "Serious, hard-working and mature; slow start in life with strong later rise.",
    "Saving nature, measured speech; wealth grows slowly but steadily; family duties.",
    "Persistent effort brings success; disciplined courage; long-lasting results.",
    "Responsibility at home; old property or delays in domestic happiness; hard-earned land.",
    "Few but responsible children or delays; serious, deep thinking mind.",
    "Victory over enemies and disease through discipline; good for service. Excellent.",
    "Delayed or mature marriage; loyal, older or serious partner. Digbala.",
    "Long life; chronic issues need care; interest in research and spiritual depth.",
    "Practical faith; fortune after struggle; respect for tradition and elders.",
    "Powerful career through discipline; rise to authority by hard work.",
    "Steady gains, elder friends, income from labour, land or industry. Excellent.",
    "Expenses, isolation or foreign residence; spiritual discipline; care for feet and sleep.",
  ],
  Rahu: [
    "Unconventional, ambitious personality; strong desire for recognition; foreign influence.",
    "Unusual sources of income; careful speech needed; foreign food or languages.",
    "Very courageous and bold; success in media, technology and risk-taking. Excellent.",
    "Restless home life; foreign property or vehicles; unusual mother or schooling.",
    "Unconventional intelligence; interest in speculation, tech and occult; care with children.",
    "Defeats enemies, success in competitions, foreign service or medicine. Excellent.",
    "Unconventional or foreign spouse; desire for partnerships; be honest in dealings.",
    "Sudden gains or losses, deep occult interest; take care with health and risk.",
    "Unorthodox beliefs; foreign teachers or travel; fortune through unusual paths.",
    "Strong worldly ambition; success in technology, politics or foreign companies.",
    "Huge gains, large networks, wishes fulfilled through unconventional means. Excellent.",
    "Foreign travel or settlement, hidden expenses; spiritual or secret pursuits.",
  ],
  Ketu: [
    "Spiritual, intuitive and detached; may feel misunderstood; strong past-life wisdom.",
    "Unusual speech, detachment from family wealth; careful with diet and eyes.",
    "Courageous and spiritual effort; success in technical, research or occult work.",
    "Detachment from home or mother; spiritual home environment; frequent moves.",
    "Deep intuitive intellect; spiritual merit; care regarding children and education.",
    "Victory over enemies; healing ability; success in research. Good placement.",
    "Detached or spiritual partner; take care to nurture marriage.",
    "Deep occult and research abilities; sudden events; spiritual transformation.",
    "Spiritual wisdom beyond religion; unusual relationship with father or guru.",
    "Unconventional career path, sudden changes; good for technical or spiritual work.",
    "Gains through spiritual or technical work; few but sincere friends.",
    "Strong moksha yoga — spiritual liberation, meditation, pilgrimage abroad.",
  ],
};

export const DASHA_TEXT: Record<PlanetId, string> = {
  Sun: "Sun dasha brings focus on status, authority, health and father. Recognition, government work and leadership opportunities come forward; ego and conflicts with superiors need care.",
  Moon: "Moon dasha highlights emotions, home, mother, travel and the public. A period of nurturing, popularity and changes of residence; the mind becomes the main teacher.",
  Mars: "Mars dasha gives energy, courage and drive. Property, land, sports, engineering and competition are favoured; avoid accidents, quarrels and haste.",
  Rahu: "Rahu dasha (18 years) brings ambition, foreign connections, technology and sudden changes. Large worldly gains are possible, but illusions and shortcuts must be avoided.",
  Jupiter: "Jupiter dasha (16 years) brings wisdom, children, education, spirituality and expansion. Generally a protective and fortunate time for growth and good deeds.",
  Saturn: "Saturn dasha (19 years) tests patience and rewards discipline. Responsibilities increase; slow but solid achievements, career building and karmic lessons.",
  Mercury: "Mercury dasha (17 years) favours study, business, writing, communication and trade. Intellect sharpens; friendships and commerce flourish.",
  Ketu: "Ketu dasha (7 years) brings detachment, spirituality and inner search. Sudden endings make room for new beginnings; good for meditation and research.",
  Venus: "Venus dasha (20 years) brings love, marriage, comforts, vehicles, art and wealth. Usually a period of enjoyment and relationships; avoid over-indulgence.",
};

export interface YogaResult {
  name: string;
  present: boolean;
  type: "good" | "challenging";
  description: string;
}

const KENDRAS = [1, 4, 7, 10];
const TRIKONAS = [1, 5, 9];
const DUSTHANAS = [6, 8, 12];

export function detectYogas(chart: Chart): YogaResult[] {
  const p = chart.planets;
  const L = chart.lagna.sign;
  const out: YogaResult[] = [];
  const fromMoon = (id: PlanetId) => houseFrom(p.Moon.sign, p[id].sign);
  const real: PlanetId[] = ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

  out.push({
    name: "Gaja Kesari Yoga",
    present: KENDRAS.includes(fromMoon("Jupiter")),
    type: "good",
    description: "Jupiter in a kendra (1/4/7/10) from the Moon — the elephant-lion yoga. Gives wisdom, fame, wealth, respect and the ability to overcome enemies.",
  });
  out.push({
    name: "Budha-Aditya Yoga",
    present: p.Sun.sign === p.Mercury.sign,
    type: "good",
    description: "Sun and Mercury together — brilliant intellect, skill in communication, learning and administration.",
  });
  out.push({
    name: "Chandra-Mangala Yoga",
    present: p.Moon.sign === p.Mars.sign,
    type: "good",
    description: "Moon with Mars — strong earning ability, enterprise and business instincts.",
  });

  const mp: Record<string, string> = { Mars: "Ruchaka", Mercury: "Bhadra", Jupiter: "Hamsa", Venus: "Malavya", Saturn: "Sasa" };
  for (const id of real) {
    const dig = p[id].dignity;
    out.push({
      name: `${mp[id]} Yoga (Pancha Mahapurusha)`,
      present: (dig === "Exalted" || dig === "Own sign") && KENDRAS.includes(p[id].house),
      type: "good",
      description: `${id} in its own or exaltation sign in a kendra from lagna — one of the five great-person yogas, giving outstanding qualities of ${PLANETS[id].signifies.split(",").slice(0, 3).join(",")}.`,
    });
  }

  const others: PlanetId[] = ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const in2 = others.some((id) => fromMoon(id) === 2);
  const in12 = others.some((id) => fromMoon(id) === 12);
  const withMoon = others.some((id) => fromMoon(id) === 1);
  out.push({ name: "Sunapha Yoga", present: in2 && !in12, type: "good", description: "Planets in the 2nd from the Moon — self-earned wealth, intelligence and good reputation." });
  out.push({ name: "Anapha Yoga", present: in12 && !in2, type: "good", description: "Planets in the 12th from the Moon — good health, charm, a pleasant personality and comforts." });
  out.push({ name: "Durudhara Yoga", present: in12 && in2, type: "good", description: "Planets on both sides of the Moon — wealth, vehicles, generosity and many comforts." });
  const kendraPlanetFromLagna = others.some((id) => KENDRAS.includes(p[id].house));
  out.push({
    name: "Kemadruma Yoga",
    present: !in2 && !in12 && !withMoon,
    type: "challenging",
    description: `No planets beside the Moon — periods of loneliness or financial ups and downs. ${kendraPlanetFromLagna ? "It is largely cancelled (Kemadruma Bhanga) because planets occupy kendras from lagna." : "Strengthen the Moon through Monday observances and respect for the mother."}`,
  });
  out.push({
    name: "Adhi Yoga",
    present: (["Mercury", "Jupiter", "Venus"] as PlanetId[]).every((id) => [6, 7, 8].includes(fromMoon(id))),
    type: "good",
    description: "Benefics in 6, 7 and 8 from the Moon — leadership, wealth and a long, healthy life.",
  });

  // Raja yoga: kendra lord conjunct trikona lord
  const kendraLords = new Set(KENDRAS.map((h) => lordOfHouse(L, h)));
  const trikonaLords = new Set(TRIKONAS.map((h) => lordOfHouse(L, h)));
  const raja: string[] = [];
  for (const a of kendraLords)
    for (const b of trikonaLords)
      if (a !== b && p[a].sign === p[b].sign) raja.push(`${a} + ${b}`);
  out.push({
    name: "Raja Yoga (Kendra–Trikona)",
    present: raja.length > 0,
    type: "good",
    description: `Lords of an angle and a trine join together${raja.length ? ` (${[...new Set(raja)].join(", ")})` : ""} — power, status, success and royal favour, especially in their dashas.`,
  });

  const dhanaLords = [lordOfHouse(L, 2), lordOfHouse(L, 11), lordOfHouse(L, 5), lordOfHouse(L, 9)];
  const dhana = dhanaLords.some((a, i) => dhanaLords.some((b, j) => i < j && a !== b && p[a].sign === p[b].sign));
  out.push({ name: "Dhana Yoga", present: dhana, type: "good", description: "Wealth lords (2, 5, 9, 11) combine — strong potential for accumulating wealth." });

  const vip = DUSTHANAS.filter((h) => DUSTHANAS.includes(p[lordOfHouse(L, h)].house));
  out.push({
    name: "Viparita Raja Yoga",
    present: vip.length > 0,
    type: "good",
    description: "A lord of 6, 8 or 12 sits in another dusthana — success arising out of adversity; rising stronger after crises.",
  });

  const marsFromLagna = p.Mars.house;
  const marsFromMoon = fromMoon("Mars");
  const doshaH = [1, 2, 4, 7, 8, 12];
  const kuja = doshaH.includes(marsFromLagna) || doshaH.includes(marsFromMoon);
  const kujaCancel = p.Mars.dignity === "Own sign" || p.Mars.dignity === "Exalted";
  out.push({
    name: "Kuja Dosha (Mangala Dosha)",
    present: kuja,
    type: "challenging",
    description: `Mars in house ${marsFromLagna} from lagna and ${marsFromMoon} from the Moon. Kuja dosha is checked from houses 1, 2, 4, 7, 8, 12 and affects marriage matching (porondam).${kuja && kujaCancel ? " Mars is in its own/exaltation sign, which reduces the dosha considerably." : ""} Match with a partner with similar Mars placement.`,
  });

  // Kala Sarpa: all 7 planets on one side of the Rahu–Ketu axis
  const rahu = p.Rahu.longitude;
  const seven: PlanetId[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const side = seven.map((id) => ((p[id].longitude - rahu + 360) % 360) < 180);
  out.push({
    name: "Kala Sarpa Yoga",
    present: side.every(Boolean) || side.every((s) => !s),
    type: "challenging",
    description: "All seven planets are hemmed between Rahu and Ketu — intense karmic focus, struggles followed by sudden rise. Worship of the Nagas and Rahu-Ketu shanti are traditional remedies.",
  });

  const neecha = seven.filter((id) => p[id].dignity === "Debilitated");
  out.push({
    name: "Neecha (debilitated planets)",
    present: neecha.length > 0,
    type: "challenging",
    description: `${neecha.join(", ") || "None"} in debilitation — these areas of life need conscious effort. Check the Shanti remedies in the Nadi reading.`,
  });
  return out;
}

export function transitReport(chart: Chart, now = new Date()) {
  const t = currentTransits(now);
  const moon = chart.planets.Moon.sign;
  const satFromMoon = houseFrom(moon, t.Saturn.sign);
  const jupFromMoon = houseFrom(moon, t.Jupiter.sign);
  let sadeSati = "Not running";
  if (satFromMoon === 12) sadeSati = "Running — first phase (rising): Saturn is in the 12th from your Moon. Expenses and inner restlessness; plan finances carefully.";
  if (satFromMoon === 1) sadeSati = "Running — peak phase: Saturn is over your Moon sign. A time of hard work, responsibility and maturity. Patience brings lasting results.";
  if (satFromMoon === 2) sadeSati = "Running — final phase (setting): Saturn is in the 2nd from your Moon. Family and financial matters stabilise gradually.";
  const ashtama = satFromMoon === 8 ? "Ashtama Shani — Saturn in the 8th from Moon: be careful with health and avoid risky decisions." : satFromMoon === 4 ? "Ardhashtama (Kantaka) Shani — Saturn in the 4th from Moon: domestic and property matters need care." : null;
  const goodJup = [2, 5, 7, 9, 11];
  const jup = goodJup.includes(jupFromMoon)
    ? `Jupiter transits the ${ord(jupFromMoon)} from your Moon — a favourable period for growth, ${HOUSES[jupFromMoon - 1].short} and good fortune.`
    : `Jupiter transits the ${ord(jupFromMoon)} from your Moon — a moderate period; focus on ${HOUSES[jupFromMoon - 1].short} with patience.`;
  return { transits: t, satFromMoon, jupFromMoon, sadeSati, ashtama, jup };
}

export function ord(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function currentDasha(chart: Chart, now = new Date()) {
  const md = chart.dashas.find((d) => d.start <= now && d.end > now);
  const ad = md?.sub.find((s) => s.start <= now && s.end > now);
  return { md, ad };
}

export function personalitySummary(chart: Chart) {
  const lagna = SIGNS[chart.lagna.sign];
  const moon = SIGNS[chart.planets.Moon.sign];
  const sun = SIGNS[chart.planets.Sun.sign];
  const nk = NAKSHATRAS[chart.planets.Moon.nakshatra];
  const lagnaLord = lagna.lord;
  const ll = chart.planets[lagnaLord];
  return {
    lagna: LAGNA_TEXT[lagna.index],
    moon: MOON_SIGN_TEXT[moon.index],
    sun: `Your Sun is in ${sun.sanskrit} (${sun.name}) — your soul expresses itself through ${sun.element.toLowerCase()} qualities in a ${sun.quality.toLowerCase()} way. ${PLANET_IN_HOUSE.Sun[chart.planets.Sun.house - 1]}`,
    nakshatra: NAKSHATRA_TEXT[nk.index],
    lagnaLord: `Your lagna lord ${lagnaLord} sits in the ${ord(ll.house)} house (${HOUSES[ll.house - 1].theme}) in ${SIGNS[ll.sign].sanskrit}, ${ll.dignity.toLowerCase()}. Your life energy naturally flows toward ${HOUSES[ll.house - 1].short}.`,
  };
}
