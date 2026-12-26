import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Quality } from "../../shared/three/quality";
import { air, buildVolume, type GlowSource } from "./air";
import { live } from "./director";
import { forgeAll } from "./forge";
import type { CityLayout } from "./layout";
import { screenTone } from "./screens/art";
import { city } from "./light";
import { opening } from "./opening";
import { seeded } from "../../shared/three/random";
import { heavens } from "../live/heavens";
import { changes } from "./Heavens";
import { C, DISTRICT_COLORS, DISTRICTS, GRID, SPIRE, TITLE, world } from "./world";

const glow = (x: number, y: number, z: number, c: THREE.Color, power: number, reach: number, soft?: number): GlowSource => ({ x, y, z, r: c.r * power, g: c.g * power, b: c.b * power, reach, soft });

/** Every light big enough to colour the air and the walls around it. */
function sources(layout: CityLayout): GlowSource[] {
  const out: GlowSource[] = [];
  const signColour = [C.cyan, C.magenta, C.violet, C.blue];
  for (const s of layout.signs) {
    const n = new THREE.Vector3(Math.sin(s.rotY), 0, Math.cos(s.rotY)).multiplyScalar(8);
    out.push(glow(s.position.x + n.x, s.position.y, s.position.z + n.z, signColour[s.color], Math.min(s.w * s.h, 420) * 2.6, 170, 10));
  }
  // The event name: a long soft source.
  for (let i = -3; i <= 3; i++) out.push(glow(TITLE.position.x + i * 42, TITLE.position.y + 34, TITLE.position.z + 16, C.ice, 1900, 330, 26));
  // District landmarks glow in their own colours.
  DISTRICTS.forEach((p, i) => {
    for (const y of [60, 160, 260, 340]) out.push(glow(p.x, y, p.z, DISTRICT_COLORS[i], 1500, 260, 34));
  });
  for (let y = 40; y < 700; y += 70) out.push(glow(SPIRE.center.x, y, SPIRE.center.z, C.cyan, 1500, 260, 40));
  // Streets: every crossing lights the mist above it in its own mix of lamp, shop and headlight.
  const tint = [new THREE.Color(0.78, 0.9, 1.1), new THREE.Color(1.15, 0.72, 0.4), new THREE.Color(0.4, 0.95, 1.05), new THREE.Color(1.0, 0.42, 0.72), new THREE.Color(0.95, 0.86, 0.78)];
  const rnd = seeded(808);
  for (let gx = -11; gx <= 11; gx++)
    for (let gz = -24; gz <= 3; gz++) {
      const r = rnd();
      const main = gx === 0;
      out.push(glow(gx * GRID.step, 5, gz * GRID.step, tint[main ? (gz & 1 ? 0 : 1) : Math.floor(rnd() * 5)], (main ? 1500 : 420 + 900 * r) , main ? 120 : 104, 26));
    }
  // The big screens throw their colours over the street and the houses across it.
  for (const s of layout.screens) {
    const c = screenTone(s);
    const n = [Math.sin(s.rotY), Math.cos(s.rotY)];
    const wide = s.w + (s.wrap?.length ?? 0);
    for (const k of [-0.3, 0.3]) out.push(glow(s.position.x + n[0] * 14 + n[1] * k * s.w, s.position.y + s.h / 2, s.position.z + n[1] * 14 - n[0] * k * s.w, c, wide * s.h * 0.42, 190, 16));
  }
  layout.partnerRoofs.forEach(({ position: p, rotY, tone }) => out.push(glow(p.x + Math.sin(rotY) * 12, p.y, p.z + Math.cos(rotY) * 12, tone, 2200, 170, 18)));
  return out;
}

