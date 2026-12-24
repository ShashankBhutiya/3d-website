import * as THREE from "three";

/** Builds the small instanced models of the city (roofs, kerbs): a few corners each, one mesh per kit. */
export type V3 = [number, number, number];
/** Colour, then the finish (each kit's shader knows its own list). */
export type Skin = [number, number, number, number];

export class Parts {
  private pos: number[] = [];
  private nor: number[] = [];
  private skin: number[] = [];
  private uv: number[] = [];
  private spot: number[] = [];
  private item: number[] = [];
  private index: number[] = [];
  private now = { spot: [0, 0, 0, 1], item: [0, 0] };
  private n = 0;
  /** Corners drawn when a roof is far away. */
  coarse = 0;

  /** x, z: where on the roof (−0.5 … 0.5). reach: half its size. odds: how often. need: smallest roof (m²) that has room. */
  add(x: number, z: number, reach: number, odds: number, need: number, make: () => void) {
    this.now = { spot: [x, z, reach, odds], item: [this.n++, need] };
    make();
  }
  mark() {
    this.coarse = this.index.length;
  }
  private vert(p: V3, n: V3, s: Skin, u = 0, v = 0) {
    this.pos.push(...p);
    this.uv.push(u, v);
    this.nor.push(...n);
    this.skin.push(...s);
    this.spot.push(...this.now.spot);
    this.item.push(...this.now.item);
    return this.pos.length / 3 - 1;
  }
  quad(a: V3, b: V3, c: V3, d: V3, s: Skin, both = false) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    const m: V3 = [n[0] / l, n[1] / l, n[2] / l];
    const i = [a, b, c, d].map((p, j) => this.vert(p, m, s, j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0));
    this.index.push(i[0], i[1], i[2], i[0], i[2], i[3]);
    if (both) this.quad(d, c, b, a, s);
  }
  /** A tuft of leaves: a square patch anywhere, lit as if it lay on a round crown (`out`: away from the middle). */
  tuft(c: V3, x: V3, y: V3, out: V3, s: Skin) {
    const at = (i: number, j: number): V3 => [c[0] + x[0] * i + y[0] * j, c[1] + x[1] * i + y[1] * j, c[2] + x[2] * i + y[2] * j];
    const i = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.vert(at(a, b), out, s, (a + 1) / 2, (b + 1) / 2));
    this.index.push(i[0], i[1], i[2], i[0], i[2], i[3]);
  }
  /** c: middle of the underside. */
  box(c: V3, w: number, h: number, d: number, s: Skin, top: Skin = s) {
    const [x0, x1, y0, y1, z0, z1] = [c[0] - w / 2, c[0] + w / 2, c[1], c[1] + h, c[2] - d / 2, c[2] + d / 2];
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], s);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], s);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], s);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], s);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top);
  }
  /** An upright drum with a lid; the lid may rise to a cone. */
  drum(c: V3, r0: number, r1: number, h: number, s: Skin, lid = 0, top: Skin = s, n = 7) {
    const ring = (y: number, r: number, lean: number) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return this.vert([c[0] + Math.cos(a) * r, y, c[2] - Math.sin(a) * r], [Math.cos(a) * (1 - lean), lean, -Math.sin(a) * (1 - lean)], lean > 0.5 ? top : s);
      });
    const a = ring(c[1], r0, 0);
    const b = ring(c[1] + h, r1, 0);
    const e = ring(c[1] + h, r1, 0.8);
    const m = this.vert([c[0], c[1] + h + lid, c[2]], [0, 1, 0], top);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.index.push(a[i], a[j], b[j], a[i], b[j], b[i], m, e[i], e[j]);
    }
  }
  /** A thin three-sided member between two points. */
  bar(a: V3, b: V3, w: number, s: Skin) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const u = new THREE.Vector3(0, 1, 0).cross(d);
    if (u.lengthSq() < 0.01) u.set(1, 0, 0);
    u.normalize();
    const v = new THREE.Vector3().crossVectors(d, u);
    const ring = (p: V3) =>
      [0, 1, 2].map((k) => {
        const t = (k / 3) * Math.PI * 2;
        const n = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t));
        return this.vert([p[0] + n.x * w * 0.6, p[1] + n.y * w * 0.6, p[2] + n.z * w * 0.6], [n.x, n.y, n.z], s);
      });
    const p = ring(a);
    const q = ring(b);
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      this.index.push(p[i], p[j], q[j], p[i], q[j], q[i]);
    }
  }
  attributes() {
    const g = new THREE.BufferGeometry();
    const f = (name: string, a: number[], n: number) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(a), n));
    f("position", this.pos, 3);
    f("normal", this.nor, 3);
    f("aSkin", this.skin, 4);
    f("aSpot", this.spot, 4);
    f("aItem", this.item, 2);
    f("aUv", this.uv, 2);
    g.setIndex(this.index);
    return g;
  }
}

export interface Spot {
  x: number;
  y: number;
  z: number;
  /** Half its width and its height, for culling. */
  r: number;
  h: number;
}

/**
 * Splits instances into squares of the map, each its own mesh, so whatever is out of view or far away costs nothing.
 * `write` gives each instance attribute's numbers. `few`: corners drawn from far away.
 */
export function chunks<T extends Spot>(base: THREE.BufferGeometry, list: T[], attributes: Record<string, [number, (t: T) => number[]]>, material: THREE.Material, few: number, cell = 240) {
  const cells = new Map<string, T[]>();
  for (const t of list) {
    const key = `${Math.floor(t.x / cell)},${Math.floor(t.z / cell)}`;
    const c = cells.get(key);
    if (c) c.push(t);
    else cells.set(key, [t]);
  }
  return [...cells.values()].map((mine) => {
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    for (const [name, a] of Object.entries(base.attributes)) g.setAttribute(name, a);
    for (const [name, [size, of]] of Object.entries(attributes)) g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(mine.flatMap(of)), size));
    g.instanceCount = mine.length;
    const box = new THREE.Box3();
    for (const t of mine) box.expandByPoint(new THREE.Vector3(t.x - t.r, t.y - 1, t.z - t.r)).expandByPoint(new THREE.Vector3(t.x + t.r, t.y + t.h, t.z + t.r));
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const mesh = new THREE.Mesh(g, material);
    /** `far`: where it disappears, `coarse`: where it loses its smaller parts. */
    const look = (eye: THREE.Vector3, far: number, coarse: number) => {
      const d = eye.distanceTo(g.boundingSphere!.center) - g.boundingSphere!.radius;
      mesh.visible = d < far;
      g.setDrawRange(0, d > coarse ? few : base.index!.count);
    };
    return { mesh, look };
  });
}
