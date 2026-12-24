import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { starTurn, stationAt } from "../live/astro";
import { heavens } from "../live/heavens";
import { FIGURES, starList } from "../live/stars";
import { MIRROR_LAYER } from "./fx/Film";
import { city, CITY_GLSL, HORIZON_GLSL } from "./light";

/**
 * The sky over Indore as it is right now: sun, moon with its real phase and tilt, the stars and planets where they
 * stand, and cloud in three layers from the weather report. At night low cloud also holds the city's own light.
 */
const CLOUD_GLSL = /* glsl */ `
uniform vec3 uCover;    // how high the noise must rise to be cloud: below 2 km, to 6 km, above
uniform vec2 uDrift;
uniform vec2 uWind;
float sfbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= 0.5; }
  return s;
}
// Where a line of sight goes through each layer; the earth's curve keeps the far end finite.
vec2 through(vec3 d, float bend) { return d.xz / (max(d.y, 0.0) + bend); }
float lowHill(vec2 p) { return sfbm(p + (sfbm(p * 0.7 + 4.0) - 0.48) * 1.1); }
float midHill(vec2 p) { return sfbm(p + 40.0) * 0.72 + 0.28 * vnoise(p * 3.1 + sfbm(p) * 2.0); }
// High cloud is ice, combed out along the wind.
float highHill(vec2 p) {
  vec2 q = vec2(dot(p, uWind), dot(p, vec2(-uWind.y, uWind.x)));
  return sfbm(q * vec2(0.55, 2.0) + (vnoise(q * 0.8 + 11.0) - 0.5) * 2.2 + 80.0);
}
vec2 lowAt(vec3 d) { return through(d, 0.045) * 1.1 - uDrift; }
vec2 midAt(vec3 d) { return through(d, 0.06) * 1.7 - uDrift * 0.55; }
vec2 highAt(vec3 d) { return through(d, 0.09) * 0.95 - uDrift * 0.3; }
float cover(float hill, float at, float soft) { return smoothstep(at - soft, at + soft, hill); }
// Share of a star's light that comes through.
float clearAt(vec3 d) {
  return (1.0 - 0.99 * cover(lowHill(lowAt(d)), uCover.x, 0.05)) * (1.0 - 0.92 * cover(midHill(midAt(d)), uCover.y, 0.07)) * (1.0 - 0.6 * cover(highHill(highAt(d)), uCover.z, 0.12));
}
`;

