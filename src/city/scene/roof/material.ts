import * as THREE from "three";
import { mirror } from "../fx/Film";
import { city, CITY_GLSL } from "../light";
import type { Lamp } from "./plan";

/** Shared by the roof, the person and the ride: who stands where (for contact shadows), and the drizzle. */
export const near = {
  uBody: { value: new THREE.Vector4(0, -999, 0, 0) },
  uRide: { value: new THREE.Vector4(0, -999, 0, 0) },
  uDrizzle: { value: 1 },
  uBaked: { value: 0 },
};

const LAMPS = 12;
/** The strongest lamps, for highlights (their matte light is baked). */
export const lampUniforms = {
  uLampAt: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -999, 0, 0.05)) },
  uLampPower: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3()) },
};

/** The lamps at the place the camera is at. Each place hands in its own once; the roof's are the first. */
const sets = new Map<string, Lamp[]>();
let worn = "";
export function wearLamps(place: string, lamps?: Lamp[]) {
  if (lamps) sets.set(place, lamps);
  if (worn === place || !sets.has(place)) return;
  worn = place;
  const list = sets.get(place)!;
  lampUniforms.uLampAt.value.forEach((v, i) => {
    const l = list[i];
    if (l) v.set(l.at[0], l.at[1], l.at[2], l.r);
    else v.set(0, -999, 0, 0.05);
    lampUniforms.uLampPower.value[i].set(...(l?.power ?? [0, 0, 0]));
  });
}

export const LAMP_GLSL = /* glsl */ `
#ifndef LAMPS_USED
#define LAMPS_USED ${LAMPS}
#endif
uniform vec4 uLampAt[${LAMPS}];
uniform vec3 uLampPower[${LAMPS}];
uniform vec4 uBody;
uniform vec4 uRide;
// Matte light and highlight from the bulbs. B and open_ describe the cone a point can see out through (self-shadow).
void bulbsOpen(vec3 p, vec3 n, vec3 V, float rough, float f0, vec3 B, float open_, out vec3 dif, out vec3 spec) {
  dif = vec3(0.0); spec = vec3(0.0);
  float a = max(rough * rough, 0.004);
  float rimCos = sqrt(max(0.0, 1.0 - open_));
  for (int i = 0; i < LAMPS_USED; i++) {
    vec3 L = uLampAt[i].xyz - p;
    float d2 = dot(L, L);
    if (d2 > 260.0) continue;
    L /= sqrt(d2);
    float c = max(dot(n, L), 0.0);
    vec3 e = uLampPower[i] / (d2 + 0.02) * c;
    if (open_ < 0.995) e *= smoothstep(rimCos - 0.34, rimCos + 0.16, dot(B, L));
    dif += e;
    vec3 H = normalize(L + V);
    float nh = max(dot(n, H), 0.0);
    float aw = min(1.0, a + uLampAt[i].w * 0.5 / sqrt(d2));
    float dn = nh * nh * (a * a - 1.0) + 1.0;
    spec += e * (a * a / (dn * dn)) * (a * a) / (aw * aw) * schlick(f0, max(dot(L, H), 0.0)) * 0.25 / max(max(V.y, dot(n, V)), 0.15);
  }
}
void bulbs(vec3 p, vec3 n, vec3 V, float rough, float f0, out vec3 dif, out vec3 spec) { bulbsOpen(p, n, V, rough, f0, n, 1.0, dif, spec); }
// Soft shadow of an upright shape (after Inigo Quilez).
float standShadow(vec3 ro, vec3 rd, vec3 a, vec3 b, float r, float k) {
  vec3 ba = b - a, oa = ro - a;
  float oad = dot(oa, rd), dba = dot(rd, ba), baba = dot(ba, ba), oaba = dot(oa, ba);
  vec2 th = vec2(-oad * baba + dba * oaba, oaba - oad * dba) / max(baba - dba * dba, 1e-3);
  th.x = max(th.x, 1e-3); th.y = clamp(th.y, 0.0, 1.0);
  float d = length(a + ba * th.y - ro - rd * th.x) - r;
  float s = clamp(k * d / th.x + 0.5, 0.0, 1.0);
  return s * s * (3.0 - 2.0 * s);
}
`;

