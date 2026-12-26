import type { V3 } from "./astro";

/**
 * Sunlight in air. Small molecules scatter blue, ozone takes out orange, dust and haze whiten the sky
 * around the sun. Worked out here in a few milliseconds whenever the sun has moved a little, and handed to
 * the graphics card as a small picture of the sky plus a handful of colours for everything the sky lights.
 * (Method: Hillaire 2020, "A Scalable and Production Ready Sky and Atmosphere Rendering Technique".)
 */
type RGB = [number, number, number];

const GROUND = 6360; // km
const TOP = 6430;
const EYE = GROUND + 0.6;
const RAYLEIGH: RGB = [5.802e-3, 13.558e-3, 33.1e-3]; // per km at sea level
const OZONE: RGB = [0.65e-3, 1.881e-3, 0.085e-3];
const DUST_G = 0.76;
/** Dust over central India is a little brown. */
const DUST: RGB = [1, 0.965, 0.9];
/** What the city and the plain send back up. */
const EARTH: RGB = [0.2, 0.19, 0.17];

const { max, min, sqrt, exp, sin, cos, PI, pow, abs } = Math;
const TH = 24;
const TM = 64;
const MH = 12;
const MM = 20;
/** Size of the sky picture: across, from facing the sun to facing away; up, from the horizon to straight above. */
export const SKY_W = 33;
export const SKY_H = 40;

/** How far to the edge of a ball, from height r looking along mu; −1 if it is missed. */
function reach(r: number, mu: number, ball: number) {
  const q = r * r * (mu * mu - 1) + ball * ball;
  if (q < 0) return -1;
  const s = sqrt(q);
  const [a, b] = [-r * mu - s, -r * mu + s];
  return a > 0 ? a : b > 0 ? b : -1;
}

