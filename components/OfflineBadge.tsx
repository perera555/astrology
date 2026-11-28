"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

/** Shows a small banner when the device is offline. */
export default function OfflineBadge() {
  const { lang } = useLang();
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  if (!offline) return null;
  return (
    <div className="sticky top-0 z-[60] bg-amber-300 px-4 py-1.5 text-center text-xs font-semibold text-[#1b1236]">
      {lang === "si"
        ? "📴 අන්තර්ජාලය නැත — කේන්දර, ටැරෝ, අත්ල සහ සියලු ගණනය කිරීම් තවමත් ක්‍රියා කරයි. උපන් ස්ථානය සඳහා ශ්‍රී ලංකා නගර ලැයිස්තුව භාවිත කරන්න."
        : "📴 Offline — horoscopes, tarot, palm and all calculations still work. Use the Sri Lankan town list for the birthplace."}
    </div>
  );
}
