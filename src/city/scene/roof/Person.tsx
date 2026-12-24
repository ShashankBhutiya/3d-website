import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "../../../shared/hooks";
import { live } from "../director";
import { MIRROR_LAYER } from "../fx/Film";
import { city, CITY_GLSL } from "../light";
import { opening, stub } from "../opening";
import { castSun } from "../SunShadow";
import { LAMP_GLSL, lampUniforms, near } from "./material";
import { BONES, loadPerson, PARENT, type Sculpt } from "./sculpt";

const vert = /* glsl */ `
attribute vec4 aBent;
attribute vec4 aInfo;
attribute vec4 aBone;
attribute vec4 aWeight;
uniform mat4 uBone[9];
varying vec3 vWP;
varying vec3 vN;
varying vec3 vB;
varying vec3 vP;
varying float vOpen;
flat varying float vPart;
void main() {
  mat4 m = uBone[int(aBone.x + 0.5)] * aWeight.x + uBone[int(aBone.y + 0.5)] * aWeight.y + uBone[int(aBone.z + 0.5)] * aWeight.z;
  vec4 w = m * vec4(position, 1.0);
  w /= max(w.w, 1e-4);
  vWP = w.xyz;
  vN = mat3(m) * normal.xyz;
  vB = mat3(m) * aBent.xyz;
  vP = position;
  vOpen = aInfo.x / 255.0;
  vPart = aInfo.y;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const frag = /* glsl */ `
