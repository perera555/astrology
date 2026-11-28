"use client";

/** Small picture of one palm-reading answer, so users can compare with their own hand. Drawn as a left palm (thumb on the left). */
const LINES: Record<string, Record<string, string>> = {
  heart: {
    jupiter: "M78 58 Q55 62 32 49", saturn: "M78 58 Q60 62 45 54", between: "M78 58 Q58 63 38 51", straight: "M78 58 L50 58",
    curved: "M78 58 Q48 74 28 47", chained: "M78 58 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3",
  },
  head: {
    long: "M24 66 L76 69", curved: "M24 66 Q50 70 68 92", short: "M24 66 L48 67", separate: "M30 63 L72 68",
    wavy: "M24 66 q6 -4 12 0 t12 0 t12 0 t12 0", forked: "M24 66 L60 68 M60 68 L74 63 M60 68 L74 75",
  },
  life: {
    long: "M26 64 Q46 90 40 114", wide: "M26 64 Q58 90 48 114", close: "M26 64 Q33 88 30 112", short: "M26 64 Q40 78 38 88",
    broken: "M26 64 Q40 80 38 90 M40 96 Q42 106 40 114", double: "M26 64 Q46 90 40 114 M21 70 Q38 93 33 114",
  },
  fate: { deep: "M50 114 L48 52", life: "M40 104 Q46 80 48 52", base: "M50 114 L48 52", luna: "M68 110 Q55 80 48 52", broken: "M50 114 L49 86 M49 78 L48 52", none: "" },
  sun: { clear: "M61 110 L59 52", short: "M59 72 L58 52", none: "" },
  marriage: { one: "M78 53 L70 53", two: "M78 51 L70 51 M78 56 L71 56", many: "M78 49 L72 49 M78 52 L71 52 M78 55 L72 55 M78 58 L73 58", none: "" },
};
const MOUNTS: Record<string, [number, number][]> = {
  jupiter: [[30, 53]], saturn: [[43, 51]], apollo: [[56, 51]], mercury: [[69, 53]], venus: [[30, 96]], luna: [[68, 98]], mars: [[70, 76], [28, 74]],
};
const FAINT = "M78 58 Q55 64 34 50 M24 66 L72 70 M26 64 Q46 90 40 114";

export default function PalmPic({ feature, option, color, flip }: { feature: string; option: string; color: string; flip?: boolean }) {
  let palm = { y: 45, h: 70, finger: 24 };
  if (feature === "shape") {
    palm = option === "earth" ? { y: 52, h: 58, finger: 16 } : option === "air" ? { y: 52, h: 58, finger: 30 } : option === "fire" ? { y: 40, h: 76, finger: 16 } : { y: 40, h: 76, finger: 30 };
  }
  const thumbLen = feature === "thumb" && option === "long" ? 34 : 26;
  const fingers = [30, 43, 56, 69];
  const lens = [0.9, 1, 0.92, 0.72];
  const highlight = LINES[feature]?.[option] ?? "";
  return (
    <svg viewBox="0 0 100 125" className="h-20 w-16 shrink-0" style={{ transform: flip ? "scaleX(-1)" : undefined }} aria-hidden>
      {fingers.map((x, i) => (
        <rect key={x} x={x - 5} y={palm.y - palm.finger * lens[i]} width="10" height={palm.finger * lens[i] + 4} rx="5" fill="#2b2160" stroke="#a59fd0" strokeOpacity="0.5" />
      ))}
      <rect x="22" y={palm.y} width="56" height={palm.h} rx="12" fill="#2b2160" stroke="#a59fd0" strokeOpacity="0.6" />
      {/* thumb */}
      {feature === "thumb" && option === "flexible" ? (
        <path d={`M22 ${palm.y + 40} Q8 ${palm.y + 30} 4 ${palm.y + 10}`} stroke="#2b2160" strokeWidth="11" strokeLinecap="round" fill="none" />
      ) : (
        <path d={`M22 ${palm.y + 42} L${22 - 12} ${palm.y + 42 - thumbLen}`} stroke="#2b2160" strokeWidth="11" strokeLinecap="round" />
      )}
      {feature !== "shape" && feature !== "thumb" && <path d={FAINT} stroke="#a59fd0" strokeOpacity="0.25" strokeWidth="1.5" fill="none" />}
      {highlight && <path d={highlight} stroke={color} strokeWidth={option === "deep" ? 4 : 2.6} fill="none" strokeLinecap="round" />}
      {(LINES[feature] && !highlight) && <text x="50" y="88" textAnchor="middle" fontSize="18" fill={color} opacity="0.8">✕</text>}
      {feature === "mount" && MOUNTS[option]?.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="7" fill={color} opacity="0.75" />)}
      {feature === "thumb" && <circle cx={feature === "thumb" && option === "flexible" ? 5 : 10} cy={option === "flexible" ? palm.y + 10 : palm.y + 42 - thumbLen} r="4" fill={color} />}
      {feature === "shape" && <rect x="22" y={palm.y} width="56" height={palm.h} rx="12" fill="none" stroke={color} strokeWidth="2.5" />}
    </svg>
  );
}
