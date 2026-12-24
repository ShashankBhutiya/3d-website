import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { MIRROR_LAYER } from "./fx/Film";
import { city, CITY_GLSL, HORIZON_GLSL } from "./light";

/**
 * Night sky after rain: broken low cloud holding the city's own light, stars in the gaps.
 * The moon has the phase and tilt it will really have over Indore on 12 February 2027:
 * a third lit, lying on its back like a boat.
 */
export const MOON_DIR = new THREE.Vector3(0.1165, 0.2924, -0.949).normalize();

export const SKY_GLSL = /* glsl */ `
uniform vec3 uMoonAt;
uniform float uSkyDetail;
${HORIZON_GLSL}
float sfbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= 0.5; }
  return s;
}
vec3 skyBase(vec3 d) {
  float h = max(d.y, 0.0);
  float west = 0.5 - 0.5 * d.z / max(length(d.xz), 1e-3);
  vec3 low = horizonAt(d);
  vec3 mid = mix(vec3(0.018, 0.021, 0.064), vec3(0.036, 0.034, 0.112), west);
  vec3 top = vec3(0.0085, 0.0125, 0.042);
  vec3 c = mix(low, mid, smoothstep(0.0, 0.17, h));
  return mix(c, top, smoothstep(0.12, 0.62, h));
}
vec3 skyAt(vec3 d) {
  float h = d.y;
  vec3 col = skyBase(d);
  float cloud = 0.0;
  if (h > 0.012) {
    vec2 p = d.xz / (h + 0.045) * 1.35 + vec2(uAirTime * 0.0012, 0.0);
    float n = sfbm(p * vec2(1.0, 1.5) + sfbm(p * 0.7 + 4.0) * 0.9);
    float n2 = sfbm(p * vec2(1.0, 1.5) * 1.02 + vec2(0.05, 0.16) + sfbm(p * 0.7 + 4.0) * 0.9);
    cloud = smoothstep(0.46, 0.74, n) * smoothstep(0.012, 0.09, h);
    float edge = clamp((n - n2) * 5.0 + 0.5, 0.0, 1.0);
    // Undersides hold violet and rose from the streets, brighter towards the horizon.
    vec3 lit = mix(vec3(0.155, 0.075, 0.20), vec3(0.055, 0.050, 0.130), smoothstep(0.05, 0.5, h));
    vec3 c = lit * mix(0.35, 1.25, edge) * mix(0.75, 1.0, uGlow);
    col = mix(col, c, cloud * 0.86);
  }
  // Stars, only where the cloud has broken.
  if (h > 0.06) {
    vec2 sp = vec2(atan(d.z, d.x) * 150.0, asin(clamp(h, -1.0, 1.0)) * 150.0);
    vec2 id = floor(sp);
    float r = h12(id);
    vec2 o = fract(sp) - 0.5 - (h22(id + 3.0) - 0.5) * 0.7;
    float s = step(0.984, r) * exp(-dot(o, o) * 320.0);
    col += mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.86, 0.7), step(0.7, fract(r * 91.7))) * s * (0.25 + 1.7 * pow(fract(r * 417.3), 5.0)) * smoothstep(0.06, 0.3, h) * (1.0 - cloud);
  }
  // Moon
  float c = dot(d, uMoonAt);
  if (c > 0.99) {
    vec3 right = normalize(cross(uMoonAt, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, uMoonAt);
    vec2 q = vec2(dot(d, right), dot(d, up)) / 0.0128;
    float r2 = dot(q, q);
    vec3 n = vec3(q, sqrt(max(1.0 - r2, 0.0)));
    vec3 sun = normalize(vec3(-0.13, -0.925, -0.36));
    float disc = 1.0 - smoothstep(0.94, 1.03, r2);
    float seas = 0.72 + 0.28 * vnoise(q * 2.6 + 9.0) * vnoise(q * 5.3 + 2.0) * 1.8;
    float lit = pow(max(dot(n, sun), 0.0), 0.62);
    vec3 m = vec3(1.0, 0.95, 0.86) * (lit * 2.7 * seas + 0.02);
    col = mix(col, m, disc * (1.0 - cloud * 0.8));
    col += vec3(0.85, 0.86, 1.0) * exp(-max(sqrt(r2) - 0.9, 0.0) * 1.15) * 0.05 * (1.0 - cloud * 0.6);
  }
  col += uCyan * uCascade * exp(-abs(h) * 12.0) * 0.06;
  return col;
}
`;

export const skyUniforms = { uMoonAt: { value: MOON_DIR }, uSkyDetail: { value: 1 } };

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

export function Sky() {
  const mesh = useMemo(() => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(10, 3), skyMaterial());
    s.name = "sky";
    s.frustumCulled = false;
    s.renderOrder = 10; // after the city: only the open sky is shaded
    s.layers.enable(MIRROR_LAYER);
    return s;
  }, []);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
    [mesh],
  );
  return <primitive object={mesh} />;
}
