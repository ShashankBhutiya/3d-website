# The city keeps Indore's time, sky and weather (24 December 2026)

**Asked for:** clouds, stars and seasons matched to the real Indore; then "implement all this, think of more".
**Decided by Shashank:** the city follows real daylight, instead of staying a night city.
**Approach:** one real light source. The sun and moon stand where they stand over Indore and every material is lit by
them. Considered and left out: painted day/night pictures of the sky (light and shadows would not agree) and a tinted
night (never looks like noon).

## What is real
| In the city | Comes from |
| --- | --- |
| Sun, moon and its phase, five planets, stars, constellations | worked out on the visitor's device; checked against NASA JPL Horizons in `qa/sky.test.ts` |
| Clouds, rain, fog, wind, temperature | MET Norway, through `/api/sky`, at most once in three hours |
| Space station | CelesTrak orbit, through `/api/sky`; shown only when really visible from Indore |
| Visitor's city on the road sign | Vercel's rough location, `/api/visitor`; nothing is stored, no permission asked |
| One orange window per paid registration | a bare count from the Google Sheet (`doGet` in the Apps Script) |

If the forecast can't be read, the sky shows the month's usual weather and the panel says so.

## What is staged
City hours (stalls, windows, washed streets, shop bustle), kites towards 14–15 January, leaves and blossom by season,
fireworks at New Year and after registering, a wave of light at 36 minutes past each night hour, birds at dawn and dusk.

## Where things are
- `src/city/live/`: clock, sky, calendar, weather, wording. `heavens` is the one place scene and page read from.
- `src/city/scene/Heavens.tsx` hands it to the uniforms; `CityLight.tsx`, `SunShadow.tsx`, `daylight.ts` do the lighting.
- `src/city/sections/SkyPanel.tsx`, `Postcard.tsx`: time slider, looking up, postcard.
- `--day` (0–1) on `<html>` adds shade behind text by day.
- Look at any moment: `/?at=2027-01-14T17:20` (Indore time). While developing also `?f=3` (hold a stop),
  `?from=Pune,18.52,73.86`, `?lights=80`.

## Before it goes live
1. Paste the new `scripts/google-sheets-apps-script.gs` and deploy a new version; until then no windows are lit by count.
2. MET Norway wants callers to say who they are: set `SKY_USER_AGENT` in Vercel, e.g. `your-site.example contact@…`.

## Not built
Towers for the teams during the 36 hours: there are no teams or repositories yet. Worth starting after the shortlist
(25 January).
