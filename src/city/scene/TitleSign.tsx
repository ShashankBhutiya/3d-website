import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { event } from "../../shared/content/event";
import { live } from "./director";
import { castSun } from "./SunShadow";
import { MIRROR_LAYER } from "./fx/Film";
import { city, CITY_GLSL } from "./light";
import { TITLE_GLYPHS } from "./titleGlyphs";
import { SIGN_FACE, signFont } from "./screens/font";
import { TITLE, titleBaseY, titleScale, world } from "./world";

const EM = TITLE.size;
const DEPTH = 6.5;
/** Where the letters stand above the group origin (feet on the steel frame). */
const BASE = 10.6;
/** Distance-to-edge map over the whole word, metres per texel. */
const CELL = 1.1;
const REACH = 9;

type P2 = [number, number];

function parse(path: string, dx: number, k: number) {
  const contours: { shape: THREE.Path; pts: P2[] }[] = [];
  let cur: THREE.Path | null = null;
  for (const m of path.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const a = m[2].trim().split(/\s+/).map(Number);
    const X = (i: number) => dx + a[i] * k;
    const Y = (i: number) => a[i] * k;
    if (m[1] === "M") cur = new THREE.Path().moveTo(X(0), Y(1));
    else if (m[1] === "L") cur!.lineTo(X(0), Y(1));
    else if (m[1] === "Q") cur!.quadraticCurveTo(X(0), Y(1), X(2), Y(3));
    else contours.push({ shape: cur!, pts: cur!.getPoints(8).map((p) => [p.x, p.y]) });
  }
  return contours;
}
const area = (p: P2[]) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0) / 2;

/** The event name as real channel letters: lit acrylic faces, metal sides, a glowing tube around each edge. */
function buildLetters(word: string) {
  const k = EM / 1000;
  const gap = 15 * k;
  const glyphs = [...word].map((c) => TITLE_GLYPHS[c]);
  if (glyphs.some((g) => !g)) return null;
  const width = glyphs.reduce((s, g) => s + g[0] * k + gap, -gap);
  let x = -width / 2;
  const shapes: THREE.Shape[] = [];
  const lines: P2[][] = [];
  for (const [adv, path] of glyphs) {
    const cs = parse(path, x, k);
    const outer = cs.filter((c) => area(c.pts) < 0);
    const holes = cs.filter((c) => area(c.pts) >= 0);
    // TrueType outlines run clockwise; counters the other way.
    for (const o of outer) {
      const s = new THREE.Shape();
      s.curves = o.shape.curves;
      s.holes = holes.map((h) => h.shape);
      shapes.push(s);
    }
    cs.forEach((c) => lines.push(c.pts));
    x += adv * k + gap;
  }
  const geometry = new THREE.ExtrudeGeometry(shapes, { depth: DEPTH, bevelEnabled: false, curveSegments: 10 });
  geometry.translate(0, 0, -DEPTH);

  // How far each point of the word is from the nearest letter edge.
  const H = 0.76 * EM;
  const nx = Math.ceil(width / CELL);
  const ny = Math.ceil(H / CELL);
  const far = new Float32Array(nx * ny).fill(REACH * REACH);
  const x0 = -width / 2 + 0.5 * CELL;
  const y0 = -0.015 * EM + 0.5 * CELL;
  const span = (lo: number, hi: number, from: number, n: number) => [Math.max(0, Math.ceil((Math.min(lo, hi) - REACH - from) / CELL)), Math.min(n - 1, Math.floor((Math.max(lo, hi) + REACH - from) / CELL))];
  for (const l of lines)
    l.forEach(([ax, ay], n) => {
      const [bx, by] = l[(n + 1) % l.length];
      const [ex, ey] = [bx - ax, by - ay];
      const len = ex * ex + ey * ey || 1;
      const [i0, i1] = span(ax, bx, x0, nx);
      const [j0, j1] = span(ay, by, y0, ny);
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const dx = x0 + i * CELL - ax;
          const dy = y0 + j * CELL - ay;
          const s = Math.max(0, Math.min(1, (dx * ex + dy * ey) / len));
          const d = (dx - ex * s) ** 2 + (dy - ey * s) ** 2;
          if (d < far[j * nx + i]) far[j * nx + i] = d;
        }
    });
  const data = Uint8Array.from(far, (d) => (Math.sqrt(d) / REACH) * 255);
  const edge = new THREE.DataTexture(data, nx, ny, THREE.RedFormat);
  edge.minFilter = edge.magFilter = THREE.LinearFilter;
  edge.unpackAlignment = 1;
  edge.needsUpdate = true;
  return { geometry, edge, width, rect: new THREE.Vector4(-width / 2, -0.015 * EM, 1 / (nx * CELL), 1 / (ny * CELL)) };
}

