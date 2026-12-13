# Phase 1 — Repository Audit (Jyotisha)

Audit date: 2026-12-13 · Commit audited: `main` (43 commits) · Live: https://astrology-ten-beta.vercel.app

## 1. Current architecture

| Area | What exists today |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack), React 19.3.0, TypeScript 5, Tailwind CSS 4.3.3 |
| Size | 138 TS/TSX files, ~13,400 lines; 22 pages; 12 API routes |
| Astronomy | `astronomy-engine` 2.1 (MIT). Sidereal positions = tropical − Lahiri ayanamsa (linear formula). Mean lunar node for Rahu/Ketu. Whole-sign houses |
| Vedic engines (`lib/astro`) | Chart, Vimshottari dasha / antardasha / pratyantar, navamsa, panchanga, yogas, doshas, Tara Bala, transits, BNN Nadi rules, Prashna, Nimitta, foreign/PR, 10-year forecast |
| Other engines | Western/Hellenistic, Ptolemy, American (transits, progressions, synastry), Chinese BaZi, Pakistani (Burj, Abjad, Firdaria), Mayan, numerology, tarot (78 RWS public-domain images), aura |
| Charts | `SriLankanChart`, `SouthIndianChart` (SVG/HTML). No North Indian or Kerala layout, no chart download |
| Storage | `lib/server/store.ts`: Upstash Redis if env vars are set, else `.data/store.json` |
| Auth | Admin-only. 4-digit PIN, scrypt hash, HMAC-signed cookie (12 h), login rate limit. No end-user accounts |
| AI | `/api/palm`, `/api/face`, `/api/horoscope-read`, `/api/translate` (Anthropic SDK). All return 503 in production: no API key set |
| PDF | `html2canvas-pro` + `jsPDF`: screenshots of the page, section by section |
| Languages | Sinhala (default), English, Singlish, Tamil. Built-in Sinhala map + AI translation (inactive) |
| PWA | Manifest, icons, service worker v8 with offline precache (includes 16 MB of tarot images) |
| Deployment | Local `vercel deploy --prod` from `main`. No CI, no staging, no tests |

## 2. Problems found (most serious first)

1. **CRITICAL — Production has no database.** Vercel has no environment variables, so the store falls back to a file on a read-only serverless disk and keeps data **in memory only**. Admins added through the dashboard, app updates, visit statistics and the session-signing secret are lost whenever a server instance restarts, and logins can fail between instances. There are **no end-user records** anywhere (birth details are deliberately not saved), so nothing in production needs migrating.
2. **CRITICAL — Default admin PIN `4582` is in a public GitHub repository** and is used whenever `ADMIN_PIN` is not set. A 4-digit PIN is also too weak for an admin panel.
3. **HIGH — No automated tests and no independent calculation validation.** Results were spot-checked by hand only.
4. **HIGH — Calculation settings need validation:** linear Lahiri ayanamsa, mean (not true) node, whole-sign houses only (no Sri Lankan bhava/Sripati), and boundary cases (for example navamsa within one arc-minute of a sign edge).
5. **HIGH — Swiss Ephemeris licence:** AGPL-3.0 or a paid commercial licence. It can be used as a test reference without deploying it. Using it in the live app requires either open-sourcing under AGPL or buying the licence.
6. **MEDIUM — AI features are off** (no `ANTHROPIC_API_KEY`). Palm/face/horoscope-photo analysis and translation do not work in production, and some English text remains in Tamil/English modes.
7. **MEDIUM — PDF is image-based:** large files, text cannot be selected or searched, slow on phones.
8. **MEDIUM — Missing per the new specification:** Kerala Jyothisham, Malayalam, North Indian/Kerala chart layouts, D-charts other than D9, Shadbala, Ashtakavarga, Porutham, Muhurtham, 10-years-back analysis, separate Remedies section, user accounts/dashboard, payments, legal pages, monitoring.
9. **MEDIUM — Conflict between instructions:** earlier instruction "do not save any details" vs. new "saved horoscopes / my reports / customer history". Needs a decision (proposal: saving only for logged-in users who opt in).
10. **LOW —** No staging; deploys go straight to production. 16 MB of tarot images in the offline cache. No custom domain or Cloudflare yet.

## 3. Recommended versions (latest stable at audit time)

See the table in the Phase 3 section of the reply / commit; only stable releases, no beta or RC.

## 4. Migration risks

| Risk | Mitigation |
|---|---|
| Adding PostgreSQL/Prisma | New database starts empty; no production data exists to lose. Migrations reviewed and run on staging first |
| Changing admin auth | Keep the current login working until the new owner account is created; then remove the PIN fallback |
| Engine accuracy changes (true node, new ayanamsa) | Results may shift slightly; validate against Swiss Ephemeris in tests and show the settings used |
| Next.js / React minor upgrades | Build + type-check + tests on the upgrade branch and a Vercel preview before production |
| Rollback | Git tag `v1-before-upgrade` and Vercel "Instant Rollback" to the current deployment |

## 5. Decisions needed from the owner

1. Create a PostgreSQL database (Vercel → Storage → Neon) and connect it to the project.
2. Choose the new admin password (set as a Vercel environment variable, never in chat).
3. Add `ANTHROPIC_API_KEY` if AI features should work.
4. Swiss Ephemeris: test-only (free) or buy a commercial licence for production.
5. Saving data: allowed for logged-in users with consent? (yes/no)
6. Payments: which provider (PayHere for Sri Lanka, Stripe, …) — later phase.
7. A Kerala astrologer and a Malayalam speaker to review the Kerala module.
8. A lawyer to review the legal documents before charging money.

## 6. Plan and estimate

| Phase | Work | Needs from owner | Estimate (sessions) |
|---|---|---|---|
| 1 | Audit (this document) | — | done |
| 2 | Backup tag, upgrade branch, staging via Vercel preview, security fixes | Decisions 1–2 | 1 |
| 3 | Package upgrades, Vitest test suite, CI | — | 1–2 |
| 4 | Sri Lankan Hadan: validation vs Swiss Ephemeris, true node option, bhava, D-charts, documentation | Decision 4 | 3–4 |
| 5 | Kerala Jyothisham engine (Shadbala, Ashtakavarga, Porutham, Muhurtham, Prasnam, Dasha Sandhi) | Decision 7 | 5–7 |
| 6 | Charts: Sri Lankan, Kerala, South, North; interactive; PNG/SVG download | — | 2–3 |
| 7 | 20-year engine (10 back + 10 forward, selectable reference date) | — | 2 |
| 8 | Life analysis (20 categories) | — | 2–3 |
| 9 | Separate Remedies section (Sri Lankan / Kerala / other) | — | 2 |
| 10 | Upgrade Nadi, Palm, Tarot, Western, Chinese, Pakistani | Decision 3 | 3–4 |
| 11 | Languages (incl. Malayalam) + text-based PDF with embedded fonts | Decision 7 | 3–4 |
| 12 | User accounts + dashboards, admin dashboard | Decisions 1, 5 | 3–4 |
| 13 | Commercial features (inactive payments) + legal drafts | Decisions 6, 8 | 2–3 |
| 14 | Security hardening, full tests, validation report | — | 2 |
| 15 | Staging sign-off, production release | Owner approval | 1 |

Roughly 32–45 working sessions. Calendar time depends on how quickly the owner decisions are made.
