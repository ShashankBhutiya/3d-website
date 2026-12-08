import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { glslHash, seeded } from "../../../shared/three/random";
import { CV } from "./palette";

export const SPACING = 2.6;
export const STREET_EVERY = 4;
export const PLAZA_RADIUS = 9.5;

interface Building {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: THREE.Color;
  seed: number;
}

function generateCity(half: number): Building[] {
  const rnd = seeded(2027);
  const palette = [
    { c: CV.cyan, w: 0.38 },
    { c: CV.blue, w: 0.26 },
    { c: CV.violet, w: 0.2 },
    { c: CV.magenta, w: 0.16 },
  ];
  const pick = () => {
    let r = rnd();
    for (const p of palette) {
      if ((r -= p.w) <= 0) return p.c;
    }
    return palette[0].c;
  };
  const out: Building[] = [];
  for (let gx = -half; gx <= half; gx++) {
    for (let gz = -half; gz <= half; gz++) {
      if (gx % STREET_EVERY === 0 || gz % STREET_EVERY === 0) continue;
      const x = gx * SPACING;
      const z = gz * SPACING;
      const r = Math.hypot(x, z);
      if (r < PLAZA_RADIUS) continue;
      if (rnd() < 0.08) continue;
      // A low "crater" around the plaza keeps the core visible from afar,
      // ringed by a band of towers, with a tall skyline behind the core.
      const crater = r < 26 ? 0.22 + 0.78 * Math.pow((r - PLAZA_RADIUS) / (26 - PLAZA_RADIUS), 1.6) : 1;
      const ring = 10 * Math.exp(-Math.pow((r - 33) / 8, 2));
      const skyline = z < -18 ? Math.pow(rnd(), 1.5) * 16 : 0;
      const foreground = z > 30 ? 0.55 : 1;
      const h = Math.max(1.4, (2.2 + Math.pow(rnd(), 2.5) * 22 + ring) * foreground * crater + skyline * crater);
      out.push({
        x: x + (rnd() - 0.5) * 0.3,
        z: z + (rnd() - 0.5) * 0.3,
        w: 1.45 + rnd() * 0.8,
        d: 1.45 + rnd() * 0.8,
        h,
        color: pick(),
        seed: rnd(),
      });
    }
  }
  return out;
}

