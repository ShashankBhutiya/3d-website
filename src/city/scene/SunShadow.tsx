import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Quality } from "../../shared/three/quality";
import { air } from "./air";
import { CROWN, live, PLAZA, REGISTER_KEY } from "./director";
import { build, opening } from "./opening";
import { BOULEVARD, HOME, PALACE } from "./world";

/**
 * Shadows of the sun (and of a bright moon). Nothing in the city moves except the sun, so its view of the city is
 * drawn once and again only when it has moved a third of a degree. A second, finer view covers the place the camera is at.
 */
const CITY_LAYER = 3;
const NEAR_LAYER = 4;

interface Caster {
  mesh: THREE.Mesh;
  dark: THREE.Material;
}
const casters = new Map<THREE.Mesh, Caster>();
let dirty = true;
/** Meshes that wear the same material share its dark one. */
const darks = new Map<THREE.Material, { m: THREE.ShaderMaterial; used: number }>();

export interface Casting {
  /** In the view of the whole city, in the fine one of the place the camera is at, or in both. */
  where?: "city" | "near" | "both";
  fragment?: string;
}
/**
 * Lets a mesh throw a shadow. Its own vertex shader is reused, so whatever bends, walks or is instanced is right.
 * `fragment`: a shader that discards what light passes through.
 */
export function castSun(mesh: THREE.Mesh, o: Casting = {}) {
  const m = mesh.material as THREE.ShaderMaterial | THREE.ShaderMaterial[];
  const own = Array.isArray(m) ? m[0] : m;
  let shared = darks.get(own);
  if (!shared) {
    shared = {
      used: 0,
      m: new THREE.ShaderMaterial({
        vertexShader: own.vertexShader,
        fragmentShader: o.fragment ?? "void main() { gl_FragColor = vec4(1.0); }",
        uniforms: own.uniforms,
        defines: own.defines,
        side: THREE.DoubleSide,
        colorWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1.6,
        polygonOffsetUnits: 3,
      }),
    };
    darks.set(own, shared);
  }
  shared.used++;
  const dark = shared.m;
  const where = o.where ?? "both";
  if (where !== "near") mesh.layers.enable(CITY_LAYER);
  if (where !== "city") mesh.layers.enable(NEAR_LAYER);
  casters.set(mesh, { mesh, dark });
  dirty = true;
  return () => {
    casters.delete(mesh);
    if (!--shared.used) {
      dark.dispose();
      darks.delete(own);
    }
    dirty = true;
  };
}
/** The same for everything in a group. */
export function castAll(root: THREE.Object3D, o?: Casting) {
  const away: (() => void)[] = [];
  root.traverse((x) => void ((x as THREE.Mesh).isMesh && away.push(castSun(x as THREE.Mesh, o))));
  return () => away.forEach((f) => f());
}
/** Something that throws a shadow has a new shape (a model arrived). */
export const shadowsChanged = () => void (dirty = true);

/** Everything the film ever sees up close, as a box. */
const CITY = new THREE.Box3(new THREE.Vector3(-820, 0, -1500), new THREE.Vector3(640, 330, 70));

/** The place that gets the fine view: middle and half its size (m). Null where there is none. */
function place(f: number, camera: THREE.Vector3): [number, number, number, number] | null {
  if (f < 2.45) return [HOME.center.x + 1, HOME.roofY + 1, 15, 25];
  if (f < 3.75) return [PALACE.x, 6, -392, 82];
  if (f < 5.5) return [BOULEVARD.x, 14, Math.round((camera.z - 70) / 45) * 45, 120];
  if (f > 8.4 && f < 9.95) return [PLAZA.x, PLAZA.y, PLAZA.z, 42];
  if (Math.abs(f - REGISTER_KEY) < 0.7) return [CROWN.middle.x, CROWN.middle.y, CROWN.middle.z, 40];
  return null;
}

