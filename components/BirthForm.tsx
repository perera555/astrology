"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { BirthInput } from "@/lib/astro/engine";
import { useLang } from "@/lib/i18n";
import { SL_DISTRICTS, SL_TOWNS, searchSL } from "@/lib/places/srilanka";
import SinglishInput from "@/components/SinglishInput";

interface GeoResult {
  id: number;
  name: string;
  admin1?: string;
  country?: string;
  country_code?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export const STORAGE_KEY = "astro.birth";

/** Birth details are never stored: every section starts with a fresh, empty form. Clears data saved by older versions. */
export function loadSavedBirth(_key: string = STORAGE_KEY): BirthInput | null {
  try {
    for (const k of [STORAGE_KEY, "astro.partner", "astro.lastTarot", "astro.palm"]) localStorage.removeItem(k);
  } catch {}
  return null;
}

const flag = (cc?: string) =>
  cc ? String.fromCodePoint(...cc.toUpperCase().split("").map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "🌐";

export default function BirthForm({ onSubmit, submitLabel, onLive, storageKey = STORAGE_KEY }: { onSubmit: (b: BirthInput) => void; submitLabel?: string; onLive?: (b: BirthInput) => void; storageKey?: string }) {
  const { t, lang } = useLang();
  const [district, setDistrict] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState<BirthInput["gender"]>("male");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoResult[]>([]);
  const [place, setPlace] = useState<{ place: string; lat: number; lon: number; timezone: string } | null>(null);
  const [manual, setManual] = useState(false);
  const [mLat, setMLat] = useState("");
  const [mLon, setMLon] = useState("");
  const [mTz, setMTz] = useState("Asia/Colombo");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const zones = useMemo(() => {
    try {
      return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf("timeZone");
    } catch {
      return ["UTC", "Asia/Colombo"];
    }
  }, []);

  useEffect(() => {
    const saved = loadSavedBirth(storageKey);
    if (saved) {
      setName(saved.name);
      setGender(saved.gender);
      setDate(saved.date);
      setTime(saved.time);
      setPlace({ place: saved.place, lat: saved.lat, lon: saved.lon, timezone: saved.timezone });
      setQuery(saved.place);
    }
  }, []);

  function pickSL(name: string, district: string, lat: number, lon: number) {
    const label = `${name}, ${district} District, Sri Lanka`;
    setPlace({ place: label, lat, lon, timezone: "Asia/Colombo" });
    setQuery(label);
    setResults([]);
  }

  function search(q: string) {
    setQuery(q);
    setPlace(null);
    clearTimeout(timer.current);
    const local = searchSL(q).map((x, i) => ({ id: -1 - i, name: x.name, admin1: `${x.district} District`, country: "Sri Lanka", country_code: "LK", latitude: x.lat, longitude: x.lon, timezone: "Asia/Colombo" }));
    setResults(local);
    if (q.trim().length < 2) return setResults([]);
    timer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=10&language=en&format=json`);
        const d = await r.json();
        const world = ((d.results ?? []) as GeoResult[]).filter(
          (w) => !local.some((l) => l.name.toLowerCase() === w.name.toLowerCase() && w.country_code === "LK"),
        );
        setResults([...local, ...world]);
      } catch {
        setResults(local);
      } finally {
        setSearching(false);
      }
    }, 350);
  }

  // Live mode: recalculate automatically whenever the details are complete and valid
  useEffect(() => {
    if (!onLive || !date || !time) return;
    let loc = place;
    if (manual) {
      const lat = Number(mLat), lon = Number(mLon);
      if (mLat === "" || mLon === "" || !isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return;
      loc = { place: query || `${lat.toFixed(2)}, ${lon.toFixed(2)}`, lat, lon, timezone: mTz };
    }
    if (!loc) return;
    const input: BirthInput = { name: name.trim() || "Native", gender, date, time, ...loc };
    const id = setTimeout(() => {
      onLive(input);
    }, 500);
    return () => clearTimeout(id);
  }, [onLive, name, gender, date, time, place, manual, mLat, mLon, mTz, query]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!date || !time) return setError("Please enter date and time of birth.");
    let loc = place;
    if (manual) {
      const lat = Number(mLat), lon = Number(mLon);
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || mLat === "" || mLon === "")
        return setError("Please enter a valid latitude (−90 to 90) and longitude (−180 to 180).");
      loc = { place: query || `${lat.toFixed(2)}, ${lon.toFixed(2)}`, lat, lon, timezone: mTz };
    }
    if (!loc) return setError("Please choose your birthplace from the list (or enter coordinates manually).");
    const input: BirthInput = { name: name.trim() || "Native", gender, date, time, ...loc };
    onSubmit(input);
  }

  return (
    <form onSubmit={submit} className="glass grid gap-5 p-6 md:grid-cols-2 md:p-8">
      <div>
        <label className="label">{t("form.name")}</label>
        <SinglishInput value={name} onChange={setName} placeholder="e.g. Kasun Perera" />
      </div>
      <div>
        <label className="label">{t("form.gender")}</label>
        <div className="grid grid-cols-2 gap-2">
          {([["male", `👨 ${t("form.gents")}`], ["female", `👩 ${t("form.ladies")}`]] as const).map(([v, l]) => (
            <button type="button" key={v} onClick={() => setGender(v)} className={`rounded-xl border px-3 py-2.5 text-sm transition ${gender === v ? "border-amber-300 bg-amber-300/15 text-amber-100" : "border-white/15 text-muted hover:border-white/30"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label">{t("form.date")}</label>
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} min="1800-01-01" max="2100-12-31" required />
      </div>
      <div>
        <label className="label">{t("form.time")}</label>
        <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} required />
      </div>
      <div className="relative md:col-span-2">
        <div className="flex items-end justify-between">
          <label className="label">{t("form.place")}</label>
          <button type="button" className="mb-1 text-xs text-amber-200 underline-offset-2 hover:underline" onClick={() => setManual(!manual)}>
            {manual ? t("form.searchName") : t("form.manual")}
          </button>
        </div>
        {!manual && (
          <div className="mb-2 grid grid-cols-2 gap-2">
            <select className="input" value={district} onChange={(e) => setDistrict(e.target.value)} aria-label="Sri Lanka district">
              <option value="">🇱🇰 Sri Lanka — district</option>
              {SL_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>{d.name} · {lang === "ta" ? d.ta : d.si}</option>
              ))}
            </select>
            <select
              className="input"
              value=""
              disabled={!district}
              onChange={(e) => {
                const town = SL_TOWNS.find((x) => x.district === district && x.name === e.target.value);
                if (town) pickSL(town.name, town.district, town.lat, town.lon);
              }}
              aria-label="Town"
            >
              <option value="">{district ? "Choose town…" : "← choose district first"}</option>
              {SL_TOWNS.filter((x) => x.district === district).sort((a, b) => a.name.localeCompare(b.name)).map((x) => (
                <option key={x.name} value={x.name}>{x.name}</option>
              ))}
            </select>
          </div>
        )}
        <input className="input" value={query} onChange={(e) => search(e.target.value)} placeholder={t("form.placeholder")} autoComplete="off" />
        {searching && <span className="absolute right-3 top-9 text-xs text-muted">searching…</span>}
        {!manual && results.length > 0 && !place && (
          <ul className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-white/10 bg-[#120d36] shadow-2xl">
            {results.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-white/5"
                  onClick={() => {
                    const label = [r.name, r.admin1, r.country].filter(Boolean).join(", ");
                    setPlace({ place: label, lat: r.latitude, lon: r.longitude, timezone: r.timezone });
                    setQuery(label);
                    setResults([]);
                  }}
                >
                  <span className="text-xl">{flag(r.country_code)}</span>
                  <span className="flex-1">
                    <span className="text-ink">{r.name}</span>
                    <span className="text-sm text-muted"> — {[r.admin1, r.country].filter(Boolean).join(", ")}</span>
                  </span>
                  <span className="text-xs text-muted">{r.latitude.toFixed(2)}, {r.longitude.toFixed(2)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {place && !manual && (
          <p className="mt-2 text-xs text-emerald-300">
            ✓ {place.lat.toFixed(4)}°, {place.lon.toFixed(4)}° · Time zone {place.timezone}
          </p>
        )}
      </div>
      {manual && (
        <div className="grid gap-4 md:col-span-2 md:grid-cols-3">
          <div>
            <label className="label">Latitude (N +, S −)</label>
            <input className="input" value={mLat} onChange={(e) => setMLat(e.target.value)} placeholder="6.9271" inputMode="decimal" />
          </div>
          <div>
            <label className="label">Longitude (E +, W −)</label>
            <input className="input" value={mLon} onChange={(e) => setMLon(e.target.value)} placeholder="79.8612" inputMode="decimal" />
          </div>
          <div>
            <label className="label">Time zone</label>
            <select className="input" value={mTz} onChange={(e) => setMTz(e.target.value)}>
              {zones.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-rose-300 md:col-span-2">{error}</p>}
      <div className="md:col-span-2">
        <button className="btn-gold w-full md:w-auto">{submitLabel ?? t("form.create")} ✦</button>
        <span className="ml-0 mt-2 block text-xs text-muted md:ml-4 md:mt-0 md:inline">{t("form.saved")}</span>
      </div>
    </form>
  );
}