const buildingVert = /* glsl */ `
attribute vec3 aColor;
attribute float aSeed;
attribute float aHeight;
varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vColor;
varying float vSeed;
varying float vHeight;
varying float vDepth;
void main() {
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormalW = normal;
  vLocal = position;
  vColor = aColor;
  vSeed = aSeed;
  vHeight = aHeight;
  vec4 mv = viewMatrix * wp;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const buildingFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uFogColor;
uniform float uFogDensity;
varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vColor;
varying float vSeed;
varying float vHeight;
varying float vDepth;
${glslHash}
void main() {
  vec3 n = normalize(vNormalW);
  vec3 col = vec3(0.006, 0.008, 0.022);

  if (abs(n.y) > 0.5) {
    // Roof: dark slab with a neon rim.
    float e = max(abs(vLocal.x), abs(vLocal.z));
    col += vColor * 0.04 + vColor * smoothstep(0.43, 0.5, e) * 1.6;
  } else {
    bool sideX = abs(n.x) > 0.5;
    vec2 uv = sideX ? vec2(vWorld.z, vWorld.y) : vec2(vWorld.x, vWorld.y);
    vec2 cell = uv * vec2(6.0, 4.2);
    vec2 id = floor(cell);
    vec2 f = fract(cell);
    float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.32, f.y) * step(f.y, 0.68);
    float r = hash12(id + vSeed * 91.7);
    // Lit windows cluster by floor so towers read as occupied, not as noise.
    float floorOn = step(0.45, hash12(vec2(id.y, vSeed * 13.0)));
    float lit = step(0.78 - vSeed * 0.12, r) * floorOn;
    float flick = 0.75 + 0.25 * sin(uTime * (0.4 + r * 1.8) + r * 63.0);
    vec3 wc = mix(vColor, vec3(0.75, 0.88, 1.0), step(0.9, r) * 0.6);
    col += wc * win * lit * flick * 0.42;

    // Horizontal light bands on a subset of towers.
    float bandOn = step(0.62, fract(vSeed * 7.31));
    float band = 1.0 - smoothstep(0.0, 0.05, abs(fract(vWorld.y * 0.085 + vSeed) - 0.5));
    col += vColor * band * bandOn * 1.3;

    // Roofline glow strip.
    col += vColor * smoothstep(vHeight - 0.32, vHeight - 0.02, vWorld.y) * 2.2;

    // Vertical edge lights with a travelling pulse.
    float edgeCoord = sideX ? abs(vLocal.z) : abs(vLocal.x);
    float edgeOn = step(0.5, fract(vSeed * 3.71));
    float pulse = 0.55 + 0.45 * sin(vWorld.y * 0.7 - uTime * 2.4 + vSeed * 12.0);
    col += vColor * smoothstep(0.465, 0.5, edgeCoord) * edgeOn * pulse * 1.4;

    // Street-level bounce light.
    col += vColor * 0.12 * exp(-vWorld.y * 0.55);
  }

  float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
  col = mix(col, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function Buildings({ density, fog }: { density: number; fog: { color: THREE.Color; density: number } }) {
  const half = Math.round(12 + 11 * density);
  const buildings = useMemo(() => generateCity(half), [half]);
  const ref = useRef<THREE.InstancedMesh>(null);

  const { geometry, material } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);
    const colors = new Float32Array(buildings.length * 3);
    const seeds = new Float32Array(buildings.length);
    const heights = new Float32Array(buildings.length);
    buildings.forEach((b, i) => {
      b.color.toArray(colors, i * 3);
      seeds[i] = b.seed;
      heights[i] = b.h;
    });
    g.setAttribute("aColor", new THREE.InstancedBufferAttribute(colors, 3));
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
    g.setAttribute("aHeight", new THREE.InstancedBufferAttribute(heights, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: buildingVert,
      fragmentShader: buildingFrag,
      uniforms: {
        uTime: { value: 0 },
        uFogColor: { value: fog.color },
        uFogDensity: { value: fog.density },
      },
    });
    return { geometry: g, material: m };
  }, [buildings, fog.color, fog.density]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    buildings.forEach((b, i) => {
      m.makeScale(b.w, b.h, b.d).setPosition(b.x, 0, b.z);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [buildings]);

  useLayoutEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });

  return <instancedMesh ref={ref} args={[geometry, material, buildings.length]} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ */
/* Light traffic: ground lanes + sky lanes, animated entirely on GPU    */
/* ------------------------------------------------------------------ */
const trafficVert = /* glsl */ `
attribute vec3 aStart;
attribute float aAxis;
attribute float aSpeed;
attribute float aOffset;
attribute vec3 aColor;
uniform float uTime;
uniform float uRange;
varying vec3 vColor;
varying float vFade;
varying float vTail;
void main() {
  vec3 p = position;
  vTail = p.z + 0.5;
  p.z *= 2.2;
  if (aAxis > 0.5) p = vec3(p.z, p.y, p.x);
  float travel = mod(aOffset + uTime * aSpeed, uRange) - uRange * 0.5;
  vec3 wp = aStart + p;
  if (aAxis > 0.5) wp.x += travel; else wp.z += travel;
  if (aSpeed < 0.0) vTail = 1.0 - vTail;
  vFade = 1.0 - smoothstep(uRange * 0.3, uRange * 0.5, abs(travel));
  vColor = aColor;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`;

const trafficFrag = /* glsl */ `
varying vec3 vColor;
varying float vFade;
varying float vTail;
void main() {
  float a = vFade * mix(0.15, 1.0, vTail);
  gl_FragColor = vec4(vColor * 3.0 * a, a);
}
`;

export function Traffic({ density }: { density: number }) {
  const count = Math.round(320 * density);
  const geometry = useMemo(() => {
    const base = new THREE.BoxGeometry(0.07, 0.07, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute("position", base.getAttribute("position"));
    const rnd = seeded(77);
    const start = new Float32Array(count * 3);
    const axis = new Float32Array(count);
    const speed = new Float32Array(count);
    const offset = new Float32Array(count);
    const color = new Float32Array(count * 3);
    const streetStep = SPACING * STREET_EVERY;
    const lanes = [-3, -2, -1, 0, 1, 2, 3];
    const cols = [CV.cyan, CV.magenta, CV.cyan, CV.blue, new THREE.Color("#ffffff")];
    for (let i = 0; i < count; i++) {
      const sky = rnd() < 0.35;
      const ax = rnd() < 0.5 ? 0 : 1;
      const lane = lanes[Math.floor(rnd() * lanes.length)] * streetStep;
      const side = rnd() < 0.5 ? -0.55 : 0.55;
      const y = sky ? 4 + rnd() * 10 : 0.18;
      const dir = side > 0 ? 1 : -1;
      if (ax === 0) start.set([lane + side, y, 0], i * 3);
      else start.set([0, y, lane + side], i * 3);
      axis[i] = ax;
      speed[i] = dir * (sky ? 6 + rnd() * 8 : 4 + rnd() * 6);
      offset[i] = rnd() * 200;
      cols[Math.floor(rnd() * cols.length)].toArray(color, i * 3);
    }
    g.setAttribute("aStart", new THREE.InstancedBufferAttribute(start, 3));
    g.setAttribute("aAxis", new THREE.InstancedBufferAttribute(axis, 1));
    g.setAttribute("aSpeed", new THREE.InstancedBufferAttribute(speed, 1));
    g.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offset, 1));
    g.setAttribute("aColor", new THREE.InstancedBufferAttribute(color, 3));
    g.instanceCount = count;
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: trafficVert,
        fragmentShader: trafficFrag,
        uniforms: { uTime: { value: 0 }, uRange: { value: 130 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useLayoutEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ */
/* Holographic billboards on facades along the avenues                  */
/* ------------------------------------------------------------------ */
export const holoPanelFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uColor2;
uniform float uSeed;
varying vec2 vUv;
${glslHash}
void main() {
  vec2 uv = vUv;
  float frame = step(uv.x, 0.025) + step(0.975, uv.x) + step(uv.y, 0.035) + step(0.965, uv.y);
  float corner = step(uv.x, 0.12) * step(uv.y, 0.035) + step(0.88, uv.x) * step(0.965, uv.y);
  float scan = 0.55 + 0.45 * sin(uv.y * 160.0 - uTime * 6.0);
  vec2 g = floor(vec2(uv.x * 14.0, uv.y * 22.0 + floor(uTime * 2.0 + uSeed * 9.0)));
  float glyph = step(0.58, hash12(g + uSeed * 31.0)) * step(0.12, fract(uv.x * 14.0)) * step(0.22, fract(uv.y * 22.0));
  float bars = step(fract(uv.x * 6.0), 0.7) * step(uv.y, 0.3 + 0.25 * sin(floor(uv.x * 6.0) * 1.7 + uTime * 1.3 + uSeed * 4.0));
  float region = step(0.08, uv.x) * step(uv.x, 0.92) * step(0.1, uv.y) * step(uv.y, 0.9);
  float content = region * mix(glyph, bars, step(0.5, fract(uSeed * 3.3)));
  float sweep = smoothstep(0.04, 0.0, abs(fract(uv.y - uTime * 0.25 + uSeed) - 0.5) - 0.0) * 0.6;
  float flicker = 0.85 + 0.15 * step(0.5, sin(uTime * 23.0 + uSeed * 50.0));
  vec3 col = uColor * (frame * 1.6 + corner * 3.0 + content * 0.9 * scan) + uColor2 * sweep * region;
  float a = clamp(0.08 + frame + corner + content * 0.75 + sweep * 0.5, 0.0, 1.0) * flicker;
  gl_FragColor = vec4(col * flicker * 1.6, a);
}
`;

export const holoPanelVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

function HoloPanel({
  position,
  rotationY,
  size,
  color,
  color2,
  seed,
}: {
  position: [number, number, number];
  rotationY: number;
  size: [number, number];
  color: THREE.Color;
  color2: THREE.Color;
  seed: number;
}) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: holoPanelVert,
        fragmentShader: holoPanelFrag,
        uniforms: { uTime: { value: 0 }, uColor: { value: color }, uColor2: { value: color2 }, uSeed: { value: seed } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [color, color2, seed],
  );
  useLayoutEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });
  return (
    <mesh position={position} rotation={[0, rotationY, 0]} material={material}>
      <planeGeometry args={size} />
    </mesh>
  );
}

