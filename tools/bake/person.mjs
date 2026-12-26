/**
 * Sculpts the builder: `node tools/bake/person.mjs`
 *
 * The figure is described as solid shapes (a quilted jacket with the hood up, trousers, trainers,
 * a laptop backpack with a steel bottle and a rolled sleeping mat), each cut into a mesh, thinned,
 * given soft self-shadowing and tied to nine bones. Hands stay in the pockets: it is a cool night.
 *
 * Writes src/city/scene/roof/person.bin (gzip): see sculpt.ts for the layout.
 * Metres, feet at y = 0, facing -z.
 */
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MeshBVH } from "three-mesh-bvh";
import { MeshoptSimplifier } from "meshoptimizer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const t0 = Date.now();

/* Maths --------------------------------------------------------------------------- */
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise, -1..1 */
const noise = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const u = f(x - X), v = f(y - Y), w = f(z - Z);
  const L = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => hash(X + i, Y + j, Z + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
};
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
  const k0 = Math.hypot(a, b, c), k1 = Math.hypot(a / rx, b / ry, c / rz);
  return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};
const rbox = (x, y, z, cx, cy, cz, hx, hy, hz, r) => {
  const a = Math.abs(x - cx) - hx + r, b = Math.abs(y - cy) - hy + r, c = Math.abs(z - cz) - hz + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r;
};
/** Tapered capsule; returns [distance, 0..1 along it]. */
const limb = (x, y, z, a, b, ra, rb) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return [Math.hypot(px - bx * h, py - by * h, pz - bz * h) - mix(ra, rb, h), h];
};
/** Stuffed quilting: a rounded swell between stitch lines, gathered at the seams. */
const quilt = (s, around, seed) => {
  const t = s - Math.floor(s), k = Math.floor(s);
  const swell = Math.pow(Math.max(0, 1 - Math.pow(2 * t - 1, 2)), 0.42);
  const seam = Math.min(t, 1 - t);
  const pucker = noise(around * 26 + k * 7.3, k * 3.1 + seed, seed) * 0.6 + noise(around * 55 + k * 3.7, t * 2.5, seed + 4) * 0.4;
  return 0.0165 * swell - 0.006 + pucker * (0.0036 * Math.exp(-seam * 9) + 0.0011);
};

/* Joints ---------------------------------------------------------------------------- */
const J = {
  hips: [0, 0.93, 0], spine: [0, 1.06, 0.012], head: [0, 1.52, 0.006],
  thighL: [-0.09, 0.9, 0.0], shinL: [-0.1, 0.495, -0.002], footL: [-0.105, 0.085, 0.03],
  thighR: [0.09, 0.9, 0.0], shinR: [0.118, 0.5, -0.05], footR: [0.13, 0.085, -0.03],
};
const BONES = ["hips", "spine", "head", "thighL", "shinL", "footL", "thighR", "shinR", "footR"];
const FEET = [{ at: J.footL, yaw: 0.2, side: -1 }, { at: J.footR, yaw: -0.34, side: 1 }];

