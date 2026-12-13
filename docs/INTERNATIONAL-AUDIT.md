# International Astrology Expansion: Stage 1–2 Audit

Branch: `upgrade` · Date: 2026-12-13 · Scope: inspection only. **Nothing in this expansion has been built yet.**

## 0. Corrections to the brief

The brief asks us to preserve some things that do not exist yet:

| Item in the brief | Actual state |
|---|---|
| Existing dashboards, user accounts, authentication | Only a PIN-protected **admin** page exists. User accounts and dashboards are Phase 12, which is waiting on the Neon database decision. |
| PostgreSQL + Prisma | **Not installed yet.** Storage is Upstash Redis or a local JSON file. Phase 12 adds Prisma 7 and Neon. |
| Cloudflare | Not used. Hosting is on Vercel only. |
| "Completed" Sri Lankan Hadan and Kerala | Hadan is complete. Kerala is mostly built (Shadbala, Ashtakavarga, Porutham, Muhurtham, Dasha Sandhi, parihara) but still needs Prasnam and a Kerala astrologer's review. |

## 1. Systems already implemented

| Requested | Where | Status |
|---|---|---|
| **Vedic Parashari** | `/horoscope` engine | **Implemented:** Lahiri, Vimshottari, D1–D60, Sripati bhava, Shadbala, Ashtakavarga and yogas. The Sri Lankan section *is* a Parashari engine, so a separate copy would duplicate it. |
| BaZi (Four Pillars) | `/eastern` (`lib/eastern/engine.ts`) | **Partial.** The four pillars use solar terms (Li Chun), and element count and Day Master are done. No hidden stems, Ten Gods, luck pillars (大运) or annual pillars. |
| Mayan Tzolk'in | `/mayan` | **Implemented:** Tzolk'in, Haab', Long Count (GMT 584283), Year Bearer, 10-year view. |
| Hellenistic | `/western`, `/ptolemy` | **Partial.** Whole-sign houses, profections, sect, dignities, Lot of Fortune, solar-return Ascendant and Ptolemy's techniques are done. No zodiacal releasing, Egyptian bounds or Lot of Spirit. |
| Persian | `/pakistan` | **Partial:** Firdaria with day/night order. |
| Arabic | `/pakistan`, `/ptolemy` | **Partial:** Ilm-ul-Adad and the Lot of Fortune only. |
| Annual profections | `/western`, `/ptolemy` | **Implemented.** |
| Solar return | `/western` | **Partial:** only the solar-return Ascendant, not a full chart. |
| Secondary progressions, synastry, composite | `/american` | **Implemented.** |
| Relationship | `/porutham`, `/american` | **Implemented:** Kerala Porutham plus Western synastry and composite. |
| Horary | `/future`, `/nimiththa`, `/yogi` | **Vedic Prashna only**, plus Tajika Ithasala/Ishrafa. No Western (Lilly) horary. |
| Electional | `/muhurtham` | **Vedic Muhurtham only.** No Western electional. |
| Egyptian decans | `lib/tarot/advanced.ts` | Golden Dawn decan correspondences inside Tarot only. |

## 2. Missing systems

**South Asian**
- **Jaimini:** only the Atmakaraka exists. Missing: 7/8 chara karakas, Karakamsa, Arudha padas, rashi drishti, Chara Dasha.
- **KP (Krishnamurti Paddhati):** missing. Needs Placidus cusps, the KP ayanamsa, the 249 star-lord/sub-lord divisions, significators and ruling planets.
- **Tajika (Varshaphal):** missing apart from Ithasala. Needs the annual chart at the sidereal solar return, Muntha, Varsheshwara (year lord), Tajika aspects, Sahams and Mudda dasha.

**East Asian**
- **Shared foundation:** none of these exist yet, and all need a **Chinese lunisolar calendar engine** (new moons + principal solar terms), which is also missing.
- **Zi Wei Dou Shu:** missing.
- **Tibetan (Phugpa calendar, Mewa, Parkha, elements):** missing.
- **Onmyōdō:** missing.
- **Korean Saju:** missing as a section.
- **Vietnamese Tử Vi:** missing.

**Western / European**
- **Medieval:** almuten, essential-dignity scores with terms and faces, Hyleg/Alcocoden, solar revolutions.
- **Renaissance:** Regiomontanus and Placidus houses, Lilly's dignity scoring, primary directions.
- **Uranian:** 90° dial, midpoint trees, the eight Hamburg-school hypothetical points.
- **Evolutionary:** Pluto, nodes and Pluto polarity point.

**Middle Eastern**
- **Persian:** Abu Ma'shar world-years and conjunction cycles.
- **Arabic:** the full catalogue of Arabic Parts (al-Biruni).
- **Islamic-era:** horary (Sahl ibn Bishr) and electional methods.

**Ancient**
- **Babylonian:** missing (reconstructed).
- **Egyptian decans:** missing as a module (reconstructed).
- **Aztec Tonalpohualli:** missing (a possible "other" tradition).

