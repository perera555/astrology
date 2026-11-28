"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Registers the service worker and shows an "Install app" button (Windows, Android, Mac) or iPhone instructions. */
export default function InstallApp({ compact = false }: { compact?: boolean }) {
  const { lang } = useLang();
  const si = lang === "si";
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    const onPrompt = (e: Event) => { e.preventDefault(); setDeferred(e as BeforeInstallPromptEvent); };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (installed) return null;

  async function install() {
    if (deferred) {
      await deferred.prompt();
      const c = await deferred.userChoice;
      if (c.outcome === "accepted") setInstalled(true);
      setDeferred(null);
    } else {
      setShowHelp(true);
    }
  }

  return (
    <>
      <button onClick={install} className={compact ? "rounded-full border border-amber-300/50 px-3 py-1.5 text-xs text-amber-200 hover:bg-amber-300/10" : "btn-gold"}>
        📲 {si ? "ඇප් එක ස්ථාපනය කරන්න" : "Install app"}
      </button>
      {showHelp && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4" onClick={() => setShowHelp(false)}>
          <div className="glass max-w-md p-6 text-sm leading-relaxed" onClick={(e) => e.stopPropagation()}>
            <p className="font-display text-xl text-amber-100">📲 {si ? "ඇප් එක ස්ථාපනය කරන ආකාරය" : "How to install the app"}</p>
            {ios ? (
              <ol className="mt-3 list-decimal space-y-1.5 pl-5">
                <li>{si ? "Safari බ්‍රව්සරයෙන් මෙම වෙබ් අඩවිය විවෘත කරන්න." : "Open this site in Safari."}</li>
                <li>{si ? "පහළ ඇති Share බොත්තම (⬆️ කොටුව) ඔබන්න." : "Tap the Share button (⬆️ square) at the bottom."}</li>
                <li>{si ? "“Add to Home Screen” තෝරන්න." : "Choose “Add to Home Screen”."}</li>
                <li>{si ? "“Add” ඔබන්න — Jyotisha නිරූපකය ඔබේ තිරයේ දිස් වේ." : "Tap “Add” — the Jyotisha icon appears on your home screen."}</li>
              </ol>
            ) : (
              <ol className="mt-3 list-decimal space-y-1.5 pl-5">
                <li>{si ? "Chrome හෝ Edge බ්‍රව්සරයෙන් මෙම අඩවිය විවෘත කරන්න." : "Open this site in Chrome or Edge."}</li>
                <li>{si ? "ලිපින තීරුවේ ඇති ස්ථාපන නිරූපකය (⊕ / 🖥) ඔබන්න, නැතහොත් මෙනුව (⋮) → “Install app” / “Add to Home screen”." : "Click the install icon (⊕ / 🖥) in the address bar, or open the menu (⋮) → “Install app” / “Add to Home screen”."}</li>
                <li>{si ? "“Install” ඔබන්න — Windows, Mac, Android සියල්ලේම ඇප් එකක් ලෙස විවෘත වේ." : "Click “Install” — it opens as an app on Windows, Mac and Android."}</li>
              </ol>
            )}
            <button className="btn-ghost mt-4 text-sm" onClick={() => setShowHelp(false)}>{si ? "වසන්න" : "Close"}</button>
          </div>
        </div>
      )}
    </>
  );
}