/* Jacket ----------------------------------------------------------------------------- */
const TORSO = [
  [0.78, 0.196, 0.146, 0.004], [0.83, 0.206, 0.152, 0.004], [0.93, 0.203, 0.147, 0.006], [1.06, 0.196, 0.139, 0.01],
  [1.2, 0.205, 0.142, 0.014], [1.31, 0.208, 0.14, 0.016], [1.385, 0.186, 0.12, 0.016], [1.45, 0.132, 0.104, 0.012], [1.52, 0.1, 0.1, 0.004],
];
const torsoAt = (y) => {
  let i = 0;
  while (i < TORSO.length - 2 && y > TORSO[i + 1][0]) i++;
  const a = TORSO[i], b = TORSO[i + 1], t = sm(a[0], b[0], y) * 0.4 + clamp((y - a[0]) / (b[0] - a[0])) * 0.6;
  return [mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)];
};
const ARM = [1, -1].map((s) => ({ s, a: [s * 0.172, 1.372, 0.014], e: [s * 0.264, 1.118, 0.082], w: [s * 0.168, 0.962, -0.1] }));
function jacket(x, y, z) {
  const [w, d, cz] = torsoAt(y);
  const X = Math.abs(x) / w, Z = Math.abs(z - cz) / d;
  const rho = Math.pow(Math.pow(X, 2.35) + Math.pow(Z, 2.35), 1 / 2.35);
  const R = Math.hypot(x, z - cz);
  let t = R - R / Math.max(rho, 1e-3);
  const th = Math.atan2(x, z - cz);
  // Weight of the pack pulls the cloth down between the shoulders.
  const drop = 0.012 * Math.sin(th * 2 + 0.6) + 0.01 * noise(th * 1.7, y * 5, 2.2);
  t -= quilt((y + drop - 0.787) / 0.0665, th * 0.2, 1.5);
  t = smax(t, 0.785 + 0.006 * Math.sin(th * 3) - y, 0.022);
  t = smax(t, y - 1.5, 0.05);
  // Elastic at the hem
  t += 0.012 * Math.exp(-Math.pow((y - 0.795) / 0.012, 2));
  let arms = 1;
  for (const { s, a, e, w: wr } of ARM) {
    const [d1, h1] = limb(x, y, z, a, e, 0.076, 0.066);
    const [d2, h2] = limb(x, y, z, e, wr, 0.066, 0.05);
    const around = Math.atan2(z - mix(a[2], e[2], h1), (x - mix(a[0], e[0], h1)) * s) * 0.07;
    let u = d1 - quilt(h1 * 4.3 + 0.35, around, 3 + s);
    let f = d2 - quilt(h2 * 3.9 + 0.2, around, 8 + s) * (1 - 0.5 * h2);
    // Creases inside the bend
    const bend = Math.hypot(x - e[0], y - e[1], z - e[2]);
    u += 0.006 * Math.exp(-Math.pow(bend / 0.06, 2)) * Math.sin(y * 190 + z * 120);
    arms = Math.min(arms, smin(u, f, 0.03));
  }
  let body = smin(t, arms, 0.028);
  // Hood, up: head inside, cloth gathered at the nape, a small peak over the brow
  let h = ell(x, y, z, 0, 1.632, 0.01, 0.121, 0.131, 0.139);
  h = smin(h, ell(x, y, z, 0, 1.552, 0.066, 0.124, 0.074, 0.074), 0.06);
  h = smin(h, ell(x, y, z, 0, 1.492, 0.022, 0.146, 0.062, 0.122), 0.06);
  h = smin(h, ell(x, y, z, 0, 1.708, -0.07, 0.074, 0.03, 0.076), 0.05);
  // Three panels sewn front to back; the stuffing is thinner here than on the body
  const q = (y - 1.5) * 0.82 - z * 0.58 + 0.01 * noise(x * 7, y * 5, 3.3);
  h -= quilt(q / 0.071 + 0.42, Math.atan2(x, z + 0.02) * 0.13, 12.5) * 0.5;
  h += 0.0048 * Math.exp(-Math.pow((Math.abs(x) - 0.054) / 0.0055, 2)) * sm(1.5, 1.56, y);
  // Loose cloth folding where the hood meets the collar
  const nape = Math.exp(-Math.pow((y - 1.532) / 0.032, 2));
  h -= nape * 0.0065 * Math.sin(y * 150 + 2.4 * Math.sin(Math.atan2(x, z) * 2.0) + 2 * noise(x * 11, y * 11, z * 11));
  h -= 0.006 * noise(x * 12, y * 14, z * 12 + 5);
  body = smin(body, h, 0.036);
  body = smax(body, -ell(x, y, z, 0, 1.612, -0.18, 0.082, 0.105, 0.17), 0.018);
  return body - 0.0022 * noise(x * 34, y * 40, z * 34) - 0.0032 * noise(x * 15 + 9, y * 18, z * 15);
}

