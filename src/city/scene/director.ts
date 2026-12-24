import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { pointer } from "../../shared/hooks";
import { aim } from "../live/astro";
import { gaze } from "../live/gaze";
import { BOULEVARD, cameraFov, HERO_EYE, HOME, PALACE, PARTNER_VIEW, SPIRE, TITLE, titleBaseY, titleScale, world } from "./world";

type V3 = [number, number, number];

/** Live, per-frame state other scene parts read (written only here). */
export const live = {
  figurePos: new THREE.Vector3().copy(HOME.standAt),
  figureYaw: 0,
  figureWalk: 0,
  figureVisible: true,
  podPos: new THREE.Vector3().copy(HOME.podAt),
  podVisible: true,
  /** Which way the pod must face (NaN: wherever it is going). */
  podYaw: NaN,
  districtTarget: -1,
  districtAmt: 0,
  floorsLitY: -1,
  rain: 1,
  f: 0,
};

/** While developing, ?f=3 holds the flight at key 3. */
const HELD = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get("f") ?? NaN) : NaN;

interface Key {
  anchor: string;
  frac?: number;
  pos: V3;
  target: V3;
  /** Pod waypoint at this moment. */
  pod: V3;
  roll?: number;
  /** Cursor parallax amplitude (m). */
  par?: number;
  portrait?: { pos?: V3; target?: V3 };
}

const P = HOME.podAt;
const PARK: V3 = [P.x, P.y, P.z];
const S = HOME.standAt;
const plazaX = SPIRE.center.x + SPIRE.radius + (SPIRE.bridgeTo.x - SPIRE.center.x - SPIRE.radius - 25) / 2;
/** Middle of the square on the sky-bridge, on its paving. */
export const PLAZA = new THREE.Vector3(plazaX, SPIRE.bridgeY + 2.08, SPIRE.center.z);
/** Watching the prize screen. */
const PLAZA_STAND = new THREE.Vector3(plazaX + 5.4, PLAZA.y, PLAZA.z + 18.4);
/** The platform on top of the spire. */
export const CROWN = { middle: new THREE.Vector3(SPIRE.center.x, SPIRE.height + 4, SPIRE.center.z), radius: SPIRE.radius * 0.95 };
const CROWN_STAND = new THREE.Vector3(2, CROWN.middle.y, SPIRE.center.z + 31.2); // right at the rail
/** Where the auto waits on the square. */
const DOCK: V3 = [plazaX - 5.6, PLAZA.y + 0.02, PLAZA.z - 5.2];
const B = BOULEVARD;

/**
 * The film, keyed to sections. One continuous flight:
 * over the shoulder → scale reveal → swoop to the pod → past Rajwada → down the boulevard behind the
 * pod, between the big screens → straight up over the districts → climb the spire → the sky-bridge plaza →
 * (editorial pages) → the partners' roofs → toward the spire (more) → the crown → pull back to the whole city.
 * The keys must follow the order of the sections on the page (SECTIONS in CityPage.tsx).
 */
