import * as THREE from "three";

/**
 * The air over the city after rain: mist that thins with height and takes the colour of
 * whatever light is near it. The same model is used three ways: marched in the film pass
 * (soft beams and glow), solved per pixel for how much of a surface survives the distance,
 * and as a cheap in-shader version for mirror images and the lightest devices.
 *
 * Light nearby is read from a small 3D grid ("light volume") filled once from every sign,
 * landmark and lit letter. Walls read it too, so a magenta sign tints the tower beside it.
 */
export const VOLUME = {
  min: new THREE.Vector3(-960, -16, -1980),
  size: new THREE.Vector3(1920, 640, 2304),
  dims: [60, 20, 72] as const,
};

const blankVolume = () => {
  const t = new THREE.Data3DTexture(new Uint16Array(4), 1, 1, 1);
  t.type = THREE.HalfFloatType;
  t.format = THREE.RGBAFormat;
  t.needsUpdate = true;
  return t;
};

const blankSun = () => {
  const t = new THREE.DepthTexture(1, 1);
  t.compareFunction = THREE.LessEqualCompare;
  return t;
};

/** One object of uniforms, shared by reference between every material that sees the air. */
export const air = {
  /** x: mist density at street level, y: height it thins over (m), z: density everywhere, w: 1 = apply in the material. */
  uAir: { value: new THREE.Vector4(0.0016, 130, 0.0003, 0) },
  uAirLow: { value: new THREE.Color(0.052, 0.047, 0.098) },
  uAirHigh: { value: new THREE.Color(0.014, 0.019, 0.052) },
  uAirWest: { value: new THREE.Color(0.27, 0.13, 0.25) },
  uVol: { value: blankVolume() as THREE.Data3DTexture },
  uVolMin: { value: VOLUME.min },
  uVolInv: { value: new THREE.Vector3(1, 1, 1).divide(VOLUME.size) },
  /** City lights master (0 dark → 1 lit), follows the entrance. */
  uGlow: { value: 1 },
  uAirTime: { value: 0 },
  /* The real sky over Indore; written by Heavens.tsx. */
  /** 1 at night, 0 by day: the colours the city gives its own night sky. */
  uNight: { value: 1 },
  uSunAt: { value: new THREE.Vector3(0, -1, 0) },
  /** Compass direction of the sun, flat (x, z). */
  uSunFlat: { value: new THREE.Vector2(0, -1) },
  /** The one light that casts shadows: the sun, or the moon after dark. Colour: what a white wall facing it sends back. */
  uKeyAt: { value: new THREE.Vector3(0, 1, 0) },
  uKeyCol: { value: new THREE.Color(0, 0, 0) },
  /** What the open air shines by day, looking level: towards the sun, sideways, away from it. */
  uDayNear: { value: [new THREE.Color(0, 0, 0), new THREE.Color(0, 0, 0), new THREE.Color(0, 0, 0)] },
  /** What the sun sees: the whole city in the left half, the place the camera is at in the right (SunShadow.tsx). */
  uSunMap: { value: blankSun() as THREE.DepthTexture },
  uSunCity: { value: new THREE.Matrix4().makeScale(0, 0, 0) },
  uSunNear: { value: new THREE.Matrix4().makeScale(0, 0, 0) },
  /** Metres per pixel of the near view and of the whole city's. */
  uSunGrain: { value: new THREE.Vector2(0.05, 1) },
};