/* Trousers ----------------------------------------------------------------------------- */
function trousers(x, y, z) {
  let d = ell(x, y, z, 0, 0.9, 0.002, 0.16, 0.13, 0.116);
  for (const s of [-1, 1]) d = smin(d, ell(x, y, z, s * 0.072, 0.876, 0.04, 0.084, 0.09, 0.084), 0.03);
  let legs = 1;
  for (const [hip, knee, ank, s] of [[J.thighL, J.shinL, J.footL, -1], [J.thighR, J.shinR, J.footR, 1]]) {
    const low = [ank[0], 0.05, ank[2] + 0.004];
    const [a, h1] = limb(x, y, z, [hip[0], hip[1] - 0.03, hip[2]], knee, 0.094, 0.071);
    const [b, h2] = limb(x, y, z, knee, low, 0.071, 0.066);
    let l = smin(a, b, 0.04);
    const cx = y > knee[1] ? mix(hip[0], knee[0], h1) : mix(knee[0], low[0], h2);
    const c = y > knee[1] ? mix(hip[2], knee[2], h1) : mix(knee[2], low[2], h2);
    const th = Math.atan2(x - cx, z - c);
    // Cloth stacks on the shoes, creases behind the knee, pulls from the hip
    const st = sm(0.36, 0.09, y);
    const zig = Math.sin(y * 112 + 2.6 * Math.sin(th * 2 + s) + 3.2 * noise(th * 1.1, y * 9, s * 3));
    l -= st * 0.0135 * (zig > 0 ? Math.pow(zig, 0.7) : 0.55 * zig);
    const kn = Math.exp(-Math.pow((y - 0.5) / 0.085, 2)) * (0.45 + 0.55 * Math.max(0, Math.cos(th)));
    l -= kn * 0.0105 * Math.sin(y * 84 + 1.7 * Math.sin(th * 2.2) + s * 2);
    const up = sm(0.62, 0.84, y);
    l -= up * 0.0075 * Math.sin(y * 60 + x * 85 * s + 2 * noise(x * 9, y * 9, z * 9));
    // Outside seam
    l += 0.0022 * Math.exp(-Math.pow((Math.abs(th) - 1.57) / 0.035, 2));
    l = smax(l, 0.034 + 0.008 * Math.sin(th * 1 + s) - y, 0.008);
    legs = Math.min(legs, l);
  }
  d = smin(d, legs, 0.035);
  d = smax(d, y - 0.98, 0.02);
  return d - 0.0062 * noise(x * 17, y * 11, z * 17) - 0.0022 * noise(x * 44, y * 30, z * 44);
}

/* Trainers ------------------------------------------------------------------------------- */
const inShoe = (x, z, f) => { const dx = x - f.at[0], dz = z - (f.at[2] - 0.032), c = Math.cos(f.yaw), s = Math.sin(f.yaw); return [(dx * c - dz * s) * f.side, dx * s + dz * c]; };
const outline = (x, z) => {
  // Foot shape from above: wide at the ball, narrow at the waist, leaning in to the big toe
  const t = clamp((z + 0.15) / 0.3), wd = 0.047 + 0.011 * Math.exp(-Math.pow((t - 0.28) / 0.2, 2)) - 0.006 * Math.exp(-Math.pow((t - 0.62) / 0.14, 2)) - 0.004 * t;
  const cx = -0.01 * Math.exp(-Math.pow(t / 0.3, 2));
  const zz = clamp(z, -0.15 + wd * 0.95, 0.142 - wd * 0.85);
  return Math.hypot(x - cx, z - zz) - wd;
};
const sole = (x, y, z) => {
  let d = 1;
  for (const f of FEET) {
    const [u, v] = inShoe(x, z, f);
    const o = outline(u, v) - 0.004;
    const lift = 0.018 * Math.pow(sm(-0.07, -0.16, v), 1.5);
    const top = 0.034 + 0.006 * sm(0.02, 0.12, v) + lift;
    let s = smax(o + 0.0025 * Math.pow(Math.max(0, Math.sin(y * 420)), 4), Math.max(y - top, lift - y), 0.007);
    d = Math.min(d, s);
  }
  return d;
};
const upper = (x, y, z) => {
  let d = 1;
  for (const f of FEET) {
    const [u, v] = inShoe(x, z, f);
    let s = ell(u, y, v, -0.002, 0.045, -0.085, 0.049, 0.042, 0.068);
    s = smin(s, ell(u, y, v, 0, 0.062, -0.01, 0.043, 0.05, 0.075), 0.03);
    s = smin(s, ell(u, y, v, 0, 0.07, 0.075, 0.041, 0.062, 0.052), 0.03);
    s = smax(s, outline(u, v) + 0.001, 0.01);
    // Laces
    s -= 0.0035 * sm(-0.075, -0.05, v) * sm(0.03, 0.0, v) * sm(0.026, 0.018, Math.abs(u)) * sm(0.06, 0.075, y) * (Math.sin(v * 380) > 0.2 ? 1 : 0);
    s += 0.0018 * Math.exp(-Math.pow((v - 0.045 - 0.25 * (y - 0.06)) / 0.003, 2));
    d = Math.min(d, s);
  }
  return d;
};

