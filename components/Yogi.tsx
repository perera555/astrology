"use client";
import { useEffect, useState, useRef } from "react";

/** Animated meditating yogi (lotus pose) with aura and glowing chakras. */
export function YogiFigure({ size = 220 }: { size?: number }) {
  const chakras = ["#a855f7", "#6366f1", "#38bdf8", "#22c55e", "#facc15", "#f97316", "#ef4444"];
  return (
    <svg viewBox="0 0 240 240" width={size} height={size} className="mx-auto drop-shadow-[0_0_40px_rgba(233,196,106,0.35)]" aria-hidden>
      <defs>
        <radialGradient id="aura" cx="50%" cy="45%" r="50%">
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#a78bfa" stopOpacity="0.18" />
          <stop offset="1" stopColor="#07051a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="robe" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <circle cx="120" cy="110" r="110" fill="url(#aura)">
        <animate attributeName="r" values="100;114;100" dur="5s" repeatCount="indefinite" />
      </circle>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="120" cy="105" r="60" fill="none" stroke="#e9c46a" strokeOpacity="0.35">
          <animate attributeName="r" values="55;105" dur="6s" begin={`${i * 2}s`} repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.5;0" dur="6s" begin={`${i * 2}s`} repeatCount="indefinite" />
        </circle>
      ))}
      {/* body */}
      <ellipse cx="120" cy="196" rx="78" ry="20" fill="url(#robe)" />
      <path d="M78 190 C80 150 92 120 120 116 C148 120 160 150 162 190 Z" fill="url(#robe)" />
      <path d="M120 116 L108 190 M120 116 L132 190" stroke="#92400e" strokeWidth="2" opacity="0.4" />
      {/* arms resting in dhyana mudra */}
      <path d="M86 150 C80 172 96 184 120 182 C144 184 160 172 154 150" fill="none" stroke="#c2793b" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="120" cy="181" rx="16" ry="6" fill="#d9a066" />
      {/* head */}
      <circle cx="120" cy="88" r="22" fill="#d9a066" />
      <path d="M98 84 C100 64 140 64 142 84 C136 72 104 72 98 84 Z" fill="#3b2a1a" />
      <path d="M110 92 q4 3 8 0 M122 92 q4 3 8 0" stroke="#5b3a1f" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M115 101 q5 3 10 0" stroke="#7c4a24" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="120" cy="80" r="2.4" fill="#ef4444" />
      {/* chakras */}
      {chakras.map((c, i) => (
        <circle key={c} cx="120" cy={66 + i * 18} r="4" fill={c}>
          <animate attributeName="opacity" values="0.3;1;0.3" dur="3s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}

/** Short "the yogi is looking into your future" screen shown while a reading is prepared. */
export function YogiLoading({ si, onDone, ms = 2600 }: { si: boolean; onDone: () => void; ms?: number }) {
  const [dots, setDots] = useState("");
  // Keep the latest callback without restarting the timer: parents that re-render often (e.g. a live clock
  // ticking every second) pass a new function each render, which used to reset the timer so it never fired.
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);
  useEffect(() => {
    const id = setInterval(() => setDots((d) => (d.length >= 3 ? "" : d + ".")), 400);
    const t = setTimeout(() => done.current(), ms);
    return () => { clearInterval(id); clearTimeout(t); };
  }, [ms]);
  return (
    <div className="glass fade-up mx-auto my-10 max-w-lg p-8 text-center">
      <YogiFigure size={200} />
      <p className="mt-4 font-display text-2xl text-amber-100">{si ? "යෝගී තුමා ඔබේ අනාගතය බලමින්" : "The yogi is looking into your future"}{dots}</p>
      <p className="mt-2 text-sm text-muted">{si ? "භාවනාවෙන් සිත එකඟ කර ග්‍රහ තත්ත්වය කියවමින්…" : "Concentrating in meditation and reading the planets…"}</p>
    </div>
  );
}