const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export function SunShadow({ quality }: { quality: Quality }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const size = quality.isMobile || quality.tier === "low" ? 1024 : 2048;
  const made = useMemo(() => {
    const depth = new THREE.DepthTexture(size * 2, size, THREE.UnsignedIntType);
    depth.compareFunction = THREE.LessEqualCompare;
    depth.minFilter = depth.magFilter = THREE.LinearFilter;
    const rt = new THREE.WebGLRenderTarget(size * 2, size, { format: THREE.RedFormat, depthTexture: depth, generateMipmaps: false });
    rt.scissorTest = true;
    const cam = new THREE.OrthographicCamera();
    return { depth, rt, cam, cityFrom: new THREE.Vector3(), nearFrom: new THREE.Vector3(), nearAt: "", tick: 0, drawn: -9, v: new THREE.Vector3(), at: new THREE.Vector3() };
  }, [size]);
  useEffect(() => {
    // Built with all the other programs, before the first picture
    const all = new THREE.Scene();
    const seen = new Set<THREE.Material>();
    for (const { mesh, dark } of casters.values()) {
      if (seen.has(dark)) continue;
      seen.add(dark);
      all.add(mesh instanceof THREE.InstancedMesh ? new THREE.InstancedMesh(mesh.geometry, dark, 1) : new THREE.Mesh(mesh.geometry, dark));
    }
    build(gl, all, made.cam, made.rt);
    air.uSunMap.value = made.depth;
    made.cityFrom.set(0, 0, 0);
    made.nearAt = "";
    return () => {
      made.rt.dispose();
      made.depth.dispose();
    };
  }, [made, gl]);

  useFrame(({ camera }) => {
    if (!opening.ready) return;
    const c = air.uKeyCol.value;
    if (c.r + c.g < 4e-3) return;
    const key = air.uKeyAt.value;
    const { cam, rt, v, at } = made;
    made.tick++;

    const draw = (layer: number, left: boolean, into: THREE.Matrix4) => {
      cam.updateMatrixWorld();
      cam.updateProjectionMatrix();
      cam.layers.set(layer);
      into.multiplyMatrices(BIAS, cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      rt.viewport.set(left ? 0 : size, 0, size, size);
      rt.scissor.copy(rt.viewport);
      const shown: THREE.Object3D[] = [];
      const wore: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
      for (const { mesh, dark } of casters.values()) {
        wore.push([mesh, mesh.material]);
        mesh.material = dark;
        // What the camera has put away still stands in the sun
        if (left) for (let o: THREE.Object3D | null = mesh; o; o = o.parent) if (!o.visible) shown.push(o), (o.visible = true);
      }
      const back = scene.background;
      scene.background = null;
      const was = gl.getRenderTarget();
      gl.setRenderTarget(rt);
      gl.clear(true, true, false);
      gl.render(scene, cam);
      gl.setRenderTarget(was);
      scene.background = back;
      for (const [mesh, m] of wore) mesh.material = m;
      for (const o of shown) o.visible = false;
    };

    const spot = place(live.f, camera.position);
    const name = spot ? spot.join() : "";
    const turned = made.cityFrom.distanceTo(key) > 0.006;
    if ((turned && made.tick - made.drawn > 3) || dirty) {
      made.drawn = made.tick;
      // Fit the view around the city as the sun sees it
      at.copy(CITY.min).add(CITY.max).multiplyScalar(0.5);
      cam.position.copy(at).addScaledVector(key, 2600);
      cam.up.set(0, 1, 0);
      cam.lookAt(at);
      cam.updateMatrixWorld();
      const b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? CITY.max.x : CITY.min.x, i & 2 ? CITY.max.y : CITY.min.y, i & 4 ? CITY.max.z : CITY.min.z).applyMatrix4(cam.matrixWorldInverse);
        b.x0 = Math.min(b.x0, v.x);
        b.x1 = Math.max(b.x1, v.x);
        b.y0 = Math.min(b.y0, v.y);
        b.y1 = Math.max(b.y1, v.y);
      }
      Object.assign(cam, { left: b.x0, right: b.x1, bottom: b.y0, top: b.y1, near: 1, far: 5200 });
      air.uSunGrain.value.y = Math.max(b.x1 - b.x0, b.y1 - b.y0) / size;
      draw(CITY_LAYER, true, air.uSunCity.value);
      made.cityFrom.copy(key);
      made.nearAt = "";
      dirty = false;
    }
    if (!spot) {
      if (made.nearAt) air.uSunNear.value.makeScale(0, 0, 0);
      made.nearAt = "";
      return;
    }
    // Every second picture at a walk; otherwise only bunting and leaves move, and now and then will do
    const walking = (live.f > 1.2 && live.f < 2.1) || (live.f > 3.6 && live.f < 5.5);
    if (name === made.nearAt && made.nearFrom.distanceTo(key) < 0.002 && made.tick % (walking ? 2 : 20)) return;
    const [x, y, z, r] = spot;
    at.set(x, y, z);
    cam.position.copy(at).addScaledVector(key, 1500);
    cam.up.set(0, 1, 0);
    cam.lookAt(at);
    Object.assign(cam, { left: -r, right: r, bottom: -r, top: r, near: 1, far: 1500 + r * 3 });
    air.uSunGrain.value.x = (2 * r) / size;
    draw(NEAR_LAYER, false, air.uSunNear.value);
    made.nearFrom.copy(key);
    made.nearAt = name;
  }, 0.5);
  return null;
}
