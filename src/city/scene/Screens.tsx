import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { tracks } from "../../shared/content/event";
import type { Quality } from "../../shared/three/quality";
import { live, PLAZA } from "./director";
import { MIRROR_LAYER } from "./fx/Film";
import { castSun } from "./SunShadow";
import type { CityLayout } from "./layout";
import { city, CITY_GLSL } from "./light";
import type { Screen } from "./plots";
import { CELLS, drawSheet, SHEET, type Cell } from "./screens/art";
import { board } from "./screens/board";
import { Build, structureMaterial, type Skin } from "./structures";
import { DISTRICTS } from "./world";

/**
 * The big LED screens: real panels made of round lights, cabinets that never quite match, and
 * steel behind them. Up close you see the lights, from afar the picture. All they show is in
 * the page as text too.
 */
type V3 = [number, number, number];
type P2 = [number, number];

const VERT = /* glsl */ `
attribute vec2 aM;    // metres across and up
attribute vec2 aU;    // place on the sheet
attribute vec4 aK;    // sheet pixels per metre, brightness, seed, how much light moves over the backdrop
varying vec3 vWP; varying vec3 vN; varying vec2 vM; varying vec2 vU; flat varying vec4 vK;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz; vN = mat3(modelMatrix) * normal; vM = aM; vU = aU; vK = aK;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;
const FRAG = /* glsl */ `
varying vec3 vWP; varying vec3 vN; varying vec2 vM; varying vec2 vU; flat varying vec4 vK;
uniform sampler2D uSheet; uniform vec2 uTexel;
${CITY_GLSL}
void main() {
  vec3 ray = normalize(vWP - cameraPosition), N = normalize(vN);
  float pitch = 2.0 / vK.x;
  vec2 led = vM / pitch;
  vec2 dx = dFdx(vU) * uFine, dy = dFdy(vU) * uFine;
  vec2 fw = (abs(dFdx(led)) + abs(dFdy(led))) * uFine;
  float px = max(fw.x, fw.y);
  // 1: single lights can be told apart, 0: they have merged into a picture
  float near = clamp(1.3 - px * 1.7, 0.0, 1.0);
  vec2 q = fract(led) - 0.5;
  vec4 art = textureGrad(uSheet, vU - q * pitch * vK.x * uTexel * near, dx, dy);
  float light = mix(1.0, smoothstep(0.46, 0.24, length(q)) * 2.5, near);
  // Cabinets of 32 × 32 lights: slightly different whites, a hairline between them
  vec2 cab = led / 32.0;
  float tone = 0.94 + 0.12 * h12(floor(cab) + vK.z * 57.0);
  vec2 gap = 0.5 - abs(fract(cab) - 0.5);
  light *= tone * (1.0 - 0.35 * clamp(1.2 - px * 1.2, 0.0, 1.0) * (1.0 - smoothstep(0.012, 0.03, min(gap.x, gap.y))));
  light *= 1.0 - 0.06 * smoothstep(0.12, 0.0, abs(fract(vM.y * 0.02 - uTime * 0.21) - 0.5));
  // Panels fade when seen from the side.
  float face = clamp(dot(-ray, N), 0.0, 1.0);
  light *= pow(face, 0.28);
  // Light travels over the backdrop; lettering stays put.
  float ink = clamp(art.a * 2.0 - 1.0, 0.0, 1.0);
  float wave = 0.5 + 0.5 * sin(dot(vM, vec2(0.13, 0.09)) - uTime * 0.8 + vK.z * 6.3);
  light *= mix(mix(1.0, 0.55 + 0.75 * wave * wave, vK.w), 1.0, ink);
  float on = smoothstep(vK.z * 0.5, vK.z * 0.5 + 0.3, uMains);
  vec3 col = vec3(0.010, 0.010, 0.013) * cityIrradiance(vWP, N) + envAt(reflect(ray, N), 0.35) * schlick(0.04, face) * 0.6;
  col += art.rgb * light * vK.y * on * mix(2.4, 1.0, uNight) * (1.0 + 0.3 * cascadeAt(vWP.xz).x);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;

/** Collects lit panels into one mesh. */
class Panels {
  private a = { position: [] as number[], normal: [] as number[], aM: [] as number[], aU: [] as number[], aK: [] as number[] };
  private ix: number[] = [];
  /** A ribbon standing on `path` (x, z going left to right as seen), its picture stretched along it. */
  ribbon(path: P2[], y0: number, h: number, cell: Cell, k: { power: number; seed: number; moving: number }) {
    const len = [0];
    for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const total = len[len.length - 1];
    const base = this.a.position.length / 3;
    path.forEach(([x, z], i) => {
      const p = path[Math.max(0, i - 1)];
      const q = path[Math.min(path.length - 1, i + 1)];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const n: V3 = [-(q[1] - p[1]) / l, 0, (q[0] - p[0]) / l];
      for (const v of [0, 1]) {
        this.a.position.push(x, y0 + v * h, z);
        this.a.normal.push(...n);
        this.a.aM.push(len[i], v * h);
        this.a.aU.push((cell.x + (cell.w * len[i]) / total) / SHEET.w, 1 - (cell.y + cell.h * (1 - v)) / SHEET.h);
        this.a.aK.push(cell.h / h, k.power, k.seed, k.moving);
      }
      if (i) {
        const b = base + i * 2;
        this.ix.push(b - 2, b, b + 1, b - 2, b + 1, b - 1);
      }
    });
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    for (const [name, list] of Object.entries(this.a)) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(list), name === "aK" ? 4 : name[0] === "a" ? 2 : 3));
    g.setIndex(this.ix);
    return g;
  }
}

