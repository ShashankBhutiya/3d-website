import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { neon, stylized } from "./materials";
import { C, DISTRICT_COLORS, DISTRICTS, SPIRE, TITLE, world } from "./world";
import { live } from "./director";

type Mat = THREE.ShaderMaterial;

function useDispose(items: { dispose: () => void }[]) {
  useLayoutEffect(() => () => items.forEach((i) => i.dispose()), [items]);
}

/** Lights a district's landmark when its track is hovered, and all of them during the cascade. */
function useBoost(mats: Mat[], index: number) {
  useFrame((_, dt) => {
    mats.forEach((m) => {
      const goal = (live.districtTarget === index ? live.districtAmt : 0) + world.cascade * 0.4;
      m.uniforms.uBoost.value = THREE.MathUtils.lerp(m.uniforms.uBoost.value, goal, 1 - Math.exp(-6 * dt));
      m.uniforms.uTime.value += dt;
      m.uniforms.uIgnite.value = world.ignition;
      m.uniforms.uCascade.value = world.cascade;
    });
  });
}

/* 0 · AI — "Helix": a stack of rotating slabs with a halo. */
function Helix({ at, color }: { at: THREE.Vector3; color: THREE.Color }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const COUNT = 30;
  const res = useMemo(() => ({ geo: new THREE.BoxGeometry(1, 1, 1), mat: stylized({ accent: color, bandEvery: 9, bandWidth: 0.8, bandGlow: 0.9 }), halo: neon(color, 2.6) }), [color]);
  useDispose([res.geo, res.mat, res.halo]);
  useBoost([res.mat], 0);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < COUNT; i++) {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i * 0.115, 0));
      const s = 1 - i * 0.012;
      m.compose(new THREE.Vector3(0, i * 9 + 4.5, 0), q, new THREE.Vector3(54 * s, 8.2, 30 * s));
      ref.current?.setMatrixAt(i, m);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame((_, dt) => {
    if (halo.current) halo.current.rotation.z += dt * 0.2;
  });
  return (
    <group position={at}>
      <instancedMesh ref={ref} args={[res.geo, res.mat, COUNT]} />
      <mesh ref={halo} position={[0, COUNT * 9 + 26, 0]} rotation-x={Math.PI / 2} material={res.halo}>
        <torusGeometry args={[30, 0.9, 8, 96]} />
      </mesh>
    </group>
  );
}

