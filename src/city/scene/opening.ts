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
 * Some phones cannot build in the background: the whole page stands still until a program is done.
 * There they are built one by one, and the page gets as much time as each one took before the next,
 * so the loader keeps moving and the photograph and the words appear on time.
 */
const inBackground = (gl: THREE.WebGLRenderer) => gl.extensions.has("KHR_parallel_shader_compile");
let queue: Promise<void> = Promise.resolve();

function oneByOne(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null, cancelled = () => false) {
  // As things are now: by the time their turn comes, a shared mesh may wear another material.
  const things: [THREE.Mesh, THREE.Mesh["material"]][] = [];
  scene.traverse((o) => void ((o as THREE.Mesh).material && things.push([o as THREE.Mesh, (o as THREE.Mesh).material])));
  const tone = gl.toneMapping;
  return async () => {
    for (const [thing, material] of things) {
      if (cancelled()) return;
      const before = new Set(programs(gl));
      const start = performance.now();
      const was = { target: gl.getRenderTarget(), tone: gl.toneMapping, material: thing.material };
      gl.setRenderTarget(target);
      gl.toneMapping = tone;
      thing.material = material;
      gl.compile(thing, camera, scene);
      thing.material = was.material;
      gl.toneMapping = was.tone;
      gl.setRenderTarget(was.target);
      const made = programs(gl).filter((p) => !before.has(p));
      if (!made.length) continue;
      made.forEach((p) => p.getUniforms());
      await new Promise((r) => setTimeout(r, Math.min(400, Math.max(30, performance.now() - start))));
    }
  };
}

/**
 * Hands every program in `scene` to the driver, as it will be needed when drawing into `target`
 * (null: the page itself). Returns at once; call the result to wait for them.
 */
export function build(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null, cancelled?: () => boolean) {
  if (!inBackground(gl)) {
    const mine = (queue = queue.then(oneByOne(gl, scene, camera, target, cancelled)).catch(() => {}));
    return () => mine;
  }
  const before = new Set(programs(gl));
  const was = gl.getRenderTarget();
  gl.setRenderTarget(target);
  gl.compile(scene, camera);
  gl.setRenderTarget(was);
  gl.getContext().flush();
  const mine = programs(gl).filter((p) => !before.has(p));
  return () => ready(() => mine, cancelled);
}

/** Everything handed over so far is built, where that happens one by one (elsewhere: at once). */
export const handedOver = () => queue;

/** Every program the renderer knows of is built. */
export const allBuilt = (gl: THREE.WebGLRenderer) => ready(() => programs(gl));

/** Nothing to see; has the attributes three.js looks at when it tells programs apart. */
export function stub(names = ["position", "normal"]) {
  const g = new THREE.BufferGeometry();
  for (const name of names) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(9), 3));
  return g;
}