const KEYS: Key[] = [
  { anchor: "top", pos: HERO_EYE.toArray(), target: [-124, 84, -560], pod: PARK, par: 0.1, portrait: { pos: [S.x + 1.6, S.y + 1.7, S.z + 9], target: [-206, -33, -640] } },
  { anchor: "intro", pos: [70, 150, 200], target: [-60, 60, -640], pod: PARK, par: 3, portrait: { pos: [40, 150, 250], target: [-150, 90, -640] } },
  { anchor: "intro", frac: 0.5, pos: [24, 72, 34], target: [8, 65, 6], pod: PARK, par: 0.8, portrait: { pos: [20, 74, 44] } },
  { anchor: "intro", frac: 0.9, pos: PALACE.flyBy.toArray(), target: [34, 16, -428], pod: [64.5, 23.5, -331], par: 0.8 },
  { anchor: "why", pos: [B.x + 2, B.y, B.from], target: [B.x, B.y - 7, B.from - 180], pod: [B.x + 6, B.y - 3, B.from - 12], par: 0.8 },
  { anchor: "why", frac: 0.9, pos: [B.x + 2, B.y + 5, B.to], target: [B.x, B.y, B.to - 180], pod: [B.x + 6, B.y + 2, B.to - 12], par: 0.8 },
  { anchor: "tracks", pos: [330, 760, -330], target: [-120, 120, -1150], pod: [220, 520, -760], par: 8, portrait: { pos: [260, 1500, -180], target: [0, 60, -1150] } },
  { anchor: "timeline", pos: [130, 150, -990], target: [50, 196, -1110], pod: [0, 160, -1102], par: 2, portrait: { pos: [60, 140, -930], target: [4, 210, -1110] } },
  { anchor: "timeline", frac: 0.88, pos: [130, 540, -990], target: [50, 586, -1110], pod: [0, 560, -1114], par: 2, portrait: { pos: [60, 530, -930], target: [4, 600, -1110] } },
  { anchor: "rewards", pos: [plazaX + 8, PLAZA.y + 2.5, PLAZA.z + 28.4], target: [plazaX + 11.2, PLAZA.y + 3.4, PLAZA.z - 11.6], pod: DOCK, par: 0.35, portrait: { pos: [plazaX + 2, PLAZA.y + 3, PLAZA.z + 33], target: [plazaX + 1, PLAZA.y - 1.5, PLAZA.z - 14] } },
  { anchor: "judges", pos: [260, 640, -820], target: [0, 520, -1150], pod: DOCK, par: 4 },
  { anchor: "partners", pos: PARTNER_VIEW.eye.toArray(), target: PARTNER_VIEW.target.toArray(), pod: DOCK, par: 5 },
  // More: swing to the far side of the spire. The sideways offset matters: flying at the crown head-on whips the camera past its own target.
  { anchor: "more", pos: [420, 460, -520], target: [0, 380, -1150], pod: DOCK, par: 5 },
  {
    anchor: "register",
    pos: [CROWN_STAND.x - 0.6, CROWN_STAND.y + 5.5, CROWN_STAND.z - 6.5],
    target: [-148, 477, -560],
    pod: DOCK,
    par: 0.12,
    portrait: { pos: [CROWN_STAND.x - 0.5, CROWN_STAND.y + 4.6, CROWN_STAND.z - 10], target: [10, 560, -560] },
  },
  { anchor: "faq", pos: [300, 820, -760], target: [0, 660, -1150], pod: DOCK, par: 4 },
  // The whole city in the upper half; the links stand below it
  { anchor: "footer", pos: [1240, 518, 740], target: [0, 128, -1150], pod: DOCK, par: 10, portrait: { pos: [700, 560, 900] } },
];

/** Points along the flight, for whatever only needs detail near it. */
export const FLIGHT = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal").getPoints(150);

export const DIRECTOR_ANCHORS = KEYS.map((k) => ({ id: k.anchor, frac: k.frac ?? 0 }));
/** The crown close-up: around here the near plane drops to centimetres. */
export const REGISTER_KEY = KEYS.findIndex((k) => k.anchor === "register");

const smooth = (t: number) => t * t * (3 - 2 * t);
const damp = (a: number, b: number, l: number, dt: number) => THREE.MathUtils.lerp(a, b, 1 - Math.exp(-l * dt));
const yawToward = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(-(to.x - from.x), -(to.z - from.z));

/** On the step beyond the open gate, beside the waiting ride. */
const BOARD = new THREE.Vector3(HOME.podAt.x + 0.12, HOME.roofY, HOME.podAt.z + 0.95);
const IGNITION_FROM: V3 = [S.x - 0.8, S.y + 1.7, S.z + 1.6];