const steel: Skin = { seed: 0.37, style: 11 };
const shell: Skin = { seed: 0.62, style: 8 };

/** A dark case running along a path: a lip above and below the lights, `d` metres deep. */
function rim(b: Build, path: P2[], y: number, h: number, out: number, d: number) {
  for (let i = 0; i < path.length - 1; i++) {
    const [p, q] = [path[i], path[i + 1]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n: P2 = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    const f = (a: P2, o: number, up: number): V3 => [a[0] + n[0] * o, up, a[1] + n[1] * o];
    b.quad(f(p, out, y), f(q, out, y), f(q, out, y + h), f(p, out, y + h), shell);
    b.quad(f(p, out, y + h), f(q, out, y + h), f(q, -d, y + h), f(p, -d, y + h), shell);
    b.quad(f(p, -d, y), f(q, -d, y), f(q, out, y), f(p, out, y), shell);
  }
}

/** Around the corner of its building: along the front, a rounded corner, along the side. */
function avenueScreen(s: Screen, panels: Panels, b: Build) {
  const { side, length } = s.wrap!;
  const R = 3;
  const z = s.position.z + 1.3;
  const edge = s.position.x + (side * s.w) / 2;
  const path: P2[] = [[s.position.x - (side * s.w) / 2, z]];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    path.push([edge - side * R + side * Math.sin(a) * R, z - R + Math.cos(a) * R]);
  }
  path.push([edge, z - length]);
  if (side < 0) path.reverse();
  panels.ribbon(path, s.position.y, s.h, CELLS.avenue[s.index], { power: 3.4, seed: 0.11 + s.index * 0.19, moving: 1 });
  const y = s.position.y;
  rim(b, path, y - 0.9, 0.9, 0.35, 1.3);
  rim(b, path, y + s.h, 0.9, 0.35, 1.3);
  for (const e of [path[0], path[path.length - 1]]) b.box(e[0] - 0.5, e[0] + 0.5, y - 0.9, y + s.h + 0.9, e[1] - 0.7, e[1] + 0.45, shell);
  // A catwalk for whoever swaps the panels, and lamps under it for the pavement.
  const x0 = s.position.x - s.w / 2;
  const x1 = s.position.x + s.w / 2;
  b.box(x0, x1, y - 2.3, y - 2.15, z + 0.2, z + 1.5, steel, steel, steel);
  for (let x = x0; x <= x1 + 0.01; x += s.w / 14) {
    b.bar([x, y - 2.15, z + 1.45], [x, y - 1.1, z + 1.45], 0.07, steel);
    b.bar([x, y - 2.3, z + 1.4], [x, y - 3.4, z - 1.2], 0.12, steel);
  }
  for (const u of [1.05, 1.6]) b.bar([x0, y - 2.15 + u, z + 1.45], [x1, y - 2.15 + u, z + 1.45], 0.06, steel);
}

