/**
 * The Riemann zeta function on the critical line, ζ(½ + it), for the home-page loader.
 * Self-contained (no imports) so `node --test qa/` can load it directly.
 */

const TAU = Math.PI * 2;
/** Bernoulli numbers B2, B4 … B16 divided by (2k)!. */
const BERNOULLI_OVER_FACT = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510].map((b, i) => {
  let f = 1;
  for (let n = 2; n <= 2 * (i + 1); n++) f *= n;
  return b / f;
});

// ln n and n^{−½}, cached across calls (they don't depend on t), grown on demand.
let LN = new Float64Array(0);
let RSQ = new Float64Array(0);
function ensureTables(N: number) {
  if (LN.length >= N) return;
  const size = Math.max(N, LN.length * 2, 1024);
  LN = new Float64Array(size);
  RSQ = new Float64Array(size);
  for (let n = 1; n < size; n++) {
    LN[n] = Math.log(n);
    RSQ[n] = 1 / Math.sqrt(n);
  }
}

/** ζ(½ + it) by Euler–Maclaurin summation, as [re, im]. Accurate to ~1e-7 at any t. */
export function zetaHalf(t: number): [number, number] {
  const sr = 0.5;
  // The Bernoulli tail shrinks like (t / 2πN)^{2k}: N ≈ t/π keeps that ratio at ½. (N ≈ t/2π
  // looked fine up to t ≈ 100 and drifted to errors of 0.1 by t ≈ 2000.)
  const N = Math.max(8, Math.ceil(t / Math.PI) + 8);
  ensureTables(N);
  let re = 0;
  let im = 0;
  for (let n = 1; n < N; n++) {
    const a = t * LN[n];
    re += RSQ[n] * Math.cos(a);
    im -= RSQ[n] * Math.sin(a);
  }
  // N^{-s}
  const lN = Math.log(N);
  const mN = Math.exp(-sr * lN);
  const nr = mN * Math.cos(t * lN);
  const ni = -mN * Math.sin(t * lN);
  // N^{1-s} / (s - 1) with s - 1 = (-½, t)
  const ar = N * nr;
  const ai = N * ni;
  const d = 0.25 + t * t;
  re += (ar * -0.5 + ai * t) / d + nr / 2;
  im += (ai * -0.5 - ar * t) / d + ni / 2;
  // Σ B2k/(2k)! · s(s+1)…(s+2k−2) · N^{−s−2k+1}
  let pr = sr; // rising product, starts at s
  let pi = t;
  let qr = nr / N; // N^{-s-1}
  let qi = ni / N;
  const N2 = N * N;
  for (let k = 0; k < BERNOULLI_OVER_FACT.length; k++) {
    const c = BERNOULLI_OVER_FACT[k];
    re += c * (pr * qr - pi * qi);
    im += c * (pr * qi + pi * qr);
    // multiply the rising product by (s + 2k + 1)(s + 2k + 2)
    for (const shift of [2 * k + 1, 2 * k + 2]) {
      const xr = sr + shift;
      const nextR = pr * xr - pi * t;
      pi = pr * t + pi * xr;
      pr = nextR;
    }
    qr /= N2;
    qi /= N2;
  }
  return [re, im];
}

const RS_FROM = 2000;

/**
 * ζ(½ + it) for drawing: exact (Euler–Maclaurin) below t = 2000, the Riemann–Siegel formula above,
 * whose cost grows with √t instead of t — so an endless viewing stays cheap. Error above 2000 is
 * < 1e-3, far below a pixel; zero heights are refined with the exact `hardyZ`.
 */
export function zetaFast(t: number): [number, number] {
  if (t < RS_FROM) return zetaHalf(t);
  const a = Math.sqrt(t / TAU);
  const N = Math.floor(a);
  let p = a - N;
  const th = theta(t);
  let z = 0;
  for (let n = 1; n <= N; n++) z += Math.cos(th - t * Math.log(n)) / Math.sqrt(n);
  z *= 2;
  // First correction term; cos(2πp) = 0 is a removable singularity, so step off it.
  if (Math.abs(Math.cos(TAU * p)) < 1e-7) p += 1e-6;
  const c0 = Math.cos(TAU * (p * p - p - 1 / 16)) / Math.cos(TAU * p);
  z += (N % 2 === 1 ? 1 : -1) * Math.pow(t / TAU, -0.25) * c0;
  // ζ(½ + it) = Z(t)·e^{−iθ(t)}
  return [z * Math.cos(th), -z * Math.sin(th)];
}

