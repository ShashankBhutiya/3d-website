import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "../../shared/three/random";
import { smooth } from "../live/astro";
import { kites, lanterns, newYear } from "../live/calendar";
import { heavens } from "../live/heavens";
import { live } from "./director";
import type { CityLayout } from "./layout";
import { city, CITY_GLSL } from "./light";
import { HERO_EYE, TITLE, world } from "./world";

/** What flies over the roofs: paper kites, birds going home, kites of the other kind riding the warm air, fireworks. */
const MANY = 150;
const LAMPS = 4;
const u = {
  uMany: { value: 0 },
  uLanterns: { value: 0 },
  uBirds: { value: 0 },
  uSoar: { value: 0 },
  uShow: { value: -1 },
  /** The opening view is on screen. */
  uClear: { value: 1 },
  uAround: { value: new THREE.Vector3() },
  uDot: { value: 3 },
};
const uniforms = () => ({ ...city, ...u });

/** Where a kite is. It hangs downwind of its roof on real wind, wanders, and now and then dives and climbs back. */
const KITE = /* glsl */ `
attribute vec4 aRoof; // where the string is held, its length
attribute vec4 aKite; // seed, size, order, colour
uniform float uMany;
uniform float uClear;
// In the opening view nothing flies across the partners' signs.
float clearOf(vec3 at) {
  if (uClear < 0.5) return 1.0;
  vec4 c = projectionMatrix * viewMatrix * vec4(at, 1.0);
  vec2 p = c.xy / max(c.w, 0.1);
  p.x *= projectionMatrix[1][1] / projectionMatrix[0][0] / 1.7778;
  vec2 a = abs(p - vec2(-0.728, 0.365)) - vec2(0.135, 0.12), b = abs(p - vec2(0.745, 0.42)) - vec2(0.14, 0.12);
  return smoothstep(0.0, 0.05, min(max(a.x, a.y), max(b.x, b.y)));
}
vec3 kiteAt(float t) {
  float s = aKite.x * 61.0, L = aRoof.w;
  vec2 wind = uBreeze + vec2(0.02, 0.06);
  float blow = length(wind);
  float lie = 0.55 + 0.35 * exp(-blow * 1.4); // steep in a good wind, low in a weak one
  vec3 p = aRoof.xyz + L * vec3(wind / blow * lie, sqrt(1.0 - lie * lie)).xzy;
  float dive = pow(max(sin(t * 0.11 + s), 0.0), 24.0);
  p += L * vec3(sin(t * 0.42 + s) * 0.05 + sin(t * 1.3 + s * 2.0) * 0.012, sin(t * 0.61 + s * 1.7) * 0.035 - dive * 0.16, sin(t * 0.33 + s * 2.3) * 0.05);
  return p;
}
`;

