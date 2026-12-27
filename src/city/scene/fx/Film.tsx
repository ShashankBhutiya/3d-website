import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Quality } from "../../../shared/three/quality";
import { air } from "../air";
import { city } from "../light";
import { allBuilt, build, handedOver, opening } from "../opening";
import { DOWN_FRAG, FULL_VERT, HAZE_FRAG, LENS_FRAG, LENS_VERT, METER_FRAG, MIX_FRAG, RESOLVE_FRAG, UP_FRAG } from "./shaders";

/** Objects that should appear in the wet rooftop's mirror image are also on this layer. */
export const MIRROR_LAYER = 2;

/** The one flat mirror a shot may have (rooftop, crown). Surfaces read the picture through `uniforms`. */
export const mirror = {
  on: false,
  y: 64,
  /** Simple materials worn while the mirror image is drawn: it is small and soft, and detail would be wasted on it. */
  plain: new Map<THREE.Mesh, THREE.Material>(),
  uniforms: {
    tMirror: { value: null as THREE.Texture | null },
    uMirrorMat: { value: new THREE.Matrix4() },
    uMirrorOn: { value: 0 },
  },
};

/**
 * Share of the picture's width drawn afresh each frame; the rest is filled in from earlier frames.
 * Steered by the graphics card's own clock, so a busy processor never costs sharpness.
 */
export const pace = { auto: true, scale: 1, /** reflections and mist at reduced size */ lean: false, /** last resort: a canvas of one pixel per CSS pixel */ spent: false, ms: 0 };
/** Practically as sharp as the whole picture. */
const SCALE_FINE = 0.85;

/** Light meter limits: how far the exposure may open up or stop down. */
export const meter = { min: 0.55, max: 2.6, reset: true, /** 1: film for daylight (Heavens.tsx) */ day: 0 };

export interface FilmOptions {
  taa: boolean;
  samples: number;
  /** Marched mist; without it materials apply the simple version themselves. */
  haze: boolean;
  mirrorScale: number;
  levels: number;
  sharpen: number;
  grain: number;
  /** Sharpness comes before frame rate: below this share the picture would look cheap, so it is never drawn smaller. */
  floor: number;
}

export function filmOptions(q: Quality): FilmOptions {
  const all = { taa: true, samples: 0, haze: true, sharpen: 0.6, grain: 0.02 };
  // Phones have three small pixels where a laptop has one: there is more to leave out before anyone sees it
  if (!q.postfx || q.tier === "low") return { ...all, mirrorScale: 0.3, levels: 4, floor: 0.6 };
  if (q.isMobile) return { ...all, mirrorScale: 0.35, levels: 5, floor: 0.6 };
  return { ...all, mirrorScale: 0.4, levels: 6, floor: 0.77 };
}

const halton = (i: number, b: number) => {
  let f = 1;
  let r = 0;
  while (i > 0) {
    f /= b;
    r += f * (i % b);
    i = Math.floor(i / b);
  }
  return r;
};
const JITTER = Array.from({ length: 32 }, (_, i) => [halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5]);

/** What it takes when nothing else is in the way: other programs share the card, so most readings are too long. */
const undisturbed = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 2];

/** How long the graphics card really works on a frame (browsers that don't say: `works` is false). */
class Stopwatch {
  readonly times: number[] = [];
  private ext: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  private open: WebGLQuery[] = [];
  private on = false;
  constructor(private gl: WebGL2RenderingContext) {
    this.ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
  }
  get works() {
    return !!this.ext;
  }
  start() {
    const { gl, ext, open } = this;
    if (!ext || open.length > 3) return;
    const q = gl.createQuery();
    if (!q) return;
    gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
    open.push(q);
    this.on = true;
  }
  stop() {
    const { gl, ext, open } = this;
    if (!ext) return;
    if (this.on) gl.endQuery(ext.TIME_ELAPSED_EXT);
    this.on = false;
    while (open.length && gl.getQueryParameter(open[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = open.shift()!;
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) this.times.push((gl.getQueryParameter(q, gl.QUERY_RESULT) as number) / 1e6);
      gl.deleteQuery(q);
    }
  }
}

const halfTarget = (w: number, h: number, filter: THREE.MinificationTextureFilter & THREE.MagnificationTextureFilter = THREE.LinearFilter) =>
  new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: THREE.HalfFloatType, minFilter: filter, magFilter: filter, depthBuffer: false });