const SKY_GLSL = /* glsl */ `
uniform vec3 uMoonAt;
uniform vec3 uMoonGlow;
uniform vec3 uSunHigh[3];
uniform vec3 uSunDisc;
uniform float uDayOn;
${HORIZON_GLSL}
${CLOUD_GLSL}
vec3 skyBase(vec3 d) {
  float h = max(d.y, 0.0);
  float west = 0.5 - 0.5 * d.z / max(length(d.xz), 1e-3);
  vec3 low = mix(vec3(0.034, 0.024, 0.072), vec3(0.120, 0.052, 0.128), west * west);
  vec3 mid = mix(vec3(0.018, 0.021, 0.064), vec3(0.036, 0.034, 0.112), west);
  vec3 top = vec3(0.0085, 0.0125, 0.042);
  vec3 c = mix(low, mid, smoothstep(0.0, 0.17, h));
  return mix(c, top, smoothstep(0.12, 0.62, h)) * uNight + daySky(d.xz, h);
}
// One layer of cloud laid over what is behind it. lit: how squarely its near side catches the light, 0–1.
vec3 lay(vec3 behind, vec3 d, float hill, float next, float at, float soft, float dense, vec3 sun, vec3 street, float km) {
  float a = cover(hill, at, soft);
  if (a < 0.004) return behind;
  float deep = smoothstep(at, at + 0.26, hill);
  float lit = clamp((hill - next) * 5.5 + 0.55, 0.0, 1.0);
  float ahead = max(dot(d, uSunAt), 0.0);
  // Day: thin edges glow, thick middles are grey underneath, and the rim near the sun shines
  vec3 c = sun * (mix(0.62, 0.20, deep) * mix(0.45, 1.15, lit) + pow(ahead, 14.0) * (1.0 - deep) * 1.1) + (uDayUp + uDayDown) * mix(0.62, 0.42, deep);
  // Night: the undersides hold violet and rose from the streets; moonlight rims them
  c += street * mix(0.35, 1.25, lit) * uNight + uMoonGlow * (mix(0.8, 0.25, deep) * mix(0.4, 1.0, lit) + 3.0 * pow(max(dot(d, uMoonAt), 0.0), 40.0) * (1.0 - deep));
  // Far cloud is seen through a great deal of air
  float away = exp(-km / (max(d.y, 0.0) + 0.02) / 46.0);
  return mix(behind, mix(behind, c, 0.25 + 0.75 * away), a * dense * smoothstep(0.0, 0.05, d.y));
}
vec3 skyAt(vec3 d) {
  float h = d.y;
  vec3 col = skyBase(d);
  // The moon, a little larger than life; its lit side faces the real sun
  float c = dot(d, uMoonAt);
  if (c > 0.98) {
    vec3 right = normalize(cross(uMoonAt, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, uMoonAt);
    vec2 q = vec2(dot(d, right), dot(d, up)) / 0.0128;
    float r2 = dot(q, q);
    vec3 n = vec3(q, sqrt(max(1.0 - r2, 0.0)));
    vec3 sun = vec3(dot(uSunAt, right), dot(uSunAt, up), -dot(uSunAt, uMoonAt));
    float disc = 1.0 - smoothstep(0.94, 1.03, r2);
    float seas = 0.72 + 0.28 * vnoise(q * 2.6 + 9.0) * vnoise(q * 5.3 + 2.0) * 1.8;
    float lit = pow(max(dot(n, sun), 0.0), 0.62);
    // Low down it reddens like the sun
    vec3 dim = exp(-vec3(0.012, 0.030, 0.075) / (max(uMoonAt.y, 0.0) + 0.035));
    vec3 m = vec3(1.0, 0.95, 0.86) * dim * (lit * 2.7 * seas + 0.02 * uNight);
    float full = 0.5 + 0.5 * dot(uSunAt, -uMoonAt);
    col += m * disc * mix(1.0, 0.45, uDayOn);
    col += vec3(0.85, 0.86, 1.0) * dim * exp(-max(sqrt(r2) - 0.9, 0.0) * mix(1.15, 0.42, full)) * (0.02 + 0.07 * full) * uNight;
  }
  // The sun
  float s = dot(d, uSunAt);
  if (s > 0.99 && h > -0.02) {
    float off = acos(min(s, 1.0)) / 0.0105;
    col += uSunDisc * (13.0 * (1.0 - smoothstep(0.92, 1.05, off)) + 0.35 * exp(-off * 0.42)) * smoothstep(-0.004, 0.004, h);
  }
  if (h > 0.0) {
    vec2 to = normalize(uSunAt.xz + vec2(1e-4, 0.0));
    vec2 look = uDayOn > 0.5 ? to * 0.13 : vec2(0.05, 0.16);
    if (uCover.z < 2.0) {
      vec2 p = highAt(d);
      float n = highHill(p);
      col = lay(col, d, n, n, uCover.z, 0.12, 0.62, uSunHigh[2], vec3(0.030, 0.028, 0.062), 9.0);
    }
    if (uCover.y < 2.0) {
      vec2 p = midAt(d);
      float n = midHill(p);
      col = lay(col, d, n, midHill(p + look), uCover.y, 0.07, 0.94, uSunHigh[1], vec3(0.052, 0.040, 0.095), 4.0);
    }
    if (uCover.x < 2.0) {
      vec2 p = lowAt(d);
      float n = lowHill(p);
      vec3 street = mix(vec3(0.155, 0.075, 0.20), vec3(0.055, 0.050, 0.130), smoothstep(0.05, 0.5, h)) * mix(0.6, 1.0, uGlow);
      col = lay(col, d, n, lowHill(p + look), uCover.x, 0.055, 0.985, uSunHigh[0], street, 1.3);
    }
  }
  col += uCyan * uCascade * exp(-abs(h) * 12.0) * 0.06;
  return col;
}
`;

