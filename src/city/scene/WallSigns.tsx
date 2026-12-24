import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { CityLayout, Tower } from "./layout";
import { city as shared, CITY_GLSL } from "./light";
import { castSun } from "./SunShadow";
import { FOODS, WORD_COUNT } from "./screens/wordlist";
import { writeWords } from "./screens/words";
import { BOULEVARD, C } from "./world";

/** Lit signs on the walls: boxes with depth, a frame, tubes inside and a word on them. */
interface Sign {
  at: THREE.Vector3;
  rotY: number;
  w: number;
  h: number;
  d: number;
  word: number;
  tone: THREE.Color;
  /** 0 pale panel, 1 coloured panel, 2 dark box with neon letters. */
  kind: number;
}

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const WARM = ["#ff3b30", "#ff9f1c", "#ffd23f", "#1fbf6b", "#ff4f93"].map((c) => new THREE.Color(c));

/** Big ones high on the towers, at the places the skyline has always had them. */
function high(city: CityLayout): Sign[] {
  const tones = [C.cyan, C.magenta, C.violet, C.blue];
  return city.signs.map((s, i) => {
    const tall = s.h > s.w;
    const w = tall ? Math.min(5.5, s.w) : Math.min(20, s.w);
    const h = tall ? Math.min(22, s.h) : Math.min(6.5, Math.max(s.h * 0.5, w * 0.24));
    return { at: s.position.clone().addScaledVector(new THREE.Vector3(Math.sin(s.rotY), 0, Math.cos(s.rotY)), -0.25), rotY: s.rotY, w, h, d: 0.7, word: FOODS + Math.floor(hash(i * 3.7) * (WORD_COUNT - FOODS)), tone: tones[s.color], kind: hash(i * 5.3) < 0.72 ? 2 : 1 };
  });
}

/** Small ones over the pavements the flight passes close by: around Rajwada's square and down the boulevard. */
function low(towers: Tower[]): Sign[] {
  const out: Sign[] = [];
  const near = (x: number, z: number) => (x > -150 && x < 190 && z > -520 && z < -190) || (Math.abs(x - BOULEVARD.x) < 62 && z < BOULEVARD.z0 + 30 && z > BOULEVARD.z1 + 60);
  towers.forEach((t) => {
    if (!near(t.x, t.z) || t.rot || t.w < 9 || t.d < 9) return;
    const key = t.x * 7.3 + t.z * 3.1;
    // Faces: towards the viewer, and the two along the street
    const faces: [number, number, number, number, number][] = [
      [t.x, t.z + t.d / 2, 0, t.w, 0],
      [t.x + t.w / 2, t.z, Math.PI / 2, t.d, 1],
      [t.x - t.w / 2, t.z, -Math.PI / 2, t.d, 2],
    ];
    for (const [fx, fz, ry, len, f] of faces) {
      const out3 = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry));
      const along = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
      const n = Math.floor(len / 6.2);
      for (let i = 0; i < n; i++) {
        const s = key + f * 31.7 + i * 5.13;
        if (hash(s) > 0.5) continue;
        const u = ((i + 0.5) / n - 0.5) * len;
        const kind = Math.floor(hash(s + 1) * 3);
        const word = hash(s + 2) < 0.34 ? Math.floor(hash(s + 3) * (FOODS + 12)) : FOODS + 12 + Math.floor(hash(s + 3) * 32);
        const tone = hash(s + 4) < 0.55 ? WARM[Math.floor(hash(s + 5) * WARM.length)] : [C.cyan, C.magenta, C.violet, C.blue][Math.floor(hash(s + 5) * 4)];
        const p = new THREE.Vector3(fx, 0, fz).addScaledVector(along, u);
        const shape = hash(s + 6);
        if (shape < 0.5) {
          // Sticks out over the pavement, read from up or down the street
          const upright = hash(s + 7) < 0.6;
          const w = upright ? 1.1 + hash(s + 8) * 0.5 : 2.2 + hash(s + 8) * 1.2;
          const h = upright ? 3.6 + hash(s + 9) * 2.8 : 0.9 + hash(s + 9) * 0.5;
          const y = Math.min(t.h - h / 2 - 0.6, 5.2 + h / 2 + hash(s + 10) * 3.5);
          out.push({ at: p.addScaledVector(out3, 0.45 + w / 2).setY(y), rotY: ry + Math.PI / 2, w, h, d: 0.32, word, tone, kind });
        } else {
          const w = 3.4 + hash(s + 8) * 2.4;
          const h = 1.0 + hash(s + 9) * 0.9;
          const y = Math.min(t.h - h / 2 - 0.5, 5.3 + h / 2 + Math.floor(hash(s + 10) * 2.6) * 3.2);
          out.push({ at: p.addScaledVector(out3, 0.24).setY(y), rotY: ry, w, h, d: 0.36, word, tone, kind });
        }
      }
    }
  });
  return out;
}

