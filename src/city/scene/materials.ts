import * as THREE from "three";
import { glslHash } from "../../shared/three/random";
import { FOG_GLSL, fogUniforms } from "./Towers";
import { C } from "./world";

/**
 * The city's illustrative surface: height gradient, two-tone moonlit planes,
 * emissive accent bands, rim light and atmospheric fog. Works on plain and
 * instanced meshes. `uLit` (world-space Y) lights bands below it — used for
 * the spire's floors climbing with the timeline.
 */
export function stylized({
  accent = C.cyan,
  bandEvery = 0,
  bandWidth = 0.6,
  bandGlow = 0.6,
  windows = true,
  low = C.facadeLow,
  high = C.facadeHigh,
  fogDensity = 0.00062,
}: {
  accent?: THREE.Color;
  bandEvery?: number;
  bandWidth?: number;
  bandGlow?: number;
  windows?: boolean;
  low?: THREE.Color;
  high?: THREE.Color;
  fogDensity?: number;
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uAccent: { value: accent.clone() },
      uBoost: { value: 0 },
      uLit: { value: -1 },
      uIgnite: { value: 1 },
      uCascade: { value: 0 },
      uLow: { value: low },
      uHigh: { value: high },
      uHaze: { value: C.hazeLow },
      uMoonDir: { value: new THREE.Vector3(-0.35, 0.45, -0.82).normalize() },
      ...fogUniforms(fogDensity),
    },
    // GLSL's preprocessor only compares integers, so the band switch is its own define.
    defines: {
      HAS_BANDS: bandEvery > 0 ? 1 : 0,
      BAND_EVERY: Math.max(bandEvery, 1).toFixed(2),
      BAND_WIDTH: bandWidth.toFixed(2),
      BAND_GLOW: bandGlow.toFixed(2),
      WINDOWS: windows ? 1 : 0,
    },
    vertexShader: /* glsl */ `
      varying vec3 vWP;
      varying vec3 vN;
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
          m = m * instanceMatrix;
        #endif
        vec4 wp = m * vec4(position, 1.0);
        vWP = wp.xyz;
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uAccent;
      uniform float uBoost;
      uniform float uLit;
      uniform float uIgnite;
      uniform float uCascade;
      uniform vec3 uLow;
      uniform vec3 uHigh;
      uniform vec3 uHaze;
      uniform vec3 uMoonDir;
      varying vec3 vWP;
      varying vec3 vN;
      ${glslHash}
      ${FOG_GLSL}
      void main() {
        vec3 n = normalize(vN);
        vec3 V = normalize(cameraPosition - vWP);
        vec3 col = mix(uLow, uHigh, smoothstep(0.0, 520.0, vWP.y));
        col *= 0.6 + 0.52 * smoothstep(-0.25, 0.7, dot(n, uMoonDir));
        #if WINDOWS == 1
          if (abs(n.y) < 0.5) {
            vec2 uv = vec2(dot(vWP.xz, normalize(vec2(-n.z, n.x))), vWP.y);
            vec2 cell = uv / vec2(3.0, 3.6);
            vec2 f = fract(cell);
            vec2 fw = fwidth(cell);
            float detail = clamp(1.6 - max(fw.x, fw.y) * 2.2, 0.0, 1.0);
            float r = hash12(floor(cell) + 3.7);
            float lit = step(0.66 - uCascade * 0.3, r) * step(0.3, hash12(vec2(floor(cell.y), 5.0)));
            float w = step(0.18, f.x) * step(f.x, 0.82) * step(0.3, f.y) * step(f.y, 0.78);
            vec3 wc = mix(vec3(0.6, 0.85, 1.0), uAccent, 0.35);
            col += mix(wc * 0.04, wc * w * lit * 0.8, detail) * uIgnite;
          }
        #endif
        #if HAS_BANDS == 1
          float b = abs(fract(vWP.y / BAND_EVERY) - 0.5) * BAND_EVERY;
          float band = 1.0 - smoothstep(BAND_WIDTH * 0.5, BAND_WIDTH * 0.5 + fwidth(vWP.y) * 1.5, b);
          float litBand = uLit < 0.0 ? 1.0 : (0.18 + 0.82 * step(vWP.y, uLit));
          col += uAccent * band * BAND_GLOW * litBand * (1.0 + uBoost * 2.2 + uCascade * 0.8) * uIgnite;
        #endif
        col += uAccent * uBoost * 0.06;
        col += uHaze * pow(1.0 - max(dot(n, V), 0.0), 3.0) * 0.4;
        col = applyFog(col, vWP);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/** Emissive "neon" material (HDR so bloom catches it), faded by the same fog. */
export function neon(color: THREE.Color, intensity = 2.4, fogDensity = 0.00062) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color.clone() }, uIntensity: { value: intensity }, ...fogUniforms(fogDensity) },
    vertexShader: /* glsl */ `
      varying vec3 vWP;
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
          m = m * instanceMatrix;
        #endif
        vec4 wp = m * vec4(position, 1.0);
        vWP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vWP;
      ${FOG_GLSL}
      void main() {
        vec3 col = applyFog(uColor * uIntensity, vWP);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