export class Air {
  /** Dust: 1 is a clear winter day, 4 a thick one. */
  readonly haze: number;
  private through = new Float32Array(TH * TM * 3);
  private many = new Float32Array(MH * MM * 3);
  constructor(haze: number) {
    this.haze = haze;
    const t: RGB = [0, 0, 0];
    for (let j = 0; j < TH; j++)
      for (let i = 0; i < TM; i++) {
        const r = GROUND + (TOP - GROUND) * (j / (TH - 1)) ** 2;
        this.clear(r, this.muOf(i, r), t);
        this.through.set(t, (j * TM + i) * 3);
      }
    this.bounce();
  }
  /** Angles are spaced from the horizon as seen at that height, where everything happens. */
  private muOf(i: number, r: number) {
    const h = -sqrt(max(0, 1 - (GROUND / r) ** 2));
    const x = i / (TM - 1);
    return h + (1 - h) * x * x + 1e-5;
  }
  private dens(r: number, o: { ray: number; mie: number; ozone: number }) {
    const h = r - GROUND;
    o.ray = exp(-h / 8);
    o.mie = this.haze * exp(-h / 1.4);
    o.ozone = max(0, 1 - abs(h - 25) / 15);
  }
  private clear(r: number, mu: number, out: RGB) {
    const far = reach(r, mu, TOP);
    const n = 28;
    const o = { ray: 0, mie: 0, ozone: 0 };
    let [a, b, c] = [0, 0, 0];
    for (let k = 0; k < n; k++) {
      const x0 = (k / n) ** 2;
      const x1 = ((k + 1) / n) ** 2;
      const s = ((x0 + x1) / 2) * far;
      this.dens(sqrt(r * r + s * s + 2 * r * s * mu), o);
      const d = (x1 - x0) * far;
      a += o.ray * d;
      b += o.mie * d;
      c += o.ozone * d;
    }
    for (let k = 0; k < 3; k++) out[k] = exp(-(RAYLEIGH[k] * a + 0.0088 * DUST[2 - k] * b + OZONE[k] * c));
  }
  /** Share of sunlight that arrives at height r (km from the earth's middle) when the sun stands at mu. */
  sunThrough(r: number, mu: number, out: RGB) {
    const h = -sqrt(max(0, 1 - (GROUND / r) ** 2));
    // The sun has a size: it sinks behind the earth over half a degree
    const seen = max(0, min(1, (mu - h) / 0.0093 + 0.5));
    if (seen <= 0) return void (out[0] = out[1] = out[2] = 0);
    const x = sqrt(max(0, (mu - h) / (1 - h))) * (TM - 1);
    const y = sqrt(max(0, (r - GROUND) / (TOP - GROUND))) * (TH - 1);
    const i = min(TM - 2, x | 0);
    const j = min(TH - 2, y | 0);
    const [fx, fy] = [min(1, x - i), min(1, y - j)];
    const t = this.through;
    const p = (j * TM + i) * 3;
    for (let k = 0; k < 3; k++) out[k] = seen * ((t[p + k] * (1 - fx) + t[p + 3 + k] * fx) * (1 - fy) + (t[p + TM * 3 + k] * (1 - fx) + t[p + TM * 3 + 3 + k] * fx) * fy);
  }
  private manyAt(r: number, mu: number, out: RGB) {
    const x = min(1, max(0, mu * 0.5 + 0.5)) * (MM - 1);
    const y = min(1, max(0, (r - GROUND) / (TOP - GROUND))) * (MH - 1);
    const i = min(MM - 2, x | 0);
    const j = min(MH - 2, y | 0);
    const [fx, fy] = [x - i, y - j];
    const p = (j * MM + i) * 3;
    const t = this.many;
    for (let k = 0; k < 3; k++) out[k] = (t[p + k] * (1 - fx) + t[p + 3 + k] * fx) * (1 - fy) + (t[p + MM * 3 + k] * (1 - fx) + t[p + MM * 3 + 3 + k] * fx) * fy;
  }
  /** Light scattered more than once, summed as if it came from everywhere equally. */
  private bounce() {
    const o = { ray: 0, mie: 0, ozone: 0 };
    const T: RGB = [0, 0, 0];
    const dirs: [number, number, number][] = [];
    for (let a = 0; a < 5; a++) for (let b = 0; b < 6; b++) {
      const c = 1 - (2 * a + 1) / 5;
      const s = sqrt(1 - c * c);
      dirs.push([s * cos(((b + 0.5) / 6) * PI), c, s * sin(((b + 0.5) / 6) * PI)]);
    }
    for (let j = 0; j < MH; j++)
      for (let i = 0; i < MM; i++) {
        const r = GROUND + 0.02 + (TOP - GROUND - 0.1) * (j / (MH - 1));
        const mu = (i / (MM - 1)) * 2 - 1;
        const sun = [sqrt(max(0, 1 - mu * mu)), mu];
        const L: RGB = [0, 0, 0];
        const f: RGB = [0, 0, 0];
        for (const d of dirs) {
          const hit = reach(r, d[1], GROUND);
          const far = hit > 0 ? hit : reach(r, d[1], TOP);
          const t: RGB = [1, 1, 1];
          const n = 12;
          for (let k = 0; k < n; k++) {
            const s = ((k + 0.5) / n) ** 2 * far;
            const ds = (((k + 1) / n) ** 2 - (k / n) ** 2) * far;
            const x = d[0] * s;
            const y = r + d[1] * s;
            const z = d[2] * s;
            const q = sqrt(x * x + y * y + z * z);
            this.dens(q, o);
            this.sunThrough(max(q, GROUND + 0.01), (x * sun[0] + y * sun[1]) / q, T);
            for (let c = 0; c < 3; c++) {
              const scat = RAYLEIGH[c] * o.ray + 0.0040 * DUST[c] * o.mie;
              const ext = RAYLEIGH[c] * o.ray + 0.0088 * DUST[2 - c] * o.mie + OZONE[c] * o.ozone;
              const step = exp(-ext * ds);
              const w = (t[c] * scat * (1 - step)) / max(ext, 1e-9);
              L[c] += (w * T[c]) / (4 * PI);
              f[c] += w;
              t[c] *= step;
            }
          }
          if (hit > 0) {
            const x = d[0] * far;
            const y = r + d[1] * far;
            const up = (x * sun[0] + y * sun[1]) / GROUND;
            this.sunThrough(GROUND + 0.01, up, T);
            for (let c = 0; c < 3; c++) L[c] += (t[c] * T[c] * max(up, 0) * EARTH[c]) / PI;
          }
        }
        for (let c = 0; c < 3; c++) this.many[(j * MM + i) * 3 + c] = L[c] / dirs.length / (1 - min(f[c] / dirs.length, 0.95));
      }
  }
  /** Colour of the sky along a ray: `alt` above the horizon, `off` sideways from the sun (radians). Sunlight outside the air is 1. */
  look(alt: number, off: number, sunAlt: number, out: RGB) {
    const d = [cos(alt) * cos(off), sin(alt), cos(alt) * sin(off)];
    const s = [cos(sunAlt), sin(sunAlt)];
    const c = d[0] * s[0] + d[1] * s[1];
    const pr = (3 / (16 * PI)) * (1 + c * c);
    const g = DUST_G;
    const pm = ((3 / (8 * PI)) * (1 - g * g) * (1 + c * c)) / ((2 + g * g) * pow(1 + g * g - 2 * g * c, 1.5));
    const hit = reach(EYE, d[1], GROUND);
    const far = hit > 0 ? hit : reach(EYE, d[1], TOP);
    const o = { ray: 0, mie: 0, ozone: 0 };
    const T: RGB = [0, 0, 0];
    const M: RGB = [0, 0, 0];
    const t: RGB = [1, 1, 1];
    out[0] = out[1] = out[2] = 0;
    const n = 20;
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n) ** 2 * far;
      const ds = (((k + 1) / n) ** 2 - (k / n) ** 2) * far;
      const x = d[0] * a;
      const y = EYE + d[1] * a;
      const z = d[2] * a;
      const q = sqrt(x * x + y * y + z * z);
      const mu = (x * s[0] + y * s[1]) / q;
      this.dens(q, o);
      this.sunThrough(q, mu, T);
      this.manyAt(q, mu, M);
      for (let i = 0; i < 3; i++) {
        const ray = RAYLEIGH[i] * o.ray;
        const mie = 0.0040 * DUST[i] * o.mie;
        const ext = ray + 0.0088 * DUST[2 - i] * o.mie + OZONE[i] * o.ozone;
        const step = exp(-ext * ds);
        const light = T[i] * (ray * pr + mie * pm) + M[i] * (ray + mie);
        out[i] += (t[i] * light * (1 - step)) / max(ext, 1e-9);
        t[i] *= step;
      }
    }
  }
}

