import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { seeded } from "../../../shared/three/random";
import { DF, PORTAL_Z } from "./palette";

const AISLE_X = 10;
const PILLAR = { w: 2.6, h: 46, d: 2.6 };
const Z_START = 46;
const Z_STEP = 10;
const PILLAR_COUNT = 17; // per side

const pillarZ = (i: number) => Z_START - i * Z_STEP;

function useInstances(ref: React.RefObject<THREE.InstancedMesh | null>, matrices: THREE.Matrix4[]) {
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [ref, matrices]);
}

const box = (x: number, y: number, z: number, sx: number, sy: number, sz: number) =>
  new THREE.Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z);

/* ------------------------------------------------------------------ */
/* The colonnade: dark metal pillars, gates and amber light strips      */
/* ------------------------------------------------------------------ */
const stripVert = /* glsl */ `
varying vec3 vWorld;
varying float vDepth;
void main() {
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mv = viewMatrix * wp;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const stripFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uAmber;
uniform vec3 uEmber;
uniform vec3 uWhite;
uniform vec3 uFogColor;
uniform float uFogDensity;
varying vec3 vWorld;
varying float vDepth;
void main() {
  float fadeY = smoothstep(0.0, 3.0, vWorld.y) * (1.0 - smoothstep(26.0, 44.0, vWorld.y));
  // A slow wave of light that travels down the aisle toward the portal.
  float wave = pow(0.5 + 0.5 * sin(vWorld.z * 0.09 + uTime * 1.3), 10.0);
  float shimmer = pow(0.5 + 0.5 * sin(vWorld.y * 0.6 - uTime * 2.0 + vWorld.z), 8.0) * 0.6;
  vec3 base = mix(uAmber, uEmber, 0.35);
  vec3 col = base * (0.9 + wave * 2.2 + shimmer * 0.5) * (0.25 + fadeY);
  col = mix(col, uWhite * 2.6, wave * fadeY * 0.25);
  float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
  col = mix(col, uFogColor, clamp(fog * 0.85, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}
`;

