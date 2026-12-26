import { seeded } from "../../../shared/three/random";
import { Kit, M, type Look, type V3 } from "../roof/kit";
import type { Lamp } from "../roof/plan";
import { FOODS } from "../screens/wordlist";
import { PALACE } from "../world";

/**
 * Rajwada, the old Holkar palace in the middle of Indore, and the night market in front of it.
 * Seven storeys over the gate: three of dark stone, four of plaster and painted wood, with long
 * low wings around a court. Metres; x along the front, y up, z towards the viewer.
 */
const L = (m: number, c: V3, seed = 0, e = 0): Look => ({ m, c, seed, e });
/** Extra materials, on top of the rooftop's (see material.ts next door). */
export const P = { ...M, bulbs: 21, lattice: 22, folk: 23, window: 24, board: 25 } as const;

const tint = {
  stone: [0.17, 0.155, 0.14] as V3,
  cream: [0.64, 0.54, 0.38] as V3,
  pale: [0.7, 0.65, 0.55] as V3,
  maroon: [0.23, 0.045, 0.032] as V3,
  wood: [0.17, 0.085, 0.045] as V3,
  dark: [0.05, 0.04, 0.036] as V3,
  steel: [0.3, 0.3, 0.31] as V3,
};
const stone = (s = 0) => L(P.concrete, tint.stone, s);
const cream = (s = 0) => L(P.plaster, tint.cream, s);
const pale = L(P.plaster, tint.pale, 0.4);
const maroon = L(P.wood, tint.maroon, 0.3);
const AMBER: V3 = [1.0, 0.6, 0.26];
const BULB: V3 = [1.0, 0.66, 0.34];
const ROSE: V3 = [1.0, 0.2, 0.46];