export interface Day {
  sunAlt: number;
  /** SKY_W × SKY_H × 4, scene units. */
  sky: Float32Array;
  /** What a white wall facing the sun sends back. */
  sun: V3;
  /** The same for a cloud at 2.5, 6 and 10 km. */
  sunHigh: [V3, V3, V3];
  /** What a white wall facing up, towards the sun, sideways, away from it and down sends back, from the sky alone. */
  up: V3;
  toward: V3;
  side: V3;
  away: V3;
  down: V3;
  /** Air near the ground, looking level: at the sun's side, sideways, away from it. */
  near: [V3, V3, V3];
  /** Scene units per unit of sunlight. */
  gain: number;
}

const mean = (c: ArrayLike<number>) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
/** Six wavelengths' worth of sky squeezed into three turns olive where gold meets blue; eyes and film see peach there. */
export const rosy = ([r, g, b]: ArrayLike<number> & Iterable<number>): V3 => [r, g - 0.72 * max(0, g - (r + b) / 2), b];
/** Scene brightness of a white sheet lying in the noon sun. */
const NOON = 5.2;

/**
 * Everything the scene needs to know about daylight. Real noon is thousands of times brighter than a lit street and
 * a camera (or an eye) opens up as it fades; `gain` does most of that here, so dusk and the street lamps meet as we remember it.
 */
