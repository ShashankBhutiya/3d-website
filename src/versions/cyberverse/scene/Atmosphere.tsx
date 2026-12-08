import { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "../../../shared/three/random";
import { CV } from "./palette";

/* Sky dome: deep navy zenith, violet-magenta haze band at the horizon. */
export function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: CV.void },
          uHorizon: { value: CV.fog },
          uGlow: { value: CV.horizon },
          uMagenta: { value: CV.magenta },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uMagenta;
          varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.45, h));
            col += uGlow * exp(-max(h, 0.0) * 9.0) * 0.9;
            col += uMagenta * exp(-abs(h - 0.02) * 40.0) * 0.12;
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
      <sphereGeometry args={[450, 32, 16]} />
    </mesh>
  );
}

/* Neon grid ground with a sonar pulse radiating from the core. */
export function GridFloor({ fog }: { fog: { color: THREE.Color; density: number } }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCyan: { value: CV.cyan },
          uMagenta: { value: CV.magenta },
          uViolet: { value: CV.violet },
          uFogColor: { value: fog.color },
          uFogDensity: { value: fog.density },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          varying float vDepth;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            vec4 mv = viewMatrix * wp;
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform vec3 uCyan; uniform vec3 uMagenta; uniform vec3 uViolet;
          uniform vec3 uFogColor; uniform float uFogDensity;
          varying vec3 vWorld; varying float vDepth;
          float grid(vec2 p, float w) {
            vec2 g = abs(fract(p - 0.5) - 0.5) / (fwidth(p) * w);
            return 1.0 - min(min(g.x, g.y), 1.0);
          }
          void main() {
            vec2 p = vWorld.xz;
            float d = length(p);
            float fine = grid(p / 2.6, 1.0);
            float major = grid(p / 10.4 + 0.5, 1.6);
            vec3 col = vec3(0.004, 0.005, 0.014);
            col += uCyan * fine * 0.08;
            col += mix(uCyan, uViolet, smoothstep(10.0, 60.0, d)) * major * 0.55;
            float wave = mod(uTime * 14.0, 140.0);
            float ring = exp(-abs(d - wave) * 0.9) * (1.0 - wave / 140.0);
            col += uMagenta * ring * (major * 2.5 + 0.15);
            col += uMagenta * exp(-d * 0.16) * 0.45;
            col += uCyan * exp(-d * 0.5) * 0.4;
            float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
            col = mix(col, uFogColor, clamp(fog, 0.0, 1.0));
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [fog.color, fog.density],
  );
  useLayoutEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} material={material}>
      <planeGeometry args={[700, 700]} />
    </mesh>
  );
}

/* Rising data motes. */
export function DataParticles({ density }: { density: number }) {
  const count = Math.round(2600 * density);
  const dpr = useThree((s) => s.viewport.dpr);
  const geometry = useMemo(() => {
    const rnd = seeded(9);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 120;
      pos[i * 3 + 1] = rnd() * 45;
      pos[i * 3 + 2] = (rnd() - 0.5) * 120;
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
        uniforms: { uTime: { value: 0 }, uDpr: { value: dpr }, uCyan: { value: CV.cyan }, uMagenta: { value: CV.magenta } },
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime; uniform float uDpr;
          varying float vSeed; varying float vFade;
          void main() {
            vec3 p = position;
            p.y = mod(p.y + uTime * (0.6 + aSeed * 1.6), 45.0);
            p.x += sin(uTime * 0.3 + aSeed * 30.0) * 0.6;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (1.2 + aSeed * 2.6) * uDpr * (28.0 / -mv.z);
            vSeed = aSeed;
            vFade = smoothstep(0.0, 4.0, p.y) * (1.0 - smoothstep(32.0, 45.0, p.y));
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uCyan; uniform vec3 uMagenta;
          varying float vSeed; varying float vFade;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * vFade;
            vec3 c = mix(uCyan, uMagenta, step(0.78, vSeed));
            gl_FragColor = vec4(c * 2.0 * a, a);
          }
        `,
      }),
    [dpr],
  );

  useLayoutEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
