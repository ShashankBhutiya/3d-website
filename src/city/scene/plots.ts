import * as THREE from "three";
import type { Tower } from "./layout";
import { BOULEVARD, HERO_EYE, PALACE, PARTNER_VIEW, TITLE } from "./world";

/**
 * Changes to the finished skyline: the boulevard is widened and gets its screen buildings, Rajwada
 * gets its square, the partners get theirs, and whatever would stand in front of them is cut down.
 * Runs after every random draw, so the rest of the city stays exactly as it is.
 */

/** A lit screen somewhere in the city (drawn by Screens.tsx, lights the air in CityLight.tsx). */
export interface Screen {
  kind: "avenue" | "partner";
  /** Which picture. */
  index: number;
  /** Middle of the front, at the lower edge. */
  position: THREE.Vector3;
  rotY: number;
  w: number;
  h: number;
  /** Avenue screens bend around the corner of their building: how far, and to which side (−1 left, 1 right). */
  wrap?: { side: number; length: number };
  /** Roof the frame stands on. */
  roofY: number;
}

type Rect = { x0: number; x1: number; z0: number; z1: number };
type Limit = (t: Tower) => number;

const length = (x: number, z: number) => Math.sqrt(x * x + z * z);
const bearing = (eye: THREE.Vector3, x: number, z: number) => Math.atan2(x - eye.x, eye.z - z);

/** Height a tower may have so that the line from `eye` to height `low` between the points a and b stays free. */
function sight(eye: THREE.Vector3, a: [number, number], b: [number, number], low: number, spare = 2): Limit {
  const p = bearing(eye, ...a);
  const q = bearing(eye, ...b);
  const [from, to] = p < q ? [p, q] : [q, p];
  const far = Math.max(Math.hypot(a[0] - eye.x, a[1] - eye.z), Math.hypot(b[0] - eye.x, b[1] - eye.z));
  return (t) => {
    const r = length(t.w, t.d) / 2;
    const d = length(t.x - eye.x, t.z - eye.z);
    if (d - r > far || d < 1) return Infinity;
    const wide = Math.asin(Math.min(1, r / d));
    const at = bearing(eye, t.x, t.z);
    if (at < from - wide || at > to + wide) return Infinity;
    const reach = Math.min(1, Math.max(0, (eye.y > low ? d + r : d - r) / far));
    return eye.y + (low - eye.y) * reach - spare;
  };
}

/** Nothing may stick up into the flight between two points. */
function under(a: THREE.Vector3, b: THREE.Vector3, r: number, spare: number): Limit {
  const n = Math.ceil(a.distanceTo(b) / 8);
  const at = Array.from({ length: n + 1 }, (_, i) => a.clone().lerp(b, i / n));
  return (t) => {
    let max = Infinity;
    for (const p of at) if (Math.abs(p.x - t.x) < t.w / 2 + r && Math.abs(p.z - t.z) < t.d / 2 + r) max = Math.min(max, p.y - spare);
    return max;
  };
}

const overlap = (t: Tower, r: Rect) => Math.min(t.x + t.w / 2, r.x1) - Math.max(t.x - t.w / 2, r.x0) > 1 && Math.min(t.z + t.d / 2, r.z1) - Math.max(t.z - t.d / 2, r.z0) > 1;

