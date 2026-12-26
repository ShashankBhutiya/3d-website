import { seeded } from "../../../shared/three/random";
import { P } from "../palace/plan";
import { Kit, type Look, type Model, type V3 } from "../roof/kit";
import type { Lamp } from "../roof/plan";
import { POST_GAP, POST_Z } from "../world";

/** What stands on the two platforms. Metres from the middle of each, y = 0 on the paving. */
const L = (m: number, c: V3, seed = 0, e = 0): Look => ({ m, c, seed, e });
const steel = L(P.steel, [0.34, 0.35, 0.37], 0.2);
const dark = L(P.steel, [0.09, 0.09, 0.10], 0.5);
const stone = L(P.concrete, [0.30, 0.29, 0.30], 0.6);
const timber = L(P.wood, [0.26, 0.145, 0.08], 0.4);
const WARM: V3 = [1.0, 0.62, 0.30];
const ICE: V3 = [0.24, 0.86, 1.0];

/** Posts, cables and a hand rail with a line of light under it, along a path. */
function rail(k: Kit, path: [number, number][], closed = false) {
  const pts = closed ? [...path, path[0]] : path;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(len / 1.9));
    const ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    k.place([(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], ry, () => {
      for (let j = 0; j < n + (closed ? 0 : 1); j++) k.block([-len / 2 + (j * len) / n, 0.55, 0], [0.018, 1.1, 0.07], steel, "+y-y");
      k.block([0, 1.12, 0], [len, 0.045, 0.075], steel);
      k.block([0, 1.088, 0], [len, 0.014, 0.03], L(P.lamp, ICE, 0, 7), "+y");
      for (const y of [0.18, 0.36, 0.54, 0.72, 0.9]) k.block([0, y, 0], [len, 0.008, 0.008], steel, "-y");
      k.block([0, 0.03, 0], [len, 0.06, 0.12], stone, "-y");
    });
  }
}

function bench(k: Kit, x: number, z: number, ry: number) {
  k.place([x, 0, z], ry, () => {
    for (const d of [-0.18, 0, 0.18]) k.box([0, 0.45, d], [2.4, 0.045, 0.15], timber, { cell: 0.8, bevel: 0.012 });
    for (const s of [-0.85, 0.85]) {
      k.block([s, 0.21, 0], [0.06, 0.42, 0.46], dark, "+y-y");
      k.block([s, 0.012, 0], [0.16, 0.024, 0.5], dark, "-y");
    }
  });
}

function planter(k: Kit, x: number, z: number, w: number, d: number, rnd: () => number, small = 0) {
  k.place([x, 0, z], 0, () => {
    k.box([0, 0.27, 0], [w, 0.42, d], stone, { cell: 1.2, bevel: 0.02, skip: "-y" });
    k.block([0, 0.035, d / 2 - 0.05], [w - 0.1, 0.02, 0.02], L(P.lamp, WARM, 0, 9));
    for (const s of [-1, 1]) k.block([s * (w / 2 - 0.05), 0.035, 0], [0.02, 0.02, d - 0.1], L(P.lamp, WARM, 0, 9));
    k.sheet((u, v) => [(u - 0.5) * (w - 0.2), 0.49, (0.5 - v) * (d - 0.2)], 4, 1, L(P.concrete, [0.05, 0.04, 0.03]), { size: [w, d] });
    const tuft = (px: number, pz: number, r: number, h: number, n: number, tint: number) => {
      const leaf = L(P.leaf, [0.05 + 0.03 * tint, 0.13 - 0.03 * tint, 0.04], rnd());
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.283;
        const q = Math.sqrt(rnd()) * r;
        const y = 0.5 + rnd() * h;
        k.place([px + Math.cos(a) * q, y, pz + Math.sin(a) * q], rnd() * 6.283, () => k.sheet((u, v) => [(u - 0.5) * 0.5, 0.05 * Math.sin(u * 3), (v - 0.5) * 0.36], 1, 1, leaf), [(rnd() - 0.5) * 2.4, 0, (rnd() - 0.5) * 2.4]);
      }
    };
    for (let i = 0; i < w * 1.5; i++) tuft(-w / 2 + 0.4 + (i / (w * 1.5)) * (w - 0.6), (rnd() - 0.5) * (d - 0.7), 0.4, 0.45 + rnd() * 0.4, 13, rnd());
    for (let i = 0; i < small; i++) {
      const tx = -w / 2 + ((i + 0.5) / small) * w;
      const h = 2.3 + rnd() * 0.9;
      k.tube([[tx, 0.45, 0], [tx + 0.06, h * 0.4, 0.03], [tx - 0.04, h * 0.75, 0]], (t) => 0.045 - 0.02 * t, L(P.wood, [0.14, 0.11, 0.09], 0.2), 6, false);
      const leaf = L(P.leaf, [0.05, 0.12, 0.045], rnd());
      for (let j = 0; j < 90; j++) {
        const a = rnd() * 6.283;
        const c = rnd() * 2 - 1;
        const s = Math.sqrt(1 - c * c) * (0.55 + 0.45 * rnd()) * 0.85;
        k.place([tx + Math.cos(a) * s, h * 0.86 + c * 0.62, Math.sin(a) * s], rnd() * 6.283, () => k.sheet((u, v) => [(u - 0.5) * 0.42, 0.04 * Math.sin(u * 3), (v - 0.5) * 0.3], 1, 1, leaf), [(rnd() - 0.5) * 2.4, 0, (rnd() - 0.5) * 2.4]);
      }
    }
  });
}