/* Backpack ---------------------------------------------------------------------------------- */
function pack(x, y, z) {
  const sag = 0.012 * sm(1.15, 0.98, y);
  let d = rbox(x, y, z, 0, 1.178, 0.243 + sag, 0.142 - 0.016 * sm(1.24, 1.4, y), 0.212, 0.072 - 0.022 * sm(1.22, 1.4, y), 0.052);
  d -= 0.006 * Math.cos(x * 9) * Math.cos((y - 1.17) * 6);
  // Piped seam round the sides, and the zip of the main opening
  const side = Math.abs(z - 0.262 - sag);
  d -= 0.0032 * Math.exp(-Math.pow(side / 0.0035, 2));
  d += 0.0035 * Math.exp(-Math.pow((side - 0.013) / 0.0022, 2)) * sm(1.02, 1.08, y);
  let f = rbox(x, y, z, 0, 1.092, 0.322 + sag, 0.114, 0.108, 0.03, 0.028);
  f -= 0.005 * Math.cos(x * 12) * Math.cos((y - 1.09) * 12);
  const lid = y - (1.158 + 0.02 * Math.pow(x / 0.11, 2) * -1);
  f += 0.0035 * Math.exp(-Math.pow(lid / 0.0025, 2));
  d = smin(d, f, 0.008);
  // Side pockets holding the bottle
  for (const s of [-1, 1]) {
    let k = rbox(x, y, z, s * 0.158, 1.045, 0.238, 0.03, 0.068, 0.046, 0.026);
    d = smin(d, k, 0.01);
  }
  // Creases where it folds under its own weight
  d -= 0.0034 * noise(x * 16, y * 24, z * 16) + 0.0016 * noise(x * 40, y * 46, z * 40);
  return d;
}
const HANDLE = Array.from({ length: 15 }, (_, i) => { const t = (i / 14) * 2 - 1; return [t * 0.042, 1.384 + 0.04 * Math.sqrt(1 - Math.pow(Math.abs(t), 3)), 0.226]; });
const ribbon = (x, y, z, pts, hw, ht) => {
  let best = 1;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], L2 = bx * bx + by * by + bz * bz;
    const h = clamp((px * bx + py * by + pz * bz) / L2), dx = px - bx * h, dy = py - by * h, dz = pz - bz * h;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 0.16) { best = Math.min(best, Math.hypot(dx, dy, dz) - hw); continue; }
    const n = a[3] ? [mix(a[3], b[3], h), mix(a[4], b[4], h), mix(a[5], b[5], h)] : [0, 1, 0];
    const L = Math.sqrt(L2), tx = bx / L, ty = by / L, tz = bz / L;
    const sx = ty * n[2] - tz * n[1], sy = tz * n[0] - tx * n[2], sz = tx * n[1] - ty * n[0], sl = Math.hypot(sx, sy, sz) || 1;
    const u = (dx * sx + dy * sy + dz * sz) / sl, v = dx * n[0] + dy * n[1] + dz * n[2], w = dx * tx + dy * ty + dz * tz;
    const q0 = Math.abs(u) - hw + ht, q1 = Math.abs(v), q2 = Math.abs(w);
    best = Math.min(best, Math.hypot(Math.max(q0, 0), q1, q2) - ht);
  }
  return best;
};
// Shoulder straps laid on the jacket: push a guide line out to the cloth.
const STRAPS = [-1, 1].map((s) => {
  const guide = [[0.074, 1.37, 0.2], [0.08, 1.42, 0.16], [0.086, 1.45, 0.1], [0.094, 1.46, 0.04], [0.104, 1.44, -0.04], [0.114, 1.38, -0.11], [0.12, 1.28, -0.14], [0.126, 1.17, -0.14], [0.146, 1.09, -0.1], [0.176, 1.04, -0.02], [0.186, 1.015, 0.08], [0.165, 1.0, 0.18]];
  const curve = new THREE.CatmullRomCurve3(guide.map(([x, y, z]) => new THREE.Vector3(x * s, y, z)));
  return curve.getPoints(44).map((p, i) => {
    const e = 0.004;
    let n = [0, 0, 0];
    for (let k = 0; k < 14; k++) {
      const d = jacket(p.x, p.y, p.z);
      n = [jacket(p.x + e, p.y, p.z) - jacket(p.x - e, p.y, p.z), jacket(p.x, p.y + e, p.z) - jacket(p.x, p.y - e, p.z), jacket(p.x, p.y, p.z + e) - jacket(p.x, p.y, p.z - e)];
      const l = Math.hypot(...n) || 1;
      n = n.map((v) => v / l);
      if (i > 3) p.addScaledVector(new THREE.Vector3(...n), clamp(0.005 - d, -0.02, 0.02));
    }
    return [p.x, p.y, p.z, ...n];
  });
});
for (const s of STRAPS) for (let k = 0; k < 3; k++) for (let i = 1; i < s.length - 1; i++) for (let c = 0; c < 6; c++) s[i][c] = s[i][c] * 0.5 + (s[i - 1][c] + s[i + 1][c]) * 0.25;
const straps = (x, y, z) => {
  let d = ribbon(x, y, z, HANDLE.map((p) => [...p, 0, 0.35, 0.94]), 0.011, 0.0042);
  for (const s of STRAPS) d = Math.min(d, ribbon(x, y, z, s, 0.029, 0.0055));
  // Webbing round the mat
  for (const s of [-1, 1]) { const u = Math.abs(x - s * 0.118) - 0.0105, r = Math.abs(Math.hypot(y - MAT.y, z - MAT.z) - MAT.r - 0.0015) - 0.0022; d = Math.min(d, Math.max(u, r)); }
  return d;
};
const MAT = { y: 0.893, z: 0.246, r: 0.066, h: 0.228 };
const mat = (x, y, z) => {
  const dy = y - MAT.y, dz = z - MAT.z, r = Math.hypot(dy, dz), a = Math.atan2(dy, dz);
  const wob = 0.0022 * noise(x * 16, a * 1.6, 3) + 0.0012 * noise(x * 50, a * 4, 9);
  const squeeze = 0.004 * (Math.exp(-Math.pow((x - 0.118) / 0.016, 2)) + Math.exp(-Math.pow((x + 0.118) / 0.016, 2)));
  const lip = 0.0035 * (((a / 6.2832 + 1.32) % 1) - 0.5);
  const turn = r / 0.0098 - a / 6.2832, end = 0.0048 * Math.pow(Math.abs(Math.cos(turn * Math.PI)), 5);
  return smax(r - MAT.r - wob + squeeze - lip, Math.abs(x) - MAT.h - 0.004 * Math.sin(r * 90) + end, 0.006);
};
const BOTTLE = { x: 0.158, z: 0.238 };
const bottle = (x, y, z) => {
  const r = Math.hypot(x - BOTTLE.x - (y - 1) * 0.03, z - BOTTLE.z);
  const w = y < 1.205 ? 0.0335 : y < 1.232 ? mix(0.0335, 0.02, sm(1.205, 1.232, y)) : y < 1.24 ? 0.0195 : 0.0235;
  return smax(r - w, Math.max(y - 1.268, 0.99 - y), 0.005) + 0.0012 * Math.exp(-Math.pow((y - 1.19) / 0.002, 2));
};
const face = (x, y, z) => ell(x, y, z, 0, 1.63, -0.02, 0.074, 0.112, 0.092);
const lamp = (x, y, z) => rbox(x, y, z, -0.062, 1.33, 0.306, 0.011, 0.017, 0.007, 0.006);

