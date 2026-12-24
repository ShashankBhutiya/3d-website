import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded } from "../../shared/three/random";
import { heavens } from "../live/heavens";
import { city, CITY_GLSL, HORIZON_GLSL } from "./light";
import { BOARD_GLSL, board } from "./screens/board";
import { castSun } from "./SunShadow";
import { BOULEVARD, GRID, HOME, PALACE, SPIRE } from "./world";

export const LAMP_GAP = GRID.step / 3;
/** Each street's lamps are cool or warm. */
export const LAMP_TINT_GLSL = /* glsl */ `vec3 lampTint(float street) { return h11(street * 7.7 + 3.0) < 0.66 ? vec3(0.80, 0.92, 1.08) : vec3(1.15, 0.66, 0.30); }`;
/** Where the grid of streets gives way to the unlit edge of town. */
const REACH = 1820;

/* ------------------------------------------------------------------ */
/* Wet asphalt, lamps, lane paint, shop light on the footpaths          */
/* ------------------------------------------------------------------ */
const groundFrag = /* glsl */ `
varying vec3 vWP;
${CITY_GLSL}
const float LAMP_GAP = ${LAMP_GAP.toFixed(4)};
${HORIZON_GLSL}
${BOARD_GLSL}
float lineAA(float d, float w, float px) { return (1.0 - smoothstep(w * 0.5, w * 0.5 + px, abs(d))) * min(1.0, w / px); }
${LAMP_TINT_GLSL}
// Lamps along one street. t: distance along it, c: distance from its centre line.
void lamps(float t, float c, float street, vec3 V, vec3 n, float rough, vec3 axisT, vec3 axisC, inout vec3 dif, inout vec3 spec) {
  float j0 = floor(t / LAMP_GAP);
  vec3 tint = lampTint(street);
  float a = rough * rough;
  for (float k = -1.0; k <= 1.0; k += 1.0) {
    float j = j0 + k;
    if (h12(vec2(j, street)) < 0.05) continue; // one in twenty is out
    float side = mod(j, 2.0) < 0.5 ? 7.0 : -7.0;
    vec3 L = axisT * ((j + 0.5) * LAMP_GAP - t) + axisC * (side - c) + vec3(0.0, 8.4, 0.0);
    float d2 = dot(L, L);
    L /= sqrt(d2);
    float cosL = max(dot(n, L), 0.0);
    float cone = smoothstep(0.35, 0.85, L.y);
    float e = 1500.0 * cone / d2;
    dif += tint * e * cosL;
    vec3 H = normalize(L + V);
    float nh = max(dot(n, H), 0.0);
    float dn = nh * nh * (a * a - 1.0) + 1.0;
    float D = a * a / (3.14159 * dn * dn);
    spec += tint * e * D * schlick(0.03, max(dot(L, H), 0.0)) * 0.25 * cosL / max(max(V.y, cosL), 0.12);
  }
}
// From afar a street is a string of lamps and two rivers of cars: white coming, red going.
// t, c as above; dir: the street's direction, near: how much of this is wanted.
vec3 river(float t, float c, float street, float px, vec3 axisT, float busy) {
  float j = floor(t / LAMP_GAP), side = mod(j, 2.0) < 0.5 ? 7.0 : -7.0;
  vec2 o = vec2(t - (j + 0.5) * LAMP_GAP, c - side);
  float r = max(0.5, px * 0.62), r2 = r * r;
  vec3 s = lampTint(street) * exp(-dot(o, o) / r2) * step(0.05, h12(vec2(j, street))) * 9.0 / (3.1416 * r2);
  float going = c > 0.0 ? 1.0 : -1.0;       // which way this side of the road drives
  vec3 to = cameraPosition - vWP;
  float facing = dot(axisT * going, normalize(vec3(to.x, 0.0, to.z) + 1e-4));
  for (float lane = 0.0; lane < 2.0; lane++) {
    float at = t - going * uTime * (9.0 + 3.0 * lane), k = floor(at / 15.0);
    float h = h12(vec2(k, street * 3.0 + lane + going * 0.5 + 7.0));
    vec2 q = vec2(at - (k + 0.2 + 0.6 * fract(h * 37.0)) * 15.0, abs(c) - 2.2 - lane * 2.9);
    vec3 col = facing > 0.0 ? vec3(1.0, 0.96, 0.88) * 11.0 : vec3(1.0, 0.075, 0.045) * 6.0;
    s += col * (0.25 + 0.75 * abs(facing)) * exp(-dot(q, q) / r2) * step(h, busy) / (3.1416 * r2);
  }
  return s;
}
void main() {
  vec3 ray = vWP - cameraPosition;
  float range = length(ray);
  ray /= range;
  vec2 fw = max(fwidth(vWP.xz) * uFine, vec2(1e-3));
  float px = max(fw.x, fw.y);
  vec2 p = vWP.xz;
  vec2 s = floor(p / 80.0 + 0.5);
  vec2 c = p - s * 80.0;
  vec2 a = abs(c);
  bool sx = a.x < 11.0, sz = a.y < 11.0;
  bool cross = sx && sz;
  float reach = 1.0 - smoothstep(${(REACH - 160).toFixed(1)}, ${REACH.toFixed(1)}, length(p - vec2(0.0, -1150.0)));
  float behind = 1.0 - smoothstep(560.0, 760.0, length(p - vec2(0.0, 22.0)));
  float town = max(reach * step(p.y, 260.0), behind);

  vec4 cc = texture(uConcrete, p / 7.3);
  vec4 gr = texture(uGrime, p / 47.0);
  float road = (sx ? step(a.x, 7.2) : 0.0);
  road = max(road, sz ? step(a.y, 7.2) : 0.0);
  float across = sx ? c.x : c.y, along = sx ? p.y : p.x, toCross = sx ? a.y : a.x;
  float street = sx ? s.x + 100.0 : s.y + 300.0;

  vec3 alb = mix(vec3(0.115, 0.108, 0.105), vec3(0.052, 0.054, 0.060), road) * (0.6 + 0.75 * cc.g);
  float soft = clamp(px * 0.35, 0.0, 1.0);
  // Paint: dashed centre, edge lines, crossings; worn where wheels pass
  float worn = 0.45 + 0.55 * smoothstep(0.35, 0.65, gr.g);
  if (road > 0.5 && !cross) {
    float dash = mix(step(fract(along / 7.5), 0.42), 0.42, soft);
    float paint = lineAA(across, 0.16, px) * dash + lineAA(abs(across) - 6.6, 0.12, px);
    float zeb = step(11.8, toCross) * step(toCross, 15.2) * step(abs(across), 6.6) * mix(step(fract(across / 1.05), 0.5), 0.5, clamp(px, 0.0, 1.0));
    alb = mix(alb, vec3(0.52, 0.51, 0.48), clamp(paint + zeb, 0.0, 1.0) * worn);
  }
  // Water: deepest along the kerbs and in the wheel ruts' low spots
  float gutter = road > 0.5 ? smoothstep(5.6, 7.1, abs(across)) * 0.22 : 0.0;
  float lie = gr.a + (cc.r - 0.5) * 0.12 + gutter - (1.0 - uWet) * 0.34;
  float wet = mix(smoothstep(0.30, 0.56, lie), 0.75 * uWet, soft);
  float pool = mix(smoothstep(0.60, 0.66, lie), 0.16 * uWet * uWet, soft);
  alb *= (1.0 - 0.45 * wet) * mix(1.75, 1.0, uWet);
  float rough = mix(mix(0.62, 0.30, wet), 0.09, pool);
  vec3 n = normalize(vec3((cc.r - 0.5) * 0.10 * (1.0 - pool) * (1.0 - soft), 1.0, (cc.b - 0.5) * 0.10 * (1.0 - pool) * (1.0 - soft)));
  vec3 V = -ray;

  vec3 dif = vec3(0.0), spec = vec3(0.0);
  vec3 X = vec3(1.0, 0.0, 0.0), Z = vec3(0.0, 0.0, 1.0);
  if (px < 9.0) {
    if (sx) lamps(p.y, c.x, s.x + 100.0, V, n, rough, Z, X, dif, spec);
    if (sz) lamps(p.x, c.y, s.y + 300.0, V, n, rough, X, Z, dif, spec);
  } else if (sx || sz) dif += lampTint(street) * 7.0;
  // Shopfronts light the footpaths and spill across the road.
  if (sx || sz) {
    float edge = min(sx ? 11.0 - a.x : 99.0, sz ? 11.0 - a.y : 99.0);
    dif += streetTint(p) * (3.2 * exp(-max(edge, 0.0) / 2.6) + 0.55);
  } else dif += streetTint(p) * 0.35 * step(0.5, h12(floor(p / 6.0)));
  dif *= uGlow; spec *= uGlow;
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 col = alb * (dif / 3.14159 + cityLamps(vWP, up) * 0.6 + dayLight(vWP, up)) + spec;
  vec3 R = reflect(ray, n);
  R.y = abs(R.y);
  vec3 seen = envAt(R, rough * 0.9);
  seen /= 1.0 + 0.25 * max(seen.r, max(seen.g, seen.b));
  // The picture of the city was taken on the rooftop: streets away from it, only its colours still hold.
  float away = smoothstep(70.0, 220.0, length(p - vec2(${HOME.center.x.toFixed(1)}, ${HOME.center.z.toFixed(1)})));
  if (away > 0.0) seen = mix(seen, (envAt(R, 0.75) * 0.55 + streetTint(p + R.xz * 30.0) * 0.05 * uGlow) * (0.35 + 0.65 * smoothstep(0.1, 0.8, R.y)), away * 0.85);
  // On the boulevard the road looks up between house fronts, not at the open skyline: it mirrors their screens instead.
  float canyon = (1.0 - smoothstep(24.0, 34.0, abs(p.x - ${BOULEVARD.x.toFixed(1)}))) * step(p.y, ${(BOULEVARD.z0 + 40).toFixed(1)}) * step(${BOULEVARD.z1.toFixed(1)}, p.y);
  if (canyon > 0.0) {
    seen = mix(seen, mix(uAirLow * 1.6 + streetTint(p + R.xz * 40.0) * 0.10 * uGlow, seen, smoothstep(0.4, 0.9, R.y)), canyon);
    float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 7.13));
    seen += screensIn(vWP, R, rough, j) * canyon;
  }
  col += seen * schlick(0.028, V.y) * mix(0.35, 1.0, wet);

  float afar = smoothstep(0.22, 0.6, px) * town * uGlow;
  if (afar > 0.0 && road > 0.5 && px < 14.0) {
    if (sx) col += river(p.y, c.x, s.x + 100.0, px, Z, abs(s.x) < 0.5 ? 0.75 : 0.18 + 0.4 * h11(s.x + 40.0)) * afar;
    if (sz) col += river(p.x, c.y, s.y + 300.0, px, X, 0.18 + 0.4 * h11(s.y + 90.0)) * afar;
  }

  // Past the towers: the plain, sprinkled with villages and highway lamps.
  if (town < 0.999) {
    vec3 far = vec3(0.0);
    vec3 land = vec3(0.0);
    if (uNight < 0.999) {
      // By day: fields, wheat and bare black soil, trees along their edges
      vec2 q = p / 150.0 + (vec2(vnoise(p * 0.0031), vnoise(p * 0.0031 + 57.0)) - 0.5) * 2.2;
      float tone = h12(floor(q) + 3.0);
      vec2 f = abs(fract(q) - 0.5);
      land = mix(vec3(0.150, 0.112, 0.074), tone < 0.62 ? vec3(0.070, 0.098, 0.034) : vec3(0.225, 0.180, 0.095), step(0.34, tone));
      land *= (0.75 + 0.5 * vnoise(p * 0.02)) * (1.0 - 0.45 * smoothstep(0.46, 0.49, max(f.x, f.y)));
      // The outskirts, too small to make out one by one
      land = mix(land, vec3(0.19, 0.175, 0.16), 0.75 * smoothstep(0.5, 0.75, vnoise(p * 0.0021 + 3.0) * 0.6 + vnoise(p * 0.0075 + 40.0) * 0.5));
      land *= dayLight(vWP, up);
    }
    for (float i = 0.0; i < 2.0; i++) {
      float cs = 41.0 + i * 78.0;
      vec2 q = p / cs + i * 13.7;
      // Nothing out here was laid out on a grid: bend it.
      q += (vec2(vnoise(q * 0.27), vnoise(q * 0.27 + 57.0)) - 0.5) * 3.0 + (vec2(vnoise(q * 0.9 + 9.0), vnoise(q * 0.9 + 81.0)) - 0.5) * 1.1;
      vec2 id = floor(q);
      vec2 o = (fract(q) - 0.10 - h22(id + 5.0) * 0.80) * cs;
      float r = max(1.1, px * 0.75);
      float near = smoothstep(0.50, 0.86, vnoise(p * 0.0021 * (1.0 + i) + 3.0) * 0.6 + vnoise(p * 0.0075 + 40.0) * 0.5);
      float odds = 0.04 + near * 0.40;
      float lit = step(1.0 - odds, h12(id)) * near;
      vec3 tone = h12(id + 9.0) < 0.62 ? vec3(1.15, 0.70, 0.36) : vec3(0.75, 0.90, 1.1);
      // Once a pixel covers a good part of a cell the lamps melt into their average glow.
      float melted = smoothstep(0.10, 0.24, px / cs);
      vec3 dots = tone * lit * exp(-dot(o, o) / (r * r)) * (1.21 / (r * r)) * 30.0 * (0.12 + 1.3 * pow(h12(id + 21.0), 2.5));
      far += mix(dots, vec3(1.0, 0.77, 0.64) * near * odds * 56.0 / (cs * cs), melted);
    }
    col = mix(far * uGlow + vec3(0.010, 0.009, 0.020) * uNight + land, col, town);
  }
  vec2 wave = cascadeAt(p);
  col += uCyan * wave.y * 2.4 + uCyan * wave.x * 0.02;
  float melt = smoothstep(1300.0, 3900.0, range);
  col = mix(col, horizonAt(ray), melt);
  col = airInline(col, vWP, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
}
`;