/** Riemann–Siegel theta, asymptotic series (good for t ≥ 10). */
function theta(t: number): number {
  return (t / 2) * Math.log(t / TAU) - t / 2 - Math.PI / 8 + 1 / (48 * t) + 7 / (5760 * t * t * t);
}

/** Hardy's Z(t) = e^{iθ(t)} ζ(½ + it): real, and it changes sign at every zero. Use for t ≥ 10. */
export function hardyZ(t: number): number {
  const [re, im] = zetaHalf(t);
  const th = theta(t);
  return re * Math.cos(th) - im * Math.sin(th);
}

/**
 * The exact zero of Z near the bracket [lo, hi], by the Illinois method (regula falsi that cannot
 * stall) on the exact Z — a handful of evaluations instead of 40 bisections. The bracket comes
 * from the fast formula, whose sign change can sit a hair from the exact one, so it is widened
 * (at most twice) until the exact Z changes sign across it.
 */
export function bisectZero(lo: number, hi: number): number {
  let flo = hardyZ(lo);
  let fhi = hardyZ(hi);
  for (let i = 0; i < 2 && Math.sign(flo) === Math.sign(fhi); i++) {
    const w = hi - lo;
    lo -= w;
    hi += w;
    flo = hardyZ(lo);
    fhi = hardyZ(hi);
  }
  if (Math.sign(flo) === Math.sign(fhi)) return (lo + hi) / 2;
  let side = 0;
  let m = lo;
  for (let i = 0; i < 60; i++) {
    const next = (lo * fhi - hi * flo) / (fhi - flo);
    const done = Math.abs(next - m) < 1e-10 * Math.max(1, next);
    m = next;
    const fm = hardyZ(m);
    if (fm === 0 || done) break;
    if (Math.sign(fm) === Math.sign(fhi)) {
      hi = m;
      fhi = fm;
      if (side === -1) flo /= 2;
      side = -1;
    } else {
      lo = m;
      flo = fm;
      if (side === 1) fhi /= 2;
      side = 1;
    }
  }
  return m;
}

const MAX_PACE_STEP = 0.75;

/**
 * Wall time → pacing time. Gaps up to 0.75 s (shader-compile stalls) count in full, so the curve
 * lands exactly where smooth frames would; longer gaps (a locked phone, a hidden tab) pause the
 * pace instead of computing minutes of curve in one frame.
 */
export class PaceClock {
  private wall = NaN;
  private pace = 0;

  tick(wallSec: number): number {
    if (this.wall === this.wall) this.pace += Math.min(MAX_PACE_STEP, Math.max(0, wallSec - this.wall));
    this.wall = wallSec;
    return this.pace;
  }
}

const CHORD_TARGET = 0.018;
const CHORD_MAX = 0.025;
const DT_MIN = 0.001;
const DT_MAX = 0.02;
const Z_FROM = 10; // first zero is at 14.13; θ's asymptotic series is good from here

/**
 * Samples the curve ζ(½ + it) from t = 0 upward with an adaptive step (chords ≤ 0.025 units)
 * and reports each zero as it is passed. The sample grid depends only on how far it has gone,
 * never on how the advance was split into frames, so a stalled frame changes nothing.
 */
export class CurveSampler {
  /** Packed samples: t, re, im, t, re, im, … (only the first 3·count entries are valid). */
  data = new Float64Array(3 * 4096);
  count = 0;
  /** Heights t of the zeros passed so far, ascending. */
  readonly zeros: number[] = [];
  private dt = 0.01;
  private prevZ = NaN;

