import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { glslHash } from "../../shared/three/random";
import type { CityLayout } from "./layout";
import { C, DISTRICT_COLORS, SPIRE, world } from "./world";
import { live } from "./director";

/* Shared atmospheric fog for every custom shader: denser and more violet near the ground. */
export const FOG_GLSL = /* glsl */ `
uniform vec3 uFogLow;
uniform vec3 uFogHigh;
uniform float uFogDensity;
vec3 applyFog(vec3 col, vec3 wp) {
  float d = length(cameraPosition - wp);
  float f = 1.0 - exp(-pow(d * uFogDensity, 1.55));
  f *= mix(1.0, 0.62, smoothstep(0.0, 520.0, wp.y));
  vec3 fc = mix(uFogLow, uFogHigh, smoothstep(-40.0, 650.0, wp.y));
  return mix(col, fc, clamp(f, 0.0, 1.0));
}
`;

export const fogUniforms = (density: number) => ({
  uFogLow: { value: C.hazeLow },
  uFogHigh: { value: C.indigo },
  uFogDensity: { value: density },
});

const towerVert = /* glsl */ `
attribute float aSeed;
attribute float aHeight;
attribute float aDistrict;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vLocal;
varying float vSeed;
varying float vH;
varying float vDist;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec4 wp = m * vec4(position, 1.0);
  vWP = wp.xyz;
  vN = normalize(mat3(m) * normal);
  vLocal = position;
  vSeed = aSeed;
  vH = aHeight;
  vDist = aDistrict;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const towerFrag = /* glsl */ `
