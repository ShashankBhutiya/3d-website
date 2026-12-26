import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { starTurn, stationAt, turn, type V3 } from "../live/astro";
import { gaze, named, type Named } from "../live/gaze";
import { heavens } from "../live/heavens";
import { FIGURES, starList } from "../live/stars";
import { skyUniforms } from "./Sky";

/** Works out where everything that has a name stands on the screen, while somebody is looking up. */
export function SkyNames() {
  const made = useMemo(() => {
    const stars = starList();
    const middles = FIGURES.map(([name, paths]) => {
      const m: V3 = [0, 0, 0];
      for (const i of new Set(paths.flat())) for (let k = 0; k < 3; k++) m[k] += stars[i].at[k];
      const l = Math.hypot(...m);
      return { name, dir: m.map((x) => x / l) as V3 };
    });
    return { middles, v: new THREE.Vector3(), ahead: new THREE.Vector3(), slow: 0, at: [] as { name: string; kind: Named["kind"]; dir: V3 }[] };
  }, []);
  useFrame(({ camera }, dt) => {
    skyUniforms.uFigures.value = gaze.k;
    if (gaze.k < 0.02) {
      named.length = 0;
      return;
    }
    made.slow -= dt;
    if (made.slow < 0 || !made.at.length) {
      made.slow = 0.25;
      const { ms, sun, moon, planets, station } = heavens;
      const m = starTurn(ms);
      made.at = [{ name: "Sun", kind: "sun", dir: sun.dir }, { name: "Moon", kind: "moon", dir: moon.dir }, ...planets.map((p) => ({ name: p.name, kind: "planet" as const, dir: p.dir })), ...made.middles.map((f) => ({ name: f.name, kind: "figure" as const, dir: turn(m, f.dir) }))];
      if (station) made.at.push({ name: "Space station", kind: "station", dir: stationAt(station, ms).dir });
    }
    camera.getWorldDirection(made.ahead);
    named.length = 0;
    for (const o of made.at) {
      const front = made.ahead.dot(made.v.fromArray(o.dir));
      made.v.multiplyScalar(2000).add(camera.position).project(camera);
      named.push({ name: o.name, kind: o.kind, x: made.v.x * 0.5 + 0.5, y: 0.5 - made.v.y * 0.5, seen: front > 0.2 && o.dir[1] > 0.05 && Math.abs(made.v.x) < 1.05 && Math.abs(made.v.y) < 1.05 });
    }
  });
  return null;
}
