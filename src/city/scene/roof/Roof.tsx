import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { live } from "../director";
import { MIRROR_LAYER, mirror } from "../fx/Film";
import { Build, rect, structureMaterial } from "../structures";
import { dress, model } from "../models";
import { castSun, shadowsChanged } from "../SunShadow";
import { city } from "../light";
import { opening, stub } from "../opening";
import { HOME, ROOF } from "../world";
import { geometryOf } from "./kit";
import { near, roofMaterial, wearLamps } from "./material";

/** The terrace where it all starts, its building, and the wet floor that mirrors the city. */
export function Roof() {
  const made = useMemo(() => {
    const root = new THREE.Group();
    root.name = "roof";
    const floor = new THREE.Mesh(stub(), roofMaterial("deck"));
    const things = new THREE.Mesh(stub(), roofMaterial("props"));
    const reflected = new THREE.Mesh(stub(), roofMaterial("props", true));
    reflected.layers.set(MIRROR_LAYER);
    reflected.frustumCulled = false;
    const b = new Build();
    const { x0, x1, z0, z1 } = ROOF;
    const pts = rect(x1 - x0, z1 - z0, 0, (x0 + x1) / 2, (z0 + z1) / 2);
    b.loft([{ y: 0, pts }, { y: HOME.roofY - 0.12, pts }], { seed: 0.418, style: 2, led: 0 });
    const building = new THREE.Mesh(b.geometry(), structureMaterial());
    root.add(floor, things, reflected, building);
    for (const m of [things, floor, building]) m.renderOrder = -4; // before the city, so what the roof hides is never shaded
    return { root, floor, things, reflected, building };
  }, []);
  useEffect(() => {
    let gone = false;
    void opening.needs(
      model("roof").then(({ deck, props, puddles, lamps, baked }) => {
        if (gone) return;
        dress(made.floor, geometryOf(deck));
        dress(made.things, geometryOf(props));
        const seen = new THREE.BufferGeometry();
        for (const [name, a] of Object.entries(made.things.geometry.attributes)) seen.setAttribute(name, a);
        seen.setIndex(new THREE.BufferAttribute(puddles, 1));
        dress(made.reflected, seen);
        // Nearest bulbs give the highlights.
        const eye = new THREE.Vector3(2.4, HOME.roofY + 1, 7);
        const far = (l: { at: [number, number, number] }) => eye.distanceTo(new THREE.Vector3(...l.at));
        wearLamps("", []);
        wearLamps("roof", lamps.filter((l) => !l.aim).sort((a, b) => far(a) - far(b)));
        near.uBaked.value = baked ? 1 : 0;
        shadowsChanged();
      }),
    );
    return () => {
      gone = true;
    };
  }, [made]);
  useEffect(() => {
    const away = [castSun(made.things, { where: "near" }), castSun(made.building)];
    return () => away.forEach((f) => f());
  }, [made]);
  useEffect(
    () => () => {
      for (const m of [made.floor, made.things, made.reflected, made.building]) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    },
    [made],
  );
  useFrame(() => {
    const f = live.f;
    made.floor.visible = made.things.visible = f < 3.4 || f > 16.4;
    made.reflected.visible = f < 2.35;
    mirror.on = f < 2.35;
    if (mirror.on) mirror.y = HOME.roofY;
    near.uBody.value.set(live.figurePos.x, live.figurePos.y, live.figurePos.z, live.figureVisible ? 1 : 0);
    near.uDrizzle.value = live.rain * city.uRain.value;
  });
  return <primitive object={made.root} />;
}
