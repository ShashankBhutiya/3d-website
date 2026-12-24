import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Quality } from "../../shared/three/quality";
import { FLIGHT } from "./director";
import type { CityLayout, Tower } from "./layout";
import { city, CITY_GLSL } from "./light";
import { chunks, Parts, type Skin, type V3 } from "./parts";
import { castAll } from "./SunShadow";
import { STAIR_GLSL } from "./TowerBlocks";

/**
 * What stands on every flat roof: the stair cabin with its lamp, black water tanks, dishes, washing,
 * solar heaters; on offices chillers, ducts, cooling towers, a window-cleaner's crane.
 *
 * One small kit per sort of building. Each roof is an instance: the vertex shader spreads the pieces
 * over that roof's real size, turns the kit, and folds away what does not fit or did not come up.
 */
/** Finishes: 0 matte, 1 plastic, 2 metal, 3 glass, 4 lamp, 5 warning light, 6 the building's own paint. */
const PAINT: Skin = [1, 1, 1, 6];
const SLAB: Skin = [0.27, 0.265, 0.26, 0];
const BRICK: Skin = [0.25, 0.12, 0.085, 0];
const BLACK: Skin = [0.016, 0.016, 0.018, 1];
const IVORY: Skin = [0.42, 0.41, 0.37, 1];
const BLUE: Skin = [0.03, 0.09, 0.20, 1];
const STEEL: Skin = [0.20, 0.205, 0.22, 2];
const DARK: Skin = [0.05, 0.05, 0.055, 0];
const SUN: Skin = [0.008, 0.012, 0.035, 3];
const DOOR: Skin = [0.05, 0.09, 0.11, 0];
const LAMP: Skin = [1, 1, 1, 4];
const RED: Skin = [1, 0.07, 0.05, 5];

/** Always the first piece. Its lamp hangs at the origin, the cabin stands behind it (towards −z). */
function cabin(k: Parts, w: number, h: number, d: number, tank: boolean) {
  k.add(0, 0, 0, 1, 0, () => {
    const z = -d / 2 - 0.35;
    k.box([0, 0, z], w, h, d, PAINT, SLAB);
    k.box([0, h, z], w + 0.5, 0.16, d + 0.5, SLAB);
    k.quad([-0.55, 0.02, -0.33], [0.55, 0.02, -0.33], [0.55, 2.05, -0.33], [-0.55, 2.05, -0.33], DOOR);
    k.box([0, 2.2, -0.24], 0.26, 0.16, 0.16, LAMP);
    if (tank) k.drum([w * 0.12, h + 0.16, z - d * 0.12], 0.68, 0.64, 1.35, BLACK, 0.22);
    else k.box([w * 0.1, h + 0.16, z], w * 0.5, 0.7, d * 0.4, STEEL);
    k.bar([-w * 0.4, h, z + d * 0.4], [-w * 0.4, h + 2.6, z + d * 0.4], 0.05, STEEL);
  });
}

