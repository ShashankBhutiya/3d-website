import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "../../shared/three/random";
import { live } from "./director";
import { MIRROR_LAYER } from "./fx/Film";
import { castAll } from "./SunShadow";
import { Build, glowMaterial, ngon, rect, structureMaterial, type P2, type Skin } from "./structures";
import { DISTRICT_COLORS, DISTRICTS, SPIRE, TITLE } from "./world";

const DECK = 9;
const METAL = 8;
const WHITE = 10;
const STEEL = 11;

/** Show an object in the wet floors' mirror image too. */
const mirrored = <T extends THREE.Object3D>(o: T) => {
  o.traverse((c) => c.layers.enable(MIRROR_LAYER));
  return o;
};

/** The street x = 0 runs from the rooftop straight to the spire, through this arch. */
const ARCH = { half: 11, spring: 47 };

/** The long building under the event name: blocks between the streets, bridged by one deck. */
function plinth(b: Build) {
  const H = TITLE.plinthHeight;
  const z = TITLE.position.z - 6;
  const x0 = TITLE.position.x - 320;
  const x1 = TITLE.position.x + 320;
  const rnd = seeded(640);
  const beam = 116;
  const looks = [1, 0, 2, 1, 0, 1, 0, 1, 2];
  let n = 0;
  for (let s = Math.floor(x0 / 80); s * 80 < x1; s++) {
    const a = Math.max(x0, s * 80 + 11);
    const e = Math.min(x1, (s + 1) * 80 - 11);
    if (e - a < 12) continue;
    const push = rnd() * 3 - 1.5;
    b.box(a, e, 0, beam, z - 22, z + 21 + push, { seed: rnd(), style: looks[n++ % looks.length], led: 0.2 }, null);
  }
  // One roof storey runs across them all.
  b.box(x0, x1, beam, H, z - 23, z + 23, { seed: 0.31, style: 1, led: 0.5 }, { seed: 0.4, style: DECK }, { seed: 0.2, style: METAL });
  // Passages over the side streets, and the great arch over the main one.
  for (let s = Math.ceil(x0 / 80); s * 80 < x1; s++) {
    const x = s * 80;
    if (s !== 0) {
      b.box(x - 11, x + 11, 38, beam, z - 20, z + 18, { seed: rnd(), style: 3, led: 0 }, null, { seed: 0.7, style: METAL });
      continue;
    }
    const N = 18;
    const arc: P2[] = Array.from({ length: N + 1 }, (_, i) => [x + Math.cos(Math.PI - (i / N) * Math.PI) * ARCH.half, ARCH.spring + Math.sin((i / N) * Math.PI) * ARCH.half]);
    const stone: Skin = { seed: 0.52, style: METAL };
    for (let i = 0; i < N; i++) {
      const [ax, ay] = arc[i];
      const [bx, by] = arc[i + 1];
      // Spandrels front and back, then the vault with light ribs.
      b.quad([ax, ay, z + 21], [bx, by, z + 21], [bx, beam, z + 21], [ax, beam, z + 21], stone, [[ax + 11, ay], [bx + 11, by], [bx + 11, beam], [ax + 11, beam]], [22, beam]);
      b.quad([bx, by, z - 22], [ax, ay, z - 22], [ax, beam, z - 22], [bx, beam, z - 22], stone, [[bx + 11, by], [ax + 11, ay], [ax + 11, beam], [bx + 11, beam]], [22, beam]);
      for (let k = 0; k < 5; k++) {
        const za = z + 21 - k * 8.6;
        b.quad([ax, ay, za - 8.6], [ax, ay, za], [bx, by, za], [bx, by, za - 8.6], { seed: 0.3, style: METAL, led: 0.8 });
      }
    }
  }
}

/** Steel behind and under the letters: posts, rails, braces, a catwalk. */
function scaffold(b: Build) {
  const s: Skin = { seed: 0.15, style: STEEL };
  const z = TITLE.position.z - 7;
  const x0 = TITLE.position.x - 222;
  const x1 = TITLE.position.x + 222;
  const y0 = TITLE.plinthHeight;
  const top = y0 + 61;
  const bays = 30;
  const dx = (x1 - x0) / bays;
  for (let i = 0; i <= bays; i++) {
    const x = x0 + i * dx;
    b.bar([x, y0, z], [x, top + (i % 5 === 0 ? 5 : 0), z], i % 5 === 0 ? 1.1 : 0.7, s);
    if (i % 2 === 0) b.bar([x, y0, z - 13], [x, top - 8, z], 0.7, s);
  }
  for (let y = y0 + 6; y <= top; y += 11) b.bar([x0, y, z], [x1, y, z], y === y0 + 6 ? 1.2 : 0.6, s);
  for (let i = 0; i < bays; i++) for (let r = 0; r < 5; r++) if ((i + r) % 2 === 0) b.bar([x0 + i * dx, y0 + 6 + r * 11, z], [x0 + (i + 1) * dx, y0 + 17 + r * 11, z], 0.35, s);
}

