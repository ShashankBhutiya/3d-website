import { moonName, type Moon } from "./astro";
import { inIndore, timeOf } from "./clock";
import { inWords, type Weather } from "./weather";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthOf = (ms: number) => MONTHS[inIndore(ms).getUTCMonth()];
/** "24 December 2026, 9:14 pm" */
export const dateOf = (ms: number) => `${inIndore(ms).getUTCDate()} ${monthOf(ms)} ${inIndore(ms).getUTCFullYear()}, ${timeOf(ms)}`;

interface Sky {
  ms: number;
  sun: { alt: number; az: number };
  moon: Pick<Moon, "alt" | "lit" | "waxing">;
  weather: Weather;
  reported: boolean;
}
const a = (s: string) => `${/^[aeiou]/.test(s) ? "an" : "a"} ${s}`;
/** What somebody stood under: "under a full moon", "at sunset", "in the rain". Says nothing about weather it doesn't know. */
export function under({ ms, sun, moon, weather: w, reported }: Sky): string {
  if (reported && w.rain > 0.15) return w.rain > 2.5 ? "in heavy rain" : "in the rain";
  if (reported && w.fog > 0.4) return "in the fog";
  if (sun.alt > -4 && sun.alt < 5) return sun.az < 180 ? "at sunrise" : "at sunset";
  const thick = reported ? 1 - (1 - w.low) * (1 - w.mid) : 0;
  if (sun.alt >= 5) return reported ? (thick > 0.5 ? "under a cloudy sky" : thick > 0.2 ? "under a few clouds" : "under a clear sky") : `on a ${monthOf(ms)} ${sun.az < 180 ? "morning" : "afternoon"}`;
  if (moon.alt > 3 && moon.lit > 0.02 && thick < 0.7) return `under ${a(moonName(moon))}`;
  return thick > 0.5 ? "on a cloudy night" : reported ? "under the stars" : `on a ${monthOf(ms)} night`;
}
/** "26°C, clear night"; empty when the weather is only a guess. */
export const weatherLine = (s: Sky) => (s.reported ? `${Math.round(s.weather.temp)}°C, ${inWords(s.weather, s.sun.alt > -4)}` : "");
/** Which photograph of the city fits (StandIn.tsx). */
export const partOfDay = (sunAlt: number, ms: number) => (sunAlt < -6 ? "night" : sunAlt > 9 ? "day" : inIndore(ms).getUTCHours() < 12 ? "dawn" : "dusk");
