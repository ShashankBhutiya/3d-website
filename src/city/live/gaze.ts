/** Looking up from the city at the sky. The page switches it on; the camera (director.ts) turns there. */
export const gaze = {
  on: false,
  /** 0 the film's own view, 1 looking at az/alt. */
  k: 0,
  /** Compass bearing and height, in degrees. */
  az: 180,
  alt: 38,
  turn(dAz: number, dAlt: number) {
    this.az = (this.az + dAz + 360) % 360;
    this.alt = Math.max(4, Math.min(86, this.alt + dAlt));
  },
};
/** What is worth a name up there: filled by the scene, drawn by the page (SkyNames). x, y in screens, 0–1. */
export interface Named {
  name: string;
  kind: "sun" | "moon" | "planet" | "figure" | "station";
  x: number;
  y: number;
  seen: boolean;
}
export const named: Named[] = [];
