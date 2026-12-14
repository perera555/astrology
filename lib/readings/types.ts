// Shared shape for the written explanation ("full reading") of every astrology system.
// Each system builds its reading ONLY from its own calculated results; the text explains them.
export type Bi = [string, string]; // [English, Sinhala]
export const bi = (en: string, si: string): Bi => [en, si];

export type RArea = "personality" | "career" | "money" | "marriage" | "health" | "family" | "education" | "foreign" | "spiritual";
export type Score = -1 | 0 | 1;

export const AREA_META: Record<RArea, { icon: string; name: Bi }> = {
  personality: { icon: "🧭", name: ["Personality & nature", "පෞරුෂය සහ ස්වභාවය"] },
  career: { icon: "💼", name: ["Career & work", "වෘත්තිය සහ රැකියාව"] },
  money: { icon: "💰", name: ["Money & property", "මුදල් සහ දේපළ"] },
  marriage: { icon: "💍", name: ["Love & marriage", "ආදරය සහ විවාහය"] },
  health: { icon: "🩺", name: ["Health", "සෞඛ්‍යය"] },
  family: { icon: "👨‍👩‍👧", name: ["Family & children", "පවුල සහ දරුවන්"] },
  education: { icon: "🎓", name: ["Education & skills", "අධ්‍යාපනය සහ කුසලතා"] },
  foreign: { icon: "✈️", name: ["Travel & foreign", "ගමන් සහ විදේශ"] },
  spiritual: { icon: "🪷", name: ["Inner life & spirit", "අභ්‍යන්තර ජීවිතය සහ ආධ්‍යාත්මය"] },
};

export interface AreaReading {
  area: RArea;
  score: Score;
  text: Bi[]; // explanation paragraphs
  why: Bi[]; // the calculated factors behind it
}

export interface TimingItem {
  when: Bi;
  text: Bi;
  score: Score;
  current?: boolean;
  past?: boolean;
}

export interface SystemReading {
  id: string;
  name: Bi;
  overview: Bi[];
  areas: AreaReading[];
  timing: TimingItem[];
  advice: Bi[];
  remedies: Bi[];
  method: Bi;
}

export const clampScore = (x: number): Score => (x >= 1 ? 1 : x <= -1 ? -1 : 0);
/** Turn a numeric balance into a score with thresholds. */
export const scoreOf = (x: number, good = 1, bad = -1): Score => (x >= good ? 1 : x <= bad ? -1 : 0);