uniform float uTime;
uniform float uIgnite;
uniform float uCascade;
uniform vec3 uCascadeCenter;
uniform float uDistrict;
uniform float uDistrictAmt;
uniform vec3 uLow;
uniform vec3 uHigh;
uniform vec3 uMoonDir;
uniform vec3 uHaze;
uniform vec3 uCyan;
uniform vec3 uMagenta;
uniform vec3 uDistrictColors[6];
varying vec3 vWP;
varying vec3 vN;
varying vec3 vLocal;
varying float vSeed;
varying float vH;
varying float vDist;
${glslHash}
${FOG_GLSL}
vec3 districtColor(float i) {
  if (i < 0.5) return uDistrictColors[0];
  if (i < 1.5) return uDistrictColors[1];
  if (i < 2.5) return uDistrictColors[2];
  if (i < 3.5) return uDistrictColors[3];
  if (i < 4.5) return uDistrictColors[4];
  return uDistrictColors[5];
}
void main() {
  vec3 n = normalize(vN);
  vec3 V = normalize(cameraPosition - vWP);
  float h01 = clamp(vWP.y / max(vH, 1.0), 0.0, 1.0);

  // Illustrative gradient facade + two-tone planes from the moon.
  vec3 col = mix(uLow, uHigh, smoothstep(0.0, 460.0, vWP.y) * 0.7 + h01 * 0.3);
  float lam = dot(n, uMoonDir);
  col *= 0.62 + 0.5 * smoothstep(-0.25, 0.7, lam);

  bool inDistrict = vDist > -0.5;
  vec3 dCol = inDistrict ? districtColor(vDist) : uCyan;
  float dHL = inDistrict ? (1.0 - step(0.5, abs(vDist - uDistrict))) * uDistrictAmt : 0.0;

  // The cascade: a ring of light expanding from the spire.
  float dC = length(vWP.xz - uCascadeCenter.xz);
  float radius = uCascade * 3400.0;
  float within = (1.0 - smoothstep(radius - 90.0, radius, dC)) * step(0.0001, uCascade);
  float front = exp(-abs(dC - radius) * 0.018) * step(0.0001, uCascade) * (1.0 - smoothstep(0.92, 1.0, uCascade));

  if (n.y > 0.5) {
    // Roof: slightly lit slab with a district-tinted lip.
    float e = max(abs(vLocal.x), abs(vLocal.z));
    col = mix(col, uHigh * 1.25, 0.35);
    col += dCol * smoothstep(0.46, 0.5, e) * (0.12 + dHL * 1.6 + within * 0.5);
  } else {
    bool sx = abs(n.x) > 0.5;
    vec2 uv = sx ? vec2(vWP.z, vWP.y) : vec2(vWP.x, vWP.y);
    vec2 cell = uv / vec2(3.1, 3.7);
    vec2 id = floor(cell);
    vec2 f = fract(cell);
    vec2 fw = fwidth(cell);
    // Distance-based detail: crisp windows up close, an averaged glow far away (no shimmer).
    float detail = clamp(1.6 - max(fw.x, fw.y) * 2.2, 0.0, 1.0);
    float wx = smoothstep(0.16, 0.16 + fw.x * 1.5, f.x) * (1.0 - smoothstep(0.84 - fw.x * 1.5, 0.84, f.x));
    float wy = smoothstep(0.28, 0.28 + fw.y * 1.5, f.y) * (1.0 - smoothstep(0.8 - fw.y * 1.5, 0.8, f.y));
    float r = hash12(id + vSeed * 71.0);
    float floorOn = step(0.32, hash12(vec2(id.y, vSeed * 13.0)));
    float lit = step(0.7, r) * floorOn * step(fract(r * 7.31), uIgnite);
    lit = max(lit, within * step(0.3, r));
    float flick = 0.82 + 0.18 * sin(uTime * (0.25 + r) + r * 40.0);
    vec3 wc = mix(vec3(0.58, 0.84, 1.0), uMagenta, step(0.95, r));
    wc = mix(wc, dCol * 1.2, dHL * 0.85);
    float density = 0.1 + within * 0.5;
    vec3 near = wc * wx * wy * lit * flick * (0.85 + within * 0.7 + dHL * 0.6);
    vec3 far = wc * density * 0.32 * uIgnite;
    col += mix(far, near, detail);

    // Edge lights and roofline.
    float ec = sx ? abs(vLocal.z) : abs(vLocal.x);
    float edge = smoothstep(0.475, 0.5, ec);
    float roofLine = smoothstep(vH - 1.4, vH - 0.2, vWP.y);
    col += dCol * (edge * 0.18 + roofLine * 0.55) * (0.35 + dHL * 2.6 + within * 0.9) * uIgnite;
  }

  // Rim against the haze for clean silhouettes.
  float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  col += uHaze * rim * 0.35;
  col += uCyan * front * 1.6;

  col = applyFog(col, vWP);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function Towers({ city, fogDensity }: { city: CityLayout; fogDensity: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);
    const n = city.towers.length;
    const seed = new Float32Array(n);
    const height = new Float32Array(n);
    const district = new Float32Array(n);
    city.towers.forEach((t, i) => {
      seed[i] = t.seed;
      height[i] = t.h;
      district[i] = t.district;
    });
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 1));
    g.setAttribute("aHeight", new THREE.InstancedBufferAttribute(height, 1));
    g.setAttribute("aDistrict", new THREE.InstancedBufferAttribute(district, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: towerVert,
      fragmentShader: towerFrag,
      uniforms: {
        uTime: { value: 0 },
        uIgnite: { value: 0 },
        uCascade: { value: 0 },
        uCascadeCenter: { value: SPIRE.center },
        uDistrict: { value: -1 },
        uDistrictAmt: { value: 0 },
        uLow: { value: C.facadeLow },
        uHigh: { value: C.facadeHigh },
        uMoonDir: { value: new THREE.Vector3(-0.35, 0.45, -0.82).normalize() },
        uHaze: { value: C.hazeLow },
        uCyan: { value: C.cyan },
        uMagenta: { value: C.magenta },
        uDistrictColors: { value: DISTRICT_COLORS },
        ...fogUniforms(fogDensity),
      },
    });
    return { geometry: g, material: m };
  }, [city, fogDensity]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    city.towers.forEach((t, i) => {
      e.set(0, t.rot, 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(t.x, 0, t.z), q, new THREE.Vector3(t.w, t.h, t.d));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [city]);

  useLayoutEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, dt) => {
    const u = material.uniforms;
    u.uTime.value += dt;
    u.uIgnite.value = world.ignition;
    u.uCascade.value = world.cascade;
    u.uDistrict.value = live.districtTarget;
    u.uDistrictAmt.value = live.districtAmt;
  });

  return <instancedMesh ref={ref} args={[geometry, material, city.towers.length]} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ */
