import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { glslHash, seeded } from "../../shared/three/random";
import { FOG_GLSL, fogUniforms } from "./Towers";
import { C, GRID, SPIRE, world } from "./world";

const disposeAll = (...x: { dispose: () => void }[]) => x.forEach((i) => i.dispose());

/* Sky: deep indigo, violet haze at the horizon, a huge pale moon behind downtown, faint stars. */
export function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: C.night },
          uMid: { value: C.indigo },
          uHorizon: { value: C.hazeLow },
          uMagenta: { value: C.magenta },
          uMoon: { value: C.moon },
          uMoonDir: { value: new THREE.Vector3(-0.16, 0.17, -1).normalize() },
          uCascade: { value: 0 },
          uCyan: { value: C.cyan },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() { vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uMagenta; uniform vec3 uMoon; uniform vec3 uMoonDir;
          uniform float uCascade; uniform vec3 uCyan;
          varying vec3 vDir;
          ${glslHash}
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.22, h));
            col = mix(col, uTop, smoothstep(0.2, 0.75, h));
            col += uMagenta * exp(-abs(h - 0.01) * 26.0) * 0.08;
            // The moon: a soft disc with a faint lunar texture and a wide halo.
            float md = acos(clamp(dot(d, uMoonDir), -1.0, 1.0));
            float disc = 1.0 - smoothstep(0.074, 0.078, md);
            vec2 mp = vec2(dot(d, normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)))), d.y - uMoonDir.y) * 40.0;
            float tex = 0.86 + 0.14 * noise2(mp * 1.3) - 0.08 * smoothstep(0.55, 0.75, noise2(mp * 0.6 + 3.0));
            col = mix(col, uMoon * tex * 0.82, disc);
            col += uMoon * exp(-md * 10.0) * 0.12 + uMoon * exp(-md * 34.0) * 0.08;
            // Stars above the haze.
            vec2 sp = vec2(atan(d.z, d.x) * 180.0, h * 260.0);
            float sh = hash12(floor(sp));
            float sd = length(fract(sp) - 0.5 - (vec2(hash12(floor(sp) + 7.0), sh) - 0.5) * 0.5);
            float star = step(0.993, sh) * smoothstep(0.22, 0.04, sd) * smoothstep(0.08, 0.35, h) * (1.0 - disc);
            col += vec3(0.8, 0.88, 1.0) * star * (0.35 + 0.5 * fract(sh * 91.0));
            col += uCyan * uCascade * exp(-abs(h) * 12.0) * 0.06;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  );
  useLayoutEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => {
    mat.uniforms.uCascade.value = world.cascade;
  });
  return (
    <mesh material={mat} renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[6000, 48, 24]} />
    </mesh>
  );
}

