import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "../../shared/three/random";
import { params } from "./director";
import { MONO, PALETTE, SIGNAL, world } from "./world";

interface Slab {
  side: -1 | 1;
  index: number;
  y: number;
  h: number;
  w: number;
  d: number;
  z: number;
  /** Per-slab variation of how far it travels when the seam opens. */
  openK: number;
  seed: number;
}

const SEAM_HALF = 0.07;

/** Which slab rows light up when a track is hovered (6 tracks, spread up the face). */
export const TRACK_ROWS = [6, 10, 14, 18, 22, 26];

function buildSlabs(): Slab[] {
  const rnd = seeded(1884); // the year the Prime Meridian was fixed at Greenwich
  const n = MONO.slabs;
  const gap = 0.09;
  // Row heights: varied rhythm, renormalised to the tower height.
  const raw = Array.from({ length: n }, (_, i) => 0.6 + rnd() * 0.9 + (i % 7 === 3 ? 0.9 : 0));
  const sum = raw.reduce((a, b) => a + b, 0);
  const unit = (MONO.height - gap * (n - 1)) / sum;
  const rows: { y: number; h: number }[] = [];
  let y = MONO.base;
  raw.forEach((r) => {
    const h = r * unit;
    rows.push({ y: y + h / 2, h });
    y += h + gap;
  });

  const slabs: Slab[] = [];
  rows.forEach((row, i) => {
    // Silhouette: occasional setbacks and fins make it read as architecture, not a box.
    const setback = i % 9 === 5 ? 1.3 : i > n - 4 ? 0.8 + (n - i) * 0.25 : 0;
    const fin = rnd() < 0.1;
    for (const side of [-1, 1] as const) {
      const jitter = (rnd() - 0.5) * 0.9;
      slabs.push({
        side,
        index: i,
        y: row.y,
        h: fin ? row.h * 0.7 : row.h,
        w: MONO.halfWidth - setback + jitter,
        d: MONO.depth + (fin ? 2.6 : (rnd() - 0.5) * 1.2),
        z: fin ? 0.9 : (rnd() - 0.5) * 0.5,
        openK: 0.75 + 0.5 * Math.sin(i * 0.83 + side) * 0.5 + (i / n) * 0.55,
        seed: rnd(),
      });
    }
  });
  return slabs;
}

/* Procedural surface detail + emissive seam light, injected into MeshStandardMaterial
   so the slabs keep physically based lighting, shadows and reflections. */
