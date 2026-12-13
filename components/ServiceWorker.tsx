"use client";
import { useEffect } from "react";

/**
 * Production: registers the offline service worker on every page.
 * Development: removes any old service worker and its caches, so `next dev` always serves fresh code
 * (a cached worker otherwise keeps serving stale /_next/static chunks and causes hydration errors).
 */
export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (process.env.NODE_ENV === "production") {
    const w = window as unknown as { __swInit?: boolean };
    if (w.__swInit) return;
    w.__swInit = true;
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("/sw.js").then((reg) => {
      // Installed apps: look for a new version on open and whenever the app comes back to the screen.
      const check = () => reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && check());
      setInterval(check, 30 * 60 * 1000);
    }).catch(() => {});
    // A new version took over: reload once so the user sees the new pages and menu.
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    });
    return;
  }
  navigator.serviceWorker.getRegistrations().then((regs) => {
    if (!regs.length) return;
    Promise.all(regs.map((r) => r.unregister()))
      .then(() => ("caches" in window ? caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))) : null))
      .then(() => window.location.reload());
  });
}

export default function ServiceWorker() {
  useEffect(() => { registerServiceWorker(); }, []);
  return null;
}
