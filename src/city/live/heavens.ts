import { moonAt, planetsAt, readOrbit, smooth, sunAt, type Body, type Moon, type Orbiter, type Wanderer } from "./astro";
import { awake, bustle, stalls, washed } from "./calendar";
import { clock } from "./clock";
import { hazeOf, mixWeather, usual, weatherAt, type SkyReport, type Weather } from "./weather";

/**
 * The sky over Indore at the city's clock: the one place the scene and the page read it from.
 * `step` runs once per frame; the page listens for changes worth showing.
 */
const START = clock.now();
export const heavens = {
  ms: START,
  sun: sunAt(START) as Body,
  moon: moonAt(START) as Moon,
  planets: planetsAt(START) as Wanderer[],
  weather: usual(START) as Weather,
  /** The weather is the forecast's, not just usual for the month. */
  reported: false,
  station: null as Orbiter | null,
  /** Registrations so far, if the site shares it. */
  lights: null as number | null,
  /** 1 at night, 0 by day. */
  night: 1,
  /** Street lamps, 0–1. */
  lamps: 1,
  awake: 1,
  bustle: 1,
  stalls: 1,
  wet: 1,
  haze: 2,
};

/** While developing: ?lights=80 pretends there are that many registrations. */
const tried = import.meta.env?.DEV ? Number(new URLSearchParams(location.search).get("lights")) || null : null;
let hours: number[][] = [];
let orbit: Orbiter | null = null;
let fresh = true;
let looked = 0;

const heard = new Set<() => void>();
/** Called about once a second, and at once when the report arrives. */
export function onSky(f: () => void) {
  heard.add(f);
  return () => void heard.delete(f);
}
const tell = () => heard.forEach((f) => f());

/** Moves the sky to the clock. */
export function step(dt: number) {
  const h = heavens;
  const ms = clock.now();
  // Somebody is moving the time: the page hears of it about ten times a second
  if (Math.abs(ms - h.ms) > 60000) looked += 0.09;
  if (Math.abs(ms - h.ms) > 2000 || fresh) {
    h.sun = sunAt(ms);
    h.moon = moonAt(ms);
    h.planets = planetsAt(ms);
    h.ms = ms;
    // The orbit changes a little every day: good for about a week either way
    h.station = orbit && Math.abs(ms - orbit.epoch) < 7 * 86400000 ? orbit : null;
  }
  const said = weatherAt(hours, ms);
  h.reported = !!said;
  // Clouds gather and part over a few seconds, never in one frame
  h.weather = fresh ? (said ?? usual(ms)) : mixWeather(h.weather, said ?? usual(ms), 1 - Math.exp(-dt * 1.6));
  h.haze = hazeOf(h.weather);
  h.night = 1 - smooth(-11, -2, h.sun.alt);
  h.lamps = 1 - smooth(-4.6, -0.6, h.sun.alt);
  h.awake = awake(ms);
  h.bustle = bustle(ms);
  h.stalls = stalls(ms);
  h.wet = washed(ms, h.weather.rain);
  fresh = false;
  looked += dt;
  if (looked > 1) {
    looked = 0;
    tell();
  }
}

const isReport = (x: unknown): x is SkyReport => !!x && Array.isArray((x as SkyReport).hours) && (x as SkyReport).hours.every((r) => Array.isArray(r) && r.length >= 10 && r.every(Number.isFinite));

let asking: Promise<void> | null = null;
/** Asks the site for the weather and the station's orbit. Never fails: without an answer the sky is a usual one for the month. */
export function readSky(): Promise<void> {
  return (asking ??= (async () => {
    let wait = 120000; // until it may be asked again
    try {
      const r = await fetch("/api/sky", { signal: AbortSignal.timeout(8000) });
      const body: unknown = r.ok ? await r.json() : null;
      if (!isReport(body)) return;
      wait = 3 * 3600000;
      hours = body.hours;
      orbit = body.station ? readOrbit(...body.station) : null;
      heavens.lights = tried ?? body.lights;
      if (performance.now() < 6000) fresh = true;
      tell();
    } catch {
      // offline, or no such service here
    } finally {
      setTimeout(() => (asking = null), wait);
    }
  })());
}
/** The scene is being set up again: start from the right sky, without easing into it. */
export function startSky() {
  fresh = true;
}
