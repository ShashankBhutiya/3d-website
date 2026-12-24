# Shuffled loader spirals: short design (2026-12-23)

Builds on [the zeta loader](2026-11-28-zeta-loader-design.md); its timing, endless viewing and exit are unchanged.

## Asked for
"Instead of just the Riemann hypothesis spiral, show shuffled loading spirals amongst these and find
more like these", with three reference images. **Anything beyond the three needs the user's yes first.**

## The seven spirals
The first four were asked for directly. The user picked the last three on 2026-12-24 from six candidates
(not picked: Curlicue, Square roots/Theodorus, Ulam spiral).

| Id | What it is | Where it comes from |
|---|---|---|
| `zeta` | ζ(½ + it), as before | |
| `primes` | Every prime p at polar (p, p). 20 arms in the loader, 280 rays when zoomed out | Primes hit 100% of the image's dots with no rotation; a random control hits 56% |
| `sunflower` | Seed n at √n, turned n × θ. θ slides 136.7° → 137.508°, and the petals open only there | Labelled in the image |
| `pi` | e^{iθ} + e^{iπθ}, with 150 computed digits round the rim. Misses closing at 22/7 by 3.19° | The image has 15-fold symmetry, and 22 − 7 = 15 |
| `venus` | Earth and Venus joined every six days. 8 years against 13 orbits misses by 1.50° | Picked from the candidates |
| `times` | 200 points, each joined to k times itself, resting on each whole k from 2 to 34 and back | Picked from the candidates |
| `circles` | 60 turning circles trace the Y of Yugma (discrete Fourier transform of its outline) | Picked from the candidates |

As with zeta, every number shown is computed, never typed.

## Calls made while building (Claude's)
- **Shuffle bag, saved in the browser:** each visitor sees all seven in random order before any repeats,
  and never the same one twice in a row. If storage is blocked it works from memory.
- **Footer button** is now "Watch the spirals ∞" and opens the next one each time.
- **Endless viewing:** primes breathe between 2,500 and 100,000; the sunflower drifts either side of the
  golden angle and back; π and Venus keep their latest rosettes and fade older ones; circles redraws the Y
  with 2, 4, 8, 16, 32 and 60 circles.
- **Times tables** names the number of cusps only up to k = 11: past that, 200 points cannot show them all.
- **Reduced motion:** a finished still picture of whichever spiral comes up.

## Adding one
1. Add its id to `SPIRALS` in `src/shared/loader/shuffle.ts`.
2. Write a `RoundSpiral` in `src/shared/loader/spirals/` and list it in `create.ts`.
3. Add its name, formula and waiting text to `ABOUT` in `SpiralLoader.tsx`.

TypeScript reports an error until steps 2 and 3 are done. For something that grows for ever and nearly
repeats, use `trail()` in `canvas.ts`.

Measured on this project's integrated GPU:
- Thousands of small dots: one path. Separate `drawImage` calls took 10 to 20 times more script time.
- Hundreds of long crossing lines: one stroke each. As a single path they ran at 25 fps instead of 60.
