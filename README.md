# Jyotisha — Horoscope, Nadi, Palm, Tarot & World Astrology

A Next.js 16 astrology app with Sri Lankan / Vedic horoscopes (හඳහන), Nadi readings, palm reading, tarot, and Western, Chinese and Pakistani horoscopes. It is available in English, සිංහල, Singlish and தமிழ்.

## Sections

| Route | What it does |
|---|---|
| `/horoscope` | Creates a kendaraya (Sri Lankan or South Indian chart) and Navamsa from date, time and birthplace. Includes the full reading, the 12 houses, yogas and doshas (Kuja dosha, Kala Sarpa…), Vimshottari dasha, transits and Sade Sati, a 10-year forecast and karma remedies. |
| `/nadi` | 14-Kandam Nadi reading using Bhrigu Nandi Nadi rules, separate for ladies and gents. Topic filter (marriage, career…), favourable periods, an optional thumbprint, a 10-year forecast and remedies. |
| `/palm` | Guided Samudrika palm reading. A palm photo is analysed automatically (needs `ANTHROPIC_API_KEY`). Includes remedies. |
| `/tarot` | Full 78-card deck with shuffle, random draw or manual pick. 13 spreads, including Future (12 months), Whole Life, Marriage, Career and Celtic Cross. |
| `/western` | Greek / Hellenistic chart: tropical zodiac, whole-sign houses, 10 planets and aspects. |
| `/eastern` | Chinese zodiac and the Four Pillars (BaZi), five elements, compatibility and a 10-year forecast. |
| `/pakistan` | Ilm-e-Nujoom: Burj (Urdu), lucky stone, day and number, Manzil al-Qamar and Abjad numerology. |
| `/updates` | App updates published by admins. |
| `/admin` | PIN login. Dashboard stats, manage app updates, add or remove admins, change PIN. |

Every reading can be downloaded as a PDF.

Planet positions come from `astronomy-engine` and use the sidereal (Lahiri) ayanamsa. Birthplaces can be anywhere in the world (Open-Meteo geocoding), and a built-in list of about 250 Sri Lankan towns is included.

## Admin

- The first admin is **Main Admin**. Its PIN comes from the `ADMIN_PIN` environment variable — required in production (set it in Vercel → Settings → Environment Variables). Local development uses a temporary development PIN.
- **Change the PIN after the first login** (Admin → Settings). This repository is public.
- Admins can add other admins. Each admin needs a unique 4–8 digit PIN.

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Variable | Needed for |
|---|---|
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | **Required on Vercel** to save admins, updates and stats permanently. Add *Upstash for Redis* from Vercel → Storage → Marketplace, and it sets these for you. Without them, data is stored in `.data/store.json`, which only works locally. |
| `ANTHROPIC_API_KEY` | Automatic Sinhala, Singlish and Tamil translation of the readings, and automatic palm-photo analysis. Without it, readings stay in English and palm options are chosen by hand. |
| `ADMIN_PIN` | **Required in production.** The first (owner) admin PIN, 6–12 digits. |
| `ADMIN_SESSION_SECRET` | Optional. If not set, a random secret is generated and stored. |

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```
