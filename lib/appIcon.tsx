import { ImageResponse } from "next/og";

/** Gold star on a night-sky circle — the app icon, drawn without fonts so it renders anywhere. */
export function appIcon(size: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? 40 : 17;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(" ");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 40%, #3b1d7a 0%, #120a33 60%, #07051a 100%)",
        }}
      >
        <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="47" fill="none" stroke="#e9c46a" strokeWidth="2.5" strokeOpacity="0.7" />
          <polygon points={pts} fill="#f5dc9b" stroke="#c8952f" strokeWidth="1.5" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
