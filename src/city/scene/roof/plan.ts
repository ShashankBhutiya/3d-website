import { seeded } from "../../../shared/three/random";
import { HOME, ROOF } from "../world";
import { Kit, M, type Look, type V3 } from "./kit";

/**
 * Everything standing on the terrace, in metres. A lived-in Indian rooftop after rain:
 * pipe railing, black water tanks, a plastic chair, bulbs on a pole stuck in a paint bucket,
 * washing, a charpai, and somebody's chai going cold.
 */
const Y = HOME.roofY;

export interface Lamp {
  at: V3;
  /** Light it throws (city units × m²). */
  power: V3;
  /** Half-size, softens its shadows. */
  r: number;
  /** Spot direction and cosine cut-offs. */
  aim?: V3;
  cone?: [number, number];
}

const paint = {
  slab: [0.27, 0.262, 0.255] as V3,
  cream: [0.56, 0.47, 0.34] as V3,
  lime: [0.55, 0.56, 0.52] as V3,
  brick: [0.36, 0.145, 0.085] as V3,
  gi: [0.30, 0.31, 0.32] as V3,
  blue: [0.045, 0.15, 0.24] as V3,
  green: [0.03, 0.16, 0.12] as V3,
  black: [0.018, 0.018, 0.02] as V3,
  white: [0.62, 0.61, 0.57] as V3,
  steel: [0.55, 0.55, 0.56] as V3,
};
const L = (m: number, c: V3, seed = 0, e = 0): Look => ({ m, c, seed, e });
const WARM: V3 = [1.0, 0.56, 0.235];

