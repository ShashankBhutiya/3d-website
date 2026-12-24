/**
 * Phase store for the home-page loader. The loader lives in App (above the router's Suspense
 * boundary, so it is on screen before the city's code arrives); CityPage reveals through it.
 * No imports, so `node --test` can load it.
 */

export type LoaderPhase = "loading" | "revealing" | "done";

/** The spiral stays up at least this long on a fresh page load, so people notice it. */
export const MIN_HOLD_MS = 4000;

let phase: LoaderPhase = "loading";
let firstShownAt: number | null = null;
let revealedOnce = false;
/** The city has been revealed during this visit to the home page. */
let shown = false;
/** The visitor chose to keep watching the spiral (endless viewing). */
let watching = false;
/** Bumped whenever the loader starts again after the city was shown: a new loader, with the next spiral. */
let run = 0;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((fn) => fn());

function setPhase(next: LoaderPhase) {
  if (phase === next) return;
  phase = next;
  notify();
}

export function loaderPhase(): LoaderPhase {
  return phase;
}

export function subscribeLoader(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** The home page is (re)entered: show the loader. The hold is timed from the very first show. */
export function beginLoader(now: number = performance.now()): void {
  if (firstShownAt === null) firstShownAt = now;
  if (shown) run++; // a return visit: the next spiral (not a remount before anything was revealed)
  shown = false;
  watching = false; // e.g. the visitor left with the endless view open: come back to a normal loader
  setPhase("loading");
}

/** The city is ready and the hold is over: start fading out. */
export function revealLoader(): void {
  revealedOnce = true;
  shown = true;
  setPhase("revealing");
}

export function isWatching(): boolean {
  return watching;
}

export function cityShown(): boolean {
  return shown;
}

/** Keep the spiral on screen indefinitely — from the loader, or reopened from the footer. */
export function watchSpiral(): void {
  if (watching && phase === "loading") return;
  watching = true;
  if (phase === "loading") notify();
  else {
    run++; // reopened over a fading or finished loader: a fresh spiral, not the fading one
    setPhase("loading");
  }
}

/** Identity of the current loader instance (see `run`). */
export function loaderRun(): number {
  return run;
}

/** Back to the city. Before the city was shown, it reveals itself once ready (useLoaderReveal). */
export function leaveSpiral(): void {
  if (!watching) return;
  watching = false;
  if (shown) setPhase("revealing");
  else notify();
}

/** The fade has finished: unmount. */
export function endLoader(): void {
  setPhase("done");
}

/** Milliseconds left of the minimum hold; 0 once any reveal has happened (in-site returns never wait). */
export function holdRemaining(now: number = performance.now()): number {
  if (revealedOnce) return 0;
  if (firstShownAt === null) return MIN_HOLD_MS;
  return Math.max(0, firstShownAt + MIN_HOLD_MS - now);
}
