import * as THREE from "three";
import { FACADE_GLSL } from "./facade";
import { city, CITY_GLSL } from "./light";

/**
 * Buildings that are more than a box: lofted, tapered, arched. Each wall carries its own
 * metre grid, so the same facade shader (rooms, balconies, stains) works on any shape.
 */
export type P2 = [number, number];
type V3 = [number, number, number];

/** What a face is made of. Styles 0–4 are facades (see facade.ts); 8 metal panels, 9 wet deck, 10 white composite, 11 steel, 12 pale stone. */
export interface Skin {
  seed: number;
  style: number;
  /** District colour index, −1 for the city's cyan, −2 for the spire (floors light with the climb). */
  district?: number;
  /** Light strips: above 0.45 along the top edge, above 0.78 on the corners too. */
  led?: number;
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Corner points of a regular polygon, ordered so walls face outwards. */
export const ngon = (n: number, r: number, turn = 0, cx = 0, cz = 0): P2[] =>
  Array.from({ length: n }, (_, k) => {
    const a = turn - (k / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  });
/** A rectangle, optionally turned. */
export const rect = (w: number, d: number, turn = 0, cx = 0, cz = 0): P2[] => {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return ([[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]] as P2[]).map(([x, z]) => [cx + x * c + z * s, cz - x * s + z * c]);
};

export class Build {
  private pos: number[] = [];
  private nor: number[] = [];
  private tan: number[] = [];
  private uv: number[] = [];
  private size: number[] = [];
  private info: number[] = [];
  private ix: number[] = [];

  vert(p: V3, n: V3, t: V3, u: number, v: number, sw: number, sh: number, k: Skin) {
    this.pos.push(...p);
    this.nor.push(...n);
    this.tan.push(...t);
    this.uv.push(u, v);
    this.size.push(sw, sh);
    this.info.push(k.seed, k.style, k.district ?? -1, k.led ?? 0);
    return this.pos.length / 3 - 1;
  }
  /** Four corners seen from outside: lower left, lower right, upper right, upper left. */
  quad(a: V3, b: V3, c: V3, d: V3, k: Skin, uv?: [P2, P2, P2, P2], size?: P2) {
    const t = unit(sub(b, a));
    const n = unit(cross(t, sub(d, a)));
    const w = Math.hypot(...sub(b, a));
    const h = Math.hypot(...sub(d, a));
    const m = uv ?? [[0, 0], [w, 0], [w, h], [0, h]];
    const s = size ?? [w, h];
    const i = [a, b, c, d].map((p, j) => this.vert(p, n, t, m[j][0], m[j][1], s[0], s[1], k));
    this.ix.push(i[0], i[1], i[2], i[0], i[2], i[3]);
  }
  /** Walls through a stack of outlines with the same number of corners. */
  loft(rings: { y: number; pts: P2[] }[], k: Skin, o: { lift?: number; smooth?: boolean } = {}) {
    const lift = o.lift ?? 0;
    const y0 = rings[0].y;
    const n = rings[0].pts.length;
    const H = rings[rings.length - 1].y - y0 + lift;
    for (let f = 0; f < n; f++) {
      const g = (f + 1) % n;
      const base = Math.max(...rings.map((r) => Math.hypot(r.pts[g][0] - r.pts[f][0], r.pts[g][1] - r.pts[f][1])));
      const row: [number, number][] = [];
      rings.forEach((r, j) => {
        const A: V3 = [r.pts[f][0], r.y, r.pts[f][1]];
        const B: V3 = [r.pts[g][0], r.y, r.pts[g][1]];
        const q = rings[Math.min(j + 1, rings.length - 1)];
        const p = rings[Math.max(j - (j === rings.length - 1 ? 1 : 0), 0)];
        const t = unit(sub(B, A));
        const up: V3 = [(q.pts[f][0] + q.pts[g][0] - p.pts[f][0] - p.pts[g][0]) / 2, q.y - p.y, (q.pts[f][1] + q.pts[g][1] - p.pts[f][1] - p.pts[g][1]) / 2];
        const nrm = unit(cross(t, up));
        let na = nrm;
        let nb = nrm;
        if (o.smooth) {
          // Rounded: normals follow the outline, not the facet.
          const c = r.pts.reduce((s, e) => [s[0] + e[0] / n, s[1] + e[1] / n] as P2, [0, 0] as P2);
          na = unit([A[0] - c[0], nrm[1], A[2] - c[1]]);
          nb = unit([B[0] - c[0], nrm[1], B[2] - c[1]]);
        }
        const skin = { ...k, seed: (k.seed + f * 0.137) % 1 };
        row.push([this.vert(A, na, t, 0, r.y - y0 + lift, base, H, skin), this.vert(B, nb, t, base, r.y - y0 + lift, base, H, skin)]);
      });
      for (let j = 0; j < row.length - 1; j++) this.ix.push(row[j][0], row[j][1], row[j + 1][1], row[j][0], row[j + 1][1], row[j + 1][0]);
    }
  }
  cap(pts: P2[], y: number, k: Skin, up = true) {
    const c = pts.reduce((s, e) => [s[0] + e[0] / pts.length, s[1] + e[1] / pts.length] as P2, [0, 0] as P2);
    const n: V3 = [0, up ? 1 : -1, 0];
    // The tangent grows from 1 at the edge by the distance to it, so a deck knows where its rail is.
    const deep = Math.min(
      ...pts.map((p, i) => {
        const q = pts[(i + 1) % pts.length];
        return Math.abs((q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0])) / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1);
      }),
    );
    const at = (p: P2, inner: number) => this.vert([p[0], y, p[1]], n, [1 + inner, 0, 0], p[0], p[1], 9999, 9999, k);
    const m = at(c, deep);
    const ring = pts.map((p) => at(p, 0));
    ring.forEach((v, i) => {
      const w = ring[(i + 1) % ring.length];
      this.ix.push(m, up ? v : w, up ? w : v);
    });
  }
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, wall: Skin, roof?: Skin | null, under?: Skin, lift = 0) {
    const pts = rect(x1 - x0, z1 - z0, 0, (x0 + x1) / 2, (z0 + z1) / 2);
    this.loft([{ y: y0, pts }, { y: y1, pts }], wall, { lift });
    if (roof !== null) this.cap(pts, y1, roof ?? { ...wall, style: 9 });
    if (under) this.cap(pts, y0, under, false);
  }
  /** A straight member between two points (steel). */
  bar(a: V3, b: V3, w: number, k: Skin) {
    const d = unit(sub(b, a));
    const side = unit(Math.abs(d[1]) > 0.9 ? cross(d, [1, 0, 0]) : cross(d, [0, 1, 0]));
    const up = cross(side, d);
    const c = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P2[]).map(([s, u]) => [side[0] * s * w * 0.5 + up[0] * u * w * 0.5, side[1] * s * w * 0.5 + up[1] * u * w * 0.5, side[2] * s * w * 0.5 + up[2] * u * w * 0.5] as V3);
    const add = (p: V3, q: V3): V3 => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.quad(add(a, c[i]), add(a, c[j]), add(b, c[j]), add(b, c[i]), k);
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    const f = (name: string, a: number[], n: number) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(a), n));
    f("position", this.pos, 3);
    f("normal", this.nor, 3);
    f("aTan", this.tan, 3);
    f("aUv", this.uv, 2);
    f("aSize", this.size, 2);
    f("aInfo", this.info, 4);
    g.setIndex(this.ix);
    return g;
  }
}

