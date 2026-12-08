import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "../../shared/hooks";
import { MONO, world } from "./world";

type V3 = [number, number, number];

export interface SceneParams {
  /** Seam opening, 0 = hairline, 1 = split wide. */
  open: number;
  /** Vertical separation of the strata. */
  explode: number;
  /** Seam light intensity multiplier. */
  glow: number;
  /** Beacon beam rising from the top. */
  beam: number;
  /** Atmospheric haze in front of the seam. */
  haze: number;
}

interface Key {
  /** Section id whose top (plus frac × height) is where this shot is fully reached. */
  anchor: string;
  frac?: number;
  pos: V3;
  target: V3;
  roll?: number;
  p: Partial<SceneParams>;
  /** Portrait composition overrides — mobile is art-directed, not squeezed. */
  portrait?: { pos?: V3; target?: V3 };
}

/**
 * The film. One continuous camera move through the Meridian, keyed to sections.
 * Hero → intro rise → into the seam → out to the strata → up the face →
 * above the beacon → (editorial pages, world curtained) → the opened threshold → pull back.
 */
const KEYS: Key[] = [
  { anchor: "top", pos: [0, 2.2, 52], target: [0, 10.5, 0], p: { open: 0.03, explode: 0, glow: 1, beam: 0, haze: 0.7 }, portrait: { pos: [0, 2.6, 66], target: [-5, 23, 0] } },
  { anchor: "intro", pos: [12, 9, 33], target: [-1, 19, 0], roll: -0.035, p: { open: 0.1, explode: 0.22, glow: 1.15, haze: 0.8 }, portrait: { pos: [7, 8, 50], target: [-1, 23, 0] } },
  { anchor: "why", pos: [0, 20, 15], target: [0, 25, -2], p: { open: 0.6, explode: 0.3, glow: 1.5, haze: 1 }, portrait: { pos: [0, 18, 22], target: [0, 26, -2] } },
  { anchor: "why", frac: 0.5, pos: [0, 26, 1.2], target: [0, 72, -1.5], p: { open: 0.82, explode: 0.42, glow: 1.45, haze: 1 } },
  { anchor: "why", frac: 0.92, pos: [3, 22, 20], target: [0, 24, 0], p: { open: 0.62, explode: 0.5, glow: 1.5 }, portrait: { pos: [3, 22, 30] } },
  // Monolith sits in the left hemisphere behind the big names; the right stays calm for reading.
  { anchor: "tracks", pos: [-30, 16, 26], target: [11, 24, 2], roll: 0.025, p: { open: 0.55, explode: 0.62, glow: 1.35, haze: 0.8 }, portrait: { pos: [-22, 14, 44], target: [10, 27, 2] } },
  // Climb the face: wide enough to keep the seam edge and the sky in frame.
  { anchor: "timeline", pos: [-34, 26, 40], target: [2, 40, 0], roll: 0.02, p: { open: 0.42, explode: 0.4, glow: 1.2, beam: 0.25 }, portrait: { pos: [-24, 24, 58], target: [2, 44, 0] } },
  { anchor: "timeline", frac: 0.85, pos: [-30, 48, 38], target: [2, 66, 0], p: { open: 0.5, explode: 0.3, beam: 0.6 }, portrait: { pos: [-22, 46, 56], target: [2, 70, 0] } },
  // Look up past the crown: the beacon fires into the stars.
  { anchor: "rewards", pos: [18, 44, 52], target: [0, 92, 0], p: { open: 0.72, explode: 0.2, glow: 1.5, beam: 1 }, portrait: { pos: [12, 40, 70], target: [0, 96, 0] } },
  { anchor: "judges", pos: [30, 42, 52], target: [0, 30, 0], p: { open: 0.5, explode: 0.15, glow: 1, beam: 0.5 } },
  { anchor: "register", pos: [0, 3.4, 38], target: [0, 18, 0], p: { open: 1, explode: 0.06, glow: 1.6, beam: 0.35, haze: 1 }, portrait: { pos: [0, 3.4, 58], target: [0, 23, 0] } },
  { anchor: "footer", pos: [0, 1.5, 76], target: [0, 13, 0], p: { open: 0.3, explode: 0, glow: 1, beam: 0, haze: 0.7 }, portrait: { pos: [0, 2, 98], target: [0, 18, 0] } },
];

export const DIRECTOR_ANCHORS = KEYS.map((k) => ({ id: k.anchor, frac: k.frac ?? 0 }));

/** Live, damped scene parameters (read by scene components every frame). */
export const params: SceneParams & { cursorY: number; cursorAmt: number } = {
  open: 0,
  explode: 0,
  glow: 0,
  beam: 0,
  haze: 0,
  cursorY: 30,
  cursorAmt: 0,
};

const DEFAULTS: SceneParams = { open: 0.03, explode: 0, glow: 1, beam: 0, haze: 0.7 };
const resolved: SceneParams[] = (() => {
  let prev = DEFAULTS;
  return KEYS.map((k) => (prev = { ...prev, ...k.p }));
})();

const smooth = (t: number) => t * t * (3 - 2 * t);
const damp = (a: number, b: number, l: number, dt: number) => THREE.MathUtils.lerp(a, b, 1 - Math.exp(-l * dt));
const lerpParams = (a: SceneParams, b: SceneParams, t: number): SceneParams => ({
  open: THREE.MathUtils.lerp(a.open, b.open, t),
  explode: THREE.MathUtils.lerp(a.explode, b.explode, t),
  glow: THREE.MathUtils.lerp(a.glow, b.glow, t),
  beam: THREE.MathUtils.lerp(a.beam, b.beam, t),
  haze: THREE.MathUtils.lerp(a.haze, b.haze, t),
});