function spire(b: Build) {
  const { center, height, radius: R, bridgeY, bridgeTo } = SPIRE;
  const turn = Math.PI / 8;
  const at = (r: number, n = 8) => ngon(n, r, turn, center.x, center.z);
  const glass = (seed: number, led = 0.9): Skin => ({ seed, style: 0, district: -2, led });
  const deck: Skin = { seed: 0.66, style: DECK, district: -2 };
  const metal: Skin = { seed: 0.2, style: METAL, district: -2 };
  b.loft([{ y: 0, pts: at(R * 2.4) }, { y: 34, pts: at(R * 2.24) }], { seed: 0.13, style: 1, district: -2, led: 0.6 });
  b.cap(at(R * 2.24), 34, deck);
  b.loft([{ y: 34, pts: at(R * 1.8) }, { y: 60, pts: at(R * 1.72) }], glass(0.41, 0.6), { lift: 4.6 });
  b.cap(at(R * 1.72), 60, deck);
  const tiers: [number, number, number, number, number][] = [
    [60, 262, 1.2, 1.05, 0.23],
    [268, 498, 1.0, 0.86, 0.57],
    [504, 704, 0.8, 0.64, 0.81],
  ];
  for (const [y0, y1, r0, r1, seed] of tiers) {
    const S = 12;
    b.loft(Array.from({ length: S + 1 }, (_, i) => ({ y: y0 + ((y1 - y0) * i) / S, pts: at(R * (r0 + ((r1 - r0) * i) / S)) })), glass(seed), { lift: 4.6 });
    // Fins on the corners carry the light strips past each setback.
    at(R * r0 * 1.02).forEach((p, i) => {
      const q = at(R * r1 * 1.02)[i];
      b.bar([p[0], y0, p[1]], [q[0], y1 + 7, q[1]], 1.3, { seed: 0.9, style: STEEL, district: -2 });
    });
    if (y1 < 700) {
      b.loft([{ y: y1, pts: at(R * r1 * 1.08) }, { y: y1 + 6, pts: at(R * r1 * 1.1) }], { ...metal, led: 0.6 });
      b.cap(at(R * r1 * 1.1), y1 + 6, deck);
      b.cap(at(R * r1 * 1.08), y1, metal, false);
    }
  }
  // The crown: a dish flaring out of the shaft, then the platform.
  const round = (r: number) => ngon(48, r, 0, center.x, center.z);
  b.loft([{ y: 690, pts: round(R * 0.62) }, { y: 702, pts: round(R * 0.7) }, { y: 712, pts: round(R * 0.84) }, { y: 718, pts: round(R * 0.95) }], metal, { smooth: true });
  b.loft([{ y: 718, pts: round(R * 0.95) }, { y: height + 3.9, pts: round(R * 0.95) }], { ...metal, led: 0.5 }, { smooth: true });
  b.cap(round(R * 0.95), height + 3.9, deck);
  b.bar([center.x, height + 4, center.z - 10], [center.x, height + 76, center.z - 10], 1.4, { seed: 0.4, style: STEEL });
  for (const a of [0, 2.1, 4.2]) b.bar([center.x + Math.cos(a) * 7, height + 4, center.z - 10 + Math.sin(a) * 7], [center.x, height + 34, center.z - 10], 0.5, { seed: 0.4, style: STEEL });

  // Sky-bridge: deck, trusses below it, the square in the middle, and the tower at the far end.
  const bx0 = center.x + R * 0.84;
  const bx1 = bridgeTo.x - 28;
  const steel: Skin = { seed: 0.35, style: STEEL };
  b.box(bx0, bx1, bridgeY - 2, bridgeY + 2, center.z - 8, center.z + 8, { ...metal, led: 0.5 }, deck, metal);
  const N = 16;
  for (let i = 0; i < N; i++) {
    const a = bx0 + ((bx1 - bx0) * i) / N;
    const e = bx0 + ((bx1 - bx0) * (i + 1)) / N;
    for (const z of [center.z - 7, center.z + 7]) {
      b.bar([a, bridgeY - 2, z], [(a + e) / 2, bridgeY - 9, z], 0.6, steel);
      b.bar([(a + e) / 2, bridgeY - 9, z], [e, bridgeY - 2, z], 0.6, steel);
      if (i < N - 1) b.bar([(a + e) / 2, bridgeY - 9, z], [(a + e) / 2 + (e - a), bridgeY - 9, z], 0.8, steel);
      b.bar([a, bridgeY + 2, z], [a, bridgeY + 3.2, z], 0.12, steel);
    }
  }
  const mid = center.x + R + (bridgeTo.x - center.x - R - 25) / 2;
  b.box(mid - 23, mid + 23, bridgeY - 1.2, bridgeY + 2.05, center.z - 23, center.z + 23, { ...metal, led: 0.6 }, deck, metal);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.bar([mid + sx * 21, bridgeY - 1, center.z + sz * 21], [mid + sx * 4, bridgeY - 24, center.z], 1.1, steel);
  const nx = bridgeTo.x;
  const nz = bridgeTo.z;
  b.box(nx - 28, nx + 28, 0, 452, nz - 28, nz + 28, { seed: 0.77, style: 1, led: 0.6 }, { seed: 0.5, style: DECK });
  b.box(nx - 21, nx + 21, 452, 540, nz - 21, nz + 21, { seed: 0.12, style: 0, led: 0.9 }, { seed: 0.5, style: DECK }, undefined, 4.6);
  b.box(nx - 9, nx + 9, 540, 560, nz - 9, nz + 9, { seed: 0.3, style: METAL }, { seed: 0.5, style: DECK });
}