/** Flats: what families keep on a terrace. */
function homes() {
  const k = new Parts();
  cabin(k, 3.3, 2.75, 4.2, true);
  k.add(-0.42, 0.34, 2.6, 0.92, 0, () => {
    k.box([0, 0, 0], 4.9, 0.95, 1.7, BRICK, SLAB);
    for (const x of [-1.6, 0, 1.6]) k.drum([x, 0.95, 0], 0.72, 0.66, 1.5, BLACK, 0.24);
  });
  k.add(0.42, -0.4, 1.8, 0.5, 160, () => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.bar([x * 1.15, 0, z * 1.15], [x * 0.95, 3.1, z * 0.95], 0.13, STEEL);
    k.box([0, 3.1, 0], 2.4, 0.14, 2.4, SLAB);
    k.drum([0, 3.24, 0], 0.95, 0.88, 1.9, IVORY, 0.32);
  });
  k.add(0.1, 0.44, 2.4, 0.4, 420, () => {
    for (const x of [-1.5, 0.1, 1.7]) k.drum([x, 0.3, 0], 0.7, 0.64, 1.45, x > 1 ? BLUE : BLACK, 0.22);
    k.box([0.1, 0, 0], 4.8, 0.3, 1.6, SLAB);
  });
  // A phone mast on one roof in six
  k.add(-0.1, -0.44, 1.6, 0.16, 240, () => {
    const at = (i: number, y: number): V3 => [Math.cos((i / 3) * 6.283) * (1.1 - y * 0.075), y, Math.sin((i / 3) * 6.283) * (1.1 - y * 0.075)];
    for (let i = 0; i < 3; i++) {
      k.bar(at(i, 0), at(i, 9.5), 0.12, STEEL);
      for (let y = 0; y < 9; y += 3) k.bar(at(i, y), at(i + 1, y + 3), 0.07, STEEL);
      const p = at(i, 8.6);
      k.box([p[0] * 2.4, 7.4, p[2] * 2.4], 0.3, 2.0, 0.24, IVORY);
    }
    k.box([0, 9.6, 0], 0.22, 0.22, 0.22, RED);
  });
  k.mark();
  // Solar water heaters: a dark slope with a drum along its top
  k.add(0.44, 0.2, 2.2, 0.6, 200, () => {
    for (const x of [-1.15, 1.15]) {
      k.quad([x - 1, 0.3, 0.9], [x + 1, 0.3, 0.9], [x + 1, 1.35, -0.6], [x - 1, 1.35, -0.6], SUN, true);
      k.box([x, 1.4, -0.85], 2.0, 0.46, 0.46, IVORY);
      k.bar([x - 0.9, 0, -0.8], [x - 0.9, 1.4, -0.8], 0.05, STEEL);
      k.bar([x + 0.9, 0, -0.8], [x + 0.9, 1.4, -0.8], 0.05, STEEL);
    }
  });
  k.add(-0.45, -0.12, 1.4, 0.8, 0, () => {
    for (const [x, z] of [[-0.9, 0.1], [0.2, -0.4], [1.0, 0.5]]) {
      k.bar([x, 0, z], [x, 0.9, z], 0.06, STEEL);
      k.quad([x - 0.4, 0.75, z + 0.2], [x + 0.4, 0.75, z + 0.2], [x + 0.36, 1.4, z - 0.16], [x - 0.36, 1.4, z - 0.16], IVORY, true);
    }
  });
  k.add(0.16, -0.46, 2.4, 0.7, 0, () => {
    for (const x of [-1.8, -0.6, 0.6, 1.8]) k.box([x, 0.12, 0], 0.86, 0.64, 0.34, IVORY, STEEL);
  });
  // Washing nobody took in before the rain
  k.add(0.05, 0.12, 3.2, 0.5, 220, () => {
    for (const x of [-3, 3]) k.bar([x, 0, 0], [x, 2.1, 0], 0.07, STEEL);
    k.bar([-3, 2.05, 0], [3, 2.05, 0], 0.02, DARK);
    const dye: Skin[] = [[0.30, 0.06, 0.07, 0], [0.34, 0.33, 0.30, 0], [0.05, 0.12, 0.22, 0], [0.32, 0.20, 0.05, 0], [0.09, 0.20, 0.14, 0], [0.30, 0.29, 0.30, 0]];
    dye.forEach((s, i) => {
      const x = -2.5 + i * 0.98;
      const drop = 0.8 + 0.5 * ((i * 0.37) % 1);
      k.quad([x - 0.34, 2.04 - drop, 0.03], [x + 0.36, 2.0 - drop, -0.04], [x + 0.38, 2.04, 0], [x - 0.36, 2.04, 0], s, true);
    });
  });
  k.add(-0.24, 0.02, 1.6, 0.5, 320, () => {
    k.box([0, 0, 0], 1.6, 0.7, 0.8, BRICK);
    k.box([0.3, 0, 1.1], 2.2, 0.16, 0.3, [0.13, 0.09, 0.06, 0]);
    k.box([-0.9, 0, 0.9], 0.6, 0.45, 0.6, IVORY);
  });
  k.add(0.32, 0.46, 3.6, 0.45, 420, () => {
    for (const z of [-1.4, 1.4]) k.quad([-3.4, 0.25, z + 0.8], [3.4, 0.25, z + 0.8], [3.4, 1.15, z - 0.8], [-3.4, 1.15, z - 0.8], SUN, true);
  });
  return k;
}

