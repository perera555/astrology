# Calculation methods

How every number in the app is produced, so an astrologer can check it.

## Positions
| Item | Method | Source |
|---|---|---|
| Sun, Moon, planets | Geocentric apparent ecliptic longitude **of date** (light-time and aberration corrected) | `astronomy-engine` 2.1.19 (VSOP87 / NOVAS-grade) |
| Rahu / Ketu | **Mean** lunar node (Meeus polynomial); Ketu = Rahu + 180° | `lib/astro/engine.ts` |
| Ayanamsa | **Lahiri (Chitrapaksha)**: 23°51′25.5″ at J2000 + 5028.796″·T + 1.105″·T² | `lahiriAyanamsa()` |
| Lagna | Standard ascendant formula from GAST, true obliquity and latitude | `ascendant()` |
| Time zone | IANA zone history via `Intl` (e.g. Sri Lanka +5:30 / +6:00 / +6:30 periods) | `localToUtc()` |

Validated in `tests/validation.test.ts` against published events (equinoxes, solstices, full and new moons): the Sun is within 0.01° and the Moon within 0.05°.
A Swiss Ephemeris comparison will be added after the licence decision (AGPL vs. commercial).

## Houses
- **Rasi chart:** whole-sign houses from the Lagna sign.
- **Bhava chart:** **Sripati**. The Lagna is the 1st madhya and the MC is the 10th; each quadrant is trisected, and each sandhi is the midpoint between two madhyas (`lib/astro/bhava.ts`).

## Divisional charts (`lib/astro/varga.ts`)
D2, D3, D7, D9, D10, D12, D16, D20, D24, D30 and D60 follow Brihat Parashara Hora Shastra, chapter 6:

- **D2 (Hora):** for odd signs, 0–15° is Leo and 15–30° is Cancer; even signs are reversed.
- **D7, D10:** even signs start counting from the 7th and 9th sign respectively.
- **D16, D20:** the starting sign depends on whether the sign is movable, fixed or dual.
- **D30:** uses the unequal planetary portions (5°, 5°, 8°, 7°, 5°).

## Dasha
Vimshottari, 120-year cycle, years of 365.25 days. The balance at birth comes from the Moon's position in its nakshatra. Antardashas are proportional (MD years × AD years / 120).

## Matching (Porutham)
Kerala Dasa Porutham: counts run from the bride's star or rasi to the groom's, inclusive. Each rule is written out in `lib/astro/porutham.ts`. The rules are awaiting review by a Kerala astrologer.

## Known simplifications
- The mean node is used, not the true node; the two differ by up to about 1.5°.
- Papasamyam is a simple count of malefics, not weighted by strength.
- Planet strength is a dignity and house score, not full Shadbala; Shadbala is planned in Phase 5.