function kiteParts(layout: CityLayout) {
  const rnd = seeded(1501);
  const roofs = layout.towers.filter((t) => t.x > -430 && t.x < 300 && t.z > -640 && t.z < -14 && t.h < 130 && t.h > 14);
  const roof: number[] = [], kite: number[] = [];
  for (let i = 0; i < MANY && roofs.length; i++) {
    // The first ones, up on any winter day, fly near the opening view
    const near = roofs.filter((t) => t.z > -230 && t.x > -190 && t.x < 90);
    const from = i % 3 === 0 && near.length ? near : roofs;
    const t = from[Math.floor(rnd() * from.length)];
    // Long enough to stand against the sky, seen from the terrace
    const far = Math.hypot(t.x - HERO_EYE.x, t.z - HERO_EYE.z);
    const len = Math.max(36, Math.min(230, (HERO_EYE.y + far * (0.03 + 0.31 * rnd()) - t.h) / 0.72));
    roof.push(t.x + (rnd() - 0.5) * t.w * 0.7, t.h + 1.2, t.z + (rnd() - 0.5) * t.d * 0.7, len);
    kite.push(rnd(), 1.7 + rnd() * 0.8 + far / 120, (i + 0.5) / MANY, Math.floor(rnd() * 6));
  }
  const share = (g: THREE.InstancedBufferGeometry, copies = 1) => {
    const [r, k, l]: number[][] = [[], [], []];
    for (let i = 0; i < roof.length / 4; i++)
      for (let j = 0; j < copies; j++) {
        r.push(...roof.slice(i * 4, i * 4 + 4));
        k.push(...kite.slice(i * 4, i * 4 + 4));
        l.push(j);
      }
    g.setAttribute("aRoof", new THREE.InstancedBufferAttribute(new Float32Array(r), 4));
    g.setAttribute("aKite", new THREE.InstancedBufferAttribute(new Float32Array(k), 4));
    if (copies > 1) g.setAttribute("aLamp", new THREE.InstancedBufferAttribute(new Float32Array(l), 1));
    g.instanceCount = l.length;
    return g;
  };

  const paper = new THREE.InstancedBufferGeometry();
  // Two sheets meeting on the spine, bowed back, and the little tail of a fighter kite
  paper.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.52, 0, -0.5, 0.05, -0.09, 0, -0.5, 0, 0, 0.52, 0, 0, -0.5, 0, 0.5, 0.05, -0.09, 0, -0.46, 0, -0.12, -0.66, 0, 0.12, -0.66, 0], 3));
  share(paper);
  const flat = new THREE.Mesh(
    paper,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: uniforms(),
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec2 uBreeze;
        ${KITE}
        varying vec3 vWP; varying vec3 vN; varying vec2 vP; flat varying float vTone; flat varying float vHalf;
        void main() {
          vec3 at = kiteAt(uTime), hand = normalize(at - aRoof.xyz);
          vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), hand)), up = cross(hand, side);
          float a = sin(uTime * 1.1 + aKite.x * 40.0) * 0.35 + sin(uTime * 0.31 + aKite.x * 90.0) * 0.4;
          vec3 r = side * cos(a) + up * sin(a), q = up * cos(a) - side * sin(a);
          float size = aKite.y * step(aKite.z, uMany) * clearOf(at);
          vWP = at + (r * position.x + q * position.y + hand * position.z) * size;
          vN = hand; vP = position.xy; vTone = aKite.w; vHalf = sign(position.x + 1e-4);
          gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        ${CITY_GLSL}
        varying vec3 vWP; varying vec3 vN; varying vec2 vP; flat varying float vTone; flat varying float vHalf;
        vec3 dye(float i) {
          return i < 0.5 ? vec3(0.80, 0.03, 0.06) : i < 1.5 ? vec3(0.95, 0.42, 0.01) : i < 2.5 ? vec3(0.02, 0.42, 0.24) : i < 3.5 ? vec3(0.04, 0.10, 0.62) : i < 4.5 ? vec3(0.86, 0.05, 0.36) : vec3(0.90, 0.70, 0.04);
        }
        void main() {
          float split = mod(vTone, 3.0);
          float other = split < 0.5 ? step(0.0, vP.x) : split < 1.5 ? step(vP.y, 0.05) : step(abs(vP.x) + abs(vP.y - 0.05), 0.22);
          vec3 alb = mix(dye(vTone), dye(mod(vTone + 2.0, 6.0)), other);
          if (vP.y < -0.5) alb = dye(mod(vTone + 4.0, 6.0));
          vec3 n = dot(vN, cameraPosition - vWP) < 0.0 ? -vN : vN;
          // Thin paper: whatever light falls on one side glows through on the other
          vec3 E = cityLamps(vWP, n) + skyLight(vWP, n) * 0.6 + skyLight(vWP, -n) * 0.4 + uKeyCol * abs(dot(vN, uKeyAt)) * 0.8;
          gl_FragColor = vec4(airInline(alb * E, vWP, cameraPosition), 1.0);
        }`,
    }),
  );

  const cord = new THREE.InstancedBufferGeometry();
  const steps = 14;
  cord.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: steps * 2 }, (_, i) => [Math.ceil(i / 2) / steps, 0, 0]).flat(), 3));
  share(cord);
  const strings = new THREE.LineSegments(
    cord,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: uniforms(),
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec2 uBreeze;
        ${KITE}
        varying vec3 vWP; varying float vA;
        void main() {
          float t = position.x;
          vWP = mix(kiteAt(uTime), aRoof.xyz, t) - vec3(0.0, aRoof.w * 0.16 * t * (1.0 - t), 0.0);
          vec4 v = viewMatrix * vec4(vWP, 1.0);
          vA = step(aKite.z, uMany) * 0.55 * exp(v.z / 130.0);
          gl_Position = vA < 0.01 ? vec4(2.0) : projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */ `
        ${CITY_GLSL}
        varying vec3 vWP; varying float vA;
        void main() { gl_FragColor = vec4(airInline(vec3(0.7) * (cityLamps(vWP, vec3(0.0, 1.0, 0.0)) + skyLight(vWP, vec3(0.0, 1.0, 0.0))), vWP, cameraPosition), vA); }`,
    }),
  );

  // Paper lanterns sent up the string after dark (tukkal)
  const glow = new THREE.InstancedBufferGeometry();
  const card = new THREE.PlaneGeometry(1, 1);
  glow.index = card.index;
  glow.setAttribute("position", card.getAttribute("position"));
  glow.setAttribute("uv", card.getAttribute("uv"));
  share(glow, LAMPS);
  const lamps = new THREE.Mesh(
    glow,
    new THREE.ShaderMaterial({
      uniforms: uniforms(),
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec2 uBreeze; uniform float uLanterns;
        ${KITE}
        attribute float aLamp;
        varying vec3 vWP; varying vec2 vUv; varying float vF;
        void main() {
          float t = 0.07 + aLamp * 0.075;
          vWP = mix(kiteAt(uTime), aRoof.xyz, t) - vec3(0.0, aRoof.w * 0.16 * t * (1.0 - t) + 0.4, 0.0);
          vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - vWP));
          float on = uLanterns * step(aKite.z, uMany) * step(0.35, fract(aKite.x * 7.7)) * step(0.5, clearOf(vWP));
          vWP += (side * position.x * 0.62 + vec3(0.0, position.y * 0.8, 0.0)) * on;
          vUv = uv; vF = 0.8 + 0.2 * sin(uTime * 7.0 + aKite.x * 80.0 + aLamp * 2.0);
          gl_Position = on > 0.01 ? projectionMatrix * viewMatrix * vec4(vWP, 1.0) : vec4(2.0);
        }`,
      fragmentShader: /* glsl */ `
        ${CITY_GLSL}
        varying vec3 vWP; varying vec2 vUv; varying float vF;
        void main() {
          vec2 p = vUv - 0.5;
          if (abs(p.x) > 0.36 + 0.12 * p.y) discard;
          vec3 c = mix(vec3(4.6, 1.5, 0.28), vec3(9.0, 4.6, 1.3), exp(-dot(p + vec2(0.0, 0.18), p + vec2(0.0, 0.18)) * 22.0)) * vF;
          gl_FragColor = vec4(airInline(c, vWP, cameraPosition), 1.0);
        }`,
    }),
  );
  return [flat, strings, lamps];
}

