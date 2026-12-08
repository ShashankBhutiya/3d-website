# Zeta Spiral Loader Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the home page's loading bar with a live, never-ending ζ(½ + it) curve, a zero counter and a `ζ(½ + it)` caption, held on screen for at least 4 s on a fresh visit.

**Architecture:** Pure zeta maths (`src/shared/zeta`) feeds a thread-agnostic canvas renderer (`src/shared/loader/spiral.ts`) that runs inside a module worker on an OffscreenCanvas, falling back to the main thread. A tiny phase store (`gate.ts`) lets the loader live in `App` above the router's Suspense boundary, so it is on screen from first paint through the city's load; `CityPage` reveals through it once the scene is ready and the 4 s hold has passed.

**Tech Stack:** React 19, Vite 8 (module workers via `new URL(..., import.meta.url)`), TypeScript, Canvas 2D / OffscreenCanvas / Path2D, `node --test` (Node 24 strips TS types) for maths tests.

**Spec:** `docs/superpowers/specs/2026-11-28-zeta-loader-design.md`

## Global Constraints
- Home page (`/`) only; other routes keep their current loaders and `RouteFallback`.
- Colours are literals (the loader renders outside `.cy`, where the tokens live): night `#06071a`, cyan `#3be8f7`, warm `#ff7a3c`, dim text `#8a95c8`, mono font `"JetBrains Mono", ui-monospace, monospace`.
- Minimum hold `MIN_HOLD_MS = 4000`, counted from first paint of the loader, fresh page load only. The existing 5 s safety cap in `CityPage` stays.
- No text-transform on caption/readout (uppercasing turns ζ into Ζ and t into T).
- Not a git repository: there are no commit steps. Peer sessions edit this folder — re-read a file right before editing it.
- `src/shared/zeta/zeta.ts` and `src/shared/loader/gate.ts` import nothing, so `node --test` can load them directly.

## Review Focus
1. Main-thread stalls (shader compile freezes of 100–500 ms): the curve must not jump or skip zeros — time is integrated in ≤ 1/120 s substeps and every crossing between samples is caught. Test in Task 1 (`advanceT` substeps) and Task 2 (zero detection over a coarse step).
2. React StrictMode double-mount: `transferControlToOffscreen` can run once per canvas — the canvas is created imperatively per effect run. Checked in Task 4 step "dev server, no console errors".
3. Browsers without OffscreenCanvas or with worker creation blocked: fall back to the main-thread renderer, no blank loader. Checked in Task 4 by forcing the fallback flag.
4. Returning to `/` from `/guidelines` inside the site: loader shows again until the scene is ready, without the 4 s hold. Test in Task 3 (`holdRemaining` after first reveal) and checked in Task 5.
5. Phone width (390 px) and reduced motion: curve fits with 16 px gutters; reduced motion shows the static t ≤ 50 curve and `10 zeros · t ≤ 50`. Checked in Task 5 screenshots.

---

### Task 1: Zeta maths

**Files:**
- Create: `src/shared/zeta/zeta.ts`
- Test: `qa/zeta.test.ts`

**Interfaces:**
- Produces:
  - `zetaHalf(t: number): [re: number, im: number]` — ζ(½ + it) by Euler–Maclaurin: N = max(8, ceil(t/2π) + 8), 8 Bernoulli terms (B2…B16). Reference implementation already validated: scratchpad `zeta-recon.mjs`.
  - `hardyZ(t: number): number` — Re(e^{iθ(t)} ζ(½+it)), θ by the asymptotic series `t/2·ln(t/2π) − t/2 − π/8 + 1/(48t) + 7/(5760t³)`; only called for t ≥ 10.
  - `bisectZero(lo: number, hi: number): number` — 40 bisection steps on `hardyZ`, assumes a sign change.
  - `tRate(t: number): number` — `min(12, 3 · 2π / ln(t/2π))` for t > 2πe, else 12 (≈12 t/s early, then a steady 3 zeros/s).
  - `advanceT(t: number, dtSec: number): number` — integrates `tRate` in substeps of ≤ 1/120 s.

