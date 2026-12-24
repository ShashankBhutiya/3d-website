/** The city's clock: Indore's time, everywhere in the world. */
const HOUR = 3600000;
const INDIA = 5.5 * HOUR;

/** `?at=2027-01-15T18:00` shows the city at another moment (Indore time). */
function asked(): number | null {
  if (typeof location === "undefined") return null;
  const q = new URLSearchParams(location.search).get("at");
  const m = q?.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/);
  const t = m ? Date.parse(`${m[1]}T${m[2]}:00+05:30`) : NaN;
  return Number.isFinite(t) ? t : null;
}

export const clock = {
  /** How far the visitor has moved the time (ms). */
  shift: 0,
  start: typeof performance === "undefined" ? 0 : performance.now(),
  fixed: asked(),
  now(): number {
    return (this.fixed === null ? Date.now() : this.fixed + performance.now() - this.start) + this.shift;
  },
  /** Showing this very minute, not a moment somebody chose. */
  get live() {
    return this.fixed === null && Math.abs(this.shift) < 60000;
  },
};

/** A date whose UTC fields read as Indore's. */
export const inIndore = (ms: number) => new Date(ms + INDIA);
/** Hours since midnight in Indore, 0–24. */
export const hourOf = (ms: number) => ((ms + INDIA) % (24 * HOUR)) / HOUR;
/** "5:42 pm" */
export function timeOf(ms: number) {
  const d = inIndore(ms);
  const h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}