const vert = /* glsl */ `
attribute vec4 aCol;
attribute vec3 aLook;
attribute vec2 aUv;
attribute vec4 aLight;
attribute vec4 aDir;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vE;
varying vec3 vD;
varying vec2 vU;
varying float vOpen;
flat varying vec3 vLook;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vCol = aCol.rgb * aCol.rgb;
  vE = aLight.rgb * exp2(aLight.a * 255.0 - 128.0);
  vD = mat3(modelMatrix) * aDir.xyz;
  vOpen = aDir.w;
  vU = aUv;
  vLook = aLook;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const frag = /* glsl */ `
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vE;
varying vec3 vD;
varying vec2 vU;
varying float vOpen;
flat varying vec3 vLook;
uniform float uBaked;
uniform float uMoving; // 1: carries its own baked light along; vOpen is how open each spot is
uniform float uDrizzle;
uniform sampler2D tMirror;
uniform mat4 uMirrorMat;
uniform float uMirrorOn;
${CITY_GLSL}
${LAMP_GLSL}
float is(float id) { return 1.0 - step(0.5, abs(vLook.x - id)); }
// Rings where the last drops land.
vec2 ripples(vec2 p) {
  vec2 n = vec2(0.0);
  for (float l = 0.0; l < 2.0; l++) {
    float cs = 0.42 + l * 0.23;
    vec2 q = p / cs + l * 7.3;
    vec2 id = floor(q);
    float r = h12(id + l * 31.0);
    float t = uTime * (0.55 + 0.3 * r) + r * 9.0;
    float k = floor(t); t = fract(t);
    if (h12(id + k * 1.7) > 0.45 * uDrizzle) continue;
    vec2 o = (fract(q) - 0.25 - 0.5 * h22(id + k * 3.1)) * cs;
    float d = length(o);
    float x = (d - t * 0.24) * 130.0;
    n += o / max(d, 1e-3) * sin(x) * exp(-x * x * 0.05) * (1.0 - t) * (1.0 - t);
  }
  return n;
}
#ifdef GLASSY
// Real panes: only what they reflect, laid over what is behind them.
void main() {
  vec3 ray = normalize(vWP - cameraPosition), V = -ray, n = normalize(vN);
  if (dot(n, V) < 0.0) n = -n;
  float fr = schlick(0.05, dot(n, V));
  vec3 R = reflect(ray, n), bd, bs;
  bulbs(vWP, n, V, 0.05, 0.05, bd, bs);
  float drops = smoothstep(0.62, 0.66, vnoise(vU * 60.0)) * 0.35;
  vec3 col = envAt(R, 0.10 + drops * 0.6) * (fr + drops * 0.12) + bs * uGlow + cityIrradiance(vWP, n) * 0.012;
  float a = clamp(fr + 0.10 + drops * 0.2, 0.0, 1.0);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), a);
}
#elif defined(DECK)
void main() {
  vec3 ray = vWP - cameraPosition;
  float range = length(ray);
  ray /= range;
  vec3 V = -ray;
  vec2 p = vWP.xz;
  float px = range * 0.0009 / max(V.y, 0.05);
  float soft = clamp(px * 6.0, 0.0, 1.0);
  vec4 c1 = texture(uConcrete, p / 4.1);
  vec4 c2 = texture(uConcrete, p.yx / 1.37 + 0.37);
  vec4 g1 = texture(uGrime, p / 13.0 + 0.21);
  vec4 g2 = texture(uGrime, p / 5.3 + 0.63);
  float h = (c1.r - 0.5) * 0.9 + (c2.r - 0.5) * 0.45;
  // The deck falls a little towards the drain by the left wall; low spots hold water.
  float lie = g1.a * 0.72 + g2.a * 0.28 - h * 0.17;
  float edge = min(min(vWP.x + 17.0, 17.0 - vWP.x), vWP.z - 1.7);
  lie += 0.055 * exp(-max(edge, 0.0) * 1.1) + 0.012 - (1.0 - uWet) * 0.17;
  float wet = smoothstep(0.35, 0.50, lie);
  float pool = smoothstep(0.505, 0.530, lie);
  float rim = smoothstep(0.482, 0.507, lie) * (1.0 - pool);
  vec3 alb = vCol * (0.62 + 0.75 * c1.g) * (0.72 + 0.55 * c2.g) * (0.80 + 0.4 * g1.g);
  // Pale limewash worn through to cement; dark cracks; a tar repair
  alb = mix(alb, alb * vec3(1.5, 1.48, 1.40), smoothstep(0.52, 0.66, g2.g) * 0.55 * (1.0 - wet));
  alb *= 1.0 - 0.72 * max(c1.a, 0.4 * c2.a);
  alb *= 1.0 - 0.52 * wet;
  alb *= 1.0 - 0.25 * pool;
  // Relief from the height map
  float e = 0.03;
  vec2 bump = vec2(texture(uConcrete, (p + vec2(e, 0.0)) / 4.1).r, texture(uConcrete, (p + vec2(0.0, e)) / 4.1).r) - c1.r;
  bump *= 1.1 * (1.0 - soft) * (1.0 - pool);
  vec2 rip = vec2(0.0);
  if (pool > 0.02) rip = ripples(p) * 0.055 * pool;
  vec3 n = normalize(vec3(-bump.x, 1.0, -bump.y));

  vec3 E;
  vec3 dir = vD;
  float dl = length(dir);
  vec3 bd, bs;
  float rough = mix(mix(0.62, 0.30, wet), 0.045, pool);
  bulbs(vWP, n, V, rough, 0.025, bd, bs);
  if (uBaked > 0.5) {
    E = vE;
    if (dl > 0.01) { vec3 L = dir / dl; E *= mix(1.0, clamp(max(dot(n, L), 0.0) / max(L.y, 0.12), 0.25, 2.4), dl); }
  } else E = cityLamps(vWP, n) + bd;
  E *= mix(0.3 * uNight, 1.0, uGlow);
  // The person: contact shadow at the feet, and a long soft one away from the light behind them.
  float sh = 1.0, spOcc = 1.0;
  if (uBody.w > 0.5) {
    vec2 q = p - uBody.xz;
    float r2 = dot(q, q);
    sh *= 1.0 - 0.62 * exp(-r2 * 9.0);
    vec3 L = dl > 0.02 ? normalize(vec3(dir.x, max(dir.y, 0.25), dir.z)) : vec3(0.3, 0.8, 0.5);
    sh *= mix(1.0, standShadow(vWP, L, uBody.xyz + vec3(0.0, 0.2, 0.0), uBody.xyz + vec3(0.0, 1.55, 0.0), 0.17, 2.2), 0.62);
  }
  E *= sh;
  vec3 day = skyLight(vWP, n) * (1.0 - 0.45 * exp(-max(edge, 0.0) * 1.3)) + keyLight(vWP, n);
  if (uBody.w > 0.5) { vec2 q = p - uBody.xz; day *= 1.0 - 0.45 * exp(-dot(q, q) * 11.0); }
  E += day;

  vec3 col = alb * E;
  // Reflection: the real city, upside down. Sharp in the pools, smeared where it is only damp.
  float fr = schlick(0.022, dot(n, V));
  vec3 R = reflect(ray, normalize(vec3(-bump.x * 0.4 + rip.x, 1.0, -bump.y * 0.4 + rip.y)));
  vec3 refl;
  if (uMirrorOn > 0.5) {
    vec4 q = uMirrorMat * vec4(vWP, 1.0);
    vec2 uv = q.xy / q.w;
    vec2 push = vec2(R.x - ray.x, 0.0);
    vec2 w = (rip * 0.20 - bump * vec2(0.05, 0.16)) * mix(1.0, 0.35, soft);
    float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 7.13));
    float spread = mix(mix(0.105, 0.040, wet), 0.0, pool);
    refl = vec3(0.0);
    for (float i = 0.0; i < 4.0; i++) {
      float t = (i + j) / 4.0 - 0.5;
      vec2 o = vec2(t * 0.16 * (mod(i, 2.0) * 2.0 - 1.0), t) * spread;
      refl += textureLod(tMirror, clamp(uv + w + o, vec2(0.002), vec2(0.998)), mix(mix(3.4, 2.2, wet), 0.0, pool)).rgb;
    }
    refl *= 0.25;
  } else refl = envAt(vec3(R.x, abs(R.y), R.z), rough);
  float shine = mix(mix(0.16, 0.62, wet), 1.0, pool) * (1.0 + 0.5 * rim);
  col += refl * fr * shine + bs * mix(0.5, 1.0, wet) * sh * uGlow;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