/** Offices: machines. */
function offices() {
  const k = new Parts();
  cabin(k, 4.6, 3.3, 5.2, false);
  const chiller = (x: number, z: number) => {
    k.box([x, 0.25, z], 5.4, 2.0, 2.1, IVORY, STEEL);
    for (const f of [-1.7, 0, 1.7]) k.drum([x + f, 2.25, z], 0.74, 0.74, 0.34, STEEL, -0.2, DARK, 8);
  };
  k.add(-0.4, 0.36, 3.4, 0.9, 0, () => chiller(0, 0));
  k.add(0.42, -0.36, 2.6, 0.7, 260, () => {
    for (const x of [-1.8, 1.8]) {
      k.box([x, 0.4, 0], 3.0, 3.0, 3.0, IVORY, STEEL);
      k.drum([x, 3.4, 0], 1.15, 1.25, 0.9, STEEL, -0.6, DARK, 10);
    }
  });
  // Mast with its warning light
  k.add(-0.36, -0.42, 1.2, 0.34, 200, () => {
    k.bar([0, 0, 0], [0, 12, 0], 0.2, STEEL);
    for (const a of [0, 2.1, 4.2]) k.bar([Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8], [0, 6.5, 0], 0.05, STEEL);
    for (const y of [7.5, 9, 10.5]) k.bar([-0.9, y, 0], [0.9, y, 0], 0.07, STEEL);
    k.box([0, 12, 0], 0.26, 0.26, 0.26, RED);
  });
  k.add(0.36, 0.42, 4.2, 0.3, 380, () => {
    k.box([0, 0, 0], 7.4, 4.2, 5.4, PAINT, SLAB);
    k.box([0, 4.2, 0], 7.9, 0.2, 5.9, SLAB);
    k.box([1.2, 4.4, 0.4], 2.4, 1.1, 1.8, STEEL);
  });
  // The window cleaners' crane, arm out over the edge
  k.add(0.06, -0.48, 2.6, 0.15, 300, () => {
    k.box([0, 0.15, 0], 2.2, 1.0, 1.6, [0.34, 0.20, 0.04, 1]);
    k.bar([0, 1.1, 0], [0, 3.8, 0], 0.4, [0.34, 0.20, 0.04, 1]);
    k.bar([0, 3.7, 2.2], [0, 4.6, -4.8], 0.3, [0.34, 0.20, 0.04, 1]);
    k.bar([0, 4.6, -4.7], [0, 2.4, -4.7], 0.03, DARK);
  });
  k.mark();
  k.add(0.0, 0.06, 5.4, 0.55, 360, () => {
    k.box([0, 0.35, 0], 10.4, 0.8, 0.9, STEEL);
    k.box([4.6, 0.35, 2.2], 0.9, 0.8, 3.6, STEEL);
    k.box([-3.4, 0.35, -1.6], 0.7, 0.6, 2.4, STEEL);
  });
  k.add(-0.42, -0.02, 3.4, 0.45, 420, () => {
    chiller(0, -1.5);
    chiller(0, 1.5);
  });
  // A screen of louvres around something noisy
  k.add(-0.06, 0.46, 4.4, 0.35, 420, () => {
    for (const [a, b] of [[[-4, -2.6], [4, -2.6]], [[4, -2.6], [4, 2.6]], [[4, 2.6], [-4, 2.6]], [[-4, 2.6], [-4, -2.6]]]) k.quad([b[0], 0.2, b[1]], [a[0], 0.2, a[1]], [a[0], 2.7, a[1]], [b[0], 2.7, b[1]], STEEL, true);
    k.box([0, 0, 0], 4.4, 1.7, 2.6, IVORY);
  });
  k.add(0.46, 0.04, 2.0, 0.4, 260, () => {
    for (const z of [-1.5, 1.5]) k.drum([0, 0.2, z], 1.25, 1.25, 2.5, IVORY, 0.4, IVORY, 10);
  });
  k.add(0.14, 0.24, 4.4, 0.3, 520, () => {
    for (const z of [-2.8, 0, 2.8]) k.quad([-4.2, 0.25, z + 0.9], [4.2, 0.25, z + 0.9], [4.2, 1.1, z - 0.9], [-4.2, 1.1, z - 0.9], SUN, true);
  });
  return k;
}