function birds() {
  const rnd = seeded(77);
  const g = new THREE.InstancedBufferGeometry();
  // Body, then two wings of an inner and an outer part; x: how far along the wing
  g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.42, 0.05, 0, 0, 0, 0, -0.5, 0, 0, 0.42, 0, 0, -0.5, -0.05, 0, 0, ...[1, -1].flatMap((s) => [0.02 * s, 0, 0.3, 0.5 * s, 0, 0.24, 0.02 * s, 0, -0.26, 0.5 * s, 0, 0.24, 0.5 * s, 0, -0.2, 0.02 * s, 0, -0.26, 0.5 * s, 0, 0.24, 1.05 * s, 0, -0.2, 0.5 * s, 0, -0.2])], 3));
  const at: number[] = [], how: number[] = [];
  for (let f = 0; f < 4; f++) {
    const n = f === 1 ? 22 : 13;
    for (let i = 0; i < n; i++) {
      // Loose wedges
      const row = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
      at.push(row * 3.4 + (rnd() - 0.5) * 2.2, (rnd() - 0.5) * 3.4, -Math.abs(row) * 2.9 + (rnd() - 0.5) * 3, f);
      how.push(rnd(), f === 1 ? 2.1 : 3.0, 0, 0);
    }
  }
  for (let i = 0; i < 7; i++) {
    at.push(-250 + rnd() * 380, 112 + rnd() * 70, -90 - rnd() * 260, 9);
    how.push(rnd(), 3.4, 26 + rnd() * 46, 0);
  }
  g.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(at), 4));
  g.setAttribute("aHow", new THREE.InstancedBufferAttribute(new Float32Array(how), 4));
  g.instanceCount = at.length / 4;
  return new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: uniforms(),
      vertexShader: /* glsl */ `
        attribute vec4 aAt; attribute vec4 aHow;
        uniform float uTime; uniform float uBirds; uniform float uSoar;
        varying vec3 vWP; flat varying float vGreen;
        void main() {
          float s = aHow.x, f = aAt.w, flap, size = aHow.y;
          vec3 at, dir;
          if (f > 8.0) {
            // A black kite circling on warm air, wings still
            float a = uTime * (0.16 + 0.05 * s) + s * 6.28;
            at = aAt.xyz + vec3(cos(a) * aHow.z, sin(uTime * 0.07 + s * 9.0) * 14.0, sin(a) * aHow.z);
            dir = vec3(-sin(a), 0.0, cos(a));
            flap = 0.16 + 0.05 * sin(uTime * 0.9 + s * 20.0);
            size *= step(s, uSoar);
          } else {
            // Flocks crossing the city, one after another
            float t = fract(uTime / 82.0 + f * 0.27 + 0.36);
            float way = f * 1.1 + 0.4;
            dir = normalize(vec3(cos(way) * (mod(f, 2.0) < 0.5 ? 1.0 : -1.0), 0.02, -0.35 * sin(way)));
            vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), dir));
            at = vec3(-50.0, 109.0 + f * 17.0, -130.0 - f * 55.0) + dir * (t - 0.5) * 860.0 + side * (aAt.x + sin(uTime * 0.4 + s * 8.0) * 0.8) + dir * aAt.z + vec3(0.0, aAt.y + sin(uTime * 0.7 + f) * 3.0, 0.0);
            flap = sin(uTime * (f == 1.0 ? 15.0 : 8.5) + s * 6.28 + aAt.z * 0.4) * 0.6 + 0.3;
            size *= step(fract(s * 5.3 + f * 0.37), uBirds);
          }
          vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), dir) + vec3(0.0, f > 8.0 ? -0.42 : 0.22 * sin(uTime * 0.5 + f * 2.0), 0.0)), up = cross(dir, side);
          float x = abs(position.x), bend = x > 0.5 ? 0.5 * flap + (x - 0.5) * flap * 0.35 : x * flap;
          vWP = at + (side * position.x + up * bend + dir * position.z) * size;
          vGreen = f == 1.0 ? 1.0 : 0.0;
          gl_Position = size > 0.0 ? projectionMatrix * viewMatrix * vec4(vWP, 1.0) : vec4(2.0);
        }`,
      fragmentShader: /* glsl */ `
        ${CITY_GLSL}
        varying vec3 vWP; flat varying float vGreen;
        void main() {
          vec3 alb = mix(vec3(0.045, 0.036, 0.03), vec3(0.06, 0.26, 0.04), vGreen);
          gl_FragColor = vec4(airInline(alb * (cityLamps(vWP, vec3(0.0, -1.0, 0.0)) + uDaySide + uKeyCol * 0.3), vWP, cameraPosition), 1.0);
        }`,
    }),
  );
}