- [ ] **Step 1: Write the failing tests** (`node:test` + `node:assert/strict`, importing `../src/shared/zeta/zeta.ts`)
  - `zetaHalf(0)[0]` ≈ −1.4603545 (±1e-6), imaginary 0.
  - `|zetaHalf(z)| < 1e-5` for z in 14.134725142, 21.022039639, 25.010857580, 49.773832478.
  - Scanning `hardyZ` from 10 to 60 in steps of 0.05 with `bisectZero` finds exactly 13 zeros (last ≈ 59.347044); first three equal 14.134725, 21.022040, 25.010858 to 1e-5.
  - Scanning with step 0.5 (coarse, a "stall") still finds the same first 10 zeros below 50.
  - t after 4 s (`advanceT(0, 4)`) is in [43.4, 48.0] (8 zeros passed, not 10).
  - `advanceT(0, 4)` equals 400 calls of `advanceT(t, 0.01)` to 1e-6 (stall-independent).
  - At t = 200, `tRate(200) · ln(200/2π)/2π` ≈ 3 (±0.01).

- [ ] **Step 2: Run to verify it fails** — `node --test qa/zeta.test.ts` → FAIL (module not found).
- [ ] **Step 3: Implement `zeta.ts`** with the signatures above; no imports.
- [ ] **Step 4: Run to verify it passes** — `node --test qa/zeta.test.ts` → all pass.

### Task 2: Spiral renderer

**Files:**
- Create: `src/shared/loader/spiral.ts`

**Interfaces:**
- Consumes: `zetaHalf`, `hardyZ`, `bisectZero`, `advanceT` from Task 1.
- Produces:
  ```ts
  export type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  export type SpiralEvent = { type: "zero"; n: number; t: number };
  export class SpiralRenderer {
    constructor(ctx: Ctx2D, opts: { reduced: boolean; onEvent: (e: SpiralEvent) => void });
    resize(cssW: number, cssH: number, dpr: number): void; // sets canvas size, full redraw
    frame(elapsedSec: number): void;                         // advance + draw; no-op work if reduced
    finish(): void;                                          // start the origin flare
    static readonly REDUCED_T: 50;
  }
  ```

- [ ] **Step 1: Sampling.** Grow a `Float64Array` of (t, re, im) samples up to the t from `advanceT`, adaptive step targeting ≤ 0.02 world-unit chords, dt clamped to [0.001, 0.02]. For t ≥ 10 evaluate `hardyZ` per sample; on sign change call `bisectZero` and emit `{type:"zero", n, t}` (n counts from 1) and start a 600 ms origin pulse.
- [ ] **Step 2: Paths.** Every 2 t-units of samples becomes one cached `Path2D` in world coordinates (Re right, Im up), with its birth time. The open tail is rebuilt each frame.
- [ ] **Step 3: Framing.** Base world box Re [−1.7, 3.9] × Im [−2.5, 2.5]; fit to the canvas with 16 px gutters, centred. Track running sample bounds; target scale = fit of (base ∪ bounds); ease current scale toward target with a 1.5 s time constant. Draw with `setTransform` and `lineWidth = px / scale`.
- [ ] **Step 4: Draw.** Clear to `#06071a`. For each path: a 4 px glow pass (cyan, alpha × 0.18, `globalCompositeOperation = "lighter"`), then a 1.25 px line pass, alpha = `0.4 + 0.6 · exp(−age / 8 s)`. The last 1.5 t-units are redrawn at full alpha, plus a 10 px radial head glow. Origin: warm 4 px core + 22 px radial glow; pulse scales the radius 1 → 1.8 and glow alpha up, easing back over 600 ms; `finish()` flares to 2.5× over 500 ms.
- [ ] **Step 5: Reduced motion.** With `reduced: true`, sample straight to `REDUCED_T` at construction, emit nothing per frame, draw once per `resize`.
- [ ] **Step 6: Typecheck** — `npm run typecheck` → no errors.

### Task 3: Phase store and hooks

