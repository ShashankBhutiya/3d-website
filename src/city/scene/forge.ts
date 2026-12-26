import * as THREE from "three";
import { build } from "./opening";

/**
 * Surface textures made on the graphics card at start-up: no image downloads, and they
 * tile without seams because every noise in them wraps.
 */
const NOISE = /* glsl */ `
precision highp float;
precision highp int;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
uniform sampler2D uNoise;
float hf(ivec2 p, int s) { return texelFetch(uNoise, (p + ivec2(s * 37, s * 101)) & 255, 0).b; }
int wrapi(int a, int n) { return ((a % n) + n) % n; }
// Value noise that repeats every 'per' cells.
float vn(vec2 p, ivec2 per, int s) {
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  ivec2 a = ivec2(wrapi(i.x, per.x), wrapi(i.y, per.y)), b = ivec2(wrapi(i.x + 1, per.x), wrapi(i.y + 1, per.y));
  return mix(mix(hf(a, s), hf(ivec2(b.x, a.y), s), f.x), mix(hf(ivec2(a.x, b.y), s), hf(b, s), f.x), f.y);
}
float fbm(vec2 uv, ivec2 per, int oct, int s) {
  float a = 0.5, t = 0.0, w = 0.0;
  for (int i = 0; i < oct; i++) { t += a * vn(uv * vec2(per), per, s + i); w += a; a *= 0.5; per *= 2; }
  return t / w;
}
// Distance to the nearest and second nearest feature point, wrapping; z: id of the cell.
vec3 cells(vec2 uv, ivec2 per, int s, float jitter) {
  vec2 p = uv * vec2(per); ivec2 i = ivec2(floor(p)); vec2 f = fract(p);
  float d1 = 9.0, d2 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 c = ivec2(wrapi(i.x + x, per.x), wrapi(i.y + y, per.y));
    vec2 o = vec2(float(x), float(y)) + 0.5 + (vec2(hf(c, s), hf(c, s + 1)) - 0.5) * jitter - f;
    float d = dot(o, o);
    if (d < d1) { d2 = d1; d1 = d; id = hf(c, s + 2); } else if (d < d2) d2 = d;
  }
  return vec3(sqrt(d1), sqrt(d2), id);
}
`;

