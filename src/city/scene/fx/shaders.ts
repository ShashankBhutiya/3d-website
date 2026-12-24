import { AIR_GLSL } from "../air";

/** Full-screen triangle. */
export const FULL_VERT = /* glsl */ `
precision highp float;
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const HEAD = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;

const VIEW = /* glsl */ `
uniform vec3 uEye;
uniform vec3 uRayX;
uniform vec3 uRayY;
uniform vec3 uRayZ;
uniform vec2 uNearFar;
float viewZ(float d) {
  float n = uNearFar.x, f = uNearFar.y;
  return (2.0 * n * f) / (f + n - (d * 2.0 - 1.0) * (f - n));
}
// Unnormalised view ray: multiply by view depth to land on the surface.
vec3 rayAt(vec2 uv) { vec2 n = uv * 2.0 - 1.0; return uRayZ + uRayX * n.x + uRayY * n.y; }
`;

/** Quarter-resolution mist: the average colour of the light the air scatters along each ray. */
export const HAZE_FRAG = /* glsl */ `
${HEAD}
${VIEW}
${AIR_GLSL}
uniform sampler2D tDepth;
uniform float uFrame;
const int STEPS = 14;
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
void main() {
  float d = texture(tDepth, vUv).r;
  vec3 ray = rayAt(vUv);
  float dist = d >= 0.99999 ? 4200.0 : min(length(ray) * viewZ(d), 4200.0);
  vec3 rd = normalize(ray);
  float jit = fract(ign(gl_FragCoord.xy) + uFrame * 0.61803399);
  // Steps get longer with distance: near mist needs detail, far mist only needs colour.
  vec3 sum = vec3(0.0);
  float wsum = 1e-5;
  float t0 = 0.0;
  float T = 1.0;
  // Shafts of light between the towers: each step asks whether the sun gets there
  bool dayish = uDayNear[1].g > 0.02 && uSunAt.y > -0.02;
  for (int i = 0; i < STEPS; i++) {
    float a = (float(i) + 1.0) / float(STEPS);
    float t1 = dist * a * a;
    float t = mix(t0, t1, jit);
    vec3 p = uEye + rd * t;
    float dens = uAir.x * exp(-max(p.y, -20.0) / uAir.y);
    // Slow banks of mist drifting between the towers.
    float bank = n3(p * vec3(0.0052, 0.011, 0.0052) + vec3(uAirTime * 0.012, 0.0, uAirTime * 0.006));
    dens *= mix(0.35, 1.75, bank);
    dens += uAir.z;
    float od = dens * (t1 - t0);
    float seg = 1.0 - exp(-od);
    sum += (airSource(p, rd) + airSunny(rd, dayish ? sunReaches(p, vec3(0.0), vec2(0.0)) : 0.0)) * seg * T;
    wsum += seg * T;
    T *= exp(-od);
    t0 = t1;
  }
  outColor = vec4(sum / wsum, 1.0);
}
`;

const PACK = /* glsl */ `
// Bright and dark blend evenly in this space, so a lamp's edge is as smooth as any other.
vec3 squash(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 unsquash(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 1e-3); }
vec3 toY(vec3 c) { return vec3(0.25 * c.r + 0.5 * c.g + 0.25 * c.b, 0.5 * c.r - 0.5 * c.b, -0.25 * c.r + 0.5 * c.g - 0.25 * c.b); }
vec3 fromY(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
const float SKY = 60000.0;
`;

/** Puts the mist over the picture, and packs colour and distance together for the blending that follows. */
export const MIX_FRAG = /* glsl */ `
${HEAD}
${VIEW}
${AIR_GLSL}
${PACK}
uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform sampler2D tHaze;
uniform vec2 uDrawn;
void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy);
  float d = texelFetch(tDepth, ip, 0).r;
  vec2 uv = gl_FragCoord.xy / uDrawn;
  vec3 ray = rayAt(uv);
  float zScale = length(ray); // ray length per unit of view depth
  float z = d >= 0.99999 ? SKY : viewZ(d);
  float T = airClear(uEye, ray / zScale, min(z * zScale, 4200.0));
  vec3 c = max(texelFetch(tScene, ip, 0).rgb, vec3(0.0)) * T + texture(tHaze, uv).rgb * (1.0 - T);
  if (any(isnan(c)) || any(isinf(c))) c = vec3(0.0);
