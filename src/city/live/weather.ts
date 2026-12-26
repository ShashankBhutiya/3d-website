import { smooth } from "./astro";
import { inIndore } from "./clock";

/** One moment's weather over Indore. Shares are 0–1. */
export interface Weather {
  /** °C */
  temp: number;
  humid: number;
  /** Cloud below 2 km, up to 6 km, and above. */
  low: number;
  mid: number;
  high: number;
  fog: number;
  /** m/s, and the compass bearing it blows from. */
  wind: number;
  from: number;
  /** mm in an hour */
  rain: number;
}
/** What /api/sky answers: `hours` are [unix seconds, temp, humidity %, low %, mid %, high %, fog %, wind, from, rain]. */
export interface SkyReport {
  hours: number[][];
  /** The space station's published orbit. */
  station: [string, string] | null;
  /** Registrations so far; null when the site doesn't share it. */
  lights: number | null;
}

const fromRow = (r: number[]): Weather => ({ temp: r[1], humid: r[2] / 100, low: r[3] / 100, mid: r[4] / 100, high: r[5] / 100, fog: r[6] / 100, wind: r[7], from: r[8], rain: r[9] });

export function mixWeather(a: Weather, b: Weather, k: number): Weather {
  const m = (x: number, y: number) => x + (y - x) * k;
  // The short way round the compass
  const d = ((((b.from - a.from) % 360) + 540) % 360) - 180;
  return { temp: m(a.temp, b.temp), humid: m(a.humid, b.humid), low: m(a.low, b.low), mid: m(a.mid, b.mid), high: m(a.high, b.high), fog: m(a.fog, b.fog), wind: m(a.wind, b.wind), rain: m(a.rain, b.rain), from: (a.from + d * k + 360) % 360 };
}

/** The report for a moment, between two of its hours. Null outside what it covers. */
export function weatherAt(hours: number[][], ms: number): Weather | null {
  const t = ms / 1000;
  const n = hours.length;
  // The first hour also stands for the few before it
  if (!n || t < hours[0][0] - 10800 || t > hours[n - 1][0]) return null;
  if (t <= hours[0][0]) return fromRow(hours[0]);
  const i = hours.findIndex((h) => h[0] >= t);
  const [a, b] = [hours[i - 1], hours[i]];
  if (b[0] - a[0] > 6 * 3600) return null;
  return mixWeather(fromRow(a), fromRow(b), (t - a[0]) / (b[0] - a[0]));
}

/** What a usual month looks like: cooler and warmer end of the day, humidity, cloud (low, mid, high). Used only when there is no report. */
const USUAL = [
  [10, 26, 0.5, 0.02, 0.08, 0.18],
  [12, 29, 0.4, 0.01, 0.06, 0.16],
  [17, 34, 0.28, 0.01, 0.08, 0.18],
  [22, 39, 0.22, 0.02, 0.1, 0.2],
  [25, 40, 0.3, 0.06, 0.12, 0.2],
  [25, 36, 0.58, 0.35, 0.35, 0.35],
  [23, 30, 0.82, 0.6, 0.55, 0.45],
  [22, 28, 0.86, 0.65, 0.55, 0.45],
  [21, 30, 0.75, 0.4, 0.35, 0.35],
  [18, 32, 0.52, 0.08, 0.12, 0.2],
  [14, 29, 0.46, 0.03, 0.08, 0.18],
  [11, 27, 0.5, 0.02, 0.08, 0.18],
];
export function usual(ms: number): Weather {
  const d = inIndore(ms);
  const m = d.getUTCMonth() + (d.getUTCDate() - 15) / 30;
  const i = Math.floor(m);
  const [a, b] = [USUAL[(i + 12) % 12], USUAL[(i + 13) % 12]];
  const v = a.map((x, k) => x + (b[k] - x) * (m - i));
  const h = d.getUTCHours() + d.getUTCMinutes() / 60;
  const warm = 0.5 + 0.5 * Math.cos(((h - 15) / 24) * 2 * Math.PI);
  return { temp: v[0] + (v[1] - v[0]) * warm, humid: Math.min(1, v[2] * (1.25 - 0.5 * warm)), low: v[3], mid: v[4], high: v[5], fog: 0, wind: 2.2, from: 250, rain: 0 };
}

/** How it looks from the street, in two or three words. */
export function inWords(w: Weather, day: boolean) {
  if (w.rain > 2.5) return "heavy rain";
  if (w.rain > 0.15) return "rain";
  if (w.fog > 0.4) return "fog";
  const thick = 1 - (1 - w.low) * (1 - w.mid);
  if (thick > 0.85) return "overcast";
  if (thick > 0.5) return "cloudy";
  if (thick > 0.2) return "some cloud";
  if (w.high > 0.4) return "thin high cloud";
  return day ? "clear sky" : "clear night";
}
/** Dust and moisture in the air: 1.4 is a clean day after rain, 5 a thick winter morning. */
export const hazeOf = (w: Weather) => 1.5 + 1.6 * smooth(0.45, 0.95, w.humid) + 3 * w.fog + (w.rain > 0.1 ? 0.8 : 0);
