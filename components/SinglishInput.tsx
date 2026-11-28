"use client";
import { useState } from "react";
import { singlishToSinhala } from "@/lib/singlish";

/**
 * Text input with a Singlish switch: when on, the user types in English letters
 * (e.g. "mata rakiyawak labeda") and sees Sinhala ("මට රැකියාවක් ලැබේද").
 */
export default function SinglishInput({ value, onChange, placeholder, className = "input" }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  const [on, setOn] = useState(false);
  const [raw, setRaw] = useState("");
  return (
    <div className="relative">
      <input
        className={`${className} pr-14`}
        value={on ? raw : value}
        onChange={(e) => {
          if (on) { setRaw(e.target.value); onChange(singlishToSinhala(e.target.value)); }
          else onChange(e.target.value);
        }}
        placeholder={on ? "Singlish: mata rakiyawak labeda?" : placeholder}
      />
      <button
        type="button"
        onClick={() => { setOn(!on); setRaw(""); }}
        title="Singlish → සිංහල"
        className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold ${on ? "bg-amber-300 text-[#1b1236]" : "border border-white/20 text-muted"}`}
      >
        {on ? "අ ✓" : "අ"}
      </button>
      {on && value && <p className="mt-1 text-sm text-amber-100">→ {value}</p>}
    </div>
  );
}
