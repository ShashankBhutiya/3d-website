import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { MIRROR_LAYER, mirror } from "./fx/Film";
import type { CityLayout } from "./layout";
import { city } from "./light";
import { FACADE_GLSL } from "./facade";
import { castSun } from "./SunShadow";

/**
 * Every ordinary building in the city: one instanced box each, with all of the architecture
 * (floors, rooms, balconies, parapets, wet roofs) resolved in the shader.
 */
const vert = /* glsl */ `
invariant gl_Position;
attribute vec4 aInfo;
varying vec3 vWP;
varying vec3 vP;
flat varying vec3 vNl;
flat varying vec3 vDim;
flat varying vec2 vRot;
flat varying vec4 vInfo;
void main() {
  mat4 m = instanceMatrix;
  vDim = vec3(length(m[0].xyz), length(m[1].xyz), length(m[2].xyz));
  vRot = vec2(m[0].x / vDim.x, m[2].x / vDim.z);
  vP = position * vDim;
  vNl = normal;
  vInfo = aInfo;
  vec4 wp = m * vec4(position, 1.0);
  vWP = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

/** The lamp by the stairs on every flat roof, and the side of it the stair cabin stands on (RoofClutter.tsx builds the cabin). */
export const STAIR_GLSL = /* glsl */ `
vec2 stairLamp(vec2 size, float seed) { return (vec2(fract(seed * 17.9), fract(seed * 29.3)) - 0.5) * max(size - 13.0, 0.0); }
vec2 stairSide(vec2 at, vec2 size) { vec2 k = abs(at) / size; return k.x > k.y ? vec2(at.x < 0.0 ? -1.0 : 1.0, 0.0) : vec2(0.0, at.y < 0.0 ? -1.0 : 1.0); }
`;

const frag = /* glsl */ `
varying vec3 vWP;
varying vec3 vP;
flat varying vec3 vNl;
flat varying vec3 vDim;
flat varying vec2 vRot;
flat varying vec4 vInfo;
${FACADE_GLSL}
${STAIR_GLSL}
vec3 toWorld(vec3 l) { return vec3(l.x * vRot.x + l.z * vRot.y, l.y, -l.x * vRot.y + l.z * vRot.x); }
void main() {
  float seed = vInfo.x, style = vInfo.y, dist = vInfo.z, led = vInfo.w;
  vec3 ray = normalize(vWP - cameraPosition);
  vec3 rl = vec3(ray.x * vRot.x - ray.z * vRot.y, ray.y, ray.x * vRot.y + ray.z * vRot.x);
  vec3 N = toWorld(vNl);
  bool mine = dist > -0.5, roof = vNl.y > 0.5;
  vec3 accent = mine ? districtColor(dist) : mix(uCyan, vec3(0.45, 0.62, 1.0), step(0.6, fract(seed * 3.1)));
  float boost = mine ? (1.0 - step(0.5, abs(dist - uDistrict))) * uDistrictAmt : 0.0;
  vec2 wave = cascadeAt(vWP.xz);

  // Metres across this face, and the view ray in its own axes
  vec2 uv = vP.xz, size = vDim.xz; vec3 rd = rl;
  if (!roof) {
    if (vNl.z > 0.5) { uv = vec2(vP.x + vDim.x * 0.5, vP.y); size = vDim.xy; rd = vec3(rl.x, rl.y, -rl.z); }
    else if (vNl.z < -0.5) { uv = vec2(vDim.x * 0.5 - vP.x, vP.y); size = vDim.xy; rd = vec3(-rl.x, rl.y, rl.z); }
    else if (vNl.x > 0.5) { uv = vec2(vDim.z * 0.5 - vP.z, vP.y); size = vDim.zy; rd = vec3(-rl.z, rl.y, -rl.x); }
    else { uv = vec2(vP.z + vDim.z * 0.5, vP.y); size = vDim.zy; rd = vec3(rl.z, rl.y, rl.x); }
  }
  vec2 dx = dFdx(uv) * uFine, dy = dFdy(uv) * uFine;
  vec2 fw = max(abs(dx) + abs(dy), vec2(1e-4));
  float px = max(fw.x, fw.y);

  // Roof: a parapet around a sunken deck, solved as a shallow box.
  vec2 e = size * 0.5 - abs(uv);
  vec3 hit = vP, n = vNl;
  float ao = 1.0;
  bool deck = false;
  if (roof && min(e.x, e.y) > 0.28 && rl.y < -0.01) {
    float deep = 1.05;
    vec2 inner = size * 0.5 - 0.28;
    vec2 q = uv + rl.xz * deep / -rl.y;
    if (all(lessThan(abs(q), inner))) { hit = vec3(q.x, vP.y - deep, q.y); deck = true; vec2 g = inner - abs(q); ao = 0.45 + 0.55 * smoothstep(0.0, 1.6, min(g.x, g.y)); }
    else {
      vec2 s = vec2(rl.x > 0.0 ? 1.0 : -1.0, rl.z > 0.0 ? 1.0 : -1.0);
      vec2 tt = (s * inner - uv) / (abs(rl.xz) + 1e-5) * s;
      hit = vP + rl * min(tt.x, tt.y);
      n = tt.x < tt.y ? vec3(-s.x, 0.0, 0.0) : vec3(0.0, 0.0, -s.y);
      ao = 0.5 + 0.5 * smoothstep(-deep, 0.0, hit.y - vP.y);
    }
  }
  float face = seed + (abs(vNl.x) > 0.5 ? 0.371 : 0.0) + (vNl.x + vNl.z > 0.0 ? 0.0 : 0.173);
  vec2 tile = roof ? vec2(31.0) : vec2(26.0, 38.0);
  vec4 gr = textureGrad(uGrime, roof ? hit.xz / 31.0 + seed * 3.0 : grimeAt(uv, face), dx / tile, dy / tile);

  vec3 wn = toWorld(n);
  Surf w = Surf(vec3(0.0), vec3(0.3), 0.0, 0.9, wn);
  float sheen = 0.0, d1, d2;
  if (roof) {
    vec4 cc = textureGrad(uConcrete, hit.xz / 5.2 + seed * 5.0, dx / 5.2, dy / 5.2);
    float lie = gr.a + (cc.r - 0.5) * 0.10 - (1.0 - uWet) * 0.30;
    float wet = deck ? smoothstep(0.36, 0.60, lie) : 0.0, pool = deck ? smoothstep(0.585, 0.63, lie) : 0.0;
    w.albedo = mix(vec3(0.30, 0.29, 0.30), vec3(0.36, 0.27, 0.23), step(0.72, fract(seed * 9.7))) * (0.55 + 0.6 * cc.g) * (0.7 + 0.6 * gr.g) * (1.0 - 0.42 * wet);
    w.rough = mix(0.62, 0.03, pool);
    w.gloss = mix(0.18, 1.0, max(pool, wet * 0.45)) * (deck ? 1.0 : 0.4) * mix(0.5, 1.0, ao);
    // Somebody left a light on by the stairs.
    float br = fract(seed * 43.7);
    vec2 bulb = stairLamp(size, seed);
    vec3 bl = vec3(bulb.x, vP.y + 1.2, bulb.y) - hit;
    float bd = dot(bl, bl);
    w.emit = w.albedo * (br > 0.6 ? vec3(1.0, 0.62, 0.30) : vec3(0.70, 0.88, 1.0)) * step(0.42, br) * uGlow * max(dot(n, bl / sqrt(bd)), 0.0) * 11.0 / (1.2 + bd);
    d1 = min(e.x, e.y) + 0.35; d2 = 99.0;
  } else {
    wallAt(w, normalize(cross(vec3(0.0, 1.0, 0.0), N)), uv, size, rd, fw, gr, face, style, accent, boost, wave.x);
    sheen = 0.02 * (1.0 - w.rough);
    d1 = size.y - uv.y; d2 = min(uv.x, size.x - uv.x);
  }
  vec3 col = lightIt(w, wn, vWP, ao, ray, sheen);
  col += strips(d1, d2, led, px, accent, w.albedo, (3.6 + boost * 12.0 + wave.x * 4.0) * uIgnite);
  col += uCyan * wave.y * 1.4;
  col = airInline(col, vWP, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function towerMaterial(plain = false) {
  return new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...city }, defines: plain ? { PLAIN: 1 } : {} });
}

