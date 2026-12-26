import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Quality } from "../../shared/three/quality";
import { seeded } from "../../shared/three/random";
import { FLIGHT } from "./director";
import { city, CITY_GLSL } from "./light";
import { castAll } from "./SunShadow";
import { chunks, Parts, type Skin, type Spot, type V3 } from "./parts";
import { LAMP_GAP, LAMP_TINT_GLSL } from "./Streets";
import { BOULEVARD, GRID, HOME, PALACE, SPIRE, TITLE } from "./world";

/** Life along the kerbs near the flight: old street trees, rows of parked scooters, people under umbrellas. */

/** Finishes: 0 matte, 1 paint, 2 rubber, 3 leaves, 4 cloth in the person's own colour, 5 umbrella. */
const BARK: Skin = [0.10, 0.08, 0.065, 0];
const SKIN: Skin = [0.20, 0.115, 0.075, 0];
const DARK: Skin = [0.03, 0.03, 0.035, 2];
const PAINT: Skin = [1, 1, 1, 1];
const CLOTH: Skin = [1, 1, 1, 4];
const LEGS: Skin = [0.05, 0.05, 0.07, 0];

/** Eight and a half metres of neem. */
function tree() {
  const k = new Parts();
  const r = seeded(8);
  k.bar([0, 0, 0], [0.12, 2.6, 0.05], 0.46, BARK);
  k.bar([0.12, 2.5, 0.05], [-0.1, 5.2, 0.1], 0.32, BARK);
  const balls: [V3, number][] = [
    [[0, 6.5, 0], 2.0],
    [[1.6, 5.3, 0.5], 1.55],
    [[-1.5, 5.5, -0.7], 1.6],
    [[0.3, 5.1, -1.7], 1.45],
    [[-0.3, 5.0, 1.7], 1.5],
  ];
  for (const [c] of balls.slice(1)) k.bar([0.05, 3.2 + r() * 0.8, 0.05], [c[0] * 0.8, c[1] - 0.4, c[2] * 0.8], 0.16, BARK);
  const N = 92;
  for (let i = 0; i < N; i++) {
    if (i === 34) k.mark();
    const [c, R] = balls[i % balls.length];
    const y = 1 - 1.75 * r();
    const a = r() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - y * y));
    const out = new THREE.Vector3(Math.cos(a) * s, y, Math.sin(a) * s);
    const p = out.clone().multiplyScalar(R * (0.72 + 0.32 * r())).add(new THREE.Vector3(...c));
    // Lies roughly on the crown, leaning at random
    const lean = out.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.2, r() - 0.5).multiplyScalar(1.3)).normalize();
    const x = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(lean).normalize().multiplyScalar(0.78 + 0.3 * r());
    const z = lean.clone().cross(x).normalize().multiplyScalar(0.7 + 0.3 * r());
    const soft = out.clone().multiplyScalar(0.8).add(p.clone().sub(new THREE.Vector3(0, 5, 0)).normalize().multiplyScalar(0.5)).normalize();
    const g = 0.75 + 0.5 * r();
    k.tuft(p.toArray(), x.toArray(), z.toArray(), soft.toArray(), [0.046 * g, 0.080 * g, 0.032 * g, 3]);
  }
  return k;
}

/** Four scooters on their stands, side by side. */
function scooters() {
  const k = new Parts();
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.82;
    for (const z of [-0.62, 0.62]) k.box([x, 0, z], 0.12, 0.44, 0.46, DARK);
    k.box([x, 0.28, -0.42], 0.34, 0.42, 0.78, PAINT);
    k.box([x, 0.70, -0.32], 0.27, 0.11, 0.84, DARK);
    k.quad([x - 0.2, 0.34, 0.44], [x + 0.2, 0.34, 0.44], [x + 0.17, 0.98, 0.32], [x - 0.17, 0.98, 0.32], PAINT, true);
    if (i === 1) k.mark();
    k.box([x, 0.24, 0.08], 0.28, 0.08, 0.6, DARK);
    k.bar([x - 0.32, 1.02, 0.3], [x + 0.32, 1.02, 0.3], 0.05, DARK);
  }
  return k;
}