export function Billboards({ density }: { density: number }) {
  const panels = useMemo(() => {
    const rnd = seeded(404);
    const list: Parameters<typeof HoloPanel>[0][] = [];
    const count = Math.round(22 * Math.max(0.5, density));
    const cols = [CV.cyan, CV.magenta, CV.violet, CV.blue];
    for (let i = 0; i < count; i++) {
      const alongZ = i % 3 !== 0;
      const side = rnd() < 0.5 ? -1 : 1;
      const along = (rnd() - 0.5) * 90;
      if (Math.abs(along) < PLAZA_RADIUS + 2) continue;
      const tall = rnd() < 0.4;
      const size: [number, number] = tall ? [1.3, 3.6 + rnd() * 2] : [3 + rnd() * 2, 1.7 + rnd()];
      const y = 3 + rnd() * 9;
      const c = cols[Math.floor(rnd() * cols.length)];
      const c2 = cols[Math.floor(rnd() * cols.length)];
      list.push({
        position: alongZ ? [side * 1.25, y, along] : [along, y, side * 1.25],
        rotationY: alongZ ? (side > 0 ? -Math.PI / 2 : Math.PI / 2) : side > 0 ? Math.PI : 0,
        size,
        color: c,
        color2: c2,
        seed: rnd(),
      });
    }
    return list;
  }, [density]);
  return (
    <group>
      {panels.map((p, i) => (
        <HoloPanel key={i} {...p} />
      ))}
    </group>
  );
}