class FilmPipeline {
  private w = 0;
  private h = 0;
  /** Size of what is drawn each frame (see `pace`). */
  private sw = 0;
  private sh = 0;
  private lean = false;
  private watch: Stopwatch;
  private gaps: number[] = [];
  private since = 0;
  private rounds = 0;
  private hopeless = 0;
  private frame = 0;
  private scene: THREE.WebGLRenderTarget | null = null;
  private haze: THREE.WebGLRenderTarget | null = null;
  private mixed: THREE.WebGLRenderTarget | null = null;
  private hist: THREE.WebGLRenderTarget[] = [];
  private levels: THREE.WebGLRenderTarget[] = [];
  private meters = [halfTarget(1, 1, THREE.NearestFilter), halfTarget(1, 1, THREE.NearestFilter)];
  private mirrorRT: THREE.WebGLRenderTarget | null = null;
  private quad: THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>;
  private quadScene = new THREE.Scene();
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private view = {
    uEye: { value: new THREE.Vector3() },
    uRayX: { value: new THREE.Vector3() },
    uRayY: { value: new THREE.Vector3() },
    uRayZ: { value: new THREE.Vector3() },
    uNearFar: { value: new THREE.Vector2(0.1, 6500) },
  };
  private m: Record<"haze" | "mix" | "resolve" | "down" | "up" | "meter" | "lens", THREE.RawShaderMaterial>;
  private prevVP = new THREE.Matrix4();
  private vp = new THREE.Matrix4();
  private mirrorCam = new THREE.PerspectiveCamera();
  private tmp = { plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4(), n: new THREE.Vector3(), p: new THREE.Vector3(), t: new THREE.Vector3(), rot: new THREE.Matrix4() };
  private reset = 2;

