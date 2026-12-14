"use client";
import { useState } from "react";
import { singlishToSinhala } from "@/lib/singlish";

/**
 * Text input (or multi-line box) with a Singlish switch: when on, the user types in English letters
 * (e.g. "mata rakiyawak labeda") and sees Sinhala ("මට රැකියාවක් ලැබේද").
 */
export default function SinglishInput({ value, onChange, placeholder, className = "input", multiline = false, rows = 4, defaultOn = false }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string; multiline?: boolean; rows?: number; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  const [raw, setRaw] = useState("");
  const props = {
    className: `${className} pr-14`,
    value: on ? raw : value,
    onChange: (e: { target: { value: string } }) => {
      if (on) { setRaw(e.target.value); onChange(singlishToSinhala(e.target.value)); }
      else onChange(e.target.value);
    },
    placeholder: on ? (multiline ? "Singlish: amma ge upandinayata pattini deviyanta sethkavi" : "Singlish: mata rakiyawak labeda?") : placeholder,
  };
  return (
    <div className="relative">
      {multiline ? <textarea {...props} rows={rows} /> : <input {...props} />}
      <button
        type="button"
        onClick={() => { setOn(!on); setRaw(""); }}
        title="Singlish → සිංහල"
        className={`absolute right-2 ${multiline ? "top-2" : "top-1/2 -translate-y-1/2"} rounded-md px-2 py-1 text-xs font-semibold ${on ? "bg-amber-300 text-[#1b1236]" : "border border-white/20 text-muted"}`}
      >
        {on ? "අ ✓" : "අ"}
      </button>
      {on && value && <p className="mt-1 whitespace-pre-wrap text-sm text-amber-100">→ {value}</p>}
    </div>
  );
}