/** Twelve shells that keep going up and bursting, each time somewhere else, for as long as uShow counts. */
function fireworks() {
  const rnd = seeded(2027);
  const SHELLS = 12, SPARKS = 190;
  const dir: number[] = [], who: number[] = [];
  for (let s = 0; s < SHELLS; s++)
    for (let i = 0; i < SPARKS; i++) {
      const y = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - y * y), k = 0.86 + rnd() * 0.18;
      dir.push(Math.cos(a) * r * k, y * k, Math.sin(a) * r * k);
      who.push(s, rnd());
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(dir, 3));
  g.setAttribute("aWho", new THREE.Float32BufferAttribute(who, 2));
  return new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: uniforms(),
      vertexShader: /* glsl */ `
        attribute vec2 aWho;
        uniform float uShow; uniform vec3 uAround; uniform float uDot;
        varying vec3 vC;
        float h(float n) { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
        void main() {
          float T = 4.4 + h(aWho.x) * 1.2, when = uShow / T + h(aWho.x * 3.1);
          float n = floor(when), t = fract(when) * T, id = aWho.x * 17.0 + n * 5.3;
          vec3 c = uAround + vec3((h(id) - 0.5) * 620.0, 50.0 + h(id + 1.0) * 120.0, (h(id + 2.0) - 0.5) * 190.0);
          vec3 tone = h(id + 3.0) < 0.3 ? vec3(1.0, 0.42, 0.10) : h(id + 3.0) < 0.55 ? vec3(0.16, 0.85, 1.0) : h(id + 3.0) < 0.8 ? vec3(1.0, 0.16, 0.46) : vec3(1.0, 0.80, 0.36);
          float rise = 1.25, b = t - rise;
          vec3 p; float k;
          if (b < 0.0) {
            // Going up: only a few sparks trail the shell
            float back = aWho.y * 0.16;
            p = c - vec3(0.0, 150.0 * pow(1.0 - clamp((t - back) / rise, 0.0, 1.0), 1.7), 0.0);
            k = step(aWho.y, 0.10) * 4.0 * step(back, t);
            tone = vec3(1.0, 0.7, 0.4);
          } else {
            float R = 52.0 + h(id + 4.0) * 46.0;
            p = c + position * R * (1.0 - exp(-2.6 * b)) - vec3(0.0, 3.4 * b * b, 0.0);
            k = exp(-1.15 * b) * smoothstep(3.1, 2.0, b) * (b > 1.0 ? 0.45 + 0.9 * step(0.5, h(aWho.y * 91.0 + floor(b * 13.0))) : 1.0) * 46.0;
            tone = mix(tone, vec3(1.0, 0.93, 0.8), exp(-b * 5.0));
          }
          vC = tone * k * step(0.0, uShow) * step(0.0, n);
          vec4 v = viewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp(uDot * 1500.0 / max(-v.z, 1.0), 2.4, 9.0);
          gl_Position = k > 0.01 ? projectionMatrix * v : vec4(2.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vC;
        void main() { vec2 p = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.05, length(p)); gl_FragColor = vec4(vC * a, a); }`,
    }),
  );
}