/** On a steel frame on the roof. */
function roofScreen(s: Screen, panels: Panels, b: Build) {
  const c = Math.cos(s.rotY);
  const n = Math.sin(s.rotY);
  const at = (x: number, y: number, z: number): V3 => [s.position.x + x * c + z * n, y, s.position.z - x * n + z * c];
  const flat = (x: number, z: number): P2 => [s.position.x + x * c + z * n, s.position.z - x * n + z * c];
  const w = s.w / 2;
  const y0 = s.position.y;
  const y1 = y0 + s.h;
  const front = [flat(-w, 0), flat(w, 0)];
  panels.ribbon(front, y0, s.h, CELLS.partner[s.index], { power: 3.2, seed: 0.2 + s.index * 0.27, moving: 0.8 });
  rim(b, front, y0 - 0.8, 0.8, 0.3, 1.4);
  rim(b, front, y1, 0.8, 0.3, 1.4);
  b.quad(at(w, y0 - 0.8, -1.4), at(-w, y0 - 0.8, -1.4), at(-w, y1 + 0.8, -1.4), at(w, y1 + 0.8, -1.4), shell);
  for (const e of [-1, 1]) {
    const a = at(e * w, y0 - 0.8, e < 0 ? -1.4 : 0.3);
    const q = at(e * w, y0 - 0.8, e < 0 ? 0.3 : -1.4);
    b.quad(a, q, [q[0], y1 + 0.8, q[2]], [a[0], y1 + 0.8, a[2]], shell);
  }
  const N = 8;
  for (let i = 0; i <= N; i++) {
    const x = -w + 1 + ((s.w - 2) * i) / N;
    b.bar(at(x, s.roofY, -1.9), at(x, y1 - 1, -1.9), 0.55, steel);
    b.bar(at(x, s.roofY, -11), at(x, y0 + s.h * 0.62, -1.9), 0.42, steel);
    if (i < N) {
      const x2 = -w + 1 + ((s.w - 2) * (i + 1)) / N;
      b.bar(at(x, s.roofY, -1.9), at(x2, y0 - 0.8, -1.9), 0.25, steel);
      b.bar(at(x2, s.roofY, -1.9), at(x, y0 - 0.8, -1.9), 0.25, steel);
    }
  }
  for (const y of [y0 + 3, y0 + s.h * 0.5, y1 - 3]) b.bar(at(-w, y, -2), at(w, y, -2), 0.4, steel);
}