export function Colonnade({ fogDensity }: { fogDensity: number }) {
  const pillars = useRef<THREE.InstancedMesh>(null);
  const strips = useRef<THREE.InstancedMesh>(null);
  const lintels = useRef<THREE.InstancedMesh>(null);
  const lintelLights = useRef<THREE.InstancedMesh>(null);
  const plinths = useRef<THREE.InstancedMesh>(null);

  const layout = useMemo(() => {
    const p: THREE.Matrix4[] = [];
    const s: THREE.Matrix4[] = [];
    const pl: THREE.Matrix4[] = [];
    const l: THREE.Matrix4[] = [];
    const ll: THREE.Matrix4[] = [];
    for (let i = 0; i < PILLAR_COUNT; i++) {
      const z = pillarZ(i);
      for (const side of [-1, 1]) {
        const x = side * AISLE_X;
        p.push(box(x, PILLAR.h / 2, z, PILLAR.w, PILLAR.h, PILLAR.d));
        pl.push(box(x, 0.6, z, PILLAR.w + 1.2, 1.2, PILLAR.d + 1.2));
        // Light strip on the aisle-facing edge, two per pillar face.
        const fx = x - side * (PILLAR.w / 2 + 0.02);
        s.push(box(fx, 21, z - 0.75, 0.06, 40, 0.06));
        s.push(box(fx, 21, z + 0.75, 0.06, 40, 0.06));
      }
      if (i % 2 === 0) {
        l.push(box(0, PILLAR.h + 1, z, AISLE_X * 2 + PILLAR.w + 2, 2, PILLAR.d + 0.6));
        ll.push(box(0, PILLAR.h - 0.05, z, AISLE_X * 2 - PILLAR.w, 0.08, 0.08));
      }
    }
    return { p, s, pl, l, ll };
  }, []);

  useInstances(pillars, layout.p);
  useInstances(strips, layout.s);
  useInstances(plinths, layout.pl);
  useInstances(lintels, layout.l);
  useInstances(lintelLights, layout.ll);

  const res = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const metal = new THREE.MeshStandardMaterial({ color: DF.metal, metalness: 0.92, roughness: 0.34, envMapIntensity: 1.25 });
    const plinth = new THREE.MeshStandardMaterial({ color: DF.metalDark, metalness: 0.85, roughness: 0.5, envMapIntensity: 0.8 });
    const strip = new THREE.ShaderMaterial({
      vertexShader: stripVert,
      fragmentShader: stripFrag,
      uniforms: {
        uTime: { value: 0 },
        uAmber: { value: DF.amber },
        uEmber: { value: DF.ember },
        uWhite: { value: DF.white },
        uFogColor: { value: DF.fog },
        uFogDensity: { value: fogDensity },
      },
    });
    const lintelLight = new THREE.MeshBasicMaterial({ color: DF.amber.clone().multiplyScalar(4), toneMapped: false });
    return { geo, metal, plinth, strip, lintelLight };
  }, [fogDensity]);

  useLayoutEffect(
    () => () => {
      res.geo.dispose();
      res.metal.dispose();
      res.plinth.dispose();
      res.strip.dispose();
      res.lintelLight.dispose();
    },
    [res],
  );

  useFrame((_, dt) => {
    res.strip.uniforms.uTime.value += dt;
  });

  return (
    <group>
      <instancedMesh ref={pillars} args={[res.geo, res.metal, layout.p.length]} />
      <instancedMesh ref={plinths} args={[res.geo, res.plinth, layout.pl.length]} />
      <instancedMesh ref={strips} args={[res.geo, res.strip, layout.s.length]} frustumCulled={false} />
      <instancedMesh ref={lintels} args={[res.geo, res.metal, layout.l.length]} />
      <instancedMesh ref={lintelLights} args={[res.geo, res.lintelLight, layout.ll.length]} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Polished floor with the processional light path                      */
/* ------------------------------------------------------------------ */
export function Floor({ reflections }: { reflections: boolean }) {
  const lineMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: DF.amber.clone().multiplyScalar(2.6), toneMapped: false }),
    [],
  );
  useLayoutEffect(() => () => lineMat.dispose(), [lineMat]);
  const pathLength = Z_START - PORTAL_Z + 20;
  const pathCenter = (Z_START + PORTAL_Z) / 2 + 10;

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -40]}>
        <planeGeometry args={[420, 420]} />
        {reflections ? (
          <MeshReflectorMaterial
            blur={[400, 120]}
            resolution={512}
            mixBlur={1}
            mixStrength={22}
            mixContrast={1.1}
            roughness={0.9}
            depthScale={1.1}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.4}
            color="#0b0d10"
            metalness={0.65}
            mirror={0.7}
          />
        ) : (
          <meshStandardMaterial color="#0c0e11" metalness={0.85} roughness={0.32} envMapIntensity={0.9} />
        )}
      </mesh>
      {[-3.2, 3.2].map((x) => (
        <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.02, pathCenter]} material={lineMat}>
          <planeGeometry args={[0.07, pathLength]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Monumental silhouettes beyond the portal                             */
/* ------------------------------------------------------------------ */
export function Monoliths({ density }: { density: number }) {
  const field = useRef<THREE.InstancedMesh>(null);
  const matrices = useMemo(() => {
    const rnd = seeded(1871);
    const list: THREE.Matrix4[] = [];
    // Flanking towers that frame the portal.
    list.push(box(-48, 60, -150, 22, 120, 22));
    list.push(box(48, 60, -150, 22, 120, 22));
    // Stepped ziggurat behind the portal.
    list.push(box(0, 11, -190, 130, 22, 40));
    list.push(box(0, 31, -196, 96, 18, 34));
    list.push(box(0, 48, -202, 62, 16, 28));
    list.push(box(0, 62, -206, 30, 12, 22));
    // Distant field of slabs.
    const count = Math.round(46 * Math.max(0.5, density));
    for (let i = 0; i < count; i++) {
      const side = rnd() < 0.5 ? -1 : 1;
      const x = side * (34 + rnd() * 150);
      const z = -40 - rnd() * 280;
      if (Math.abs(x) < 30 && z > -220) continue;
      const w = 8 + rnd() * 18;
      const h = 30 + Math.pow(rnd(), 1.4) * 140;
      list.push(box(x, h / 2, z, w, h, 6 + rnd() * 16));
    }
    return list;
  }, [density]);

  useInstances(field, matrices);

  const res = useMemo(
    () => ({
      geo: new THREE.BoxGeometry(1, 1, 1),
      mat: new THREE.MeshStandardMaterial({ color: DF.metalDark, metalness: 0.9, roughness: 0.42, envMapIntensity: 0.7 }),
    }),
    [],
  );
  useLayoutEffect(
    () => () => {
      res.geo.dispose();
      res.mat.dispose();
    },
    [res],
  );

  return <instancedMesh ref={field} args={[res.geo, res.mat, matrices.length]} />;
}
