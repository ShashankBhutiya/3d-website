/**
 * The mathematics and pacing behind every spiral but zeta (src/shared/zeta). Everything shown is
 * computed here, never typed in. No imports, so `node --test` can load it.
 */

const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};

/** Quick at first, reaching `open` after `openSec`, then a steady `rate` per second. */
function openThenSteady(sec: number, open: number, openSec: number, rate: number): number {
  if (sec >= openSec) return open + rate * (sec - openSec);
  const s = Math.max(0, sec);
  const rest = 1 - s / openSec;
  return rate * s + (open - rate * openSec) * (1 - rest * rest);
}

// ── Primes at polar (p, p) ──────────────────────────────────────────────────────────────────

/** All primes ≤ max, ascending. */
export function primesUpTo(max: number): Uint32Array {
  const composite = new Uint8Array(max + 1);
  const out: number[] = [];
  for (let i = 2; i <= max; i++) {
    if (composite[i]) continue;
    out.push(i);
    for (let j = i * i; j <= max; j += i) composite[j] = 1;
  }
  return Uint32Array.from(out);
}

/** The furthest the view ever zooms out: by here the 20 spiral arms have become 280 rays. */
export const PRIME_MAX = 100_000;
const PRIME_START = 60;
const PRIME_OPEN = 9000; // reached at the end of the loader: the 20-arm view
const PRIME_NEAR = 2500;
const PRIME_OPEN_S = 4;
const PRIME_CYCLE_S = 70;
// After the opening the zoom breathes between NEAR and MAX for as long as anyone watches.
const uMid = (Math.log(PRIME_NEAR) + Math.log(PRIME_MAX)) / 2;
const uAmp = (Math.log(PRIME_MAX) - Math.log(PRIME_NEAR)) / 2;
const uPhase = Math.acos((uMid - Math.log(PRIME_OPEN)) / uAmp);
const uOmega = TAU / PRIME_CYCLE_S;
const uRate = uAmp * uOmega * Math.sin(uPhase); // zoom speed where the two parts meet

/** The number at the edge of the view after `sec` seconds. */
export function primeEdge(sec: number): number {
  if (sec >= PRIME_OPEN_S) return Math.exp(uMid - uAmp * Math.cos(uPhase + uOmega * (sec - PRIME_OPEN_S)));
  const rest = 1 - Math.max(0, sec) / PRIME_OPEN_S;
  const span = Math.log(PRIME_OPEN / PRIME_START) - uRate * PRIME_OPEN_S;
  return Math.exp(Math.log(PRIME_START) + uRate * Math.max(0, sec) + span * (1 - rest * rest));
}

// ── Sunflower ───────────────────────────────────────────────────────────────────────────────

/** 360°(1 − 1/φ) ≈ 137.508°. */
export const GOLDEN_ANGLE = 360 * (1 - 2 / (1 + Math.sqrt(5)));
export const ANGLE_MIN = 136.7;
export const ANGLE_MAX = 138.3;

const FLOWER_ARRIVE_S = 2.8;
// Then, on repeat: rest at the golden angle, drift to one end and back, rest, the other end.
const HOLD_S = 4;
const SWEEP_S = 5.5;

/** The angle between one seed and the next after `sec` seconds, in degrees. */
export function seedAngle(sec: number): number {
  if (sec < FLOWER_ARRIVE_S) return ANGLE_MIN + (GOLDEN_ANGLE - ANGLE_MIN) * smooth((sec - 0.4) / (FLOWER_ARRIVE_S - 0.4));
  const half = HOLD_S + 2 * SWEEP_S;
  const into = (sec - FLOWER_ARRIVE_S) % (2 * half);
  const end = into < half ? ANGLE_MAX : ANGLE_MIN;
  const s = (into % half) - HOLD_S;
  if (s <= 0) return GOLDEN_ANGLE;
  return GOLDEN_ANGLE + (end - GOLDEN_ANGLE) * smooth(s < SWEEP_S ? s / SWEEP_S : 2 - s / SWEEP_S);
}

/** How far the petals are open, 0–1: only a flower whose seeds pack evenly opens. */
export function petalsOpen(angle: number): number {
  return smooth(1 - Math.abs(angle - GOLDEN_ANGLE) / 0.22);
}

// ── e^{iθ} + e^{iπθ} ────────────────────────────────────────────────────────────────────────

/** Turns the slow arm has made after `sec` seconds: 7 (almost 22 of the other arm) by 3.7 s. */
export function piTurns(sec: number): number {
  return openThenSteady(sec, 7, 3.7, 1.5);
}

export type NearMiss = { p: number; q: number; degrees: number };

/**
 * The closest the curve has come to closing within `turns` whole turns: after q turns the fast
 * arm has made πq, which misses the whole number p by this many degrees. Null before one turn.
 */
export function nearestMiss(turns: number): NearMiss | null {
  let best: NearMiss | null = null;
  // Only the first 113 turns can set a record a visitor could live to see beaten (next: 33 102).
  for (let q = 1; q <= Math.min(turns, 113); q++) {
    const p = Math.round(Math.PI * q);
    const degrees = Math.abs(Math.PI * q - p) * 360;
    if (!best || degrees < best.degrees) best = { p, q, degrees };
  }
  return best;
}

