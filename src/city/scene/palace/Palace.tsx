import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { live } from "../director";
import { castSun, shadowsChanged } from "../SunShadow";
import { heavens } from "../../live/heavens";
import { dress, model } from "../models";
import { opening, stub } from "../opening";
import { geometryOf } from "../roof/kit";
import { palaceFloorMaterial, palaceLight, palaceMaterial, steamMaterial } from "./material";

/** Strings of bulbs are ribbons with light painted on: they throw no shadow. */
const LAMPLESS = "flat varying vec3 vK; void main() { if (vK.x > 20.5 && vK.x < 21.5) discard; gl_FragColor = vec4(1.0); }";

/** Rajwada and the night market on its wet square: the one piece of old Indore in the new city. */
export function Palace() {
  const made = useMemo(() => {
    const root = new THREE.Group();
    root.name = "palace";
    const house = new THREE.Mesh(stub(), palaceMaterial());
    const below = new THREE.Mesh(stub(), palaceMaterial("mirrored"));
    const square = new THREE.Mesh(stub(), palaceFloorMaterial());
    const air = new THREE.Mesh(stub(["position"]), steamMaterial());
    house.renderOrder = -2;
    below.renderOrder = 6;
    square.renderOrder = 7;
    // Upside down it hangs below the street: its own outline no longer fits
    below.frustumCulled = false;
    air.renderOrder = 8;
    air.frustumCulled = false;
    root.add(house, below, square, air);
    return { root, house, below, square, air, walls: Infinity };
  }, []);
  useEffect(() => {
    let gone = false;
    void opening.needs(
      model("palace").then(({ body, floor, steam, house, baked }) => {
        if (gone) return;
        dress(made.house, geometryOf(body));
        // The same corners once more, for the puddles: its own geometry, because each draws its own part
        const upside = new THREE.BufferGeometry();
        upside.index = made.house.geometry.index;
        for (const [name, a] of Object.entries(made.house.geometry.attributes)) upside.setAttribute(name, a);
        dress(made.below, upside);
        dress(made.square, geometryOf(floor));
        const puffs = new THREE.InstancedBufferGeometry();
        const card = new THREE.PlaneGeometry(1, 1);
        puffs.index = card.index;
        puffs.setAttribute("position", card.getAttribute("position"));
        puffs.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(steam.flatMap((s, i) => [...s, (i * 0.618) % 1])), 4));
        puffs.instanceCount = steam.length;
        dress(made.air, puffs);
        made.walls = house;
        palaceLight.uBaked.value = baked ? 1 : 0;
        shadowsChanged();
      }),
    );
    return () => {
      gone = true;
    };
  }, [made]);
  useEffect(() => castSun(made.house, { fragment: LAMPLESS }), [made]);
  useEffect(
    () => () => {
      for (const m of [made.house, made.below, made.square, made.air]) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    },
    [made],
  );
  useFrame(() => {
    const f = live.f;
    made.root.visible = f < 5.4 || f > 14.4;
    made.house.geometry.setDrawRange(0, f < 0.7 || f > 14 ? made.walls : Infinity);
    made.square.visible = f > 0.7;
    made.below.visible = made.air.visible = f > 0.9 && f < 4.4;
    if (heavens.stalls < 0.02) made.air.visible = false;
  });
  return <primitive object={made.root} />;
}
