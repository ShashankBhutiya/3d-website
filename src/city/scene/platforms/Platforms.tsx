import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SPIRE } from "../world";
import { CROWN, live, PLAZA } from "../director";
import { MIRROR_LAYER, mirror } from "../fx/Film";
import { palaceMaterial } from "../palace/material";
import { dress, model } from "../models";
import { opening, stub } from "../opening";
import { geometryOf } from "../roof/kit";
import type { Lamp } from "../roof/plan";
import { wearLamps } from "../roof/material";
import { PRIZE_SCREEN } from "../Screens";
import { castSun, shadowsChanged } from "../SunShadow";
import { deckMaterial } from "./deck";

const HALF = 22.9;
/** The walkways: half their width, and where they meet the spire and the far tower (from the square's middle). */
const WIDE = 7.8;
const ENDS: [number, number] = [SPIRE.center.x + SPIRE.radius * 0.84 - PLAZA.x, SPIRE.bridgeTo.x - 28 - PLAZA.x];
/** Flat paving made of rectangles [x0, x1, z0, z1]. */
function paving(parts: [number, number, number, number][]) {
  return mergeGeometries(parts.map(([x0, x1, z0, z1]) => new THREE.PlaneGeometry(x1 - x0, z1 - z0).translate((x0 + x1) / 2, -(z0 + z1) / 2, 0)));
}

/** The two places high up where the flight comes to rest: the square on the sky-bridge and the crown of the spire. */
export function Platforms() {
  const made = useMemo(() => {
    const props = palaceMaterial("live");
    const stand = (name: string, at: THREE.Vector3, floor: THREE.BufferGeometry, round: boolean) => {
      const root = new THREE.Group();
      root.name = name;
      root.position.copy(at);
      const deck = new THREE.Mesh(floor.rotateX(-Math.PI / 2), deckMaterial(round, at));
      const things = new THREE.Mesh(stub(), props);
      things.layers.enable(MIRROR_LAYER);
      root.add(deck, things);
      return { root, deck, things, at, lamps: [] as Lamp[] };
    };
    const plaza = stand("plaza", PLAZA, paving([[-HALF, HALF, -HALF, HALF], [ENDS[0], -HALF, -WIDE - 0.1, WIDE + 0.1], [HALF, ENDS[1], -WIDE - 0.1, WIDE + 0.1]]), false);
    const crown = stand("crown", CROWN.middle, new THREE.CircleGeometry(CROWN.radius, 72), true);
    return { props, plaza, crown };
  }, []);
  useEffect(() => {
    let gone = false;
    const s = PRIZE_SCREEN;
    const furnish = (p: typeof made.plaza, from: ReturnType<typeof model<"crown">>) =>
      opening.needs(
        from.then(({ things, lamps }) => {
          if (gone) return;
          dress(p.things, geometryOf(things));
          shadowsChanged();
          p.lamps.push(...lamps.map((l): Lamp => ({ ...l, at: [l.at[0] + p.at.x, l.at[1] + p.at.y, l.at[2] + p.at.z] })));
        }),
      );
    void furnish(made.plaza, model("plaza", HALF, WIDE, ENDS, { z: s.z - PLAZA.z, y: s.y - PLAZA.y + s.h / 2, w: s.w, h: s.h }));
    void furnish(made.crown, model("crown", CROWN.radius));
    return () => {
      gone = true;
    };
  }, [made]);
  useEffect(() => {
    const away = [made.plaza, made.crown].map((p) => castSun(p.things, { where: "near" }));
    return () => away.forEach((f) => f());
  }, [made]);
  useEffect(
    () => () => {
      for (const p of [made.plaza, made.crown]) {
        p.deck.geometry.dispose();
        p.deck.material.dispose();
        p.things.geometry.dispose();
      }
      made.props.dispose();
    },
    [made],
  );
  useFrame(() => {
    const f = live.f;
    const plaza = f > 8.2 && f < 9.75;
    const crown = f > 12.35 && f < 13.75;
    made.plaza.root.visible = f > 7.4 && f < 10.6;
    made.crown.root.visible = f > 12 && f < 14.6;
    if (plaza || crown) {
      mirror.on = true;
      mirror.y = (plaza ? made.plaza : made.crown).at.y;
    }
    wearLamps(plaza ? "plaza" : crown ? "crown" : "roof", plaza ? made.plaza.lamps : crown ? made.crown.lamps : undefined);
  });
  return (
    <>
      <primitive object={made.plaza.root} />
      <primitive object={made.crown.root} />
    </>
  );
}