/** One person, facing +z. */
function person() {
  const k = new Parts();
  for (const x of [-0.09, 0.09]) k.box([x, 0, 0], 0.13, 0.84, 0.16, LEGS);
  k.drum([0, 0.8, 0], 0.17, 0.21, 0.6, CLOTH, 0.06, CLOTH, 6);
  k.drum([0, 1.5, 0.02], 0.085, 0.10, 0.2, SKIN, 0.05, [0.012, 0.010, 0.010, 0], 6);
  k.mark();
  k.bar([0.24, 1.36, 0], [0.22, 1.0, 0.16], 0.09, CLOTH);
  k.bar([-0.24, 1.36, 0], [-0.26, 0.86, 0.04], 0.09, CLOTH);
  k.bar([0.18, 1.0, 0.16], [0.08, 2.1, 0.06], 0.025, [0.2, 0.2, 0.2, 5]);
  k.drum([0.08, 1.92, 0.06], 0.56, 0.50, 0.04, [1, 1, 1, 5], 0.2, [1, 1, 1, 5], 9);
  return k;
}

const VERT = /* glsl */ `
attribute vec4 aSkin;
attribute vec2 aUv;
attribute vec4 iAt;    // x, z, turn, scale
attribute vec4 iLook;  // seed, 0 along z / 1 along x, street number for the lamps' colour, walking pace (m/s)
varying vec3 vWP;
varying vec3 vN;
varying vec4 vSkin;
varying vec2 vUv;
varying vec3 vLamp;
varying float vUp;
${CITY_GLSL}
${LAMP_TINT_GLSL}
const float GAP = ${LAMP_GAP.toFixed(4)};
void main() {
  float seed = iLook.x, s = iAt.w;
  vec3 p = position * s, n = normal;
  vec3 dye = 0.5 + 0.5 * cos(6.2832 * (fract(seed * 13.7) + vec3(0.0, 0.33, 0.67)));
  dye = mix(vec3(dot(dye, vec3(0.333))), dye, 0.55) * mix(0.05, 0.42, fract(seed * 5.31));
  vSkin = aSkin;
  float at = 0.0;
  // Umbrellas come out with the rain
  if (aSkin.w > 4.5) { p *= step(1.0 - 0.85 * uRain, fract(seed * 71.3)); vSkin.rgb = dye.gbr * 1.2 + 0.015; }
  else if (aSkin.w > 3.5) vSkin.rgb = dye + 0.02;
  else if (aSkin.w > 2.5) {
    float blow = 0.6 + 1.6 * length(uBreeze);
    p.xz += uBreeze * (0.05 + 0.05 * sin(uTime * 1.3 + seed * 20.0 + position.y)) * max(position.y - 3.0, 0.0) * 0.4;
    p += blow * vec3(sin(uTime * 0.9 + position.x * 1.3 + seed * 40.0), 0.0, cos(uTime * 0.7 + position.z * 1.1 + seed * 30.0)) * 0.035 * position.y * 0.3; vSkin.rgb *= mix(vec3(1.0), vec3(1.35, 1.0, 0.7), fract(seed * 9.3)) * uLeaf;
    // Some trees flower with the season, most thickly on top
    if (fract(seed * 5.77) < uBloom.w && h12(floor(position.xz * 1.7 + position.y * 0.9) + 0.5) < 0.42 + 0.08 * (position.y - 5.0)) vSkin.rgb = uBloom.rgb * (0.7 + 0.5 * fract(seed * 31.0 + position.x));
  }
  else if (aSkin.w > 0.5 && aSkin.w < 1.5) { vec3 q = 0.5 + 0.5 * cos(6.2832 * (fract(seed * 7.7 + floor(position.x / 0.82 + 2.0) * 0.37) + vec3(0.0, 0.33, 0.67))); float dull = fract(seed * 3.3 + floor(position.x / 0.82 + 2.0) * 0.61); vSkin.rgb = dull < 0.45 ? vec3(0.03 + 0.3 * step(0.25, dull)) : q * q * 0.22; }
  if (iLook.w > 0.0) {
    // Strolls the length of the block, in at one doorway and out at another
    float t = fract(seed * 17.0 + uTime * iLook.w / 50.0);
    at = (t - 0.5) * 50.0;
    p *= smoothstep(0.0, 0.012, t) * smoothstep(1.0, 0.988, t) * step(fract(seed * 23.1), uBustle);
    float step_ = sin(uTime * iLook.w * 4.4 + seed * 50.0);
    if (position.y < 0.82 && aSkin.w < 0.5) p.z += (position.x > 0.0 ? 1.0 : -1.0) * step_ * 0.2 * (0.84 - position.y) * s;
    p.y += abs(step_) * 0.03;
  }
  p.z += at;
  vec2 t = vec2(cos(iAt.z), sin(iAt.z));
  vWP = vec3(iAt.x + p.x * t.x + p.z * t.y, p.y, iAt.y - p.x * t.y + p.z * t.x);
  vN = vec3(n.x * t.x + n.z * t.y, n.y, -n.x * t.y + n.z * t.x);
  vUv = aUv; vUp = position.y;
  // The two nearest street lamps
  bool onX = iLook.y > 0.5;
  float along = onX ? vWP.x : vWP.z, across = (onX ? vWP.z : vWP.x) - (onX ? floor(iAt.y / 80.0 + 0.5) : floor(iAt.x / 80.0 + 0.5)) * 80.0;
  float j0 = floor(along / GAP - 0.5);
  vLamp = vec3(0.0);
  for (float k = 0.0; k < 2.0; k++) {
    float j = j0 + k;
    if (h12(vec2(j, iLook.z)) < 0.05) continue;
    vec3 L = vec3((mod(j, 2.0) < 0.5 ? 7.0 : -7.0) - across, 8.4 - vWP.y, (j + 0.5) * GAP - along);
    float d2 = dot(L, L) + 1.0;
    L /= sqrt(d2);
    vec3 m = onX ? vec3(vN.z, vN.y, vN.x) : vN;
    float c = aSkin.w > 2.5 && aSkin.w < 3.5 ? 0.12 + 0.30 * max(dot(m, L), 0.0) : max(dot(m, L), 0.0);
    vLamp += lampTint(iLook.z) * 1500.0 * smoothstep(0.35, 0.85, L.y) * c / d2 / 3.14159;
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
}`;