/* Cut each solid into a mesh ------------------------------------------------------------------ */
const PARTS = [
  { id: 0, name: "jacket", f: jacket, h: 0.0076, keep: 0.24, min: [-0.36, 0.76, -0.2], max: [0.36, 1.81, 0.24], bones: (p) => { const s = sm(0.86, 1.08, p[1]), h = sm(1.47, 1.575, p[1]); return [["hips", (1 - s) * (1 - h)], ["spine", s * (1 - h)], ["head", h]]; } },
  { id: 1, name: "trousers", f: trousers, h: 0.0084, keep: 0.26, min: [-0.24, 0.02, -0.17], max: [0.24, 1.0, 0.17], bones: (p) => { const L = p[0] < 0.004 ? "L" : "R", hip = sm(0.82, 0.97, p[1]), kn = sm(0.44, 0.56, p[1]); const c = 0.5 * (1 - sm(0, 0.05, Math.abs(p[0]))) * sm(0.7, 0.84, p[1]); return [["hips", hip], ["thigh" + L, (1 - hip) * kn * (1 - c)], ["thigh" + (L === "L" ? "R" : "L"), (1 - hip) * kn * c], ["shin" + L, (1 - hip) * (1 - kn)]]; } },
  { id: 2, name: "upper", f: upper, h: 0.0058, keep: 0.26, min: [-0.2, 0.01, -0.26], max: [0.24, 0.15, 0.17], bones: (p) => [[p[0] < 0.01 ? "footL" : "footR", 1]] },
  { id: 3, name: "sole", f: sole, h: 0.0052, keep: 0.2, min: [-0.2, -0.01, -0.27], max: [0.25, 0.075, 0.18], bones: (p) => [[p[0] < 0.01 ? "footL" : "footR", 1]] },
  { id: 4, name: "pack", f: pack, h: 0.0068, keep: 0.27, min: [-0.21, 0.94, 0.14], max: [0.21, 1.42, 0.38], bones: () => [["spine", 1]] },
  { id: 5, name: "straps", f: straps, h: 0.0046, keep: 0.12, min: [-0.26, 0.81, -0.21], max: [0.26, 1.5, 0.33], bones: () => [["spine", 1]] },
  { id: 6, name: "bottle", f: bottle, h: 0.0042, keep: 0.14, min: [0.11, 0.98, 0.19], max: [0.21, 1.28, 0.29], bones: () => [["spine", 1]] },
  { id: 7, name: "mat", f: mat, h: 0.0058, keep: 0.24, min: [-0.25, 0.81, 0.16], max: [0.25, 0.98, 0.33], bones: () => [["spine", 1]] },
  { id: 8, name: "face", f: face, h: 0.012, keep: 0.4, min: [-0.1, 1.5, -0.13], max: [0.1, 1.76, 0.09], bones: () => [["head", 1]] },
  { id: 9, name: "lamp", f: lamp, h: 0.0035, keep: 0.3, min: [-0.08, 1.305, 0.29], max: [-0.045, 1.355, 0.32], bones: () => [["spine", 1]] },
];

