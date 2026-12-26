import * as THREE from "three";
import { city, CITY_GLSL } from "../light";

/** Whether the baked light has arrived. */
export const palaceLight = { uBaked: { value: 0 } };

const vert = /* glsl */ `
attribute vec4 aCol;
attribute vec3 aLook;
attribute vec2 aUv;
attribute vec4 aLight;
uniform float uTime;
uniform float uBustle;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vLight;
varying vec2 vM;
flat varying vec3 vK;
void main() {
  vec3 p = position;
  if (aLook.x > 22.5 && aLook.x < 23.5) {
    // The square empties in the small hours
    if (fract(aLook.y * 37.7) > uBustle) p *= 0.0;
    if (aLook.z > 0.0) {
      // Out for a stroll: walks its stretch, shrinks away at the ends where nobody is looking
      float len = max(length(aUv), 1.0), t = fract(uTime * aLook.z / len + aLook.y);
      p.xz += aUv * (t - 0.5);
      p.y = 0.04 + (p.y - 0.04) * smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.95, t) + 0.025 * abs(sin(uTime * 5.2 * aLook.z + aLook.y * 40.0));
    } else p.xz += 0.035 * smoothstep(0.3, 1.6, p.y) * vec2(sin(uTime * 0.9 + aLook.y * 60.0), cos(uTime * 0.7 + aLook.y * 80.0));
  }
  #ifdef MIRRORED
    p.y = 0.08 - p.y;
  #endif
  vec4 w = modelMatrix * vec4(p, 1.0);
  vWP = w.xyz; vN = mat3(modelMatrix) * normal; vCol = aCol.rgb * aCol.rgb; vM = aUv; vK = aLook;
  vLight = aLight.rgb * exp2(floor(aLight.a * 255.0 + 0.5) - 128.0);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const LIGHT = /* glsl */ `