const VERT = /* glsl */ `
varying vec3 vWP; varying vec3 vL; varying vec3 vN;
void main() { vL = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;

const FACE = /* glsl */ `
varying vec3 vWP; varying vec3 vL; varying vec3 vN;
uniform sampler2D uEdge; uniform vec4 uRect; uniform float uPower;
${CITY_GLSL}
void main() {
  float d = texture(uEdge, (vL.xy - uRect.xy) * uRect.zw).r * ${REACH.toFixed(1)};
  float px = max(fwidth(vL.x), fwidth(vL.y));
  // Metal trim, then the milk-white face, brighter over the rows of LEDs behind it.
  float trim = 1.0 - smoothstep(0.45, 0.45 + px, d);
  float body = 0.30 + 0.70 * smoothstep(0.2, 7.5, d);
  vec2 m = vL.xy / 1.55;
  vec2 q = fract(m) - 0.5;
  float dots = exp(-dot(q, q) * 9.0);
  float fade = clamp(1.0 - px * 1.5, 0.0, 1.0);
  body *= mix(1.0, 0.82 + 0.55 * dots, fade);
  // Acrylic comes in sheets; each run of LEDs ages a little differently.
  vec2 sheet = floor(vL.xy / vec2(9.0, 16.0));
  body *= 0.90 + 0.16 * h12(sheet + 3.0);
  // One or two are tired.
  body *= mix(1.0, 0.72 + 0.16 * vnoise(vec2(uTime * 5.0, sheet.x * 7.0)), step(0.975, h12(sheet + 8.0)));
  vec2 js = abs(fract(vL.xy / vec2(9.0, 16.0)) - 0.5) * vec2(9.0, 16.0);
  body *= 1.0 - 0.22 * fade * max(smoothstep(4.42, 4.48, js.x), smoothstep(7.92, 7.98, js.y));
  // By day the milk-white sheets catch the light themselves; the lamps behind them stay on, turned down.
  vec3 lit = vec3(0.86, 0.93, 1.05) * body * uPower * mix(0.42, 1.0, uNight) + vec3(0.74, 0.76, 0.80) * dayLight(vWP, vN) * (0.8 + 0.2 * body);
  vec3 col = mix(lit, vec3(0.05) * cityIrradiance(vWP, vN) + uCyan * 0.9 * uGlow, trim);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;

const SIDE = /* glsl */ `
varying vec3 vWP; varying vec3 vL; varying vec3 vN;
uniform float uPower;
${CITY_GLSL}
void main() {
  vec3 n = normalize(vN);
  vec3 ray = normalize(vWP - cameraPosition);
  float back = (vL.z + ${DEPTH.toFixed(1)}) / ${DEPTH.toFixed(1)}; // 0 at the back edge, 1 at the face
  vec4 cc = texture(uConcrete, vec2(vL.x + vL.y, vL.z) / 7.0);
  vec3 alb = vec3(0.16, 0.17, 0.21) * (0.6 + 0.7 * cc.g);
  vec3 col = alb * cityIrradiance(vWP, n) + envAt(reflect(ray, n), 0.35) * schlick(0.12, dot(-ray, n)) * 0.8;
  // Halo tube behind the letter washes its own sides and the frame.
  col += uCyan * uPower * (0.34 * exp(-back * 7.0) + 0.05 * exp(-back * 1.6)) * mix(0.12, 1.0, uNight);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;

/** Text running along the top of the building under the name, on a dot-matrix strip. */
function useTicker() {
  const made = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 64;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    const words = [event.edition, event.kind, event.location.hub].map((s) => s.toUpperCase()).join("   ·   ");
    const draw = () => {
      const g = c.getContext("2d")!;
      g.fillStyle = "#000";
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#fff";
      g.font = `44px ${SIGN_FACE}`;
      g.textBaseline = "middle";
      const one = g.measureText(words + "   ·   ").width;
      const n = Math.max(1, Math.round(c.width / one));
      g.setTransform(c.width / (one * n), 0, 0, 1, 0, 0);
      for (let i = 0; i < n; i++) g.fillText(words + "   ·   ", i * one, 34);
      g.setTransform(1, 0, 0, 1, 0, 0);
      tex.needsUpdate = true;
    };
    draw();
    void signFont().then(draw);
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...city, uText: { value: tex }, uPower: { value: 1 } },
      vertexShader: /* glsl */ `varying vec2 vU; varying vec3 vWP; void main() { vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `
        varying vec2 vU; varying vec3 vWP; uniform sampler2D uText; uniform float uPower;
        ${CITY_GLSL}
        void main() {
          vec2 m = vU * vec2(640.0, 13.0);
          float px = max(fwidth(m.x), fwidth(m.y));
          vec2 cell = vec2(0.5);
          // Too far off to tell the dots apart: plain lettering, as the eye would see it.
          float blur = clamp(px * 1.6 - 0.2, 0.0, 1.0);
          vec2 id = mix((floor(m / cell) + 0.5) * cell, m, blur);
          float t = texture(uText, vec2(id.x / 416.0 + uTime * 0.010, id.y / 13.0)).r;
          vec2 q = fract(m / cell) - 0.5;
          float dot_ = mix(smoothstep(0.42, 0.30, length(q)) * 1.7, 0.75, clamp(px * 1.6, 0.0, 1.0));
          vec3 col = vec3(0.010, 0.012, 0.022) + uCyan * smoothstep(0.3 - 0.25 * blur, 0.7, t) * dot_ * 6.5 * uPower * mix(1.5, 1.0, uNight);
          gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(640, 13), mat);
    mesh.position.set(TITLE.position.x, TITLE.plinthHeight - 13, TITLE.position.z + 17.4);
    mesh.layers.enable(MIRROR_LAYER);
    return { mesh, mat, tex };
  }, []);
  useEffect(
    () => () => {
      made.mesh.geometry.dispose();
      made.mat.dispose();
      made.tex.dispose();
    },
    [made],
  );
  return made;
}

export function letterMaterials(edge: THREE.Texture | null, rect: THREE.Vector4 | null) {
  const face = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FACE, uniforms: { ...city, uEdge: { value: edge }, uRect: { value: rect }, uPower: { value: 5 } } });
  return [face, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SIDE, uniforms: { ...city, uPower: face.uniforms.uPower } })];
}

export function TitleSign() {
  const ref = useRef<THREE.Group>(null);
  const ticker = useTicker();
  const made = useMemo(() => {
    const l = buildLetters(event.shortName.toUpperCase());
    if (!l) return null;
    const [face, side] = letterMaterials(l.edge, l.rect);
    const mesh = new THREE.Mesh(l.geometry, [face, side]);
    mesh.position.y = BASE;
    mesh.layers.enable(MIRROR_LAYER);
    return { ...l, face, side, mesh };
  }, []);
  useEffect(
    () => () => {
      made?.geometry.dispose();
      made?.edge.dispose();
      made?.face.dispose();
      made?.side.dispose();
    },
    [made],
  );
  useEffect(() => (made ? castSun(made.mesh) : undefined), [made]);
  useFrame(({ size }) => {
    const k = 0.62 + 0.38 * world.ignition + world.cascade * 0.5;
    // Phones see a narrow slice of the skyline: the name shrinks (and lifts clear of the rooftops) to stay whole.
    const s = titleScale(size.width / Math.max(1, size.height));
    const g = ref.current;
    if (g) {
      g.scale.setScalar(s);
      g.position.y = titleBaseY(s);
      // From straight above (the districts shot) the upright lettering only reads as a smear.
      g.visible = live.f < 3.6 || live.f > 6.9;
    }
    if (made) made.face.uniforms.uPower.value = 8.0 * k;
    ticker.mat.uniforms.uPower.value = 0.4 + 0.6 * world.ignition;
  });
  return (
    <>
      <group ref={ref} name="title" position={[TITLE.position.x, TITLE.plinthHeight - 4, TITLE.position.z]}>
        {made && <primitive object={made.mesh} />}
      </group>
      <primitive object={ticker.mesh} />
    </>
  );
}
