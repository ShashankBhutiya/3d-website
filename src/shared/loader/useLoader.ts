import { useEffect, useState, useSyncExternalStore } from "react";
import { holdRemaining, isWatching, loaderPhase, loaderRun, revealLoader, subscribeLoader, type LoaderPhase } from "./gate";

export function useLoaderPhase(): LoaderPhase {
  return useSyncExternalStore(subscribeLoader, loaderPhase, loaderPhase);
}

/** Key for the loader: changes when the spiral is reopened over a fading one, so it starts fresh. */
export function useLoaderRun(): number {
  return useSyncExternalStore(subscribeLoader, loaderRun, loaderRun);
}

/** True while the visitor is watching the spiral endlessly. */
export function useSpiralWatching(): boolean {
  return useSyncExternalStore(subscribeLoader, isWatching, isWatching);
}

/**
 * Turns "the scene can be shown" into "show it now": waits out the loader's minimum hold (and,
 * if the visitor chose to keep watching, until they leave), then reveals. Returns true from that
 * moment — use it wherever the page used its own ready flag.
 */
export function useLoaderReveal(sceneReady: boolean): boolean {
  const [ready, setReady] = useState(false);
  const watching = useSpiralWatching();
  useEffect(() => {
    if (!sceneReady || ready || watching) return;
    const timer = window.setTimeout(() => {
      revealLoader();
      setReady(true);
    }, holdRemaining());
    return () => window.clearTimeout(timer);
  }, [sceneReady, ready, watching]);
  return ready;
}