uniform float uBaked;
#ifdef LIVE
vec3 lightHere(vec3 n) { return vLight * uGlow + cityIrradiance(vWP, n); }
#else
// The night market lights the square; when it has packed up only the street does.
float marketOn() { return uGlow * mix(0.42, 1.0, uStalls); }
vec3 festive(vec3 e) {
  if (uTricolour < 0.01) return e;
  vec3 c = vWP.y > 19.0 ? vec3(1.9, 0.62, 0.08) : vWP.y > 11.0 ? vec3(1.15, 1.12, 1.05) : vec3(0.10, 1.35, 0.22);
  return mix(e, c * (dot(e, vec3(0.35, 0.5, 0.15)) * 1.6 + 0.12), uTricolour * smoothstep(4.0, 5.5, vWP.y));
}
#ifdef MIRRORED
vec3 dayHere(vec3 n) { return dayLight(vec3(vWP.x, 0.08 - vWP.y, vWP.z), n); }
#else
vec3 dayHere(vec3 n) { return dayLight(vWP, n); }
#endif
vec3 lightHere(vec3 n) { return (uBaked > 0.5 ? festive(vLight) * marketOn() : cityLamps(vWP, n) + vec3(0.8, 0.45, 0.2) * uGlow) + dayHere(n); }
#endif
`;

const frag = /* glsl */ `
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vLight;
varying vec2 vM;
flat varying vec3 vK;
${CITY_GLSL}
${LIGHT}
float line(float d, float w, float px) { return clamp((w - d) / px + 0.5, 0.0, 1.0) * min(1.0, w * 2.0 / px); }
void main() {
  vec3 ray = normalize(vWP - cameraPosition);
  vec3 N = normalize(vN);
  #ifdef MIRRORED
    vec3 at = vec3(vWP.x, 0.08 - vWP.y, vWP.z);
    if (at.y < 0.0) discard;
    if (dot(N, vec3(ray.x, -ray.y, ray.z)) > 0.0) N = -N;
  #else
    vec3 at = vWP;
    if (dot(N, ray) > 0.0) N = -N;
  #endif
  vec3 gx = dFdx(vWP) * uFine, gy = dFdy(vWP) * uFine;
  vec2 q = abs(N.y) > 0.7 ? at.xz : abs(N.x) > abs(N.z) ? at.zy : at.xy;
  vec2 dx = abs(N.y) > 0.7 ? gx.xz : abs(N.x) > abs(N.z) ? gx.zy : gx.xy;
  vec2 dy = abs(N.y) > 0.7 ? gy.xz : abs(N.x) > abs(N.z) ? gy.zy : gy.xy;
  vec2 mx = dFdx(vM) * uFine, my = dFdy(vM) * uFine;
  float px = max(length(gx), length(gy)) + 1e-4;
  float m = vK.x, seed = vK.y;
  vec3 alb = vCol, e = lightHere(N), glow = vec3(0.0);
  float gloss = 0.0;
  if (m < 1.5) {
    vec4 g = textureGrad(uGrime, q / vec2(17.0, 23.0) + seed, dx / vec2(17.0, 23.0), dy / vec2(17.0, 23.0));
    vec4 c = textureGrad(uConcrete, q / 5.2 + seed, dx / 5.2, dy / 5.2);
    if (m < 0.5) {
      // Dressed stone in courses, no two blocks alike
      float row = floor(q.y / 0.46);
      vec2 b = vec2(q.x / 0.92 + 0.5 * mod(row, 2.0) + h11(row) * 0.3, q.y / 0.46), f = abs(fract(b) - 0.5);
      float joint = max(line(0.5 - f.x, 0.022, px / 0.92), line(0.5 - f.y, 0.04, px / 0.46));
      float tone = h12(floor(b) + 3.0);
      alb *= mix(vec3(0.66, 0.68, 0.74), vec3(1.42, 1.24, 1.02), tone) * (0.62 + 0.75 * c.g) * (1.0 - 0.6 * joint) * (1.0 - 0.45 * g.r);
      gloss = 0.03;
    } else {
      // Lime plaster: rain has run down it for two centuries
      alb *= (0.70 + 0.55 * c.g) * mix(vec3(1.0), vec3(0.52, 0.47, 0.42), clamp(g.r * 1.1 + 0.35 * smoothstep(0.55, 0.9, c.r), 0.0, 0.85));
      alb = mix(alb, vec3(0.20, 0.155, 0.125), smoothstep(0.80, 0.92, g.g) * 0.5);
    }
  } else if (m > 10.5 && m < 11.5) {
    float grain = textureGrad(uConcrete, q.yx / vec2(3.0, 0.7), dx.yx / vec2(3.0, 0.7), dy.yx / vec2(3.0, 0.7)).g;
    alb *= 0.6 + 0.85 * grain;
    gloss = 0.05;
  } else if (m > 20.5 && m < 21.5) {
    // A string of small bulbs, one every 34 cm; a line of light from afar
    float sx = max(length(vec2(mx.x, my.x)), 1e-4);
    vec2 o = vec2((fract(vM.x / 0.34) - 0.5) * 0.34, vM.y - 0.1);
    float near = exp(-dot(o, o) / 0.0022), far = 0.21;
    float id = floor(vM.x / 0.34) + seed * 91.0;
    float twinkle = 0.72 + 0.28 * sin(uTime * (1.6 + 2.0 * h11(id)) + id * 2.4);
    glow = vCol * vK.z * mix(near * twinkle * 3.2, far * 3.2, clamp(sx * 4.5 - 0.35, 0.0, 1.0));
    alb = vec3(0.02);
    if (glow.r < 0.02) discard;
    glow *= uGlow * mix(0.35, 1.0, uStalls);
  } else if (m > 21.5 && m < 22.5) {
    // Pierced screen
    vec2 o = fract(vM / 0.32) - 0.5;
    float hole = smoothstep(0.16, 0.12, abs(abs(o.x) + abs(o.y) - 0.0) - 0.16);
    if (mix(hole, 0.0, clamp(px * 6.0, 0.0, 1.0)) > 0.5) discard;
    alb *= mix(1.0, 0.72, clamp(px * 6.0, 0.0, 1.0));
  } else if (m > 24.5) {
    // Name board over a stall, lit from inside
    float wide = mod(seed, 8.0), id = floor(seed / 8.0);
    bool pale = vCol.g > 0.7;
    float ink = abs(N.z) > 0.5 ? wordAt(vM - vec2(wide * 0.5, 0.4), vec2(wide * 0.96, 0.74), id, abs(mx) + abs(my)) : 0.0;
    float rim = max(line(min(vM.x, wide - vM.x), 0.05, px), line(min(vM.y, 0.8 - vM.y), 0.05, px));
    vec3 letters = pale ? (h11(id + floor(wide * 40.0)) < 0.6 ? vec3(0.62, 0.02, 0.01) : vec3(0.02, 0.06, 0.40)) : vec3(1.0, 0.92, 0.72) * 2.0;
    glow = mix(vCol * (pale ? 2.1 : 1.5) * (0.85 + 0.15 * cos((vM.y - 0.4) * 5.0)), letters * 1.3, ink) * (1.0 - 0.8 * rim);
    alb = mix(glow * 0.3, vec3(0.02), uNight);
    glow *= uGlow * uStalls;
  } else if (m > 23.5) {
    // A window; behind most of them somebody left the light on
    vec2 s = vec2(h11(seed * 91.0), h11(seed * 47.0));
    float bar = max(line(abs(fract(vM.x / 0.62) - 0.5), 0.05, px / 0.62), line(abs(fract(vM.y / 0.8) - 0.5), 0.045, px / 0.8));
    vec3 lit = vCol * mix(vec3(1.0, 0.92, 0.85), vec3(1.0, 0.72, 0.5), s.x) * (0.7 + 1.1 * s.y) * mix(1.25, 0.75, clamp(vM.y / 2.6, 0.0, 1.0));
    alb = vec3(0.035, 0.03, 0.028);
    glow = vK.z * lit * (1.0 - 0.85 * bar) * uGlow;
    gloss = 0.08;
  } else if (m > 7.5 && m < 8.5) {
    // Bulbs and lit boards. From afar a bulb is smaller than a pixel: keep its light, not its size.
    glow = vCol * vK.z * mix(1.0, 0.55, clamp(px * 6.0 - 0.4, 0.0, 1.0)) * uGlow * mix(0.4, 1.0, uStalls);
    alb = vec3(0.35) * (1.0 - uNight);
  } else if (m > 8.5 && m < 9.5) gloss = 0.35;
  else if (m > 13.5 && m < 14.5) gloss = 0.2;
  else if (m > 18.5 && m < 19.5) gloss = 0.12;
  else if (m > 9.5 && m < 10.5) {
    // One card carries a sprig of small leaves
    vec2 s = vM * vec2(4.0, 3.0), id = floor(s), o = fract(s) - 0.5;
    float a = h12(id + 5.0) * 6.28;
    o = mat2(cos(a), -sin(a), sin(a), cos(a)) * o;
    if (dot(o / vec2(0.62, 0.30), o / vec2(0.62, 0.30)) > 1.0 && px < 0.35) discard;
    alb *= 0.5 + 1.1 * h12(id + 9.0);
    e *= 1.3;
  } else if (m > 5.5 && m < 6.5) glow = alb * vec3(1.0, 0.62, 0.32) * (N.y > 0.0 ? 1.5 : 0.4) * uGlow; // bulbs shine through the cloth
  // Rain still sits on everything flat
  gloss = max(gloss, 0.22 * smoothstep(0.75, 0.95, N.y) * step(m, 1.5));
  vec3 col = alb * e + glow;
  #ifndef MIRRORED
    if (gloss > 0.0) col += envAt(reflect(ray, N), 0.45) * (0.04 + 0.96 * pow(1.0 - clamp(-dot(ray, N), 0.0, 1.0), 5.0)) * gloss;
  #endif
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;

/**
 * `mirrored`: the same model upside down under the wet square, seen through its puddles.
 * `live`: for things elsewhere that bring lamp light only; the city's is added on the spot.
 */
export const palaceMaterial = (kind: "baked" | "mirrored" | "live" = "baked") =>
  new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...city, ...palaceLight }, side: THREE.DoubleSide, defines: kind === "mirrored" ? { MIRRORED: "" } : kind === "live" ? { LIVE: "" } : {} });