/** The six district towers. Same silhouettes as ever, now with floors, glass and steel. */
function landmarks(b: Build) {
  const deck = (i: number): Skin => ({ seed: 0.2 + i * 0.1, style: DECK, district: i });
  // 0 · AI: floor plates turning as they climb.
  {
    const p = DISTRICTS[0];
    for (let i = 0; i < 30; i++) {
      const s = 1 - i * 0.012;
      const pts = rect(54 * s, 30 * s, i * 0.115, p.x, p.z);
      const k: Skin = { seed: (0.17 + i * 0.071) % 1, style: 0, district: 0, led: 0.55 };
      b.loft([{ y: i * 9, pts }, { y: i * 9 + 8.3, pts }], k, { lift: i === 0 ? 0 : 4.6 });
      b.cap(pts, i * 9 + 8.3, deck(0));
      if (i) b.cap(pts, i * 9, { seed: 0.4, style: METAL, district: 0 }, false);
    }
    b.loft([{ y: 0, pts: ngon(12, 9, 0, p.x, p.z) }, { y: 296, pts: ngon(12, 6, 0, p.x, p.z) }], { seed: 0.6, style: METAL, district: 0 });
  }
  // 1 · Climate: a round tower carrying a wind turbine.
  {
    const p = DISTRICTS[1];
    const S = 14;
    b.loft(Array.from({ length: S + 1 }, (_, i) => ({ y: (316 * i) / S, pts: ngon(28, 30 - (10 * i) / S, 0, p.x, p.z) })), { seed: 0.44, style: 1, district: 1, led: 0.6 });
    b.cap(ngon(28, 20, 0, p.x, p.z), 316, deck(1));
    b.loft([{ y: 316, pts: ngon(14, 4.4, 0, p.x, p.z) }, { y: 334, pts: ngon(14, 3.4, 0, p.x, p.z) }], { seed: 0.3, style: WHITE, district: 1 }, { smooth: true });
    b.box(p.x - 3.4, p.x + 3.4, 332, 340, p.z - 9, p.z + 13, { seed: 0.3, style: WHITE, district: 1 }, { seed: 0.3, style: WHITE, district: 1 }, { seed: 0.3, style: WHITE, district: 1 });
  }
  // 2 · FinTech: a four-sided needle.
  {
    const p = DISTRICTS[2];
    const S = 26;
    b.loft(Array.from({ length: S + 1 }, (_, i) => ({ y: (440 * i) / S, pts: ngon(4, 34 - (30.5 * i) / S, Math.PI / 4, p.x, p.z) })), { seed: 0.71, style: 0, district: 2, led: 0.9 });
    b.bar([p.x, 438, p.z], [p.x, 474, p.z], 0.7, { seed: 0.4, style: STEEL });
  }
  // 3 · Health: the tower under the ring.
  {
    const p = DISTRICTS[3];
    b.box(p.x - 21, p.x + 21, 0, 236, p.z - 21, p.z + 21, { seed: 0.27, style: 1, district: 3, led: 0.8 }, deck(3));
    b.box(p.x - 14, p.x + 14, 236, 262, p.z - 14, p.z + 14, { seed: 0.61, style: 0, district: 3, led: 0.6 }, deck(3), undefined, 4.6);
  }
  // 4 · XR: the podium the floating blocks hover over.
  {
    const p = DISTRICTS[4];
    b.box(p.x - 35, p.x + 35, 0, 70, p.z - 35, p.z + 35, { seed: 0.52, style: 4, district: 4, led: 0.95 }, deck(4));
  }
  // 5 · Open innovation: a tower that ends in antennas.
  {
    const p = DISTRICTS[5];
    b.box(p.x - 23, p.x + 23, 0, 250, p.z - 23, p.z + 23, { seed: 0.36, style: 1, district: 5, led: 0.9 }, deck(5));
    b.box(p.x - 17, p.x + 17, 250, 280, p.z - 17, p.z + 17, { seed: 0.83, style: 0, district: 5, led: 0.6 }, deck(5), undefined, 4.6);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const foot: [number, number, number] = [p.x + Math.cos(a) * 9, 280, p.z + Math.sin(a) * 9];
      const tip: [number, number, number] = [p.x + Math.cos(a) * 25, 350, p.z + Math.sin(a) * 25];
      b.bar(foot, tip, 1.0, { seed: 0.4, style: STEEL });
      const j = ((i + 1) / 8) * Math.PI * 2;
      for (const k of [0.35, 0.7]) b.bar([foot[0] + (tip[0] - foot[0]) * k, 280 + 70 * k, foot[2] + (tip[2] - foot[2]) * k], [p.x + Math.cos(j) * (9 + 16 * k), 280 + 70 * k, p.z + Math.sin(j) * (9 + 16 * k)], 0.35, { seed: 0.4, style: STEEL });
    }
  }
}

