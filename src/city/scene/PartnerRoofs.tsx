import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import osenLogo from "../assets/partners/osen-night.webp";
import skillfulLogo from "../assets/partners/skillful-night.webp";
import { MIRROR_LAYER } from "./fx/Film";
import { castAll } from "./SunShadow";
import { ROOF_BOARD, type CityLayout, type RoofSign } from "./layout";
import { city, CITY_GLSL } from "./light";
import { opening } from "./opening";
import { Build, structureMaterial } from "./structures";

/**
 * The collaboration partners' logos, lit up on two roofs either side of the event name (layout.ts
 * decides where). It is each brand's own artwork for dark backgrounds, on a dark board, so it reads
 * in front of a wall of lit windows as well as in front of the sky.
 * Screens too narrow to show both signs get the same artwork in the page (.cy-hero__partner).
 */

/** Both signs fit into the opening shot. city.css asks the same question before it hides the page's own logos. */
const FIT = "(min-aspect-ratio: 8/5)";

const ART: Record<RoofSign["id"], { src: string; /** share of the board's width */ wide: number }> = {
  skillful: { src: skillfulLogo, wide: 0.81 },
  osen: { src: osenLogo, wide: 0.765 },
};

/** Texels across one board. */
const ACROSS = 1024;
const { w: W, h: H } = ROOF_BOARD;
const THICK = 1.8;

type V3 = [number, number, number];

/** A point on a sign: metres to the right of its middle, up, and out towards the viewer. */
const placer = (s: RoofSign) => {
  const c = Math.cos(s.rotY);
  const n = Math.sin(s.rotY);
  return (x: number, y: number, z = 0): V3 => [s.position.x + x * c + z * n, s.position.y + y, s.position.z - x * n + z * c];
};

/** Both logos on one sheet, one above the other. */
function useSheet(signs: RoofSign[]) {
  const sheet = useMemo(() => {
    const canvas = document.createElement("canvas");
    const tall = Math.round((ACROSS * H) / W);
    canvas.width = ACROSS;
    canvas.height = tall * signs.length;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.premultiplyAlpha = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = 8;
    const draw = async () => {
      const art = await Promise.all(
        signs.map(async ({ id }) => {
          const img = new Image();
          img.src = ART[id].src;
          await img.decode();
          return img;
        }),
      );
      const g = canvas.getContext("2d")!;
      art.forEach((img, i) => {
        const w = ACROSS * ART[signs[i].id].wide;
        const h = (w * img.naturalHeight) / img.naturalWidth;
        g.drawImage(img, (ACROSS - w) / 2, (i + 0.5) * tall - h / 2, w, h);
      });
      tex.needsUpdate = true;
    };
    void opening.needs(draw());
    return tex;
  }, [signs]);
  useEffect(() => () => sheet.dispose(), [sheet]);
  return sheet;
}

/** The lit fronts. */
function boards(signs: RoofSign[]) {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const at: number[] = [];
  const tone: number[] = [];
  const ix: number[] = [];
  signs.forEach((s, i) => {
    const p = placer(s);
    const top = 1 - i / signs.length;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      pos.push(...p((x * W) / 2, (y * H) / 2));
      nor.push(Math.sin(s.rotY), 0, Math.cos(s.rotY));
      uv.push((x + 1) / 2, top - (1 - (y + 1) / 2) / signs.length);
      at.push((x * W) / 2, (y * H) / 2);
      tone.push(s.tone.r, s.tone.g, s.tone.b);
    }
    ix.push(...[0, 1, 2, 0, 2, 3].map((k) => i * 4 + k));
  });
  const g = new THREE.BufferGeometry();
  const f = (name: string, a: number[], n: number) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(a), n));
  f("position", pos, 3);
  f("normal", nor, 3);
  f("uv", uv, 2);
  f("aAt", at, 2);
  f("aTone", tone, 3);
  g.setIndex(ix);
  return g;
}