export function useDirector({ reduced }: { reduced: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const portrait = aspect < 0.82;

  const curves = useMemo(() => {
    const pick = (k: Key, f: "pos" | "target") => new THREE.Vector3(...((portrait && k.portrait?.[f]) || k[f]));
    const targets = KEYS.map((k) => pick(k, "target"));
    if (portrait) {
      // Opening shot on narrow screens: pitch so the skyline name sits halfway up the top half,
      // whatever the lens — the figure then stays clear of the hero copy below.
      const eye = pick(KEYS[0], "pos");
      const sc = titleScale(aspect);
      const T = new THREE.Vector3(TITLE.position.x + 9, titleBaseY(sc) + sc * 44, TITLE.position.z);
      const dist = Math.hypot(T.x - eye.x, T.z - eye.z);
      const half = THREE.MathUtils.degToRad(cameraFov(aspect) / 2);
      const pitch = Math.atan2(T.y - eye.y, dist) - Math.atan(0.5 * Math.tan(half));
      targets[0].set(T.x, eye.y + dist * Math.tan(pitch), T.z);
    }
    return {
      pos: new THREE.CatmullRomCurve3(KEYS.map((k) => pick(k, "pos")), false, "centripetal"),
      tgt: new THREE.CatmullRomCurve3(targets, false, "centripetal"),
      pod: new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pod)), false, "centripetal"),
    };
  }, [portrait, aspect]);

  useEffect(() => {
    camera.fov = cameraFov(aspect);
    camera.far = 6500;
    camera.updateProjectionMatrix();
  }, [aspect, camera]);

  const s = useRef({ u: -1, px: 0, py: 0, wide: false, held: false });
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), from: new THREE.Vector3(...IGNITION_FROM), dir: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), a: new THREE.Vector3() }), []);

  useFrame((_, rawDt) => {
    // Long enough that the camera also arrives on time when only a few pictures a second are drawn
    const dt = Math.min(rawDt, 0.2);
    const n = KEYS.length;
    const st = world.stops.length === n ? world.stops : KEYS.map((_, i) => i / (n - 1));
    const p = THREE.MathUtils.clamp(world.progress, 0, 1);
    let i = 0;
    while (i < n - 2 && p > st[i + 1]) i++;
    const local = THREE.MathUtils.clamp((p - st[i]) / Math.max(1e-5, st[i + 1] - st[i]), 0, 1);
    const eased = THREE.MathUtils.lerp(local, smooth(local), 0.55);
    const goal = (i + eased) / (n - 1);
    const S0 = s.current;
    S0.u = S0.u < 0 ? goal : damp(S0.u, goal, reduced ? 9 : 2.3, dt);
    const hold = world.hold >= 0 ? world.hold : HELD;
    if (hold >= 0) S0.u = hold / (n - 1);
    else if (s.current.held) S0.u = goal;
    s.current.held = hold >= 0;
    const f = S0.u * (n - 1);
    live.f = f;
    const k = Math.min(n - 2, Math.floor(f));
    const kt = smooth(f - k);

    /* Camera ----------------------------------------------------------- */
    curves.pos.getPoint(S0.u, tmp.p);
    curves.tgt.getPoint(S0.u, tmp.t);
    if (world.ignition < 1) tmp.p.lerpVectors(tmp.from, tmp.p, smooth(world.ignition));
    S0.px = damp(S0.px, reduced ? 0 : pointer.x, 2, dt);
    S0.py = damp(S0.py, reduced ? 0 : pointer.y, 2, dt);
    const par = THREE.MathUtils.lerp(KEYS[k].par ?? 2, KEYS[k + 1].par ?? 2, kt) * (portrait ? 0.4 : 1);
    tmp.dir.subVectors(tmp.t, tmp.p).normalize();
    tmp.right.crossVectors(tmp.dir, THREE.Object3D.DEFAULT_UP).normalize();
    tmp.up.crossVectors(tmp.right, tmp.dir).normalize();
    tmp.p.addScaledVector(tmp.right, S0.px * par * (1 - gaze.k)).addScaledVector(tmp.up, S0.py * par * 0.5 * (1 - gaze.k));
    camera.position.copy(tmp.p);
    // Somebody is looking up: turn from the film's view to the sky they point at, with a wider lens
    gaze.k = damp(gaze.k, gaze.on ? 1 : 0, reduced ? 20 : 2.6, dt);
    if (gaze.k > 0.002) {
      const g = smooth(gaze.k);
      tmp.a.set(...aim(gaze.az, gaze.alt));
      // The short way round, by angles, so the horizon never tips
      const [y0, p0] = [Math.atan2(tmp.dir.z, tmp.dir.x), Math.asin(tmp.dir.y)];
      let dy = Math.atan2(tmp.a.z, tmp.a.x) - y0;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const [y, q] = [y0 + dy * g, p0 + (Math.asin(tmp.a.y) - p0) * g];
      tmp.t.set(Math.cos(y) * Math.cos(q), Math.sin(q), Math.sin(y) * Math.cos(q)).multiplyScalar(100).add(tmp.p);
      s.current.wide = true;
      camera.fov = THREE.MathUtils.lerp(cameraFov(aspect), aspect < 1 ? 78 : 64, g);
      camera.updateProjectionMatrix();
    } else if (s.current.wide) {
      s.current.wide = false;
      gaze.k = 0;
      camera.fov = cameraFov(aspect);
      camera.updateProjectionMatrix();
    }
    camera.lookAt(tmp.t);
    const roll = THREE.MathUtils.lerp(KEYS[k].roll ?? 0, KEYS[k + 1].roll ?? 0, kt);
    if (roll) camera.rotateZ(roll);
    // Close shots need a near plane in centimetres; wide shots need depth precision far away.
    const near = f < 2.4 || Math.abs(f - REGISTER_KEY) < 0.45 ? 0.2 : 0.8;
    if (camera.near !== near) {
      camera.near = near;
      camera.updateProjectionMatrix();
    }

    /* Pod ---------------------------------------------------------------- */
    curves.pod.getPoint(S0.u, live.podPos);
    // On the boulevard it stays just ahead of the camera, low on the right (in the middle on narrow screens).
    const chase = THREE.MathUtils.smoothstep(f, 3.45, 3.95) * (1 - THREE.MathUtils.smoothstep(f, 5.0, 5.3));
    if (chase > 0) {
      tmp.a.copy(tmp.p).addScaledVector(tmp.dir, portrait ? 15 : 11.5).addScaledVector(tmp.right, portrait ? 0.6 : 2.7).addScaledVector(tmp.up, portrait ? 1.4 : -2.6);
      live.podPos.lerp(tmp.a, chase);
    }
    live.podYaw = chase > 0.6 ? Math.atan2(tmp.dir.x, tmp.dir.z) : NaN;
    live.podVisible = f < 9.7;

    /* Builder ------------------------------------------------------------ */
    if (f < 1.25) {
      live.figurePos.copy(HOME.standAt);
      live.figureYaw = damp(live.figureYaw, 0, 6, dt);
      live.figureWalk = damp(live.figureWalk, 0, 8, dt);
      live.figureVisible = true;
    } else if (f < 2.0) {
      const t = smooth(THREE.MathUtils.clamp((f - 1.25) / 0.7, 0, 1));
      live.figurePos.lerpVectors(HOME.standAt, BOARD, t);
      live.figureYaw = damp(live.figureYaw, yawToward(HOME.standAt, BOARD), 6, dt);
      live.figureWalk = damp(live.figureWalk, t > 0.02 && t < 0.98 ? 1 : 0, 6, dt);
      live.figureVisible = t < 0.985;
    } else if (f < 8.3) {
      live.figureVisible = false;
    } else if (f < 9.75) {
      live.figurePos.copy(PLAZA_STAND);
      live.figureYaw = 0.16;
      live.figureWalk = 0;
      live.figureVisible = true;
    } else {
      live.figurePos.copy(CROWN_STAND);
      live.figureYaw = Math.PI;
      live.figureWalk = 0;
      live.figureVisible = true;
    }

    /* Districts, spire floors, rain ----------------------------------- */
    if (world.district >= 0) live.districtTarget = world.district;
    live.districtAmt = damp(live.districtAmt, world.district >= 0 ? 1 : 0, 5, dt);
    live.floorsLitY = f > 6.6 && f < 8.95 ? live.podPos.y + 12 : -1;
    live.rain = reduced ? 0 : THREE.MathUtils.clamp(1 - f / 1.2, 0, 1);
    tmp.a.set(0, 0, 0);
  });
}