/** Steam off the pans: soft, warm from below, gone after a few metres. */
export const steamMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { ...city },
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `
      attribute vec4 aAt;
      uniform vec2 uBreeze;
      varying vec3 vWP; varying vec2 vQ; flat varying float vS;
      void main() {
        vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - aAt.xyz));
        vQ = position.xy; vS = aAt.w;
        float rise = position.y + 0.5;
        vWP = aAt.xyz + side * position.x * 2.4 + vec3(uBreeze.x, 0.0, uBreeze.y) * 3.4 * rise * sqrt(rise) + vec3(0.0, rise * 5.2, 0.0);
        gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vWP; varying vec2 vQ; flat varying float vS;
      ${CITY_GLSL}
      void main() {
        float y = vQ.y + 0.5, t = uTime * 0.55 + vS * 50.0;
        float bend = (vnoise(vec2(y * 2.2 - t * 0.5, vS * 90.0)) - 0.5) * y * 0.7;
        float wide = mix(0.07, 0.30, sqrt(y));
        float body = exp(-pow((vQ.x - bend) / wide, 2.0));
        float curl = vnoise(vec2(vQ.x * 7.0 + vS * 30.0, y * 6.0 - t * 1.6)) * 0.65 + vnoise(vec2(vQ.x * 15.0, y * 13.0 - t * 2.9)) * 0.35;
        float d = body * smoothstep(0.26, 0.78, curl) * smoothstep(0.0, 0.10, y) * pow(1.0 - y, 1.3) * 0.75 * uStalls;
        vec3 lit = mix(vec3(1.30, 0.72, 0.34), vec3(0.30, 0.22, 0.30), smoothstep(0.0, 0.55, y)) * uGlow + uDayUp * 0.45 + uKeyCol * 0.16;
        gl_FragColor = vec4(airInline(lit, vWP, cameraPosition) * d, d * 0.55);
      }`,
  });