export function buildPalace() {
  const k = new Kit();
  const floor = new Kit();
  const lamps: Lamp[] = [];
  /** How much of the model is Rajwada itself. */
  let house = 0;
  /** Where something is frying. */
  const steam: V3[] = [];
  const rnd = seeded(1766); // the year the palace was begun, near enough
  const lamp = (at: V3, c: V3, power: number, r = 0.2, aim?: V3, cone?: [number, number]) => lamps.push({ at: [at[0] + PALACE.x, at[1], at[2] + PALACE.front.z], power: [c[0] * power, c[1] * power, c[2] * power], r, aim, cone });

  const panel = (x0: number, x1: number, y0: number, y1: number, z: number, look: Look, cell = 1.1) =>
    k.sheet((u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z], Math.max(1, Math.ceil((x1 - x0) / cell)), Math.max(1, Math.ceil((y1 - y0) / cell)), look, { size: [x1 - x0, y1 - y0] });

  interface Opening {
    /** Half the opening, height of its straight part, height of the arch, number of cusps. */
    a: number;
    spring: number;
    rise: number;
    cusps?: number;
    sill?: number;
    depth?: number;
    wall: Look;
    /** What closes it at the back; null leaves it open to a gallery. */
    back?: Look | null;
    frame?: Look;
  }
  /** One bay of wall with a cusped arch in it, seen from the front; x is its middle. */
  function bay(x: number, y: number, z: number, w: number, h: number, o: Opening) {
    const { a, spring, rise, sill = 0, depth = 0.5, wall } = o;
    // Small ones are a handful of pixels: a plain pointed arch will do
    const cusps = a < 0.95 ? 1 : (o.cusps ?? 5);
    const n = a < 0.5 ? 4 : a < 0.95 ? 6 : cusps * 3;
    const curve = Array.from({ length: n + 1 }, (_, i) => {
      const t = Math.PI * (1 - i / n);
      const s = Math.sin(t);
      const bite = cusps > 1 ? 1 - 0.17 * (1 - Math.abs(Math.sin(t * cusps))) * (s > 0.02 ? 1 : 0) : 1;
      return [Math.cos(t) * a, sill + spring + rise * (Math.pow(s, 0.85) * bite + 0.16 * Math.pow(s, 10))] as [number, number];
    });
    if (w / 2 - a > 0.02) {
      panel(x - w / 2, x - a, y, y + h, z, wall);
      panel(x + a, x + w / 2, y, y + h, z, wall);
    }
    if (sill > 0) panel(x - a, x + a, y, y + sill, z, wall);
    const along = (list: [number, number][], u: number): [number, number] => {
      const q = Math.min(list.length - 1.0001, Math.max(0, u * (list.length - 1)));
      const i = Math.floor(q);
      const f = q - i;
      return [list[i][0] + (list[i + 1][0] - list[i][0]) * f, list[i][1] + (list[i + 1][1] - list[i][1]) * f];
    };
    k.sheet((u, v) => { const p = along(curve, u); return [x + p[0], y + p[1] + (h - p[1]) * v, z]; }, n, h - spring - sill > 2.4 ? 2 : 1, wall, { size: [2 * a, h - spring] });
    const edge: [number, number][] = [[-a, sill], [-a, sill + spring * 0.5], ...curve, [a, sill + spring * 0.5], [a, sill]];
    k.sheet((u, v) => { const p = along(edge, u); return [x + p[0], y + p[1], z - depth * v]; }, edge.length - 1, 1, o.frame ?? wall, { size: [spring * 2 + rise * 2, depth], flip: true });
    if (sill > 0) k.sheet((u, v) => [x - a + 2 * a * u, y + sill, z - depth * v], 1, 1, o.frame ?? wall, { size: [2 * a, depth] });
    if (o.back) panel(x - a, x + a, y + sill, y + sill + spring + rise * 1.2, z - depth, o.back, 2);
    if (o.frame && a > 0.6) {
      // A painted moulding standing proud of the wall
      const g = 0.16;
      const out = edge.map(([px, py]) => [px * (1 + g / a), py > sill + spring ? sill + spring + (py - sill - spring) * (1 + g / rise) + g * 0.4 : py] as [number, number]);
      k.sheet((u, v) => { const p = along(edge, u); const q = along(out, u); return [x + q[0] + (p[0] - q[0]) * v, y + q[1] + (p[1] - q[1]) * v, z + 0.09]; }, edge.length - 1, 1, o.frame, { size: [6, g], flip: true });
    }
  }
  /** Sloping stone eave on brackets. */
  function eave(x0: number, x1: number, y: number, z: number, out: number, look = pale, gap = 1.5) {
    const n = Math.ceil((x1 - x0) / 1.8);
    k.sheet((u, v) => [x0 + (x1 - x0) * u, y - out * 0.34 * (1 - v), z + out * (1 - v)], n, 1, look, { size: [x1 - x0, out] });
    k.sheet((u, v) => [x0 + (x1 - x0) * u, y - 0.14 - out * 0.34 * v, z + out * v], n, 1, look, { size: [x1 - x0, out], flip: false });
    k.sheet((u, v) => [x0 + (x1 - x0) * u, y - out * 0.34 - 0.14 + 0.14 * v, z + out], n, 1, look, { size: [x1 - x0, 0.14] });
    for (let x = x0 + gap / 2; x < x1; x += gap) k.block([x, y - 0.42, z + out * 0.3], [0.17, 0.5, out * 0.6], look, "+y-z");
  }
  /** Pointed battlements. */
  function merlons(x0: number, x1: number, y: number, z: number, look: Look, w = 0.95, h = 1.05) {
    const n = Math.round((x1 - x0) / w);
    const s = (x1 - x0) / n;
    panel(x0, x1, y, y + 0.55, z, look, 1.6);
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * s;
      k.sheet((u, v) => [c + (u - 0.5) * s * 0.8 * (1 - 0.92 * v * v), y + 0.55 + h * 0.62 * v, z], 1, 2, look, { size: [s, h] });
    }
  }
  /** A line of small bulbs, as strung along every edge for a festival. */
  const string = (a: V3, b: V3, e = 7) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const up = Math.abs(b[1] - a[1]) > len * 0.7;
    k.sheet((u, v) => [a[0] + (b[0] - a[0]) * u + (up ? (0.5 - v) * 0.2 : 0), a[1] + (b[1] - a[1]) * u + (up ? 0 : (v - 0.5) * 0.2), a[2] + (b[2] - a[2]) * u + 0.05], Math.max(1, Math.ceil(len / 6)), 1, L(P.bulbs, BULB, rnd(), e), { size: [len, 0.2] });
  };
  const rail = (x0: number, x1: number, y: number, z: number, look = maroon, h = 0.95) => {
    k.sheet((u, v) => [x0 + (x1 - x0) * u, y + h * v, z], Math.ceil((x1 - x0) / 1.6), 1, L(P.lattice, look.c, 0.2), { size: [x1 - x0, h] });
    k.block([(x0 + x1) / 2, y + h, z], [x1 - x0, 0.1, 0.16], look);
  };
  const dome = (at: V3, r: number, look: Look, posts = 8, tall = 2.2) =>
    k.place(at, 0, () => {
      for (let i = 0; i < posts; i++) {
        const t = (i / posts) * Math.PI * 2;
        k.block([Math.cos(t) * r * 0.82, tall / 2, Math.sin(t) * r * 0.82], [0.24, tall, 0.24], look, "+y-y");
      }
      k.turn([[r * 0.9, 0], [r * 0.95, 0.15]], look, 12);
      k.turn([[r * 1.45, tall - 0.12], [r * 1.0, tall + 0.18], [r * 1.0, tall + 0.18], [r * 0.98, tall + 0.4], [r * 1.02, tall + r * 0.5], [r * 0.86, tall + r * 0.98], [r * 0.5, tall + r * 1.35], [r * 0.16, tall + r * 1.55], [0.06, tall + r * 1.62], [0.06, tall + r * 1.62], [0.1, tall + r * 1.72], [0.02, tall + r * 2.1]], look, 12);
      k.turn([[r * 0.95, tall - 0.1], [r * 1.45, tall - 0.14]], look, 12);
    });
  /** A wooden bay window hanging on the wall. */
  function jharokha(x: number, y: number, z: number, w = 2.3, h = 2.7) {
    const d = 0.95;
    k.block([x, y - 0.12, z + d / 2], [w + 0.3, 0.22, d + 0.2], pale, "-z");
    for (const s of [-0.7, 0, 0.7]) k.block([x + s * w * 0.5, y - 0.5, z + d * 0.3], [0.15, 0.6, d * 0.55], pale, "-z+y");
    const b = w / 3;
    for (let i = -1; i <= 1; i++) bay(x + i * b, y, z + d, b, h, { a: b * 0.36, spring: 0.95, rise: 0.4, cusps: 3, sill: 0.85, depth: 0.12, wall: maroon, back: L(P.window, [0.9, 0.55, 0.25], rnd(), 1) });
    for (const s of [-1, 1]) k.place([x + (s * w) / 2, y, z + d / 2], (s * Math.PI) / 2, () => bay(0, 0, 0, d, h, { a: 0.24, spring: 0.95, rise: 0.35, cusps: 1, sill: 0.85, depth: 0.1, wall: maroon, back: L(P.window, [0.9, 0.55, 0.25], rnd(), 1) }));
    // Bent roof, drooping at both ends
    k.sheet((u, v) => { const q = (u - 0.5) * 2; return [x + q * (w / 2 + 0.35), y + h + 0.75 * (1 - q * q) * (0.55 + 0.45 * v) + 0.12 - 0.35 * (1 - v), z + (d + 0.4) * (1 - v)]; }, 6, 1, pale, { size: [w, d] });
  }

  k.place([PALACE.x, 0, PALACE.front.z], 0, () => {
    /* The gate tower -------------------------------------------------------------------- */
    const W = 9;
    const Z = 3;
    const s1 = 4.2;
    const top = 3 * s1;
    const s2 = 3.5;
    bay(0, 0, Z, 8, 2 * s1, { a: 2.55, spring: 4.1, rise: 2.7, cusps: 7, depth: 2.4, wall: stone(), back: L(P.wood, tint.wood, 0.9), frame: pale });
    // The great doors: bands and studs, one leaf standing open on the lit passage
    k.box([-1.15, 2.6, Z - 2.05], [2.2, 5.2, 0.16], L(P.wood, [0.2, 0.1, 0.05], 0.7), { cell: 0.9, bevel: 0.03 });
    k.place([2.45, 2.6, Z - 1.5], -1.15, () => k.box([-1.05, 0, 0], [2.1, 5.2, 0.16], L(P.wood, [0.2, 0.1, 0.05], 0.7), { cell: 0.9, bevel: 0.03 }));
        lamp([0, 5.7, Z - 1.0], AMBER, 15, 0.15);
    k.ball([0, 5.7, Z - 1.0], 0.22, L(P.lamp, BULB, 0, 26), 8);
    k.pipe([0, 5.9, Z - 1.0], [0, 6.9, Z - 1.0], 0.02, L(P.pipe, tint.steel), 5, 2);
    for (const s of [-1, 1]) {
      for (const y of [0, s1]) bay(s * 6.5, y, Z, 5, s1, { a: 0.72, spring: 1.0, rise: 0.75, cusps: 3, sill: 1.35, depth: 0.45, wall: stone(0.2), back: L(P.window, [0.8, 0.5, 0.25], rnd(), y ? 1 : 0), frame: pale });
      // Stone pilasters climbing the front
      for (const x of [4.0, 8.75]) k.box([s * x, top / 2, Z + 0.12], [0.55, top, 0.4], stone(0.5), { cell: 1.6, bevel: 0.05, skip: "-z" });
    }
    for (let i = -2; i <= 2; i++) bay(i * 3.6, 2 * s1, Z, 3.6, s1, { a: 0.8, spring: 1.25, rise: 0.8, cusps: 5, sill: 1.05, depth: 0.5, wall: stone(0.3), back: L(P.window, [0.95, 0.58, 0.28], rnd(), 1), frame: pale });
    eave(-W - 0.2, W + 0.2, 2 * s1 + 0.1, Z, 0.8, stone(0.6), 1.8);
    eave(-W - 0.3, W + 0.3, top + 0.12, Z, 1.15);

    // Fourth storey: the balcony with its seven small arches, a bay window either side
    const gallery = (y: number, n: number, w: number, a: number, o: { z?: number; look?: Look; cusps?: number; lit?: V3; power?: number; h?: number }) => {
      const z = o.z ?? Z;
      const h = o.h ?? s2;
      const x0 = (-n * w) / 2;
      for (let i = 0; i < n; i++) bay(x0 + (i + 0.5) * w, y, z, w, h, { a, spring: h * 0.5, rise: h * 0.24, cusps: o.cusps ?? 5, depth: 0.32, wall: o.look ?? cream(), back: null });
      panel(x0, -x0, y, y + h, z - 2.1, cream(0.6), 1.2);
      k.sheet((u, v) => [x0 - 2 * x0 * u, y + 0.02, z - 2.1 * v], n * 2, 1, pale, { size: [-2 * x0, 2.1] });
      k.sheet((u, v) => [x0 - 2 * x0 * u, y + h - 0.06, z - 2.1 + 2.1 * v], n * 2, 1, pale, { size: [-2 * x0, 2.1] });
      // Doors at the back, some open on a lit room
      for (let i = 0; i < n; i++) if (rnd() < 0.62) panel(x0 + (i + 0.28) * w, x0 + (i + 0.72) * w, y, y + h * 0.66, z - 2.04, rnd() < 0.6 ? L(P.window, [1, 0.6, 0.3], rnd(), 1) : maroon, 2);
      rail(x0, -x0, y + 0.02, z - 0.1);
      const m = Math.max(2, Math.round(n / 2));
      for (let i = 0; i < m; i++) lamp([x0 + ((i + 0.5) * -2 * x0) / m, y + h - 0.5, z - 1.15], o.lit ?? AMBER, o.power ?? 3.4, 0.15);
    };
    const flank = (y: number, x0: number, x1: number, look = cream(0.2)) => { panel(-x1, -x0, y, y + s2, Z, look); panel(x0, x1, y, y + s2, Z, look); };
    const y4 = top;
    k.box([0, y4 + 0.12, Z + 0.7], [13.4, 0.3, 1.7], pale, { cell: 1.4, bevel: 0.04 });
    for (let x = -6; x <= 6.01; x += 1.5) k.block([x, y4 - 0.35, Z + 0.55], [0.2, 0.75, 1.1], pale, "+y-z");
    gallery(y4 + 0.25, 7, 1.82, 0.66, { z: Z + 1.35, h: s2 - 0.25, look: pale, power: 4 });
    for (const s of [-1, 1]) k.place([s * 6.37, y4 + 0.25, Z + 0.68], (s * Math.PI) / 2, () => bay(0, 0, 0, 1.36, s2 - 0.25, { a: 0.42, spring: 1.5, rise: 0.6, cusps: 3, depth: 0.2, wall: pale, back: null }));
    flank(y4, 6.4, W);
    eave(-6.7, 6.7, y4 + s2 + 0.1, Z + 1.35, 0.9);
    // Fifth and sixth: wooden galleries
    const y5 = y4 + s2;
    const y6 = y5 + s2;
    const y7 = y6 + s2;
    gallery(y5, 5, 2.5, 0.98, { cusps: 5, look: cream(0.3) });
    gallery(y6, 5, 2.5, 0.98, { cusps: 5, look: cream(0.7) });
    for (const y of [y5, y6]) {
      flank(y, 6.25, W);
      eave(-W - 0.2, W + 0.2, y + 0.08, Z, 0.75, maroon, 2.2);
      for (const s of [-1, 1]) jharokha(s * 7.65, y + 0.35, Z);
      for (let i = 0; i <= 5; i++) k.block([-6.25 + i * 2.5, y + s2 / 2, Z + 0.1], [0.22, s2, 0.22], maroon, "+y-y-z");
    }
    for (const s of [-1, 1]) jharokha(s * 7.7, y4 + 0.3, Z);
    // Seventh: an open arcade under the main cornice
    gallery(y7, 9, 2, 0.74, { cusps: 5, look: pale, lit: [1.0, 0.45, 0.3], power: 4.2 });
    eave(-W - 0.2, W + 0.2, y7 + 0.08, Z, 0.8, maroon, 2);
    const y8 = y7 + s2;
    eave(-W - 0.4, W + 0.4, y8 + 0.15, Z, 1.35, pale, 1.2);
    merlons(-W, W, y8 + 0.1, Z, cream(0.1));
    k.sheet((u, v) => [-W + 2 * W * u, y8 + 0.1, Z - 12 * v], 10, 7, pale, { size: [18, 12] });
    // Sides and back of the tower
    for (const s of [-1, 1])
      k.place([s * W, 0, Z - 6], (s * Math.PI) / 2, () => {
        panel(-6, 6, 0, top, 0, stone(0.4), 2);
        for (let f = 0; f < 4; f++) for (let i = -1; i <= 1; i++) bay(i * 4, top + f * s2, 0, 4, s2, { a: 0.7, spring: 1.0, rise: 0.6, cusps: 3, sill: 0.9, depth: 0.35, wall: cream(0.2 + f * 0.1), back: L(P.window, [0.95, 0.58, 0.28], rnd(), 1), frame: maroon });
        eave(-6, 6, y8 + 0.15, 0, 1.2, pale, 1.5);
        merlons(-6, 6, y8 + 0.1, 0, cream(0.3));
      });
    k.place([0, 0, Z - 12], Math.PI, () => { panel(-W, W, 12, y8, 0, cream(0.5), 2); merlons(-W, W, y8 + 0.1, 0, cream(0.3)); });
    // The pavilion on the roof, its bent roof, two small domes, the mast
    const yr = y8 + 0.1;
    for (let i = -1; i <= 1; i++) bay(i * 2.7, yr, Z - 2, 2.7, 3.5, { a: 0.95, spring: 1.75, rise: 0.85, cusps: 5, depth: 0.3, wall: pale, back: null });
    for (const s of [-1, 1]) k.place([s * 4.05, yr, Z - 4.4], (s * Math.PI) / 2, () => { for (const x of [-1.2, 1.2]) bay(x, 0, 0, 2.4, 3.5, { a: 0.85, spring: 1.75, rise: 0.85, cusps: 5, depth: 0.3, wall: pale, back: null }); });
    panel(-4.05, 4.05, yr, yr + 3.5, Z - 6.8, cream(0.2));
    k.sheet((u, v) => { const x = (u - 0.5) * 2; const z = (v - 0.5) * 2; return [x * 5.1, yr + 3.3 + 2.5 * (1 - x * x) * (1 - 0.72 * z * z) + 0.35 * (1 - z * z) - 0.35 * x * x, Z - 4.4 - z * 3.4]; }, 16, 10, L(P.plaster, [0.6, 0.42, 0.3], 0.5), { size: [10, 7] });
    for (const x of [-2.4, 0, 2.4]) k.turnAt([x, yr + 5.6 - Math.abs(x) * 0.28, Z - 4.4], [[0.1, 0], [0.24, 0.25], [0.08, 0.5], [0.16, 0.72], [0.015, 1.25]], L(P.steel, [0.7, 0.5, 0.2], 0.1), 7);
    k.pipe([0, yr + 6.4, Z - 4.4], [0, 40.5, Z - 4.4], 0.06, L(P.steel, tint.steel), 6, 3);
    lamp([0, yr + 2.7, Z - 4.4], ROSE, 16, 0.3);
    lamp([-2.6, yr + 0.4, Z - 0.9], ROSE, 9, 0.2);
    lamp([2.6, yr + 0.4, Z - 0.9], ROSE, 9, 0.2);
    for (const s of [-1, 1]) lamp([s * 9.2, yr + 1.6, Z + 0.4], ROSE, 90, 0.4, [-s * 0.78, 0.5, -0.38], [0.3, 0.8]);
    for (const s of [-1, 1]) {
      dome([s * 7.1, yr, Z - 2.1], 1.25, pale, 6, 2.1);
      lamp([s * 7.1, yr + 0.5, Z - 2.1], AMBER, 5, 0.2);
    }

    /* Bastions -------------------------------------------------------------------------- */
    for (const s of [-1, 1])
      k.place([s * 11.7, 0, 1.0], Math.PI / 16, () => {
        const r = 3.05;
        const wall = (y0: number, y1: number, r0: number, r1: number, look: Look) => {
          const n = Math.ceil((y1 - y0) / 1.4);
          k.turn(Array.from({ length: n + 1 }, (_, i) => [r0 + ((r1 - r0) * i) / n, y0 + ((y1 - y0) * i) / n] as [number, number]), look, 16);
        };
        wall(0, 0.9, r + 0.35, r + 0.2, stone(0.8));
        wall(0.9, top, r + 0.12, r, stone(0.1));
        k.turn([[r, top], [r + 0.55, top + 0.2], [r + 0.55, top + 0.42], [r, top + 0.6]], pale, 16);
        wall(top + 0.6, 21, r - 0.05, r - 0.15, cream(0.4));
        for (const y of [4.2, 8.4]) k.turn([[r + 0.04, y - 0.15], [r + 0.26, y], [r + 0.26, y + 0.16], [r + 0.02, y + 0.3]], stone(0.3), 16);
        k.turn([[r - 0.1, 17], [r + 0.5, 17.15], [r + 0.5, 17.3], [r - 0.1, 17.5]], maroon, 16);
        k.turn([[r - 0.15, 21], [r + 0.75, 21.2], [r + 0.75, 21.4], [r - 0.1, 21.6], [r - 0.1, 22.2]], pale, 16);
        k.turn([[0.01, 21.7], [r, 21.7]], pale, 16);
        for (let i = 0; i < 16; i++) {
          const t = (i / 16) * Math.PI * 2;
          k.place([Math.cos(t) * (r - 0.1), 22.1, Math.sin(t) * (r - 0.1)], Math.PI / 2 - t, () => k.sheet((u, v) => [(u - 0.5) * 0.92 * (1 - 0.9 * Math.pow(v, 2.4)), 0.85 * v, 0], 2, 2, cream(0.1), { size: [0.9, 0.8], both: true }));
        }
        for (const [y, look] of [[5.4, stone(0.1)], [9.6, stone(0.1)], [14.2, maroon], [18.3, maroon]] as [number, Look][])
          for (const t of [0.6, 1.4, 2.2].map((q) => q + (s > 0 ? -0.2 : 0)))
            k.place([Math.cos(t) * (r - 0.12), y, Math.sin(t) * (r - 0.12)], Math.PI / 2 - t, () => { bay(0, 0, 0.16, 1.25, 2.0, { a: 0.4, spring: 1.05, rise: 0.42, cusps: 3, depth: 0.2, wall: look, back: L(P.window, [0.95, 0.58, 0.28], rnd(), 1) }); });
        dome([0, 21.75, 0], 1.75, pale, 7, 2.5);
        lamp([0, 22.4, 0], s < 0 ? [0.35, 0.75, 1.0] : [0.35, 0.75, 1.0], 9, 0.25);
      });

    /* Wings around the court ------------------------------------------------------------ */
    const wing = (x0: number, x1: number, n: number, detail: number, lit = 1) => {
      const w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * w;
        if (detail) bay(x, 0, 0, w, 4.4, { a: w * 0.34, spring: 2.0, rise: 1.15, cusps: 5, depth: 0.55, wall: stone(0.15), back: null, frame: detail > 1 ? pale : undefined });
        else panel(x - w / 2, x + w / 2, 0, 4.4, 0, stone(0.15), 2.2);
        for (const f of [0, 1]) bay(x, 4.7 + f * 3.8, 0, w, 3.8, { a: w * 0.24, spring: 1.25, rise: 0.75, cusps: detail > 1 ? 5 : 3, sill: 0.95, depth: 0.4, wall: cream(0.1 + f * 0.3), back: L(P.window, [0.95, 0.58, 0.28], rnd(), rnd() < 0.7 * lit ? 1 : 0), frame: maroon });
        for (const [y0, y1] of [[0, 4.4], [4.4, 8.4], [8.4, 12.8]]) k.block([x - w / 2, (y0 + y1) / 2, 0.1], [0.36, y1 - y0, 0.34], pale, "+y-y-z");
      }
      if (detail) {
        panel(x0, x1, 0, 4.4, -3, cream(0.8), 1.5);
        k.sheet((u, v) => [x0 + (x1 - x0) * u, 4.36, -3 + 3 * v], n, 1, pale, { size: [x1 - x0, 3] });
        for (let i = 0; i < n; i += 1) if (lit) lamp([x0 + (i + 0.5) * w, 3.6, -1.5], AMBER, 5.2, 0.2);
        for (let i = 0; i < n; i++) if (rnd() < 0.5) panel(x0 + (i + 0.3) * w, x0 + (i + 0.7) * w, 0, 2.8, -2.94, L(P.window, [1, 0.6, 0.3], rnd(), 1), 3);
      }
      eave(x0, x1, 4.75, 0, 0.9, pale, 1.6);
      eave(x0, x1, 8.55, 0, 0.7, maroon, 2.4);
      eave(x0, x1, 12.4, 0, 1.0, pale, 1.6);
      merlons(x0, x1, 12.35, 0, cream(0.2));
    };
    wing(-28, -14.6, 4, 2);
    wing(14.6, 28, 4, 2);
    k.place([28, 0, -20.5], Math.PI / 2, () => wing(-20.5, 20.5, 11, 1));
    k.place([-28, 0, -20.5], -Math.PI / 2, () => wing(-20.5, 20.5, 11, 0));
    k.place([0, 0, -33], 0, () => wing(-19, 19, 9, 1));
    for (const s of [-1, 1]) k.place([s * 19, 0, -20], (-s * Math.PI) / 2, () => wing(-13, 13, 6, 0));
    // Roofs of the four wings
    const roof = (x0: number, x1: number, z0: number, z1: number) => k.sheet((u, v) => [x0 + (x1 - x0) * u, 12.35, z1 + (z0 - z1) * v], Math.ceil((x1 - x0) / 3), Math.ceil((z1 - z0) / 3), L(P.concrete, [0.3, 0.27, 0.25], 0.7), { size: [x1 - x0, z1 - z0] });
    roof(-28, -9, -7, 0);
    roof(9, 28, -7, 0);
    roof(-28, -19, -33, -7);
    roof(19, 28, -33, -7);
    roof(-28, 28, -41, -33);
    for (const s of [-1, 1]) {
      k.place([s * 27.2, 0, 0.4], 0, () => {
        k.turn([[2.35, 0], [2.3, 4.4], [2.3, 4.4], [2.2, 9], [2.2, 13.4]], stone(0.2), 12);
        k.turn([[2.2, 13.2], [2.9, 13.4], [2.9, 13.6], [2.1, 13.8]], pale, 12);
        dome([0, 13.7, 0], 1.6, pale, 8, 2.3);
      });
      lamp([s * 27.2, 14.4, 0.4], AMBER, 8, 0.25);
      dome([s * 22, 12.4, -5], 1.3, pale, 6, 2.0);
    }
    for (const x of [-10, 0, 10]) lamp([x, 5, -20], AMBER, 26, 0.4);

    /* Lights along the edges ------------------------------------------------------------ */
    string([-W, y8 + 0.55, Z + 0.06], [W, y8 + 0.55, Z + 0.06]);
    string([-W - 0.3, top - 0.3, Z + 1.2], [W + 0.3, top - 0.3, Z + 1.2]);
    for (const s of [-1, 1]) {
      string([s * (W - 0.1), top + 0.4, Z + 0.12], [s * (W - 0.1), y8, Z + 0.12], 6);
      string([s * 14.7, 12.75, 0.06], [s * 28, 12.75, 0.06]);
      string([s * 14.7, 4.42, 0.92], [s * 28, 4.42, 0.92], 5);
    }
    // Floodlights on the ground: gold for the walls, a little violet from the corners
    for (const x of [-25, -20, -15.5, 15.5, 20, 25]) lamp([x, 0.4, 6.5], AMBER, 88, 0.25, [0, 0.72, -0.7], [0.1, 0.75]);
    for (const x of [-10.5, -6.4, 6.4, 10.5]) lamp([x, 0.4, 11.5], AMBER, 330, 0.3, [0, 0.8, -0.6], [0.25, 0.85]);
    for (const x of [-3.4, 3.4]) lamp([x, 0.4, 12.5], [1.0, 0.7, 0.4], 420, 0.3, [0, 0.86, -0.5], [0.4, 0.92]);
    for (const s of [-1, 1]) lamp([s * 9.6, top + 0.9, Z + 1.4], [1.0, 0.66, 0.36], 38, 0.2, [-s * 0.15, 0.95, -0.25], [0.2, 0.8]);
    for (const z of [-3, -10, -17, -24, -31, -38]) lamp([34, 0.4, z], AMBER, 80, 0.25, [-0.75, 0.66, 0], [0.1, 0.75]);
    // From here on it is the market: too small to see from the rooftop
    house = k.index.length;
    market(k, lamps, steam, rnd);
    // Paving: its light is baked too, so the stalls stand in pools of it
    floor.place([PALACE.x, 0, PALACE.front.z], 0, () => floor.sheet((u, v) => [-29 + 58 * u, 0.04, 97 - 97 * v], 58, 97, L(P.concrete, [0.2, 0.19, 0.185], 0.3), { size: [58, 97] }));
  });
  return { body: k, floor, lamps, steam, house };
}