**Files:**
- Create: `src/shared/loader/gate.ts`, `src/shared/loader/useLoader.ts`
- Test: `qa/gate.test.ts`

**Interfaces:**
- Produces (`gate.ts`, no imports):
  ```ts
  export type LoaderPhase = "loading" | "revealing" | "done";
  export const MIN_HOLD_MS = 4000;
  export function loaderPhase(): LoaderPhase;          // initial "loading"
  export function subscribeLoader(fn: () => void): () => void;
  export function beginLoader(now?: number): void;     // phase "loading"; records firstShownAt once
  export function revealLoader(): void;                // phase "revealing"; marks first reveal done
  export function endLoader(): void;                   // phase "done"
  export function holdRemaining(now?: number): number; // ms left of the hold; 0 once a reveal happened
  ```
- Produces (`useLoader.ts`):
  - `useLoaderPhase(): LoaderPhase` — `useSyncExternalStore` over the store.
  - `useLoaderReveal(sceneReady: boolean): boolean` — once `sceneReady`, waits `holdRemaining()` ms, then calls `revealLoader()` and returns `true`; clears its timer on unmount.

- [ ] **Step 1: Write the failing tests** for `gate.ts`: `beginLoader(1000)` then `holdRemaining(2500)` = 2500; `holdRemaining(6000)` = 0; after `revealLoader()`, `beginLoader(9000)` then `holdRemaining(9001)` = 0 and `loaderPhase()` = "loading"; subscribers fire on each phase change and stop after unsubscribe.
- [ ] **Step 2: Run** `node --test qa/gate.test.ts` → FAIL.
- [ ] **Step 3: Implement `gate.ts` and `useLoader.ts`.**
- [ ] **Step 4: Run** `node --test qa/gate.test.ts` → pass; `npm run typecheck` → clean.

### Task 4: Worker and loader component

**Files:**
- Create: `src/shared/loader/spiral.worker.ts`, `src/shared/loader/ZetaLoader.tsx`, `src/shared/loader/zeta-loader.css`

**Interfaces:**
- Consumes: `SpiralRenderer`, `SpiralEvent` (Task 2); `LoaderPhase` (Task 3).
- Produces: `ZetaLoader({ phase, onFaded }: { phase: LoaderPhase; onFaded: () => void })`.
- Worker messages in: `{type:"init", canvas: OffscreenCanvas, w, h, dpr, startEpoch: number, reduced}`, `{type:"resize", w, h, dpr}`, `{type:"finish"}`; out: `SpiralEvent`. `startEpoch = performance.timeOrigin + performance.now()` at mount; the worker computes elapsed the same way. It loops with `requestAnimationFrame` (with a `setTimeout` 16 ms fallback).

- [ ] **Step 1: Worker** — builds a `SpiralRenderer` on `canvas.getContext("2d")`, relays events with `postMessage`.
- [ ] **Step 2: Component.** In one effect: create a `<canvas>` imperatively inside a container ref (StrictMode-safe), choose worker when `"transferControlToOffscreen" in HTMLCanvasElement.prototype` and `new Worker(new URL("./spiral.worker.ts", import.meta.url), { type: "module" })` does not throw, else run `SpiralRenderer` on the main thread with rAF. `ResizeObserver` on the container → resize (dpr = min(devicePixelRatio, 2)). Reduced motion from `matchMedia("(prefers-reduced-motion: reduce)")`. Cleanup terminates the worker, cancels rAF and removes the canvas. When `phase` becomes "revealing", send finish, add `is-ready` and call `onFaded` on `transitionend` (or a 1.5 s timeout).
- [ ] **Step 3: Markup and copy.** `role="status" aria-live="polite"` root, fixed, inset 0, z-index 200, background `#06071a`, the same fade as today (`opacity 1.1s ease 0.2s`, then `visibility` hidden). A screen-reader-only line reads "Loading" or "Ready". Under the curve, one mono line, 12 px, letter-spacing 0.18em, `#8a95c8`, no text-transform: readout on the left, caption `ζ(½ + it)` on the right. Readout copy: `finding zeros` before the first zero, `zero 3 · t = 25.0109` after one (t to 4 decimals), `10 zeros · t ≤ 50` when reduced.
- [ ] **Step 4: Typecheck and build** — `npm run typecheck` and `npm run build` → clean, a separate worker asset in `dist/assets`.
- [ ] **Step 5: Dev check** — mount it temporarily by Task 5's wiring, `npm run dev`; console shows no errors (StrictMode double-mount); with the worker check forced false, the curve still draws.