export function CityLight({ layout, quality }: { layout: CityLayout; quality: Quality }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const [small] = useState(quality.isMobile || quality.tier === "low");
  useEffect(() => {
    const made = forgeAll(gl, small);
    void opening.needs(made.done);
    return () => made.dispose();
  }, [gl, small]);
  const volume = useMemo(() => buildVolume(sources(layout)), [layout]);
  useEffect(() => {
    air.uVol.value = volume;
    return () => volume.dispose();
  }, [volume]);

  const cube = useMemo(() => {
    // One to look at while the next is being taken
    const [rt, next] = [0, 1].map(() => new THREE.WebGLCubeRenderTarget(small ? 128 : 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }));
    const cam = new THREE.CubeCamera(2, 5200, rt);
    cam.position.set(30, 118, -250);
    return { rt, next, cam, of: 0, side: -1, wait: 0 };
  }, [small]);
  useEffect(
    () => () => {
      cube.rt.dispose();
      cube.next.dispose();
    },
    [cube],
  );
  const frame = useRef(0);
  useEffect(() => {
    frame.current = 0;
    cube.side = -1;
    city.uEnvOn.value = 0;
  }, [cube, layout]);

  const photograph = (sides: number[]) => {
    const was = [city.uIgnite.value, air.uGlow.value, city.uMains.value, city.uEnvGain.value, air.uAir.value.w];
    city.uIgnite.value = 0.35 + 0.65 * heavens.lamps;
    air.uGlow.value = 0.02 + 0.98 * heavens.lamps;
    city.uMains.value = city.uEnvGain.value = air.uAir.value.w = 1;
    const tone = gl.toneMapping;
    const target = gl.getRenderTarget();
    gl.toneMapping = THREE.NoToneMapping;
    if (!cube.cam.children.length || cube.cam.coordinateSystem !== gl.coordinateSystem) {
      cube.cam.coordinateSystem = gl.coordinateSystem;
      cube.cam.updateCoordinateSystem();
    }
    cube.cam.updateMatrixWorld();
    for (const i of sides) {
      cube.next.texture.generateMipmaps = i === 5;
      gl.setRenderTarget(cube.next, i);
      gl.clear();
      gl.render(scene, cube.cam.children[i] as THREE.PerspectiveCamera);
    }
    gl.setRenderTarget(target);
    gl.toneMapping = tone;
    [city.uIgnite.value, air.uGlow.value, city.uMains.value, city.uEnvGain.value, air.uAir.value.w] = was;
    if (!sides.includes(5)) return;
    [cube.rt, cube.next] = [cube.next, cube.rt];
    city.uEnv.value = cube.rt.texture;
    city.uEnvOn.value = 1;
  };

  useFrame((state, dt) => {
    city.uTime.value += dt;
    air.uAirTime.value = city.uTime.value;
    // Photograph the city for glass and water to reflect, with every lamp on that this hour has. The first picture is
    // taken at once; when the light has changed a new one is taken a side at a time, and swapped in when it is whole.
    if (opening.ready) {
      frame.current++;
      cube.wait -= dt;
      const first = frame.current === 2;
      if (first) {
        cube.of = changes.photo;
        photograph([0, 1, 2, 3, 4, 5]);
        cube.wait = 1.5;
      } else if (cube.side >= 0) {
        photograph([cube.side++]);
        if (cube.side > 5) {
          cube.side = -1;
          cube.wait = 1.2;
        }
      } else if (frame.current > 2 && changes.photo !== cube.of && cube.wait < 0) {
        cube.of = changes.photo;
        cube.side = 0;
      }
    }
    // At 36 minutes past every hour of the night the lights run out from the middle once, and back
    const at = (heavens.ms / 1000) % 3600 - 36 * 60;
    const wave = at > 0 && at < 13 ? Math.min(at / 4, 1, (13 - at) / 4) * heavens.lamps : 0;
    city.uCascade.value = Math.max(world.cascade, wave);
    city.uDistrict.value = live.districtTarget;
    city.uDistrictAmt.value = live.districtAmt;
    void state;
  }, -1);
  return null;
}