/** Cases, posts and braces. */
function steelwork(signs: RoofSign[]) {
  const b = new Build();
  signs.forEach((s, i) => {
    const p = placer(s);
    const shell = { seed: 0.21 + i * 0.4, style: 8 };
    const steel = { seed: 0.15 + i * 0.3, style: 11 };
    const [x, y, z] = [W / 2, H / 2, -THICK];
    b.quad(p(x, -y, z), p(-x, -y, z), p(-x, y, z), p(x, y, z), shell);
    b.quad(p(x, -y, 0), p(x, -y, z), p(x, y, z), p(x, y, 0), shell);
    b.quad(p(-x, -y, z), p(-x, -y, 0), p(-x, y, 0), p(-x, y, z), shell);
    b.quad(p(-x, y, 0), p(x, y, 0), p(x, y, z), p(-x, y, z), shell);
    b.quad(p(-x, -y, z), p(x, -y, z), p(x, -y, 0), p(-x, -y, 0), shell);
    // Posts stand well inside the roof's edge; the board reaches a little over it.
    const foot = s.roofY - s.position.y;
    const posts = [-24, -14.4, -4.8, 4.8, 14.4, 24];
    posts.forEach((q, k) => {
      b.bar(p(q, foot, -1.2), p(q, y - 3, z - 0.5), 0.95, steel);
      b.bar(p(q, foot, z - 13), p(q, y - 6, z - 0.5), 0.7, steel);
      const next = posts[k + 1];
      if (next === undefined) return;
      b.bar(p(q, foot, -1.2), p(next, -y, -1.2), 0.55, steel);
      b.bar(p(next, foot, -1.2), p(q, -y, -1.2), 0.55, steel);
    });
    // The catwalk the bulbs are changed from.
    b.bar(p(-x, -y - 0.7, 0.9), p(x, -y - 0.7, 0.9), 0.8, steel);
  });
  return b.geometry();
}

const VERT = /* glsl */ `
attribute vec2 aAt;
attribute vec3 aTone;
varying vec3 vWP; varying vec3 vN; varying vec2 vUv; varying vec2 vAt; flat varying vec3 vTone;
void main() { vN = mat3(modelMatrix) * normal; vUv = uv; vAt = aAt; vTone = aTone; vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;

const FRAG = /* glsl */ `
varying vec3 vWP; varying vec3 vN; varying vec2 vUv; varying vec2 vAt; flat varying vec3 vTone;
uniform sampler2D uSheet;
${CITY_GLSL}
void main() {
  float px = max(max(fwidth(vAt.x), fwidth(vAt.y)) * uFine, 1e-3);
  // As the city comes on, each sign strikes with a stutter, then holds.
  float turn = uMains - vTone.g * 0.12;
  float on = smoothstep(0.46, 0.48, turn) * mix(step(0.45, h11(floor(uTime * 15.0) + vTone.g * 90.0)), 1.0, smoothstep(0.60, 0.68, turn)) * (0.25 + 0.75 * uMains);

  // Dark sheet metal, washed by the logo in front of it and by the tube round the edge.
  vec2 sheet = vec2(${(W / 10).toFixed(3)}, ${(H / 4).toFixed(3)});
  vec2 j = (0.5 - abs(fract(vAt / sheet) - 0.5)) * sheet;
  float seam = (1.0 - smoothstep(0.05, 0.05 + px, min(j.x, j.y))) * clamp(1.4 - px * 2.5, 0.0, 1.0);
  vec3 col = vec3(0.030, 0.031, 0.044) * (1.0 - 0.7 * seam) * cityIrradiance(vWP, normalize(vN));
  float spill = 0.55 * textureLod(uSheet, vUv, 4.0).a + 0.45 * textureLod(uSheet, vUv, 5.5).a;
  vec2 e = vec2(${(W / 2).toFixed(2)}, ${(H / 2).toFixed(2)}) - abs(vAt);
  float tube = abs(min(e.x, e.y) - 1.2);
  col += vTone * on * (0.13 * spill + 0.30 * exp(-tube * 0.9));
  col = mix(col, vTone * 6.5 + 0.35, clamp((0.34 - tube) / px + 0.5, 0.0, 1.0) * on);

  // The logo: white acrylic a good deal brighter than the coloured parts, which keep their hue.
  vec4 logo = textureGrad(uSheet, vUv, dFdx(vUv) * uFine, dFdy(vUv) * uFine);
  float white = min(logo.r, min(logo.g, logo.b)) / max(max(logo.r, max(logo.g, logo.b)), 1e-3);
  col = col * (1.0 - logo.a) + logo.rgb * mix(3.4, 8.0, white * white) * (0.03 + 0.97 * on);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;

export function PartnerRoofs({ city: layout }: { city: CityLayout }) {
  const size = useThree((s) => s.size);
  const fits = useMemo(() => size.width > 0 && window.matchMedia(FIT).matches, [size]);
  return fits ? <Signs signs={layout.partnerRoofs} /> : null;
}

function Signs({ signs }: { signs: RoofSign[] }) {
  const sheet = useSheet(signs);
  const group = useMemo(() => {
    const g = new THREE.Group();
    g.name = "partners";
    g.add(new THREE.Mesh(boards(signs), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...city, uSheet: { value: sheet } } })), new THREE.Mesh(steelwork(signs), structureMaterial()));
    g.children.forEach((m) => m.layers.enable(MIRROR_LAYER));
    return g;
  }, [signs, sheet]);
  useEffect(() => castAll(group), [group]);
  useEffect(
    () => () =>
      (group.children as THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]).forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      }),
    [group],
  );
  return <primitive object={group} />;
}