#if TAA == 1
  outColor = vec4(toY(squash(c)), z);
#else
  outColor = vec4(c, 1.0);
#endif
}
`;

/** Blends this frame with the ones before it: no shimmer, no jaggies, and a full-size picture from a smaller drawing. */
export const RESOLVE_FRAG = /* glsl */ `
${HEAD}
${VIEW}
${PACK}
uniform sampler2D tMix;
uniform sampler2D tHistory;
uniform mat4 uPrevViewProj;
uniform vec2 uPx;    // one pixel of the finished picture
uniform vec2 uDrawn; // size of what was drawn this frame: may be smaller
uniform vec2 uJitter;
uniform float uReset;
uniform vec3 uBarrel; // strength, scale, aspect
// The lens bends straight lines a little. Done here, where each pixel is put together from
// scattered samples anyway, it costs no sharpness.
vec2 bent(vec2 uv) { vec2 c = uv - 0.5, a = c * vec2(uBarrel.z, 1.0); return 0.5 + c * (1.0 + uBarrel.x * dot(a, a)) * uBarrel.y; }
vec2 unbent(vec2 uv) {
  vec2 c = (uv - 0.5) / uBarrel.y, g = c;
  for (int i = 0; i < 2; i++) { vec2 a = g * vec2(uBarrel.z, 1.0); g = c / (1.0 + uBarrel.x * dot(a, a)); }
  return 0.5 + g;
}
// Catmull-Rom history lookup in five taps keeps the picture crisp.
vec3 history(vec2 uv) {
  vec2 size = 1.0 / uPx;
  vec2 p = uv * size;
  vec2 c = floor(p - 0.5) + 0.5;
  vec2 f = p - c;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (c - 1.0) * uPx, t3 = (c + 2.0) * uPx, t12 = (c + w2 / w12) * uPx;
  vec4 r = vec4(0.0);
  r += vec4(texture(tHistory, vec2(t12.x, t0.y)).rgb, 1.0) * (w12.x * w0.y);
  r += vec4(texture(tHistory, vec2(t0.x, t12.y)).rgb, 1.0) * (w0.x * w12.y);
  r += vec4(texture(tHistory, t12).rgb, 1.0) * (w12.x * w12.y);
  r += vec4(texture(tHistory, vec2(t3.x, t12.y)).rgb, 1.0) * (w3.x * w12.y);
  r += vec4(texture(tHistory, vec2(t12.x, t3.y)).rgb, 1.0) * (w12.x * w3.y);
  return max(r.rgb / r.a, vec3(0.0));
}
void main() {
  vec2 suv = bent(vUv);
  vec2 at = suv * uDrawn;
  ivec2 ip = ivec2(at), lim = ivec2(uDrawn) - 1;
  vec3 ray = rayAt(suv);
  vec3 m1 = vec3(0.0), m2 = vec3(0.0), acc = vec3(0.0), wide = vec3(0.0);
  float wsum = 0.0, wwide = 0.0, z = SKY;
  // Finished pixels per drawn pixel: above 1 the picture is put together from many slightly shifted frames.
  float grow = 1.0 / (uPx.x * uDrawn.x);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 s = texelFetch(tMix, clamp(ip + ivec2(x, y), ivec2(0), lim), 0);
    // Weight samples by how close their jittered centre lies to this pixel's centre.
    vec2 o = vec2(ip + ivec2(x, y)) + 0.5 - uJitter - at;
    float o2 = dot(o, o), w = exp(-2.3 * grow * grow * o2), v = exp(-1.3 * o2);
    acc += s.rgb * w; wsum += w; wide += s.rgb * v; wwide += v;
    m1 += s.rgb; m2 += s.rgb * s.rgb;
    z = min(z, s.a);
  }
  vec3 cur = acc / max(wsum, 1e-4);
  vec3 mean = m1 / 9.0;
  vec3 dev = sqrt(max(m2 / 9.0 - mean * mean, vec3(0.0)));
  vec4 prev = uPrevViewProj * vec4(uEye + (z >= SKY * 0.9 ? normalize(ray) * 6000.0 : ray * z), 1.0);
  vec2 puv = unbent(prev.xy / prev.w * 0.5 + 0.5);
  vec2 move = (puv - vUv) / uPx;
  float still = 1.0 - clamp(length(move) / 6.0, 0.0, 1.0);
  bool off = any(lessThan(puv, vec2(0.0))) || any(greaterThan(puv, vec2(1.0))) || prev.w <= 0.0;
  vec3 h = toY(squash(history(puv)));
  vec3 box = dev * mix(1.0, 1.65, still) + 0.0015;
  vec3 e = h - mean;
  vec3 u = abs(e / box);
  float m = max(u.x, max(u.y, u.z));
  vec3 hc = m > 1.0 ? mean + e / m : h;
  // Trust this frame as far as one of its samples really fell on this pixel.
  float a = mix(0.16, 0.055, still) * clamp(wsum * grow * grow / 1.5, 0.1, 2.2);
  if (off || uReset > 0.5) { a = 1.0; cur = grow > 1.02 ? wide / wwide : cur; }
  outColor = vec4(unsquash(max(fromY(mix(hc, cur, a)), vec3(0.0))), 1.0);
  if (any(isnan(outColor)) || any(isinf(outColor))) outColor = vec4(0.0, 0.0, 0.0, 1.0);
}
`;

/** Bloom, down: 13-tap filter; the first step tames single hot pixels. */
export const DOWN_FRAG = /* glsl */ `
${HEAD}
uniform sampler2D tSrc;
uniform vec2 uPx;
uniform float uFirst;
vec3 s(vec2 o) { return min(texture(tSrc, vUv + o * uPx).rgb, vec3(60.0)); }
float kw(vec3 c) { return 1.0 / (1.0 + luma(c)); }
void main() {
  vec3 a = s(vec2(-2, 2)), b = s(vec2(0, 2)), c = s(vec2(2, 2));
  vec3 d = s(vec2(-2, 0)), e = s(vec2(0)), f = s(vec2(2, 0));
  vec3 g = s(vec2(-2, -2)), h = s(vec2(0, -2)), i = s(vec2(2, -2));
  vec3 j = s(vec2(-1, 1)), k = s(vec2(1, 1)), l = s(vec2(-1, -1)), m = s(vec2(1, -1));
  if (uFirst > 0.5) {
    vec3 g0 = (j + k + l + m) * 0.25, g1 = (a + b + d + e) * 0.25, g2 = (b + c + e + f) * 0.25, g3 = (d + e + g + h) * 0.25, g4 = (e + f + h + i) * 0.25;
    float w0 = kw(g0) * 0.5, w1 = kw(g1) * 0.125, w2 = kw(g2) * 0.125, w3 = kw(g3) * 0.125, w4 = kw(g4) * 0.125;
    outColor = vec4((g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4), 1.0);
  } else {
    outColor = vec4(e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125, 1.0);
  }
}
`;

/** Bloom, up: tent filter, blended into the sharper level so each adds its own width of glow. */
export const UP_FRAG = /* glsl */ `
${HEAD}
uniform sampler2D tSrc;
uniform vec2 uPx;
uniform float uSpread;
void main() {
  vec2 o = uPx;
  vec3 c = texture(tSrc, vUv).rgb * 4.0;
  c += (texture(tSrc, vUv + vec2(-o.x, 0.0)).rgb + texture(tSrc, vUv + vec2(o.x, 0.0)).rgb + texture(tSrc, vUv + vec2(0.0, -o.y)).rgb + texture(tSrc, vUv + vec2(0.0, o.y)).rgb) * 2.0;
  c += texture(tSrc, vUv + o).rgb + texture(tSrc, vUv - o).rgb + texture(tSrc, vUv + vec2(o.x, -o.y)).rgb + texture(tSrc, vUv + vec2(-o.x, o.y)).rgb;
  outColor = vec4(c / 16.0, uSpread);
}
`;

/** Auto exposure: a centre-weighted light meter that takes a moment to settle, like an eye or a phone camera. */
export const METER_FRAG = /* glsl */ `
${HEAD}
uniform sampler2D tSrc;
uniform sampler2D tPrev;
uniform float uRate;
uniform float uDay;
uniform vec2 uRange;
void main() {
  float s = 0.0, w = 0.0;
  for (int y = 0; y < 7; y++) for (int x = 0; x < 9; x++) {
    vec2 uv = (vec2(float(x), float(y)) + 0.5) / vec2(9.0, 7.0);
    vec2 c = uv - vec2(0.5, 0.52);
    float k = exp(-dot(c, c) * 3.2);
    s += log(luma(texture(tSrc, uv).rgb) + 0.004) * k; w += k;
  }
  float avg = exp(s / w);
  float want = clamp(mix(0.30, 0.54, uDay) / pow(avg, 0.62), uRange.x, uRange.y);
  float prev = texelFetch(tPrev, ivec2(0), 0).r;
  float e = prev <= 0.0 || uRate >= 1.0 ? want : prev + (want - prev) * uRate;
  outColor = vec4(e, avg, want, 1.0);
}
`;

/** The lens and the film: glow, halation, exposure, film curve, vignette, grain. Every pixel is read one to one. */
export const LENS_VERT = /* glsl */ `
precision highp float;
in vec3 position;
uniform sampler2D tMeter;
out vec2 vUv;
flat out float vExposure;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  vExposure = texelFetch(tMeter, ivec2(0), 0).r;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const LENS_FRAG = /* glsl */ `
${HEAD}
uniform sampler2D tSrc;
uniform sampler2D tBloom;
uniform sampler2D tWide;
uniform vec2 uPx;
uniform float uAspect;
uniform float uSeed;
uniform float uGrain;
uniform float uSharp;
uniform float uFade;
uniform float uDay; // 0 the night's film, 1 a softer one for daylight
flat in float vExposure;
vec3 agxFit(vec3 x) {
  vec3 x2 = x * x, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
// AgX (Troy Sobotka), fitted by Benjamin Wrensch: neon keeps its hue and burns out to white, as on film.
vec3 agx(vec3 v) {
  const mat3 inM = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 outM = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  v = inM * v;
  v = clamp(log2(max(v, vec3(1e-7))), -12.47393, 4.026069);
  v = (v + 12.47393) / 16.5;
  v = agxFit(v);
  // Look: a little more contrast and colour than the neutral curve.
  float l = luma(v);
  v = pow(max(v, vec3(0.0)), vec3(mix(1.42, 1.34, uDay)));
  v = mix(vec3(luma(v)), v, mix(1.36, 1.34, uDay));
  v = outM * v;
  return pow(max(v, vec3(0.0)), vec3(2.2));
}
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 c = vUv - 0.5;
  vec2 a = vec2(uAspect, 1.0);
  float r2 = dot(c * a, c * a);
  vec2 uv = vUv;
  vec3 col = texture(tSrc, uv).rgb;
  if (uSharp > 0.0) {
    vec3 n = texture(tSrc, uv + vec2(uPx.x, 0.0)).rgb + texture(tSrc, uv - vec2(uPx.x, 0.0)).rgb + texture(tSrc, uv + vec2(0.0, uPx.y)).rgb + texture(tSrc, uv - vec2(0.0, uPx.y)).rgb;
    vec3 soft = n * 0.25;
    vec3 diff = clamp(col - soft, -0.35 * (soft + 0.02), 0.35 * (soft + 0.02));
    col = max(col + diff * uSharp, vec3(0.0));
  }
  vec3 bloom = texture(tBloom, uv).rgb;
  vec3 wide = texture(tWide, uv).rgb;
  // Glass scatters a little of everything; film bleeds red around the hottest points.
  col = mix(col, bloom, 0.105);
  col += wide * vec3(0.055, 0.022, 0.030);
  col *= vExposure;
  // Light falls off towards the corners.
  col *= mix(1.0, pow(1.0 / (1.0 + r2 * 0.62), 2.0), mix(0.85, 0.4, uDay));
  col = agx(col);
  // Print: shadows lean violet, highlights stay clean.
  float l = luma(col);
  col += vec3(0.0035, 0.0016, 0.0095) * (1.0 - smoothstep(0.0, 0.22, l)) * (1.0 - uDay);
  vec3 s = toSRGB(clamp(col, 0.0, 1.0));
  vec2 gp = gl_FragCoord.xy + vec2(uSeed * 61.7, uSeed * 37.3);
  float g = (hash(gp) + hash(gp + 17.31) + hash(gp + 41.7)) / 3.0 - 0.5;
  float lg = luma(s);
  s += g * uGrain * (0.35 + 1.0 * smoothstep(0.0, 0.25, lg) * (1.0 - 0.75 * smoothstep(0.45, 1.0, lg)));
  outColor = vec4(s * uFade, 1.0);
}
`;