function makeSlabMaterial() {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#202126"),
    roughness: 0.62,
    metalness: 0.28,
    envMapIntensity: 1.1,
  });
  const uniforms = {
    uSignal: { value: SIGNAL },
    uBone: { value: PALETTE.bone },
    uGlow: { value: 1 },
    uOpen: { value: 0 },
    uTime: { value: 0 },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        attribute float aSide; attribute float aSeed; attribute float aGlow;
        varying vec3 vObjN; varying vec3 vObjP; varying vec3 vWP;
        varying float vSide; varying float vSeed; varying float vHL;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vObjN = normal; vObjP = position; vSide = aSide; vSeed = aSeed; vHL = aGlow;
        #ifdef USE_INSTANCING
          vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        #else
          vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        #endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 uSignal; uniform vec3 uBone; uniform float uGlow; uniform float uOpen; uniform float uTime;
        varying vec3 vObjN; varying vec3 vObjP; varying vec3 vWP;
        varying float vSide; varying float vSeed; varying float vHL;
        float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        // Cladding: vertical panel joints and a per-panel tone shift give the tower scale.
        float front = step(0.5, abs(vObjN.z));
        vec2 panel = vec2(vWP.x / 1.55, vWP.y / 3.1);
        vec2 pid = floor(panel);
        vec2 pf = fract(panel);
        float joint = (1.0 - smoothstep(0.0, 0.03, pf.x)) + (1.0 - smoothstep(0.0, 0.02, pf.y));
        float tone = 0.86 + 0.22 * h21(pid + vSeed * 17.0);
        diffuseColor.rgb *= mix(1.0, tone * (1.0 - 0.45 * clamp(joint, 0.0, 1.0)), front);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        vec3 seamDir = vec3(-vSide, 0.0, 0.0);
        float inner = step(0.5, dot(vObjN, seamDir));
        float topBottom = step(0.5, abs(vObjN.y));
        float pulse = 0.82 + 0.18 * sin(vWP.y * 0.45 - uTime * 0.9);
        // The light of the meridian washing the inner walls as the seam opens.
        // Falls off toward the outer edge of each slab so the walls read as lit stone, not neon.
        // Horizontal light bands give the walls rhythm; most of the wall stays dark.
        float bands = 0.35 + 0.65 * (1.0 - smoothstep(0.0, 0.2, abs(fract(vWP.y / 2.4) - 0.5) - 0.28));
        totalEmissiveRadiance += uSignal * uGlow * inner * (0.06 + 0.26 * uOpen) * pulse * bands * (0.25 + 0.75 * exp(-abs(vObjP.z) * 2.6));
        // Light leaking along the horizontal joints, only right at the seam.
        totalEmissiveRadiance += uSignal * uGlow * topBottom * exp(-abs(vWP.x) * 2.6) * (0.12 + 0.5 * uOpen);
        // A hot lip on the front faces right at the seam edge.
        float c = -vSide * vObjP.x;
        totalEmissiveRadiance += uSignal * uGlow * front * smoothstep(0.485, 0.5, c) * 1.4;
        // Sparse aviation-style marker lights for scale.
        float mark = step(0.972, h21(pid * 1.7 + 3.0)) * front * (1.0 - smoothstep(0.0, 0.06, length(pf - vec2(0.5, 0.86))));
        totalEmissiveRadiance += uBone * mark * (0.7 + 0.3 * sin(uTime * 2.0 + vSeed * 40.0)) * 1.4;
        // Track highlight: the slab's front frame lights up.
        float frame = step(0.47, max(abs(vObjP.x), abs(vObjP.y)));
        totalEmissiveRadiance += uSignal * vHL * front * (0.25 + frame * 2.4);`,
      );
  };
  return { mat, uniforms };
}

export function Monolith({ shadows }: { shadows: boolean }) {
  const slabs = useMemo(buildSlabs, []);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const glowAttr = useRef<THREE.InstancedBufferAttribute | null>(null);
  const hl = useRef(new Float32Array(MONO.slabs));

  const { geometry, material, uniforms, coreHot, coreSignal, coreHotMat, coreSigMat } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const side = new Float32Array(slabs.length);
    const seed = new Float32Array(slabs.length);
    const glow = new Float32Array(slabs.length);
    slabs.forEach((s, i) => {
      side[i] = s.side;
      seed[i] = s.seed;
    });
    g.setAttribute("aSide", new THREE.InstancedBufferAttribute(side, 1));
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 1));
    const ga = new THREE.InstancedBufferAttribute(glow, 1);
    ga.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("aGlow", ga);
    glowAttr.current = ga;
    const { mat, uniforms } = makeSlabMaterial();
    const coreHotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8fff4"), toneMapped: false });
    const coreSigMat = new THREE.MeshBasicMaterial({ color: SIGNAL.clone(), toneMapped: false, transparent: true, opacity: 0.9 });
    return {
      geometry: g,
      material: mat,
      uniforms,
      coreHot: new THREE.BoxGeometry(1, 1, 1),
      coreSignal: new THREE.BoxGeometry(1, 1, 1),
      coreHotMat,
      coreSigMat,
    };
  }, [slabs]);

  useLayoutEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      coreHot.dispose();
      coreSignal.dispose();
      coreHotMat.dispose();
      coreSigMat.dispose();
    },
    [geometry, material, coreHot, coreSignal, coreHotMat, coreSigMat],
  );

  const hotRef = useRef<THREE.Mesh>(null);
  const sigRef = useRef<THREE.Mesh>(null);
  const seamLight = useRef<THREE.PointLight>(null);

  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3() }), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const { open, explode, glow, cursorY, cursorAmt } = params;
    uniforms.uTime.value = t;
    uniforms.uGlow.value = glow;
    uniforms.uOpen.value = open;

    // Track highlight easing per row.
    const target = world.highlight >= 0 ? TRACK_ROWS[world.highlight] : -1;
    for (let r = 0; r < MONO.slabs; r++) {
      const goal = r === target ? 1 : 0;
      hl.current[r] = THREE.MathUtils.lerp(hl.current[r], goal, 1 - Math.exp(-8 * dt));
    }

    const m = mesh.current;
    const ga = glowAttr.current;
    if (!m || !ga) return;
    const mid = MONO.slabs / 2;
    slabs.forEach((s, i) => {
      const bump = cursorAmt * 0.85 * Math.exp(-Math.pow((s.y - cursorY) / 4.5, 2));
      const travel = open * (2.5 * s.openK) + bump;
      const h = hl.current[s.index];
      const x = s.side * (SEAM_HALF + s.w / 2 + travel + h * 0.35);
      const y = s.y + explode * (s.index - mid) * 0.24;
      const z = s.z + h * 1.4;
      tmp.e.set(0, s.side * explode * 0.07 * Math.sin(s.index * 1.7 + s.seed), 0);
      tmp.q.setFromEuler(tmp.e);
      tmp.p.set(x, y, z);
      tmp.s.set(s.w, s.h, s.d);
      tmp.m.compose(tmp.p, tmp.q, tmp.s);
      m.setMatrixAt(i, tmp.m);
      ga.setX(i, h);
    });
    m.instanceMatrix.needsUpdate = true;
    ga.needsUpdate = true;

    // The meridian itself: a white-hot filament inside a signal-green blade.
    const totalH = MONO.height + explode * MONO.slabs * 0.24;
    const cy = MONO.base + MONO.height / 2;
    if (hotRef.current) {
      hotRef.current.scale.set(0.03 + open * 0.03, totalH, MONO.depth * 0.86);
      hotRef.current.position.set(0, cy, 0);
      coreHotMat.color.setRGB(0.91, 1, 0.96).multiplyScalar(1.4 + glow * 1.1);
    }
    if (sigRef.current) {
      sigRef.current.scale.set(0.1 + open * 0.34, totalH, MONO.depth * 0.8);
      sigRef.current.position.set(0, cy, 0);
      coreSigMat.color.copy(SIGNAL).multiplyScalar(0.55 + glow * 0.55);
    }
    if (seamLight.current) seamLight.current.intensity = 70 * glow * (0.25 + open);
  });

  return (
    <group>
      <instancedMesh ref={mesh} args={[geometry, material, slabs.length]} castShadow={shadows} receiveShadow={shadows} frustumCulled={false} />
      <mesh ref={hotRef} geometry={coreHot} material={coreHotMat} />
      <mesh ref={sigRef} geometry={coreSignal} material={coreSigMat} />
      {/* One real light at the foot of the seam — it lights the water and the lower walls.
          Everything else about the seam light is emissive + additive, which is far cheaper. */}
      <pointLight ref={seamLight} color={SIGNAL} distance={55} decay={2} position={[0, 1.6, 6]} />
    </group>
  );
}