export function signMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: /* glsl */ `
      attribute vec4 aAt; attribute vec4 aBox; attribute vec4 aTone;
      varying vec3 vWP; varying vec3 vN; varying vec3 vL; flat varying vec4 vBox; flat varying vec4 vTone; flat varying vec3 vFace;
      void main() {
        float s = sin(aAt.w), c = cos(aAt.w);
        vec3 p = position * aBox.xyz;
        vL = p; vFace = normal; vBox = aBox; vTone = aTone;
        vWP = aAt.xyz + vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
        vN = vec3(normal.x * c + normal.z * s, normal.y, -normal.x * s + normal.z * c);
        gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vWP; varying vec3 vN; varying vec3 vL; flat varying vec4 vBox; flat varying vec4 vTone; flat varying vec3 vFace;
      ${CITY_GLSL}
      void main() {
        vec3 ray = normalize(vWP - cameraPosition), N = normalize(vN);
        float word = floor(vBox.w), r = fract(vBox.w), kind = vTone.a;
        vec3 tone = vTone.rgb, alb = vec3(0.07), glow = vec3(0.0);
        vec2 q = vec2(vL.x * vFace.z, vL.y);
        vec2 dx = dFdx(q) * uFine, dy = dFdy(q) * uFine, fw = abs(dx) + abs(dy) + 1e-4;
        float px = max(fw.x, fw.y);
        if (abs(vFace.z) > 0.5) {
          vec2 e = vBox.xy * 0.5 - abs(q);
          float rim = 0.05 + 0.008 * vBox.y;
          float inside = smoothstep(rim - px, rim + px, min(e.x, e.y));
          // Upright signs are read with the head tilted
          bool up = vBox.y > vBox.x * 1.5;
          vec2 t = up ? vec2(q.y, -q.x) : q;
          vec2 size = (up ? vBox.yx : vBox.xy) - rim * 2.6;
          float ink = wordAt(t, size, word, up ? fw.yx : fw);
          // Tubes behind the panel, one of them tired
          float run = up ? q.y : q.x, across = (up ? q.x / vBox.x : q.y / vBox.y) * 2.0;
          float tubes = 0.80 + 0.20 * cos(across * 5.0) - 0.22 * step(0.72, h12(vec2(floor(run / 1.3), word + r * 7.0)));
          float alive = r > 0.94 ? 0.35 + 0.65 * step(0.32, vnoise(vec2(uTime * 7.0, word))) : 1.0;
          vec3 g = kind < 0.5 ? vec3(1.0, 0.93, 0.82) * 1.9 : kind < 1.5 ? tone * tone * 1.7 + 0.03 : vec3(0.012);
          vec3 l = kind < 0.5 ? tone * tone * tone * 0.4 : kind < 1.5 ? vec3(1.0, 0.96, 0.9) * 3.2 : (tone + 0.06) * 8.0;
          float line = kind > 1.5 ? smoothstep(px + 0.05, 0.0, abs(min(e.x, e.y) - rim * 2.0)) : 0.0;
          glow = (mix(g * tubes, l, ink) + (kind > 1.5 ? tone * line * 4.0 + tone * 0.05 : vec3(0.0))) * inside * alive * uIgnite * step(fract(r * 7.7), 0.3 + uAwake);
          // By day an unlit board is just printed plastic
          vec3 print = kind > 1.5 ? mix(vec3(0.03), tone * 0.35 + 0.1, ink) : mix(g * 0.32, min(l * 0.24, vec3(0.7)), ink);
          alb = mix(alb, mix(print, vec3(0.03), uNight), inside);
        }
        vec3 col = alb * cityIrradiance(vWP, N) + glow + envAt(reflect(ray, N), 0.35) * schlick(0.04, dot(-ray, N)) * 0.6;
        gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
      }`,
  });
}

export function WallSigns({ city }: { city: CityLayout }) {
  const mesh = useMemo(() => {
    const list = [...high(city), ...low(city.towers)];
    const box = new THREE.BoxGeometry(1, 1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = box.index;
    g.setAttribute("position", box.getAttribute("position"));
    g.setAttribute("normal", box.getAttribute("normal"));
    const at = new Float32Array(list.length * 4);
    const size = new Float32Array(list.length * 4);
    const tone = new Float32Array(list.length * 4);
    list.forEach((s, i) => {
      at.set([s.at.x, s.at.y, s.at.z, s.rotY], i * 4);
      size.set([s.w, s.h, s.d, s.word + hash(i * 1.9) * 0.98 + 0.01], i * 4);
      tone.set([s.tone.r, s.tone.g, s.tone.b, s.kind], i * 4);
    });
    g.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 4));
    g.setAttribute("aBox", new THREE.InstancedBufferAttribute(size, 4));
    g.setAttribute("aTone", new THREE.InstancedBufferAttribute(tone, 4));
    g.instanceCount = list.length;
    const m = new THREE.Mesh(g, signMaterial());
    m.frustumCulled = false;
    m.name = "wallsigns";
    return m;
  }, [city]);
  useEffect(() => void writeWords(), []);
  useEffect(() => castSun(mesh, { where: "near" }), [mesh]);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    },
    [mesh],
  );
  return <primitive object={mesh} />;
}