/* Ground: dark streets with faint lines of light along the grid. */
export function Ground({ fogDensity }: { fogDensity: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uStep: { value: GRID.step }, uCyan: { value: C.cyan }, uViolet: { value: C.violet }, uCascade: { value: 0 }, uCenter: { value: SPIRE.center }, ...fogUniforms(fogDensity) },
        vertexShader: /* glsl */ `
          varying vec3 vWP;
          void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
        `,
        fragmentShader: /* glsl */ `
          uniform float uStep; uniform vec3 uCyan; uniform vec3 uViolet; uniform float uCascade; uniform vec3 uCenter;
          varying vec3 vWP;
          ${FOG_GLSL}
          void main() {
            vec2 g = vWP.xz / uStep;
            vec2 a = abs(fract(g) - 0.5) / fwidth(g);
            float line = 1.0 - min(min(a.x, a.y) / 2.0, 1.0);
            vec3 col = vec3(0.012, 0.014, 0.04);
            col += mix(uCyan, uViolet, 0.5) * line * 0.22;
            float dC = length(vWP.xz - uCenter.xz);
            float r = uCascade * 3400.0;
            col += uCyan * exp(-abs(dC - r) * 0.02) * step(0.0001, uCascade) * (1.0 - smoothstep(0.92, 1.0, uCascade)) * 2.0;
            col = applyFog(col, vWP);
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [fogDensity],
  );
  useLayoutEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => {
    mat.uniforms.uCascade.value = world.cascade;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, -900]} material={mat}>
      <planeGeometry args={[9000, 9000]} />
    </mesh>
  );
}

/* Flying traffic in lanes between the towers — animated entirely on the GPU. */
export function Traffic({ density, fogDensity }: { density: number; fogDensity: number }) {
  const count = Math.round(620 * density);
  const { geometry, material } = useMemo(() => {
    const base = new THREE.BoxGeometry(1.2, 0.5, 3.4);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute("position", base.getAttribute("position"));
    const rnd = seeded(33);
    const start = new Float32Array(count * 3);
    const axis = new Float32Array(count);
    const speed = new Float32Array(count);
    const offset = new Float32Array(count);
    const tint = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const ax = rnd() < 0.5 ? 0 : 1;
      const lane = Math.round((rnd() - 0.5) * 30) * GRID.step;
      const y = 80 + Math.floor(rnd() * 6) * 32 + (rnd() - 0.5) * 4;
      const side = rnd() < 0.5 ? -4 : 4;
      // Lanes follow the street grid (multiples of the grid step).
      const laneZ = (Math.round(rnd() * 28) - 26) * GRID.step;
      if (ax === 0) start.set([lane + side, y, -900], i * 3);
      else start.set([0, y, laneZ + side], i * 3);
      axis[i] = ax;
      speed[i] = (side > 0 ? 1 : -1) * (18 + rnd() * 26);
      offset[i] = rnd() * 3600;
      tint[i] = rnd();
    }
    g.setAttribute("aStart", new THREE.InstancedBufferAttribute(start, 3));
    g.setAttribute("aAxis", new THREE.InstancedBufferAttribute(axis, 1));
    g.setAttribute("aSpeed", new THREE.InstancedBufferAttribute(speed, 1));
    g.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offset, 1));
    g.setAttribute("aTint", new THREE.InstancedBufferAttribute(tint, 1));
    g.instanceCount = count;
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uRange: { value: 3600 }, uCyan: { value: C.cyan }, uMagenta: { value: C.magenta }, uIce: { value: C.ice }, ...fogUniforms(fogDensity) },
      vertexShader: /* glsl */ `
        attribute vec3 aStart; attribute float aAxis; attribute float aSpeed; attribute float aOffset; attribute float aTint;
        uniform float uTime; uniform float uRange;
        varying float vFront; varying float vTint; varying vec3 vWP;
        void main() {
          vec3 p = position;
          float dir = sign(aSpeed);
          vFront = p.z * dir;
          if (aAxis > 0.5) p = vec3(p.z, p.y, p.x);
          float travel = mod(aOffset + uTime * aSpeed, uRange) - uRange * 0.5;
          vec3 wp = aStart + p;
          if (aAxis > 0.5) wp.x += travel; else wp.z += travel;
          vTint = aTint;
          vWP = wp;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uCyan; uniform vec3 uMagenta; uniform vec3 uIce;
        varying float vFront; varying float vTint; varying vec3 vWP;
        ${FOG_GLSL}
        void main() {
          // Headlights ice/cyan, tail lights magenta — warm is reserved for the builder.
          vec3 body = vec3(0.03, 0.035, 0.09);
          vec3 head = mix(uIce, uCyan, step(0.6, vTint)) * 3.0;
          vec3 tail = uMagenta * 2.4;
          vec3 col = body;
          col = mix(col, head, smoothstep(1.3, 1.7, vFront));
          col = mix(col, tail, smoothstep(-1.3, -1.7, vFront));
          col = applyFog(col, vWP);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    return { geometry: g, material: m };
  }, [count, fogDensity]);
  useLayoutEffect(() => () => disposeAll(geometry, material), [geometry, material]);
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

/* Drones: small blinking points drifting among the towers. */
export function Drones({ density }: { density: number }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const count = Math.round(140 * density);
  const { geometry, material } = useMemo(() => {
    const rnd = seeded(71);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(rnd() - 0.5) * 1400, 70 + rnd() * 260, -100 - rnd() * 1300], i * 3);
      seed[i] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uDpr: { value: dpr }, uColor: { value: C.cyan } },
      vertexShader: /* glsl */ `
        attribute float aSeed; uniform float uTime; uniform float uDpr; varying float vOn;
        void main() {
          float t = uTime * (0.1 + aSeed * 0.15) + aSeed * 50.0;
          vec3 p = position + vec3(cos(t) * 30.0, sin(t * 1.7) * 4.0, sin(t) * 30.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          vOn = 0.35 + 0.65 * step(0.7, fract(uTime * 0.9 + aSeed));
          gl_PointSize = (2.0 + vOn * 2.5) * uDpr * clamp(260.0 / -mv.z, 0.5, 3.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; varying float vOn;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vOn;
          gl_FragColor = vec4(uColor * 2.0 * a, a);
        }
      `,
    });
    return { geometry: g, material: m };
  }, [count, dpr]);
  useLayoutEffect(() => () => disposeAll(geometry, material), [geometry, material]);
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

/* The registration burst: a column of light from the spire as the wave sets out. */
export function CascadeBurst() {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { uAmt: { value: 0 }, uColor: { value: C.cyan } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uAmt; uniform vec3 uColor; varying vec2 vUv;
          void main() {
            float a = (1.0 - vUv.y) * uAmt * 0.6;
            gl_FragColor = vec4(uColor * 2.4 * a, a);
          }
        `,
      }),
    [],
  );
  useLayoutEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => {
    const c = world.cascade;
    const amt = c > 0 && c < 1 ? Math.sin(Math.min(1, c * 3) * Math.PI) : 0;
    mat.uniforms.uAmt.value = amt;
    if (ref.current) ref.current.visible = amt > 0.01;
  });
  return (
    <mesh ref={ref} position={[SPIRE.center.x, SPIRE.height + 600, SPIRE.center.z]} material={mat}>
      <cylinderGeometry args={[6, 30, 1200, 24, 1, true]} />
    </mesh>
  );
}