function carve({ f, h, min, max }) {
  const N = [0, 1, 2].map((k) => Math.ceil((max[k] - min[k]) / h) + 1);
  const [nx, ny, nz] = N, at = (i, j, k) => i + nx * (j + ny * k);
  const g = new Float32Array(nx * ny * nz);
  // Measure block by block, and only look closely where the surface can be
  const B = 5, far = B * h * 0.87 * 1.7 + 0.012;
  for (let c = 0; c < nz; c += B) for (let b = 0; b < ny; b += B) for (let a = 0; a < nx; a += B) {
    const m = f(min[0] + (a + B / 2) * h, min[1] + (b + B / 2) * h, min[2] + (c + B / 2) * h);
    const skip = Math.abs(m) > far;
    for (let k = c; k < Math.min(nz, c + B); k++) for (let j = b; j < Math.min(ny, b + B); j++) for (let i = a; i < Math.min(nx, a + B); i++) g[at(i, j, k)] = skip ? m : f(min[0] + i * h, min[1] + j * h, min[2] + k * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => g[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]);
    let n = 0, x = 0, y = 0, z = 0;
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += mix(a & 1, b & 1, t); y += mix((a >> 1) & 1, (b >> 1) & 1, t); z += mix(a >> 2, b >> 2, t); n++; }
    if (!n) continue;
    id[at(i, j, k)] = pos.length / 3;
    pos.push(min[0] + (i + x / n) * h, min[1] + (j + y / n) * h, min[2] + (k + z / n) * h);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? tri.push(a, c, b, a, d, c) : tri.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = g[at(i, j, k)] < 0;
    if (s !== g[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== g[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== g[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  // Settle every point on the true surface
  const e = 0.0012;
  const grad = (x, y, z) => [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)].map((v) => v / (2 * e));
  for (let i = 0; i < pos.length; i += 3) for (let s = 0; s < 2; s++) {
    const d = f(pos[i], pos[i + 1], pos[i + 2]), q = grad(pos[i], pos[i + 1], pos[i + 2]), l2 = Math.max(0.2, q[0] ** 2 + q[1] ** 2 + q[2] ** 2), m = clamp(d / l2, -h * 0.5, h * 0.5);
    for (let c = 0; c < 3; c++) pos[i + c] -= q[c] * m * 0.8;
  }
  return { pos, tri, grad };
}

/** One solid, start to finish (runs in its own thread). */
async function make(p) {
  await MeshoptSimplifier.ready;
  const out = { pos: [], nor: [], part: [], bone: [], weight: [], index: [] };
  const { pos, tri, grad } = carve(p);
  // Throw away what is buried in something else (jacket under the pack, and so on)
  const others = PARTS.filter((q) => q !== p && q.id !== 9);
  const n0 = pos.length / 3, deep = new Uint8Array(n0);
  for (let i = 0; i < n0; i++) deep[i] = others.some((q) => { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; for (let c = 0; c < 3; c++) { const v = [x, y, z][c]; if (v < q.min[c] || v > q.max[c]) return false; } return q.f(x, y, z) < -0.007; }) ? 1 : 0;
  const kept = [];
  for (let i = 0; i < tri.length; i += 3) if (!(deep[tri[i]] && deep[tri[i + 1]] && deep[tri[i + 2]])) kept.push(tri[i], tri[i + 1], tri[i + 2]);
  const [slim] = MeshoptSimplifier.simplify(new Uint32Array(kept), new Float32Array(pos), 3, Math.floor((kept.length * p.keep) / 3) * 3, 0.02, []);
  const map = new Map();
  for (const v of slim) {
    if (!map.has(v)) {
      map.set(v, map.size);
      const q = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], g = grad(...q), l = Math.hypot(...g) || 1;
      out.pos.push(...q);
      out.nor.push(g[0] / l, g[1] / l, g[2] / l);
      out.part.push(p.id);
      const w = p.bones(q).filter(([, k]) => k > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 3), sum = w.reduce((s, [, k]) => s + k, 0);
      while (w.length < 3) w.push(["hips", 0]);
      out.bone.push(...w.map(([b]) => BONES.indexOf(b)));
      out.weight.push(...w.map(([, k]) => k / sum));
    }
    out.index.push(map.get(v));
  }
  return { ...out, note: `${p.name.padEnd(9)} ${n0} → ${map.size} points, ${slim.length / 3} faces` };
}
if (!isMainThread) {
  parentPort.postMessage(await make(PARTS[workerData]));
  process.exit(0);
}
const out = { pos: [], nor: [], part: [], bone: [], weight: [], index: [] };
{
  const done = [], queue = PARTS.map((_, i) => i);
  const lane = async () => {
    for (let i; (i = queue.shift()) !== undefined; )
      done[i] = await new Promise((ok, no) => new Worker(fileURLToPath(import.meta.url), { workerData: i }).once("message", ok).once("error", no));
  };
  await Promise.all(Array.from({ length: 5 }, lane));
  for (const d of done) {
    const base = out.pos.length / 3;
    for (const k of ["pos", "nor", "part", "bone", "weight"]) for (const v of d[k]) out[k].push(v);
    for (const v of d.index) out.index.push(v + base);
    console.log(d.note);
  }
}

/* Self-shadowing: how much sky each point sees, and where the opening points ---------------------- */
const n = out.pos.length / 3;
const geo = new THREE.BufferGeometry();
geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(out.pos), 3));
geo.setIndex(out.index.slice());
const bvh = new MeshBVH(geo, { maxLeafTris: 6 });
const ray = new THREE.Ray(), dir = new THREE.Vector3(), nn = new THREE.Vector3(), tx = new THREE.Vector3(), ty = new THREE.Vector3();
const SAMPLES = 96, ao = new Float32Array(n), bent = new Float32Array(n * 3);
for (let i = 0; i < n; i++) {
  nn.set(out.nor[i * 3], out.nor[i * 3 + 1], out.nor[i * 3 + 2]);
  tx.set(Math.abs(nn.y) > 0.9 ? 1 : 0, Math.abs(nn.y) > 0.9 ? 0 : 1, 0).cross(nn).normalize();
  ty.crossVectors(nn, tx);
  const j = hash(i, 3, 7);
  let open = 0;
  const b = new THREE.Vector3();
  for (let s = 0; s < SAMPLES; s++) {
    const u = (s + 0.5) / SAMPLES, a = (s * 0.61803398875 + j) * 6.2831853, r = Math.sqrt(u);
    dir.copy(nn).multiplyScalar(Math.sqrt(1 - u)).addScaledVector(tx, r * Math.cos(a)).addScaledVector(ty, r * Math.sin(a));
    ray.origin.set(out.pos[i * 3], out.pos[i * 3 + 1], out.pos[i * 3 + 2]).addScaledVector(nn, 0.0035);
    ray.direction.copy(dir);
    const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, 0.7);
    const v = h ? clamp(h.distance / 0.7) ** 2 * 0.6 : 1;
    open += v;
    b.addScaledVector(dir, v);
  }
  ao[i] = open / SAMPLES;
  b.normalize();
  bent.set([b.x, b.y, b.z], i * 3);
}

