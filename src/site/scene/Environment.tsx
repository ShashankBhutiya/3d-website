import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { glslHash, seeded } from "../../shared/three/random";
import { params } from "./director";
import { MONO, PALETTE, SIGNAL } from "./world";

const disposeAll = (...items: { dispose: () => void }[]) => items.forEach((i) => i.dispose());

const simpleVert = /* glsl */ `
varying vec2 vUv;
varying vec3 vWP;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWP = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

/* ------------------------------------------------------------------ */
/* The ground: dark basalt, the meridian line drawn across it          */
/* ------------------------------------------------------------------ */
export function Ground({ shadows }: { shadows: boolean }) {
  const lineMat = useMemo(() => new THREE.MeshBasicMaterial({ color: SIGNAL.clone().multiplyScalar(2.4), toneMapped: false }), []);
  const glowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: SIGNAL }, uGlow: { value: 1 } },
        vertexShader: simpleVert,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uGlow; varying vec2 vUv;
          void main() {
            float x = abs(vUv.x - 0.5) * 2.0;
            float fall = exp(-x * x * 18.0) * 0.55 + exp(-x * 5.0) * 0.12;
            float along = smoothstep(0.0, 0.04, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
            float a = fall * along * uGlow;
            gl_FragColor = vec4(uColor * a, a);
          }
        `,
      }),
    [],
  );
  const poolMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: SIGNAL }, uGlow: { value: 1 }, uOpen: { value: 0 } },
        vertexShader: simpleVert,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uGlow; uniform float uOpen; varying vec2 vUv;
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            p.x /= 0.18 + uOpen * 0.55;
            float d = length(p);
            float a = exp(-d * d * 3.0) * (0.12 + uOpen * 0.35) * uGlow;
            gl_FragColor = vec4(uColor * a, a);
          }
        `,
      }),
    [],
  );
  useLayoutEffect(() => () => disposeAll(lineMat, glowMat, poolMat), [lineMat, glowMat, poolMat]);
  useFrame(() => {
    glowMat.uniforms.uGlow.value = params.glow;
    poolMat.uniforms.uGlow.value = params.glow;
    poolMat.uniforms.uOpen.value = params.open;
    lineMat.color.copy(SIGNAL).multiplyScalar(0.6 + params.glow * 1.2);
  });

  const front = MONO.depth / 2;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -60]} receiveShadow={shadows}>
        <planeGeometry args={[900, 900]} />
        {/* Dark basalt: the backlight grazes it just enough to carve the monolith's shadow.
            (A planar reflector was tried and dropped — it lit up the whole plane as a grey band
            and cost a second full render of the scene every frame.) */}
        <meshStandardMaterial color="#0a0a0b" metalness={0.05} roughness={0.78} envMapIntensity={0.1} />
      </mesh>
      {/* The meridian continues across the water toward the viewer, and behind to the horizon. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, front + 70]} material={lineMat}>
        <planeGeometry args={[0.07, 140]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -front - 220]} material={lineMat}>
        <planeGeometry args={[0.07, 440]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, front + 70]} material={glowMat}>
        <planeGeometry args={[5, 140]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 6]} material={poolMat}>
        <planeGeometry args={[60, 46]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* A universe of distant meridians — depth layers in the fog            */
/* ------------------------------------------------------------------ */
export function DistantMonoliths({ density }: { density: number }) {
  const bodies = useRef<THREE.InstancedMesh>(null);
  const seams = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const rnd = seeded(77);
    const list: { x: number; z: number; w: number; h: number; d: number; rot: number }[] = [];
    const count = Math.round(18 * Math.max(0.5, density));
    for (let i = 0; i < count; i++) {
      // Mostly behind the monolith, fanned out; far enough to sit in the fog as silhouettes.
      const a = -Math.PI / 2 + (rnd() - 0.5) * Math.PI * 1.1;
      const r = 320 + rnd() * 320;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (z > -60 || Math.abs(x) < 25) continue;
      list.push({ x, z, w: 5 + rnd() * 10, h: 60 + Math.pow(rnd(), 1.5) * 170, d: 4 + rnd() * 6, rot: rnd() * 0.6 - 0.3 });
    }
    return list;
  }, [density]);

  const res = useMemo(
    () => ({
      geo: new THREE.BoxGeometry(1, 1, 1),
      body: new THREE.MeshStandardMaterial({ color: new THREE.Color("#09090a"), metalness: 0.85, roughness: 0.5, envMapIntensity: 0.25 }),
      seam: new THREE.MeshBasicMaterial({ color: SIGNAL.clone().multiplyScalar(1.6), toneMapped: false }),
    }),
    [],
  );
  useLayoutEffect(() => () => disposeAll(res.geo, res.body, res.seam), [res]);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    data.forEach((d, i) => {
      e.set(0, d.rot, 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(d.x, d.h / 2 + 1, d.z), q, new THREE.Vector3(d.w, d.h, d.d));
      bodies.current?.setMatrixAt(i, m);
      // A hairline of light down the centre of each face.
      const n = new THREE.Vector3(0, 0, 1).applyEuler(e);
      m.compose(new THREE.Vector3(d.x + n.x * (d.d / 2 + 0.05), d.h / 2 + 1, d.z + n.z * (d.d / 2 + 0.05)), q, new THREE.Vector3(0.12, d.h, 0.1));
      seams.current?.setMatrixAt(i, m);
    });
    if (bodies.current) bodies.current.instanceMatrix.needsUpdate = true;
    if (seams.current) seams.current.instanceMatrix.needsUpdate = true;
  }, [data]);

  return (
    <group>
      <instancedMesh ref={bodies} args={[res.geo, res.body, data.length]} />
      <instancedMesh ref={seams} args={[res.geo, res.seam, data.length]} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Sky dome and a faint star field above the fog                        */
/* ------------------------------------------------------------------ */
export function Sky() {
  const sky = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { uTop: { value: PALETTE.void }, uHorizon: { value: PALETTE.horizon }, uSignal: { value: SIGNAL } },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() { vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uSignal; varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 col = mix(uHorizon, uTop, smoothstep(-0.02, 0.38, h));
            // The faintest wash of signal light on the horizon behind the monolith.
            float behind = pow(max(0.0, -vDir.z), 6.0);
            col += uSignal * behind * exp(-abs(h) * 28.0) * 0.022;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  );
  const dpr = useThree((s) => s.viewport.dpr);
  const stars = useMemo(() => {
    const rnd = seeded(5);
    const n = 1400;
    const pos = new Float32Array(n * 3);
    const mag = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = rnd() * Math.PI * 2;
      const v = 0.08 + rnd() * 0.9;
      const r = 600;
      pos.set([Math.cos(u) * Math.cos(v) * r, Math.sin(v) * r, Math.sin(u) * Math.cos(v) * r], i * 3);
      mag[i] = Math.pow(rnd(), 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aMag", new THREE.BufferAttribute(mag, 1));
    return g;
  }, []);
  const starMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uDpr: { value: dpr } },
        vertexShader: /* glsl */ `
          attribute float aMag; uniform float uTime; uniform float uDpr; varying float vA;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (0.8 + aMag * 2.2) * uDpr;
            vA = (0.25 + aMag * 0.75) * (0.75 + 0.25 * sin(uTime * (0.5 + aMag) + position.x));
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * vA;
            gl_FragColor = vec4(vec3(0.95, 0.94, 0.9) * a, a);
          }
        `,
      }),
    [dpr],
  );
  useLayoutEffect(() => () => disposeAll(sky, stars, starMat), [sky, stars, starMat]);
  useFrame((_, dt) => {
    starMat.uniforms.uTime.value += dt;
  });
  return (
    <group>
      <mesh material={sky} renderOrder={-2} frustumCulled={false}>
        <sphereGeometry args={[700, 32, 16]} />
      </mesh>
      <points geometry={stars} material={starMat} frustumCulled={false} renderOrder={-1} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Atmosphere: dust caught in the seam light, haze, ground mist, beacon */
/* ------------------------------------------------------------------ */
export function Atmosphere({ density, reduced }: { density: number; reduced: boolean }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const count = Math.round(3200 * density);

  const dust = useMemo(() => {
    const rnd = seeded(23);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Denser close to the seam plane.
      const x = (rnd() - 0.5) * 2 * Math.pow(rnd(), 1.6) * 26;
      pos.set([x, rnd() * 78, -12 + rnd() * 48], i * 3);
      seed[i] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);

  const dustMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uDpr: { value: dpr }, uSignal: { value: SIGNAL }, uGlow: { value: 1 }, uOpen: { value: 0 } },
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime; uniform float uDpr; uniform float uOpen;
          varying float vLit; varying float vA;
          void main() {
            vec3 p = position;
            p.y = mod(p.y + uTime * (0.12 + aSeed * 0.35), 78.0);
            p.x += sin(uTime * 0.2 + aSeed * 31.0) * 0.6;
            p.z += cos(uTime * 0.17 + aSeed * 19.0) * 0.6;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float dist = -mv.z;
            gl_PointSize = (0.7 + aSeed * 1.7) * uDpr * (40.0 / max(dist, 1.0));
            vLit = exp(-abs(p.x) / (1.2 + uOpen * 4.0));
            vA = smoothstep(0.5, 4.0, dist) * smoothstep(0.0, 6.0, p.y) * (1.0 - smoothstep(62.0, 78.0, p.y));
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uSignal; uniform float uGlow; varying float vLit; varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * vA * (0.12 + vLit * 0.9 * uGlow);
            vec3 c = mix(vec3(0.75, 0.74, 0.7), uSignal * 1.6, vLit);
            gl_FragColor = vec4(c * a, a);
          }
        `,
      }),
    [dpr],
  );

  const hazeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uSignal: { value: SIGNAL }, uAmt: { value: 1 }, uOpen: { value: 0 } },
        vertexShader: simpleVert,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform vec3 uSignal; uniform float uAmt; uniform float uOpen;
          varying vec2 vUv;
          ${glslHash}
          void main() {
            float x = abs(vUv.x - 0.5) * 2.0;
            float width = 0.05 + uOpen * 0.32;
            float core = exp(-pow(x / width, 2.0));
            float streak = 0.65 + 0.35 * noise2(vec2(vUv.x * 40.0, vUv.y * 3.0 - uTime * 0.08));
            float v = smoothstep(0.0, 0.1, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
            float a = core * streak * v * 0.12 * uAmt;
            gl_FragColor = vec4(uSignal * a, a);
          }
        `,
      }),
    [],
  );

  const mistMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color("#2a2c30") } },
        vertexShader: simpleVert,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform vec3 uColor; varying vec2 vUv; varying vec3 vWP;
          ${glslHash}
          void main() {
            vec2 p = vWP.xz * 0.025;
            float n = noise2(p + vec2(uTime * 0.015, uTime * 0.01)) * 0.6 + noise2(p * 2.7 - uTime * 0.02) * 0.4;
            float r = length(vUv - 0.5) * 2.0;
            float a = smoothstep(0.4, 0.85, n) * (1.0 - smoothstep(0.4, 1.0, r)) * 0.12;
            gl_FragColor = vec4(uColor, a);
          }
        `,
      }),
    [],
  );

  const beamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uSignal: { value: SIGNAL }, uAmt: { value: 0 } },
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
          uniform float uTime; uniform vec3 uSignal; uniform float uAmt;
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            float facing = pow(abs(dot(vN, vV)), 2.0);
            float fade = smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.4, 1.0, vUv.y));
            float flow = 0.8 + 0.2 * sin(vUv.y * 60.0 - uTime * 3.0);
            float a = facing * fade * flow * 0.5 * uAmt;
            gl_FragColor = vec4(uSignal * 1.6 * a, a);
          }
        `,
      }),
    [],
  );

  useLayoutEffect(() => () => disposeAll(dust, dustMat, hazeMat, mistMat, beamMat), [dust, dustMat, hazeMat, mistMat, beamMat]);

  const beam = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    const k = reduced ? 0.2 : 1;
    dustMat.uniforms.uTime.value += dt * k;
    dustMat.uniforms.uGlow.value = params.glow;
    dustMat.uniforms.uOpen.value = params.open;
    hazeMat.uniforms.uTime.value += dt * k;
    hazeMat.uniforms.uAmt.value = params.haze * Math.min(1.6, params.glow);
    hazeMat.uniforms.uOpen.value = params.open;
    mistMat.uniforms.uTime.value += dt * k;
    beamMat.uniforms.uTime.value += dt * k;
    beamMat.uniforms.uAmt.value = params.beam;
    if (beam.current) beam.current.visible = params.beam > 0.01;
  });

  const top = MONO.base + MONO.height;
  return (
    <group>
      <points geometry={dust} material={dustMat} frustumCulled={false} />
      {/* Light curtain in front of the seam — reads as volumetric haze. */}
      <mesh position={[0, MONO.base + MONO.height / 2, MONO.depth / 2 + 0.6]} material={hazeMat}>
        <planeGeometry args={[34, MONO.height + 10]} />
      </mesh>
      <mesh position={[0, MONO.base + MONO.height / 2, MONO.depth / 2 + 6]} material={hazeMat}>
        <planeGeometry args={[60, MONO.height + 24]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.5, 10]} material={mistMat}>
        <planeGeometry args={[220, 160]} />
      </mesh>
      <mesh ref={beam} position={[0, top + 120, 0]} material={beamMat}>
        <cylinderGeometry args={[0.9, 2.6, 240, 24, 1, true]} />
      </mesh>
    </group>
  );
}
