import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CV } from "./palette";
import { holoPanelFrag, holoPanelVert } from "./City";

const CORE_Y = 13;
const CORE_SCALE = 1.3;

function hdr(c: THREE.Color, k: number) {
  return c.clone().multiplyScalar(k);
}

/** The holographic core at the centre of the plaza — the city's beacon. */
export function HoloCore({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.LineSegments>(null);
  const inner = useRef<THREE.Mesh>(null);
  const rings = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);

  const res = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(3.1, 1);
    const edges = new THREE.EdgesGeometry(ico);
    const lineMat = new THREE.LineBasicMaterial({ color: hdr(CV.cyan, 2.6), transparent: true, opacity: 0.9, toneMapped: false });

    const fresnel = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uA: { value: CV.magenta }, uB: { value: CV.violet } },
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          vP = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform vec3 uA; uniform vec3 uB;
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          float f = pow(1.0 - abs(dot(vN, vV)), 2.2);
          float bands = 0.5 + 0.5 * sin(vP.y * 9.0 - uTime * 3.0);
          vec3 c = mix(uB, uA, bands) * (f * 2.4 + 0.08);
          gl_FragColor = vec4(c, f);
        }
      `,
    });

    const beam = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: CV.cyan } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
        void main() {
          float fade = smoothstep(0.0, 0.05, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
          float stripes = 0.6 + 0.4 * sin(vUv.y * 140.0 - uTime * 8.0);
          float a = fade * stripes * 0.55;
          gl_FragColor = vec4(uColor * 2.2 * a, a);
        }
      `,
    });

    const ringMats = [CV.cyan, CV.magenta, CV.blue].map(
      (c, i) => new THREE.MeshBasicMaterial({ color: hdr(c, i === 1 ? 3.2 : 2.6), toneMapped: false }),
    );
    const padMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#05061a") });
    const padRim = new THREE.MeshBasicMaterial({ color: hdr(CV.cyan, 3), toneMapped: false });
    const padRim2 = new THREE.MeshBasicMaterial({ color: hdr(CV.magenta, 2.4), toneMapped: false });

    const panelMats = Array.from({ length: 6 }, (_, i) =>
      new THREE.ShaderMaterial({
        vertexShader: holoPanelVert,
        fragmentShader: holoPanelFrag,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: i % 2 ? CV.magenta : CV.cyan },
          uColor2: { value: CV.violet },
          uSeed: { value: i * 0.173 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );

    return { ico, edges, lineMat, fresnel, beam, ringMats, padMat, padRim, padRim2, panelMats };
  }, []);

  useLayoutEffect(
    () => () => {
      res.ico.dispose();
      res.edges.dispose();
      res.lineMat.dispose();
      res.fresnel.dispose();
      res.beam.dispose();
      res.ringMats.forEach((m) => m.dispose());
      res.padMat.dispose();
      res.padRim.dispose();
      res.padRim2.dispose();
      res.panelMats.forEach((m) => m.dispose());
    },
    [res],
  );

  useFrame((state, dt) => {
    const speed = reduced ? 0.25 : 1;
    const t = state.clock.elapsedTime * speed;
    res.fresnel.uniforms.uTime.value = t;
    res.beam.uniforms.uTime.value = t;
    res.panelMats.forEach((m) => (m.uniforms.uTime.value += dt));
    if (shell.current) {
      shell.current.rotation.y += dt * 0.18 * speed;
      shell.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    }
    if (inner.current) {
      inner.current.rotation.y -= dt * 0.35 * speed;
      inner.current.rotation.z += dt * 0.2 * speed;
      const s = 1 + Math.sin(t * 1.6) * 0.04;
      inner.current.scale.setScalar(s);
    }
    if (rings.current) {
      const [a, b, c] = rings.current.children;
      a.rotation.x += dt * 0.5 * speed;
      a.rotation.y += dt * 0.2 * speed;
      b.rotation.y -= dt * 0.4 * speed;
      b.rotation.z += dt * 0.25 * speed;
      c.rotation.x -= dt * 0.3 * speed;
      c.rotation.z -= dt * 0.15 * speed;
    }
    if (orbit.current) orbit.current.rotation.y += dt * 0.12 * speed;
    if (group.current) group.current.position.y = Math.sin(t * 0.8) * 0.25;
  });

  return (
    <group>
      {/* Landing pad */}
      <mesh position={[0, 0.15, 0]} material={res.padMat}>
        <cylinderGeometry args={[7, 7.4, 0.3, 6]} />
      </mesh>
      <mesh position={[0, 0.32, 0]} rotation-x={-Math.PI / 2} material={res.padRim}>
        <ringGeometry args={[6.75, 6.95, 6]} />
      </mesh>
      <mesh position={[0, 0.33, 0]} rotation-x={-Math.PI / 2} material={res.padRim2}>
        <ringGeometry args={[2.2, 2.32, 48]} />
      </mesh>

      {/* Light column */}
      <mesh position={[0, 30, 0]} material={res.beam}>
        <cylinderGeometry args={[0.85, 1.1, 60, 32, 1, true]} />
      </mesh>

      <group ref={group}>
        <group position={[0, CORE_Y, 0]} scale={CORE_SCALE}>
          <lineSegments ref={shell} geometry={res.edges} material={res.lineMat} />
          <mesh ref={inner} material={res.fresnel}>
            <icosahedronGeometry args={[2.2, 3]} />
          </mesh>
          <group ref={rings}>
            <mesh material={res.ringMats[0]}>
              <torusGeometry args={[4.4, 0.035, 8, 160]} />
            </mesh>
            <mesh material={res.ringMats[1]}>
              <torusGeometry args={[5.3, 0.03, 8, 160]} />
            </mesh>
            <mesh material={res.ringMats[2]}>
              <torusGeometry args={[6.2, 0.045, 8, 160]} />
            </mesh>
          </group>
        </group>

        {/* Orbiting interface panels */}
        <group ref={orbit} position={[0, CORE_Y - 1, 0]}>
          {res.panelMats.map((m, i) => {
            const a = (i / res.panelMats.length) * Math.PI * 2;
            const r = 11;
            return (
              <mesh
                key={i}
                material={m}
                position={[Math.cos(a) * r, (i % 3) * 1.4 - 1.2, Math.sin(a) * r]}
                rotation={[0, -a + Math.PI / 2, 0]}
              >
                <planeGeometry args={[2.6, 1.5]} />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
}
