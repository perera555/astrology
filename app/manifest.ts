import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jyotisha — Horoscope, Nadi, Palm & Tarot",
    short_name: "Jyotisha",
    description: "Sri Lankan horoscope (හඳහන), Nadi, palm reading, tarot and world astrology.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#07051a",
    theme_color: "#07051a",
    lang: "si",
    categories: ["lifestyle", "entertainment"],
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "හඳහන / Horoscope", url: "/horoscope" },
      { name: "ටැරෝ / Tarot", url: "/tarot" },
      { name: "සියල්ල එක්ව / All together", url: "/combined" },
    ],
  };
}
