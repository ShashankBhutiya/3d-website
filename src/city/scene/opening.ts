import * as THREE from "three";

/**
 * Getting ready to draw. The driver builds the shader programs in the background, several at a
 * time, while the page stays responsive. Nothing is drawn until all of them are done and the
 * models and baked light have arrived, so the first picture is already the finished one.
 */
const waits = new Set<Promise<unknown>>();

export const opening = {
  ready: false,
  /** Something the first picture should not be taken without. */
  needs<T>(p: Promise<T>): Promise<T> {
    const settle = p.then(
      () => void waits.delete(settle),
      () => void waits.delete(settle),
    );
    waits.add(settle);
    return p;
  },
  async everything(limitMs: number) {
    const end = performance.now() + limitMs;
    while (waits.size && performance.now() < end) await Promise.race([Promise.all(waits), new Promise((r) => setTimeout(r, 120))]);
  },
};

type Program = { isReady(): boolean; getUniforms(): unknown };
const programs = (gl: THREE.WebGLRenderer) => (gl.info.programs ?? []) as unknown as Program[];

/** Asking a finished program for its inputs takes a moment each: done here one by one, not all in the first picture. */
async function ready(list: () => Program[], cancelled = () => false) {
  const met = new Set<Program>();
  while (!cancelled()) {
    const next = list().filter((p) => !met.has(p));
    if (!next.length) return;
    const done = next.find((p) => p.isReady());
    if (done) {
      done.getUniforms();
      met.add(done);
    }
    await new Promise((r) => setTimeout(r, done ? 0 : 24));
  }
}

/**
 * Hands every program in `scene` to the driver, as it will be needed when drawing into `target`
 * (null: the page itself). Returns at once; call the result to wait for them.
 */
export function build(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null, cancelled?: () => boolean) {
  const before = new Set(programs(gl));
  const was = gl.getRenderTarget();
  gl.setRenderTarget(target);
  gl.compile(scene, camera);
  gl.setRenderTarget(was);
  gl.getContext().flush();
  const mine = programs(gl).filter((p) => !before.has(p));
  return () => ready(() => mine, cancelled);
}

/** Every program the renderer knows of is built. */
export const allBuilt = (gl: THREE.WebGLRenderer) => ready(() => programs(gl));

/** Nothing to see; has the attributes three.js looks at when it tells programs apart. */
export function stub(names = ["position", "normal"]) {
  const g = new THREE.BufferGeometry();
  for (const name of names) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(9), 3));
  return g;
}