const FRAG = /* glsl */ `
varying vec3 vWP;
varying vec3 vN;
varying vec4 vSkin;
varying vec2 vUv;
varying vec3 vLamp;
varying float vUp;
${CITY_GLSL}
void main() {
  vec3 ray = normalize(vWP - cameraPosition), n = normalize(vN);
  float look = vSkin.w;
  vec3 alb = vSkin.rgb;
  float shade = 1.0, gloss = 0.3, rough = 0.4;
  if (look > 2.5 && look < 3.5) {
    // Leaves cut out of the patch: many small ones, fewer towards its edge
    vec2 q = vUv * 5.5, id = floor(q);
    float h = h12(id + floor(vWP.xz * 0.01) + vSkin.g * 900.0);
    float a = h * 6.2832;
    vec2 o = fract(q) - 0.5 - (h22(id + 3.0) - 0.5) * 0.35;
    o = vec2(o.x * cos(a) - o.y * sin(a), o.x * sin(a) + o.y * cos(a));
    float r = length(vUv - 0.5) * 2.0;
    if (length(o * vec2(1.0, 1.9)) > 0.60 - 0.34 * r * r || r > 1.05) discard;
    alb *= 0.65 + 0.7 * h;
    shade = 0.55 + 0.45 * smoothstep(3.6, 7.6, vUp); gloss = 0.5; rough = 0.3;
  } else if (look > 0.5 && look < 1.5) { gloss = 1.0; rough = 0.15; }
  vec3 E = cityIrradiance(vWP, n) * shade + vLamp * uGlow;
  // Sun shining through the leaves from behind
  if (look > 2.5 && look < 3.5) E += keyLight(vWP, -n) * vec3(0.55, 0.62, 0.25) * shade;
  vec3 col = alb * E * 1.15 + envAt(reflect(ray, n), rough) * schlick(0.04, abs(dot(ray, n))) * gloss * shade;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}`;

export const kerbMaterial = () => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...city }, side: THREE.DoubleSide });

interface Thing extends Spot {
  turn: number;
  scale: number;
  seed: number;
  onX: number;
  street: number;
  pace: number;
}

