"use client";
import { useEffect } from "react";

/** Registers the offline service worker on every page (not only where the install button is shown). */
export default function ServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