### Task 5: Wire into the home page

**Files:**
- Modify: `src/App.tsx` (add `HomeLoader` above `<Suspense>`)
- Modify: `src/city/CityPage.tsx:28-48, 60, 86` (scene-ready state, reveal hook, remove `<Loader>`)
- Modify: `src/city/sections/Chrome.tsx:118-130` (delete `Loader`), `src/city/city.css:410-484` (delete `.cy-loader*` and `@keyframes cy-load`)

**Interfaces:**
- Consumes: `ZetaLoader` (Task 4); `beginLoader`, `endLoader` (Task 3); `useLoaderPhase`, `useLoaderReveal` (Task 3).

- [ ] **Step 1: `HomeLoader` in `App.tsx`** — `useLayoutEffect` calls `beginLoader()` when `pathname === "/"`; renders `<ZetaLoader phase onFaded={endLoader} />` while on `/` and phase ≠ "done".
- [ ] **Step 2: `CityPage`** — `sceneReady` replaces the old `ready` state (set by `onReady` and the existing 5 s timeout); `const ready = useLoaderReveal(sceneReady)` drives the ignition and `useCityMotion` exactly as `ready` did. Remove `<Loader>` and its import.
- [ ] **Step 3: Remove the old loader** markup and CSS.
- [ ] **Step 4: Verify** — `npm run typecheck`, `npm run build`, `node --test qa/` all clean.
- [ ] **Step 5: Visual QA (headless Chrome, puppeteer-core in the scratchpad)** — screenshots at 1440×900 and 390×844 at 1.5 s, 3.5 s and after the reveal. The loader is still up at 3.5 s, gone by about 6 s, and the city is lit. Run with `prefers-reduced-motion: reduce` for the static curve. Navigate `/` → `/guidelines` → `/`: the loader returns without the 4 s hold. No console errors. Record the frame pacing of the loader canvas during load.

### Task 6: Endless viewing (addendum)
**Files:** Modify `src/shared/zeta/zeta.ts` (`zetaFast`, `CurveSampler(from?)`, `discardBefore`), `src/shared/loader/gate.ts` (`watchSpiral`, `leaveSpiral`, `isWatching`, `cityShown`), `src/shared/loader/useLoader.ts` (`useSpiralWatching`; reveal waits while watching), `src/shared/loader/spiral.ts` (chunk bboxes, 48-loop window, compaction), `ZetaLoader.tsx`/`zeta-loader.css` (action button, Esc, dialog role, focus restore), `src/city/sections/Chrome.tsx` + `city.css` (footer ζ button), `src/city/CityPage.tsx` (pause scene + lock scroll while watching). Tests: `qa/zeta.test.ts`, `qa/sampler.test.ts`, `qa/gate.test.ts`.
- [ ] RED/GREEN: `zetaFast` = `zetaHalf` below 2000, within 2e-3 above; 1 s of pacing from t = 10 000 samples in < 100 ms.
- [ ] RED/GREEN: `discardBefore` keeps t and later zeros identical to an undiscarded sampler.
- [ ] RED/GREEN: gate — watch during load stays "loading"; after the city was shown, watch → "loading", leave → "revealing"; re-entering `/` resets `cityShown`.
- [ ] Renderer window + compaction; UI; footer; CityPage. `tsc -b`, tests, build.
- [ ] QA: loader button keeps spiral past 8 s; enter → city; footer opens viewer; Esc closes; 60 s endless run: frame pacing steady, sample buffer bounded, no errors.