const VERT = /* glsl */ `
in vec3 position; out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const forgeMaterial = (body: string) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: NOISE + body, uniforms: { uNoise: surfaces.uNoise }, depthTest: false, depthWrite: false });

/** Draws one texture as soon as the driver has its program ready; the page is never kept waiting. */
function forge(gl: THREE.WebGLRenderer, size: number, body: string, anisotropy: number) {
  const rt = new THREE.WebGLRenderTarget(size, size, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    anisotropy: Math.min(anisotropy, gl.capabilities.getMaxAnisotropy()),
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = forgeMaterial(body);
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  const s = new THREE.Scene();
  s.add(mesh);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let gone = false;
  const program = build(gl, s, cam, rt, () => gone);
  const free = () => {
    g.dispose();
    m.dispose();
  };
  const done = program().then(() => {
    if (gone) return;
    const was = gl.getRenderTarget();
    gl.setRenderTarget(rt);
    gl.render(s, cam);
    gl.setRenderTarget(was);
    free();
  });
  return {
    texture: rt.texture,
    done,
    dispose() {
      gone = true;
      free();
      rt.dispose();
    },
  };
}

/** Weather on walls. r: vertical rain streaks, g: large blotches, b: fine grain, a: puddle height. */
const GRIME = /* glsl */ `
void main() {
  vec2 uv = vUv;
  float warp = fbm(uv, ivec2(4, 3), 4, 11) - 0.5;
  float thin = fbm(vec2(uv.x + warp * 0.012, uv.y * 0.5 + warp * 0.1), ivec2(150, 4), 3, 23);
  float wide = fbm(vec2(uv.x + warp * 0.03, uv.y), ivec2(34, 3), 4, 31);
  float run = smoothstep(0.5, 0.78, thin) * 0.65 + smoothstep(0.52, 0.8, wide) * 0.6;
  float patches = fbm(uv + warp * 0.05, ivec2(5, 5), 6, 47);
  float grain = fbm(uv, ivec2(120, 120), 3, 61) * 0.6 + vn(uv * 512.0, ivec2(512), 71) * 0.4;
  float pud = fbm(uv + (vec2(fbm(uv, ivec2(6), 3, 83), fbm(uv, ivec2(6), 3, 89)) - 0.5) * 0.12, ivec2(7, 7), 5, 97);
  outColor = vec4(clamp(run, 0.0, 1.0), patches, grain, pud);
}
`;

/** Old rooftop concrete, about 4 m across. r: height, g: tone, b: dampness height, a: cracks. */
const CONCRETE = /* glsl */ `
float crack(vec2 uv, ivec2 per, int s, float w) {
  vec2 q = uv + (vec2(fbm(uv, ivec2(12), 4, s + 5), fbm(uv, ivec2(12), 4, s + 9)) - 0.5) * 0.075;
  vec3 c = cells(q, per, s, 0.95);
  float e = c.y - c.x;
  return 1.0 - smoothstep(0.0, w, e);
}
void main() {
  vec2 uv = vUv;
  float broad = fbm(uv, ivec2(3), 5, 101);
  float mid = fbm(uv, ivec2(14), 5, 113);
  float fine = fbm(uv, ivec2(90), 4, 127);
  float grit = vn(uv * 700.0, ivec2(700), 131);
  // Trowel marks: long shallow arcs.
  float arc = fbm(vec2(uv.x * 1.0 + 0.05 * sin(uv.y * 6.2831853 * 3.0), uv.y), ivec2(5, 60), 3, 139);
  float pits = 1.0 - smoothstep(0.06, 0.2, cells(uv, ivec2(70), 151, 1.0).x);
  pits *= step(0.72, cells(uv, ivec2(70), 151, 1.0).z);
  float big = crack(uv, ivec2(3), 163, 0.022) * smoothstep(0.42, 0.62, fbm(uv, ivec2(5), 3, 167));
  float hair = crack(uv, ivec2(9), 173, 0.02) * smoothstep(0.5, 0.7, fbm(uv, ivec2(6), 3, 179));
  float cr = max(big, hair * 0.6);
  float h = 0.5 + (broad - 0.5) * 0.35 + (mid - 0.5) * 0.24 + (fine - 0.5) * 0.12 + (arc - 0.5) * 0.08 + (grit - 0.5) * 0.05 - pits * 0.12 - cr * 0.25;
  float tone = 0.5 + (mid - 0.5) * 0.5 + (fine - 0.5) * 0.35 + (grit - 0.5) * 0.18 - pits * 0.2;
  float damp = fbm(uv + (vec2(broad, mid) - 0.5) * 0.1, ivec2(4), 6, 191);
  outColor = vec4(clamp(h, 0.0, 1.0), clamp(tone, 0.0, 1.0), damp, cr);
}
`;

/**
 * 256 × 256 random numbers. Red and green hold the same field, green shifted by (37, 17), so one
 * read gives two neighbouring slices of a 3D noise; blue and alpha are fields of their own.
 */
function noiseTexture() {
  const n = 256;
  const field = (s: number) => {
    const out = new Uint8Array(n * n);
    for (let i = 0; i < out.length; i++) {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      out[i] = (s >>> 11) & 255;
    }
    return out;
  };
  const [r, b, a] = [field(0x2545f491), field(0x1b873593), field(0x6d2b79f5)];
  const px = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      px.set([r[i], r[((y + 17) & 255) * n + ((x + 37) & 255)], b[i], a[i]], i * 4);
    }
  const t = new THREE.DataTexture(px, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** Shared texture uniforms; the two weathered ones are filled once per page by `forgeAll`. */
export const surfaces = {
  uNoise: { value: noiseTexture() as THREE.Texture },
  uGrime: { value: null as THREE.Texture | null },
  uConcrete: { value: null as THREE.Texture | null },
};

/** Small programs, but the slowest of all to build: the warm-up sends them first. */
export const forgeMaterials = () => [CONCRETE, GRIME].map(forgeMaterial);

export function forgeAll(gl: THREE.WebGLRenderer, small: boolean) {
  const grime = forge(gl, small ? 512 : 1024, GRIME, 2);
  const concrete = forge(gl, small ? 512 : 1024, CONCRETE, 4);
  surfaces.uGrime.value = grime.texture;
  surfaces.uConcrete.value = concrete.texture;
  return {
    done: Promise.all([grime.done, concrete.done]),
    dispose() {
      grime.dispose();
      concrete.dispose();
    },
  };
}
