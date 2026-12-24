/**
 * Where things really stand in the sky over Indore: sun, moon, planets, stars and the space station,
 * worked out in the browser from the clock alone. Checked against NASA's JPL Horizons in qa/sky.test.ts.
 *
 * Directions are unit vectors in the scene's own axes. The city looks west: −z is west, +x is north, +y is up.
 */
export type V3 = [number, number, number];
/** Row-major 3 × 3. */
export type M3 = [number, number, number, number, number, number, number, number, number];

export const INDORE = { lat: 22.72, lon: 75.86, /** km above the sea */ height: 0.55 } as const;

const R = Math.PI / 180;
const { sin, cos, tan, atan2, asin, sqrt, floor, PI } = Math;
const EARTH = 6378.137; // km
const AU = 149597870.7; // km

/** Days since noon on 1 January 2000 (universal time). */
export const daysAt = (ms: number) => ms / 86400000 - 10957.5;
/** The same in the steady time planets keep, which runs 69 seconds ahead of clocks. */
const steady = (d: number) => d + 69.2 / 86400;

export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a: V3): V3 => {
  const l = sqrt(dot(a, a)) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const minus = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const turn = (m: M3, v: V3): V3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const times = (a: M3, b: M3): M3 => {
  const o = [] as unknown as M3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return o;
};

/** Tilt of the earth's axis. */
const tilt = (d: number) => (23.4392911 - 3.563e-7 * d) * R;
/** How far the earth has turned: sidereal time over Indore (radians). */
const turned = (d: number) => (((280.46061837 + 360.98564736629 * d + INDORE.lon) % 360) + 360) * R;

/** From the equator's axes to the scene's. */
function toScene(d: number): M3 {
  const [s, c] = [sin(turned(d)), cos(turned(d))];
  const [sp, cp] = [sin(INDORE.lat * R), cos(INDORE.lat * R)];
  // Rows: north (+x), up (+y), east (+z)
  return [-sp * c, -sp * s, cp, cp * c, cp * s, sp, -s, c, 0];
}
/** The equator of the year 2000 to today's: the axis wobbles once in 26,000 years. */
function wobble(d: number): M3 {
  const T = d / 36525;
  const z1 = (2306.2181 * T + 0.30188 * T * T) * (R / 3600);
  const z2 = (2306.2181 * T + 1.09468 * T * T) * (R / 3600);
  const th = (2004.3109 * T - 0.42665 * T * T) * (R / 3600);
  const [a, b, c, e, f, g] = [cos(z1), sin(z1), cos(z2), sin(z2), cos(th), sin(th)];
  return [c * f * a - e * b, -c * f * b - e * a, -c * g, e * f * a + c * b, -e * f * b + c * a, -e * g, g * a, -g * b, f];
}
/** Star chart (year 2000) to the scene. */
export const starTurn = (ms: number): M3 => times(toScene(daysAt(ms)), wobble(daysAt(ms)));

const ecliptic = (lon: number, lat: number, d: number): V3 => {
  const e = tilt(d);
  const [x, y, z] = [cos(lat) * cos(lon), cos(lat) * sin(lon), sin(lat)];
  return [x, y * cos(e) - z * sin(e), y * sin(e) + z * cos(e)];
};

function sunEquator(d: number): { dir: V3; dist: number } {
  const n = steady(d);
  const g = (357.52911 + 0.98560028 * n) * R;
  const L = 280.46646 + 0.98564736 * n;
  const lon = L + 1.914602 * sin(g) + 0.019993 * sin(2 * g) + 0.000289 * sin(3 * g) - 0.00569 - 0.00478 * sin((125.04 - 0.0529538 * n) * R);
  return { dir: ecliptic(lon * R, 0, d), dist: 1.00014 - 0.01671 * cos(g) - 0.00014 * cos(2 * g) };
}

// Largest terms of the moon's motion (Meeus, Astronomical Algorithms, ch. 47): D, M, M′, F, longitude (10⁻⁶ °), distance (m)
const MOON_LON = [
  [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925],
  [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149], [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138],
  [2, 0, 1, 0, 53322, -170733], [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661],
  [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208],
  [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403],
];
const MOON_LAT = [
  [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271],
  [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359],
];
function moonEquator(d: number): { dir: V3; km: number } {
  const T = steady(d) / 36525;
  const L = 218.3164477 + 481267.88123421 * T;
  const D = (297.8501921 + 445267.1114034 * T) * R;
  const M = (357.5291092 + 35999.0502909 * T) * R;
  const N = (134.9633964 + 477198.8675055 * T) * R;
  const F = (93.272095 + 483202.0175233 * T) * R;
  let lon = 3958 * sin((119.75 + 131.849 * T) * R) + 1962 * sin(L * R - F);
  let lat = -2235 * sin(L * R);
  let m = 385000560;
  for (const [a, b, c, e, l, r] of MOON_LON) {
    const x = a * D + b * M + c * N + e * F;
    lon += l * sin(x);
    m += r * cos(x);
  }
  for (const [a, b, c, e, l] of MOON_LAT) lat += l * sin(a * D + b * M + c * N + e * F);
  const nod = -0.00478 * sin((125.04 - 1934.136 * T) * R);
  return { dir: ecliptic((L + lon * 1e-6 + nod) * R, lat * 1e-6 * R, d), km: m / 1000 };
}

/** Where Indore is, from the middle of the earth (km, equator's axes). */
function here(d: number): V3 {
  const phi = INDORE.lat * R;
  const f = 1 - 1 / 298.257;
  const C = 1 / sqrt(cos(phi) ** 2 + (f * sin(phi)) ** 2);
  const [r, z] = [(EARTH * C + INDORE.height) * cos(phi), (EARTH * C * f * f + INDORE.height) * sin(phi)];
  const t = turned(d);
  return [r * cos(t), r * sin(t), z];
}

/** Mean orbits (Standish, JPL): a, e, inclination, mean longitude, perihelion, node; then their change per century. */
const ORBITS = {
  Mercury: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  Venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  Earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  Mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  Jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  Saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
};
export type Planet = Exclude<keyof typeof ORBITS, "Earth">;
export const PLANETS: Planet[] = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"];

/** Place on its orbit (AU, axes of the year 2000's ecliptic). */
function orbit(name: keyof typeof ORBITS, d: number): V3 {
  const o = ORBITS[name];
  const T = steady(d) / 36525;
  const [a, e, i, L, w, n] = [0, 1, 2, 3, 4, 5].map((k) => o[k] + o[k + 6] * T);
  const M = (((L - w + 180) % 360) + 360) % 360 - 180;
  let E = M * R + e * sin(M * R);
  for (let k = 0; k < 6; k++) E -= (E - e * sin(E) - M * R) / (1 - e * cos(E));
  const [x, y] = [a * (cos(E) - e), a * sqrt(1 - e * e) * sin(E)];
  const [cw, sw, cn, sn, ci, si] = [cos((w - n) * R), sin((w - n) * R), cos(n * R), sin(n * R), cos(i * R), sin(i * R)];
  return [(cw * cn - sw * sn * ci) * x + (-sw * cn - cw * sn * ci) * y, (cw * sn + sw * cn * ci) * x + (-sw * sn + cw * cn * ci) * y, sw * si * x + cw * si * y];
}
/** Brightness: how it looks from one AU away and lit fully, plus how it dims as we see less of the lit side. */
const SHINE: Record<Planet, (phase: number) => number> = {
  Mercury: (p) => -0.6 + 0.0498 * p - 0.000488 * p * p + 3.02e-6 * p ** 3,
  Venus: (p) => -4.47 + 0.0103 * p + 0.000057 * p * p + 1.3e-7 * p ** 3,
  Mars: (p) => -1.52 + 0.016 * p,
  Jupiter: (p) => -9.4 + 0.005 * p,
  Saturn: (p) => -9.35 + 0.044 * p, // rings nearly edge-on in 2026–27
};

export interface Body {
  /** Unit vector towards it, in the scene. */
  dir: V3;
  /** Degrees above the horizon, without the air's bending. */
  alt: number;
  /** Compass bearing in degrees: 0 north, 90 east. */
  az: number;
}
const body = (dir: V3): Body => ({ dir, alt: asin(Math.max(-1, Math.min(1, dir[1]))) / R, az: ((atan2(dir[2], dir[0]) / R) % 360 + 360) % 360 });
/** Direction for a compass bearing and height (degrees). */
export const aim = (az: number, alt: number): V3 => [cos(az * R) * cos(alt * R), sin(alt * R), sin(az * R) * cos(alt * R)];

export const sunAt = (ms: number): Body => {
  const d = daysAt(ms);
  return body(turn(toScene(d), sunEquator(d).dir));
};

export interface Moon extends Body {
  /** Share of its face that is lit, 0–1. */
  lit: number;
  waxing: boolean;
  km: number;
}
export function moonAt(ms: number): Moon {
  const d = daysAt(ms);
  const m = moonEquator(d);
  const o = here(d);
  const from: V3 = minus([m.dir[0] * m.km, m.dir[1] * m.km, m.dir[2] * m.km], o);
  const km = sqrt(dot(from, from));
  const s = sunEquator(d);
  const sun: V3 = [s.dir[0] * s.dist * AU, s.dir[1] * s.dist * AU, s.dir[2] * s.dist * AU];
  const dir = unit(from);
  const toSun = unit(minus(minus(sun, o), from));
  // East of the sun it is growing
  const waxing = s.dir[0] * m.dir[1] - s.dir[1] * m.dir[0] > 0;
  return { ...body(turn(toScene(d), dir)), lit: 0.5 - 0.5 * dot(dir, toSun), waxing, km };
}
/** What people call this moon. */
export function moonName(m: Pick<Moon, "lit" | "waxing">) {
  if (m.lit > 0.985) return "full moon";
  if (m.lit < 0.015) return "new moon";
  if (m.lit > 0.44 && m.lit < 0.56) return "half moon";
  return m.lit < 0.5 ? (m.waxing ? "young crescent moon" : "old crescent moon") : m.waxing ? "growing moon" : "shrinking moon";
}

export interface Wanderer extends Body {
  name: Planet;
  mag: number;
}
export function planetsAt(ms: number): Wanderer[] {
  const d = daysAt(ms);
  const m = starTurn(ms);
  const earth = orbit("Earth", d);
  const e0 = 23.4392911 * R;
  return PLANETS.map((name) => {
    let from = minus(orbit(name, d), earth);
    // We see it where it was when its light left
    from = minus(orbit(name, d - sqrt(dot(from, from)) * 0.0057755), earth);
    const far = sqrt(dot(from, from));
    const p = orbit(name, d);
    const sun = sqrt(dot(p, p));
    const R0 = sqrt(dot(earth, earth));
    const phase = Math.acos(Math.max(-1, Math.min(1, (sun * sun + far * far - R0 * R0) / (2 * sun * far)))) / R;
    const eq: V3 = [from[0], from[1] * cos(e0) - from[2] * sin(e0), from[1] * sin(e0) + from[2] * cos(e0)];
    return { name, ...body(turn(m, unit(eq))), mag: SHINE[name](phase) + 5 * Math.log10(sun * far) };
  });
}

/* ------------------------------------------------------------------ */
/* The space station                                                    */
/* ------------------------------------------------------------------ */
export interface Orbiter {
  epoch: number;
  incl: number;
  node: number;
  ecc: number;
  peri: number;
  mean: number;
  /** Turns per day, and how that grows as it sinks. */
  rate: number;
  drag: number;
}
/** Reads the two-line element set orbit trackers publish. Null if it isn't one. */
export function readOrbit(l1: string, l2: string): Orbiter | null {
  if (l1?.[0] !== "1" || l2?.[0] !== "2" || l1.length < 60 || l2.length < 63) return null;
  const yy = +l1.slice(18, 20);
  const o: Orbiter = {
    epoch: Date.UTC(yy < 57 ? 2000 + yy : 1900 + yy, 0, 1) + (+l1.slice(20, 32) - 1) * 86400000,
    drag: +l1.slice(33, 43).replace(/\s/g, ""),
    incl: +l2.slice(8, 16) * R,
    node: +l2.slice(17, 25) * R,
    ecc: +`0.${l2.slice(26, 33).trim()}`,
    peri: +l2.slice(34, 42) * R,
    mean: +l2.slice(43, 51) * R,
    rate: +l2.slice(52, 63),
  };
  return Object.values(o).every(Number.isFinite) && o.rate > 10 ? o : null;
}
export interface Station extends Body {
  /** In sunlight (it shines) rather than in the earth's shadow. */
  sunlit: boolean;
  km: number;
}
/** Where the station is: its orbit, slowly turned by the earth's bulge. Good to about a degree for a few days. */
export function stationAt(o: Orbiter, ms: number): Station {
  const t = (ms - o.epoch) / 86400000;
  const n = o.rate + o.drag * t;
  const a = Math.cbrt(398600.4418 / ((n * 2 * PI) / 86400) ** 2);
  const p = a * (1 - o.ecc ** 2);
  const j = 1.5 * 1.08262668e-3 * (EARTH / p) ** 2 * n * 2 * PI; // per day
  const node = o.node - j * cos(o.incl) * t;
  const peri = o.peri + j * (2 - 2.5 * sin(o.incl) ** 2) * t;
  const M = o.mean + 2 * PI * (o.rate * t + o.drag * t * t);
  let E = M;
  for (let k = 0; k < 5; k++) E -= (E - o.ecc * sin(E) - M) / (1 - o.ecc * cos(E));
  const v = 2 * atan2(sqrt(1 + o.ecc) * sin(E / 2), sqrt(1 - o.ecc) * cos(E / 2));
  const r = a * (1 - o.ecc * cos(E));
  const u = peri + v;
  const at: V3 = [r * (cos(node) * cos(u) - sin(node) * sin(u) * cos(o.incl)), r * (sin(node) * cos(u) + cos(node) * sin(u) * cos(o.incl)), r * sin(u) * sin(o.incl)];
  const d = daysAt(ms);
  const from = minus(at, here(d));
  const sun = sunEquator(d).dir;
  const along = dot(at, sun);
  const off = sqrt(Math.max(0, dot(at, at) - along * along));
  return { ...body(turn(toScene(d), unit(from))), km: sqrt(dot(from, from)), sunlit: along > 0 || off > EARTH };
}
export interface Pass {
  from: number;
  to: number;
  top: number;
  /** Highest point, degrees. */
  alt: number;
}
/** Next time it can be seen by eye: up, in sunlight, over a dark city. Looks `hours` ahead. */
export function nextPass(o: Orbiter, ms: number, hours = 24): Pass | null {
  const seen = (t: number) => {
    const s = stationAt(o, t);
    return s.alt > 10 && s.sunlit && sunAt(t).alt < -6 ? s.alt : 0;
  };
  for (let t = ms; t < ms + hours * 3600000; t += 60000) {
    if (!seen(t)) continue;
    let from = t;
    while (from > ms - 900000 && seen(from - 10000)) from -= 10000;
    const pass: Pass = { from, to: t, top: t, alt: 0 };
    for (let k = from; seen(k); k += 10000) {
      const alt = seen(k);
      if (alt > pass.alt) Object.assign(pass, { alt, top: k });
      pass.to = k;
    }
    if (pass.alt > 15 && pass.to - pass.from > 60000) return pass;
    t = pass.to + 60000;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* The day                                                              */
/* ------------------------------------------------------------------ */
/** Midnight in Indore of the day `ms` falls in. */
export const midnight = (ms: number) => floor((ms + 19800000) / 86400000) * 86400000 - 19800000;
/** Sunrise and sunset in Indore on the day `ms` falls in. */
export function sunTimes(ms: number) {
  const m = midnight(ms);
  const cross = (a: number, b: number) => {
    const up = sunAt(b).alt > -0.833;
    for (let k = 0; k < 22; k++) {
      const c = (a + b) / 2;
      if (sunAt(c).alt > -0.833 === up) b = c;
      else a = c;
    }
    return b;
  };
  const noon = m + (12 + (82.5 - INDORE.lon) / 15) * 3600000;
  return { rise: cross(noon - 9 * 3600000, noon), set: cross(noon, noon + 9 * 3600000) };
}
/** The air lifts what is low: degrees to add to a height (Sæmundsson). */
export const lift = (alt: number) => (alt < -1.5 ? 0 : 1.02 / tan((alt + 10.3 / (alt + 5.11)) * R) / 60);
/** Great-circle distance in km, and the compass bearing from Indore. */
export function farFromIndore(lat: number, lon: number) {
  const [a, b, dl] = [INDORE.lat * R, lat * R, (lon - INDORE.lon) * R];
  const h = sin((b - a) / 2) ** 2 + cos(a) * cos(b) * sin(dl / 2) ** 2;
  const az = atan2(sin(dl) * cos(b), cos(a) * sin(b) - sin(a) * cos(b) * cos(dl)) / R;
  return { km: 2 * 6371 * asin(sqrt(h)), az: (az + 360) % 360 };
}
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
