import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "../../shared/three/random";
import { heavens } from "../live/heavens";
import { registered } from "../live/mine";
import type { CityLayout, Tower } from "./layout";
import { city, CITY_GLSL } from "./light";
import { HERO_EYE } from "./world";

/** One lit window in the opening view for every registration. By day the same number of kites is up (Flyers.tsx). */
const MOST = 260;

/** Is a point hidden from the opening view by one of these towers? */
function hidden(p: THREE.Vector3, own: Tower, towers: Tower[]) {
  const d = [p.x - HERO_EYE.x, p.y - HERO_EYE.y, p.z - HERO_EYE.z];
  const o = [HERO_EYE.x, HERO_EYE.y, HERO_EYE.z];
  for (const t of towers) {
    if (t === own) continue;
    const box = [[t.x - t.w / 2, t.x + t.w / 2], [0, t.h + 2], [t.z - t.d / 2, t.z + t.d / 2]];
    let a = 0.03, b = 0.995;
    for (let i = 0; i < 3 && a < b; i++) {
      const inv = 1 / (d[i] || 1e-9);
      const [n, f] = [(box[i][0] - o[i]) * inv, (box[i][1] - o[i]) * inv];
      a = Math.max(a, Math.min(n, f));
      b = Math.min(b, Math.max(n, f));
    }
    if (a < b) return true;
  }
  return false;
}

function places(layout: CityLayout) {
  const rnd = seeded(36);
  const ahead = layout.towers.filter((t) => t.z < 0 && t.z > -760 && Math.abs(t.x - HERO_EYE.x) < 120 - t.z * 1.1);
  const fronts = ahead.filter((t) => !t.rot && t.z + t.d / 2 < -34 && t.z > -430 && t.h > 40);
  const out: { at: THREE.Vector3; size: number }[] = [];
  for (let n = 0; n < 4200 && out.length < MOST && fronts.length; n++) {
    const t = fronts[Math.floor(rnd() * fronts.length)];
    const cols = Math.floor((t.w - 2) / 3.2);
    const floors = Math.floor(Math.min(t.h, 175) / 3.7) - 2;
    if (cols < 2 || floors < 4) continue;
    const p = new THREE.Vector3(t.x + (Math.floor(rnd() * cols) - (cols - 1) / 2) * 3.2, (Math.floor(rnd() * floors) + 1.55) * 3.7, t.z + t.d / 2 + 0.14);
    const [dx, dz] = [p.x - HERO_EYE.x, HERO_EYE.z - p.z];
    const across = Math.atan2(dx, dz), up = Math.atan2(p.y - HERO_EYE.y, Math.hypot(dx, dz));
    if (across < -0.82 || across > 0.4 || up < -0.3 || up > 0.24 || out.some((o) => o.at.distanceToSquared(p) < 30) || hidden(p, t, ahead)) continue;
    out.push({ at: p, size: 1 + Math.max(0, dz - 150) / 420 });
  }
  return out;
}

export function TeamWindows({ city: layout }: { city: CityLayout }) {
  const made = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    const card = new THREE.PlaneGeometry(1, 1);
    g.index = card.index;
    g.setAttribute("position", card.getAttribute("position"));
    g.instanceCount = 0;
    const mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: { ...city, uMine: { value: 0 } },
        vertexShader: /* glsl */ `
          attribute vec4 aAt; attribute float aNo;
          varying vec3 vWP; varying vec2 vP; flat varying float vNo;
          void main() {
            vP = position.xy; vNo = aNo;
            vWP = aAt.xyz + vec3(position.x * 1.9, position.y * 2.1, 0.0) * aAt.w;
            gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          ${CITY_GLSL}
          uniform float uMine;
          varying vec3 vWP; varying vec2 vP; flat varying float vNo;
          void main() {
            vec2 q = abs(vP);
            float frame = max(step(0.44, q.x), step(0.45, q.y)), bar = step(q.x, 0.02);
            // Somebody at a desk by the lamp
            float who = step(length((vP - vec2(0.16, -0.12)) * vec2(1.0, 0.9)), 0.10) + step(abs(vP.x - 0.16), 0.17) * step(vP.y, -0.22);
            float mine = step(vNo, 0.5) * uMine;
            vec3 glow = mix(vec3(2.5, 0.72, 0.17), vec3(3.4, 1.7, 0.5), exp(-length(vP - vec2(-0.2, 0.15)) * 3.0));
            glow *= (1.0 - 0.75 * min(who, 1.0)) * (1.0 - bar * 0.6) * (1.0 + mine * (0.6 + 0.6 * sin(uTime * 2.2)));
            vec3 col = mix(glow * max(uIgnite, 0.5) * mix(0.8, 1.15, uNight), vec3(0.05) * cityIrradiance(vWP, vec3(0.0, 0.0, 1.0)), frame);
            gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
          }`,
      }),
    );
    mesh.name = "team windows";
    mesh.frustumCulled = false;
    mesh.visible = false;
    return { mesh, slots: 0 };
  }, [layout]);
  useEffect(
    () => () => {
      made.mesh.geometry.dispose();
      (made.mesh.material as THREE.Material).dispose();
    },
    [made],
  );
  useFrame(() => {
    const own = registered() ? 1 : 0;
    const n = Math.max(heavens.lights ?? 0, own);
    made.mesh.visible = n > 0;
    if (!n) return;
    const g = made.mesh.geometry as THREE.InstancedBufferGeometry;
    if (!made.slots) {
      const all = places(layout);
      made.slots = all.length;
      g.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(all.flatMap((o) => [...o.at.toArray(), o.size])), 4));
      g.setAttribute("aNo", new THREE.InstancedBufferAttribute(new Float32Array(all.map((_, i) => i)), 1));
    }
    g.instanceCount = Math.min(made.slots, n);
    (made.mesh.material as THREE.ShaderMaterial).uniforms.uMine.value = own;
  });
  return <primitive object={made.mesh} />;
}