/* ------------------------------------------------------------------ */
/* Traffic: small cars, autos and buses, moved on the graphics card     */
/* ------------------------------------------------------------------ */
const carVert = /* glsl */ `
attribute vec4 aLane;  // x: street coordinate, y: axis (0 along z, 1 along x), z: speed (signed), w: start
attribute vec4 aLook;  // rgb paint, w: length scale
attribute float aPart; // 0 body, 1 glass, 2 head lamp, 3 tail lamp, 4 light on the road
uniform float uTime;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vPaint;
varying vec2 vPool;
flat varying float vPart;
void main() {
  float dir = sign(aLane.z);
  vec3 p = position;
  p.z *= aLook.w;
  // Models face +z; turn them the way they drive.
  vec3 q = vec3(p.x * dir, p.y, p.z * dir);
  vec3 n = vec3(normal.x * dir, normal.y, normal.z * dir);
  bool parked = abs(aLane.z) < 0.01;
  float side = parked ? 6.0 * -dir : 3.1 * -dir + (fract(aLane.w * 7.13) - 0.5) * 2.4;
  float span = 3000.0;
  float t = mod(aLane.w * span + uTime * aLane.z, span) - 2560.0;
  vec3 wp;
  if (aLane.y < 0.5) { wp = vec3(aLane.x + side * 1.0 + q.x, q.y, t + q.z); }
  else { wp = vec3(t + 1060.0 + q.z, q.y, aLane.x - side + q.x); n = vec3(n.z, n.y, n.x); }
  vWP = wp; vN = n; vPaint = aLook.rgb; vPart = parked && aPart > 1.5 ? 0.0 : aPart; vPool = p.xz;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  // Parked: lights off, and not on a crossing
  float block = abs(fract((aLane.y < 0.5 ? wp.z : wp.x) / 80.0) - 0.5);
  if (parked && (aPart > 3.5 || block > 0.33)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  // No driving across Rajwada's square
  if (aLane.y > 0.5 && abs(aLane.x + 400.0) < 1.0 && abs(t + 1060.0 - ${PALACE.x.toFixed(1)}) < 33.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;
const carFrag = /* glsl */ `
varying vec3 vWP;
varying vec3 vN;
varying vec3 vPaint;
varying vec2 vPool;
flat varying float vPart;
${CITY_GLSL}
void main() {
  if (length(vWP.xz - vec2(0.0, -1150.0)) > ${(REACH - 60).toFixed(1)}) discard;
  vec3 col;
  float alpha = 1.0;
  if (vPart > 3.5) {
    // Two overlapping beams on wet road
    vec2 q = vec2(abs(vPool.x) - 0.55, vPool.y - 2.2);
    float w = 0.55 + max(q.y, 0.0) * 0.16;
    alpha = exp(-q.x * q.x / (w * w)) * smoothstep(0.0, 1.6, q.y) * exp(-q.y * 0.16);
    col = vec3(0.95, 0.97, 1.05) * 0.85 * alpha;
    gl_FragColor = vec4(airInline(col, vWP, cameraPosition) * uGlow, 0.0);
    return;
  }
  vec3 n = normalize(vN);
  vec3 ray = normalize(vWP - cameraPosition);
  if (vPart > 2.5) col = vec3(2.6, 0.10, 0.07) * 3.2;
  else if (vPart > 1.5) col = vec3(1.0, 0.98, 0.92) * 15.0;
  else {
    vec3 alb = vPart > 0.5 ? vec3(0.02) : vPaint;
    vec3 irr = cityIrradiance(vWP + vec3(0.0, 1.0, 0.0), n) + vec3(0.9, 0.95, 1.05) * max(n.y, 0.0) * 0.9 * uGlow;
    col = alb * irr + envAt(reflect(ray, n), 0.12) * schlick(0.05, dot(-ray, n)) * 0.9;
  }
  gl_FragColor = vec4(airInline(col * mix(1.0, uGlow, step(1.5, vPart)), vWP, cameraPosition), 1.0);
}
`;

/** A box with a part number, for the tiny vehicles. `faces`: which sides exist (+x −x +y −y +z −z). */
function part(w: number, h: number, d: number, x: number, y: number, z: number, id: number, faces = "110011") {
  const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  g.setIndex(Array.from(g.index!.array).filter((_, i) => faces[Math.floor(i / 6)] === "1"));
  g.deleteAttribute("uv");
  g.setAttribute("aPart", new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count).fill(id), 1));
  return g;
}
function roadGlow() {
  const g = new THREE.PlaneGeometry(6, 17).rotateX(-Math.PI / 2).translate(0, 0.06, 10.4);
  g.deleteAttribute("uv");
  g.setAttribute("aPart", new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count).fill(4), 1));
  return g;
}
const lampsFor = (hw: number, y: number, zf: number, zr: number) => [
  part(0.34, 0.16, 0.06, hw, y, zf, 2, "000010"),
  part(0.34, 0.16, 0.06, -hw, y, zf, 2, "000010"),
  part(0.3, 0.16, 0.06, hw, y + 0.06, zr, 3, "000001"),
  part(0.3, 0.16, 0.06, -hw, y + 0.06, zr, 3, "000001"),
];
const carShape = () => mergeGeometries([part(1.72, 0.62, 4.0, 0, 0.62, 0, 0, "111011"), part(1.5, 0.52, 2.0, 0, 1.16, -0.2, 1), part(1.42, 0.06, 1.8, 0, 1.44, -0.2, 0, "001000"), ...lampsFor(0.62, 0.68, 2.02, -2.02)]);
const autoShape = () => mergeGeometries([part(1.26, 0.7, 2.4, 0, 0.72, 0, 0), part(1.2, 0.6, 1.9, 0, 1.36, -0.15, 1), part(1.3, 0.1, 2.2, 0, 1.7, -0.15, 0, "111011"), part(0.24, 0.24, 0.06, 0, 0.85, 1.22, 2, "000010"), part(0.16, 0.12, 0.06, 0.45, 0.6, -1.22, 3, "000001"), part(0.16, 0.12, 0.06, -0.45, 0.6, -1.22, 3, "000001")]);

function trafficMesh(shape: THREE.BufferGeometry, count: number, seed: number, paint: (r: () => number) => [number, number, number, number], mat: THREE.ShaderMaterial) {
  const r = seeded(seed);
  const g = new THREE.InstancedBufferGeometry();
  g.index = shape.index;
  for (const k of ["position", "normal", "aPart"]) g.setAttribute(k, shape.getAttribute(k));
  const lane = new Float32Array(count * 4);
  const look = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const along = r() < 0.62 ? 0 : 1;
    // Busier near the middle of town; the street in front of the rooftop is the busiest of all.
    const k = Math.round((r() + r() + r() - 1.5) * 13);
    const street = along === 0 ? (r() < 0.16 ? 0 : k) * GRID.step : Math.round(-1 - r() * 27) * GRID.step;
    // One in three stands at the kerb
    const parked = i % 3 === 0;
    const dir = r() < 0.5 ? -1 : 1;
    const pace = 7 + r() * 8;
    lane.set([street, along, parked ? dir * 1e-4 : dir * pace, r()], i * 4);
    look.set(paint(r), i * 4);
  }
  g.setAttribute("aLane", new THREE.InstancedBufferAttribute(lane, 4));
  g.setAttribute("aLook", new THREE.InstancedBufferAttribute(look, 4));
  g.instanceCount = count;
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false;
  return m;
}

/* ------------------------------------------------------------------ */
/* Lamp posts near the camera's path                                    */
/* ------------------------------------------------------------------ */
function lampPosts(limit: number) {
  const pole = new THREE.CylinderGeometry(0.07, 0.11, 8.6, 5, 1, true).translate(0, 4.3, 0);
  const arm = new THREE.BoxGeometry(1.7, 0.09, 0.09).translate(0.8, 8.55, 0);
  const head = new THREE.BoxGeometry(0.75, 0.08, 0.26).translate(1.65, 8.5, 0);
  const tag = (g: THREE.BufferGeometry, id: number) => {
    const n = g.index ? g.toNonIndexed() : g;
    n.deleteAttribute("uv");
    n.setAttribute("aPart", new THREE.BufferAttribute(new Float32Array(n.getAttribute("position").count).fill(id), 1));
    return n;
  };
  const shape = mergeGeometries([tag(pole, 0), tag(arm, 0), tag(head, 1)]);
  const at: THREE.Matrix4[] = [];
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const up = new THREE.Vector3(0, 1, 0);
  for (let s = -12; s <= 12; s++)
    for (let j = -36; j <= 6; j++) {
      const t = (j + 0.5) * LAMP_GAP;
      const side = ((j % 2) + 2) % 2 < 0.5 ? 1 : -1;
      const spots: [number, number, number][] = [
        [s * GRID.step + side * 8.65, t, side > 0 ? Math.PI : 0],
        [t, s * GRID.step - 400 + side * 8.65, side > 0 ? Math.PI / 2 : -Math.PI / 2],
      ];
      for (const [x, z, ry] of spots) {
        const inPlaza = Math.hypot(x - SPIRE.center.x, z - SPIRE.center.z) < 150;
        const underHome = Math.abs(x - HOME.center.x) < 24 && Math.abs(z - HOME.center.z) < 24;
        const inSquare = Math.abs(x - PALACE.x) < 30 && z < PALACE.front.z + 98 && z > PALACE.front.z - 2;
        if (inPlaza || underHome || inSquare || at.length >= limit || Math.hypot(x - 120, z + 260) > 620) continue;
        at.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(up, ry), one));
      }
    }
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...city },
    vertexShader: /* glsl */ `
      attribute float aPart; varying vec3 vWP; varying vec3 vN; flat varying float vPart;
      void main() { vec4 w = instanceMatrix * vec4(position, 1.0); vWP = w.xyz; vN = mat3(instanceMatrix) * normal; vPart = aPart; gl_Position = projectionMatrix * viewMatrix * w; }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vWP; varying vec3 vN; flat varying float vPart;
      ${CITY_GLSL}
      void main() {
        vec3 col = vec3(0.10) * cityIrradiance(vWP, normalize(vN)) + vec3(0.86, 0.95, 1.05) * 16.0 * uGlow * step(0.5, vPart);
        gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
      }
    `,
  });
  const mesh = new THREE.InstancedMesh(shape, mat, at.length);
  at.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.frustumCulled = false;
  return mesh;
}

/** The whole plain, with a hole where Rajwada's own paved square lies. */
function plainWithSquare() {
  const s = { x0: PALACE.x - 29, x1: PALACE.x + 29, z0: PALACE.front.z, z1: PALACE.front.z + 97 };
  const [X0, X1, Z0, Z1] = [-6500, 6500, -7400, 5600];
  const pos: number[] = [];
  for (const [x0, x1, z0, z1] of [[X0, X1, Z0, s.z0], [X0, X1, s.z1, Z1], [X0, s.x0, s.z0, s.z1], [s.x1, X1, s.z0, s.z1]]) pos.push(x0, 0, z1, x1, 0, z1, x1, 0, z0, x0, 0, z1, x1, 0, z0, x0, 0, z0);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(pos.map((_, i) => (i % 3 === 1 ? 1 : 0))), 3));
  return g;
}

export const groundMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { ...city, ...board },
    vertexShader: /* glsl */ `varying vec3 vWP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: groundFrag,
  });