const IGNITION_FROM: V3 = [0, 1.2, 86];

export function useDirector({ reduced }: { reduced: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const portrait = aspect < 0.82;

  const curves = useMemo(() => {
    const pick = (k: Key, field: "pos" | "target") => new THREE.Vector3(...((portrait && k.portrait?.[field]) || k[field]));
    return {
      pos: new THREE.CatmullRomCurve3(KEYS.map((k) => pick(k, "pos")), false, "centripetal"),
      tgt: new THREE.CatmullRomCurve3(KEYS.map((k) => pick(k, "target")), false, "centripetal"),
    };
  }, [portrait]);

  useEffect(() => {
    camera.fov = aspect < 1 ? Math.min(36 / Math.pow(aspect, 0.62), 72) : 36;
    camera.near = 0.1;
    camera.far = 900;
    camera.updateProjectionMatrix();
  }, [aspect, camera]);

  const s = useRef({ u: -1, px: 0, py: 0 });
  const tmp = useMemo(
    () => ({
      p: new THREE.Vector3(),
      t: new THREE.Vector3(),
      from: new THREE.Vector3(...IGNITION_FROM),
      dir: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      ray: new THREE.Raycaster(),
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), -MONO.depth / 2),
      hit: new THREE.Vector3(),
      ndc: new THREE.Vector2(),
      proj: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const n = KEYS.length;
    const st = world.stops.length === n ? world.stops : KEYS.map((_, i) => i / (n - 1));
    const p = THREE.MathUtils.clamp(world.progress, 0, 1);

    let i = 0;
    while (i < n - 2 && p > st[i + 1]) i++;
    const local = THREE.MathUtils.clamp((p - st[i]) / Math.max(1e-5, st[i + 1] - st[i]), 0, 1);
    const eased = THREE.MathUtils.lerp(local, smooth(local), 0.6);
    const target = (i + eased) / (n - 1);
    const st0 = s.current;
    st0.u = st0.u < 0 ? target : damp(st0.u, target, reduced ? 8 : 2.1, dt);

    // Scene parameters follow the same timeline.
    const f = st0.u * (n - 1);
    const k = Math.min(n - 2, Math.floor(f));
    const sp = lerpParams(resolved[k], resolved[k + 1], smooth(f - k));
    const ign = world.ignition;
    params.open = damp(params.open, sp.open * ign, 4, dt);
    params.explode = damp(params.explode, sp.explode, 4, dt);
    params.glow = damp(params.glow, sp.glow * ign, 5, dt);
    params.beam = damp(params.beam, sp.beam * ign, 3, dt);
    params.haze = damp(params.haze, sp.haze * ign, 3, dt);

    // Camera.
    curves.pos.getPoint(st0.u, tmp.p);
    curves.tgt.getPoint(st0.u, tmp.t);
    if (ign < 1) tmp.p.lerpVectors(tmp.from, tmp.p, smooth(ign));

    st0.px = damp(st0.px, reduced ? 0 : pointer.x, 2.2, dt);
    st0.py = damp(st0.py, reduced ? 0 : pointer.y, 2.2, dt);
    tmp.dir.subVectors(tmp.t, tmp.p).normalize();
    tmp.right.crossVectors(tmp.dir, THREE.Object3D.DEFAULT_UP).normalize();
    tmp.up.crossVectors(tmp.right, tmp.dir).normalize();
    const par = portrait ? 0.5 : 1.3;
    tmp.p.addScaledVector(tmp.right, st0.px * par).addScaledVector(tmp.up, st0.py * par * 0.5);
    camera.position.copy(tmp.p);
    camera.lookAt(tmp.t);
    const roll = THREE.MathUtils.lerp(KEYS[k].roll ?? 0, KEYS[k + 1].roll ?? 0, smooth(f - k));
    if (roll) camera.rotateZ(roll);

    // Cursor parts the strata where it points (only meaningful in front of the face).
    tmp.ndc.set(pointer.x, pointer.y);
    tmp.ray.setFromCamera(tmp.ndc, camera);
    let amt = 0;
    if (!reduced && pointer.moved && pointer.fine && tmp.ray.ray.intersectPlane(tmp.plane, tmp.hit)) {
      const near = Math.exp(-Math.pow(tmp.hit.x / 9, 2));
      const inside = tmp.hit.y > MONO.base - 4 && tmp.hit.y < MONO.base + MONO.height + 4 ? 1 : 0;
      amt = near * inside * (camera.position.z > MONO.depth / 2 + 2 ? 1 : 0);
      params.cursorY = damp(params.cursorY, tmp.hit.y, 6, dt);
    }
    params.cursorAmt = damp(params.cursorAmt, amt, 3, dt);

    // Publish the monolith's screen footprint so the hero title can split around it.
    if (p < 0.12) {
      const midY = MONO.base + 15;
      const edge = MONO.halfWidth + 0.6;
      tmp.proj.set(-edge, midY, MONO.depth / 2).project(camera);
      const lx = (tmp.proj.x * 0.5 + 0.5) * size.width;
      tmp.proj.set(edge, midY, MONO.depth / 2).project(camera);
      const rx = (tmp.proj.x * 0.5 + 0.5) * size.width;
      world.heroSeam.x = (lx + rx) / 2;
      world.heroSeam.half = (rx - lx) / 2;
      world.heroSeam.valid = true;
    }
  });
}
