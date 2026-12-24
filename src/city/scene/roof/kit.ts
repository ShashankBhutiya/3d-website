import * as THREE from "three";

/**
 * A model-making kit for the rooftop: boxes, pipes, turned shapes and cloth, all collected
 * into one mesh. Runs in the browser and in the light baker, so both see identical vertices.
 */
export type V3 = [number, number, number];

/** Materials the roof shader knows. */
export const M = {
  concrete: 0,
  plaster: 1,
  brick: 2,
  pipe: 3,
  tank: 4,
  plastic: 5,
  cloth: 6,
  glass: 7,
  lamp: 8,
  steel: 9,
  leaf: 10,
  wood: 11,
  rubber: 12,
  tea: 13,
  syrup: 14,
  paper: 15,
  clay: 16,
  weave: 17,
  screen: 18,
  enamel: 19,
  canvas: 20,
} as const;

export interface Look {
  m: number;
  /** Matte colour (linear). */
  c: V3;
  /** Light given off, in the city's units (0 = none). */
  e?: number;
  seed?: number;
}

/** Where things are being placed: the matrix, and the one that turns normals. */
interface Place {
  m: THREE.Matrix4;
  e: number[];
  n: number[];
}
const placeOf = (m: THREE.Matrix4): Place => ({ m, e: m.elements, n: new THREE.Matrix3().getNormalMatrix(m).elements });

export class Kit {
  readonly pos: number[] = [];
  readonly nor: number[] = [];
  readonly uv: number[] = [];
  readonly col: number[] = [];
  readonly look: number[] = [];
  readonly index: number[] = [];
  private stack: Place[] = [placeOf(new THREE.Matrix4())];