/* 1 · Climate — "Turbine Crown": a slender drum crowned by a slow rotor. */
function Turbine({ at, color }: { at: THREE.Vector3; color: THREE.Color }) {
  const rotor = useRef<THREE.Group>(null);
  const res = useMemo(() => ({ body: stylized({ accent: color, bandEvery: 24, bandWidth: 1.2, bandGlow: 0.8 }), blade: stylized({ accent: color, windows: false }), hub: neon(color, 2.4) }), [color]);
  useDispose([res.body, res.blade, res.hub]);
  useBoost([res.body, res.blade], 1);
  useFrame((_, dt) => {
    if (rotor.current) rotor.current.rotation.z += dt * 0.25;
  });
  return (
    <group position={at}>
      <mesh position={[0, 160, 0]} material={res.body}>
        <cylinderGeometry args={[20, 30, 320, 24]} />
      </mesh>
      <group ref={rotor} position={[0, 336, 18]}>
        <mesh material={res.hub}>
          <sphereGeometry args={[6, 16, 12]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation-z={(i / 3) * Math.PI * 2} position={[0, 0, 0]} material={res.blade}>
            <boxGeometry args={[4, 120, 1.6]} />
            <group position={[0, 60, 0]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* 2 · FinTech — "Ledger Needle": a tapered obelisk with ticker rings climbing it. */
function Needle({ at, color }: { at: THREE.Vector3; color: THREE.Color }) {
  const rings = useRef<THREE.Group>(null);
  const res = useMemo(() => ({ body: stylized({ accent: color, bandEvery: 14, bandWidth: 0.6, bandGlow: 0.7 }), ring: neon(color, 2.2) }), [color]);
  useDispose([res.body, res.ring]);
  useBoost([res.body], 2);
  useFrame((state) => {
    rings.current?.children.forEach((r, i) => {
      const k = (state.clock.elapsedTime * 0.08 + i / 5) % 1;
      r.position.y = 40 + k * 360;
      const s = 1 - k * 0.72;
      r.scale.set(s, s, 1);
    });
  });
  return (
    <group position={at}>
      <mesh position={[0, 220, 0]} material={res.body}>
        <cylinderGeometry args={[4, 34, 440, 4]} />
      </mesh>
      <group ref={rings}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} rotation-x={Math.PI / 2} material={res.ring}>
            <torusGeometry args={[34, 0.6, 6, 4]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* 3 · Health — "Pulse Ring": a tower carrying a giant ring that beats. */
function PulseRing({ at, color }: { at: THREE.Vector3; color: THREE.Color }) {
  const ring = useRef<THREE.Group>(null);
  const res = useMemo(() => ({ body: stylized({ accent: color, bandEvery: 18, bandWidth: 0.8 }), frame: stylized({ accent: color, windows: false }), glow: neon(color, 2.6) }), [color]);
  useDispose([res.body, res.frame, res.glow]);
  useBoost([res.body, res.frame], 3);
  useFrame((state, dt) => {
    if (!ring.current) return;
    ring.current.rotation.y += dt * 0.12;
    const t = state.clock.elapsedTime % 1.4;
    const beat = Math.exp(-t * 9) + 0.6 * Math.exp(-Math.max(0, t - 0.22) * 9) * (t > 0.22 ? 1 : 0);
    res.glow.uniforms.uIntensity.value = 1.6 + beat * 3;
  });
  return (
    <group position={at}>
      <mesh position={[0, 130, 0]} material={res.body}>
        <boxGeometry args={[42, 260, 42]} />
      </mesh>
      <group ref={ring} position={[0, 330, 0]}>
        <mesh material={res.frame}>
          <torusGeometry args={[64, 6, 12, 64]} />
        </mesh>
        <mesh material={res.glow}>
          <torusGeometry args={[57, 0.9, 8, 96]} />
        </mesh>
      </group>
    </group>
  );
}

/* 4 · Spatial/XR — "Floating Stack": cubes hovering above a podium, outlined in light. */
function FloatingStack({ at, color }: { at: THREE.Vector3; color: THREE.Color }) {
  const stack = useRef<THREE.Group>(null);
  const res = useMemo(() => {
    const cube = new THREE.BoxGeometry(1, 1, 1);
    return { cube, edges: new THREE.EdgesGeometry(cube), body: stylized({ accent: color, windows: true }), line: new THREE.LineBasicMaterial({ color: color.clone().multiplyScalar(2.2), toneMapped: false }) };
  }, [color]);
  useDispose([res.cube, res.edges, res.body, res.line]);
  useBoost([res.body], 4);
  const cubes = [
    { s: 70, y: 35 },
    { s: 56, y: 118 },
    { s: 44, y: 188 },
    { s: 34, y: 244 },
    { s: 24, y: 290 },
  ];
  useFrame((state) => {
    stack.current?.children.forEach((c, i) => {
      if (i === 0) return;
      c.position.y = cubes[i].y + Math.sin(state.clock.elapsedTime * 0.5 + i) * 3;
      c.rotation.y = state.clock.elapsedTime * 0.05 * (i % 2 ? 1 : -1) + i * 0.4;
    });
  });
  return (
    <group position={at}>
      <group ref={stack}>
        {cubes.map((c, i) => (
          <group key={i} position={[0, c.y, 0]} scale={c.s}>
            <mesh geometry={res.cube} material={res.body} />
            <lineSegments geometry={res.edges} material={res.line} />
          </group>
        ))}
      </group>
    </group>
  );
}

/* 5 · Open Innovation — "Antenna Crown": a tower splaying into blinking masts. */
function AntennaCrown({ at, color }: { at: THREE.Vector3; color: THREE.Color }) {
  const tips = useRef<THREE.Group>(null);
  const res = useMemo(() => ({ body: stylized({ accent: color, bandEvery: 20, bandWidth: 0.7 }), mast: stylized({ accent: color, windows: false }), tip: neon(color, 3) }), [color]);
  useDispose([res.body, res.mast, res.tip]);
  useBoost([res.body, res.mast], 5);
  useFrame((state) => {
    tips.current?.children.forEach((t, i) => {
      t.visible = Math.sin(state.clock.elapsedTime * 2 + i * 0.8) > -0.3;
    });
  });
  const masts = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
  return (
    <group position={at}>
      <mesh position={[0, 140, 0]} material={res.body}>
        <boxGeometry args={[46, 280, 46]} />
      </mesh>
      <group position={[0, 280, 0]}>
        {masts.map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 14, 34, Math.sin(a) * 14]} rotation={[Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28]} material={res.mast}>
            <cylinderGeometry args={[0.6, 1.6, 70, 6]} />
          </mesh>
        ))}
      </group>
      <group ref={tips} position={[0, 280, 0]}>
        {masts.map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 24, 68, Math.sin(a) * 24]} material={res.tip}>
            <sphereGeometry args={[1.8, 10, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Landmarks() {
  const parts = [Helix, Turbine, Needle, PulseRing, FloatingStack, AntennaCrown];
  return (
    <group>
      {parts.map((L, i) => (
        <L key={i} at={DISTRICTS[i]} color={DISTRICT_COLORS[i]} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The Spire — the tallest tower, its floors, the sky-bridge, the crown */
/* ------------------------------------------------------------------ */
export function Spire() {
  const res = useMemo(
    () => ({
      shaft: stylized({ accent: C.cyan, bandEvery: 18, bandWidth: 0.9, bandGlow: 1.1 }),
      plain: stylized({ accent: C.cyan, windows: false }),
      neighbour: stylized({ accent: C.violet, bandEvery: 30, bandWidth: 0.6 }),
      edge: neon(C.cyan, 1.3),
      ring: neon(C.cyan, 0.8),
      beacon: neon(C.magenta, 3.2),
    }),
    [],
  );
  useDispose([res.shaft, res.plain, res.neighbour, res.edge, res.ring, res.beacon]);
  const beacon = useRef<THREE.Mesh>(null);

  useFrame((state, dt) => {
    [res.shaft, res.plain, res.neighbour].forEach((m) => {
      m.uniforms.uTime.value += dt;
      m.uniforms.uIgnite.value = world.ignition;
      m.uniforms.uCascade.value = world.cascade;
    });
    // Floors light up to the pod's current altitude during the timeline climb.
    res.shaft.uniforms.uLit.value = live.floorsLitY;
    if (beacon.current) beacon.current.visible = Math.sin(state.clock.elapsedTime * 3) > -0.2;
  });

  const { center, height, radius, bridgeY, bridgeTo } = SPIRE;
  const len = bridgeTo.x - center.x - radius - 25;
  return (
    <group>
      <group position={center}>
        {/* Base podium and tapering shaft. */}
        <mesh position={[0, 30, 0]} material={res.plain}>
          <cylinderGeometry args={[radius * 2.1, radius * 2.4, 60, 8]} />
        </mesh>
        <mesh position={[0, height / 2, 0]} material={res.shaft}>
          <cylinderGeometry args={[radius * 0.62, radius * 1.25, height - 6, 8]} />
        </mesh>
        {/* Crown platform and its light ring. */}
        <mesh position={[0, height + 1, 0]} material={res.plain}>
          <cylinderGeometry args={[radius * 0.95, radius * 0.7, 6, 16]} />
        </mesh>
        <mesh position={[0, height + 4.12, 0]} rotation-x={Math.PI / 2} material={res.ring}>
          <torusGeometry args={[radius * 0.95, 0.12, 6, 96]} />
        </mesh>
        <mesh position={[0, height + 40, -10]} material={res.plain}>
          <cylinderGeometry args={[0.6, 1.4, 72, 6]} />
        </mesh>
        <mesh ref={beacon} position={[0, height + 77, -10]} material={res.beacon}>
          <sphereGeometry args={[1.6, 10, 8]} />
        </mesh>
      </group>
      {/* Sky-bridge to the rewards plaza and the tower it connects to. */}
      <group position={[center.x + radius + len / 2, bridgeY, center.z]}>
        <mesh material={res.plain}>
          <boxGeometry args={[len, 4, 16]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} material={res.plain}>
          <boxGeometry args={[46, 3, 46]} />
        </mesh>
        {[-23, 23].map((z) => (
          <mesh key={z} position={[0, 3.2, z]} material={res.edge}>
            <boxGeometry args={[46, 0.25, 0.25]} />
          </mesh>
        ))}
        {[-8, 8].map((z) => (
          <mesh key={z} position={[0, 2.4, z]} material={res.edge}>
            <boxGeometry args={[len, 0.18, 0.18]} />
          </mesh>
        ))}
      </group>
      <mesh position={[bridgeTo.x, 280, bridgeTo.z]} material={res.neighbour}>
        <boxGeometry args={[56, 560, 56]} />
      </mesh>
    </group>
  );
}

/** The long plinth building the event name stands on. */
export function TitlePlinth() {
  const mat = useMemo(() => stylized({ accent: C.cyan, bandEvery: 25, bandWidth: 0.7, bandGlow: 0.5 }), []);
  useDispose([mat]);
  useFrame(() => {
    mat.uniforms.uIgnite.value = world.ignition;
    mat.uniforms.uCascade.value = world.cascade;
  });
  return (
    <mesh position={[TITLE.position.x, TITLE.plinthHeight / 2, TITLE.position.z - 6]} material={mat}>
      <boxGeometry args={[640, TITLE.plinthHeight, 46]} />
    </mesh>
  );
}