varying vec3 vWP;
varying vec3 vN;
varying vec3 vB;
varying vec3 vP;
varying float vOpen;
flat varying float vPart;
uniform float uFar;
uniform vec3 uFloorLit;
${CITY_GLSL}
${LAMP_GLSL}
vec3 slope(vec3 p, float s) {
  p *= s;
  float a = n3(p);
  return vec3(n3(p + vec3(0.35, 0.0, 0.0)) - a, n3(p + vec3(0.0, 0.35, 0.0)) - a, n3(p + vec3(0.0, 0.0, 0.35)) - a);
}
float part(float i) { return 1.0 - step(0.5, abs(vPart - i)); }
void main() {
  vec3 ray = vWP - cameraPosition;
  float range = length(ray);
  ray /= range;
  vec3 V = -ray, N = normalize(vN), B = normalize(vB);
  if (dot(N, V) < -0.2) discard;
  vec3 n = N;
  float open_ = vOpen;
  float px = range * 0.0009;
  float fine = 1.0 - smoothstep(0.002, 0.009, px);
  float up = smoothstep(0.35, 0.95, N.y);
  float cloud = n3(vP * 9.0), grit = n3(vP * 42.0);
  vec3 alb = vec3(0.3), sheen = vec3(0.0), glow = vec3(0.0);
  float rough = 0.6, f0 = 0.04, metal = 0.0;

  if (part(0.0) > 0.5) {
    // Down jacket: thin crinkled nylon, damp on the shoulders and hood
    alb = vec3(0.47, 0.083, 0.015) * (0.80 + 0.36 * cloud);
    alb = mix(alb, vec3(0.30, 0.034, 0.008), 0.7 * (1.0 - open_));
    float damp = up * smoothstep(0.32, 0.62, n3(vP * vec3(17.0, 11.0, 17.0)));
    alb *= 1.0 - 0.38 * damp;
    n = normalize(N - slope(vP, 62.0) * 0.55 * fine - slope(vP, 21.0) * 0.35);
    rough = mix(0.38, 0.17, damp) + 0.10 * grit;
    f0 = 0.055;
    sheen = vec3(1.0, 0.42, 0.20) * 0.05;
    // Beads of rain
    vec2 q = (vP.xz + vP.y * vec2(0.31, 0.17)) * 150.0; vec2 id = floor(q), o = fract(q) - 0.3 - 0.4 * h22(id);
    float bead = step(0.80, h12(id + 3.0)) * (1.0 - smoothstep(0.12, 0.2, length(o))) * up * fine;
    n = normalize(n + vec3(o.x, 0.0, o.y) * bead * 4.0);
    rough = mix(rough, 0.05, bead);
  } else if (part(1.0) > 0.5) {
    // Denim, rubbed pale where it folds and at the seat, wet at the hems
    float wear = smoothstep(0.40, 0.75, n3(vP * vec3(26.0, 9.0, 26.0))) * smoothstep(0.55, 0.95, open_);
    float seat = exp(-pow((vP.y - 0.86) / 0.09, 2.0)) + 0.8 * exp(-pow((vP.y - 0.5) / 0.09, 2.0)) + 0.5 * exp(-pow((vP.y - 0.68) / 0.12, 2.0));
    alb = mix(vec3(0.013, 0.017, 0.030), vec3(0.060, 0.073, 0.105), clamp(wear * (0.35 + 0.75 * seat), 0.0, 1.0));
    float wet = smoothstep(0.30, 0.06, vP.y + 0.10 * (cloud - 0.5));
    alb *= (0.8 + 0.4 * grit) * (1.0 - 0.5 * wet);
    float twill = sin((vP.y * 1.0 + atan(vP.z, vP.x) * 0.06) * 2600.0);
    alb *= 1.0 + 0.12 * twill * fine;
    n = normalize(N - slope(vP, 48.0) * 0.35 * fine);
    rough = mix(0.86, 0.45, wet);
    sheen = vec3(0.10, 0.12, 0.17) * 0.25;
  } else if (part(2.0) > 0.5) {
    alb = vec3(0.24, 0.235, 0.22) * (0.75 + 0.4 * cloud);
    alb = mix(alb, vec3(0.10, 0.085, 0.07), smoothstep(0.075, 0.035, vP.y) * 0.55 * (0.5 + grit));
    alb *= 1.0 - 0.25 * step(0.0, sin(vP.y * 2100.0)) * fine;
    rough = 0.7;
  } else if (part(3.0) > 0.5) {
    alb = vec3(0.36, 0.34, 0.30) * (0.7 + 0.5 * grit);
    alb = mix(alb, vec3(0.09, 0.075, 0.06), smoothstep(0.022, 0.006, vP.y) * 0.8);
    rough = 0.4;
  } else if (part(4.0) > 0.5) {
    // Cordura pack with a reflective strip across the pocket
    alb = vec3(0.020, 0.023, 0.031) * (0.8 + 0.5 * cloud);
    vec2 w = vec2(vP.x, vP.y) * 900.0;
    alb *= 1.0 + 0.35 * (sin(w.x) * sin(w.y)) * fine;
    n = normalize(N - slope(vP, 90.0) * 0.3 * fine);
    rough = 0.55 - 0.18 * up;
    float strip = smoothstep(0.0042, 0.0034, abs(vP.y - 1.040)) * step(0.318, vP.z) * step(abs(vP.x), 0.105);
    alb = mix(alb, vec3(0.55, 0.57, 0.60), strip);
    // Woven label
    vec2 l = (vP.xy - vec2(0.062, 1.118)) / vec2(0.020, 0.0125);
    if (max(abs(l.x), abs(l.y)) < 1.0 && vP.z > 0.32) alb = mix(vec3(0.62, 0.56, 0.44), vec3(0.75, 0.16, 0.03), step(abs(l.y), 0.32) * step(abs(l.x), 0.7));
  } else if (part(5.0) > 0.5) {
    alb = vec3(0.016, 0.017, 0.021) * (0.8 + 0.4 * grit);
    alb *= 1.0 + 0.4 * sin(vP.y * 1500.0 + vP.z * 900.0) * fine;
    rough = 0.6;
  } else if (part(6.0) > 0.5) {
    metal = step(vP.y, 1.234);
    alb = mix(vec3(0.02), vec3(0.60, 0.60, 0.62), metal);
    rough = mix(0.45, 0.24 + 0.14 * cloud, metal);
  } else if (part(7.0) > 0.5) {
    alb = vec3(0.016, 0.125, 0.135) * (0.85 + 0.3 * cloud);
    float end = smoothstep(0.222, 0.227, abs(vP.x));
    float r = length(vP.yz - vec2(0.893, 0.246));
    alb = mix(alb, mix(vec3(0.03, 0.20, 0.21), vec3(0.004, 0.03, 0.035), smoothstep(0.25, 0.5, abs(fract(r / 0.0098 - atan(vP.y - 0.893, vP.z - 0.246) / 6.2832) - 0.5))), end);
    alb *= 1.0 - 0.3 * step(0.86, fract(vP.x * 46.0)) * fine * (1.0 - end);
    rough = 0.72;
  } else if (part(8.0) > 0.5) {
    alb = vec3(0.10, 0.052, 0.034); rough = 0.5; open_ *= 0.5;
  } else {
    float beat = pow(max(0.0, sin(uTime * 3.4)), 6.0);
    glow = uCyan * (0.9 + 7.0 * beat); alb = vec3(0.02, 0.05, 0.06); rough = 0.2;
  }
  if (dot(n, V) < 0.02) n = normalize(n + V * (0.02 - dot(n, V)));

  // Light: open sky and city, scaled by how much of it this fold can see; bulbs; the lit floor below
  vec3 soft = normalize(mix(n, B, 0.45));
  vec3 sky = cityLamps(vWP, soft);
  vec3 bd, bs, fd = uFloorLit;
  bulbsOpen(vWP, n, V, rough, f0, B, open_, bd, bs);
  float below = max(0.0, 0.5 - 0.5 * n.y);
  vec3 E = sky * open_ + bd + fd * 0.16 * below * below * open_;
  E *= mix(0.3 * uNight, 1.0, uGlow);
  E += skyLight(vWP, soft) * open_ + keyLight(vWP, n) * smoothstep(0.0, 0.35, open_);
  // Light bounced between folds of the same bright cloth keeps creases coloured, not black
  E *= mix(vec3(1.0), 1.0 + alb * 0.9, 1.0 - open_);
  vec3 col = alb * (1.0 - metal) * E;
  float nv = max(dot(n, V), 0.0);
  float so = clamp(pow(nv + open_, exp2(-16.0 * rough - 1.0)) - 1.0 + open_, 0.0, 1.0);
  vec3 R = reflect(ray, n);
  vec3 F = mix(vec3(schlick(f0, nv)), alb, metal);
  vec3 env = envAt(vec3(R.x, abs(R.y) * 0.85 + R.y * 0.15, R.z), rough);
  if (R.y < 0.0) env = mix(env, fd * 0.12 * uGlow + uDayDown, min(1.0, -R.y * 2.5));
  col += env * F * so * (1.0 - 0.5 * rough);
  col += bs * mix(vec3(1.0), alb * 14.0, metal) * uGlow;
  col += sheen * E * pow(1.0 - nv, 3.5) * 3.0;
  col += glow;
  // From across the city they are a few pixels: keep the one warm dot findable
  col += alb * part(0.0) * uFar;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;

export const personMaterial = () =>
  new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms: { ...city, ...near, ...lampUniforms, uBone: { value: BONES.map(() => new THREE.Matrix4()) }, uFar: { value: 0 }, uFloorLit: { value: new THREE.Vector3() } },
  });

