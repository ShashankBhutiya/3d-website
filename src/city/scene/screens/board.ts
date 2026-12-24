import * as THREE from "three";
import { BOULEVARD } from "../world";
import { CELLS, SHEET } from "./art";

const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
blank.needsUpdate = true;

/** The boulevard's screens as flat pictures, for the wet road to mirror. */
export const board = {
  uSheet: { value: blank as THREE.Texture },
  /** Left edge, width, lower edge, height (m). */
  uFace: { value: BOULEVARD.hosts.map((h) => new THREE.Vector4(BOULEVARD.x + h.side * (BOULEVARD.half + 20.4) - BOULEVARD.screen.front / 2, BOULEVARD.screen.front, BOULEVARD.screen.y, BOULEVARD.screen.h)) },
  uFaceZ: { value: BOULEVARD.hosts.map((h) => h.z + 1.3) },
  /** Place on the sheet: corner, and sheet widths per metre. */
  uPic: {
    value: CELLS.avenue.map((c, i) => {
      const { front, side, h } = BOULEVARD.screen;
      const m = c.w / (front + side);
      const x = c.x + (BOULEVARD.hosts[i].side < 0 ? 0 : side * m);
      return new THREE.Vector4(x / SHEET.w, 1 - (c.y + c.h) / SHEET.h, m / SHEET.w, c.h / h / SHEET.h);
    }),
  },
};

export const BOARD_GLSL = /* glsl */ `
uniform sampler2D uSheet; uniform vec4 uFace[4]; uniform vec4 uPic[4]; uniform float uFaceZ[4];
// The big screens in the wet road: clear in the puddles, drawn out towards the viewer where it is only damp.
vec3 screensIn(vec3 p, vec3 R, float rough, float j) {
  vec3 sum = vec3(0.0);
  if (R.z > -0.02) return sum;
  for (int i = 0; i < 4; i++) {
    float t = (uFaceZ[i] - p.z) / R.z;
    if (t < 0.0) continue;
    float soft = rough * t * 0.30 + 0.25;
    for (float k = 0.0; k < 3.0; k++) {
      vec2 q = vec2(p.x + R.x * t - uFace[i].x, (R.y + ((k + j) / 3.0 - 0.45) * rough * 0.85) * t - uFace[i].z);
      vec2 e = smoothstep(vec2(-soft), vec2(soft), q) * (1.0 - smoothstep(uFace[i].yw - soft, uFace[i].yw + soft, q));
      if (e.x * e.y <= 0.001) continue;
      sum += textureLod(uSheet, uPic[i].xy + clamp(q, vec2(0.5), uFace[i].yw - 0.5) * uPic[i].zw, log2(max(soft * 20.0, 1.0))).rgb * (e.x * e.y);
    }
  }
  return sum * (3.4 / 3.0) * mains();
}
`;