/* Holographic facade signage — one instanced draw call                 */
/* ------------------------------------------------------------------ */
const signVert = /* glsl */ `
attribute float aSeed;
attribute float aKind;
attribute vec3 aColor;
attribute vec2 aSize;
varying vec2 vUv;
varying float vSeed;
varying float vKind;
varying vec3 vColor;
varying vec2 vSize;
varying vec3 vWP;
void main() {
  vUv = uv;
  vSeed = aSeed;
  vKind = aKind;
  vColor = aColor;
  vSize = aSize;
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWP = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const signFrag = /* glsl */ `
uniform float uTime;
uniform float uIgnite;
uniform float uCascade;
varying vec2 vUv;
varying float vSeed;
varying float vKind;
varying vec3 vColor;
varying vec2 vSize;
varying vec3 vWP;
${glslHash}
${FOG_GLSL}
void main() {
  vec2 uv = vUv;
  vec2 px = uv * vSize;
  float frame = step(uv.x, 0.6 / vSize.x) + step(1.0 - 0.6 / vSize.x, uv.x) + step(uv.y, 0.6 / vSize.y) + step(1.0 - 0.6 / vSize.y, uv.y);
  float t = uTime + vSeed * 30.0;
  float pat;
  if (vKind < 0.5) {
    // Glyph grid that re-shuffles every few seconds.
    vec2 g = floor(px / vec2(1.6, 2.2));
    pat = step(0.55, hash12(g + floor(t * 0.6) * 1.7)) * step(0.2, fract(px.x / 1.6)) * step(0.25, fract(px.y / 2.2));
  } else if (vKind < 1.5) {
    // Equaliser bars.
    float col = floor(px.x / 1.4);
    float hgt = 0.25 + 0.7 * abs(sin(t * 1.3 + col * 0.9));
    pat = step(uv.y, hgt) * step(0.25, fract(px.x / 1.4));
  } else {
    // Sweeping scanline over a soft gradient.
    float s = fract(uv.y * 2.0 - t * 0.25);
    pat = 0.25 + 0.75 * smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.05, 0.4, s));
  }
  float scan = 0.82 + 0.18 * sin(uv.y * vSize.y * 4.0 - t * 5.0);
  float flicker = step(0.04, fract(sin(floor(t * 8.0) * 12.9898 + vSeed * 78.233) * 43758.5453)) * 0.25 + 0.75;
  float on = smoothstep(vSeed * 0.8, vSeed * 0.8 + 0.2, uIgnite);
  vec3 col = vColor * (frame * 1.6 + pat * 1.1 * scan) * flicker * on * (1.0 + uCascade * 0.4);
  float a = clamp(frame + pat * 0.8 + 0.12, 0.0, 1.0) * on;
  col = applyFog(col, vWP);
  float fogKill = clamp(1.0 - length(cameraPosition - vWP) / 2600.0, 0.0, 1.0);
  gl_FragColor = vec4(col * fogKill, a * fogKill);
}
`;

export function Signage({ city, fogDensity }: { city: CityLayout; fogDensity: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const palette = [C.cyan, C.magenta, C.violet, C.blue];
  const { geometry, material } = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    const n = city.signs.length;
    const seed = new Float32Array(n);
    const kind = new Float32Array(n);
    const color = new Float32Array(n * 3);
    const size = new Float32Array(n * 2);
    city.signs.forEach((s, i) => {
      seed[i] = s.seed;
      kind[i] = Math.floor(s.seed * 3);
      palette[s.color].toArray(color, i * 3);
      size[i * 2] = s.w;
      size[i * 2 + 1] = s.h;
    });
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 1));
    g.setAttribute("aKind", new THREE.InstancedBufferAttribute(kind, 1));
    g.setAttribute("aColor", new THREE.InstancedBufferAttribute(color, 3));
    g.setAttribute("aSize", new THREE.InstancedBufferAttribute(size, 2));
    const m = new THREE.ShaderMaterial({
      vertexShader: signVert,
      fragmentShader: signFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uIgnite: { value: 0 }, uCascade: { value: 0 }, ...fogUniforms(fogDensity) },
    });
    return { geometry: g, material: m };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, fogDensity]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    city.signs.forEach((s, i) => {
      q.setFromEuler(new THREE.Euler(0, s.rotY, 0));
      m.compose(s.position, q, new THREE.Vector3(s.w, s.h, 1));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [city]);

  useLayoutEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
    material.uniforms.uIgnite.value = world.ignition;
    material.uniforms.uCascade.value = world.cascade;
  });

  return <instancedMesh ref={ref} args={[geometry, material, city.signs.length]} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ */
/* Blinking aviation beacons on the tall towers                         */
/* ------------------------------------------------------------------ */
export function Beacons({ city }: { city: CityLayout }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints(city.beacons);
    const seeds = new Float32Array(city.beacons.length).map((_, i) => (i * 0.618) % 1);
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uDpr: { value: dpr }, uA: { value: C.magenta }, uB: { value: C.ice } },
      vertexShader: /* glsl */ `
        attribute float aSeed; uniform float uTime; uniform float uDpr; varying float vOn; varying float vSeed;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vOn = step(0.82, fract(uTime * 0.5 + aSeed));
          vSeed = aSeed;
          gl_PointSize = (3.0 + 5.0 * vOn) * uDpr * clamp(400.0 / -mv.z, 0.6, 3.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uA; uniform vec3 uB; varying float vOn; varying float vSeed;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * (0.25 + 0.75 * vOn);
          gl_FragColor = vec4(mix(uA, uB, step(0.5, vSeed)) * 2.4 * a, a);
        }
      `,
    });
    return { geometry: g, material: m };
  }, [city, dpr]);
  useLayoutEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