const VERT = /* glsl */ `
attribute vec4 aSkin;
attribute vec4 aSpot;
attribute vec2 aItem;
attribute vec4 iAt;    // roof corner post: x, height, z, turn
attribute vec3 iRoof;  // width, depth, seed
attribute vec4 iCell;  // big roofs are furnished in parts: middle and size of this one
varying vec3 vWP;
varying vec3 vN;
varying vec4 vSkin;
varying float vUp;
varying vec4 vBulb;    // the lamp by the stairs (xyz from here, w: how warm; 0 = off)
${CITY_GLSL}
${STAIR_GLSL}
const float DEEP = 1.05; // the deck lies this far below the parapet's top
void main() {
  float seed = iRoof.z;
  vec2 size = iRoof.xy;
  vec2 lamp = stairLamp(size, seed), side = stairSide(lamp, size);
  vec3 p, n;
  float keep = 1.0;
  float own = fract(seed * 7.77 + iCell.x * 0.137 + iCell.y * 0.071);
  if (aItem.x < 0.5) {
    // The cabin stands behind its lamp; one per roof
    vec2 d = abs(lamp - iCell.xy) - iCell.zw * 0.5;
    keep = step(max(d.x, d.y), 0.0);
    vec2 z = -side, x = vec2(z.y, -z.x);
    p = vec3(lamp + x * position.x + z * position.z, position.y).xzy;
    n = vec3(x * normal.x + z * normal.z, normal.y).xzy;
  } else {
    // The kit lies on the roof in one of four turns, half of them mirrored
    float turn = floor(fract(own * 97.31) * 4.0), flip = fract(own * 53.7) < 0.5 ? 1.0 : -1.0;
    bool quarter = mod(turn, 2.0) > 0.5;
    vec2 room = (quarter ? iCell.wz : iCell.zw) - 1.5 - 2.0 * aSpot.z;
    vec2 c = (vec2(aSpot.x * flip, aSpot.y) + (h22(vec2(aItem.x, own * 313.0)) - 0.5) * 0.08) * max(room, 0.0);
    keep = step(h12(vec2(aItem.x * 3.7, own * 611.0)), aSpot.w) * step(aItem.y, iCell.z * iCell.w) * step(0.0, min(room.x, room.y));
    vec2 q = c + position.xz;
    vec2 cs = turn < 0.5 ? vec2(1.0, 0.0) : turn < 1.5 ? vec2(0.0, 1.0) : turn < 2.5 ? vec2(-1.0, 0.0) : vec2(0.0, -1.0);
    mat2 r = mat2(cs.x, -cs.y, cs.y, cs.x);
    // Not on top of the cabin
    vec2 away = abs(r * c + iCell.xy - (lamp + side * 2.6));
    keep *= step(aSpot.z + 2.4, max(away.x, away.y));
    p = vec3(r * q + iCell.xy, position.y).xzy;
    n = vec3(r * normal.xz, normal.y).xzy;
  }
  p *= keep;
  vUp = p.y;
  p.y -= DEEP;
  vec2 t = vec2(cos(iAt.w), sin(iAt.w));
  vec3 at = iAt.xyz + vec3(p.x * t.x + p.z * t.y, p.y, -p.x * t.y + p.z * t.x);
  vWP = at;
  vN = vec3(n.x * t.x + n.z * t.y, n.y, -n.x * t.y + n.z * t.x);
  vSkin = aSkin;
  if (aSkin.w > 5.5) {
    // Same paint as the walls below (facade.ts)
    float hue = fract((seed + 0.0) * 7.31);
    vSkin.rgb = mix(vec3(0.36, 0.35, 0.36), hue < 0.25 ? vec3(0.50, 0.42, 0.36) : hue < 0.45 ? vec3(0.34, 0.42, 0.46) : hue < 0.6 ? vec3(0.52, 0.48, 0.40) : hue < 0.7 ? vec3(0.48, 0.34, 0.36) : vec3(0.30, 0.31, 0.35), 0.75) * 0.9;
  }
  float br = fract(seed * 43.7);
  vec3 b = vec3(lamp.x, 1.2, lamp.y);
  vBulb = vec4(iAt.xyz + vec3(b.x * t.x + b.z * t.y, b.y, -b.x * t.y + b.z * t.x), br < 0.42 ? 0.0 : br > 0.6 ? 1.0 : 0.5);
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
  // The walls are plain boxes closed at the parapet's top; the sunken deck is only drawn on them.
  // What stands down there takes the depth of the spot it is seen through.
  if (p.y < 0.0 && cameraPosition.y > iAt.y + 0.05) {
    vec3 thru = mix(cameraPosition, at, (iAt.y + 0.02 - cameraPosition.y) / (at.y - cameraPosition.y));
    vec2 o = thru.xz - iAt.xz;
    vec2 l = abs(vec2(o.x * t.x - o.y * t.y, o.x * t.y + o.y * t.x));
    if (l.x < size.x * 0.5 && l.y < size.y * 0.5) {
      vec4 c = projectionMatrix * viewMatrix * vec4(thru, 1.0);
      gl_Position.z = c.z / c.w * gl_Position.w;
    }
  }
}`;