const floorFrag = /* glsl */ `
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vLight;
varying vec2 vM;
flat varying vec3 vK;
${CITY_GLSL}
${LIGHT}
float line(float d, float w, float px) { return clamp((w - d) / px + 0.5, 0.0, 1.0) * min(1.0, w * 2.0 / px); }
void main() {
  vec3 ray = normalize(vWP - cameraPosition);
  vec2 q = vWP.xz, dx = dFdx(q) * uFine, dy = dFdy(q) * uFine;
  vec2 fw = abs(dx) + abs(dy) + 1e-4;
  vec4 g = textureGrad(uGrime, q / vec2(31.0, 27.0) + 0.37, dx / vec2(31.0, 27.0), dy / vec2(31.0, 27.0));
  vec4 c = textureGrad(uConcrete, q / 4.1, dx / 4.1, dy / 4.1);
  vec2 b = q / vec2(0.9, 0.6);
  b.x += 0.5 * mod(floor(b.y), 2.0);
  vec2 f = abs(fract(b) - 0.5);
  float joint = max(line(0.5 - f.x, 0.014, fw.x / 0.9), line(0.5 - f.y, 0.02, fw.y / 0.6));
  float tone = h12(floor(b));
  float lie = g.a + (c.r - 0.5) * 0.12 + (tone - 0.5) * 0.05 - (1.0 - uWet) * 0.62;
  float damp_ = smoothstep(0.30, 0.52, lie), pool = smoothstep(0.50, 0.58, lie);
  vec3 alb = vec3(0.21, 0.195, 0.185) * (0.6 + 0.35 * tone + 0.45 * c.g) * (1.0 - 0.5 * joint) * (1.0 - 0.5 * damp_);
  float cosV = clamp(-ray.y, 0.02, 1.0);
  float fres = 0.022 + 0.978 * pow(1.0 - cosV, 5.0);
  float R = clamp(fres * mix(0.45, 1.0, damp_) * mix(0.55, 1.0, pool) * mix(0.3, 1.0, max(damp_, uWet)) * (1.0 - 0.6 * joint * (1.0 - pool)), 0.0, 1.0);
  vec3 col = alb * lightHere(vec3(0.0, 1.0, 0.0));
  // What shows through (1 − alpha) is the mirrored square drawn below.
  vec3 v = vWP - cameraPosition;
  gl_FragColor = vec4(airInline(col / max(1.0 - R, 0.05) * (1.0 - R), vWP, cameraPosition), 1.0 - R);
}
`;

export const palaceFloorMaterial = () =>
  new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: floorFrag,
    uniforms: { ...city, ...palaceLight },
    transparent: true,
    depthWrite: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