/** A turbine blade, root at the origin, pointing up. */
function blade(b: Build) {
  const S = 10;
  const ring = (k: number): P2[] => {
    const chord = THREE.MathUtils.lerp(5.6, 0.9, Math.pow(k, 0.8)) * (k < 0.08 ? 0.5 + k * 6 : 1);
    const thick = chord * THREE.MathUtils.lerp(0.42, 0.14, k);
    const twist = THREE.MathUtils.lerp(0.9, 0.05, k);
    return Array.from({ length: 10 }, (_, i) => {
      const a = -(i / 10) * Math.PI * 2;
      const x = Math.cos(a) * chord * 0.5;
      const z = Math.sin(a) * thick * 0.5;
      return [x * Math.cos(twist) - z * Math.sin(twist), x * Math.sin(twist) + z * Math.cos(twist)] as P2;
    });
  };
  b.loft(Array.from({ length: S + 1 }, (_, i) => ({ y: 2 + (60 * i) / S, pts: ring(i / S) })), { seed: 0.2, style: WHITE, district: 1 }, { smooth: true });
}

export function Skyline() {
  const made = useMemo(() => {
    const mat = structureMaterial();
    const pulse = structureMaterial();
    const fixed = new Build();
    plinth(fixed);
    scaffold(fixed);
    spire(fixed);
    landmarks(fixed);
    const root = new THREE.Group();
    const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = root) => {
      const o = new THREE.Mesh(g, m);
      parent.add(o);
      return o;
    };
    add(fixed.geometry(), mat).frustumCulled = false;

    const [ai, climate, fintech, health, xr, open] = DISTRICTS;
    void fintech;
    // AI halo
    const halo = add(new THREE.TorusGeometry(30, 0.55, 8, 96), glowMaterial(DISTRICT_COLORS[0], 9));
    halo.position.set(ai.x, 298, ai.z);
    halo.rotation.x = Math.PI / 2;
    // Turbine rotor
    const rotor = new THREE.Group();
    rotor.position.set(climate.x, 336, climate.z + 16);
    const bl = new Build();
    blade(bl);
    const bg = bl.geometry();
    for (let i = 0; i < 3; i++) add(bg, mat, rotor).rotation.z = (i / 3) * Math.PI * 2;
    const hub = new Build();
    hub.loft([{ y: 0, pts: ngon(16, 3.4) }, { y: 3, pts: ngon(16, 3) }, { y: 5, pts: ngon(16, 1.2) }], { seed: 0.2, style: WHITE, district: 1 }, { smooth: true });
    add(hub.geometry(), mat, rotor).rotation.x = Math.PI / 2;
    root.add(rotor);
    // Health ring
    const ring = new THREE.Group();
    ring.position.set(health.x, 330, health.z);
    const rb = new Build();
    const SEG = 72;
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const c = ((i + 1) / SEG) * Math.PI * 2;
      const at = (t: number, r: number, z: number): [number, number, number] => [Math.cos(t) * r, Math.sin(t) * r, z];
      const lit: Skin = { seed: 0.33, style: i % 6 === 0 ? METAL : 0, district: 3, led: 0 };
      const m: Skin = { seed: 0.33, style: METAL, district: 3 };
      const uv: [P2, P2, P2, P2] = [[i * 5.6, 4.6], [i * 5.6 + 5.6, 4.6], [i * 5.6 + 5.6, 14.6], [i * 5.6, 14.6]];
      rb.quad(at(c, 59, 5), at(a, 59, 5), at(a, 69, 5), at(c, 69, 5), lit, uv, [SEG * 5.6, 15.4]);
      rb.quad(at(a, 59, -5), at(c, 59, -5), at(c, 69, -5), at(a, 69, -5), lit, uv, [SEG * 5.6, 15.4]);
      rb.quad(at(a, 69, 5), at(a, 69, -5), at(c, 69, -5), at(c, 69, 5), m);
      rb.quad(at(c, 59, 5), at(c, 59, -5), at(a, 59, -5), at(a, 59, 5), m);
    }
    add(rb.geometry(), pulse, ring);
    const beat = add(new THREE.TorusGeometry(58.4, 0.5, 6, 120), glowMaterial(DISTRICT_COLORS[3], 9), ring);
    root.add(ring);
    // XR blocks
    const blocks = [
      { s: 56, y: 118 },
      { s: 44, y: 188 },
      { s: 34, y: 244 },
      { s: 24, y: 290 },
    ].map((c, i) => {
      const k = new Build();
      const h = c.s / 2;
      k.box(-h, h, -h, h, -h, h, { seed: 0.2 + i * 0.19, style: 0, district: 4, led: 0.95 }, { seed: 0.3, style: DECK, district: 4 }, { seed: 0.4, style: METAL, district: 4, led: 0.8 }, 4.6);
      const o = add(k.geometry(), mat);
      o.position.set(xr.x, c.y, xr.z);
      return o;
    });
    // Aviation lights
    const red = glowMaterial(new THREE.Color(1, 0.07, 0.05), 26);
    const dot = new THREE.SphereGeometry(1.1, 8, 6);
    const tips = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const o = add(dot, red);
      o.position.set(open.x + Math.cos(a) * 25, 351, open.z + Math.sin(a) * 25);
      return o;
    });
    const top = add(dot, red);
    top.position.set(SPIRE.center.x, SPIRE.height + 77, SPIRE.center.z - 10);
    const needle = add(dot, red);
    needle.position.set(fintech.x, 475, fintech.z);
    root.name = "skyline";
    mirrored(root);
    return { root, mat, pulse, halo, rotor, ring, beat, blocks, tips, top, needle };
  }, []);

  useEffect(() => castAll(made.root), [made]);
  useEffect(
    () => () => {
      made.root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
    },
    [made],
  );

  const clock = useRef(0);
  useFrame((_, dt) => {
    const t = (clock.current += Math.min(dt, 0.1));
    made.mat.uniforms.uLitY.value = live.floorsLitY;
    made.halo.rotation.z = t * 0.2;
    made.rotor.rotation.z = t * 0.42;
    made.ring.rotation.y = t * 0.1;
    // A resting heartbeat: two soft thumps, then a pause.
    const h = t % 1.4;
    const beat = Math.exp(-h * 7) + (h > 0.22 ? 0.55 * Math.exp(-(h - 0.22) * 7) : 0);
    (made.beat.material as THREE.ShaderMaterial).uniforms.uAmount.value = 0.45 + beat * 1.2;
    made.pulse.uniforms.uPulse.value = beat * 0.12;
    made.blocks.forEach((o, i) => {
      o.position.y = [118, 188, 244, 290][i] + Math.sin(t * 0.5 + i) * 2.2;
      o.rotation.y = t * 0.035 * (i % 2 ? 1 : -1) + i * 0.4;
    });
    made.tips.forEach((o, i) => (o.visible = Math.sin(t * 2.4 + i * 0.8) > -0.2));
    made.top.visible = made.needle.visible = Math.sin(t * 2.6) > -0.1;
  });
  return <primitive object={made.root} />;
}