#else
void main() {
  vec3 ray = vWP - cameraPosition;
  float range = length(ray);
  ray /= range;
  vec3 V = -ray;
  vec3 N = normalize(vN);
  vec3 n = N;
#ifdef PLAIN
  {
    // In the puddles: colour, light and lamps are enough.
    vec3 lit = uMoving > 0.5 ? cityLamps(vWP, N) * vOpen * vOpen + vE * uBaked : uBaked > 0.5 ? vE : cityLamps(vWP, N);
    vec3 day = dayLight(vWP, N) * (uMoving > 0.5 ? vOpen * vOpen : 0.75);
    vec3 shine = is(8.0) * vCol * vLook.z * 0.8 + is(18.0) * vec3(0.16, 0.26, 0.34) * vLook.z;
    gl_FragColor = vec4(airInline(vCol * (lit * mix(0.3 * uNight, 1.0, uGlow) + day) + shine * mix(0.15, 1.0, uGlow), vWP, cameraPosition), 1.0);
  }
#else
  float seed = vLook.y;
  vec2 dUx = dFdx(vU), dUy = dFdy(vU);
  float px = max(abs(dUx.x) + abs(dUy.x), abs(dUx.y) + abs(dUy.y));
  float soft = clamp(px * 9.0, 0.0, 1.0);
  vec3 alb = vCol;
  float rough = 0.6, f0 = 0.04, metal = 0.0, gloss = 1.0, through = 0.0;
  vec3 glow = vec3(0.0);
  vec4 cc = texture(uConcrete, vU / 1.9 + seed * 7.0);
  vec4 gr = texture(uGrime, vU / vec2(7.0, 10.0) + seed * 3.0);
  float up = smoothstep(0.4, 0.95, N.y);

  if (is(0.0) > 0.5) {
    alb *= (0.55 + 0.9 * cc.g) * (1.0 - 0.5 * cc.a) * (1.0 - 0.45 * gr.r);
    float damp = mix(smoothstep(0.42, 0.62, gr.a), 0.8, up * 0.6);
    alb *= 1.0 - 0.45 * damp; rough = mix(0.7, 0.32, damp); gloss = 0.35 + 0.65 * damp;
  } else if (is(1.0) > 0.5) {
    // Old limewash: rubbed thin in patches, damp at the foot, dark runs under the slab edge
    vec4 big = textureGrad(uGrime, vU / vec2(19.0, 23.0) + seed, dUx / vec2(19.0, 23.0), dUy / vec2(19.0, 23.0));
    float peel = smoothstep(0.50, 0.60, big.g + (cc.r - 0.5) * 0.42 + (cc.g - 0.5) * 0.25 + 0.16 * exp(-vU.y * 2.2));
    vec3 under = vec3(0.25, 0.235, 0.22) * (0.6 + 0.8 * cc.g);
    alb = mix(alb * (0.74 + 0.42 * cc.g) * (0.85 + 0.3 * big.a), under, peel * 0.85);
    float runs = smoothstep(0.35, 0.9, gr.r) * smoothstep(0.9, 2.6, vU.y);
    alb *= 1.0 - 0.42 * runs;
    alb *= 1.0 - 0.35 * exp(-vU.y * 3.0);
    n = normalize(N + (vec3(cc.g, cc.r, cc.b) - 0.5) * 0.14 * (1.0 - soft));
    alb *= mix(vec3(1.0), vec3(0.42, 0.13, 0.10) * 1.4, smoothstep(0.63, 0.61, vU.y + 0.02 * (cc.r - 0.5)) * (1.0 - peel) * 0.9);
    rough = 0.72; gloss = 0.45;
  } else if (is(2.0) > 0.5) {
    vec2 b = vU / vec2(0.235, 0.082);
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 f = fract(b);
    float mort = max(smoothstep(0.955, 0.975, max(f.x, 1.0 - f.x)), smoothstep(0.88, 0.93, max(f.y, 1.0 - f.y)));
    mort = mix(mort, 0.2, clamp(px * 22.0, 0.0, 1.0));
    float id = h12(floor(b) + seed * 40.0);
    alb = mix(alb * (0.55 + 0.75 * id) * (0.7 + 0.6 * cc.g), vec3(0.26, 0.245, 0.23) * (0.7 + 0.5 * cc.g), mort);
    float skin = smoothstep(0.43, 0.47, gr.g + (cc.r - 0.5) * 0.2);
    alb = mix(alb, vec3(0.33, 0.315, 0.29) * (0.6 + 0.7 * cc.g), skin);
    alb *= 1.0 - 0.55 * gr.r;
    rough = 0.6; gloss = 0.5;
  } else if (is(3.0) > 0.5) {
    // Old galvanised pipe: dull zinc, rust blooming in patches and at the joints
    float r1 = vnoise(vU * vec2(21.0, 6.5) + seed * 50.0), r2 = vnoise(vU * vec2(85.0, 42.0) + seed * 9.0), r3 = vnoise(vU * vec2(7.0, 1.7) + seed * 23.0);
    float rust = smoothstep(0.46, 0.80, r1 * 0.45 + r2 * 0.20 + r3 * 0.45);
    alb = mix(alb * (0.8 + 0.3 * r2), vec3(0.155, 0.062, 0.027) * (0.65 + 0.7 * r2), rust * 0.9);
    metal = 0.45 * (1.0 - rust); rough = mix(0.42, 0.72, rust); f0 = 0.05;
    n = normalize(N + (vec3(r2, r1, r2) - 0.5) * 0.08);
  } else if (is(4.0) > 0.5) {
    alb = alb * (1.0 + 1.6 * gr.g) + vec3(0.03, 0.026, 0.022) * up * smoothstep(0.3, 0.7, cc.g); rough = 0.36 + 0.2 * gr.r;
  } else if (is(5.0) > 0.5) {
    alb *= (0.78 + 0.3 * cc.g) * (1.0 - 0.45 * gr.r) * (1.0 - 0.18 * smoothstep(0.4, 0.8, gr.g)); rough = 0.34;
    // Beads of rain still sitting on it
    vec2 q = vU * 46.0; vec2 id = floor(q); vec2 o = fract(q) - 0.3 - 0.4 * h22(id + seed * 9.0);
    float bead = step(0.62, h12(id + 4.0)) * (1.0 - smoothstep(0.13, 0.16, length(o))) * (1.0 - soft);
    n = normalize(N + (vec3(o.x, 0.0, o.y)) * bead * 5.0); rough = mix(rough, 0.05, bead);
  } else if (is(6.0) > 0.5) {
    float w = mix(0.86 + 0.14 * sin(vU.x * 1800.0) * sin(vU.y * 1800.0), 0.86, soft);
    float band = seed > 0.85 || seed < 0.25 ? step(0.80, fract(vU.y * 1.45)) : 0.0;
    alb = mix(alb, seed < 0.25 ? vec3(0.62, 0.45, 0.10) : vec3(0.45, 0.06, 0.07), band * 0.85) * w * (0.85 + 0.3 * gr.g);
    rough = 0.9; gloss = 0.3; through = 0.45;
  } else if (is(7.0) > 0.5) {
    rough = 0.05; f0 = 0.05;
  } else if (is(8.0) > 0.5) {
    glow = alb * vLook.z * (0.55 + 0.45 * abs(dot(N, V)));
  } else if (is(9.0) > 0.5) {
    metal = 1.0; rough = 0.22 + 0.25 * gr.g + 0.2 * cc.g; alb *= 0.8 + 0.3 * cc.g;
  } else if (is(10.0) > 0.5) {
    alb *= 0.7 + 0.7 * h12(floor(vU * 3.0) + floor(vWP.xz * 40.0)); rough = 0.35; through = 0.6;
  } else if (is(11.0) > 0.5) {
    float g = vnoise(vec2(vU.x * 90.0, vU.y * 5.0) + seed * 20.0);
    alb *= 0.5 + 0.9 * g; rough = 0.55;
  } else if (is(12.0) > 0.5) { rough = 0.45; }
  else if (is(13.0) > 0.5) { rough = 0.08; through = 0.5; }
  else if (is(14.0) > 0.5) { rough = 0.10; through = 0.9; f0 = 0.05; }
  else if (is(15.0) > 0.5) {
    rough = 0.9; gloss = 0.2; through = 0.4;
    if (seed > 0.5) {
      // Columns of newsprint
      vec2 q = vU * vec2(26.0, 150.0);
      float t = step(0.35, fract(q.y)) * step(0.2, h12(floor(q * vec2(3.0, 1.0)))) * step(0.08, fract(q.x * 0.55));
      alb *= mix(1.0 - 0.75 * t, 0.68, clamp(px * 260.0, 0.0, 1.0));
    }
  } else if (is(16.0) > 0.5) { alb *= (0.6 + 0.8 * cc.g) * (1.0 - 0.4 * gr.r); alb = mix(alb, vec3(0.42, 0.40, 0.36), 0.35 * smoothstep(0.5, 0.7, gr.g)); rough = 0.75; }
  else if (is(17.0) > 0.5) {
    vec2 q = vU * 26.0; q = vec2(q.x + q.y, q.x - q.y);
    vec2 f = abs(fract(q) - 0.5);
    float t = mod(floor(q.x) + floor(q.y), 2.0) > 0.5 ? f.x : f.y;
    alb *= mix(1.15 - 1.4 * t, 0.8, clamp(px * 40.0, 0.0, 1.0)); rough = 0.85; gloss = 0.3;
  } else if (is(18.0) > 0.5) {
    // An editor: lines of code, a file list, a terminal
    vec2 q = vU * vec2(64.0, 30.0);
    float row = floor(q.y), cx = q.x;
    float ind = floor(h11(row * 3.7) * 4.0) * 2.0;
    float len = ind + 6.0 + floor(h11(row * 9.1 + floor(uTime * 0.15)) * 26.0);
    float ink = step(0.32, fract(q.y)) * step(15.0 + ind, cx) * step(cx, 15.0 + len) * step(0.14, h12(vec2(floor(cx), row)));
    vec3 tint = h12(vec2(floor(cx / 5.0), row)) < 0.3 ? vec3(1.0, 0.45, 0.7) : h12(vec2(floor(cx / 4.0), row + 9.0)) < 0.4 ? vec3(0.35, 0.95, 1.0) : vec3(0.85, 0.9, 1.0);
    float side = step(cx, 12.0) * step(0.4, fract(q.y)) * step(1.5, cx) * step(cx, 4.0 + 7.0 * h11(row * 5.3)) * 0.35;
    vec3 screen = vec3(0.012, 0.02, 0.045) + tint * ink * 1.4 + vec3(0.6, 0.7, 0.9) * side;
    glow = mix(screen, vec3(0.16, 0.26, 0.34), clamp(px * 70.0, 0.0, 1.0)) * vLook.z;
    alb = vec3(0.01); rough = 0.12;
  } else if (is(19.0) > 0.5) {
    // Painted tin: glossy, chalky where it has faded, road dust low down, chips along the edges
    float chip = smoothstep(0.70, 0.74, vnoise(vU * vec2(38.0, 60.0) + seed * 31.0) * 0.7 + 0.42 * gr.g);
    alb *= 0.86 + 0.24 * cc.g;
    alb = mix(alb, vec3(0.10, 0.045, 0.025), chip);
    float dust = smoothstep(0.30, 0.0, vU.y) * (0.45 + 0.5 * cc.g);
    alb = mix(alb, vec3(0.16, 0.135, 0.11), dust * 0.5);
    rough = mix(0.16 + 0.12 * gr.g, 0.6, max(chip, dust * 0.7)); f0 = 0.055; gloss = 1.25;
    vec2 q = vU * 52.0; vec2 id = floor(q); vec2 o = fract(q) - 0.3 - 0.4 * h22(id + seed * 5.0);
    float bead = step(0.7, h12(id + 9.0)) * (1.0 - smoothstep(0.12, 0.16, length(o))) * (1.0 - soft);
    n = normalize(N + vec3(o.x, o.y, o.x) * bead * 3.0); rough = mix(rough, 0.05, bead);
  } else if (is(20.0) > 0.5) {
    // Hood cloth: coated canvas, stitched seams, creased, rain-dark in places
    float w = sin(vU.x * 1500.0) * sin(vU.y * 1500.0);
    alb *= (0.72 + 0.4 * cc.g) * (1.0 + 0.10 * w * (1.0 - soft)) * (1.0 - 0.45 * gr.r);
    float seam = exp(-pow((fract(vU.y * 2.0) - 0.5) / 0.012, 2.0));
    alb *= 1.0 - 0.5 * seam * (1.0 - soft * 0.6);
    float creased = vnoise(vU * vec2(7.0, 19.0) + seed * 11.0) - vnoise(vU * vec2(7.0, 19.0) + seed * 11.0 + vec2(0.25, 0.1));
    n = normalize(N + vec3(creased, creased * 0.5, -creased) * 0.4);
    rough = 0.42 - 0.18 * smoothstep(0.45, 0.65, gr.a); through = 0.25;
  }
  bool twoSided = is(10.0) + is(6.0) + is(15.0) > 0.5;
  if (dot(n, V) < 0.0 && twoSided) n = -n;

  vec3 E, bd, bs;
  bulbs(vWP, n, V, rough, f0, bd, bs);
  // How open this spot is; for fixed things judged from their baked light. Keeps reflections out of corners.
  float open_ = uBaked > 0.5 ? clamp(dot(vE, vec3(0.333)) * 3.0 + 0.15, 0.0, 1.0) : 1.0;
  E = cityLamps(vWP, n) + bd;
  float openDay = 0.45 + 0.55 * open_;
  if (uMoving > 0.5) {
    open_ = uBaked > 0.5 ? vOpen * vOpen : 0.8;
    openDay = open_;
    bs *= open_;
    E = E * open_ + vE * uBaked;
  } else if (uBaked > 0.5) {
    E = vE;
    float dl = length(vD);
    if (dl > 0.01) { vec3 L = vD / dl; E *= mix(1.0, clamp(max(dot(n, L), 0.0) / max(dot(N, L), 0.15), 0.3, 2.2), dl * 0.8); }
  }
  E *= mix(0.3 * uNight, 1.0, uGlow);
  E += skyLight(vWP, n) * openDay + keyLight(vWP, n);
  // Cloth and leaves let the sun through
  if (through > 0.3) E += keyLight(vWP, -n) * 0.4 * through;
  vec3 col = alb * (1.0 - metal) * E * (1.0 + through);
  vec3 env = envAt(reflect(ray, n), rough);
  float fr = schlick(f0, dot(n, V));
  if (is(7.0) > 0.5) {
    // Thin glass: the view behind, tinted, plus a clean reflection
    vec3 behind = envAt(normalize(ray + vec3(0.0, 0.06, 0.0) - n * 0.15), 0.12) + E * 0.10;
    col = behind * mix(vec3(1.0), alb * 1.8, 0.8) * (1.0 - fr) * (0.35 + 0.65 * abs(dot(n, V)));
    gloss = 1.6;
  }
  col += env * mix(vec3(fr), alb, metal) * gloss * open_ * (1.0 - rough * 0.55);
  col += bs * mix(vec3(1.0), alb * 12.0, metal) * gloss * uGlow;
  col += glow * mix(0.15, 1.0, uGlow);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
#endif
}
#endif
`;

/** `deck`: the wet floor. `moving`: something that carries its own baked light along (the ride). `plain`: for mirror images. */
export function roofMaterial(kind: "deck" | "props" | "moving" | "glass", plain = false) {
  return new THREE.ShaderMaterial({
    ...(kind === "glass" ? { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : {}),
    vertexShader: vert,
    fragmentShader: frag,
    // Highlights from the nearest few lamps are enough; the light itself is baked.
    defines: { LAMPS_USED: 8, ...(plain ? { PLAIN: 1 } : kind === "deck" ? { DECK: 1 } : kind === "glass" ? { GLASSY: 1 } : {}) },
    uniforms: { ...city, ...near, ...lampUniforms, ...mirror.uniforms, uMoving: { value: kind === "moving" ? 1 : 0 }, ...(kind === "moving" ? { uBaked: { value: 0 } } : {}) },
  });
}
