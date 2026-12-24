import * as THREE from "three";
import { air, AIR_GLSL } from "./air";
import { surfaces } from "./forge";
import { words, WORDS_GLSL } from "./screens/words";
import { C, DISTRICT_COLORS, SPIRE } from "./world";

/**
 * One light for the whole city. Night sky from above, a last glow in the west, the streets from below,
 * nearby signs through the light volume, and a picture of the city itself (a small cube
 * photographed once) for everything glass or wet.
 */
const blankCube = () => {
  const t = new THREE.CubeTexture();
  return t;
};

export const city = {
  ...air,
  ...surfaces,
  ...words,
  uTime: { value: 0 },
  uIgnite: { value: 1 },
  uCascade: { value: 0 },
  uCascadeCenter: { value: SPIRE.center },
  uDistrict: { value: -1 },
  uDistrictAmt: { value: 0 },
  uDistrictColors: { value: DISTRICT_COLORS },
  uCyan: { value: C.cyan },
  uMagenta: { value: C.magenta },
  uEnv: { value: blankCube() as THREE.Texture },
  uEnvOn: { value: 0 },
  /** Average sky radiance by direction (already divided by π). */
  uSkyUp: { value: new THREE.Color(0.036, 0.046, 0.100) },
  uSkyWest: { value: new THREE.Color(0.115, 0.078, 0.155) },
  uSkyEast: { value: new THREE.Color(0.020, 0.024, 0.052) },
  /** Share of a finished pixel that one drawn pixel's detail should aim for (see `pace` in fx/Film.tsx). */
  uFine: { value: 1 },
};

export const HASH_GLSL = /* glsl */ `
uniform sampler2D uNoise;
float h11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
vec3 h32(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
// Soft noise, one texture read each (forge.ts).
float vnoise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  return textureLod(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r;
}
float n3(vec3 p) {
  vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
  vec2 s = textureLod(uNoise, (i.xy + vec2(37.0, 17.0) * i.z + f.xy + 0.5) / 256.0, 0.0).rg;
  return mix(s.x, s.y, f.z);
}
`;

/** Colour of the sky just above the horizon: shared by the sky and by the plain fading into it. */
export const HORIZON_GLSL = /* glsl */ `
vec3 horizonAt(vec3 d) {
  float west = 0.5 - 0.5 * d.z / max(length(d.xz), 1e-3);
  return mix(vec3(0.034, 0.024, 0.072), vec3(0.120, 0.052, 0.128), west * west);
}
`;

export const CITY_GLSL = /* glsl */ `
${AIR_GLSL}
${HASH_GLSL}
${WORDS_GLSL}
uniform float uTime;
uniform float uIgnite;
uniform float uCascade;
uniform vec3 uCascadeCenter;
uniform float uDistrict;
uniform float uDistrictAmt;
uniform vec3 uDistrictColors[6];
uniform vec3 uCyan;
uniform vec3 uMagenta;
uniform samplerCube uEnv;
uniform float uEnvOn;
uniform vec3 uSkyUp;
uniform vec3 uSkyWest;
uniform vec3 uSkyEast;
uniform float uFine;
uniform sampler2D uGrime;
uniform sampler2D uConcrete;
vec3 districtColor(float i) {
  if (i < 0.5) return uDistrictColors[0];
  if (i < 1.5) return uDistrictColors[1];
  if (i < 2.5) return uDistrictColors[2];
  if (i < 3.5) return uDistrictColors[3];
  if (i < 4.5) return uDistrictColors[4];
  return uDistrictColors[5];
}
// What colour the street below shines, drifting from block to block.
vec3 streetTint(vec2 xz) {
  float a = vnoise(xz * 0.0062 + 7.0), b = vnoise(xz * 0.0085 + 31.0);
  vec3 c = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.70, 0.46), smoothstep(0.52, 0.8, a));
  c = mix(c, vec3(0.42, 0.95, 1.05), smoothstep(0.62, 0.85, b) * 0.7);
  return mix(c, vec3(1.05, 0.36, 0.78), smoothstep(0.38, 0.14, b) * 0.7);
}
// Light falling on a surface (radiance a white matte wall would send back).
vec3 cityIrradiance(vec3 p, vec3 n) {
  float up = n.y * 0.5 + 0.5;
  float w = 0.5 - 0.5 * n.z;
  vec3 e = uSkyUp * up * up + uSkyWest * w * w * (0.35 + 0.65 * smoothstep(-0.2, 0.6, 1.0 - abs(n.y))) + uSkyEast * (1.0 - w) * (0.4 + 0.6 * up);
  float h = max(p.y, 0.0);
  float down = 1.0 - 0.72 * smoothstep(-0.2, 1.0, n.y);
  e += streetTint(p.xz) * (1.5 * exp(-h / 9.0) + 0.34 * exp(-h / 42.0)) * down * uGlow;
  e += volumeAt(p + n * 22.0) * 0.55;
  return e;
}
vec3 envAt(vec3 r, float rough) {
  vec3 fall = mix(uAirLow * 1.3, uSkyUp * 1.6, smoothstep(-0.1, 0.5, r.y));
  if (uEnvOn < 0.5) return fall;
  return textureLod(uEnv, r, rough * 6.5).rgb * mix(0.4, 1.0, uGlow);
}
float schlick(float f0, float c) { float k = 1.0 - clamp(c, 0.0, 1.0); float k2 = k * k; return f0 + (1.0 - f0) * k2 * k2 * k; }
// The registration wave: a ring of light travelling out from the spire. x: lit by it already, y: the bright front.
vec2 cascadeAt(vec2 xz) {
  if (uCascade <= 0.0001) return vec2(0.0);
  float d = length(xz - uCascadeCenter.xz), r = uCascade * 3400.0;
  return vec2(1.0 - smoothstep(r - 90.0, r, d), exp(-abs(d - r) * 0.018) * (1.0 - smoothstep(0.92, 1.0, uCascade)));
}
`;
