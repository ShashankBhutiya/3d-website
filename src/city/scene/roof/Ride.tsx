import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { live } from "../director";
import { MIRROR_LAYER, mirror } from "../fx/Film";
import { city, CITY_GLSL } from "../light";
import { dress, model } from "../models";
import { opening, stub } from "../opening";
import { castSun } from "../SunShadow";
import { geometryOf } from "./kit";
import { roofMaterial } from "./material";
import { HEADLIGHT, LETTERING, METER, PLATE, RINGS } from "./rickshaw";

/** Nose along the railing while it waits. */
const PARKED = Math.PI / 2;

const SPARK = /* glsl */ `
varying vec2 vUv;
varying vec3 vWP;
varying vec3 vN;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz;
  vN = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

/** Light with no body: thrust under the rings, the trail behind, the beam in front. */
export function glowing(kind: "thrust" | "trail" | "beam") {
  const body = {
    // Hot at the ring, gone half a metre down; thin at the silhouette so it has no edge
    thrust: "float face = abs(dot(normalize(vN), normalize(cameraPosition - vWP))); float a = pow(1.0 - vUv.y, 3.2) * pow(face, 2.2) * (0.7 + 0.3 * vnoise(vec2(vUv.x * 14.0, vUv.y * 5.0 + uTime * 9.0))); vec3 c = mix(vec3(1.0, 0.16, 0.03), vec3(1.0, 0.48, 0.18), a) * a * 0.75;",
    trail: "float s = 1.0 - abs(vUv.x * 2.0 - 1.0); float a = pow(1.0 - vUv.y, 1.7) * smoothstep(0.0, 0.9, s); vec3 c = mix(vec3(1.0, 0.16, 0.03), vec3(1.0, 0.55, 0.25), a) * a * 1.5;",
    beam: "float s = 1.0 - abs(vUv.x * 2.0 - 1.0); float a = pow(1.0 - vUv.y, 2.4) * smoothstep(0.0, 1.0, s) * smoothstep(0.0, 0.04, vUv.y); vec3 c = vec3(1.0, 0.86, 0.66) * a * 0.09;",
  }[kind];
  return new THREE.ShaderMaterial({
    vertexShader: SPARK,
    fragmentShader: `varying vec2 vUv; varying vec3 vWP; varying vec3 vN; uniform float uAmount;\n${CITY_GLSL}\nvoid main() { ${body} vec3 d = vWP - cameraPosition; float l = length(d); gl_FragColor = vec4(c * uAmount * airClear(cameraPosition, d / l, l), 1.0); }`,
    uniforms: { ...city, uAmount: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/** Number plate (green with yellow, as electric taxis wear), fare meter and the painted place name. */
function lettering() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0b6b35";
  g.fillRect(0, 0, 512, 158);
  g.strokeStyle = g.fillStyle = "#ffd23c";
  g.lineWidth = 5;
  g.strokeRect(9, 9, 494, 140);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 84px 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif";
  g.fillText(LETTERING.plate, 256, 84, 460);
  g.fillStyle = "#050505";
  g.fillRect(0, 160, 200, 96);
  g.fillStyle = "#ff3b1c";
  g.font = "700 76px Consolas, 'Courier New', monospace";
  g.fillText(LETTERING.meter, 100, 212, 184);
  g.fillStyle = "#0a3d22";
  g.fillRect(204, 160, 308, 96);
  g.fillStyle = "#f2b32a";
  g.font = "700 70px 'Nirmala UI', 'Noto Sans Devanagari', 'Kohinoor Devanagari', sans-serif";
  g.fillText(LETTERING.place, 358, 212, 290);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The flying auto-rickshaw: waits at the gate, then carries the builder through the city. */
export function Ride() {
  const made = useMemo(() => {
    const root = new THREE.Group();
    root.name = "ride";
    const body = new THREE.Mesh(stub(), roofMaterial("moving"));
    body.layers.enable(MIRROR_LAYER);
    const panes = new THREE.Mesh(stub(), roofMaterial("glass"));
    root.add(body, panes);

    const words = lettering();
    const sign = (w: number, h: number, rect: [number, number, number, number], power: number) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, rect[0] + uv.getX(i) * rect[2], rect[1] + uv.getY(i) * rect[3]);
      const mat = new THREE.ShaderMaterial({
        vertexShader: SPARK,
        fragmentShader: `varying vec2 vUv; varying vec3 vWP; uniform sampler2D uMap; uniform float uPower;\n${CITY_GLSL}\nvoid main() { vec3 c = texture(uMap, vUv).rgb * uPower; gl_FragColor = vec4(airInline(c, vWP, cameraPosition), 1.0); }`,
        uniforms: { ...city, uMap: { value: words }, uPower: { value: power } },
      });
      const m = new THREE.Mesh(geo, mat);
      root.add(m);
      return m;
    };
    const plate = sign(PLATE.size[0], PLATE.size[1], [0, 98 / 256, 1, 158 / 256], 0.34);
    plate.position.set(PLATE.at[0], PLATE.at[1], PLATE.at[2] - 0.0095);
    plate.rotation.y = Math.PI;
    const meter = sign(METER.size[0], METER.size[1], [0, 0, 200 / 512, 96 / 256], 1.5);
    meter.position.set(METER.at[0], METER.at[1], METER.at[2]);
    meter.rotation.y = Math.PI;
    const place = sign(0.46, 0.144, [204 / 512, 0, 308 / 512, 96 / 256], 0.3);
    place.position.set(0, 0.555, PLATE.at[2] - 0.012);
    place.rotation.y = Math.PI;

    const thrust = glowing("thrust");
    const flames = RINGS.map(([x, y, z]) => {
      const r = z > 0 ? 0.13 : 0.165;
      const geo = new THREE.CylinderGeometry(r * 1.05, r * 0.55, 0.52, 20, 1, true);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
      const m = new THREE.Mesh(geo, thrust);
      m.position.set(x, y - 0.31, z);
      root.add(m);
      return m;
    });
    // Trail and beam: two crossed blades each, lying along the travel direction
    const blades = (mat: THREE.Material, w0: number, w1: number) => {
      const g = new THREE.Group();
      for (const turn of [0, Math.PI / 2]) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-w0, 0, 0, w0, 0, 0, w1, 0, 1, -w1, 0, 1]), 3));
        geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
        geo.setIndex([0, 1, 2, 0, 2, 3]);
        const m = new THREE.Mesh(geo, mat);
        m.rotation.z = turn;
        m.frustumCulled = false;
        g.add(m);
      }
      root.add(g);
      return g;
    };
    const trailMat = glowing("trail");
    const trails = RINGS.slice(1).map(([x, y, z]) => {
      const g = blades(trailMat, 0.15, 0.05);
      g.position.set(x, y, z);
      return g;
    });
    const beamMat = glowing("beam");
    const beam = blades(beamMat, 0.1, 1.5);
    beam.position.set(HEADLIGHT[0], HEADLIGHT[1], HEADLIGHT[2] + 0.06);
    beam.scale.set(1, 1, 9);
    beam.rotation.x = 0.05;
    return { root, body, panes, words, thrust, trailMat, beamMat, trails, beam, flames };
  }, []);

  useEffect(() => {
    let gone = false;
    const plain = roofMaterial("moving", true);
    void opening.needs(
      model("ride").then(({ body, panes, baked }) => {
        if (gone) return;
        dress(made.body, geometryOf(body));
        dress(made.panes, geometryOf(panes));
        for (const m of [made.body.material as THREE.ShaderMaterial, plain]) m.uniforms.uBaked.value = baked ? 1 : 0;
      }),
    );
    mirror.plain.set(made.body, plain);
    const away = castSun(made.body, { where: "near" });
    return () => {
      away();
      gone = true;
      mirror.plain.delete(made.body);
      plain.dispose();
    };
  }, [made]);
  useEffect(
    () => () => {
      made.words.dispose();
      made.root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
    },
    [made],
  );

  const st = useRef({ prev: new THREE.Vector3(NaN, 0, 0), yaw: PARKED, pitch: 0, roll: 0, speed: 0 });
  useFrame((state, rawDt) => {
    const { root } = made;
    root.visible = live.podVisible;
    if (!root.visible) return;
    const dt = Math.min(Math.max(rawDt, 1e-3), 0.05);
    const s = st.current;
    const t = state.clock.elapsedTime;
    const P = live.podPos;
    if (Number.isNaN(s.prev.x)) s.prev.copy(P);
    const vx = (P.x - s.prev.x) / dt;
    const vy = (P.y - s.prev.y) / dt;
    const vz = (P.z - s.prev.z) / dt;
    s.prev.copy(P);
    const flat = Math.hypot(vx, vz);
    const speed = Math.min(260, Math.hypot(flat, vy));
    const k = 1 - Math.exp(-4 * dt);
    s.speed += (speed - s.speed) * k;
    // Turns towards where it is going, banks into the turn, dips its nose to accelerate
    const want = !Number.isNaN(live.podYaw) ? live.podYaw : flat > 1.2 ? Math.atan2(vx, vz) : live.f < 2.2 ? PARKED : s.yaw;
    const turn = Math.atan2(Math.sin(want - s.yaw), Math.cos(want - s.yaw));
    s.yaw += turn * (1 - Math.exp(-(live.f < 2.2 ? 1.6 : 3.4) * dt));
    s.roll += (THREE.MathUtils.clamp(-turn * 0.55, -0.42, 0.42) * Math.min(1, s.speed / 10) - s.roll) * k;
    s.pitch += (THREE.MathUtils.clamp(Math.min(s.speed, 60) * 0.0032 - (flat > 0.5 ? Math.atan2(vy, flat) * 0.45 : 0), -0.3, 0.26) - s.pitch) * k;
    const idle = 1 - Math.min(1, s.speed / 6);
    root.position.set(P.x, P.y + 0.035 * Math.sin(t * 1.7) * (0.4 + 0.6 * idle), P.z);
    root.rotation.set(s.pitch + 0.008 * Math.sin(t * 1.3) * idle, s.yaw, s.roll + 0.013 * Math.sin(t * 1.05 + 1) * idle, "YXZ");
    const push = THREE.MathUtils.clamp(s.speed / 45, 0, 1);
    made.thrust.uniforms.uAmount.value = 0.8 + 0.5 * push + 0.12 * Math.sin(t * 23) * Math.sin(t * 7.1);
    // A few pixels wide from across the city: brighten so the eye can follow it
    const far = THREE.MathUtils.smoothstep(state.camera.position.distanceTo(root.position), 60, 700);
    for (const g of made.trails) {
      g.visible = push > 0.04;
      g.scale.set(1 + far * 5, 1 + far * 5, -(0.4 + push * 13 + far * 26 * push));
    }
    made.trailMat.uniforms.uAmount.value = push * (1 + far * 2.2);
  });
  return <primitive object={made.root} />;
}