/** "3.14159…" with `decimals` digits after the point (truncated), by Machin's formula. */
export function piDigits(decimals: number): string {
  const guard = 10n;
  const one = 10n ** (BigInt(decimals) + guard);
  const atanInv = (x: bigint) => {
    let term = one / x;
    let sum = term;
    for (let k = 3n, sign = -1n; term !== 0n; k += 2n, sign = -sign) {
      term /= x * x;
      sum += (sign * term) / k;
    }
    return sum;
  };
  const digits = String((16n * atanInv(5n) - 4n * atanInv(239n)) / 10n ** guard);
  return `${digits[0]}.${digits.slice(1)}`;
}

// ── Venus and Earth ─────────────────────────────────────────────────────────────────────────

/** Venus's distance from the Sun, with Earth's as 1. */
export const VENUS_RADIUS = 0.7233;
/** Venus orbits per Earth year: sidereal years of 365.256 and 224.701 days. */
export const VENUS_PER_YEAR = 365.256 / 224.701;
/** 8 Earth years are almost exactly 13 Venus years. */
export const ROSE_YEARS = 8;

/** Earth years passed after `sec` seconds: the whole rose by 3.7 s. */
export function roseYears(sec: number): number {
  return openThenSteady(sec, ROSE_YEARS, 3.7, 1.6);
}

/** How far Venus is from where it started after 8 Earth years, in degrees. */
export function roseMiss(): number {
  const orbits = VENUS_PER_YEAR * ROSE_YEARS;
  return Math.abs(orbits - Math.round(orbits)) * 360;
}

// ── Times tables on a circle ────────────────────────────────────────────────────────────────

const TIMES_FIRST = 2;
const TIMES_LAST = 34;
export const TIMES_DRAWN_S = 0.9; // the first table's lines sweep in
const TIMES_STEP_S = 1.25; // from one whole number to the next, resting there for part of it
const TIMES_REST = 0.4;

/** The multiplier after `sec` seconds: 2, 3, 4… up to 34 and back, resting on each whole number. */
export function timesTable(sec: number): number {
  const steps = Math.max(0, sec - TIMES_DRAWN_S) / TIMES_STEP_S;
  const whole = Math.floor(steps);
  const at = whole + smooth((steps - whole - TIMES_REST) / (1 - TIMES_REST));
  const span = TIMES_LAST - TIMES_FIRST;
  const into = at % (2 * span);
  return TIMES_FIRST + (into <= span ? into : 2 * span - into);
}

// ── Circles that draw a Y ───────────────────────────────────────────────────────────────────

/** The Y of Yugma, clockwise from its top left corner, y down. */
export const Y_SHAPE: readonly (readonly [number, number])[] = [
  [-1, -1.2], [-0.45, -1.2], [0, -0.35], [0.45, -1.2], [1, -1.2], [0.25, 0.15], [0.25, 1.2], [-0.25, 1.2], [-0.25, 0.15],
];

/** One circle: `turns` per lap (negative = the other way), and its starting arm (x, y). */
export type Circle = { turns: number; x: number; y: number };

/** The `count` largest circles whose sum follows the outline, by a discrete Fourier transform. */
export function circlesFor(shape: readonly (readonly [number, number])[], count: number): { centre: [number, number]; circles: Circle[] } {
  const N = 512;
  const edges = shape.map(([x, y], i) => {
    const [nx, ny] = shape[(i + 1) % shape.length];
    return { x, y, dx: nx - x, dy: ny - y, long: Math.hypot(nx - x, ny - y) };
  });
  const around = edges.reduce((sum, e) => sum + e.long, 0);
  // N points evenly spaced along the outline.
  const points: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    let s = (i / N) * around;
    let e = 0;
    while (s > edges[e].long) s -= edges[e++].long;
    const { x, y, dx, dy, long } = edges[e];
    points.push([x + (dx * s) / long, y + (dy * s) / long]);
  }
  const arm = (turns: number): Circle => {
    let x = 0;
    let y = 0;
    points.forEach(([px, py], i) => {
      const a = (-TAU * turns * i) / N;
      x += px * Math.cos(a) - py * Math.sin(a);
      y += px * Math.sin(a) + py * Math.cos(a);
    });
    return { turns, x: x / N, y: y / N };
  };
  const still = arm(0);
  const circles: Circle[] = [];
  for (let k = 1; k <= 30; k++) circles.push(arm(k), arm(-k));
  circles.sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y));
  return { centre: [still.x, still.y], circles: circles.slice(0, count) };
}

export const LAP_S = 3.3; // one outline
export const PASS_S = 4.6; // then a rest on the finished letter
/** Circles used on each pass: the sharp Y first, then from rough to sharp again. */
const PASSES = [60, 2, 4, 8, 16, 32];

/** Which pass is being drawn after `sec` seconds, with how many circles, and how far round it is (0–1). */
export function circlePass(sec: number): { pass: number; count: number; lap: number; into: number } {
  const pass = Math.floor(Math.max(0, sec) / PASS_S);
  const into = Math.max(0, sec) - pass * PASS_S;
  return { pass, count: PASSES[pass % PASSES.length], lap: clamp01(into / LAP_S), into };
}