  constructor(
    private gl: THREE.WebGLRenderer,
    private o: FilmOptions,
  ) {
    this.watch = new Stopwatch(gl.getContext() as WebGL2RenderingContext);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const raw = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULL_VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra });
    this.m = {
      haze: raw(HAZE_FRAG, { ...this.view, ...air, tDepth: { value: null }, uFrame: { value: 0 } }),
      mix: raw(MIX_FRAG, { ...this.view, ...air, tScene: { value: null }, tDepth: { value: null }, tHaze: { value: null }, uDrawn: { value: new THREE.Vector2() } }, { defines: { TAA: o.taa ? 1 : 0 } }),
      resolve: raw(
        RESOLVE_FRAG,
        { ...this.view, tMix: { value: null }, tHistory: { value: null }, uPrevViewProj: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, uDrawn: { value: new THREE.Vector2() }, uBarrel: { value: new THREE.Vector3(0, 1, 1) }, uJitter: { value: new THREE.Vector2() }, uReset: { value: 1 } },
      ),
      down: raw(DOWN_FRAG, { tSrc: { value: null }, uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } }),
      up: raw(UP_FRAG, { tSrc: { value: null }, uPx: { value: new THREE.Vector2() }, uSpread: { value: 0.62 } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation }),
      meter: raw(METER_FRAG, { tSrc: { value: null }, tPrev: { value: null }, uRate: { value: 1 }, uDay: { value: 0 }, uRange: { value: new THREE.Vector2(0.5, 2.5) } }),
      lens: raw(
        LENS_FRAG,
        { tSrc: { value: null }, tBloom: { value: null }, tWide: { value: null }, tMeter: { value: null }, uPx: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uSeed: { value: 0 }, uGrain: { value: o.grain }, uSharp: { value: o.sharpen }, uFade: { value: 1 }, uDay: { value: 0 } },
        { vertexShader: LENS_VERT },
      ),
    };
    for (const [k, x] of Object.entries(this.m)) x.name = k;
    this.quad = new THREE.Mesh(g, this.m.lens);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }

  setSize(w: number, h: number) {
    const s = this.o.taa ? pace.scale : 1;
    const sw = Math.round(w * s);
    const sh = Math.round(h * s);
    if (w !== this.w || h !== this.h) {
      this.w = w;
      this.h = h;
      this.freePicture();
      if (this.o.taa) this.hist = [halfTarget(w, h), halfTarget(w, h)];
      let lw = Math.ceil(w / 2);
      let lh = Math.ceil(h / 2);
      for (let i = 0; i < this.o.levels && lw > 3 && lh > 3; i++) {
        this.levels.push(halfTarget(lw, lh));
        lw = Math.ceil(lw / 2);
        lh = Math.ceil(lh / 2);
      }
      this.reset = 2;
    }
    if (sw === this.sw && sh === this.sh) {
      if (this.lean !== pace.lean) this.extras();
      return;
    }
    this.sw = sw;
    this.sh = sh;
    this.freeDrawn();
    this.scene = new THREE.WebGLRenderTarget(sw, sh, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      samples: this.o.samples,
      depthTexture: new THREE.DepthTexture(sw, sh, THREE.UnsignedIntType),
    });
    if (this.o.haze) this.mixed = halfTarget(sw, sh);
    this.extras();
  }

  /** Mist and mirror image: soft things, drawn small, smaller still when the card is busy. */
  private extras() {
    const { sw, sh } = this;
    this.lean = pace.lean;
    this.haze?.dispose();
    this.mirrorRT?.dispose();
    if (this.o.haze) this.haze = halfTarget(Math.ceil(sw / (pace.lean ? 6 : 4)), Math.ceil(sh / (pace.lean ? 6 : 4)));
    const m = this.o.mirrorScale * (pace.lean ? 0.7 : 1);
    this.mirrorRT = new THREE.WebGLRenderTarget(Math.round(sw * m), Math.round(sh * m), {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: true,
    });
    mirror.uniforms.tMirror.value = this.mirrorRT.texture;
  }

  /**
   * Every couple of seconds: aim for 60 frames a second as long as the picture stays practically as
   * sharp, then settle for 30. Nothing here ever goes below the floor. The first round is not counted
   * (a card that has just woken up says nothing about itself). A card that stays far too slow gets a
   * smaller canvas; other programs can cause that as well, so everything is undone once there is room.
   */
  private steer(dt: number) {
    if (!pace.auto || !this.o.taa) return;
    if (dt < 0.4) this.gaps.push(dt * 1000);
    this.since += dt;
    if (this.since < 1.8 || this.gaps.length < 10) return;
    const { times, works } = this.watch;
    const ms = times.length ? undisturbed(times) : works ? 0 : undisturbed(this.gaps) * 0.8;
    this.gaps.length = times.length = this.since = 0;
    pace.ms = ms;
    if (!ms || !this.rounds++) return;
    const whole = ms / (pace.scale * pace.scale); // what a full-size picture would take
    let s = whole < 14.5 ? 1 : Math.max(SCALE_FINE, Math.sqrt(14.5 / whole));
    const { floor } = this.o;
    if (whole * s * s > 27) s = Math.max(floor, Math.sqrt(27 / whole));
    if (ms > 24) pace.lean = true;
    else if (whole < 12) pace.lean = false;
    this.hopeless = pace.scale === floor && ms > 50 ? this.hopeless + 1 : 0;
    if (this.hopeless > 7) pace.spent = true;
    else if (whole < 36) pace.spent = false;
    // Small corrections only cost a rebuilt picture; go back up only when there is clearly room.
    if (s < pace.scale - 0.04 || s > pace.scale + 0.09 || s === floor) pace.scale = s;
  }

  /** Hands every program to the driver: the scene's, and this pipeline's own passes. */
  build(scene: THREE.Scene, camera: THREE.Camera, cancelled?: () => boolean) {
    const { gl } = this;
    const tone = gl.toneMapping;
    gl.toneMapping = THREE.NoToneMapping;
    const any = halfTarget(1, 1);
    build(gl, scene, camera, any, cancelled);
    for (const [k, m] of Object.entries(this.m)) {
      this.quad.material = m;
      build(gl, this.quadScene, this.quadCam, k === "lens" ? null : any, cancelled);
    }
    any.dispose();
    gl.toneMapping = tone;
  }

  /** Next picture starts fresh (camera cut). */
  cut() {
    this.reset = 2;
  }

  private pass(mat: THREE.RawShaderMaterial, target: THREE.WebGLRenderTarget | null) {
    this.quad.material = mat;
    this.gl.setRenderTarget(target);
    this.gl.render(this.quadScene, this.quadCam);
  }

  /** The city as seen in the wet floor: the camera reflected in a horizontal plane, clipped at it. */
  private renderMirror(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    const { plane, clip, q, n, p, t, rot } = this.tmp;
    const c = this.mirrorCam;
    n.set(0, 1, 0);
    p.setFromMatrixPosition(camera.matrixWorld);
    if (p.y <= mirror.y + 0.01) return false;
    c.position.set(p.x, 2 * mirror.y - p.y, p.z);
    rot.extractRotation(camera.matrixWorld);
    t.set(0, 0, -1).applyMatrix4(rot);
    t.set(p.x + t.x, 2 * mirror.y - (p.y + t.y), p.z + t.z);
    c.up.set(0, 1, 0).applyMatrix4(rot);
    c.up.y *= -1;
    c.lookAt(t);
    c.near = camera.near;
    c.far = camera.far;
    c.updateMatrixWorld();
    c.projectionMatrix.copy(camera.projectionMatrix);
    mirror.uniforms.uMirrorMat.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // Oblique near plane at the water's surface (Lengyel), so nothing below it leaks in.
    plane.setFromNormalAndCoplanarPoint(n, p.set(0, mirror.y, 0)).applyMatrix4(c.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = c.projectionMatrix.elements;
    q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    clip.multiplyScalar(2 / clip.dot(q));
    e[2] = clip.x;
    e[6] = clip.y;
    e[10] = clip.z + 1 - 0.0003;
    e[14] = clip.w;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.layers.set(MIRROR_LAYER);
    const inline = air.uAir.value.w;
    air.uAir.value.w = 1;
    mirror.uniforms.uMirrorOn.value = 0;
    const own = [...mirror.plain].map(([mesh, plain]) => {
      const was = mesh.material;
      mesh.material = plain;
      return [mesh, was] as const;
    });
    this.gl.setRenderTarget(this.mirrorRT);
    this.gl.clear();
    this.gl.render(scene, c);
    for (const [mesh, was] of own) mesh.material = was;
    air.uAir.value.w = inline;
    return true;
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, dt: number, reduced: boolean) {
    const { gl, m, o } = this;
    // A mobile canvas can report a zero drawing size for a frame while its
    // WebGL surface is being attached or resized. Do not enter the post-FX
    // passes until the render targets exist; otherwise an empty bloom level
    // causes the mobile renderer to throw and leaves the page visually stale.
    if (!this.scene || !this.levels.length) {
      this.watch.stop();
      return;
    }
    this.frame++;
    const tone = gl.toneMapping;
    gl.toneMapping = THREE.NoToneMapping;
    if (pace.auto) this.watch.start();

    camera.updateMatrixWorld();
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const me = camera.matrixWorld.elements;
    this.view.uEye.value.setFromMatrixPosition(camera.matrixWorld);
    this.view.uRayX.value.set(me[0], me[1], me[2]).multiplyScalar(tan * camera.aspect);
    this.view.uRayY.value.set(me[4], me[5], me[6]).multiplyScalar(tan);
    this.view.uRayZ.value.set(-me[8], -me[9], -me[10]);
    this.view.uNearFar.value.set(camera.near, camera.far);
    this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    air.uAir.value.w = o.haze ? 0 : 1;

    // Detail is chosen for the finished picture, even when fewer pixels are drawn per frame.
    city.uFine.value = o.taa ? pace.scale : 1;
    const mirrored = mirror.on && this.renderMirror(scene, camera);
    mirror.uniforms.uMirrorOn.value = mirrored ? 1 : 0;

    // The scene, nudged by a fraction of a pixel each frame when frames are blended.
    const e = camera.projectionMatrix.elements;
    const [jx, jy] = o.taa ? JITTER[this.frame % JITTER.length] : [0, 0];
    e[8] += (2 * jx) / this.sw;
    e[9] += (2 * jy) / this.sh;
    gl.setRenderTarget(this.scene);
    gl.clear();
    gl.render(scene, camera);
    e[8] -= (2 * jx) / this.sw;
    e[9] -= (2 * jy) / this.sh;

    let picture = this.scene.texture;
    if (o.haze && this.haze && this.mixed) {
      m.haze.uniforms.tDepth.value = this.scene.depthTexture;
      m.haze.uniforms.uFrame.value = o.taa ? this.frame % 64 : 0;
      this.pass(m.haze, this.haze);
      const x = m.mix.uniforms;
      x.tScene.value = this.scene.texture;
      x.tDepth.value = this.scene.depthTexture;
      x.tHaze.value = this.haze.texture;
      (x.uDrawn.value as THREE.Vector2).set(this.sw, this.sh);
      this.pass(m.mix, this.mixed);
      picture = this.mixed.texture;
    }
    if (o.taa && this.mixed) {
      const cur = this.hist[this.frame % 2];
      const u = m.resolve.uniforms;
      u.tMix.value = this.mixed.texture;
      u.tHistory.value = this.hist[(this.frame + 1) % 2].texture;
      (u.uPrevViewProj.value as THREE.Matrix4).copy(this.prevVP);
      (u.uPx.value as THREE.Vector2).set(1 / this.w, 1 / this.h);
      (u.uDrawn.value as THREE.Vector2).set(this.sw, this.sh);
      // Slight barrel distortion, scaled so the corners stay filled.
      const aspect = this.w / this.h;
      (u.uBarrel.value as THREE.Vector3).set(0.034, 1 / (1 + 0.034 * 0.25 * (aspect * aspect + 1)), aspect);
      (u.uJitter.value as THREE.Vector2).set(-jx, -jy);
      u.uReset.value = this.reset > 0 ? 1 : 0;
      this.pass(m.resolve, cur);
      picture = cur.texture;
    }
    this.prevVP.copy(this.vp);

    // Glow
    let src = picture;
    let sw = this.w;
    let sh = this.h;
    this.levels.forEach((l, i) => {
      m.down.uniforms.tSrc.value = src;
      (m.down.uniforms.uPx.value as THREE.Vector2).set(1 / sw, 1 / sh);
      m.down.uniforms.uFirst.value = i === 0 ? 1 : 0;
      this.pass(m.down, l);
      src = l.texture;
      sw = l.width;
      sh = l.height;
    });
    // Meter before the levels are blended together.
    const cut = this.reset > 0 || meter.reset;
    const mu = m.meter.uniforms;
    mu.tSrc.value = this.levels[Math.min(3, this.levels.length - 1)].texture;
    mu.tPrev.value = this.meters[(this.frame + 1) % 2].texture;
    mu.uRate.value = cut ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 1.7);
    (mu.uRange.value as THREE.Vector2).set(meter.min, meter.max);
    mu.uDay.value = m.lens.uniforms.uDay.value = meter.day;
    this.pass(m.meter, this.meters[this.frame % 2]);
    meter.reset = false;
    for (let i = this.levels.length - 1; i > 0; i--) {
      const l = this.levels[i];
      m.up.uniforms.tSrc.value = l.texture;
      (m.up.uniforms.uPx.value as THREE.Vector2).set(1 / l.width, 1 / l.height);
      this.pass(m.up, this.levels[i - 1]);
    }

    const l = m.lens.uniforms;
    l.tSrc.value = picture;
    l.tBloom.value = this.levels[0].texture;
    l.tWide.value = this.levels[Math.min(2, this.levels.length - 1)].texture;
    l.tMeter.value = this.meters[this.frame % 2].texture;
    (l.uPx.value as THREE.Vector2).set(1 / this.w, 1 / this.h);
    l.uAspect.value = this.w / this.h;
    l.uSeed.value = reduced ? 0 : (this.frame * 0.7548776662) % 1;
    this.pass(m.lens, null);

    if (this.reset > 0) this.reset--;
    gl.toneMapping = tone;
    this.watch.stop();
    this.steer(dt);
  }

  private freeDrawn() {
    this.scene?.depthTexture?.dispose();
    this.scene?.dispose();
    this.haze?.dispose();
    this.mixed?.dispose();
    this.mirrorRT?.dispose();
    this.scene = this.haze = this.mixed = this.mirrorRT = null;
  }
  private freePicture() {
    this.hist.forEach((t) => t.dispose());
    this.levels.forEach((t) => t.dispose());
    this.hist = [];
    this.levels = [];
  }

  dispose() {
    this.freeDrawn();
    this.freePicture();
    this.w = this.h = this.sw = this.sh = 0;
    this.meters.forEach((t) => t.dispose());
    Object.values(this.m).forEach((x) => x.dispose());
    this.quad.geometry.dispose();
    mirror.uniforms.tMirror.value = null;
  }
}