**Specialist tools**
- **Mundane:** ingress charts and eclipses.
- **Astrocartography.**
- **Financial.**
- **Lunar return.**
- **Full solar-return chart.**
- **Western horary and electional.**

## 3. Systems needing improvement (not rebuilding)
- **BaZi:** add hidden stems, Ten Gods, Day Master strength, and 10-year luck pillars and annual pillars.
- **Hellenistic:** add zodiacal releasing (Fortune/Spirit), Egyptian bounds and Lot of Spirit.
- **Solar return:** turn the Ascendant-only version into a full chart.
- **Mayan:** add a Tzolk'in calendar-wheel diagram.
- **Parashari:** add a North Indian chart option and Hindi terms. Do not create a second engine.

## 4. Recommended order
1. **Chinese lunisolar calendar engine.** It is the foundation for Zi Wei, Saju and Tử Vi. Validate it against the ICU `chinese`/`dangi` calendars and published New Year dates.
2. **BaZi improvements, then Korean Saju.** Saju is the same calculation; only the presentation, terms and Korean time differ.
3. **Zi Wei Dou Shu, then Vietnamese Tử Vi.** Tử Vi uses the Vietnamese calendar at UTC+7, whose lunar dates sometimes differ from the Chinese ones.
4. **Jaimini, Tajika (Varshaphal), then KP.**
5. **Hellenistic additions, Medieval, solar/lunar return charts.**
6. **Persian, Arabic and Islamic:** Parts catalogue, horary, electional, world-years.
7. **Egyptian decans, Babylonian, Aztec**, all clearly labelled as historical reconstructions.
8. **Tibetan and Onmyōdō / Kyūsei.**
9. **Mundane, Astrocartography, Financial, Uranian, Evolutionary, Renaissance.**
10. **Languages:** only after native-speaker review.

**Rough size:** 40–60 working sessions. Items 1–4 are about 15 sessions.

## 5. Technical requirements
- **No new framework or service.** Every new engine runs client-side in TypeScript on `astronomy-engine`, like the existing ones.
- **Separate code per tradition:** each gets its own `lib/<tradition>/` engine, route and chart component, reusing the shared PDF, chart-download, i18n and BirthForm pieces.
- **Chinese calendar:** computed astronomically and cross-checked against `Intl.DateTimeFormat` with the `chinese`/`dangi` calendars (ICU, built into Node and browsers).
- **Islamic, Persian and Hebrew calendars:** use the ICU calendars already in `Intl` (`islamic-umalqura`, `persian`, `hebrew`).
- **Fonts:** Noto Sans SC, JP, KR and Tibetan via `next/font` (SIL OFL), loaded only on the pages that need them.
- **Astrocartography map:** draw our own SVG world map from Natural Earth data (public domain).

## 6. Database changes
**None required for the expansion.** All calculations happen in the browser from birth details, and nothing is stored (consistent with the current no-saved-data rule).

If Phase 12 (accounts) is approved, saved reports would use **one generic table**, `SavedReport` (`userId`, `system`, `input` JSON, `createdAt`). That avoids a table per tradition.

## 7. Licensing
| Item | Licence | Note |
|---|---|---|
| astronomy-engine | MIT | Already used. |
| Swiss Ephemeris | AGPL or commercial | Still undecided (decision 4). Useful as a reference for KP, Uranian hypotheticals and validation. |
| ICU calendars (`Intl`) | Unicode licence | Built into the runtime. |
| Noto fonts | SIL OFL | Free to use. |
| Natural Earth | Public domain | Free to use. |
| Classical texts (Ptolemy, Valens, Abu Ma'shar, Lilly, BPHS) | Public domain | The **ideas** are free. Modern **translations** are copyrighted, so we write our own summaries and do not copy translated text. |
| Zi Wei star-placement rules, Tibetan calendar algorithm | Traditional methods | Not copyrighted. Source papers will be cited (e.g. Svante Janson, *Tibetan Calendar Mathematics*). |

## 8. Testing and validation plan
- **Chinese, Korean and Vietnamese calendars:** match ICU for 1900–2100 and published Chinese New Year and Tết dates. Known example: Tết 1985 vs Chinese New Year 1985.
- **BaZi and Saju:** day pillar against published 60-day cycle tables; luck-pillar start ages against worked textbook examples.
- **Zi Wei and Tử Vi:** Ming palace and the 14 main stars against published example charts.
- **KP:** the 249 sub-divisions sum to 360°; sub-lord boundaries match the standard KP table.
- **Jaimini:** chara karaka order and Chara Dasha sequence against textbook examples (e.g. K. N. Rao).
- **Tajika:** solar-return moment within 1 minute; Muntha = Lagna + years elapsed.
- **Western:** zodiacal releasing period lengths (Valens' minor years); Placidus and Regiomontanus cusps against published tables.
- **Eclipses (mundane):** against the NASA eclipse catalogue.
- **Lunar return:** Moon longitude match within 0.01°.
- **Tibetan:** Losar dates against Janson's published tables.
- **Each new module** gets Vitest tests in `tests/` (as now) and must pass the build before any preview deploy.