export function Flyers({ city: layout }: { city: CityLayout }) {
  const gl = useThree((s) => s.gl);
  const made = useMemo(() => {
    const root = new THREE.Group();
    root.name = "flyers";
    const paper = kiteParts(layout);
    const flock = birds();
    const show = fireworks();
    for (const m of [...paper, flock, show]) {
      m.frustumCulled = false;
      root.add(m);
    }
    return { root, paper, flock, show, cheer: 0, seen: 0, look: new THREE.Vector3() };
  }, [layout]);
  useEffect(
    () => () => {
      for (const m of [...made.paper, made.flock, made.show]) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    },
    [made],
  );
  useFrame(({ camera, size }, dt) => {
    const { ms, sun, weather, lights } = heavens;
    const dayish = smooth(-3, 2, sun.alt);
    const evening = lanterns(ms) && sun.alt < 3 ? 1 : 0;
    const dry = 1 - smooth(0.1, 0.8, weather.rain);
    // Every registration sends one more up
    u.uMany.value = Math.min(1, (kites(ms) * Math.max(dayish, evening * 0.8) + dayish * Math.min(60, lights ?? 0) / MANY) * dry);
    u.uLanterns.value = evening * smooth(2, -4, sun.alt);
    made.paper[0].visible = made.paper[1].visible = u.uMany.value > 0;
    made.paper[2].visible = u.uLanterns.value > 0 && u.uMany.value > 0;
    // Out at sunrise, home at sunset; the big ones in between, once the ground has warmed
    u.uBirds.value = smooth(-5, -1, sun.alt) * (1 - smooth(11, 19, sun.alt)) * dry;
    u.uSoar.value = smooth(18, 34, sun.alt) * dry;
    made.flock.visible = u.uBirds.value + u.uSoar.value > 0.01;
    // Fireworks: the first ten minutes of a year, and a few seconds for everybody who registers
    if (world.cheer !== made.seen) {
      made.seen = world.cheer;
      made.cheer = 9;
      camera.getWorldDirection(made.look).setY(0).normalize();
      u.uAround.value.copy(camera.position).addScaledVector(made.look, 420).setY(camera.position.y - 20);
      u.uShow.value = 0;
    }
    made.cheer -= dt;
    const year = newYear(ms);
    if (made.cheer > 0) u.uShow.value += dt;
    else if (year < 600) {
      u.uShow.value = year + 6;
      u.uAround.value.set(TITLE.position.x + 60, 170, TITLE.position.z - 140);
    } else u.uShow.value = -1;
    made.show.visible = u.uShow.value >= 0;
    u.uClear.value = live.f < 0.5 && size.width > size.height ? 1 : 0;
    u.uDot.value = (gl.getPixelRatio() * size.height) / 810 * 1.9;
  });
  return <primitive object={made.root} />;
}
