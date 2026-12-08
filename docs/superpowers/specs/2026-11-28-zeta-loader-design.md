# Zeta spiral loader — short design (2026-11-28)

## Intent
Replace the plain sliding bar in the home page (`/`) loader with the real Riemann zeta curve,
ζ(½ + it) drawn in the complex plane, looping back through a glowing origin at every
non-trivial zero and never stopping. It should be memorable enough that people *notice* it,
so the loader stays up a little longer than it does today.

## Decided with the user
- **Never-ending = build up, then keep going.** Drawn loops stay on screen and only dim slightly
  with age; the picture gets denser the longer it runs.
- **Extras:** a live zero counter and a `ζ(½ + it)` caption. The old "Lighting up the city"
  line and the orange builder figure are removed.
- **Minimum on-screen time: 4 s.**

## Goals / non-goals / anti-goals
- Goal: real mathematics, not a traced picture; smooth even while the 3D city is compiling.
- Non-goal: changing the loaders of the other routes (`/meridian`, `/guidelines`, design versions).
- Anti-goal: a loader that stutters, restarts with a visible jump, or makes people wait again
  every time they come back to the home page from inside the site.

## Approaches
| | Approach | Trade-off |
|---|---|---|
| **A (picked — Claude's call)** | Canvas drawn in a background worker (OffscreenCanvas), mounted once above the router so it is live from the first frame through the city's load; main-thread drawing as fallback. | Most moving parts, but stays smooth through the main-thread freezes of shader compilation. |
| B | Same canvas on the main thread. | Simpler; stutters exactly while the city sets up. |
| C | Pre-baked SVG path with a CSS stroke animation. | Cheapest; fixed length so it cannot be never-ending, and also freezes with the main thread. |

Dropped: an inline script in `index.html` (earliest start, but that file is owned by the SEO
plugin and every other route would need to dismiss it).

## Design
- **Curve:** ζ(½ + it) computed live by Euler–Maclaurin summation (verified: ζ(½) = −1.4603545,
  |ζ| < 1e-6 at the known zeros, ~4 µs per sample). Real axis horizontal, imaginary up.
  `--cyan` curve on `--night`, bright head with a soft glow, origin point in `--warm`.
- **Pace:** t runs at ~11 per second for the first 4 s (≈ 8 loops), then eases into a steady
  rhythm of ~2–3 zeros per second so the counter stays readable, forever.
- **Framing:** fitted to the first stretch (t ≤ 60: Re −1.5…3.7, Im −2.3…2.2); if the curve later
  reaches further out the view eases outward so nothing leaves the frame. Fits phone width with
  16 px gutters.
- **Zero counter:** zeros are found by sign changes of Hardy's Z(t) with bisection — computed,
  never typed from memory. Each passage through the origin pulses the point and updates a mono
  readout, e.g. `zero 3 · t = 25.0109`.
- **Timing:** the loader closes when the city is ready (or the existing 5 s safety cap) **and**
  at least 4 s have passed since the spiral first appeared. The 4 s minimum applies to a fresh
  page load only. The city's ignition waits for the same moment, so the reveal never happens
  behind the loader.
- **Exit:** the origin point flares once, then the loader fades (same 1.1 s fade as today).
- **Reduced motion:** the finished curve for t ≤ 50 (10 zeros) as a still image.
- **Accessibility:** keeps `role="status"`; screen readers hear "Loading" / "Ready".

## Left to the builder
Exact glow treatment, caption/readout type sizes and placement, sample step, worker message shape.

## Verification
Headless Chrome (per project QA notes): screenshots at desktop and phone width mid-load and at
4 s; check that the loader holds ≥ 4 s, fades into the city, and that no console errors appear.

## Addendum — endless viewing (2026-11-28, user request)
User asked for "an option where they can infinitely, endlessly keep viewing the spiral" and picked
**loader button + footer button**.
- **Loader:** a quiet `keep watching ∞` button (fades in after ~1.2 s; hidden under reduced motion).
  Clicking it keeps the spiral running instead of revealing the city; the button becomes
  `enter the city →`. Esc also leaves.
- **Footer:** a small `ζ` button in the city footer's first column reopens the spiral full-screen,
  fresh from t = 0, with `back to the city →` / Esc to close; focus returns to the footer button.
- While watching, the city pauses rendering (after its first frame) and page scroll is locked.
- **Long-run calls (Claude's):** in endless viewing the picture keeps the most recent ~48 loops and
  fades older ones out over 3 s (building up forever would become a solid disc within minutes and
  grow without bound); the view frames the loops still on screen, so it can ease back in too.
  Old samples are discarded once drawn. Above t = 2000 the curve is sampled with the
  Riemann–Siegel formula (cost grows with √t instead of t); zero heights are still refined with
  the exact Euler–Maclaurin value. The normal ~4–5 s loader never reaches these limits, so it looks
  exactly as approved.
