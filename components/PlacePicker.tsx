"use client";
// Small place search (Sri Lankan towns first, then Open-Meteo world geocoding) for "where you are now" style inputs.
import { useRef, useState } from "react";
import { searchSL } from "@/lib/places/srilanka";

export interface Place { place: string; lat: number; lon: number; timezone: string }
interface Geo { name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone: string }

export default function PlacePicker({ label, value, onChange }: { label: string; value: Place; onChange: (p: Place) => void }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Place[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  function search(s: string) {
    setQ(s);
    clearTimeout(timer.current);
    const local = searchSL(s, 5).map((x) => ({ place: `${x.name}, ${x.district} District, Sri Lanka`, lat: x.lat, lon: x.lon, timezone: "Asia/Colombo" }));
    setRes(local);
    if (s.trim().length < 2) return setRes([]);
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(s.trim())}&count=8&language=en&format=json`);
        const d = await r.json();
        setRes([...local, ...((d.results ?? []) as Geo[]).map((g) => ({ place: [g.name, g.admin1, g.country].filter(Boolean).join(", "), lat: g.latitude, lon: g.longitude, timezone: g.timezone }))]);
      } catch {}
    }, 350);
  }
  return (
    <div className="no-print relative">
      <label className="text-xs text-muted">{label}: <b className="text-amber-100">{value.place}</b></label>
      <input value={q} onChange={(e) => search(e.target.value)} placeholder="Search a town or city…" className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm" />
      {res.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-white/10 bg-[#11131f] text-sm shadow-xl">
          {res.map((p, i) => (
            <li key={i}><button type="button" className="w-full px-3 py-2 text-left hover:bg-white/10" onClick={() => { onChange(p); setQ(""); setRes([]); }}>{p.place}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