export const AIR_GLSL = /* glsl */ `
uniform vec4 uAir;
uniform vec3 uAirLow;
uniform vec3 uAirHigh;
uniform vec3 uAirWest;
uniform highp sampler3D uVol;
uniform vec3 uVolMin;
uniform vec3 uVolInv;
uniform float uGlow;
uniform float uAirTime;
uniform float uNight;
uniform vec3 uSunAt;
uniform vec2 uSunFlat;
uniform vec3 uKeyAt;
uniform vec3 uKeyCol;
uniform vec3 uDayNear[3];
uniform highp sampler2DShadow uSunMap;
uniform mat4 uSunCity;
uniform mat4 uSunNear;
uniform vec2 uSunGrain;
// 1 where the sun (or the moon) reaches a point, 0 in shadow. n: which way the surface faces (it must not shade itself), o: a nudge in shadow-map pixels.
float sunReaches(vec3 p, vec3 n, vec2 o) {
  vec2 px = 1.0 / vec2(textureSize(uSunMap, 0));
  vec4 q = uSunNear * vec4(p + n * uSunGrain.x * 2.0, 1.0);
  vec2 e = min(q.xy, 1.0 - q.xy);
  if (q.w > 0.5 && min(e.x, e.y) > 0.012 && q.z > 0.0 && q.z < 1.0) return textureLod(uSunMap, vec3(vec2(0.5 + q.x * 0.5, q.y) + o * px, q.z), 0.0);
  q = uSunCity * vec4(p + n * uSunGrain.y * 1.8, 1.0);
  e = min(q.xy, 1.0 - q.xy);
  if (q.w > 0.5 && min(e.x, e.y) > 0.004 && q.z > 0.0 && q.z < 1.0) return textureLod(uSunMap, vec3(vec2(q.x * 0.5, q.y) + o * px, q.z), 0.0);
  return 1.0;
}
// The day in the air, looking along rd: brighter and warmer towards the sun.
vec3 airDay(vec3 rd) {
  float c = dot(rd.xz, uSunFlat) / max(length(rd.xz), 1e-3);
  return c > 0.0 ? mix(uDayNear[1], uDayNear[0], pow(c, 9.0)) : mix(uDayNear[1], uDayNear[2], c * c);
}
// Light arriving at a point from the signs around it (rgb irradiance).
vec3 volumeAt(vec3 p) {
  vec3 q = (p - uVolMin) * uVolInv;
  vec3 e = smoothstep(vec3(0.0), vec3(0.06), q) * smoothstep(vec3(1.0), vec3(0.94), q);
  return textureLod(uVol, q, 0.0).rgb * (e.x * e.z * e.y) * uGlow;
}
// Optical depth of a straight path: exponential mist plus a thin constant part.
float airTau(float y0, float dy, float s) {
  float k = dy / uAir.y;
  float e = abs(k * s) < 1e-3 ? s : (1.0 - exp(-k * s)) / k;
  return uAir.x * exp(-max(y0, -20.0) / uAir.y) * e + uAir.z * s;
}
float airClear(vec3 ro, vec3 rd, float s) { return exp(-airTau(ro.y, rd.y, s)); }
// Light the mist gives off at a point, seen along rd: skylight, afterglow in the west, and the city itself.
vec3 airSource(vec3 p, vec3 rd) {
  float h = clamp(p.y / 420.0, 0.0, 1.0);
  vec3 s = mix(uAirLow, uAirHigh, sqrt(h));
  float west = max(-rd.z, 0.0);
  s += uAirWest * (0.10 + 0.5 * pow(west, 6.0)) * exp(-max(p.y, 0.0) / 190.0) * exp(-abs(rd.y) * 5.0);
  s *= uNight;
  // The streets glow from below.
  s += vec3(0.17, 0.13, 0.125) * exp(-max(p.y, 0.0) / 34.0) * uGlow;
  s += volumeAt(p) * 0.17;
  return s;
}
// The day's share of it: half comes from the whole sky, half straight from the sun (so it is missing in shadow).
vec3 airSunny(vec3 rd, float open_) { return airDay(rd) * (0.42 + 0.58 * open_); }
// Last step of every material. Also stops the odd broken pixel, which a blurred mirror image would smear into a blot.
vec3 airInline(vec3 col, vec3 wp, vec3 eye) {
  col = min(max(col, vec3(0.0)), vec3(2000.0));
  if (uAir.w < 0.5) return col;
  vec3 v = wp - eye;
  float d = length(v);
  vec3 rd = v / max(d, 1e-3);
  float T = airClear(eye, rd, min(d, 4200.0));
  vec3 mid = eye + rd * min(d, 1500.0) * 0.72;
  return col * T + (airSource(mid, rd) + airSunny(rd, 0.8)) * (1.0 - T);
}
`;

export interface GlowSource {
  x: number;
  y: number;
  z: number;
  /** Radiant intensity (radiance × area), linear rgb. */
  r: number;
  g: number;
  b: number;
  /** Distance at which it stops mattering. */
  reach: number;
  /** Rough half-size of the source, softens the centre. */
  soft?: number;
}

/** Splat every light source into the grid. A few milliseconds for a few hundred sources. */
export function buildVolume(sources: GlowSource[]) {
  const [nx, ny, nz] = VOLUME.dims;
  const cell = new THREE.Vector3(VOLUME.size.x / nx, VOLUME.size.y / ny, VOLUME.size.z / nz);
  const acc = new Float32Array(nx * ny * nz * 3);
  for (const s of sources) {
    const gx = (s.x - VOLUME.min.x) / cell.x - 0.5;
    const gy = (s.y - VOLUME.min.y) / cell.y - 0.5;
    const gz = (s.z - VOLUME.min.z) / cell.z - 0.5;
    const rx = s.reach / cell.x;
    const ry = s.reach / cell.y;
    const rz = s.reach / cell.z;
    const soft = Math.pow(Math.max(s.soft ?? 0, 13), 2);
    const R2 = s.reach * s.reach;
    for (let k = Math.max(0, Math.ceil(gz - rz)); k <= Math.min(nz - 1, Math.floor(gz + rz)); k++) {
      const dz = (k - gz) * cell.z;
      for (let j = Math.max(0, Math.ceil(gy - ry)); j <= Math.min(ny - 1, Math.floor(gy + ry)); j++) {
        const dy = (j - gy) * cell.y;
        for (let i = Math.max(0, Math.ceil(gx - rx)); i <= Math.min(nx - 1, Math.floor(gx + rx)); i++) {
          const dx = (i - gx) * cell.x;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > R2) continue;
          const w = 1 - d2 / R2;
          const f = (w * w) / (d2 + soft);
          const o = (i + nx * (j + ny * k)) * 3;
          acc[o] += s.r * f;
          acc[o + 1] += s.g * f;
          acc[o + 2] += s.b * f;
        }
      }
    }
  }
  const half = new Uint16Array(nx * ny * nz * 4);
  for (let i = 0, n = nx * ny * nz; i < n; i++) {
    half[i * 4] = THREE.DataUtils.toHalfFloat(Math.min(acc[i * 3], 200));
    half[i * 4 + 1] = THREE.DataUtils.toHalfFloat(Math.min(acc[i * 3 + 1], 200));
    half[i * 4 + 2] = THREE.DataUtils.toHalfFloat(Math.min(acc[i * 3 + 2], 200));
    half[i * 4 + 3] = THREE.DataUtils.toHalfFloat(1);
  }
  const tex = new THREE.Data3DTexture(half, nx, ny, nz);
  tex.type = THREE.HalfFloatType;
  tex.format = THREE.RGBAFormat;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.ClampToEdgeWrapping;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
}
