import * as THREE from "three";
import { seeded } from "../../shared/three/random";
import { shapePlots, wallBehind, type Screen } from "./plots";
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
  /** 0 glass office, 1 office bands, 2 flats with balconies, 3 plain windows, 4 lit media tower. */
  style: number;
  /** Light strips: above 0.45 along the roofline, above 0.78 on the corners too. */
  led: number;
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
  /** The big screens: facts along the boulevard, partners on their roofs. */
  screens: Screen[];
  /** The collaboration partners' logos, each on its own building. */
  partnerRoofs: RoofSign[];
}

/** A collaboration partner's logo on a roof (drawn by PartnerRoofs.tsx). */
export interface RoofSign {
  id: "skillful" | "osen";
  /** Middle of the board. */
  position: THREE.Vector3;
  rotY: number;
  /** Deck the posts stand on. */
  roofY: number;
  tone: THREE.Color;
}

/** The board of a roof sign (m). */
export const ROOF_BOARD = { w: 70, h: 26.5 };

/**
 * Skillful and OSEN stand left and right of the name in the opening shot, equally far from the
 * hero eye, so both logos show at the same size. The boards turn in towards the name, which also
 * keeps their ends out of the flying lanes beside the plots.
 */
const PARTNER_HOSTS: { id: RoofSign["id"]; x: number; y: number; rotY: number; tone: string; tower: Tower }[] = [
  { id: "skillful", x: -293.5, y: 138, rotY: 0.91, tone: "#9a4dff", tower: { x: -282, z: -360, w: 58, d: 58, h: 116, rot: 0, district: -1, seed: 0.37, style: 0, led: 0 } },
  { id: "osen", x: 116.6, y: 146, rotY: -0.47, tone: "#2cc4f2", tower: { x: 120, z: -440, w: 58, d: 54, h: 126, rot: 0, district: -1, seed: 0.62, style: 1, led: 0 } },
];

/** Low buildings are flats and plain blocks; height and downtown bring glass and light strips. */
function dress(h: number, downtown: number, seed: number) {
  const a = (seed * 61.7) % 1;
  const b = (seed * 173.3) % 1;
  const c = (seed * 397.1) % 1;
  let style: number;
  if (h < 52) style = a < 0.52 ? 2 : a < 0.86 ? 3 : 1;
  else if (h < 130) style = a < 0.3 ? 2 : a < 0.5 ? 3 : a < 0.8 ? 1 : 0;
  else style = a < 0.4 ? 0 : a < 0.66 ? 1 : a < 0.8 ? 4 : a < 0.9 ? 2 : 3;
  if (downtown < 420 && style === 3) style = 0;
  const led = style === 4 ? 0.9 : h < 40 ? b * 0.56 : b * (0.6 + 0.3 * c);
  return { style, led };
}

const dist2 = (x: number, z: number, p: { x: number; z: number }) => Math.hypot(x - p.x, z - p.z);

const bearing = (p: { x: number; z: number }) => Math.atan2(p.x - HERO_EYE.x, HERO_EYE.z - p.z);

/** Gives each partner its building: whatever stood on the plot goes, and whatever would hide the board from the hero eye is cut down. */
function addPartnerRoofs(towers: Tower[]) {
  /** Towers that change, and how tall they may stay. */
  const cut = new Map<Tower, number>();
  for (const { tower: host } of PARTNER_HOSTS) {
    const far = dist2(host.x, host.z, HERO_EYE);
    const half = Math.atan((ROOF_BOARD.w / 2 + 5) / far);
    // The host's top storeys must show too, or the board seems to float.
    const rise = (host.h - 15 - HERO_EYE.y) / far;
    for (const t of towers) {
      if (Math.abs(t.x - host.x) < GRID.step / 2 && Math.abs(t.z - host.z) < GRID.step / 2) {
        cut.set(t, 0);
        continue;
      }
      const r = Math.hypot(t.w, t.d) / 2;
      const d = dist2(t.x, t.z, HERO_EYE);
      if (d > far || Math.abs(bearing(t) - bearing(host)) > half + Math.asin(Math.min(1, r / d))) continue;
      const max = HERO_EYE.y + rise * (d - r);
      if (t.h > max) cut.set(t, Math.min(max, cut.get(t) ?? max));
    }
  }
  // A slimmer upper tier has nothing to stand on above a cut: it goes.
  for (const t of cut.keys()) if (towers.some((o) => o.x === t.x && o.z === t.z && o.w > t.w)) cut.set(t, 0);

  const kept = towers.flatMap((t) => {
    const h = cut.get(t);
    return h === undefined ? [t] : h ? [{ ...t, h }] : [];
  });
  return {
    towers: [...kept, ...PARTNER_HOSTS.map((p) => p.tower)],
    /** Nothing may hang where a wall no longer is. */
    stands: (p: THREE.Vector3, top: number) => ![...cut].some(([t, h]) => Math.abs(p.x - t.x) < t.w / 2 + 1 && Math.abs(p.z - t.z) < t.d / 2 + 1 && top > h),
    roofs: PARTNER_HOSTS.map(({ id, x, y, rotY, tone, tower }): RoofSign => ({ id, position: new THREE.Vector3(x, y, tower.z), rotY, roofY: tower.h, tone: new THREE.Color(tone) })),
  };
}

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
        const seed0 = rnd();
        const look = dress(h, dd, seed0);
        towers.push({ x, z, w, d, h, rot, district, seed: seed0, ...look });
        // Setbacks: some tall towers step back into a slimmer upper tier.
        if (h > 110 && rnd() < 0.42) {
          const k = 0.5 + rnd() * 0.2;
          const h2 = Math.min(h + 18 + rnd() * h * 0.35, maxH);
          const seed = rnd();
          if (h2 > h + 8) towers.push({ x, z, w: w * k, d: d * k, h: h2, rot, district, seed, style: look.style, led: look.led });
        }
      }
    }
  }

  // Front-to-back from the vantage points (home roof, then downtown) so early depth
  // testing rejects hidden fragments — the single biggest win for a dense skyline.
  const nearFirst = (list: Tower[]) => {
    const far = new Map(list.map((t) => [t, dist2(t.x, t.z, HOME.center)]));
    return list.sort((a, b) => far.get(a)! - far.get(b)!);
  };
  nearFirst(towers);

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

  // Last, so that the random draws above (and with them the rest of the skyline) stay as they are.
  const partner = addPartnerRoofs(towers);
  const { towers: built, screens } = shapePlots(partner.towers);
  return {
    towers: nearFirst(built),
    signs: signs.filter((s) => partner.stands(s.position, s.position.y + s.h / 2) && wallBehind(built, s.position, s.rotY, s.position.y + s.h / 2)),
    beacons: beacons.filter((b) => partner.stands(b, b.y) && built.some((t) => t.x === b.x && t.z === b.z && Math.abs(t.h + 3 - b.y) < 1)),
    screens,
    partnerRoofs: partner.roofs,
  };
}
