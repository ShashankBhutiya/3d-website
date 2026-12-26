/** Orders for the camera (scene/Shutter.tsx). Kept apart from the scene, so pages without a city don't load one. */
export const shot = {
  /** The city is on screen and can be photographed. */
  there: false,
  take: null as ((c: HTMLCanvasElement | null) => void) | null,
  /** Pictures drawn since the order. */
  wait: 0,
};
export const canPhotograph = () => shot.there;

/** A photograph of the opening view, wherever on the page somebody is; null if the city can't give one. */
export function photograph(): Promise<HTMLCanvasElement | null> {
  if (!shot.there || shot.take) return Promise.resolve(null);
  return new Promise((take) => {
    shot.take = take;
    shot.wait = 0;
    // Never leaves anybody in the dark: a paused or lost picture gives up
    window.setTimeout(() => shot.take === take && deliver(null), 7000);
  });
}
export function deliver(c: HTMLCanvasElement | null) {
  const { take } = shot;
  shot.take = null;
  take?.(c);
}