const FRAG = /* glsl */ `
varying vec3 vWP;
varying vec3 vN;
varying vec4 vSkin;
varying float vUp;
varying vec4 vBulb;
${CITY_GLSL}
void main() {
  vec3 ray = normalize(vWP - cameraPosition), n = normalize(vN);
  float look = vSkin.w;
  vec2 q = vec2(vWP.x + vWP.z, vWP.y);
  vec4 gr = texture(uGrime, q / vec2(9.0, 7.0));
  vec3 lampTint = vBulb.w > 0.75 ? vec3(1.0, 0.62, 0.30) : vec3(0.70, 0.88, 1.0);
  float lit = step(0.25, vBulb.w) * uGlow;
  vec3 col;
  if (look > 3.5 && look < 5.5) col = look < 4.5 ? lampTint * 15.0 * lit : vSkin.rgb * 16.0 * step(-0.2, sin(uTime * 2.2 + vBulb.x)) * uGlow;
  else {
    vec3 alb = vSkin.rgb * (0.62 + 0.6 * gr.b) * (1.0 - 0.45 * gr.r);
    float ao = 0.4 + 0.6 * smoothstep(0.0, 1.6, vUp);
    vec3 L = vBulb.xyz - vWP;
    float d2 = dot(L, L);
    vec3 E = cityIrradiance(vWP, n) * ao + lampTint * lit * max(dot(n, L / sqrt(d2)), 0.0) * 9.0 / (1.0 + d2);
    float up = max(n.y, 0.0);
    float gloss = look < 0.5 || look > 5.5 ? 0.25 * up : look < 1.5 ? 0.9 : look < 2.5 ? 1.0 : 1.4;
    float rough = look < 0.5 || look > 5.5 ? 0.35 : look < 1.5 ? 0.22 : look < 2.5 ? 0.38 : 0.05;
    float f = look > 1.5 && look < 2.5 ? 0.35 : schlick(0.045, dot(-ray, n));
    col = alb * E * (look > 1.5 && look < 2.5 ? 0.6 : 1.0) + envAt(reflect(ray, n), rough) * f * gloss * ao;
  }
  col += uCyan * cascadeAt(vWP.xz).y * 1.4;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}`;