/** Written by Heavens.tsx. */
export const skyUniforms = {
  uMoonAt: { value: new THREE.Vector3(0, -1, 0) },
  /** Moonlight on cloud; black by day. */
  uMoonGlow: { value: new THREE.Color(0, 0, 0) },
  uSunHigh: { value: [new THREE.Color(0, 0, 0), new THREE.Color(0, 0, 0), new THREE.Color(0, 0, 0)] },
  uSunDisc: { value: new THREE.Color(0, 0, 0) },
  uDayOn: { value: 0 },
  uCover: { value: new THREE.Vector3(9, 9, 9) },
  uDrift: { value: new THREE.Vector2() },
  uWind: { value: new THREE.Vector2(1, 0) },
  /** Faintest star to be seen. */
  uSeen: { value: 4.9 },
  /** 1 while somebody is looking up: the figures are drawn between the stars. */
  uFigures: { value: 0 },
  /** The star chart's axes, turned to the scene's. */
  uStarTurn: { value: new THREE.Matrix3() },
};

export const skyMaterial = () =>
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { ...city, ...skyUniforms },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
          gl_Position = p.xyww;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        ${CITY_GLSL}
        ${SKY_GLSL}
        void main() {
          vec3 d = normalize(vDir);
          vec3 c = skyAt(d);
          c = airInline(c, cameraPosition + d * 4200.0, cameraPosition);
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    });

/** Planets and the space station follow the stars in the same list. */
const EXTRA = 6;

/** Real stars: brightness, colour and place from the Bright Star Catalogue. */
export const starMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { ...city, ...skyUniforms },
    vertexShader: /* glsl */ `
      attribute vec4 aStar; // brightness (magnitude), colour index, seed, 1: already in the scene's axes
      varying vec3 vCol;
      ${CITY_GLSL}
      ${CLOUD_GLSL}
      uniform mat3 uStarTurn;
      uniform vec3 uMoonAt;
      uniform float uSeen;
      uniform float uFigures;
      void main() {
        vec3 d = normalize(aStar.w > 0.5 ? position : uStarTurn * position);
        // Eyes that look up get used to the dark: more stars, and brighter
        float faintest = uSeen + 0.9 * uFigures;
        float seen = smoothstep(faintest + 0.25, faintest - 0.7, aStar.x) * smoothstep(0.004, 0.10, d.y) * exp(-0.055 / (d.y + 0.05)) * step(dot(d, uMoonAt), 0.99990);
        if (seen < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vCol = vec3(0.0); return; }
        seen *= clearAt(d);
        // Steady planets, twinkling stars, more so low in the sky
        float shake = aStar.w > 0.5 ? 0.0 : mix(0.34, 0.12, smoothstep(0.1, 0.8, d.y));
        float tw = 1.0 + shake * sin(uTime * (3.0 + 5.0 * aStar.z) + aStar.z * 91.0) * sin(uTime * 1.7 + aStar.z * 37.0);
        float power = 1.15 * pow(10.0, -0.30 * (aStar.x - 1.0));
        vec3 blue = vec3(0.66, 0.78, 1.0), gold = vec3(1.0, 0.72, 0.44);
        power *= 1.0 + 3.0 * uFigures;
        vCol = mix(blue, mix(vec3(1.0, 0.97, 0.94), gold, smoothstep(0.45, 1.7, aStar.y)), smoothstep(-0.25, 0.45, aStar.y)) * seen * tw * power;
        vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(d, 1.0);
        gl_Position = p.xyww;
        gl_PointSize = 3.0 + 2.2 * clamp(2.0 - aStar.x, 0.0, 3.4) * 0.6 + uFigures;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vCol;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r = dot(q, q);
        gl_FragColor = vec4(vCol * max(exp(-r * 3.6) - 0.027, 0.0) * 1.3, 1.0);
      }
    `,
  });

