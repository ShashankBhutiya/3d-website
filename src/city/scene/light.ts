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
const blankSky = () => {
  const t = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType);
  t.needsUpdate = true;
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
  /* By day (Heavens.tsx): what a white wall sends back from the sky alone, facing up, down, towards the sun, sideways, away. */
  uDayUp: { value: new THREE.Color(0, 0, 0) },
  uDayDown: { value: new THREE.Color(0, 0, 0) },
  uDayToward: { value: new THREE.Color(0, 0, 0) },
  uDaySide: { value: new THREE.Color(0, 0, 0) },
  uDayAway: { value: new THREE.Color(0, 0, 0) },
  /** The sky as a picture: across from the sun to the far side, up from the horizon. */
  uSkyMap: { value: blankSky() as THREE.DataTexture },
  /** How much shade drifting cloud throws on the city, and where it has drifted to. */
  uCloudShade: { value: new THREE.Vector3(0, 0, 0) },
  /** Mains power: signs and screens, which never go out. (`uIgnite` is lit rooms, `uGlow` street light.) */
  uMains: { value: 1 },
  /** Share of an evening's lit rooms that are still awake. */
  uAwake: { value: 1 },
  /** 1: rain-wet streets, 0: dry. */
  uWet: { value: 1 },
  /** Falling now, 0–1. */
  uRain: { value: 0 },
  uEnvGain: { value: 1 },
  /** How busy the streets are, how much of the night market is open, 0–1. */
  uBustle: { value: 1 },
  uStalls: { value: 1 },
  /** Where the wind blows (x, z), about 1 in a fresh one. */
  uBreeze: { value: new THREE.Vector2() },
  /** The season: tints the leaves; what blooms, and on what share of the trees. */
  uLeaf: { value: new THREE.Color(1, 1, 1) },
  uBloom: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** Rajwada in saffron, white and green. */
  uTricolour: { value: 0 },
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
#ifndef HORIZON
#define HORIZON
uniform sampler2D uSkyMap;
// The daytime sky; up: how high to look, 0 at the horizon to 1 straight above (as the sine).
vec3 daySky(vec2 flat_, float up) {
  float across = acos(clamp(dot(flat_, uSunFlat) / max(length(flat_), 1e-3), -1.0, 1.0)) / 3.14159265;
  float rise = sqrt(asin(clamp(up, 0.0, 1.0)) / 1.5707963);
  vec2 size = vec2(textureSize(uSkyMap, 0));
  return textureLod(uSkyMap, (vec2(across, rise) * (size - 1.0) + 0.5) / size, 0.0).rgb;
}
vec3 horizonAt(vec3 d) {
  float west = 0.5 - 0.5 * d.z / max(length(d.xz), 1e-3);
  return mix(vec3(0.034, 0.024, 0.072), vec3(0.120, 0.052, 0.128), west * west) * uNight + daySky(d.xz, 0.022);
}
#endif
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
uniform vec3 uDayUp;
uniform vec3 uDayDown;
uniform vec3 uDayToward;
uniform vec3 uDaySide;
uniform vec3 uDayAway;
uniform vec3 uCloudShade;
uniform float uMains;
uniform float uAwake;
uniform float uWet;
uniform float uRain;
uniform float uEnvGain;
uniform float uBustle;
uniform float uStalls;
uniform vec2 uBreeze;
uniform vec3 uLeaf;
uniform vec4 uBloom;
uniform float uTricolour;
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
// (three.js defines "attribute" for vertex shaders only: there is no pixel to work on there.)
#ifndef attribute
// Shadow edge, softened by looking up a few spots in a small ring; the ring turns every frame and the film blends them.
float sunSoft(vec3 p, vec3 n) {
  float a = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 7.13));
  vec2 r = vec2(cos(a), sin(a)) * 1.35;
  // One look is enough far away and by moonlight
  if (uNight > 0.98 || gl_FragCoord.w < 0.0016) return sunReaches(p, n, r * 0.7);
  return (sunReaches(p, n, r) + sunReaches(p, n, vec2(-r.y, r.x)) + sunReaches(p, n, -r * 0.55) + sunReaches(p, n, vec2(r.y, -r.x) * 0.55)) * 0.25;
}
// The sun (or the moon) falling straight on a surface.
vec3 keyLight(vec3 p, vec3 n) {
  float c = dot(n, uKeyAt);
  if (c <= 0.0 || uKeyCol.g + uKeyCol.r < 4e-3) return vec3(0.0);
  float shade = uCloudShade.x > 0.01 ? 1.0 - uCloudShade.x * smoothstep(0.42, 0.62, vnoise(p.xz * 0.0031 + uCloudShade.yz)) : 1.0;
  return uKeyCol * (c * shade * sunSoft(p, n));
}
// Light from the daytime sky and what the ground throws back up.
vec3 skyLight(vec3 p, vec3 n) {
  float a = dot(n.xz, uSunFlat);
  vec3 e = (n.y > 0.0 ? uDayUp : uDayDown) * n.y * n.y + (a > 0.0 ? uDayToward : uDayAway) * a * a + uDaySide * max(1.0 - n.y * n.y - a * a, 0.0);
  // Down between the houses only a strip of sky is left
  return e * (1.0 - 0.55 * exp(-max(p.y, 0.0) / 46.0));
}
vec3 dayLight(vec3 p, vec3 n) { return skyLight(p, n) + keyLight(p, n); }
#endif
// Signs and screens turn themselves up by day, as real ones do.
float mains() { return uMains * (1.0 + 1.4 * (1.0 - uNight)); }
// Light from the city itself falling on a surface (radiance a white matte wall would send back).
vec3 cityLamps(vec3 p, vec3 n) {
  float up = n.y * 0.5 + 0.5;
  float w = 0.5 - 0.5 * n.z;
  vec3 e = uSkyUp * up * up + uSkyWest * w * w * (0.35 + 0.65 * smoothstep(-0.2, 0.6, 1.0 - abs(n.y))) + uSkyEast * (1.0 - w) * (0.4 + 0.6 * up);
  e *= uNight;
  float h = max(p.y, 0.0);
  float down = 1.0 - 0.72 * smoothstep(-0.2, 1.0, n.y);
  e += streetTint(p.xz) * (1.5 * exp(-h / 9.0) + 0.34 * exp(-h / 42.0)) * down * uGlow;
  e += volumeAt(p + n * 22.0) * 0.55;
  return e;
}
#ifndef attribute
// All of it.
vec3 cityIrradiance(vec3 p, vec3 n) { return cityLamps(p, n) + dayLight(p, n); }
#endif
vec3 envAt(vec3 r, float rough) {
  vec3 fall = mix(uAirLow * 1.3, uSkyUp * 1.6, smoothstep(-0.1, 0.5, r.y)) * uNight + mix(uDayNear[1] * 0.4, uDayUp, smoothstep(-0.1, 0.5, r.y));
  if (uEnvOn < 0.5) return fall;
  return textureLod(uEnv, r, rough * 6.5).rgb * uEnvGain;
}
float schlick(float f0, float c) { float k = 1.0 - clamp(c, 0.0, 1.0); float k2 = k * k; return f0 + (1.0 - f0) * k2 * k2 * k; }
// The registration wave: a ring of light travelling out from the spire. x: lit by it already, y: the bright front.
vec2 cascadeAt(vec2 xz) {
  if (uCascade <= 0.0001) return vec2(0.0);
  float d = length(xz - uCascadeCenter.xz), r = uCascade * 3400.0;
  return vec2(1.0 - smoothstep(r - 90.0, r, d), exp(-abs(d - r) * 0.018) * (1.0 - smoothstep(0.92, 1.0, uCascade)));
}
`;