/** Walks every kerb near the flight and decides what stands there. */
export function line(near: number) {
  const r = seeded(9);
  const trees: Thing[] = [];
  const rows: Thing[] = [];
  const people: Thing[] = [];
  // Flat distance a spot may have from each low point of the flight, squared
  const low = FLIGHT.filter((p) => p.y < near).map((p) => ({ x: p.x, z: p.z, r: near * near - p.y * p.y }));
  const square = PALACE.square;
  const free = (x: number, z: number) =>
    (x - SPIRE.center.x) ** 2 + (z - SPIRE.center.z) ** 2 > 160 ** 2 &&
    !(Math.abs(x - HOME.center.x) < 30 && Math.abs(z - HOME.center.z) < 30) &&
    !(x > square.x0 - 6 && x < square.x1 + 6 && z < square.z0 + 3 && z > square.z1 - 3) &&
    !(Math.abs(z - TITLE.position.z) < 34 && Math.abs(x - TITLE.position.x) < 330) &&
    low.some((p) => (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z) < p.r);
  const put = (list: Thing[], x: number, z: number, onX: number, k: number, turn: number, scale: number, size: number, pace = 0) => {
    if (free(x, z)) list.push({ x, y: 0, z, r: size, h: size * 2, turn, scale, seed: r(), onX, street: k, pace });
    else r();
  };
  for (const onX of [0, 1])
    for (let s = -14; s <= 14; s++) {
      const line_ = onX ? (s - 8) * GRID.step : s * GRID.step;
      const number = line_ / GRID.step + (onX ? 300 : 100);
      const boulevard = !onX && line_ === BOULEVARD.x;
      for (let b = -14; b < 5; b++)
        for (const side of [-1, 1]) {
          const mid = b * GRID.step + GRID.step / 2 + (onX ? 400 : 0);
          const at = (t: number, off: number): [number, number] => (onX ? [mid + t, line_ + side * off] : [line_ + side * off, mid + t]);
          // Rows across the boulevard's wide footpaths, a single row elsewhere
          for (const off of boulevard ? [9.6, 18.2] : [9.5])
            for (let i = 0; i < 6; i++) {
              const t = -23 + i * 9.2 + (r() - 0.5) * 3;
              const pick = r();
              const face = onX ? (side > 0 ? 0 : Math.PI) : side > 0 ? Math.PI / 2 : -Math.PI / 2;
              if (pick < (boulevard ? 0.72 : 0.5)) put(trees, ...at(t, off + (r() - 0.5) * 0.8), onX, number, r() * 6.283, 0.72 + r() * 0.5, 5);
              else if (pick < 0.86) put(rows, ...at(t, off - 0.6), onX, number, face, 1, 2);
              else r();
            }
          const crowd = boulevard ? 9 : 4;
          for (let i = 0; i < crowd; i++) {
            const off = boulevard ? 11 + r() * 11 : 8.2 + r() * 2.4;
            const back = r() < 0.5 ? Math.PI : 0;
            if (r() < 0.6) put(people, ...at(0, off), onX, number, (onX ? Math.PI / 2 : 0) + back, 0.92 + r() * 0.16, 27, 0.9 + r() * 0.6);
            else put(people, ...at((r() - 0.5) * 50, off), onX, number, r() * 6.283, 0.92 + r() * 0.16, 1);
          }
        }
    }
  return { trees, rows, people };
}

export function Kerbside({ quality }: { quality: Quality }) {
  const made = useMemo(() => {
    const light = quality.tier === "low" || quality.isMobile;
    const near = light ? 170 : 240;
    const things = line(near);
    const material = kerbMaterial();
    const root = new THREE.Group();
    root.name = "kerbside";
    const shared: THREE.BufferGeometry[] = [];
    const all = ([[tree(), things.trees], [scooters(), things.rows], [person(), things.people]] as const).flatMap(([kit, list]) => {
      const base = kit.attributes();
      shared.push(base);
      return chunks(base, [...list], { iAt: [4, (t) => [t.x, t.z, t.turn, t.scale]], iLook: [4, (t) => [t.seed, t.onX, t.street, t.pace]] }, material, kit.coarse, 120);
    });
    for (const c of all) root.add(c.mesh);
    return { root, material, all, shared, near, light };
  }, [quality.isMobile, quality.tier]);
  useEffect(
    () => () => {
      for (const c of made.all) c.mesh.geometry.dispose();
      for (const g of made.shared) g.dispose();
      made.material.dispose();
    },
    [made],
  );
  useEffect(
    () =>
      castAll(made.root, {
        where: "near",
        fragment: "varying vec4 vSkin; varying vec2 vUv; void main() { if (vSkin.w > 2.5 && vSkin.w < 3.5) { vec2 o = fract(vUv * 5.5) - 0.5; if (length(o * vec2(1.0, 1.5)) > 0.5 || length(vUv - 0.5) > 0.46) discard; } gl_FragColor = vec4(1.0); }",
      }),
    [made],
  );
  useFrame(({ camera }) => {
    for (const c of made.all) c.look(camera.position, made.near + 40, made.light ? -1 : 80);
  });
  return <primitive object={made.root} />;
}