/** The prize, on the square halfway along the sky-bridge. */
export const PRIZE_SCREEN = { w: 26, h: 9.3, x: PLAZA.x, y: PLAZA.y + 2.5, z: PLAZA.z - 14 };
function prizeScreen(panels: Panels, b: Build) {
  const { w, h, x, y, z } = PRIZE_SCREEN;
  const path: P2[] = [[x - w / 2, z], [x + w / 2, z]];
  panels.ribbon(path, y, h, CELLS.prize, { power: 2.6, seed: 0.05, moving: 0.7 });
  b.box(x - w / 2 - 0.35, x + w / 2 + 0.35, y - 0.35, y, z - 0.8, z + 0.12, shell, shell, shell);
  b.box(x - w / 2 - 0.35, x + w / 2 + 0.35, y + h, y + h + 0.35, z - 0.8, z + 0.12, shell, shell, shell);
  for (const e of [-1, 1]) {
    b.box(x + e * (w / 2 + 0.175) - 0.175, x + e * (w / 2 + 0.175) + 0.175, y - 0.35, y + h + 0.35, z - 0.8, z + 0.12, shell, shell);
    for (const k of [0.32, 0.72]) {
      const px = x + (e * w * k) / 2;
      b.box(px - 0.4, px + 0.4, PLAZA.y, y - 0.35, z - 0.75, z - 0.1, steel, steel);
      b.box(px - 0.9, px + 0.9, PLAZA.y, PLAZA.y + 0.12, z - 1.6, z + 0.8, steel, steel);
    }
  }
  b.quad([x + w / 2, y, z - 0.8], [x - w / 2, y, z - 0.8], [x - w / 2, y + h, z - 0.8], [x + w / 2, y + h, z - 0.8], shell);
}

/** Names of the districts, over their landmarks (once the tracks are announced). */
const LABEL_TOP = [300, 380, 470, 420, 330, 380];

export const screenMaterial = (sheet: THREE.Texture | null) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...city, uSheet: { value: sheet }, uTexel: { value: new THREE.Vector2(1 / SHEET.w, 1 / SHEET.h) } } });

export function Screens({ city: layout, quality }: { city: CityLayout; quality: Quality }) {
  const made = useMemo(() => {
    const sheet = drawSheet(quality.isMobile || quality.tier === "low" ? 0.5 : 1);
    const material = screenMaterial(sheet);
    const panels = new Panels();
    const b = new Build();
    for (const s of layout.screens) (s.wrap ? avenueScreen : roofScreen)(s, panels, b);
    prizeScreen(panels, b);
    const root = new THREE.Group();
    root.name = "signs";
    const frames = new THREE.Mesh(b.geometry(), structureMaterial());
    root.add(new THREE.Mesh(panels.geometry(), material), frames);
    const labels = tracks.slice(0, CELLS.district.length).map((_, i) => {
      const p = new Panels();
      p.ribbon([[-56, 0], [56, 0]], 0, 62, CELLS.district[i], { power: 4, seed: 0.1 * i, moving: 0 });
      const m = new THREE.Mesh(p.geometry(), material);
      m.position.set(DISTRICTS[i].x, LABEL_TOP[i], DISTRICTS[i].z);
      root.add(m);
      return m;
    });
    root.traverse((o) => o.layers.enable(MIRROR_LAYER));
    return { root, sheet, labels, frames };
  }, [layout, quality.isMobile, quality.tier]);
  useEffect(() => {
    board.uSheet.value = made.sheet;
    return castSun(made.frames);
  }, [made]);
  useEffect(
    () => () => {
      made.sheet.dispose();
      made.root.traverse((o) => {
        const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
        if (!m.isMesh) return;
        m.geometry.dispose();
        m.material.dispose();
      });
    },
    [made],
  );
  const ndc = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }, dt) => {
    if (!made.labels.length) return;
    const show = live.f > 5.2 && live.f < 6.9;
    const wide = (camera as THREE.PerspectiveCamera).aspect > 1;
    made.labels.forEach((m, i) => {
      const on = live.districtTarget === i ? live.districtAmt : 0;
      // On wide screens the left half belongs to the district list: labels there stay quiet unless chosen.
      ndc.copy(m.position).project(camera);
      m.visible = show && (!wide || ndc.x > -0.02 || on > 0.2);
      m.quaternion.copy(camera.quaternion);
      m.scale.setScalar(THREE.MathUtils.lerp(m.scale.x, 1 + on * 0.35, 1 - Math.exp(-6 * dt)));
    });
  });
  return <primitive object={made.root} />;
}