export function daylight(air: Air, sunAlt: number): Day {
  const a = (sunAlt * PI) / 180;
  const sky = new Float32Array(SKY_W * SKY_H * 4);
  const c: RGB = [0, 0, 0];
  for (let j = 0; j < SKY_H; j++)
    for (let i = 0; i < SKY_W; i++) {
      air.look((j / (SKY_H - 1)) ** 2 * (PI / 2) + 0.004, (i / (SKY_W - 1)) * PI, a, c);
      sky.set([...rosy(c), 1], (j * SKY_W + i) * 4);
    }
  // Light on walls: the sky picture weighed by how squarely each part of it faces them
  const walls = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0]].map((n) => ({ n, e: [0, 0, 0] as V3 }));
  for (let j = 0; j < SKY_H - 1; j++) {
    const [v0, v1] = [(j / (SKY_H - 1)) ** 2 * (PI / 2), ((j + 1) / (SKY_H - 1)) ** 2 * (PI / 2)];
    const alt = (v0 + v1) / 2;
    const w = (sin(v1) - sin(v0)) * (PI / (SKY_W - 1));
    for (let i = 0; i < SKY_W - 1; i++) {
      const off = ((i + 0.5) / (SKY_W - 1)) * PI;
      const p = (j * SKY_W + i) * 4;
      const l = [0, 1, 2].map((k) => (sky[p + k] + sky[p + 4 + k] + sky[p + SKY_W * 4 + k] + sky[p + SKY_W * 4 + 4 + k]) / 4);
      const d = [cos(alt) * cos(off), sin(alt), cos(alt) * sin(off)];
      for (const { n, e } of walls) {
        // Both halves of the sky: left and right of the sun
        const f = max(0, d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) + max(0, d[0] * n[0] + d[1] * n[1] - d[2] * n[2]);
        for (let k = 0; k < 3; k++) e[k] += (l[k] * f * w) / PI;
      }
    }
  }
  const T: RGB = [0, 0, 0];
  air.sunThrough(EYE, sin(a + 0.006), T);
  const sun = T.map((x) => x / PI) as V3;
  const [up, toward, side, away] = walls.map((w) => w.e);
  const flat = sun.map((x, k) => x * max(0, sin(a)) + up[k]) as V3;
  const down = flat.map((x, k) => x * EARTH[k]) as V3;
  for (const w of [toward, side, away]) for (let k = 0; k < 3; k++) w[k] += down[k] * 0.4;
  // Opening up as the light goes: much of the way, not all, so night still looks like night
  const share = (mean(sun) * (0.3 + 0.7 * max(0, sin(a))) + mean(up)) / 0.27;
  const gain = (NOON / 0.27) * pow(max(share, 3e-5), -0.47);
  const by = (v: ArrayLike<number>): V3 => [v[0] * gain, v[1] * gain, v[2] * gain];
  for (let k = 0; k < sky.length; k++) if (k % 4 !== 3) sky[k] *= gain;
  const sunHigh = [2.5, 6, 10].map((h) => {
    air.sunThrough(GROUND + h, sin(a), T);
    return by(T.map((x) => x / PI));
  }) as [V3, V3, V3];
  const level = (i: number): V3 => {
    const o: V3 = [0, 0, 0];
    for (let j = 2; j < 8; j++) for (let k = 0; k < 3; k++) o[k] += sky[(j * SKY_W + i) * 4 + k] / 6;
    return o;
  };
  return { sunAlt, sky, sun: by(sun), sunHigh, up: by(up), toward: by(toward), side: by(side), away: by(away), down: by(down), near: [level(0), level(16), level(32)], gain };
}