const post = (k: Kit, lamps: Lamp[], x: number, z: number, power = 5) => {
  k.block([x, 0.44, z], [0.11, 0.88, 0.11], dark, "+y-y");
  k.block([x, 0.93, z], [0.10, 0.09, 0.10], L(P.lamp, WARM, 0, 16), "+y-y");
  k.block([x, 0.985, z], [0.12, 0.02, 0.12], dark, "-y");
  lamps.push({ at: [x, 0.9, z], power: [WARM[0] * power, WARM[1] * power, WARM[2] * power], r: 0.06 });
};

/** Light the prize screen throws, as four soft lamps in front of it. */
const SCREEN_LIGHT: V3 = [0.30, 0.42, 1.0];

/** The square on the sky-bridge and the walkways to it. `screen`: its middle and size, from Screens.tsx; `ends`: where the walkways meet the towers. */
export function buildPlaza(half: number, wide: number, ends: [number, number], screen: { z: number; y: number; w: number; h: number }) {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const rnd = seeded(119);
  const e = half - 0.1;
  rail(k, [[-e, e], [e, e]]);
  rail(k, [[e, -e], [-e, -e]]);
  for (const s of [-1, 1]) {
    rail(k, [[s * e, e], [s * e, wide]]);
    rail(k, [[s * e, -wide], [s * e, -e]]);
  }
  for (const end of ends) for (const z of [wide, -wide]) rail(k, end < 0 ? [[end, z], [-e, z]] : [[e, z], [end, z]]);
  for (let j = Math.floor(ends[0] / POST_GAP); j < ends[1] / POST_GAP; j++) {
    const x = (j + 0.5) * POST_GAP;
    if (Math.abs(x) > 24 && x > ends[0] + 1 && x < ends[1] - 1) post(k, [], x, (((j % 2) + 2) % 2 < 0.5 ? 1 : -1) * POST_Z);
  }
  // Planting along the foot of the screen, benches facing it, lights beside the way across
  planter(k, 0, screen.z + 2.6, screen.w - 1, 1.5, rnd);
  for (const s of [-1, 1]) planter(k, s * 17.5, 14, 5.5, 1.7, rnd, 3);
  for (const s of [-1, 1]) planter(k, s * 17.5, -15.5, 5.5, 1.7, rnd, 3);
  for (const x of [-7.6, -1.2, 11.5]) bench(k, x, -3.4, 0);
  bench(k, -5.2, 5.4, 0.35);
  for (const z of [-8.2, 0.6, 9.4]) for (const s of [-1, 1]) post(k, lamps, s * 10.6, z);
  for (const x of [-0.36, -0.12, 0.12, 0.36]) lamps.push({ at: [x * screen.w, screen.y, screen.z + 0.9], power: SCREEN_LIGHT.map((c) => c * 21) as V3, r: 1.5 });
  return { kit: k, lamps };
}

/** The crown of the spire: a ring of rail, and lights sunk into the paving. */
export function buildCrown(radius: number) {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const n = 48;
  rail(k, Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * (radius - 0.25), Math.sin((i / n) * Math.PI * 2) * (radius - 0.25)] as [number, number]), true);
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * Math.PI * 2;
    const [x, z] = [Math.cos(a) * (radius - 1.5), Math.sin(a) * (radius - 1.5)];
    k.block([x, 0.012, z], [0.2, 0.02, 0.2], L(P.lamp, WARM, 0, 7), "-y");
  }
  // The ones near the visitor light the paving
  for (const a of [1.12, 1.33, 1.54, 1.75, 1.96]) lamps.push({ at: [Math.cos(a) * (radius - 1.5), 0.35, Math.sin(a) * (radius - 1.5)], power: [WARM[0] * 1.6, WARM[1] * 1.6, WARM[2] * 1.6], r: 0.1 });
  return { kit: k, lamps };
}

/** Light from the lamps at every corner of a model, without shadows, in the shared-exponent form the shader reads. */
export function lightKit({ position: p, normal: n, light: out }: Model, lamps: Lamp[]) {
  for (let i = 0; i < p.length / 3; i++) {
    const e = [0, 0, 0];
    for (const l of lamps) {
      const dx = l.at[0] - p[i * 3];
      const dy = l.at[1] - p[i * 3 + 1];
      const dz = l.at[2] - p[i * 3 + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 900) continue;
      const c = (dx * n[i * 4] + dy * n[i * 4 + 1] + dz * n[i * 4 + 2]) / 127 / Math.sqrt(d2);
      if (c <= 0) continue;
      const w = c / (d2 + 0.05 + l.r * l.r);
      for (let j = 0; j < 3; j++) e[j] += l.power[j] * w;
    }
    const x = Math.ceil(Math.log2(Math.max(...e, 1e-6) * 1.004));
    for (let j = 0; j < 3; j++) out[i * 4 + j] = Math.round((e[j] * 255) / 2 ** x);
    out[i * 4 + 3] = x + 128;
  }
}
