import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "../hooks";

export type Vec3 = [number, number, number];

export interface CameraShot {
  position: Vec3;
  target: Vec3;
  /** Camera roll in radians (Dutch angle). */
  roll?: number;
}

interface RigOptions {
  shots: CameraShot[];
  progress: MutableRefObject<number>;
  /** Scroll positions (0–1) where each shot is fully reached. Same length as shots. */
  stops: MutableRefObject<number[]>;
  /** Higher = snappier. */
  damping?: number;
  /** Pointer parallax amplitude in world units [x, y]. */
  parallax?: [number, number];
  baseFov: number;
  /** 0 = constant speed between shots, 1 = settle fully on each shot. */
  settle?: number;
  /** Extra positional offset for portrait screens (pull back along view axis). */
  portraitPullback?: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const damp = (a: number, b: number, lambda: number, dt: number) => THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));

/**
 * Scroll-driven cinematic camera. Shots are joined by Catmull-Rom splines so
 * the move between sections is a continuous, damped flight rather than a cut.
 */
export function useCameraRig({
  shots,
  progress,
  stops,
  damping = 2.4,
  parallax = [0.8, 0.4],
  baseFov,
  settle = 0.55,
  portraitPullback = 0,
}: RigOptions) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);

  const curves = useMemo(() => {
    const pos = new THREE.CatmullRomCurve3(shots.map((s) => new THREE.Vector3(...s.position)), false, "centripetal");
    const tgt = new THREE.CatmullRomCurve3(shots.map((s) => new THREE.Vector3(...s.target)), false, "centripetal");
    return { pos, tgt, rolls: shots.map((s) => s.roll ?? 0) };
  }, [shots]);

  const state = useRef({ u: -1, px: 0, py: 0 });
  const tmp = useMemo(
    () => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), dir: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() }),
    [],
  );

  // Portrait screens: widen the vertical FOV so the composition still reads.
  const aspect = size.width / Math.max(1, size.height);
  useEffect(() => {
    camera.fov = aspect < 1 ? Math.min(baseFov / Math.pow(aspect, 0.55), 88) : baseFov;
    camera.updateProjectionMatrix();
  }, [aspect, baseFov, camera]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const n = shots.length;
    const st = stops.current;
    const p = THREE.MathUtils.clamp(progress.current, 0, 1);

    let i = 0;
    while (i < n - 2 && p > st[i + 1]) i++;
    const span = Math.max(1e-5, st[i + 1] - st[i]);
    const local = THREE.MathUtils.clamp((p - st[i]) / span, 0, 1);
    const eased = THREE.MathUtils.lerp(local, smooth(local), settle);
    const targetU = (i + eased) / (n - 1);

    const s = state.current;
    s.u = s.u < 0 ? targetU : damp(s.u, targetU, damping, dt);
    s.px = damp(s.px, pointer.x, 2, dt);
    s.py = damp(s.py, pointer.y, 2, dt);

    curves.pos.getPoint(s.u, tmp.p);
    curves.tgt.getPoint(s.u, tmp.t);

    tmp.dir.subVectors(tmp.t, tmp.p).normalize();
    tmp.right.crossVectors(tmp.dir, THREE.Object3D.DEFAULT_UP).normalize();
    tmp.up.crossVectors(tmp.right, tmp.dir).normalize();

    if (aspect < 1 && portraitPullback > 0) tmp.p.addScaledVector(tmp.dir, -portraitPullback * (1 / aspect - 1));

    tmp.p.addScaledVector(tmp.right, s.px * parallax[0]).addScaledVector(tmp.up, s.py * parallax[1]);
    camera.position.copy(tmp.p);
    camera.lookAt(tmp.t);

    const f = s.u * (n - 1);
    const k = Math.min(n - 2, Math.floor(f));
    const roll = THREE.MathUtils.lerp(curves.rolls[k], curves.rolls[k + 1], smooth(f - k));
    if (roll) camera.rotateZ(roll);
  });
}