export function shapePlots(towers: Tower[]) {
  const B = BOULEVARD;
  const screens: Screen[] = [];
  const added: Tower[] = [];
  const taken: Rect[] = [{ x0: PALACE.square.x0 - 1, x1: PALACE.square.x1 + 1, z0: PALACE.square.z1 - 1, z1: PALACE.square.z0 + 1 }];

  // The boulevard's four screen buildings.
  const deep = 50;
  B.hosts.forEach((s, i) => {
    const w = 48;
    const x = B.x + s.side * (B.half + w / 2);
    const z = s.z - deep / 2;
    taken.push({ x0: x - 30, x1: x + 30, z0: z - 29, z1: z + 29 });
    added.push({ x, z, w, d: deep, h: s.h, rot: 0, district: -1, seed: 0.17 + i * 0.21, style: i % 2 ? 0 : 1, led: 0.55 });
    const { front, side, h, y } = B.screen;
    screens.push({ kind: "avenue", index: i, position: new THREE.Vector3(x - s.side * ((w - front) / 2 + 0.6), y, s.z), rotY: 0, w: front, h, wrap: { side: -s.side, length: side }, roofY: 0 });
  });

  // The partners' buildings, each with its screen on the roof, turned towards the camera.
  const eye = PARTNER_VIEW.eye;
  const limits: Limit[] = [];
  PARTNER_VIEW.plots.forEach((p, i) => {
    taken.push({ x0: p.x - 29, x1: p.x + 29, z0: p.z - 29, z1: p.z + 29 });
    added.push({ x: p.x, z: p.z, w: 54, d: 54, h: p.roof, rot: 0, district: -1, seed: 0.29 + i * 0.23, style: [1, 0, 1][i % 3], led: 0.55 });
    const rotY = Math.atan2(eye.x - p.x, eye.z - p.z);
    const position = new THREE.Vector3(p.x, p.roof + 6, p.z);
    screens.push({ kind: "partner", index: i, position, rotY, w: p.w, h: p.w / 2, roofY: p.roof });
    const hx = (Math.cos(rotY) * p.w) / 2;
    const hz = (-Math.sin(rotY) * p.w) / 2;
    limits.push(sight(eye, [p.x - hx, p.z - hz], [p.x + hx, p.z + hz], p.roof - 12));
  });
  // Behind them, the event's name must stay readable too.
  limits.push(sight(eye, [TITLE.position.x - 225, TITLE.position.z], [TITLE.position.x + 225, TITLE.position.z], TITLE.position.y - 4));
  limits.push((t) => (length(t.x - eye.x, t.z - eye.z) < 75 ? eye.y - 60 : Infinity));

  // Rajwada from the rooftop and from the fly-by, and room for the flight itself.
  const { front, flyBy } = PALACE;
  limits.push(sight(HERO_EYE, [front.x0, front.z], [front.x1, front.z], 1.5, 1));
  limits.push(sight(flyBy, [front.x0 - 4, front.z], [front.x1 + 4, front.z], 0.5, 1));
  limits.push(under(new THREE.Vector3(24, 72, 34), flyBy, 9, 16));
  limits.push(under(flyBy, new THREE.Vector3(B.x + 2, B.y, B.from), 7, 12));

  /** Between the boulevard's screens stand low houses with shops. */
  const low = (t: Tower) => {
    if (t.z > B.z0 + 6 || t.z < B.z1) return false;
    const side = Math.sign(t.x - B.x);
    if (Math.abs(t.x - B.x) > 84) return false;
    const last = Math.min(...B.hosts.filter((h) => h.side === side).map((h) => h.z));
    return t.z > last;
  };

  // The house right behind Rajwada is its backdrop: somebody should be home.
  for (const t of towers) if (Math.abs(t.x - PALACE.x) < 2 && Math.abs(t.z + 520) < 2) Object.assign(t, { seed: 0.62, style: 1 });

  const widest = new Map<string, number>();
  const plot = (t: Tower) => `${t.x},${t.z}`;
  for (const t of towers) widest.set(plot(t), Math.max(widest.get(plot(t)) ?? 0, t.w));

  const kept = towers.flatMap((t0) => {
    const upper = t0.w < widest.get(plot(t0))!;
    if (taken.some((r) => overlap(t0, r))) return [];
    const t = { ...t0 };
    // Fronts line up along the boulevard.
    if (t.z < B.z0 + 6 && t.z > B.z1 && Math.abs(t.x - B.x) < B.half + t.w / 2) {
      const side = Math.sign(t.x - B.x) || 1;
      const outer = t.x + (side * t.w) / 2;
      const inner = B.x + side * B.half;
      t.w = (outer - inner) * side;
      if (upper || t.w < 11) return [];
      t.x = (outer + inner) / 2;
      t.rot = 0;
    }
    let max = Math.min(...limits.map((l) => l(t)));
    if (low(t)) max = Math.min(max, 13 + 11 * ((t.seed * 37.7) % 1));
    if (t.h <= max) return [t];
    if (upper || max < 9) return [];
    const small = max < 40;
    return [{ ...t, h: max, led: 0, style: small ? ((t.seed * 61.7) % 1 < 0.6 ? 2 : 3) : t.style }];
  });
  return { towers: [...kept, ...added], screens };
}

/** Is there still a wall behind this point, up to this height? */
export function wallBehind(towers: Tower[], p: THREE.Vector3, rotY: number, top: number) {
  const x = p.x - Math.sin(rotY) * 1.5;
  const z = p.z - Math.cos(rotY) * 1.5;
  return towers.some((t) => t.h > top + 1 && Math.abs(x - t.x) < t.w / 2 && Math.abs(z - t.z) < t.d / 2);
}
