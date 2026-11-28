// Palmistry (Hasta Samudrika Shastra + Western chiromancy) guided reading data.

export interface PalmOption {
  id: string;
  label: string;
  reading: string;
}

export interface PalmFeature {
  id: string;
  title: string;
  sinhala: string;
  hint: string;
  color: string; // highlight colour in diagram
  options: PalmOption[];
}

export const PALM_FEATURES: PalmFeature[] = [
  {
    id: "shape",
    title: "Hand shape",
    sinhala: "අත්ලේ හැඩය",
    hint: "Compare palm (square or long) with finger length.",
    color: "#fbbf24",
    options: [
      { id: "earth", label: "Earth — square palm, short fingers", reading: "Earth hand: practical, reliable, hard-working and grounded. You value security and enjoy working with your hands, nature and tangible results." },
      { id: "air", label: "Air — square palm, long fingers", reading: "Air hand: intellectual, curious and communicative. You thrive with ideas, conversation, writing and learning, though you can overthink." },
      { id: "fire", label: "Fire — long palm, short fingers", reading: "Fire hand: energetic, passionate, confident and impulsive. A natural leader who loves action, adventure and creative risk." },
      { id: "water", label: "Water — long palm, long fingers", reading: "Water hand: sensitive, intuitive, artistic and emotional. Compassionate and imaginative, you need peaceful surroundings." },
    ],
  },
  {
    id: "heart",
    title: "Heart line",
    sinhala: "හෘද රේඛාව",
    hint: "The top horizontal line below the fingers — emotions and love.",
    color: "#f43f5e",
    options: [
      { id: "jupiter", label: "Ends under index finger", reading: "Your heart line reaches Jupiter: idealistic in love, loyal and seeking a partner you can respect. Content and happy in relationships." },
      { id: "saturn", label: "Ends under middle finger", reading: "Heart line ending under Saturn: you may put your own needs first in love and prefer practical, stable relationships." },
      { id: "between", label: "Ends between index and middle finger", reading: "A balanced heart line: caring yet sensible — you give love freely while keeping your feet on the ground." },
      { id: "straight", label: "Straight and short", reading: "A straight, short heart line: less interest in romance than in practical matters; you show love through deeds rather than words." },
      { id: "curved", label: "Long and curved", reading: "A long, curved heart line: warm, expressive and romantic; you share emotions openly and love deeply." },
      { id: "chained", label: "Chained or broken", reading: "Chains or breaks in the heart line: emotional sensitivity or past heartbreak. These experiences make you wiser and more compassionate." },
    ],
  },
  {
    id: "head",
    title: "Head line",
    sinhala: "ශීර්ෂ රේඛාව",
    hint: "The middle horizontal line — intellect and thinking style.",
    color: "#38bdf8",
    options: [
      { id: "long", label: "Long and straight", reading: "A long, straight head line: logical, focused and clear-thinking. You plan thoroughly and excel in analytical work." },
      { id: "curved", label: "Sloping / curved downward", reading: "A sloping head line: creative and imaginative. Arts, writing and design suit your intuitive mind." },
      { id: "short", label: "Short", reading: "A short head line: you prefer quick decisions and practical action over long analysis." },
      { id: "separate", label: "Separate from life line at start", reading: "Head and life lines separate: independent, adventurous thinker who left the family influence early." },
      { id: "wavy", label: "Wavy", reading: "A wavy head line: a restless, versatile mind with short attention span — many interests, varied talents." },
      { id: "forked", label: "Forked at the end (writer's fork)", reading: "A writer's fork: you see both sides of every issue — great for writing, law, counselling and creative problem-solving." },
    ],
  },
  {
    id: "life",
    title: "Life line",
    sinhala: "ආයු රේඛාව",
    hint: "The curved line around the thumb — vitality (not length of life!).",
    color: "#22c55e",
    options: [
      { id: "long", label: "Long and deep", reading: "A long, deep life line: strong vitality, good stamina and a stable life path." },
      { id: "wide", label: "Wide curve into the palm", reading: "A wide life line: enthusiastic, energetic and adventurous with a big appetite for life." },
      { id: "close", label: "Close to the thumb", reading: "A life line hugging the thumb: you conserve energy and prefer a quieter, more private life. Rest is essential." },
      { id: "short", label: "Short or faint", reading: "A short life line does NOT mean a short life — it shows independence and that you are easily influenced by your surroundings. Build your energy daily." },
      { id: "broken", label: "Broken", reading: "A break in the life line shows a major change in lifestyle — a move, career change or transformation." },
      { id: "double", label: "Double (sister line)", reading: "A double life line: a protected life, strong support from a partner, family or spiritual guardian." },
    ],
  },
  {
    id: "fate",
    title: "Fate line",
    sinhala: "භාග්‍ය රේඛාව",
    hint: "The vertical line running up the centre toward the middle finger — career and destiny.",
    color: "#a78bfa",
    options: [
      { id: "deep", label: "Deep and clear", reading: "A deep fate line: a strong sense of destiny — your career direction is clear and success is supported by fate." },
      { id: "life", label: "Starts from the life line", reading: "Fate line rising from the life line: self-made success; your own efforts and family support build your career." },
      { id: "base", label: "Starts at the base of the palm", reading: "Fate line from the wrist: an early sense of purpose and public life; you may be in the public eye." },
      { id: "luna", label: "Starts from Mount of Moon (outer edge)", reading: "Fate line from the Moon mount: success through the help of others and the public — careers in arts, media or service." },
      { id: "broken", label: "Broken or changes direction", reading: "Breaks in the fate line: career changes are likely; each break opens a new chapter." },
      { id: "none", label: "Absent", reading: "No fate line: a free spirit who writes their own destiny — not bound to one career path." },
    ],
  },
  {
    id: "sun",
    title: "Sun (Apollo) line",
    sinhala: "සූර්ය රේඛාව",
    hint: "A vertical line toward the ring finger — fame and creativity.",
    color: "#f97316",
    options: [
      { id: "clear", label: "Clear and long", reading: "A strong Sun line: fame, recognition, creative success and a cheerful nature." },
      { id: "short", label: "Short, near the ring finger", reading: "A short Sun line: success and satisfaction come in later life." },
      { id: "none", label: "Absent", reading: "No Sun line: success is achieved quietly through effort rather than fame." },
    ],
  },
  {
    id: "marriage",
    title: "Marriage lines",
    sinhala: "විවාහ රේඛා",
    hint: "Small horizontal lines on the edge of the palm below the little finger.",
    color: "#ec4899",
    options: [
      { id: "one", label: "One clear line", reading: "One strong marriage line: one deep, lasting committed relationship." },
      { id: "two", label: "Two lines", reading: "Two marriage lines: two significant relationships, or a deep friendship alongside marriage." },
      { id: "many", label: "Three or more faint lines", reading: "Several faint lines: many romantic attractions; choose your partner with care." },
      { id: "none", label: "None visible", reading: "No visible lines: love comes without fuss — or you put career and independence first." },
    ],
  },
  {
    id: "mount",
    title: "Most prominent mount",
    sinhala: "කැපී පෙනෙන පර්වතය",
    hint: "The fleshy pad that is most raised in your palm.",
    color: "#14b8a6",
    options: [
      { id: "jupiter", label: "Jupiter (below index finger)", reading: "Mount of Jupiter: ambition, leadership, pride and spiritual wisdom (Guru)." },
      { id: "saturn", label: "Saturn (below middle finger)", reading: "Mount of Saturn: wisdom, responsibility, seriousness and love of solitude (Shani)." },
      { id: "apollo", label: "Apollo/Sun (below ring finger)", reading: "Mount of Apollo: creativity, charm, artistic success and optimism (Surya)." },
      { id: "mercury", label: "Mercury (below little finger)", reading: "Mount of Mercury: business skill, eloquence, wit and healing ability (Budha)." },
      { id: "venus", label: "Venus (base of thumb)", reading: "Mount of Venus: love, sensuality, warmth, family and love of beauty (Shukra)." },
      { id: "luna", label: "Moon/Luna (outer base)", reading: "Mount of Moon: imagination, intuition, travel and psychic gifts (Chandra)." },
      { id: "mars", label: "Mars (middle edges)", reading: "Mounts of Mars: courage, resilience and the will to fight for what is right (Kuja)." },
    ],
  },
  {
    id: "thumb",
    title: "Thumb",
    sinhala: "මාපට ඇඟිල්ල",
    hint: "Bend the top of your thumb backwards gently.",
    color: "#eab308",
    options: [
      { id: "flexible", label: "Flexible — bends back easily", reading: "A flexible thumb: generous, adaptable, easy-going and open-minded." },
      { id: "stiff", label: "Stiff — barely bends", reading: "A stiff thumb: strong-willed, determined, reliable and cautious with money." },
      { id: "long", label: "Long thumb", reading: "A long thumb: strong willpower and logic — a natural leader." },
    ],
  },
];

export const HAND_GUIDE = {
  male: "Gents (පිරිමි): read the RIGHT hand (Samudrika Shastra) — it shows your present life and what you create. The left shows inherited potential.",
  female: "Ladies (ගැහැණු): read the LEFT hand (Samudrika Shastra) — it shows your present life and destiny. The right shows inherited potential.",
  other: "Read your dominant hand for your present path, and the other hand for inborn potential.",
};