  constructor(from = 0) {
    const [re, im] = zetaFast(from);
    this.push(from, re, im);
  }

  /** Drop samples before `index` (already drawn into cached paths); later sampling is unaffected. */
  discardBefore(index: number): void {
    const keep = Math.max(1, this.count - index);
    const start = this.count - keep;
    if (start <= 0) return;
    this.data.copyWithin(0, 3 * start, 3 * this.count);
    this.count = keep;
  }

  /** t of the latest sample. */
  get t(): number {
    return this.data[3 * this.count - 3];
  }

  advanceTo(target: number, onZero?: (n: number, t: number) => void): void {
    while (this.t + this.dt <= target) {
      const d = this.data; // re-read: push() may have grown the buffer
      const i = 3 * this.count - 3;
      const t0 = d[i];
      const t1 = t0 + this.dt;
      const [re, im] = zetaFast(t1);
      const chord = Math.hypot(re - d[i + 1], im - d[i + 2]);
      if (chord > CHORD_MAX && this.dt > DT_MIN) {
        this.dt = Math.max(DT_MIN, this.dt / 2);
        continue;
      }
      this.push(t1, re, im);
      if (t1 >= Z_FROM) {
        const th = theta(t1);
        const z = re * Math.cos(th) - im * Math.sin(th);
        if (this.prevZ === this.prevZ && Math.sign(z) !== Math.sign(this.prevZ)) {
          const zero = bisectZero(t0, t1);
          this.zeros.push(zero);
          onZero?.(this.zeros.length, zero);
        }
        this.prevZ = z;
      }
      this.dt = Math.min(DT_MAX, Math.max(DT_MIN, (this.dt * CHORD_TARGET) / Math.max(chord, 1e-9)));
    }
  }

  private push(t: number, re: number, im: number) {
    if (3 * this.count + 3 > this.data.length) {
      const next = new Float64Array(this.data.length * 2);
      next.set(this.data);
      this.data = next;
    }
    const i = 3 * this.count;
    this.data[i] = t;
    this.data[i + 1] = re;
    this.data[i + 2] = im;
    this.count++;
  }
}

const RATE_MAX = 12;
const ZEROS_PER_SEC = 3;

/** How fast t advances (per second): 12 early on, then a steady 3 zeros per second. */
export function tRate(t: number): number {
  if (t <= TAU * Math.E) return RATE_MAX;
  return Math.min(RATE_MAX, (ZEROS_PER_SEC * TAU) / Math.log(t / TAU));
}

// The pace has a closed form, so time ↔ t is exact and a stalled frame lands exactly where smooth
// frames would. Phase 1: t = 12·τ until the rates meet at T1 (where 6π / ln(T1/2π) = 12).
// Phase 2: dτ/dt = ln(t/2π) / 6π, so τ = τ1 + (F(t) − F(T1)) / 6π with F(t) = t·(ln(t/2π) − 1).
const C2 = ZEROS_PER_SEC * TAU;
const T1 = TAU * Math.exp(C2 / RATE_MAX);
const TAU1 = T1 / RATE_MAX;
const F = (t: number) => t * (Math.log(t / TAU) - 1);

/** Seconds of pacing needed to reach t. */
function timeAt(t: number): number {
  return t <= T1 ? t / RATE_MAX : TAU1 + (F(t) - F(T1)) / C2;
}

/** t reached after `sec` seconds of pacing. */
function tAt(sec: number): number {
  if (sec <= TAU1) return sec * RATE_MAX;
  const target = F(T1) + C2 * (sec - TAU1);
  // F is increasing and convex past T1; Newton from the upper bound (rate ≤ 12) converges monotonically.
  let t = T1 + RATE_MAX * (sec - TAU1);
  for (let i = 0; i < 50; i++) {
    const step = (F(t) - target) / Math.log(t / TAU);
    t -= step;
    if (Math.abs(step) < 1e-12 * t) break;
  }
  return t;
}

/** Advance t by dtSec of wall time along the loader's pace. */
export function advanceT(t: number, dtSec: number): number {
  return tAt(timeAt(t) + dtSec);
}
