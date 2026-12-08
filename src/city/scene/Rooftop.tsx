import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "../../shared/three/random";
import { neon, stylized } from "./materials";
import { C, HOME, world } from "./world";
import { live } from "./director";

/**
 * The rooftop where the story starts: dark foreground silhouettes (parapet,
 * water tank, HVAC, antenna, dish), a neon sign that rims the builder in cyan
 * and magenta, the pod's landing pad, steam and light rain.
 */
export function Rooftop({ lite }: { lite: boolean }) {
  const res = useMemo(() => {
    const dark = new THREE.MeshStandardMaterial({ color: "#13152f", roughness: 0.75, metalness: 0.35 });
    const darker = new THREE.MeshStandardMaterial({ color: "#0c0d22", roughness: 0.85, metalness: 0.2 });
    const wet = new THREE.MeshStandardMaterial({ color: "#090a1c", roughness: 0.62, metalness: 0 });
    const facade = stylized({ accent: C.cyan, bandEvery: 0 });
    return { dark, darker, wet, facade, cyan: neon(C.cyan, 3.2), mag: neon(C.magenta, 3.2), pad: neon(C.cyan, 1.8), blink: neon(C.magenta, 3.5) };
  }, []);
  useLayoutEffect(() => () => Object.values(res).forEach((m) => m.dispose()), [res]);
  const blink = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (blink.current) blink.current.visible = Math.sin(state.clock.elapsedTime * 2.4) > 0.2;
    res.facade.uniforms.uIgnite.value = world.ignition;
  });

  const { roofY, center, size } = HOME;
  const half = size / 2;
  const front = center.z - half;
  return (
    <group>
      {/* The building itself */}
      <mesh position={[center.x, roofY / 2, center.z]} material={res.facade}>
        <boxGeometry args={[size, roofY, size]} />
      </mesh>
      <mesh position={[center.x, roofY + 0.05, center.z]} rotation-x={-Math.PI / 2} material={res.wet}>
        <planeGeometry args={[size - 0.6, size - 0.6]} />
      </mesh>
      {/* Parapet */}
      {[
        [0, front + 0.15, size, 0.3],
        [0, center.z + half - 0.15, size, 0.3],
        [-half + 0.15, center.z, 0.3, size],
        [half - 0.15, center.z, 0.3, size],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, roofY + 0.45, z]} material={res.dark}>
          <boxGeometry args={[w, 0.9, d]} />
        </mesh>
      ))}
      {/* Water tank on legs */}
      <group position={[-10, roofY, 14]}>
        <mesh position={[0, 5.4, 0]} material={res.darker}>
          <cylinderGeometry args={[2.4, 2.4, 4.4, 18]} />
        </mesh>
        <mesh position={[0, 8.1, 0]} material={res.darker}>
          <coneGeometry args={[2.6, 1.4, 18]} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 1.8, 1.6, Math.sin((i * Math.PI) / 2) * 1.8]} material={res.dark}>
            <boxGeometry args={[0.2, 3.2, 0.2]} />
          </mesh>
        ))}
      </group>
      {/* HVAC units */}
      {[
        // Kept behind the hero eye: near the lens they read as dark slabs at the frame edge.
        [-6, 26, 3.2],
        [-1.6, 31, 2.4],
        [12, 20, 2.8],
      ].map(([x, z, s], i) => (
        <group key={i} position={[x, roofY, z]}>
          <mesh position={[0, s * 0.35, 0]} material={res.dark}>
            <boxGeometry args={[s, s * 0.7, s * 0.8]} />
          </mesh>
          <mesh position={[0, s * 0.71, 0]} rotation-x={-Math.PI / 2} material={res.darker}>
            <circleGeometry args={[s * 0.28, 16]} />
          </mesh>
        </group>
      ))}
      {/* Antenna mast + blinking light */}
      <mesh position={[-14, roofY + 7, 7]} material={res.dark}>
        <cylinderGeometry args={[0.08, 0.16, 14, 6]} />
      </mesh>
      <mesh ref={blink} position={[-14, roofY + 14.2, 7]} material={res.blink}>
        <sphereGeometry args={[0.22, 10, 8]} />
      </mesh>
      {/* Satellite dish */}
      <mesh position={[13, roofY + 1.6, 7.6]} rotation={[-0.7, 0.4, 0]} material={res.dark}>
        <sphereGeometry args={[1.2, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.32]} />
      </mesh>
      {/* Neon sign on the roof edge: abstract tubes in the city's colours */}
      <group position={[-13.4, roofY + 0.9, front + 0.6]}>
        <mesh position={[0, 2.6, 0]} material={res.dark}>
          <boxGeometry args={[4.4, 5.2, 0.25]} />
        </mesh>
        <mesh position={[-1.2, 2.6, 0.18]} material={res.cyan}>
          <boxGeometry args={[0.12, 4.2, 0.08]} />
        </mesh>
        <mesh position={[0.2, 3.9, 0.18]} material={res.mag}>
          <boxGeometry args={[2.4, 0.12, 0.08]} />
        </mesh>
        <mesh position={[0.6, 2.2, 0.18]} material={res.cyan}>
          <torusGeometry args={[0.9, 0.06, 6, 24, Math.PI * 1.4]} />
        </mesh>
        <pointLight color={C.cyan} intensity={16} distance={16} decay={2} position={[0, 2.6, 2.2]} />
      </group>
      <pointLight color={C.magenta} intensity={12} distance={14} decay={2} position={[9, roofY + 3, 3]} />
      {/* Landing pad for the pod */}
      <mesh position={[HOME.podAt.x, roofY + 0.07, HOME.podAt.z]} rotation-x={-Math.PI / 2} material={res.pad}>
        <ringGeometry args={[2.5, 2.65, 48]} />
      </mesh>
      {/* Contact shadow under the builder (reads as grounded, costs nothing) */}
      <BuilderShadow />
      {!lite && <Steam />}
      {!lite && <Rain />}
    </group>
  );
}