  get count() {
    return this.pos.length / 3;
  }
  /** Everything built inside `fn` is placed at `at`, turned by `ry` (then tilted). */
  place(at: V3, ry: number, fn: () => void, tilt: V3 = [0, 0, 0], scale = 1) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt[0], ry, tilt[2], "YXZ")), new THREE.Vector3(scale, scale, scale));
    this.stack.push(placeOf(m.premultiply(this.stack[this.stack.length - 1].m)));
    fn();
    this.stack.pop();
  }
  private vert(p: V3, n: V3, u: number, v: number, k: Look) {
    const { e, n: q } = this.stack[this.stack.length - 1];
    const [x, y, z] = p;
    const [a, b, c] = n;
    this.pos.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    const nx = q[0] * a + q[3] * b + q[6] * c;
    const ny = q[1] * a + q[4] * b + q[7] * c;
    const nz = q[2] * a + q[5] * b + q[8] * c;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    this.nor.push(nx / l, ny / l, nz / l);
    this.uv.push(u, v);
    this.col.push(k.c[0], k.c[1], k.c[2]);
    this.look.push(k.m, k.seed ?? 0, k.e ?? 0);
    return this.pos.length / 3 - 1;
  }
  /** A grid surface; `f(u,v)` gives the point, normals come from its slope. */
  sheet(f: (u: number, v: number) => V3, nu: number, nv: number, k: Look, o: { size?: [number, number]; flip?: boolean; both?: boolean; /** Half the thickness of a two-sided sheet. */ gap?: number } = {}) {
    const [su, sv] = o.size ?? [1, 1];
    const E = 1e-3;
    const make = (flip: boolean, push: number) => {
      const row: number[][] = [];
      for (let j = 0; j <= nv; j++) {
        row.push([]);
        for (let i = 0; i <= nu; i++) {
          const u = i / nu;
          const v = j / nv;
          const p = f(u, v);
          const a = f(Math.min(1, u + E), v);
          const b = f(Math.max(0, u - E), v);
          const c = f(u, Math.min(1, v + E));
          const d = f(u, Math.max(0, v - E));
          const x: V3 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
          const y: V3 = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
          const n: V3 = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
          const l = (Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1) * (flip ? -1 : 1);
          const m: V3 = [n[0] / l, n[1] / l, n[2] / l];
          row[j].push(this.vert([p[0] + m[0] * push, p[1] + m[1] * push, p[2] + m[2] * push], m, u * su, v * sv, k));
        }
      }
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const [a, b, c, d] = [row[j][i], row[j][i + 1], row[j + 1][i + 1], row[j + 1][i]];
          if (flip) this.index.push(a, c, b, a, d, c);
          else this.index.push(a, b, c, a, c, d);
        }
    };
    make(!!o.flip, o.both ? (o.gap ?? 0.0015) : 0);
    if (o.both) make(!o.flip, o.gap ?? 0.0015);
  }
  /** Box by its centre and size, edges slightly rounded so they catch light. `cell` splits big faces for baked light. */
  box(c: V3, s: V3, k: Look, o: { cell?: number; bevel?: number; skip?: string } = {}) {
    const [w, h, d] = s;
    const r = Math.min(o.bevel ?? 0.006, w * 0.2, h * 0.2, d * 0.2);
    const cell = o.cell ?? 0.6;
    const faces: [string, V3, V3, V3, number, number, number][] = [
      ["+z", [1, 0, 0], [0, 1, 0], [0, 0, 1], w, h, d],
      ["-z", [-1, 0, 0], [0, 1, 0], [0, 0, -1], w, h, d],
      ["+x", [0, 0, -1], [0, 1, 0], [1, 0, 0], d, h, w],
      ["-x", [0, 0, 1], [0, 1, 0], [-1, 0, 0], d, h, w],
      ["+y", [1, 0, 0], [0, 0, -1], [0, 1, 0], w, d, h],
      ["-y", [1, 0, 0], [0, 0, 1], [0, -1, 0], w, d, h],
    ];
    for (const [name, X, Y, N, a, b, t] of faces) {
      if (o.skip?.includes(name)) continue;
      const nu = Math.max(1, Math.min(120, Math.ceil(a / cell)));
      const nv = Math.max(1, Math.min(120, Math.ceil(b / cell)));
      const us = [0, ...Array.from({ length: nu + 1 }, (_, i) => r + ((a - 2 * r) * i) / nu), a];
      const vs = [0, ...Array.from({ length: nv + 1 }, (_, i) => r + ((b - 2 * r) * i) / nv), b];
      const row: number[][] = [];
      vs.forEach((v, j) => {
        row.push([]);
        us.forEach((u, i) => {
          // Outer ring of vertices folds over the edge: position pulled in, normal turned 45°.
          const eu = i === 0 ? -1 : i === us.length - 1 ? 1 : 0;
          const ev = j === 0 ? -1 : j === vs.length - 1 ? 1 : 0;
          const x = u - a / 2;
          const y = v - b / 2;
          const z = t / 2 - (eu || ev ? r * (eu && ev ? 0.58 : 0.29) : 0);
          const px = x - eu * r * 0.29;
          const py = y - ev * r * 0.29;
          const n: V3 = [N[0] + X[0] * eu + Y[0] * ev, N[1] + X[1] * eu + Y[1] * ev, N[2] + X[2] * eu + Y[2] * ev];
          const l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
          row[j].push(
            this.vert(
              [c[0] + X[0] * px + Y[0] * py + N[0] * z, c[1] + X[1] * px + Y[1] * py + N[1] * z, c[2] + X[2] * px + Y[2] * py + N[2] * z],
              [n[0] / l, n[1] / l, n[2] / l],
              name[1] === "y" ? c[0] + x : u,
              name[1] === "y" ? c[2] - y : v,
              k,
            ),
          );
        });
      });
      for (let j = 0; j < vs.length - 1; j++)
        for (let i = 0; i < us.length - 1; i++) this.index.push(row[j][i], row[j][i + 1], row[j + 1][i + 1], row[j][i], row[j + 1][i + 1], row[j + 1][i]);
    }
  }
  /** Plain box with sharp edges: four corners a side, for things seen from afar. */
  block(c: V3, s: V3, k: Look, skip = "") {
    const [w, h, d] = [s[0] / 2, s[1] / 2, s[2] / 2];
    const faces: [string, V3, V3, V3, number, number][] = [
      ["+z", [w, 0, 0], [0, h, 0], [0, 0, d], s[0], s[1]],
      ["-z", [-w, 0, 0], [0, h, 0], [0, 0, -d], s[0], s[1]],
      ["+x", [0, 0, -d], [0, h, 0], [w, 0, 0], s[2], s[1]],
      ["-x", [0, 0, d], [0, h, 0], [-w, 0, 0], s[2], s[1]],
      ["+y", [w, 0, 0], [0, 0, -d], [0, h, 0], s[0], s[2]],
      ["-y", [w, 0, 0], [0, 0, d], [0, -h, 0], s[0], s[2]],
    ];
    for (const [name, X, Y, N, a, b] of faces) {
      if (skip.includes(name)) continue;
      const l = Math.hypot(...N) || 1;
      const n: V3 = [N[0] / l, N[1] / l, N[2] / l];
      const at = (x: number, y: number) => this.vert([c[0] + N[0] + X[0] * x + Y[0] * y, c[1] + N[1] + X[1] * x + Y[1] * y, c[2] + N[2] + X[2] * x + Y[2] * y], n, ((x + 1) / 2) * a, ((y + 1) / 2) * b, k);
      const [p, q, r, t] = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
      this.index.push(p, q, r, p, r, t);
    }
  }
  /** Pipe or cable through points. */
  tube(pts: V3[], r: number | ((t: number) => number), k: Look, sides = 8, caps = true) {
    const P = pts.map((p) => new THREE.Vector3(...p));
    const T = P.map((_, i) => new THREE.Vector3().subVectors(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)]).normalize());
    const N = new THREE.Vector3();
    const ref = Math.abs(T[0].y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    N.crossVectors(T[0], ref).normalize();
    const B = new THREE.Vector3();
    const rows: number[][] = [];
    let len = 0;
    P.forEach((p, i) => {
      N.addScaledVector(T[i], -N.dot(T[i])).normalize();
      B.crossVectors(T[i], N);
      if (i) len += p.distanceTo(P[i - 1]);
      const rr = typeof r === "function" ? r(i / Math.max(1, P.length - 1)) : r;
      rows.push([]);
      for (let s = 0; s <= sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        const cx = Math.cos(a);
        const sy = Math.sin(a);
        const n: V3 = [N.x * cx + B.x * sy, N.y * cx + B.y * sy, N.z * cx + B.z * sy];
        rows[i].push(this.vert([p.x + n[0] * rr, p.y + n[1] * rr, p.z + n[2] * rr], n, (s / sides) * Math.PI * 2 * rr, len, k));
      }
    });
    for (let i = 0; i < rows.length - 1; i++) for (let s = 0; s < sides; s++) this.index.push(rows[i][s], rows[i + 1][s + 1], rows[i][s + 1], rows[i][s], rows[i + 1][s], rows[i + 1][s + 1]);
    if (caps)
      for (const e of [0, P.length - 1]) {
        const n = T[e].clone().multiplyScalar(e ? 1 : -1);
        const nn: V3 = [n.x, n.y, n.z];
        const m = this.vert([P[e].x, P[e].y, P[e].z], nn, 0, 0, k);
        const ring = rows[e].map((v) => {
          const i = (v - 0) * 3;
          void i;
          return v;
        });
        const base = this.count;
        ring.forEach((v) => {
          this.pos.push(this.pos[v * 3], this.pos[v * 3 + 1], this.pos[v * 3 + 2]);
          this.nor.push(this.nor[m * 3], this.nor[m * 3 + 1], this.nor[m * 3 + 2]);
          this.uv.push(0, 0);
          this.col.push(...k.c);
          this.look.push(k.m, k.seed ?? 0, k.e ?? 0);
        });
        for (let s = 0; s < sides; s++) this.index.push(m, base + s + (e ? 0 : 1), base + s + (e ? 1 : 0));
      }
  }
  /** Straight pipe split along its length (baked light needs the points). */
  pipe(a: V3, b: V3, r: number, k: Look, sides = 8, step = 0.45) {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
    this.tube(Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, a[2] + ((b[2] - a[2]) * i) / n]), r, k, sides);
  }
  /** Turned shape: profile of [radius, height], bottom to top. Sharp corners where a point repeats. */
  turn(profile: [number, number][], k: Look, sides = 20) {
    const slope = (i: number, j: number) => {
      const dx = profile[j][0] - profile[i][0];
      const dy = profile[j][1] - profile[i][1];
      const l = Math.hypot(dx, dy) || 1;
      return [dy / l, -dx / l];
    };
    let run = 0;
    const rows: number[][] = [];
    profile.forEach(([r, y], i) => {
      const prev = i ? slope(i - 1, i) : slope(0, 1);
      const next = i < profile.length - 1 ? slope(i, i + 1) : prev;
      const same = i < profile.length - 1 && profile[i + 1][0] === r && profile[i + 1][1] === y;
      const dup = i > 0 && profile[i - 1][0] === r && profile[i - 1][1] === y;
      const n = same ? prev : dup ? next : [prev[0] + next[0], prev[1] + next[1]];
      const l = Math.hypot(n[0], n[1]) || 1;
      if (i) run += Math.hypot(r - profile[i - 1][0], y - profile[i - 1][1]);
      rows.push([]);
      for (let s = 0; s <= sides; s++) {
        const a = -(s / sides) * Math.PI * 2;
        rows[i].push(this.vert([Math.cos(a) * r, y, Math.sin(a) * r], [(Math.cos(a) * n[0]) / l, n[1] / l, (Math.sin(a) * n[0]) / l], (s / sides) * Math.PI * 2 * Math.max(r, 0.05), run, k));
      }
    });
    for (let i = 0; i < rows.length - 1; i++) for (let s = 0; s < sides; s++) this.index.push(rows[i][s], rows[i][s + 1], rows[i + 1][s + 1], rows[i][s], rows[i + 1][s + 1], rows[i + 1][s]);
  }
  turnAt(at: V3, profile: [number, number][], k: Look, sides = 12) {
    this.place(at, 0, () => this.turn(profile, k, sides));
  }
  ball(at: V3, r: number, k: Look, sides = 10) {
    this.place(at, 0, () => this.turn(Array.from({ length: Math.ceil(sides / 2) + 1 }, (_, i, ) => { const a = -Math.PI / 2 + (i / Math.ceil(sides / 2)) * Math.PI; return [Math.max(1e-4, Math.cos(a) * r), Math.sin(a) * r] as [number, number]; }), k, sides));
  }

  /** Everything built so far, packed for the graphics card. */
  model(): Model {
    const n = this.count;
    const normal = new Int8Array(n * 4);
    const colour = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        normal[i * 4 + k] = Math.round(this.nor[i * 3 + k] * 127);
        colour[i * 4 + k] = Math.round(Math.sqrt(Math.min(1, this.col[i * 3 + k])) * 255);
      }
    return { position: new Float32Array(this.pos), normal, colour, look: new Float32Array(this.look), uv: new Float32Array(this.uv), light: new Uint8Array(n * 4), dir: new Int8Array(n * 4), index: new Uint32Array(this.index) };
  }
}

/** A finished model as plain arrays, so that it can be made on another thread. */
export interface Model {
  position: Float32Array;
  normal: Int8Array;
  colour: Uint8Array;
  look: Float32Array;
  uv: Float32Array;
  /** Light worked out ahead of time: colour (shared exponent) and main direction. Zero until filled in. */
  light: Uint8Array;
  dir: Int8Array;
  index: Uint32Array;
}

export function geometryOf(m: Model, index = m.index) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(m.position, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(m.normal, 4, true));
  g.setAttribute("aCol", new THREE.BufferAttribute(m.colour, 4, true));
  g.setAttribute("aLook", new THREE.BufferAttribute(m.look, 3));
  g.setAttribute("aUv", new THREE.BufferAttribute(m.uv, 2));
  g.setAttribute("aLight", new THREE.BufferAttribute(m.light, 4, true));
  g.setAttribute("aDir", new THREE.BufferAttribute(m.dir, 4, true));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  return g;
}