/** Bulb light landing on the floor at a point: what comes back up under chins and sleeves. */
function floorLight(at: THREE.Vector3, out: THREE.Vector3) {
  out.set(0, 0, 0);
  lampUniforms.uLampAt.value.forEach((l, i) => {
    const [x, y, z] = [l.x - at.x, l.y - at.y, l.z - at.z];
    const d2 = x * x + y * y + z * z;
    if (d2 < 260 && y > 0) out.addScaledVector(lampUniforms.uLampPower.value[i], y / Math.sqrt(d2) / (d2 + 0.02));
  });
}

/** The builder. Idles (breathing, weight shifting, looking about), follows the cursor with the head, and walks to the ride. */
export function Person() {
  const root = useMemo(() => new THREE.Group(), []);
  const mat = useMemo(personMaterial, []);
  const rig = useRef<{ bones: THREE.Object3D[]; rest: THREE.Vector3[]; undo: THREE.Matrix4[]; mesh: THREE.Mesh } | null>(null);
  const st = useRef({ step: 0, lookY: 0, lookX: 0, aim: 0, next: 5 });

  useEffect(() => {
    let gone = false;
    let made: Sculpt | null = null;
    let away = () => {};
    // Holds the material's place in the scene until the model arrives, so its program is built with the others.
    const stand = new THREE.Mesh(stub(), mat);
    stand.visible = false;
    root.add(stand);
    void opening.needs(loadPerson()).then((s) => {
      if (!s) return;
      if (gone) return s.geometry.dispose();
      made = s;
      const bones = BONES.map(() => new THREE.Object3D());
      const rest = s.joints.map((j, i) => (PARENT[i] < 0 ? j.clone() : j.clone().sub(s.joints[PARENT[i]])));
      bones.forEach((b, i) => {
        b.position.copy(rest[i]);
        (PARENT[i] < 0 ? root : bones[PARENT[i]]).add(b);
      });
      const mesh = new THREE.Mesh(s.geometry, mat);
      stand.removeFromParent();
      mesh.frustumCulled = false;
      mesh.layers.enable(MIRROR_LAYER);
      mesh.name = "person";
      mesh.renderOrder = -5;
      root.add(mesh);
      away = castSun(mesh, { where: "near" });
      rig.current = { bones, rest, undo: s.joints.map((j) => new THREE.Matrix4().makeTranslation(-j.x, -j.y, -j.z)), mesh };
    });
    return () => {
      gone = true;
      away();
      root.clear();
      rig.current = null;
      made?.geometry.dispose();
    };
  }, [mat, root]);
  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state, rawDt) => {
    root.visible = live.figureVisible;
    const r = rig.current;
    if (!r || !live.figureVisible) return;
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;
    const s = st.current;
    const [hips, spine, head, thighL, shinL, footL, thighR, shinR, footR] = r.bones;
    root.position.copy(live.figurePos);
    root.rotation.y = live.figureYaw;
    const walk = live.figureWalk;
    const still = 1 - walk;
    s.step += dt * 6.4 * walk;

    // Weight drifts from foot to foot; the feet stay planted
    const shift = (Math.sin(t * 0.37) * 0.012 + Math.sin(t * 0.83 + 1) * 0.004) * still;
    const sag = 0.004 * Math.sin(t * 0.37 + 0.8) * still;
    hips.position.set(r.rest[0].x + shift, r.rest[0].y - Math.abs(shift) * 0.12 - 0.022 * walk * (1 - Math.cos(s.step * 2)) * 0.5, r.rest[0].z);
    hips.rotation.set(0.03 * walk, 0.07 * Math.sin(s.step) * walk, shift * 1.6);
    const lean = shift / 0.83;
    const legs = [
      [thighL, shinL, footL, 0],
      [thighR, shinR, footR, Math.PI],
    ] as const;
    for (const [thigh, shin, foot, off] of legs) {
      const a = s.step + off;
      const swing = 0.4 * Math.sin(a) * walk;
      const bend = (0.1 + 0.85 * Math.pow(Math.max(0, Math.cos(a - 0.3)), 1.6)) * walk;
      thigh.rotation.set(swing + bend * 0.25, 0, -hips.rotation.z - lean + sag);
      shin.rotation.set(-bend, 0, 0);
      foot.rotation.set(-swing - bend * 0.25 + bend + 0.28 * Math.max(0, -Math.sin(a - 0.5)) * -walk, 0, lean);
    }
    // Breath: ribs widen, shoulders lift a little
    const b = Math.sin(t * 1.45) * 0.5 + 0.5;
    spine.scale.set(1 + 0.006 * b, 1 + 0.003 * b, 1 + 0.011 * b);
    spine.rotation.set(0.012 * b + 0.05 * walk, -0.05 * Math.sin(s.step) * walk + s.lookY * 0.12, -hips.rotation.z * 0.8);

    // Looks around now and then; leans towards the visitor's cursor
    s.next -= dt;
    if (s.next < 0) {
      s.aim = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 0.85;
      s.next = 4 + Math.random() * 6;
    }
    const follow = pointer.moved && pointer.fine ? 0.45 : 0;
    const wantY = (THREE.MathUtils.clamp(-pointer.x * 0.55 * (follow ? 1 : 0), -0.5, 0.5) + s.aim * (1 - follow)) * still;
    const wantX = (THREE.MathUtils.clamp(pointer.y * 0.16 * (follow ? 1 : 0), -0.14, 0.2) + 0.05) * still;
    const k = 1 - Math.exp(-2.2 * dt);
    s.lookY += (wantY - s.lookY) * k;
    s.lookX += (wantX - s.lookX) * k;
    head.rotation.set(s.lookX, s.lookY * 0.88, 0);

    root.updateMatrixWorld(true);
    floorLight(root.position, mat.uniforms.uFloorLit.value as THREE.Vector3);
    const out = mat.uniforms.uBone.value as THREE.Matrix4[];
    r.bones.forEach((bone, i) => out[i].multiplyMatrices(bone.matrixWorld, r.undo[i]));
    mat.uniforms.uFar.value = 1.6 * THREE.MathUtils.smoothstep(state.camera.position.distanceTo(live.figurePos), 45, 130);
  });
  return <primitive object={root} />;
}
