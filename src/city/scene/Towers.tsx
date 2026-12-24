import { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CityLayout } from "./layout";
import { C } from "./world";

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
