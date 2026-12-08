import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { glslHash } from "../../../shared/three/random";
import { DF, PORTAL_R, PORTAL_Y, PORTAL_Z } from "./palette";

const surfaceFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uAmber;
uniform vec3 uEmber;
uniform vec3 uWhite;
uniform float uIntensity;
varying vec2 vUv;
${glslHash}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float ang = r * 3.2 - uTime * 0.18;
  mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 q = R * p;
  float n = noise2(q * 3.0 + uTime * 0.08) * 0.6 + noise2(q * 8.0 - uTime * 0.12) * 0.4;
  float rings = 0.5 + 0.5 * sin(r * 46.0 - uTime * 1.6);
  float core = exp(-r * r * 6.0);
  float rim = smoothstep(0.72, 0.99, r);
  float mask = 1.0 - smoothstep(0.97, 1.0, r);
  vec3 col = mix(uEmber * 0.5, uAmber, n) * (0.18 + 0.6 * n * n) * (0.85 + rings * 0.15);
  col += mix(uAmber, uWhite, 0.55) * core * 2.1;
  col += mix(uAmber, uEmber, 0.25) * rim * rim * 1.6;
  col *= mask * uIntensity;
  gl_FragColor = vec4(col, mask);
}
`;

const haloFrag = /* glsl */ `
uniform vec3 uAmber;
uniform vec3 uEmber;
uniform float uTime;
uniform float uIntensity;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float glow = exp(-r * r * 9.0) * 0.55 + exp(-r * 3.2) * 0.22;
  glow *= 0.92 + 0.08 * sin(uTime * 0.7);
  vec3 col = mix(uEmber, uAmber, exp(-r * 3.0)) * glow * uIntensity;
  gl_FragColor = vec4(col, glow);
}
`;

const simpleVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** The illuminated portal at the end of the colonnade. */
export function Portal({ reduced }: { reduced: boolean }) {
  const chevrons = useRef<THREE.Group>(null);
  const innerRing = useRef<THREE.Mesh>(null);

  const res = useMemo(() => {
    const frame = new THREE.MeshStandardMaterial({ color: DF.metal, metalness: 0.95, roughness: 0.28, envMapIntensity: 1.4 });
    // Kept below ~2x so ACES doesn't desaturate the amber toward olive under the scrim.
    const ring = new THREE.MeshBasicMaterial({ color: DF.amber.clone().lerp(DF.ember, 0.45).multiplyScalar(1.9), toneMapped: false, fog: false });
    const ringSoft = new THREE.MeshBasicMaterial({ color: DF.ember.clone().multiplyScalar(1.4), toneMapped: false, fog: false });
    const chevronLit = new THREE.MeshBasicMaterial({ color: DF.white.clone().multiplyScalar(4), toneMapped: false });
    const surface = new THREE.ShaderMaterial({
      vertexShader: simpleVert,
      fragmentShader: surfaceFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 1 },
        uAmber: { value: DF.amber },
        uEmber: { value: DF.ember },
        uWhite: { value: DF.white },
      },
    });
    const halo = new THREE.ShaderMaterial({
      vertexShader: simpleVert,
      fragmentShader: haloFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      uniforms: { uTime: { value: 0 }, uIntensity: { value: 1 }, uAmber: { value: DF.amber }, uEmber: { value: DF.ember } },
    });
    const chevronGeo = new THREE.BoxGeometry(1.3, 2.6, 1.6);
    return { frame, ring, ringSoft, chevronLit, surface, halo, chevronGeo };
  }, []);

  useLayoutEffect(
    () => () => {
      Object.values(res).forEach((r) => (r as { dispose: () => void }).dispose());
    },
    [res],
  );

  useFrame((state, dt) => {
    const speed = reduced ? 0.2 : 1;
    res.surface.uniforms.uTime.value += dt * speed;
    res.halo.uniforms.uTime.value = state.clock.elapsedTime;
    // From afar the portal blazes; up close it softens so it never blows out the frame.
    const d = Math.hypot(state.camera.position.x, state.camera.position.y - PORTAL_Y, state.camera.position.z - PORTAL_Z);
    const k = THREE.MathUtils.clamp((d - 20) / 110, 0.32, 1);
    res.surface.uniforms.uIntensity.value = k;
    res.halo.uniforms.uIntensity.value = 0.4 + 0.6 * k;
    if (chevrons.current) chevrons.current.rotation.z += dt * 0.05 * speed;
    if (innerRing.current) innerRing.current.rotation.z -= dt * 0.12 * speed;
  });

  const CHEVRONS = 36;

  return (
    <group position={[0, PORTAL_Y, PORTAL_Z]}>
      {/* Atmospheric halo, far behind so fog doesn't eat it */}
      <mesh position={[0, 0, -30]} material={res.halo} renderOrder={1}>
        <planeGeometry args={[190, 190]} />
      </mesh>

      {/* Massive outer frame */}
      <mesh material={res.frame}>
        <torusGeometry args={[PORTAL_R + 2.4, 2.2, 32, 160]} />
      </mesh>
      <mesh material={res.frame} position={[0, 0, -1.2]}>
        <torusGeometry args={[PORTAL_R + 5.6, 0.9, 16, 160]} />
      </mesh>
      {/* Base plinth */}
      <mesh material={res.frame} position={[0, -PORTAL_Y + 1.5, 0]}>
        <boxGeometry args={[52, 3, 10]} />
      </mesh>

      {/* Light rings */}
      <mesh material={res.ring}>
        <torusGeometry args={[PORTAL_R + 0.1, 0.16, 16, 220]} />
      </mesh>
      <mesh ref={innerRing} material={res.ringSoft} position={[0, 0, 0.4]}>
        <torusGeometry args={[PORTAL_R - 1.4, 0.05, 8, 220, Math.PI * 1.6]} />
      </mesh>

      {/* Rotating chevron ring */}
      <group ref={chevrons} position={[0, 0, 0.6]}>
        {Array.from({ length: CHEVRONS }, (_, i) => {
          const a = (i / CHEVRONS) * Math.PI * 2;
          const r = PORTAL_R + 4.2;
          const lit = i % 4 === 0;
          return (
            <mesh
              key={i}
              geometry={res.chevronGeo}
              material={lit ? res.chevronLit : res.frame}
              position={[Math.cos(a) * r, Math.sin(a) * r, 0]}
              rotation={[0, 0, a + Math.PI / 2]}
              scale={lit ? [0.5, 0.9, 0.5] : 1}
            />
          );
        })}
      </group>

      {/* Event horizon */}
      <mesh material={res.surface} position={[0, 0, -0.2]}>
        <circleGeometry args={[PORTAL_R, 128]} />
      </mesh>

      <pointLight color={DF.amber} intensity={3200} distance={260} decay={1.6} position={[0, 0, 6]} />
    </group>
  );
}