export const carMaterial = () => new THREE.ShaderMaterial({ uniforms: { ...city }, vertexShader: carVert, fragmentShader: carFrag, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });

export function Streets({ density }: { density: number }) {
  const { group, vehicles, moving, posts, dispose } = useMemo(() => {
    const group = new THREE.Group();
    const ground = new THREE.Mesh(plainWithSquare(), groundMaterial());
    ground.renderOrder = 5; // after the buildings hide most of it
    const carMat = carMaterial();
    const paints: [number, number, number][] = [
      [0.62, 0.62, 0.62],
      [0.4, 0.42, 0.45],
      [0.07, 0.07, 0.08],
      [0.35, 0.04, 0.04],
      [0.05, 0.1, 0.22],
    ];
    const pools = mergeGeometries([carShape(), roadGlow()]);
    const cars = trafficMesh(pools, Math.round(1500 * density), 41, (r) => [...paints[Math.floor(Math.pow(r(), 1.5) * 5)], 0.92 + r() * 0.22] as [number, number, number, number], carMat);
    const autos = trafficMesh(mergeGeometries([autoShape(), roadGlow()]), Math.round(420 * density), 57, () => [0.62, 0.42, 0.03, 1], carMat);
    const posts = lampPosts(Math.round(900 * density));
    cars.renderOrder = autos.renderOrder = 6;
    group.add(ground, cars, autos, posts);
    group.name = "streets";
    const vehicles = [cars, autos].map((m) => ({ g: m.geometry as THREE.InstancedBufferGeometry, all: (m.geometry as THREE.InstancedBufferGeometry).instanceCount }));
    return {
      group,
      vehicles,
      moving: [cars, autos],
      posts,
      dispose: () => {
        for (const m of [ground, cars, autos, posts]) {
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        }
      },
    };
  }, [density]);
  useEffect(() => dispose, [dispose]);
  useEffect(() => {
    // Their lamps' light on the road is part of the shape, but throws no shadow
    const away = [castSun(posts, { where: "near" }), ...moving.map((m) => castSun(m, { where: "near", fragment: "flat varying float vPart; void main() { if (vPart > 1.5) discard; gl_FragColor = vec4(1.0); }" }))];
    return () => away.forEach((f) => f());
  }, [moving, posts]);
  // The small hours are quiet
  useFrame(() => {
    for (const v of vehicles) v.g.instanceCount = Math.round(v.all * (0.3 + 0.7 * heavens.bustle));
  });
  return <primitive object={group} />;
}
