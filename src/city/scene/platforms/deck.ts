import * as THREE from "three";
import { mirror } from "../fx/Film";
import { city, CITY_GLSL } from "../light";
import { LAMP_GLSL, lampUniforms, near } from "../roof/material";
import { POST_GAP, POST_Z } from "../world";

/**
 * Rain-wet paving high above the city: the square on the sky-bridge and the crown of the spire.
 * `round`: laid in rings around the middle, otherwise in long planks of stone.
 */
export const deckMaterial = (round: boolean, middle: THREE.Vector3) =>
  new THREE.ShaderMaterial({
    defines: round ? { ROUND: "", LAMPS_USED: 5 } : { LAMPS_USED: 10 },
    uniforms: { ...city, ...near, ...lampUniforms, ...mirror.uniforms, uMiddle: { value: middle } },
    vertexShader: /* glsl */ `varying vec3 vWP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vWP;
      uniform vec3 uMiddle;
      uniform sampler2D tMirror;
      uniform mat4 uMirrorMat;
      uniform float uMirrorOn;
      ${CITY_GLSL}
      ${LAMP_GLSL}
      const float POST = ${POST_GAP.toFixed(1)};
      float line(float d, float w, float px) { return clamp((w - d) / px + 0.5, 0.0, 1.0) * min(1.0, w * 2.0 / px); }
      void main() {
        vec3 ray = vWP - cameraPosition;
        float range = length(ray);
        ray /= range;
        vec3 V = -ray;
        vec2 p = vWP.xz, dx = dFdx(p) * uFine, dy = dFdy(p) * uFine;
        #ifdef ROUND
          vec2 o = p - uMiddle.xz;
          float r = length(o), ring = floor(r / 1.6), slabs = max(6.0, floor(ring * 1.6 * 6.2832 / 2.6));
          vec2 b = vec2((atan(o.y, o.x) / 6.2832 + 0.5) * slabs + h11(ring) , r / 1.6), size = vec2(max(r, 1.0) * 6.2832 / slabs, 1.6);
        #else
          vec2 size = vec2(2.4, 0.8), b = (p - uMiddle.xz) / size;
          b.x += h11(floor(b.y) + 40.0);
        #endif
        float px = max(length(dx), length(dy)) + 1e-4;
        vec2 f = abs(fract(b) - 0.5);
        float joint = max(line(0.5 - f.x, 0.006 / size.x * 2.0, px / size.x), line(0.5 - f.y, 0.006 / size.y * 2.0, px / size.y));
        float tone = h12(floor(b) + 11.0);
        vec4 c = textureGrad(uConcrete, p / 3.1 + tone * 5.0, dx / 3.1, dy / 3.1);
        vec4 g = textureGrad(uGrime, p / 17.0 + 0.43, dx / 17.0, dy / 17.0);
        // Slabs have settled a little: water stands on some and has run off others
        float lie = g.a + (tone - 0.5) * 0.10 + (c.r - 0.5) * 0.09 - (1.0 - uWet) * 0.44;
        float wet = smoothstep(0.32, 0.47, lie), pool = smoothstep(0.49, 0.525, lie) * (1.0 - joint * 0.6);
        vec3 alb = vec3(0.135, 0.132, 0.140) * (0.72 + 0.4 * tone + 0.4 * c.g) * (1.0 - 0.75 * joint) * (1.0 - 0.45 * wet);
        float rough = mix(mix(0.55, 0.26, wet), 0.045, pool);
        vec2 t = (h22(floor(b) + 5.0) - 0.5) * 0.012;
        vec3 n = normalize(vec3(t.x + (c.r - 0.5) * 0.05 * (1.0 - pool), 1.0, t.y + (c.g - 0.5) * 0.05 * (1.0 - pool)));
        vec3 bd, bs;
        bulbs(vWP, n, V, max(rough, 0.12), 0.03, bd, bs);
        #ifndef ROUND
        {
          // The walkways to either side: a low lamp every ${POST_GAP} m, left and right in turn
          vec2 m = p - uMiddle.xz;
          if (abs(m.x) > 20.0) {
            float a2 = max(rough, 0.12); a2 *= a2;
            for (float k = -1.0; k <= 1.0; k += 1.0) {
              float j = floor(m.x / POST) + k;
              vec3 at = vec3((j + 0.5) * POST, 0.92, mod(j, 2.0) < 0.5 ? ${POST_Z} : -${POST_Z});
              if (abs(at.x) < 24.0) continue;
              vec3 L = at - vec3(m.x, 0.0, m.y);
              float d2 = dot(L, L); L /= sqrt(d2);
              float c2 = max(dot(n, L), 0.0), e = 5.0 * c2 / (d2 + 0.03);
              bd += vec3(1.0, 0.62, 0.30) * e;
              vec3 H = normalize(L + V); float nh = max(dot(n, H), 0.0), dn = nh * nh * (a2 * a2 - 1.0) + 1.0;
              bs += vec3(1.0, 0.62, 0.30) * e * a2 * a2 / (dn * dn) * schlick(0.03, max(dot(L, H), 0.0)) * 0.25 / max(V.y, 0.15);
            }
          }
        }
        #endif
        vec3 E = cityIrradiance(vWP, n) + bd * uGlow;
        float sh = 1.0;
        if (uBody.w > 0.5) {
          vec2 q = p - uBody.xz;
          sh = 1.0 - 0.7 * exp(-dot(q, q) * 9.0);
        }
        vec3 col = alb * E * sh;
        float fr = schlick(0.025, dot(n, V));
        vec3 R = reflect(ray, n), refl;
        if (uMirrorOn > 0.5) {
          vec4 q = uMirrorMat * vec4(vWP, 1.0);
          vec2 uv = q.xy / q.w + n.xz * vec2(0.5, 0.9) * mix(1.0, 0.2, pool);
          float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 7.13));
          float spread = mix(mix(0.12, 0.05, wet), 0.002, pool);
          refl = vec3(0.0);
          for (float i = 0.0; i < 4.0; i++) {
            float k = (i + j) / 4.0 - 0.5;
            refl += textureLod(tMirror, clamp(uv + vec2(k * 0.14 * (mod(i, 2.0) * 2.0 - 1.0), k) * spread, vec2(0.002), vec2(0.998)), mix(mix(3.4, 2.2, wet), 0.0, pool)).rgb;
          }
          refl *= 0.25;
        } else refl = envAt(vec3(R.x, abs(R.y), R.z), rough);
        col += refl * fr * mix(mix(0.34, 0.8, wet), 1.15, pool) * mix(0.3, 1.0, max(uWet, pool)) * (1.0 - 0.6 * joint) + bs * sh * uGlow;
        gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
      }`,
  });