const vert = /* glsl */ `
attribute vec3 aTan;
attribute vec2 aUv;
attribute vec2 aSize;
attribute vec4 aInfo;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vT;
varying vec2 vM;
flat varying vec2 vSize;
flat varying vec4 vInfo;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vT = mat3(modelMatrix) * aTan;
  vM = aUv; vSize = aSize; vInfo = aInfo;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const frag = /* glsl */ `
varying vec3 vWP;
varying vec3 vN;
varying vec3 vT;
varying vec2 vM;
flat varying vec2 vSize;
flat varying vec4 vInfo;
uniform float uLitY;
uniform float uPulse;
${FACADE_GLSL}
void main() {
  float seed = vInfo.x, style = vInfo.y, dist = vInfo.z, led = vInfo.w;
  vec3 ray = normalize(vWP - cameraPosition);
  vec3 N = normalize(vN), T = normalize(vT - N * dot(vT, N)), B = cross(N, T);
  bool spire = dist < -1.5;
  vec3 accent = dist > -0.5 ? districtColor(dist) : uCyan;
  float boost = dist > -0.5 ? (1.0 - step(0.5, abs(dist - uDistrict))) * uDistrictAmt : 0.0;
  boost += uPulse;
  vec2 wave = cascadeAt(vWP.xz);
  vec2 dx = dFdx(vM) * uFine, dy = dFdy(vM) * uFine;
  vec2 fw = max(abs(dx) + abs(dy), vec2(1e-4));
  float px = max(fw.x, fw.y);
  float woke = wave.x;
  float climb = spire ? step(vWP.y, uLitY) : 0.0;
  vec4 gr = textureGrad(uGrime, grimeAt(vM, seed), dx / vec2(26.0, 38.0), dy / vec2(26.0, 38.0));
  Surf w = Surf(vec3(0.0), vec3(0.3), 0.0, 0.9, N);
  float sheen = 0.0;
  // Decks and undersides carry the distance to their edge in the tangent's length (see cap).
  bool flat_ = vSize.x > 5000.0;
  float inner = max(length(vT) - 1.0, 0.0);
  if (style < 7.5) {
    wallAt(w, T, vM, vSize, vec3(dot(ray, T), dot(ray, B), -dot(ray, N)), fw, gr, seed, style, accent, boost, max(woke, climb * 0.8));
    sheen = 0.02 * (1.0 - w.rough);
  } else {
    vec4 cc = textureGrad(uConcrete, vM / 6.3 + seed * 5.0, dx / 6.3, dy / 6.3);
    float far = clamp(px * 1.2, 0.0, 1.0);
    if (style < 8.5) {
      // Metal cladding with open joints
      vec2 j = abs(fract(vM / vec2(3.0, 1.5)) - 0.5);
      float seam = mix(max(smoothstep(0.49, 0.497, j.x), smoothstep(0.485, 0.494, j.y)), 0.03, far);
      float tone = h12(floor(vM / vec2(3.0, 1.5)) + seed * 91.0);
      w.albedo = vec3(0.10, 0.108, 0.135) * (0.8 + 0.35 * tone) * (1.0 - 0.35 * gr.r) * (1.0 - 0.8 * seam);
      w.rough = 0.30 + 0.2 * gr.g; w.gloss = 0.75 * (1.0 - seam);
    } else if (style < 9.5) {
      float lie = gr.a + (cc.r - 0.5) * 0.10 - (1.0 - uWet) * 0.30;
      float wet = smoothstep(0.36, 0.60, lie), pool = smoothstep(0.585, 0.63, lie);
      w.albedo = vec3(0.30, 0.29, 0.31) * (0.55 + 0.6 * cc.g) * (1.0 - 0.42 * wet);
      w.rough = mix(0.62, 0.03, pool); w.gloss = mix(0.18, 1.0, max(pool, wet * 0.45));
      // Lights along the rail, and what the city's haze sends back down
      w.emit = w.albedo * mix(accent, vec3(1.0, 0.72, 0.42), 0.55) * (1.5 * exp(-inner / 1.3) + 0.35 * exp(-inner / 7.0)) * uGlow;
    } else if (style < 10.5) {
      // White paint under work lights from below; the district's colour only tints its shaded side
      w.albedo = mix(vec3(0.56), vec3(0.30, 0.31, 0.32), uNight) * (0.85 + 0.2 * cc.g) * (1.0 - 0.35 * gr.r); w.rough = 0.35; w.gloss = 0.5;
      w.emit = w.albedo * vec3(1.0, 1.04, 1.10) * (1.5 * max(dot(N, normalize(vec3(0.45, -0.35, 0.82))), 0.0) + 0.05) * uGlow;
    }
    else if (style < 11.5) { w.albedo = vec3(0.13, 0.13, 0.15) * (0.7 + 0.6 * cc.g); w.rough = 0.5; w.gloss = 0.4; }
    else { w.albedo = vec3(0.50, 0.46, 0.42) * (0.65 + 0.5 * cc.g) * (1.0 - 0.45 * gr.r); w.rough = 0.85; w.gloss = 0.1; }
  }
  vec2 e = flat_ ? vec2(99.0, inner) : min(vM, vSize - vM);
  vec3 col = lightIt(w, N, vWP, 1.0, ray, sheen);
  col += strips(style < 7.5 ? vSize.y - vM.y : e.y, e.x, led, px, accent, w.albedo, (3.8 + boost * 11.5 + woke * 4.0) * uIgnite);
  if (spire && uLitY > 0.0) col += uCyan * (ledLine(abs(vWP.y - uLitY), 0.35, px) * 9.0 + exp(-abs(vWP.y - uLitY) * 0.16) * 0.10);
  col += uCyan * wave.y * 1.4;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;

/** Per-instance extras: `uLitY` (spire climb) and `uPulse` (a landmark beating). */
export function structureMaterial() {
  return new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...city, uLitY: { value: -1 }, uPulse: { value: 0 } } });
}

/** Something that simply shines: tubes, lamps, beacons. */
export function glowMaterial(color: THREE.Color, power: number) {
  return new THREE.ShaderMaterial({
    uniforms: { ...city, uShine: { value: color.clone().multiplyScalar(power) }, uAmount: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vWP;
      void main() {
        vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        vec4 w = modelMatrix * p; vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vWP; uniform vec3 uShine; uniform float uAmount;
      ${CITY_GLSL}
      void main() { gl_FragColor = vec4(airInline(uShine * uAmount * uGlow + vec3(0.32) * skyLight(vWP, vec3(0.0, 1.0, 0.0)), vWP, cameraPosition), 1.0); }`,
  });
}