/* ------------------------------------------------------------------ */
/* The market: carts with awnings and bare bulbs, and everyone out late  */
/* ------------------------------------------------------------------ */
const AWNING: V3[] = [[0.62, 0.10, 0.06], [0.08, 0.22, 0.52], [0.72, 0.46, 0.08], [0.05, 0.34, 0.26], [0.60, 0.58, 0.52], [0.46, 0.06, 0.28]];
const BOARDS: V3[] = [[0.95, 0.86, 0.66], [0.95, 0.86, 0.66], [0.80, 0.07, 0.04], [0.95, 0.50, 0.06], [0.05, 0.22, 0.60], [0.02, 0.36, 0.20], [0.70, 0.05, 0.24]];
const CLOTHES: V3[] = [[0.62, 0.08, 0.10], [0.75, 0.42, 0.05], [0.08, 0.30, 0.42], [0.60, 0.58, 0.55], [0.06, 0.07, 0.10], [0.40, 0.07, 0.30], [0.10, 0.36, 0.22], [0.72, 0.62, 0.35], [0.20, 0.24, 0.32], [0.55, 0.16, 0.05]];
const SKIN: V3 = [0.24, 0.13, 0.08];

/** `walk`: metres it strolls to and fro along the way it faces (the shader moves it). */
function person(k: Kit, x: number, z: number, ry: number, rnd: () => number, walk = 0) {
  const first = k.count;
  const pace = walk ? 0.8 + rnd() * 0.5 : 0;
  const s = 0.9 + rnd() * 0.18;
  const seed = rnd();
  const folk = (c: V3) => L(P.folk, c, seed, pace);
  const top = folk(CLOTHES[Math.floor(rnd() * CLOTHES.length)]);
  const dress = rnd() < 0.4;
  const low = folk(dress ? (rnd() < 0.5 ? top.c : CLOTHES[Math.floor(rnd() * CLOTHES.length)]) : rnd() < 0.6 ? [0.03, 0.035, 0.05] : [0.24, 0.2, 0.15]);
  k.place([x, 0.04, z], ry, () => {
    if (dress) k.turn([[0.22, 0.03], [0.15, 0.95]], low, 5);
    else for (const f of [-1, 1]) k.tube([[f * 0.09, 0.02, walk ? 0.16 * f : 0.04 * f], [f * 0.085, 0.48, walk ? 0.09 * f : 0.02], [f * 0.07, 0.92, 0]], (t) => 0.06 + 0.025 * t, low, 4, false);
    k.turn([[0.15, 0.88], [0.2, 1.32], [0.12, 1.45], [0.05, 1.5]], top, 5);
    k.ball([0, 1.62, 0.01], 0.105, folk(SKIN), 5);
    k.ball([0, 1.655, -0.025], 0.11, folk([0.012, 0.01, 0.01]), 4);
    const reach = rnd();
    for (const f of [-1, 1]) k.tube([[f * 0.2, 1.36, 0], [f * 0.25, 1.1, walk ? -0.09 * f : 0.04], [f * (reach > 0.6 ? 0.12 : 0.24), reach > 0.6 ? 1.12 : 0.88, reach > 0.6 ? 0.28 : 0.08]], 0.04, f > 0 || reach > 0.3 ? top : folk(SKIN), 3, false);
  }, [0, 0, 0], s);
  for (let i = first; i < k.count; i++) {
    k.uv[i * 2] = Math.sin(ry) * walk;
    k.uv[i * 2 + 1] = Math.cos(ry) * walk;
  }
}