export const clutterMaterial = () => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...city } });

/** The roofs that get something on them: close enough to the flight, and not taken by a logo, a screen or a higher tower. */
export function rooftops(layout: CityLayout, near: number) {
  // A higher tower on the same spot is at most half a roof away: look in the squares around only.
  const cell = 40;
  const at = (x: number, z: number) => Math.floor(x / cell) * 1000 + Math.floor(z / cell);
  const squares = new Map<number, Tower[]>();
  for (const t of layout.towers) {
    const k = at(t.x, t.z);
    const list = squares.get(k);
    if (list) list.push(t);
    else squares.set(k, [t]);
  }
  const under = (t: Tower) => {
    for (const x of [-cell, 0, cell])
      for (const z of [-cell, 0, cell])
        if (squares.get(at(t.x + x, t.z + z))?.some((o) => o !== t && o.h > t.h + 1 && Math.abs(o.x - t.x) < t.w / 2 && Math.abs(o.z - t.z) < t.d / 2)) return true;
    return false;
  };
  const taken = (t: Tower) =>
    layout.partnerRoofs.some((r) => Math.abs(r.position.x - t.x) < 45 && Math.abs(r.position.z - t.z) < 45 && t.h === r.roofY) ||
    layout.screens.some((s) => s.kind === "partner" && s.roofY === t.h && Math.abs(s.position.x - t.x) < 5) ||
    under(t);
  return layout.towers.filter((t) => Math.min(t.w, t.d) > 8.5 && FLIGHT.some((p) => (p.x - t.x) * (p.x - t.x) + (p.y - t.h) * (p.y - t.h) + (p.z - t.z) * (p.z - t.z) < near * near) && !taken(t));
}

export function RoofClutter({ city: layout, quality }: { city: CityLayout; quality: Quality }) {
  const made = useMemo(() => {
    const light = quality.tier === "low" || quality.isMobile;
    const near = light ? 240 : 340;
    const roofs = rooftops(layout, near);
    const material = clutterMaterial();
    const root = new THREE.Group();
    root.name = "roof clutter";
    const shared: THREE.BufferGeometry[] = [];
    const all = ([[homes(), true], [offices(), false]] as const).flatMap(([kit, flats]) => {
      const base = kit.attributes();
      shared.push(base);
      const list = roofs
        .filter((t) => (t.style === 2 || t.style === 3) === flats)
        .flatMap((t) => {
          const nx = Math.max(1, Math.round(t.w / 25));
          const nz = Math.max(1, Math.round(t.d / 25));
          return Array.from({ length: nx * nz }, (_, i) => ({ ...t, y: t.h, h: 12, r: Math.max(t.w, t.d) / 2, cell: [((i % nx) + 0.5) * (t.w / nx) - t.w / 2, (Math.floor(i / nx) + 0.5) * (t.d / nz) - t.d / 2, t.w / nx, t.d / nz] }));
        });
      return chunks(base, list, { iAt: [4, (t) => [t.x, t.y, t.z, t.rot]], iRoof: [3, (t) => [t.w, t.d, t.seed]], iCell: [4, (t) => t.cell] }, material, kit.coarse);
    });
    for (const c of all) root.add(c.mesh);
    return { root, material, all, shared, near, light };
  }, [layout, quality.isMobile, quality.tier]);
  useEffect(
    () => () => {
      for (const c of made.all) c.mesh.geometry.dispose();
      for (const g of made.shared) g.dispose();
      made.material.dispose();
    },
    [made],
  );
  useEffect(() => castAll(made.root), [made]);
  useFrame(({ camera }) => {
    for (const c of made.all) c.look(camera.position, made.near + 60, made.light ? -1 : 130);
  });
  return <primitive object={made.root} />;
}