export function buildRoof() {
  /** The floor is its own mesh: it holds the mirror. */
  const floor = new Kit();
  const k = new Kit();
  const lamps: Lamp[] = [];
  const rnd = seeded(3600);
  const { x0, x1, z0, z1, gate } = ROOF;
  const slab = L(M.concrete, paint.slab, 0.1);

  /* Deck: fine grid where the camera looks, coarser behind it. ------------------------- */
  const deck = (a: number, b: number, c: number, d: number, step: number) =>
    floor.sheet((u, v) => [a + (b - a) * u, Y, d + (c - d) * v], Math.ceil((b - a) / step), Math.ceil((d - c) / step), slab, { size: [b - a, d - c] });
  deck(-12, 9, z0, 11, 0.15);
  deck(x0, -12, z0, 11, 0.4);
  deck(9, x1, z0, 11, 0.4);
  deck(x0, x1, 11, z1, 0.42);

  /* Edge ---------------------------------------------------------------------------- */
  for (const [a, b] of [[x0, gate[0] - 0.05], [gate[1] + 0.05, x1]]) k.box([(a + b) / 2, Y + 0.02, z0 + 0.11], [b - a, 0.26, 0.22], L(M.concrete, [0.3, 0.29, 0.28], 0.4), { cell: 0.22, bevel: 0.02 });
  const gi = L(M.pipe, paint.gi, 0.2);
  const posts: number[] = [];
  for (let x = x0 + 0.5; x < x1 - 0.2; x += 1.55) posts.push(x);
  const inGate = (x: number) => x > gate[0] - 0.35 && x < gate[1] + 0.35;
  const line = [...posts.filter((x) => !inGate(x)), gate[0], gate[1]].sort((a, b) => a - b);
  const zr = z0 + 0.11;
  line.forEach((x, i) => {
    const r = x === gate[0] || x === gate[1] ? 0.032 : 0.024;
    k.pipe([x, Y + 0.14, zr], [x, Y + 1.08, zr], r, { ...gi, seed: rnd() }, 9, 0.16);
    k.box([x, Y + 0.155, zr], [0.12, 0.012, 0.12], { ...gi, seed: rnd() });
    k.ball([x, Y + 1.085, zr], r * 1.12, gi, 8);
    const n = line[i + 1];
    if (n === undefined || (x === gate[0] && n === gate[1])) return;
    k.pipe([x, Y + 1.06, zr], [n, Y + 1.06, zr], 0.026, { ...gi, seed: 0.3 }, 9, 0.2);
    k.pipe([x, Y + 0.76, zr], [n, Y + 0.755, zr], 0.0145, { ...gi, seed: 0.5 }, 7, 0.25);
    k.pipe([x, Y + 0.46, zr], [n, Y + 0.462, zr], 0.0145, { ...gi, seed: 0.7 }, 7, 0.25);
  });
  // The gate stands open; a chequer-plate step reaches out to where the ride hovers.
  k.box([(gate[0] + gate[1]) / 2, Y - 0.01, z0 - 0.42], [1.5, 0.03, 0.86], L(M.pipe, [0.34, 0.33, 0.31], 0.6), { cell: 0.16 });
  for (const x of [gate[0] + 0.2, gate[1] - 0.2]) k.pipe([x, Y - 0.05, z0 - 0.8], [x, Y - 0.6, z0], 0.025, gi, 6);
  for (const y of [0.2, 0.62, 1.04]) k.pipe([gate[1], Y + y, zr], [gate[1] + 0.22, Y + y, zr + 1.45], 0.018, gi, 7, 0.3);
  k.pipe([gate[1] + 0.22, Y + 0.2, zr + 1.45], [gate[1] + 0.22, Y + 1.04, zr + 1.45], 0.018, gi, 7, 0.3);

  // Brick parapets on the other sides, plastered long ago, coping on top.
  const wall = (c: V3, s: V3, seed: number) => {
    k.box(c, s, L(M.brick, paint.brick, seed), { cell: 0.4, bevel: 0.012 });
    k.box([c[0], c[1] + s[1] / 2 + 0.035, c[2]], [s[0] + 0.07, 0.07, s[2] + 0.07], L(M.concrete, [0.32, 0.31, 0.3], seed + 0.3), { cell: 0.4, bevel: 0.014 });
  };
  const zc = (z0 + z1) / 2;
  wall([x0 + 0.12, Y + 0.44, zc + 0.1], [0.23, 0.88, z1 - z0 - 0.25], 0.12);
  wall([x1 - 0.12, Y + 0.44, zc + 0.1], [0.23, 0.88, z1 - z0 - 0.25], 0.57);
  wall([0, Y + 0.44, z1 - 0.12], [x1 - x0 - 0.5, 0.88, 0.23], 0.83);

  /* Column stubs with rebar, waiting for the next storey ------------------------------- */
  const stub = (x: number, z: number, h: number, bottle: boolean) => {
    k.box([x, Y + h / 2, z], [0.3, h, 0.3], L(M.concrete, [0.29, 0.28, 0.265], rnd()), { cell: 0.15, bevel: 0.016 });
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => {
      const t = 0.42 + rnd() * 0.45;
      const lean: V3 = [(rnd() - 0.5) * 0.16, 0, (rnd() - 0.5) * 0.12];
      const p = (f: number): V3 => [x + a * 0.095 + lean[0] * f * f, Y + h - 0.02 + t * f, z + b * 0.095 + lean[2] * f * f];
      k.tube([p(0), p(0.3), p(0.6), p(0.85), p(1)], 0.0085, L(M.pipe, [0.24, 0.09, 0.04], 0.9), 6);
      if (bottle && i === 1) {
        const q = p(1);
        // Somebody's cold-drink bottle, upside down, keeping the rain off the steel.
        k.place([q[0], q[1] - 0.2, q[2]], 0, () => k.turn([[0.012, 0], [0.013, 0.03], [0.03, 0.075], [0.033, 0.1], [0.031, 0.16], [0.033, 0.2], [0.03, 0.235], [0.001, 0.24]], L(M.glass, [0.03, 0.2, 0.09], 0.3), 12), [lean[2], 0, -lean[0]]);
      }
    });
  };
  stub(-1.95, z0 + 0.34, 0.44, true);
  stub(x0 + 0.42, z0 + 0.4, 0.5, false);
  stub(x1 - 0.42, z0 + 0.4, 0.42, true);
  stub(8.75, z0 + 0.36, 0.38, false);

  /* The pole in a paint bucket, and its string of bulbs -------------------------------- */
  const pole: V3 = [4.62, Y, 2.35];
  k.place(pole, 0.4, () => {
    k.turn([[0.001, 0.005], [0.125, 0.005], [0.125, 0.005], [0.15, 0.3], [0.158, 0.3], [0.158, 0.325], [0.146, 0.325], [0.142, 0.27], [0.001, 0.262]], L(M.plastic, [0.6, 0.59, 0.55], 0.7), 22);
  });
  k.pipe([pole[0], Y + 0.2, pole[2]], [pole[0] + 0.06, Y + 3.02, pole[2]], 0.026, L(M.pipe, [0.26, 0.27, 0.28], 0.15), 9, 0.2);
  const top: V3 = [pole[0] + 0.06, Y + 2.96, pole[2]];
  const string = (a: V3, b: V3, sag: number, gap: number, power: number) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    k.tube(Array.from({ length: 33 }, (_, i) => at(i / 32)), 0.0055, L(M.rubber, paint.black), 5);
    const n = Math.round(len / gap);
    for (let i = 0; i < n; i++) {
      const p = at((i + 0.5) / n);
      const dead = i === 2 && gap > 0.7;
      k.pipe([p[0], p[1], p[2]], [p[0], p[1] - 0.075, p[2]], 0.017, L(M.rubber, paint.black), 7);
      const c: V3 = [p[0], p[1] - 0.115, p[2]];
      k.place(c, 0, () => k.turn([[0.001, -0.042], [0.022, -0.036], [0.036, -0.016], [0.038, 0.004], [0.03, 0.026], [0.018, 0.045]], dead ? L(M.glass, [0.3, 0.28, 0.25]) : L(M.lamp, WARM, rnd(), 58), 12));
      if (!dead) lamps.push({ at: c, power: [WARM[0] * power, WARM[1] * power, WARM[2] * power], r: 0.05 });
    }
  };
  string(top, [13.4, Y + 3.25, 2.2], 0.62, 0.78, 1.7);
  string(top, [9.0, Y + 3.0, 19.9], 0.85, 0.95, 1.9);
  string([9.2, Y + 2.72, 20.3], [-4.6, Y + 2.38, 27.4], 0.5, 1.15, 1.7);
  // A paper kite the January sky left behind on the railing.
  k.place([0.34, Y + 1.17, z0 + 0.2], -0.28, () => {
    const paper = [L(M.paper, [0.42, 0.02, 0.10], 0.3), L(M.paper, [0.05, 0.19, 0.30], 0.3)];
    for (const s of [0, 1]) k.sheet((u, v) => { const h = (1 - u) * 0.215; const a = (s ? 1 : -1) * u * 0.215; return [a, (v * 2 - 1) * h, 0.026 * Math.sin((a + 0.2) * 8) + 0.01 * v]; }, 6, 6, paper[s], { both: true, flip: !s });
    k.tube([[-0.21, 0.0, 0.0], [-0.12, 0.052, 0.012], [0, 0.075, 0.016], [0.12, 0.052, 0.012], [0.21, 0.0, 0.0]], 0.0022, L(M.wood, [0.4, 0.28, 0.14]), 4);
    k.pipe([0, -0.21, 0.01], [0, 0.21, 0.01], 0.002, L(M.wood, [0.4, 0.28, 0.14]), 4);
    k.sheet((u, v) => [(u - 0.5) * (0.02 + 0.08 * v), -0.2 - 0.12 * v, 0.02 * v], 2, 2, L(M.paper, [0.3, 0.2, 0.02], 0.1), { both: true });
  }, [0.16, 0, -0.42]);
  k.tube([[0.34, Y + 1.0, z0 + 0.2], [0.5, Y + 0.82, z0 + 0.24], [0.44, Y + 0.6, z0 + 0.2], [0.62, Y + 0.3, z0 + 0.26], [0.9, Y + 0.012, z0 + 0.5], [1.3, Y + 0.008, z0 + 0.72]], 0.0016, L(M.cloth, [0.5, 0.48, 0.45], 0.2), 4, false);

  /* Tea table: chai, jalebi, a laptop ---------------------------------------------------- */
  k.place([3.92, Y, 3.55], -0.18, () => {
    const legs = L(M.pipe, [0.12, 0.13, 0.15], 0.1);
    k.box([0, 0.715, 0], [0.72, 0.022, 0.46], L(M.steel, [0.36, 0.37, 0.39], 0.2), { cell: 0.06, bevel: 0.008 });
    for (const s of [-1, 1]) {
      k.pipe([s * 0.31, 0.705, -0.17], [s * 0.33, 0.01, 0.2], 0.011, legs, 7, 0.12);
      k.pipe([s * 0.31, 0.705, 0.17], [s * 0.33, 0.01, -0.2], 0.011, legs, 7, 0.12);
    }
    k.pipe([-0.32, 0.36, 0], [0.32, 0.36, 0], 0.008, legs, 6);
    // Yesterday's newspaper under the plate
    k.place([0.17, 0.7275, 0.04], 0.35, () => k.sheet((u, v) => [(u - 0.5) * 0.3, 0.0025 + 0.004 * Math.sin(u * 5) * v, (0.5 - v) * 0.24], 8, 6, L(M.paper, [0.5, 0.48, 0.42], 0.6), { size: [0.3, 0.24] }));
    k.place([0.18, 0.732, 0.05], 0, () => {
      k.turn([[0.001, 0.002], [0.062, 0.002], [0.086, 0.012], [0.092, 0.013], [0.092, 0.0165], [0.084, 0.0155], [0.06, 0.006], [0.001, 0.006]], L(M.steel, paint.steel, 0.4), 28);
      for (let j = 0; j < 4; j++) {
        const a = j * 1.75;
        const c: V3 = [Math.cos(a) * 0.034, 0.012 + j * 0.0045, Math.sin(a) * 0.034];
        k.place(c, a, () => k.tube(Array.from({ length: 46 }, (_, i) => { const t = i / 45; const w = t * Math.PI * 2 * 2.7; const r = 0.009 + 0.023 * t; return [Math.cos(w) * r + 0.0025 * Math.sin(w * 3), 0.003 * Math.sin(w * 2 + j), Math.sin(w) * r] as V3; }), 0.0036, L(M.syrup, [0.86, 0.30, 0.018], 0.2), 6));
      }
    });
    // Cutting chai in a ribbed glass, and an empty one
    const cup = (x: number, z: number, full: boolean) =>
      k.place([x, 0.727, z], 0, () => {
        k.turn([[0.001, 0.0], [0.024, 0.0], [0.025, 0.004], [0.03, 0.055], [0.035, 0.092], [0.0325, 0.092], [0.0275, 0.055], [0.0225, 0.008]], L(M.glass, [0.55, 0.6, 0.6], 0.8), 18);
        if (full) k.turn([[0.0222, 0.007], [0.0272, 0.055], [0.0296, 0.071], [0.0296, 0.071], [0.001, 0.0715]], L(M.tea, [0.36, 0.165, 0.065], 0.5), 16);
      });
    cup(0.02, 0.13, true);
    cup(-0.045, 0.165, false);
    // Laptop, lid towards the city, screen towards us
    k.place([-0.2, 0.727, -0.02], 0.12, () => {
      const shell = L(M.steel, [0.3, 0.31, 0.33], 0.7);
      k.box([0, 0.008, 0], [0.32, 0.015, 0.22], shell, { bevel: 0.004, cell: 0.08 });
      k.place([0, 0.014, -0.108], 0, () => {
        k.box([0, 0.108, 0], [0.32, 0.216, 0.006], shell, { bevel: 0.002, cell: 0.08 });
        k.sheet((u, v) => [(u - 0.5) * 0.304, 0.01 + v * 0.196, 0.0042], 6, 4, L(M.screen, [0.2, 0.75, 0.9], 0.3, 2.4), { size: [1, 1] });
      }, [-0.3, 0, 0]);
    });
  });
  lamps.push({ at: [3.7, Y + 0.86, 3.6], power: [0.05, 0.13, 0.16], r: 0.12, aim: [0.05, 0.1, 1], cone: [0.0, 0.6] });

  /* Plastic chair facing the view ------------------------------------------------------- */
  k.place([-0.42, Y, 3.7], 0.32, () => {
    const p = L(M.plastic, [0.60, 0.585, 0.54], 0.35);
    k.sheet((u, v) => [(u - 0.5) * (0.42 + 0.04 * v), 0.425 + 0.03 * v * v - 0.018 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v), 0.21 - v * 0.42 + 0], 12, 12, p, { both: true });
    // Backrest: slats between two uprights, curved round the sitter
    const back = (u: number, v: number): V3 => { const a = (u - 0.5) * 1.05; return [Math.sin(a) * 0.43, 0.43 + v * 0.41, 0.42 - 0.2 - Math.cos(a) * 0.0 + 0.012 + 0.09 * v - (1 - Math.cos(a)) * -0.22 * -1]; };
    for (let i = 0; i < 6; i++) {
      const a = 0.075 + i * 0.155;
      k.sheet((u, v) => back(a + u * 0.105, 0.06 + v * 0.78), 3, 8, p, { both: true });
    }
    k.sheet((u, v) => back(u, 0.82 + v * 0.18 - 0.05 * Math.pow(2 * u - 1, 4)), 14, 4, p, { both: true });
    k.sheet((u, v) => back(u, v * 0.08), 12, 2, p, { both: true });
    for (const s of [-1, 1]) {
      k.tube([[s * 0.225, 0.8, 0.255], [s * 0.262, 0.72, 0.19], [s * 0.272, 0.655, 0.06], [s * 0.268, 0.64, -0.08], [s * 0.255, 0.6, -0.16], [s * 0.235, 0.43, -0.185]], 0.0175, p, 8);
      for (const [z, dz] of [[-0.185, -0.055], [0.2, 0.075]]) k.sheet((u, v) => { const w = 0.032 - 0.012 * v; const a = (u - 0.5) * Math.PI; return [s * (0.2 + 0.035 * v) + s * Math.cos(a) * w * 0.6, 0.43 * (1 - v), z + dz * v + Math.sin(a) * w]; }, 5, 6, p, { both: true });
    }
  });

  /* Pots ------------------------------------------------------------------------------- */
  const pot = (x: number, z: number, s: number, tall: number, seed: number) => {
    k.place([x, Y, z], seed * 6, () => {
      k.turn([[0.001, 0.004], [0.62, 0.004], [0.66, 0.04], [0.92, 1.3], [0.92, 1.3], [1.02, 1.3], [1.03, 1.58], [1.03, 1.58], [0.92, 1.58], [0.88, 1.36], [0.001, 1.32]].map(([r, y]) => [r * 0.14 * s, y * 0.17 * s] as [number, number]), L(M.clay, [0.42, 0.155, 0.075], seed), 20);
      const r = seeded(Math.floor(seed * 1000));
      const leaf = L(M.leaf, [0.055, 0.15, 0.035], seed);
      for (let i = 0; i < 9; i++) {
        const a = r() * 6.28;
        const h = tall * (0.55 + r() * 0.5);
        const lean = 0.1 + r() * 0.22;
        const stem = (t: number): V3 => [Math.cos(a) * lean * t * t * s, 0.225 * s + h * t, Math.sin(a) * lean * t * t * s];
        k.tube([stem(0), stem(0.35), stem(0.7), stem(1)], 0.0035, L(M.leaf, [0.09, 0.12, 0.04], 0.2), 4, false);
        for (let j = 0; j < 9; j++) {
          const t = 0.2 + 0.8 * (j / 8);
          const b = a + j * 2.4 + r();
          const o = stem(t);
          const l = (0.075 + r() * 0.05) * s;
          const droop = 0.4 + r() * 0.7;
          k.sheet((u, v) => { const w = Math.sin(Math.PI * Math.pow(v, 0.8)) * 0.34 * l * (u - 0.5) * 2; const f = v * l; return [o[0] + Math.cos(b) * f - Math.sin(b) * w, o[1] + f * 0.45 - droop * f * f * 6 + Math.abs(u - 0.5) * 0.012, o[2] + Math.sin(b) * f + Math.cos(b) * w]; }, 2, 3, leaf, { both: true });
        }
      }
    });
  };
  pot(7.35, 2.1, 1.15, 0.42, 0.31);
  pot(4.16, 2.02, 0.85, 0.3, 0.62);
  pot(-2.55, 1.98, 1.0, 0.34, 0.87);
  pot(-3.02, 2.06, 0.8, 0.24, 0.44);

  /* Water tanks on their brick stand ------------------------------------------------------ */
  const tank = (x: number, y: number, z: number, r: number, h: number) =>
    k.place([x, y, z], rnd() * 6, () => {
      const prof: [number, number][] = [[0.001, 0], [r * 0.97, 0], [r, 0.03]];
      const ribs = 5;
      for (let i = 0; i < ribs; i++) {
        const a = 0.06 + ((h * 0.78 - 0.06) * i) / ribs;
        const b = 0.06 + ((h * 0.78 - 0.06) * (i + 1)) / ribs;
        prof.push([r, a], [r, b - 0.05], [r * 0.965, b - 0.035], [r * 0.965, b - 0.015]);
      }
      prof.push([r, h * 0.79], [r * 0.93, h * 0.86], [r * 0.6, h * 0.95], [r * 0.34, h * 0.975], [r * 0.34, h * 0.975], [r * 0.35, h * 1.03], [r * 0.3, h * 1.055], [0.001, h * 1.06]);
      k.turn(prof, L(M.tank, paint.black, rnd()), 30);
    });
  k.box([-12.6, Y + 1.72, 14.6], [3.6, 0.14, 1.9], L(M.concrete, [0.3, 0.29, 0.28], 0.25), { cell: 0.3, bevel: 0.015 });
  for (const x of [-14.1, -11.1]) k.box([x, Y + 0.83, 14.6], [0.36, 1.65, 1.7], L(M.brick, paint.brick, rnd()), { cell: 0.3, bevel: 0.012 });
  tank(-13.45, Y + 1.79, 14.6, 0.74, 1.62);
  tank(-11.75, Y + 1.79, 14.6, 0.74, 1.62);
  const pvc = L(M.plastic, [0.58, 0.58, 0.55], 0.9);
  k.tube([[-11.75, Y + 1.95, 13.8], [-11.75, Y + 1.9, 13.55], [-11.72, Y + 1.72, 13.5], [-11.7, Y + 0.9, 13.5], [-11.7, Y + 0.14, 13.5], [-11.6, Y + 0.06, 13.42], [-11.2, Y + 0.05, 13.2], [-9.4, Y + 0.05, 13.2], [-9.2, Y + 0.05, 13.4], [-9.2, Y + 0.05, 20]], 0.026, pvc, 8);
  k.tube([[-13.45, Y + 1.95, 13.8], [-13.45, Y + 1.9, 13.55], [-13.45, Y + 1.2, 13.5], [-13.45, Y + 0.7, 13.5], [-13.2, Y + 0.66, 13.45], [-12.0, Y + 0.66, 13.45], [-11.7, Y + 0.68, 13.5]], 0.021, pvc, 8);

  k.box([-12.6, Y + 1.6, 13.62], [1.24, 0.05, 0.06], L(M.plastic, paint.white, 0.5));
  k.pipe([-13.18, Y + 1.55, 13.58], [-12.02, Y + 1.55, 13.58], 0.014, L(M.lamp, [0.82, 0.95, 1.06], 0.5, 26), 8, 0.2);
  for (const x of [-13.0, -12.6, -12.2]) lamps.push({ at: [x, Y + 1.53, 13.56], power: [0.82 * 1.3, 0.95 * 1.3, 1.06 * 1.3], r: 0.16 });

  /* Stair cabin --------------------------------------------------------------------------- */
  const cab = { x: 11.6, z: 23.2, w: 5.2, d: 5.6, h: 2.6 };
  k.box([cab.x, Y + cab.h / 2, cab.z], [cab.w, cab.h, cab.d], L(M.plaster, paint.cream, 0.33), { cell: 0.32, bevel: 0.02, skip: "-y" });
  k.box([cab.x, Y + cab.h + 0.07, cab.z - 0.15], [cab.w + 0.5, 0.14, cab.d + 0.7], L(M.concrete, [0.3, 0.29, 0.28], 0.5), { cell: 0.35, bevel: 0.015 });
  const cz = cab.z - cab.d / 2;
  k.box([10.7, Y + 1.03, cz - 0.012], [0.96, 2.06, 0.05], L(M.plastic, paint.blue, 0.12), { cell: 0.2, bevel: 0.01 });
  for (const s of [-1, 1]) for (const y of [0.35, 1.0, 1.62]) k.box([10.7 + s * 0.22, Y + y + 0.05, cz - 0.045], [0.36, 0.5, 0.018], L(M.plastic, [0.05, 0.17, 0.26], 0.2), { bevel: 0.006 });
  k.box([10.7, Y + 2.1, cz - 0.02], [1.12, 0.08, 0.08], L(M.wood, [0.16, 0.09, 0.045], 0.3));
  // Tube light over the door
  k.box([10.7, Y + 2.33, cz - 0.05], [1.24, 0.05, 0.07], L(M.plastic, paint.white, 0.5));
  k.pipe([10.12, Y + 2.33, cz - 0.1], [11.28, Y + 2.33, cz - 0.1], 0.014, L(M.lamp, [0.82, 0.95, 1.06], 0.5, 26), 8, 0.2);
  for (const x of [10.3, 10.7, 11.1]) lamps.push({ at: [x, Y + 2.33, cz - 0.12], power: [0.82 * 1.5, 0.95 * 1.5, 1.06 * 1.5], r: 0.16 });
  tank(12.4, Y + cab.h + 0.14, 24.1, 0.66, 1.45);
  k.pipe([9.05, Y, cz + 0.6], [9.05, Y + 3.1, cz + 0.6], 0.02, gi, 7);
  k.pipe([9.05, Y, cz + 1.0], [9.05, Y + 3.1, cz + 1.0], 0.02, gi, 7);
  for (let y = 0.3; y < 3; y += 0.3) k.pipe([9.05, Y + y, cz + 0.6], [9.05, Y + y, cz + 1.0], 0.013, gi, 6);
  // Slogan-less, just a rubbed-out cricket stump drawn on the wall in chalk (three lines, two bails).
  for (const s of [-0.11, 0, 0.11]) k.box([12.9 + s, Y + 0.42, cz - 0.004], [0.014, 0.7, 0.004], L(M.paper, [0.6, 0.6, 0.58], 0.2), { bevel: 0.0005 });
  k.box([12.9, Y + 0.785, cz - 0.004], [0.25, 0.013, 0.004], L(M.paper, [0.6, 0.6, 0.58], 0.2), { bevel: 0.0005 });

  /* Air-conditioners on the right parapet, a dish, cables --------------------------------- */
  const ac = (x: number, z: number, ry: number, seed: number) =>
    k.place([x, Y, z], ry, () => {
      const body = L(M.plastic, [0.52, 0.51, 0.47], seed);
      k.box([0, 0.48, 0], [0.84, 0.6, 0.3], body, { cell: 0.12, bevel: 0.016 });
      for (const s of [-0.32, 0.32]) k.box([s, 0.09, 0], [0.05, 0.18, 0.34], L(M.pipe, [0.2, 0.2, 0.21], 0.4));
      k.place([-0.13, 0.48, 0.151], 0, () => {
        k.place([0, 0, 0], 0, () => k.turn([[0.001, 0.0], [0.235, 0.0], [0.235, 0.0], [0.24, 0.014], [0.255, 0.014], [0.262, 0.0]], L(M.rubber, [0.02, 0.02, 0.022]), 28), [Math.PI / 2, 0, 0]);
        for (let i = 1; i < 5; i++) k.tube(Array.from({ length: 29 }, (_, j) => { const a = (j / 28) * 6.2832; return [Math.cos(a) * 0.052 * i, Math.sin(a) * 0.052 * i, 0.018] as V3; }), 0.0024, L(M.pipe, [0.3, 0.3, 0.3], 0.1), 4, false);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; k.pipe([0, 0, 0.02], [Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.02], 0.0024, L(M.pipe, [0.3, 0.3, 0.3], 0.1), 4, 0.3); }
      });
    });
  ac(15.9, 7.4, -Math.PI / 2, 0.21);
  ac(15.9, 8.8, -Math.PI / 2, 0.52);
  ac(15.9, 10.6, -Math.PI / 2, 0.77);
  ac(-15.9, 8.2, Math.PI / 2, 0.41);
  k.place([14.9, Y, 4.6], 2.2, () => {
    k.pipe([0, 0, 0], [0, 0.72, 0], 0.024, gi, 8);
    k.box([0, 0.01, 0], [0.3, 0.02, 0.3], gi);
    k.place([0, 0.86, 0.02], 0, () => {
      k.place([0, 0, 0], 0, () => k.turn(Array.from({ length: 8 }, (_, i) => { const r = 0.004 + (0.33 * i) / 7; return [r, r * r * 0.85] as [number, number]; }), L(M.plastic, [0.36, 0.37, 0.38], 0.6), 26), [1.0, 0, 0]);
      k.place([0, 0.002, -0.004], 0, () => k.turn(Array.from({ length: 8 }, (_, i) => { const r = 0.33 - (0.326 * i) / 7; return [r, r * r * 0.85 - 0.004] as [number, number]; }), L(M.plastic, [0.3, 0.31, 0.32], 0.6), 26), [1.0, 0, 0]);
      k.tube([[0, -0.2, 0.1], [0, -0.05, 0.36], [0, 0.17, 0.44]], 0.009, gi, 6);
      k.box([0, 0.19, 0.43], [0.05, 0.05, 0.09], L(M.rubber, [0.05, 0.05, 0.05]));
    });
  });
  k.tube(Array.from({ length: 24 }, (_, i) => { const t = i / 23; return [14.9 - t * 5.6 + 0.12 * Math.sin(t * 9), Y + 0.008, 4.8 + t * 15.4 + 0.25 * Math.sin(t * 6)] as V3; }), 0.007, L(M.rubber, paint.black), 5);
  k.tube(Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [4.62 + t * 4.6 + 0.2 * Math.sin(t * 7), Y + 0.008, 2.6 + t * 17.6 + 0.22 * Math.sin(t * 5 + 1)] as V3; }), 0.006, L(M.rubber, [0.16, 0.05, 0.015]), 5);

  /* Washing line ---------------------------------------------------------------------------- */
  const wl = { a: [8.95, Y + 2.35, 24.6] as V3, b: [-4.6, Y + 2.25, 27.4] as V3 };
  k.pipe([wl.b[0], Y, wl.b[2]], [wl.b[0], Y + 2.4, wl.b[2]], 0.028, gi, 8);
  const onLine = (t: number): V3 => [wl.a[0] + (wl.b[0] - wl.a[0]) * t, wl.a[1] + (wl.b[1] - wl.a[1]) * t - 0.22 * 4 * t * (1 - t), wl.a[2] + (wl.b[2] - wl.a[2]) * t];
  k.tube(Array.from({ length: 25 }, (_, i) => onLine(i / 24)), 0.004, L(M.rubber, [0.05, 0.12, 0.3]), 4);
  const washing = (t: number, w: number, h: number, c: V3, seed: number) => {
    const span = 13.9;
    k.sheet((u, v) => { const p = onLine(t + (u * w) / span); const f = 0.035 * Math.sin(u * 17 + seed * 20) * (0.25 + v) + 0.05 * Math.sin(u * 5 + seed * 9) * v; return [p[0], p[1] - v * h, p[2] + f + 0.06 * v * v]; }, 22, 12, L(M.cloth, c, seed), { both: true, size: [w, h] });
  };
  washing(0.1, 1.9, 1.5, [0.42, 0.1, 0.13], 0.2);
  washing(0.29, 0.62, 0.78, [0.5, 0.49, 0.45], 0.4);
  washing(0.36, 0.6, 0.72, [0.04, 0.1, 0.22], 0.6);
  washing(0.45, 0.55, 0.95, [0.07, 0.075, 0.09], 0.7);
  washing(0.56, 2.1, 1.35, [0.52, 0.3, 0.05], 0.9);
  washing(0.77, 0.5, 0.8, [0.1, 0.24, 0.17], 0.5);

  /* Charpai --------------------------------------------------------------------------------- */
  k.place([-7.6, Y, 10.4], 0.42, () => {
    const wood = L(M.wood, [0.2, 0.1, 0.045], 0.4);
    for (const x of [-0.93, 0.93]) for (const z of [-0.45, 0.45]) k.place([x, 0, z], 0, () => k.turn([[0.001, 0], [0.026, 0], [0.034, 0.06], [0.024, 0.11], [0.038, 0.2], [0.03, 0.3], [0.042, 0.38], [0.042, 0.47], [0.03, 0.5], [0.001, 0.505]], wood, 12));
    for (const z of [-0.45, 0.45]) k.pipe([-0.93, 0.42, z], [0.93, 0.42, z], 0.026, wood, 8, 0.3);
    for (const x of [-0.93, 0.93]) k.pipe([x, 0.42, -0.45], [x, 0.42, 0.45], 0.026, wood, 8, 0.3);
    k.sheet((u, v) => [(u - 0.5) * 1.84, 0.435 - 0.07 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v), (0.5 - v) * 0.88], 16, 10, L(M.weave, [0.42, 0.34, 0.2], 0.2), { both: true, size: [1.84, 0.88] });
  });

  /* Odds and ends --------------------------------------------------------------------------- */
  for (const [x, z, r] of [[13.6, 19.4, 0.3], [13.95, 19.35, 1.1], [13.75, 19.75, 0.2]]) k.place([x, Y, z], r, () => k.box([0, 0.035, 0], [0.22, 0.07, 0.105], L(M.brick, paint.brick, x % 1), { bevel: 0.005 }));
  k.place([14.0, Y, 21.6], 0, () => k.sheet((u, v) => [0.02 + v * 0.42, v * 1.75, (u - 0.5) * 1.15], 5, 8, L(M.wood, [0.26, 0.16, 0.08], 0.7), { both: true, size: [1.15, 1.8] }), [0, 0, 0.0]);
  k.place([-10.2, Y, 13.0], 0, () => k.turn([[0.001, 0.004], [0.11, 0.004], [0.145, 0.26], [0.152, 0.262], [0.145, 0.27], [0.138, 0.262], [0.105, 0.02], [0.001, 0.018]], L(M.plastic, [0.02, 0.09, 0.3], 0.3), 20));
  k.tube([[-10.34, Y + 0.262, 13.0], [-10.3, Y + 0.38, 13.0], [-10.2, Y + 0.42, 13.0], [-10.1, Y + 0.38, 13.0], [-10.06, Y + 0.262, 13.0]], 0.0035, gi, 5);

  return { deck: floor, props: k, lamps };
}