function BuilderShadow() {
  const ref = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(0,0,0,0.75)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), [tex]);
  useLayoutEffect(
    () => () => {
      tex.dispose();
      mat.dispose();
    },
    [tex, mat],
  );
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    m.visible = live.figureVisible;
    m.position.set(live.figurePos.x, live.figurePos.y + 0.09, live.figurePos.z);
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[1.4, 1.1]} />
    </mesh>
  );
}

/* Steam from the vents: soft rising puffs. */
function Steam() {
  const dpr = useThree((s) => s.viewport.dpr);
  const { geometry, material } = useMemo(() => {
    const rnd = seeded(12);
    const n = 70;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    const vents = [
      [-2.4, 12],
      [12, 20],
    ];
    for (let i = 0; i < n; i++) {
      const v = vents[i % vents.length];
      pos.set([v[0] + (rnd() - 0.5) * 0.6, HOME.roofY + 2, v[1] + (rnd() - 0.5) * 0.6], i * 3);
      seed[i] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uDpr: { value: dpr }, uColor: { value: new THREE.Color("#8a8fd6") } },
      vertexShader: /* glsl */ `
        attribute float aSeed; uniform float uTime; uniform float uDpr; varying float vA;
        void main() {
          float t = fract(uTime * 0.12 + aSeed);
          vec3 p = position + vec3(sin(aSeed * 40.0 + t * 3.0) * 0.6 + t * 1.8, t * 7.0, cos(aSeed * 30.0) * 0.4);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (40.0 + t * 160.0) * uDpr / -mv.z;
          vA = smoothstep(0.0, 0.15, t) * (1.0 - t) * 0.16;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vA);
        }
      `,
    });
    return { geometry: g, material: m };
  }, [dpr]);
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

/* Light rain around the camera, only near the rooftop. */
function Rain() {
  const ref = useRef<THREE.Mesh>(null);
  const camera = useThree((s) => s.camera);
  const { geometry, material } = useMemo(() => {
    const rnd = seeded(5);
    const n = 1600;
    const base = new THREE.PlaneGeometry(0.012, 0.55);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute("position", base.getAttribute("position"));
    g.setAttribute("uv", base.getAttribute("uv"));
    const off = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) off.set([(rnd() - 0.5) * 24, rnd() * 18, (rnd() - 0.5) * 24], i * 3);
    g.setAttribute("aOff", new THREE.InstancedBufferAttribute(off, 3));
    g.instanceCount = n;
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uAmt: { value: 1 }, uCam: { value: new THREE.Vector3() } },
      vertexShader: /* glsl */ `
        attribute vec3 aOff; uniform float uTime; uniform vec3 uCam; varying float vA; varying vec2 vUv;
        void main() {
          vec3 o = aOff;
          o.y = mod(o.y - uTime * 14.0, 18.0) - 9.0;
          vec3 wp = uCam + o + vec3(o.y * 0.08, 0.0, 0.0);
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          wp += right * position.x + vec3(0.03, 1.0, 0.0) * position.y;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
          vA = smoothstep(9.0, 4.0, abs(o.y)) * smoothstep(0.5, 3.0, length(o.xz));
          vUv = uv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAmt; varying float vA; varying vec2 vUv;
        void main() {
          float a = vA * uAmt * 0.22 * smoothstep(0.0, 1.0, vUv.y);
          gl_FragColor = vec4(vec3(0.62, 0.8, 1.0) * a, a);
        }
      `,
    });
    return { geometry: g, material: m };
  }, []);
  useLayoutEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
    material.uniforms.uAmt.value = live.rain;
    material.uniforms.uCam.value.copy(camera.position);
    if (ref.current) ref.current.visible = live.rain > 0.01;
  });
  return <mesh ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}