/* Pack: byte planes, each stored as steps from the point before ---------------------------------- */
const lo = [0, 1, 2].map((c) => Math.min(...Array.from({ length: n }, (_, i) => out.pos[i * 3 + c])));
const hi = [0, 1, 2].map((c) => Math.max(...Array.from({ length: n }, (_, i) => out.pos[i * 3 + c])));
const delta = (a, bits) => { const v = new Uint8Array(a.length * (bits / 8)); let p = 0; a.forEach((x, i) => { const d = (x - p) & (2 ** bits - 1); p = x; if (bits === 8) v[i] = d; else { const zz = d < 32768 ? d << 1 : ((65536 - d) << 1) - 1; v[i] = zz & 255; v[a.length + i] = zz >> 8; } }); return v; };
const chunks = [];
for (let c = 0; c < 3; c++) chunks.push(delta(Array.from({ length: n }, (_, i) => Math.round(((out.pos[i * 3 + c] - lo[c]) / (hi[c] - lo[c])) * 32767)), 16));
const s8 = (v) => Math.round(clamp(v, -1, 1) * 127) & 255;
for (let c = 0; c < 3; c++) chunks.push(delta(Array.from({ length: n }, (_, i) => s8(out.nor[i * 3 + c])), 8));
for (let c = 0; c < 3; c++) chunks.push(delta(Array.from({ length: n }, (_, i) => s8(Math.round(bent[i * 3 + c] * 42) / 42)), 8));
chunks.push(delta(Array.from(ao, (v) => Math.round(v * 85) * 3), 8));
chunks.push(delta(out.part, 8));
for (let c = 0; c < 3; c++) chunks.push(delta(Array.from({ length: n }, (_, i) => out.bone[i * 3 + c]), 8));
for (let c = 0; c < 2; c++) chunks.push(delta(Array.from({ length: n }, (_, i) => Math.round(out.weight[i * 3 + c] * 255)), 8));
chunks.push(delta(out.index, 16));
const head = Buffer.from(JSON.stringify({ n, faces: out.index.length / 3, lo, hi, joints: BONES.map((b) => J[b]) }));
const len = Buffer.alloc(4);
len.writeUInt32LE(head.length);
const gz = gzipSync(Buffer.concat([len, head, ...chunks.map((c) => Buffer.from(c.buffer, c.byteOffset, c.byteLength))]), { level: 9 });
fs.writeFileSync(path.join(root, "src/city/scene/roof/person.bin"), gz);
console.log(`${n} points, ${out.index.length / 3} faces → ${(gz.length / 1024).toFixed(0)} KB in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