function stall(k: Kit, x: number, z: number, ry: number, rnd: () => number, lamp: (at: V3, p: number) => void) {
  const w = 2.3 + rnd() * 0.7;
  const colour = AWNING[Math.floor(rnd() * AWNING.length)];
  const steel = L(P.steel, [0.42, 0.42, 0.43], 0.2);
  k.place([x, 0.04, z], ry, () => {
    k.box([0, 0.46, 0], [w, 0.86, 1.1], L(P.enamel, AWNING[Math.floor(rnd() * AWNING.length)], rnd()), { cell: 1.3, bevel: 0.03, skip: "-y+y" });
    k.box([0, 0.92, 0.05], [w + 0.1, 0.05, 1.25], steel, { cell: 0.9, bevel: 0.01, skip: "-y" });
    // Pans, stacks and heaps on the counter
    for (let i = 0; i < 4; i++) {
      const px = -w / 2 + 0.35 + ((w - 0.7) * i) / 3;
      const kind = rnd();
      if (kind < 0.4) k.turnAt([px, 0.95, 0.1], [[0.05, 0], [0.26, 0.06], [0.3, 0.13]], L(P.steel, [0.12, 0.12, 0.13], 0.3), 7);
      else if (kind < 0.75) k.turnAt([px, 0.95, 0.12], [[0.24, 0], [0.18, 0.14], [0.05, 0.24], [0.005, 0.26]], L(P.syrup, [0.85, 0.34, 0.04], rnd()), 6);
      else k.block([px, 1.09, 0.05], [0.3, 0.28, 0.3], L(P.enamel, [0.6, 0.55, 0.42], rnd()), "-y");
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.pipe([sx * (w / 2 + 0.05), 0, sz * 0.72], [sx * (w / 2 + 0.05), sz > 0 ? 2.15 : 2.5, sz * 0.72], 0.03, steel, 3, 2);
    k.sheet((u, v) => [(u - 0.5) * (w + 0.7), 2.12 + 0.42 * v - 0.07 * Math.sin(u * Math.PI) + 0.03 * Math.sin(u * 21), 1.35 - 2.3 * v], 4, 2, L(P.cloth, colour, 0.3 + rnd() * 0.5), { size: [w, 2.3], both: true, gap: 0.02 });
    k.sheet((u, v) => [(u - 0.5) * (w + 0.7), 1.9 + 0.22 * v - 0.07 * Math.sin(u * Math.PI) + 0.03 * Math.abs(Math.sin(u * 16)) * (1 - v), 1.35], 8, 1, L(P.cloth, colour, 0.5), { size: [w, 0.25] });
    const n = 2 + Math.floor(rnd() * 2);
    for (let i = 0; i < n; i++) {
      const at: V3 = [((i + 0.5) / n - 0.5) * w, 1.92, 0.35];
      k.ball(at, 0.075, L(P.lamp, BULB, 0, 46), 5);
    }
    lamp([0, 1.88, 0.45], 24);
    // A lit name board over the awning
    // Its seed says how wide it is and which dish is written on it.
    const wide = w * 0.98;
    k.block([0, 2.86, 0.92], [wide, 0.8, 0.1], L(P.board, BOARDS[Math.floor(rnd() * BOARDS.length)], Math.floor(rnd() * FOODS) * 8 + wide, 1), "-y");
  });
}

function tree(k: Kit, x: number, z: number, h: number, rnd: () => number) {
  k.place([x, 0, z], rnd() * 6, () => {
    k.tube([[0, 0, 0], [0.1, h * 0.2, 0.05], [-0.05, h * 0.42, 0.1], [0.1, h * 0.62, 0]], (t) => 0.3 - 0.2 * t, L(P.wood, [0.1, 0.075, 0.055], 0.3), 7, false);
    const leaf = L(P.leaf, [0.045, 0.11, 0.035], 0.5);
    for (let i = 0; i < 300; i++) {
      const a = rnd() * 6.283;
      const c = rnd() * 2 - 1;
      const r = (0.62 + 0.38 * Math.sqrt(rnd())) * (0.8 + 0.25 * Math.sin(a * 3 + c * 4));
      const s = Math.sqrt(1 - c * c) * r;
      k.place([Math.cos(a) * s * h * 0.42, h * 0.72 + c * r * h * 0.27, Math.sin(a) * s * h * 0.42], rnd() * 6.283, () => k.sheet((u, v) => [(u - 0.5) * h * 0.105, 0.12 * Math.sin(u * 3.1), (v - 0.5) * h * 0.08], 1, 1, leaf, { both: false }), [(rnd() - 0.5) * 2.2, 0, (rnd() - 0.5) * 2.2]);
    }
  });
}

function market(k: Kit, lamps: Lamp[], steam: V3[], rnd: () => number) {
  const put = (at: V3, p: number, c: V3 = BULB) => lamps.push({ at: [at[0] + PALACE.x, at[1], at[2] + PALACE.front.z], power: [c[0] * p, c[1] * p, c[2] * p], r: 0.09 });
  const rows: [number, number, number, number, number][] = [
    // z, first x, last x, count, facing
    [18, -27, -11, 5, 0],
    [18, 11, 27, 5, 0],
    [30, -26, -8, 6, Math.PI],
    [30, 8, 26, 6, Math.PI],
    [46, -26, -10, 5, 0],
    [46, 10, 26, 5, 0],
    [72, -24, -8, 5, Math.PI],
    [72, 8, 24, 5, Math.PI],
  ];
  for (const [z, x0, x1, n, face] of rows)
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * i) / (n - 1) + (rnd() - 0.5) * 0.7;
      const zz = z + (rnd() - 0.5) * 0.6;
      const out = Math.cos(face);
      stall(k, x, zz, face, rnd, (at, p) => put([x + at[0] * out, at[1], zz + at[2] * out], p));
      if (rnd() < 0.72) steam.push([x + PALACE.x + (rnd() - 0.5) * 1.4, 1.1, zz + PALACE.front.z]);
      person(k, x + (rnd() - 0.5) * 0.8, zz - out * 0.95, face, rnd);
      const guests = 1 + Math.floor(rnd() * 3.4);
      for (let g = 0; g < guests; g++) person(k, x + (g - (guests - 1) / 2) * 0.7 + (rnd() - 0.5) * 0.3, zz + out * (1.35 + rnd() * 0.7), face + Math.PI + (rnd() - 0.5) * 0.9, rnd);
    }
  // Strolling through
  for (let i = 0; i < 84; i++) {
    const z = 6 + Math.pow(rnd(), 0.8) * 86;
    const x = (rnd() - 0.5) * (z < 16 ? 48 : 54);
    const face = rnd() < 0.5 ? (rnd() < 0.5 ? 0 : Math.PI) : (rnd() < 0.5 ? 1 : -1) * (Math.PI / 2);
    // Three in four are on the move, on the open lanes between the rows
    const lane = [6, 12, 24, 38, 53, 65, 80, 88].reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a));
    const go = rnd() < 0.75 ? 9 + rnd() * 9 : 0;
    const at: [number, number, number] = go ? [x * 0.7, lane + (rnd() - 0.5) * 5, (rnd() < 0.5 ? 1 : -1) * (Math.PI / 2) + (rnd() - 0.5) * 0.16] : [x, z, face];
    person(k, ...at, rnd, go);
    if (rnd() < 0.55) person(k, at[0] + 0.1, at[1] + 0.62, at[2] + (go ? 0 : rnd() - 0.5), rnd, 0);
  }
  // Poles, with bulbs strung from one to the next across the square
  const post = L(P.pipe, [0.2, 0.2, 0.21], 0.4);
  const posts: [number, number][] = [[-22, 24], [-8, 24], [8, 24], [22, 24], [-22, 38], [-8, 38], [8, 38], [22, 38], [-20, 59], [-7, 59], [7, 59], [20, 59], [-20, 84], [-7, 84], [7, 84], [20, 84]];
  for (const [x, z] of posts) k.pipe([x, 0, z], [x, 6.1, z], 0.06, post, 4, 2);
  const swag = (a: [number, number], b: [number, number]) => {
    const n = 9;
    const at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, 6 - 5.2 * t * (1 - t), a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < n; i++) {
      const p = at((i + 0.5) / n);
      k.ball(p, 0.11, L(P.lamp, BULB, 0, 60), 4);
    }
    k.tube(Array.from({ length: 7 }, (_, i) => at(i / 6)), 0.02, L(P.rubber, [0.02, 0.02, 0.02]), 3, false);
    put(at(0.2), 15);
    put(at(0.5), 15);
    put(at(0.8), 15);
  };
  for (const r of [0, 4, 8, 12]) for (let i = 0; i < 3; i++) swag(posts[r + i], posts[r + i + 1]);
  for (const c of [0, 1, 2, 3]) { swag(posts[c], posts[c + 4]); swag(posts[c + 8], posts[c + 12]); }
  // A round garden with old trees in the middle of the square
  k.place([0, 0, 59], 0, () => {
    k.turn([[6.4, 0.02], [6.4, 0.45], [6.15, 0.45], [6.15, 0.3]], L(P.concrete, [0.34, 0.32, 0.3], 0.2), 28);
    k.turn([[6.15, 0.3], [4, 0.38], [0.02, 0.42]].reverse() as [number, number][], L(P.leaf, [0.04, 0.1, 0.03], 0.2), 28);
  });
  tree(k, 0, 59, 11.5, rnd);
  tree(k, -3.2, 61.5, 8, rnd);
  tree(k, 3.6, 57, 8.6, rnd);
  for (const [x, z] of [[-27, 40], [27, 40], [-27, 66], [27, 66], [-26.5, 90], [26.5, 90]]) tree(k, x, z, 6.5 + rnd() * 2.5, rnd);
}
