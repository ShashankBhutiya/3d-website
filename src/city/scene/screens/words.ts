import * as THREE from "three";
import { SIGN_FACE, signFont } from "./font";
import { FOOD, LATIN, SPELT, TRADES } from "./wordlist";

/** The words on the city's signs (wordlist.ts), drawn once onto one small sheet. */
const COLS = 4;
const ROWS = 16;
const CELL = { w: 256, h: 64 };
const HINDI = `"Nirmala UI", "Kohinoor Devanagari", "Noto Sans Devanagari", "Mukta", "Devanagari Sangam MN", Mangal, sans-serif`;
const FACES = [SIGN_FACE, `"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`, `Impact, "Arial Narrow", "Roboto Condensed", sans-serif`, `Georgia, "Times New Roman", serif`];

const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
blank.needsUpdate = true;
export const words = { uWords: { value: blank as THREE.Texture } };

/** Boxes instead of letters are all equally wide; real letters are not. */
function hasHindi(g: CanvasRenderingContext2D) {
  g.font = `700 40px ${HINDI}`;
  return Math.abs(g.measureText("र").width - g.measureText("झ").width) > 2;
}

let made: Promise<void> | undefined;
export function writeWords() {
  made ??= signFont().then(() => {
    const cv = document.createElement("canvas");
    cv.width = COLS * CELL.w;
    cv.height = ROWS * CELL.h;
    const g = cv.getContext("2d");
    if (!g) return;
    const hindi = hasHindi(g);
    g.fillStyle = "#000";
    g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    [...(hindi ? [...FOOD, ...TRADES] : SPELT), ...LATIN].forEach((word, i) => {
      const native = hindi && i < FOOD.length + TRADES.length;
      const face = FACES[i % FACES.length];
      let size = native ? 46 : 50;
      const set = () => (g.font = `700 ${size}px ${native ? HINDI : face}`);
      set();
      const wide = g.measureText(word).width;
      if (wide > CELL.w - 16) {
        size = Math.max(12, Math.floor((size * (CELL.w - 16)) / wide));
        set();
      }
      g.fillText(word, ((i % COLS) + 0.5) * CELL.w, (Math.floor(i / COLS) + 0.5) * CELL.h + 2);
    });
    const t = new THREE.CanvasTexture(cv);
    t.format = THREE.RedFormat;
    t.flipY = false;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    words.uWords.value = t;
  });
  return made;
}

export const WORDS_GLSL = /* glsl */ `
uniform sampler2D uWords;
// Lettering on a sign. q: metres from its middle, size: its width and height, id: which word, fw: metres per pixel. Gives ink, 0 to 1.
float wordAt(vec2 q, vec2 size, float id, vec2 fw) {
  float h = min(size.y * 1.15, size.x * 0.25);
  vec2 c = vec2(q.x / (4.0 * h), -q.y / h);
  if (abs(c.x) > 0.49 || abs(c.y) > 0.49) return 0.0;
  vec2 k = vec2(${(1 / COLS).toFixed(4)}, ${(1 / ROWS).toFixed(4)});
  vec2 uv = (vec2(mod(id, ${COLS.toFixed(1)}), floor(id / ${COLS.toFixed(1)})) + 0.5 + c) * k;
  k /= vec2(4.0 * h, h);
  return textureGrad(uWords, uv, vec2(fw.x * k.x, 0.0), vec2(0.0, fw.y * k.y)).r;
}
`;