/**
 * Takes over drawing: everything in the scene is photographed through this. Must be the last thing
 * in the scene, because it starts by building the programs of everything mounted before it.
 */
export function Film({ quality, reduced, onReady }: { quality: Quality; reduced: boolean; onReady?: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  // By value: a quality step that changes nothing here must not rebuild the pipeline.
  const key = JSON.stringify(filmOptions(quality));
  const start = quality.isMobile ? 0.7 : quality.tier !== "high" ? SCALE_FINE : 1;
  const film = useMemo(() => {
    // Built-in graphics start where they are likely to end up, instead of stuttering through the first seconds
    if (pace.auto) pace.scale = start;
    return new FilmPipeline(gl, JSON.parse(key) as FilmOptions);
  }, [gl, key, start]);
  const open = useRef(false);
  const pictures = useRef(0);
  const size = useMemo(() => new THREE.Vector2(), []);
  const setDpr = useThree((s) => s.setDpr);
  const small = useRef(false);
  useEffect(() => {
    let gone = false;
    film.build(scene, camera, () => gone);
    performance.mark("city: programs sent");
    void (async () => {
      await handedOver();
      await opening.everything(12000);
      performance.mark("city: models in");
      await allBuilt(gl);
      performance.mark("city: programs built");
      if (gone) return;
      open.current = opening.ready = true;
    })();
    return () => {
      gone = true;
      open.current = opening.ready = false;
      film.dispose();
    };
  }, [film, gl, scene, camera]);
  useFrame((state, dt) => {
    if (!open.current) return;
    if (small.current !== pace.spent) setDpr((small.current = pace.spent) ? 1 : quality.dpr);
    gl.getDrawingBufferSize(size);
    film.setSize(size.x, size.y);
    film.render(state.scene, state.camera as THREE.PerspectiveCamera, dt, reduced);
    if (++pictures.current !== 4) return;
    performance.mark("city: first picture");
    onReady?.();
  }, 1);
  return null;
}
