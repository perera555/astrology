// Jyotisha service worker v2 — installable app that works fully offline after the first visit.
const CACHE = "jyotisha-v32";
const PAGES = [
  "/", "/horoscope", "/nadi", "/future", "/yogi", "/palm", "/face", "/tarot", "/western", "/american",
  "/eastern", "/pakistan", "/mayan", "/combined", "/nimiththa", "/karma", "/remedies", "/kerala", "/jaimini", "/tajika", "/kp", "/ziwei", "/tuvi", "/saju", "/japan", "/tibetan", "/astrocarto", "/lunarreturn", "/egyptian", "/babylonian", "/islamic", "/arabic", "/persian", "/sethkavi", "/evolutionary", "/uranian", "/renaissance", "/medieval", "/hellenistic", "/porutham", "/muhurtham", "/numerology", "/ptolemy", "/aura", "/updates", "/manifest.webmanifest", "/pwa-icon/192", "/pwa-icon/512",
];

// Find every /_next/static asset referenced by a page or stylesheet so the whole app is stored.
const ASSET_RE = /\/_next\/static\/[^"'()\s\\]+/g;

async function precacheAll() {
  const cache = await caches.open(CACHE);
  const assets = new Set();
  await Promise.all(
    PAGES.map(async (url) => {
      try {
        const res = await fetch(url, { cache: "reload" });
        if (!res.ok) return;
        const text = await res.clone().text();
        await cache.put(url, res);
        (text.match(ASSET_RE) || []).forEach((a) => assets.add(a));
      } catch {}
    }),
  );
  // Stylesheets reference fonts — scan them too
  const list = [...assets];
  await Promise.all(
    list.map(async (a) => {
      try {
        if (await cache.match(a)) return;
        const res = await fetch(a);
        if (!res.ok) return;
        if (a.endsWith(".css")) (await res.clone().text()).match(ASSET_RE)?.forEach((f) => assets.add(f));
        await cache.put(a, res);
      } catch {}
    }),
  );
  for (const a of assets) {
    if (list.includes(a)) continue;
    try { if (!(await cache.match(a))) { const r = await fetch(a); if (r.ok) await cache.put(a, r); } } catch {}
  }
}

self.addEventListener("install", (e) => {
  e.waitUntil(precacheAll());
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("message", (e) => {
  if (e.data === "refresh-offline") e.waitUntil(precacheAll());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  // Next.js client navigation data: try network; if offline, fail so the browser does a full page load from cache.
  if (req.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) {
    e.respondWith(fetch(req).catch(() => Response.error()));
    return;
  }

  // Build assets & icons: cache first (they never change for a given URL)
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/pwa-icon/") || url.pathname.startsWith("/tarot/") || url.pathname === "/apple-icon") {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })),
    );
    return;
  }

  // Pages: network first (fresh content), cached copy when offline
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(url.pathname, copy)); }
          return res;
        })
        .catch(() => caches.match(url.pathname).then((hit) => hit || caches.match("/"))),
    );
  }
});
