import * as THREE from "three";
import { seeded } from "../../shared/three/random";
import { AVENUE, CAMERA_CLEAR, DISTRICTS, GRID, HERO_EYE, HOME, SPIRE, TITLE } from "./world";

export interface Tower {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rot: number;
  district: number;
  seed: number;
}

export interface SignSlot {
  position: THREE.Vector3;
  rotY: number;
  w: number;
  h: number;
  seed: number;
  color: number;
}

export interface CityLayout {
  towers: Tower[];
  signs: SignSlot[];
  beacons: THREE.Vector3[];
  /** Content billboards along the avenue (facts), in flight order. */
  avenue: { position: THREE.Vector3; rotY: number }[];
  /** Rooftop signs for partner names. */
  partnerSlots: { position: THREE.Vector3; rotY: number }[];
}

const dist2 = (x: number, z: number, p: { x: number; z: number }) => Math.hypot(x - p.x, z - p.z);

/** Deterministic procedural city. `density` (0–1) trims the outer rings on lighter devices. */
export function buildCity(density: number): CityLayout {
  const rnd = seeded(2027);
  const towers: Tower[] = [];
  const reach = 900 + 900 * density; // how far the city extends from downtown
  const { step, block } = GRID;

  for (let gx = -22; gx <= 22; gx++) {
    for (let gz = -40; gz <= 10; gz++) {
      const cx = gx * step + step / 2;
      const cz = gz * step + step / 2;
      const dDown = dist2(cx, cz, SPIRE.center);
      if (dDown > reach && cz < 200) continue;
      const dHome = dist2(cx, cz, HOME.center);
      if (dHome > 900 && cz > 0) continue; // a thinner ring behind the camera
      if (dHome < 46) continue; // the home building itself
      if (dDown < 190) continue; // spire plaza (keeps the climb shots clear)
      if (DISTRICTS.some((p) => dist2(cx, cz, p) < 78)) continue; // landmark lots
      if (dist2(cx, cz, SPIRE.bridgeTo) < 50) continue;
      // Title plinth lot.
      if (cx > TITLE.position.x - 330 && cx < TITLE.position.x + 330 && cz > TITLE.position.z - 50 && cz < TITLE.position.z + 30) continue;

      // Split each block into 1–4 towers for a varied skyline.
      const parts = rnd() < 0.45 ? 1 : rnd() < 0.6 ? 2 : 4;
      const cells = parts === 1 ? [[0, 0, 1, 1]] : parts === 2 ? (rnd() < 0.5 ? [[-0.25, 0, 0.5, 1], [0.25, 0, 0.5, 1]] : [[0, -0.25, 1, 0.5], [0, 0.25, 1, 0.5]]) : [[-0.25, -0.25, 0.5, 0.5], [0.25, -0.25, 0.5, 0.5], [-0.25, 0.25, 0.5, 0.5], [0.25, 0.25, 0.5, 0.5]];

      for (const [ox, oz, sx, sz] of cells) {
        const x = cx + ox * block;
        const z = cz + oz * block;
        const w = block * sx * (0.62 + rnd() * 0.32);
        const d = block * sz * (0.62 + rnd() * 0.32);
        const dd = dist2(x, z, SPIRE.center);
        let h = 22 + Math.pow(rnd(), 2.1) * 150;
        h += 360 * Math.exp(-Math.pow(dd / 520, 2)) * (0.45 + rnd() * 0.7);
        if (rnd() < 0.035) h += 180 + rnd() * 220; // the odd megatower
        // Around the home rooftop: neighbours either side of 64 m so the roof sits mid-skyline.
        const dh = dist2(x, z, HOME.center);
        // (Any tower reaching in front of the hero eye stays below the roofline, so nothing dark crowds the frame edge.)
        if (dh < 300 && z - d / 2 < HERO_EYE.z + 4) h = 12 + rnd() * (dh < 160 ? 34 : 48);
        else if (dh < 220) h = 26 + rnd() * 90;
        // Keep the title readable: towers in front of it stay below its lower third.
        // The hero sightline from the rooftop: a tower may cover at most the lower ~third of the letters.
        const c = TITLE.corridor;
        // Clamp along the actual sightline: rise in proportion to depth between the eye and the title.
        const depth = (HERO_EYE.z - (z + d / 2)) / (HERO_EYE.z - TITLE.position.z);
        const maxH = x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 ? HERO_EYE.y + (TITLE.sightY - HERO_EYE.y) * depth * (0.84 + 0.16 * Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453 % 1)) : Infinity;
        h = Math.min(h, maxH);
        // Never build where a camera needs to be.
        if (CAMERA_CLEAR.some((c) => dist2(x, z, c) < c.r && h > c.y - 20)) continue;
        // Keep the avenue open for the pod.
        if (Math.abs(x - AVENUE.x) < 26 && z < 0 && z > AVENUE.z1 - 60) continue;

        let district = -1;
        let best = 330;
        DISTRICTS.forEach((p, i) => {
          const dp = dist2(x, z, p);
          if (dp < best) {
            best = dp;
            district = i;
          }
        });
        const rot = rnd() < 0.12 ? (rnd() - 0.5) * 0.5 : 0;
        towers.push({ x, z, w, d, h, rot, district, seed: rnd() });
        // Setbacks: some tall towers step back into a slimmer upper tier.
        if (h > 110 && rnd() < 0.42) {
          const k = 0.5 + rnd() * 0.2;
          const h2 = Math.min(h + 18 + rnd() * h * 0.35, maxH);
          const seed = rnd();
          if (h2 > h + 8) towers.push({ x, z, w: w * k, d: d * k, h: h2, rot, district, seed });
        }
      }
    }
  }

  // Front-to-back from the vantage points (home roof, then downtown) so early depth
  // testing rejects hidden fragments — the single biggest win for a dense skyline.
  towers.sort((a, b) => dist2(a.x, a.z, HOME.center) - dist2(b.x, b.z, HOME.center));

  // Animated signage on facades (instanced later).
  const signs: SignSlot[] = [];
  const sr = seeded(91);
  const maxSigns = Math.round(170 * Math.max(0.45, density));
  for (const t of towers) {
    if (signs.length >= maxSigns) break;
    if (t.h < 50 || sr() > 0.16) continue;
    const face = Math.floor(sr() * 3); // 0 front (+z), 1 left (−x), 2 right (+x)
    const tall = sr() < 0.45;
    const w = tall ? Math.min(t.w, t.d) * 0.28 : Math.min(t.w, t.d) * (0.5 + sr() * 0.3);
    const h = tall ? t.h * (0.18 + sr() * 0.2) : 6 + sr() * 14;
    const y = t.h * (0.35 + sr() * 0.45);
    const off = 0.6;
    const pos = face === 0 ? new THREE.Vector3(t.x, y, t.z + t.d / 2 + off) : face === 1 ? new THREE.Vector3(t.x - t.w / 2 - off, y, t.z) : new THREE.Vector3(t.x + t.w / 2 + off, y, t.z);
    signs.push({ position: pos, rotY: face === 0 ? 0 : face === 1 ? -Math.PI / 2 : Math.PI / 2, w, h, seed: sr(), color: Math.floor(sr() * 4) });
  }

  // Aviation beacons on the tall towers.
  const beacons = towers.filter((t) => t.h > 210).map((t) => new THREE.Vector3(t.x, t.h + 3, t.z));

  // Fact billboards along the avenue, alternating sides, facing the street.
  const avenue = [-150, -270, -390, -510].map((z, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    return { position: new THREE.Vector3(AVENUE.x + side * 30, AVENUE.y + 18 + (i % 2) * 10, z), rotY: side < 0 ? Math.PI / 2 : -Math.PI / 2 };
  });

  // Partner signs: rooftop frames on tall towers in front of downtown, facing the skyline camera.
  const cam = new THREE.Vector2(-575, -328);
  const band = towers
    .filter((t) => t.h > 185 && t.h < 420 && t.z < -480 && t.z > -1060 && t.x > -620 && t.x < 520 && !(t.x > TITLE.corridor.x0 && t.x < TITLE.corridor.x1 && t.z > -700))
    .sort((a, b) => a.seed - b.seed);
  const partnerSlots: CityLayout["partnerSlots"] = [];
  for (const t of band) {
    if (partnerSlots.length >= 12) break;
    if (partnerSlots.some((p) => Math.hypot(p.position.x - t.x, p.position.z - t.z) < 150)) continue;
    const rotY = Math.atan2(cam.x - t.x, cam.y - t.z);
    partnerSlots.push({ position: new THREE.Vector3(t.x, t.h + 30, t.z), rotY });
  }

  return { towers, signs, beacons, avenue, partnerSlots };
}
