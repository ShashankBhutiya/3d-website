import { smooth } from "./astro";
import { hourOf, inIndore } from "./clock";

/** What the time of day and year does to the city, beyond light and weather. */

/** Share of the usual evening's windows that are lit at this hour. */
export function awake(ms: number) {
  const h = hourOf(ms);
  const night = h < 12 ? h + 24 : h; // 18 … 36
  return Math.max(0.16, Math.min(smooth(16.5, 19, night), 1 - 0.84 * smooth(22.8, 26, night)), 0.75 * smooth(28.7, 30.5, night) * (1 - smooth(31, 33, night)));
}
/** How busy the streets are, 0–1. */
export function bustle(ms: number) {
  const h = hourOf(ms);
  return Math.max(0.12, h < 12 ? smooth(5.5, 9, h) : 1 - 0.88 * smooth(21.8, 25.4, h));
}
/** The food stalls: set up at dusk, busiest until midnight, packed away in the small hours. */
export function stalls(ms: number) {
  const h = hourOf(ms);
  const n = h < 12 ? h + 24 : h;
  return smooth(17, 19, n) * (1 - smooth(25.5, 26.8, n));
}
/** The streets are washed late at night and dry off through the morning; rain wets them at any hour. */
export function washed(ms: number, rain: number) {
  const h = hourOf(ms);
  const dry = smooth(7, 11, h) * (1 - smooth(16.8, 19, h));
  return Math.max(1 - 0.8 * dry, smooth(0, 0.4, rain));
}

/** Day of the year, 0–365. */
const dayOf = (ms: number) => {
  const d = inIndore(ms);
  return (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000;
};
const span = (x: number, a: number, b: number, c: number, d: number) => smooth(a, b, x) * (1 - smooth(c, d, x));
/** Leaves (multiplies their green) and what blooms: colour and share of trees. */
export function season(ms: number): { leaf: [number, number, number]; bloom: [number, number, number]; share: number } {
  const x = dayOf(ms);
  const rains = span(x, 165, 195, 275, 330);
  const dry = span(x, 40, 75, 140, 165);
  const leaf: [number, number, number] = [1 + 0.55 * dry - 0.15 * rains, 1 + 0.1 * dry + 0.22 * rains, 1 - 0.2 * dry - 0.05 * rains];
  // Palash: flame-orange before the leaves come back. Then gulmohar, red over the hot months.
  const palash = span(x, 38, 58, 82, 98);
  const gulmohar = span(x, 95, 118, 160, 185);
  return palash > gulmohar ? { leaf, bloom: [0.85, 0.2, 0.02], share: 0.3 * palash } : { leaf, bloom: [0.75, 0.055, 0.025], share: 0.34 * gulmohar };
}

const md = (ms: number) => {
  const d = inIndore(ms);
  return (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
};
/** Makar Sankranti, the kite festival: 14 January most years, the 15th in 2027. */
const sankranti = (ms: number) => (inIndore(ms).getUTCFullYear() % 4 < 2 ? 114 : 115);
/** How many kites are up, 0–1. A few in the weeks around the festival, a full sky on the day. */
export function kites(ms: number) {
  const k = md(ms);
  if (k === sankranti(ms)) return 1;
  if (k === sankranti(ms) - 1 || k === sankranti(ms) + 1) return 0.55;
  return k >= 1220 || k <= 126 ? 0.16 : k < 220 || k > 1120 ? 0.07 : 0.03;
}
/** Kites with lanterns on their lines, on the festival's evening. */
export const lanterns = (ms: number) => md(ms) === sankranti(ms);
/** Saffron, white and green on Rajwada: Republic Day and Independence Day. */
export const tricolour = (ms: number) => [126, 815].includes(md(ms));
/** Seconds since the last New Year in Indore; fireworks run for the first minutes. */
export function newYear(ms: number) {
  const d = inIndore(ms);
  return (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 1000;
}