/** Depth only: drawn first, so walls hidden behind other walls are never shaded. */
function depthMaterial() {
  return new THREE.ShaderMaterial({
    colorWrite: false,
    vertexShader: /* glsl */ `invariant gl_Position; void main() { vec4 wp = instanceMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `void main() {}`,
  });
}

export function Towers({ city: layout }: { city: CityLayout }) {
  const { group, mesh, first } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);
    // No one sees the underside.
    const idx = Array.from(g.index!.array).filter((_, i) => Math.floor(i / 6) !== 3);
    g.setIndex(idx);
    const n = layout.towers.length;
    const info = new Float32Array(n * 4);
    const mesh = new THREE.InstancedMesh(g, towerMaterial(), n);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    layout.towers.forEach((t, i) => {
      // A line of light along some rooflines; outlining the corners too is kept for the landmarks.
      info.set([t.seed, t.style, t.district, Math.min(t.led, 0.8)], i * 4);
      e.set(0, t.rot, 0);
      m.compose(new THREE.Vector3(t.x, 0, t.z), q.setFromEuler(e), new THREE.Vector3(t.w, t.h, t.d));
      mesh.setMatrixAt(i, m);
    });
    g.setAttribute("aInfo", new THREE.InstancedBufferAttribute(info, 4));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.layers.enable(MIRROR_LAYER);
    const first = new THREE.InstancedMesh(g, depthMaterial(), n);
    first.instanceMatrix = mesh.instanceMatrix;
    first.frustumCulled = false;
    first.renderOrder = -5;
    const group = new THREE.Group();
    group.add(first, mesh);
    group.name = "towers";
    return { group, mesh, first };
  }, [layout]);
  useEffect(() => {
    const plain = towerMaterial(true);
    mirror.plain.set(mesh, plain);
    const away = castSun(mesh);
    return () => {
      away();
      mirror.plain.delete(mesh);
      plain.dispose();
    };
  }, [mesh]);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      (first.material as THREE.Material).dispose();
      mesh.dispose();
    },
    [mesh, first],
  );
  return <primitive object={group} />;
}
