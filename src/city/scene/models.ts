import type * as THREE from "three";
import palaceLight from "./palace/palace.bin?url";
import { buildPalace } from "./palace/plan";
import { buildCrown, buildPlaza, lightKit } from "./platforms/furniture";
import type { Model } from "./roof/kit";
import roofLight from "./roof/light.bin?url";
import { buildRoof } from "./roof/plan";
import rideLight from "./roof/ride.bin?url";
import { buildRide } from "./roof/rickshaw";
import { fetchPacked } from "./roof/unpack";
import { HOME } from "./world";

/**
 * The big models with their baked light. They are built on the page itself: a worker was tried and made the
 * city open about a second later, because it takes processor time from the driver building the programs.
 */
const JOBS = {
  async palace() {
    const { body, floor, steam, house } = buildPalace();
    const made = { body: body.model(), floor: floor.model() };
    return { ...made, steam, house, baked: await wear(palaceLight, [made.body, made.floor], 4) };
  },
  async roof() {
    const { deck, props, lamps } = buildRoof();
    const made = { deck: deck.model(), props: props.model() };
    return { ...made, puddles: whatPuddlesShow(made.props), lamps, baked: await wear(roofLight, [made.deck, made.props], 8) };
  },
  async ride() {
    const { body, panes } = buildRide();
    const made = { body: body.model(), panes: panes.model() };
    return { ...made, baked: await wear(rideLight, [made.body], 8) };
  },
  async plaza(...size: Parameters<typeof buildPlaza>) {
    return furnished(buildPlaza(...size));
  },
  async crown(radius: number) {
    return furnished(buildCrown(radius));
  },
};

type Jobs = typeof JOBS;
type Made<K extends keyof Jobs> = Awaited<ReturnType<Jobs[K]>>;
const made = new Map<string, Promise<unknown>>();

/** A big model, built once per visit. */
export function model<K extends keyof Jobs>(job: K, ...args: Parameters<Jobs[K]>): Promise<Made<K>> {
  let p = made.get(job);
  if (!p) made.set(job, (p = (JOBS[job] as (...a: unknown[]) => Promise<unknown>)(...args)));
  return p as Promise<Made<K>>;
}

/** Gives a mesh its real shape. */
export function dress(mesh: THREE.Mesh, geometry: THREE.BufferGeometry) {
  mesh.geometry.dispose();
  mesh.geometry = geometry;
}

function furnished({ kit, lamps }: ReturnType<typeof buildPlaza>) {
  const things = kit.model();
  lightKit(things, lamps);
  return { things, lamps };
}

/**
 * Puts on the light that tools/bake/light.mjs worked out: four planes of colour, and four more of its main
 * direction where there are eight, each value stored as the step from the vertex before. False if it was made for another
 * version of the model (the shader then lights it live).
 */
async function wear(url: string, models: Model[], planes: 4 | 8) {
  const data = await fetchPacked(url);
  const n = models.reduce((s, m) => s + m.position.length / 3, 0);
  if (!data || data.length !== n * planes) return false;
  for (let p = 0, at = 0; p < planes; p++) {
    let v = 0;
    for (const m of models) {
      const out = p < 4 ? m.light : m.dir;
      for (let i = p % 4; i < out.length; i += 4) out[i] = v = (v + data[at++]) & 255;
    }
  }
  return true;
}

/**
 * The rooftop as the wet floor mirrors it: the same corners, without what lies on the floor or behind
 * the camera, and without the thousands of slivers (threads, rims, wires' far sides) that never show in a puddle.
 */
function whatPuddlesShow({ position: p, look, index }: Model) {
  const keep: number[] = [];
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
    if (Math.max(p[a + 1], p[b + 1], p[c + 1]) < HOME.roofY + 0.06 || Math.min(p[a + 2], p[b + 2], p[c + 2]) > 13.5) continue;
    const [ux, uy, uz] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
    const [vx, vy, vz] = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
    const area = Math.sqrt((uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2) / 2;
    if (area > 5e-4 || look[a + 2] > 0) keep.push(index[i], index[i + 1], index[i + 2]);
  }
  return new Uint32Array(keep);
}
