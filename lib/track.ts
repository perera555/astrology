export type TrackEvent = "visit" | "horoscope" | "nadi" | "palm" | "tarot";

/** Fire-and-forget usage counter for the admin dashboard. */
export function trackEvent(event: TrackEvent) {
  if (typeof window === "undefined") return;
  if (event === "visit") {
    if (sessionStorage.getItem("astro.visited")) return;
    sessionStorage.setItem("astro.visited", "1");
  }
  fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event }), keepalive: true }).catch(() => {});
}