/** Thin lines between the stars of a constellation. */
const figureMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { ...city, ...skyUniforms },
    vertexShader: /* glsl */ `
      varying float vUp;
      uniform mat3 uStarTurn;
      void main() {
        vec3 d = normalize(uStarTurn * position);
        vUp = d.y;
        vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(d, 1.0);
        gl_Position = p.xyww;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vUp;
      uniform float uFigures;
      uniform float uNight;
      void main() { gl_FragColor = vec4(vec3(0.16, 0.24, 0.42) * uFigures * mix(3.2, 1.0, uNight) * smoothstep(0.02, 0.14, vUp), 1.0); }
    `,
  });

export function Sky() {
  const made = useMemo(() => {
    const root = new THREE.Group();
    root.name = "sky";
    const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(10, 3), skyMaterial());
    const list = starList();
    const n = list.length + EXTRA;
    const at = new Float32Array(n * 3);
    const star = new Float32Array(n * 4);
    list.forEach((s, i) => {
      at.set(s.at, i * 3);
      star.set([s.mag, s.bv, (i * 0.618034) % 1, 0], i * 4);
    });
    for (let i = list.length; i < n; i++) star.set([99, 0.6, 0, 1], i * 4);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(at, 3));
    g.setAttribute("aStar", new THREE.BufferAttribute(star, 4));
    const stars = new THREE.Points(g, starMaterial());
    const ends: number[] = [];
    for (const [, paths] of FIGURES) for (const path of paths) for (let i = 1; i < path.length; i++) ends.push(...list[path[i - 1]].at, ...list[path[i]].at);
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.Float32BufferAttribute(ends, 3));
    const figures = new THREE.LineSegments(lines, figureMaterial());
    root.add(dome, stars, figures);
    for (const [o, order] of [[dome, 10], [stars, 11], [figures, 12]] as const) {
      o.frustumCulled = false;
      o.renderOrder = order; // after the city: only the open sky is shaded
    }
    dome.layers.enable(MIRROR_LAYER);
    stars.layers.enable(MIRROR_LAYER);
    return { root, dome, stars, figures, first: list.length, at: g.getAttribute("position"), star: g.getAttribute("aStar"), ms: 0 };
  }, []);
  useEffect(
    () => () => {
      for (const o of [made.dome, made.stars, made.figures]) {
        o.geometry.dispose();
        o.material.dispose();
      }
    },
    [made],
  );
  useFrame(() => {
    const { ms } = heavens;
    made.stars.visible = skyUniforms.uSeen.value > -5;
    made.figures.visible = skyUniforms.uFigures.value > 0.01;
    if (!made.stars.visible) return;
    const flying = heavens.station ? stationAt(heavens.station, ms) : null;
    const up = !!flying && flying.sunlit && flying.alt > 0;
    if (Math.abs(ms - made.ms) < 5000 && !up && made.star.getX(made.first + EXTRA - 1) > 90) return;
    made.ms = ms;
    skyUniforms.uStarTurn.value.set(...starTurn(ms));
    heavens.planets.forEach((p, i) => {
      made.at.setXYZ(made.first + i, ...p.dir);
      made.star.setX(made.first + i, p.mag);
    });
    const last = made.first + EXTRA - 1;
    if (up) made.at.setXYZ(last, ...flying.dir);
    // About as bright as Venus when it comes close
    made.star.setX(last, up ? -3.4 + 5 * Math.log10(Math.max(flying.km, 420) / 500) : 99);
    made.at.needsUpdate = made.star.needsUpdate = true;
  });
  return <primitive object={made.root} />;
}
