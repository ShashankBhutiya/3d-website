import { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "../../../shared/three/random";
import { DF, PORTAL_Z } from "./palette";

/* Sky: near-black zenith fading into a teal haze at the horizon. */
export function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uTop: { value: DF.background }, uHorizon: { value: DF.fog }, uHaze: { value: DF.haze }, uAmber: { value: DF.amber } },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uHaze; uniform vec3 uAmber;
          varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.5, h));
            col += uHaze * exp(-max(h, 0.0) * 7.0) * 0.6;
            // Warm bloom of light toward the portal direction (−Z).
            float toward = max(0.0, -vDir.z);
            col += uAmber * pow(toward, 18.0) * exp(-abs(h - 0.08) * 6.0) * 0.18;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  );
  useLayoutEffect(() => () => material.dispose(), [material]);
  return (
    <mesh material={material} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[480, 32, 16]} />
    </mesh>
  );
}

/* Volumetric-looking light shafts falling into the colonnade. */
export function LightShafts({ reduced }: { reduced: boolean }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColor: { value: DF.white } },
        vertexShader: /* glsl */ `
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vN = normalize(mat3(modelMatrix) * normal);
            vV = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform vec3 uColor;
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            float facing = pow(abs(dot(vN, vV)), 2.5);
            float fade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
            float drift = 0.85 + 0.15 * sin(vUv.y * 12.0 + uTime * 0.6);
            float a = facing * fade * drift * 0.09;
            gl_FragColor = vec4(uColor * a, a);
          }
        `,
      }),
    [],
  );
  useLayoutEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    if (!reduced) material.uniforms.uTime.value += dt;
  });

  const shafts: { pos: [number, number, number]; rot: [number, number, number]; r: [number, number]; h: number }[] = [
    { pos: [-3, 26, 20], rot: [0.1, 0, 0.18], r: [1.2, 6], h: 56 },
    { pos: [4, 26, -10], rot: [0.05, 0, -0.14], r: [1, 5.5], h: 56 },
    { pos: [-2, 26, -42], rot: [-0.06, 0, 0.12], r: [1.4, 7], h: 56 },
    { pos: [3, 26, -72], rot: [0.08, 0, -0.1], r: [1, 6], h: 56 },
    { pos: [0, 26, -100], rot: [0, 0, 0.06], r: [1.6, 8], h: 56 },
  ];

  return (
    <group>
      {shafts.map((s, i) => (
        <mesh key={i} position={s.pos} rotation={s.rot} material={material}>
          <cylinderGeometry args={[s.r[0], s.r[1], s.h, 32, 1, true]} />
        </mesh>
      ))}
    </group>
  );
}

/* Dust motes hanging in the light. */
export function Dust({ density }: { density: number }) {
  const count = Math.round(2600 * density);
  const dpr = useThree((s) => s.viewport.dpr);
  const geometry = useMemo(() => {
    const rnd = seeded(31);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const span = 46 - PORTAL_Z;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 30;
      pos[i * 3 + 1] = rnd() * 38;
      pos[i * 3 + 2] = 46 - rnd() * span;
      seed[i] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uDpr: { value: dpr }, uColor: { value: DF.white }, uAmber: { value: DF.amber } },
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime; uniform float uDpr;
          varying float vSeed; varying float vDepthFade;
          void main() {
            vec3 p = position;
            p.y = mod(p.y + uTime * (0.08 + aSeed * 0.25), 38.0);
            p.x += sin(uTime * 0.15 + aSeed * 40.0) * 1.2;
            p.z += cos(uTime * 0.1 + aSeed * 25.0) * 1.2;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (0.8 + aSeed * 1.8) * uDpr * (34.0 / -mv.z);
            vSeed = aSeed;
            vDepthFade = smoothstep(1.0, 6.0, -mv.z);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform vec3 uAmber;
          varying float vSeed; varying float vDepthFade;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * (0.25 + vSeed * 0.5) * vDepthFade;
            gl_FragColor = vec4(mix(uColor, uAmber, vSeed) * a * 1.6, a);
          }
        `,
      }),
    [dpr],
  );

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
