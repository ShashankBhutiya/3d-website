/**
 * Bakes light into the rooftop, the ride and Rajwada: `node tools/bake/light.mjs roof|ride|palace [samples]`
 *
 * A small path tracer. For every vertex of the model it gathers light from the city around
 * (tools/bake/roof-env.bin, a panorama photographed inside the running scene), from each lamp
 * with real shadows, and from two bounces off neighbouring surfaces. The browser then only has
 * to look the answer up. Run it again after changing roof/plan.ts, roof/rickshaw.ts or palace/plan.ts.
 * The ride moves about, so only its own lamps are baked, plus how much sky each point sees.
 *
 * Writes src/city/scene/roof/light.bin and ride.bin: per vertex, colour (shared exponent),
 * main direction and openness. palace/palace.bin holds the colour only: it is never seen close up.
 */
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as THREE from "three";
import { MeshBVH } from "three-mesh-bvh";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cache = path.join(root, "node_modules/.cache/yugma-bake");
const WHAT = isMainThread ? process.argv[2] : workerData.what;
const JOBS = {
  roof: { from: "roof/plan.ts", to: "roof/light.bin", planes: 8, parts: (m) => (({ deck, props, lamps }) => ({ kits: [deck, props], lamps }))(m.buildRoof()) },
  ride: { from: "roof/rickshaw.ts", to: "roof/ride.bin", planes: 8, parts: (m) => ({ kits: [m.buildRide().body], lamps: m.RIDE_LAMPS }) },
  palace: { from: "palace/plan.ts", to: "palace/palace.bin", planes: 4, parts: (m) => (({ body, floor, lamps }) => ({ kits: [body, floor], lamps }))(m.buildPalace()) },
};
const JOB = JOBS[WHAT];
if (!JOB) throw new Error("say which: " + Object.keys(JOBS).join(", "));
const bundle = path.join(cache, WHAT + ".mjs");

async function model() {
  const made = await import(pathToFileURL(bundle).href + "?" + fs.statSync(bundle).mtimeMs);
  const { kits, lamps } = JOB.parts(made);
  const n = kits.reduce((s, k) => s + k.count, 0);
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const mat = new Uint8Array(n);
  const index = [];
  let o = 0;
  for (const k of kits) {
    pos.set(k.pos, o * 3);
    nor.set(k.nor, o * 3);
    col.set(k.col, o * 3);
    for (let i = 0; i < k.count; i++) mat[o + i] = k.look[i * 3];
    for (const i of k.index) index.push(i + o);
    o += k.count;
  }
  return { n, pos, nor, col, mat, index: new Uint32Array(index), lamps };
}

if (isMainThread) {
  const t0 = Date.now();
  const samples = Number(process.argv[3] ?? 160);
  const { rolldown } = await import("rolldown");
  fs.mkdirSync(cache, { recursive: true });
  const b = await rolldown({ input: path.join(root, "src/city/scene", JOB.from), platform: "node", external: ["three"] });
  await b.write({ file: bundle, format: "esm" });
  const m = await model();
  const light = new Float32Array(new SharedArrayBuffer(m.n * 7 * 4));
  const next = new Int32Array(new SharedArrayBuffer(4));
  const threads = Math.max(2, Math.min(8, Math.floor(os.cpus().length / 2)));
  await Promise.all(
    Array.from({ length: threads }, () => new Promise((ok, no) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { light, next, samples, what: WHAT } });
      w.on("error", no);
      w.on("exit", ok);
    })),
  );
  // Planes of bytes, each stored as the step from the vertex before: packs far smaller.
  const planes = Array.from({ length: JOB.planes }, () => new Uint8Array(m.n));
  for (let i = 0; i < m.n; i++) {
    const [r, g, bl, x, y, z, open] = light.subarray(i * 7, i * 7 + 7);
    const top = Math.max(r, g, bl, 1e-6);
    const e = Math.ceil(Math.log2(top * 1.004));
    const k = 255 / Math.pow(2, e);
    planes[0][i] = Math.round(r * k);
    planes[1][i] = Math.round(g * k);
    planes[2][i] = Math.round(bl * k);
    planes[3][i] = e + 128;
    if (JOB.planes > 4) [x, y, z].forEach((v, j) => (planes[4 + j][i] = (Math.round(v * 31) * 4) & 255));
    if (WHAT === "ride") planes[7][i] = Math.round(open * 63) * 2;
  }
  const out = Buffer.concat(planes.map((p) => Buffer.from(p.map((v, i) => (v - (i ? p[i - 1] : 0)) & 255))));
  const gz = gzipSync(out, { level: 9 });
  fs.writeFileSync(path.join(root, "src/city/scene", JOB.to), gz);
  console.log(`${m.n} vertices, ${m.index.length / 3} triangles, ${samples} samples, ${threads} threads, ${((Date.now() - t0) / 1000).toFixed(1)} s → ${(gz.length / 1024).toFixed(0)} KB`);
} else {
  const { light, next, samples } = workerData;
  const m = await model();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(m.pos.slice(), 3));
  g.setIndex(new THREE.BufferAttribute(m.index.slice(), 1));
  const bvh = new MeshBVH(g, { maxLeafTris: 6 });
  const idx = g.index.array;
  const env = new Float32Array(fs.readFileSync(path.join(root, "tools/bake/roof-env.bin")).buffer.slice(0));
  const N = Math.round(Math.sqrt(env.length / 18));

  const sky = (x, y, z, out) => {
    if (WHAT === "ride") { out[0] = out[1] = out[2] = 0; return; }
    const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
    let f, sc, tc, ma;
    if (ax >= ay && ax >= az) { f = x > 0 ? 0 : 1; sc = x > 0 ? -z : z; tc = -y; ma = ax; }
    else if (ay >= az) { f = y > 0 ? 2 : 3; sc = x; tc = y > 0 ? z : -z; ma = ay; }
    else { f = z > 0 ? 4 : 5; sc = z > 0 ? x : -x; tc = -y; ma = az; }
    const i = Math.min(N - 1, Math.floor(((sc / ma + 1) / 2) * N));
    const j = Math.min(N - 1, Math.floor(((tc / ma + 1) / 2) * N));
    const o = (f * N * N + j * N + i) * 3;
    // The panorama was taken on the rooftop; down in the square, houses hide much of it.
    const k = WHAT === "palace" ? 0.3 + 0.7 * Math.max(0, y) : 1;
    out[0] = env[o] * k; out[1] = env[o + 1] * k; out[2] = env[o + 2] * k;
  };
  // Rajwada has two hundred lamps and is seen from afar: skip what would not show.
  const FAINT = WHAT === "palace" ? 0.008 : 0.0012, TRIES = WHAT === "palace" ? 3 : 6;
  const LAMP = 8, SCREEN = 18, LEAF = 10, CLOTH = 6, BULBS = 21, LATTICE = 22, BOARD = 25;
  const ray = new THREE.Ray();
  const cast = (ox, oy, oz, dx, dy, dz, far) => {
    ray.origin.set(ox, oy, oz);
    ray.direction.set(dx, dy, dz);
    return bvh.raycastFirst(ray, THREE.DoubleSide, 0, far);
  };
  let s1 = 1234567 ^ (process.pid + Math.floor(Math.random() * 1e9));
  const rnd = () => { s1 |= 0; s1 = (s1 + 0x6d2b79f5) | 0; let t = Math.imul(s1 ^ (s1 >>> 15), 1 | s1); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lamps = m.lamps.map((l) => { const aim = l.aim && new THREE.Vector3(...l.aim).normalize(); return { ...l, aim, lum: (l.power[0] + l.power[1] + l.power[2]) / 3 }; });

  // Light straight from the bulbs at a point; `all` = every lamp, otherwise one picked at random.
  const fromLamps = (px, py, pz, nx, ny, nz, all, out, dir) => {
    const list = all ? lamps : [lamps[Math.floor(rnd() * lamps.length)]];
    const w = all ? 1 : lamps.length;
    for (const l of list) {
      let dx = l.at[0] + (rnd() * 2 - 1) * l.r - px, dy = l.at[1] + (rnd() * 2 - 1) * l.r - py, dz = l.at[2] + (rnd() * 2 - 1) * l.r - pz;
      const d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2);
      dx /= d; dy /= d; dz /= d;
      const c = dx * nx + dy * ny + dz * nz;
      if (c <= 0) continue;
      let k = (w * c) / (d2 + 0.02);
      if (l.aim) { const a = -(dx * l.aim.x + dy * l.aim.y + dz * l.aim.z); k *= Math.min(1, Math.max(0, (a - l.cone[0]) / (l.cone[1] - l.cone[0]))); }
      if (k * l.lum < FAINT) continue;
      // Pass the bulb's own glass: stop just short of it.
      let from = 0.004, blocked = false, travelled = 0;
      for (let guard = 0; guard < 4; guard++) {
        const h = cast(px + nx * 0.003 + dx * from, py + ny * 0.003 + dy * from, pz + nz * 0.003 + dz * from, dx, dy, dz, d - from - 0.12);
        if (!h) break;
        const mm = m.mat[idx[h.faceIndex * 3]];
        if (mm === LAMP || mm === BULBS) { from += h.distance + 0.002; continue; }
        if ((mm === LEAF || mm === CLOTH || mm === LATTICE) && rnd() < (mm === LATTICE ? 0.55 : 0.25)) { from += h.distance + 0.004; continue; }
        blocked = true; travelled = h.distance; break;
      }
      void travelled;
      if (blocked) continue;
      out[0] += l.power[0] * k; out[1] += l.power[1] * k; out[2] += l.power[2] * k;
      if (dir) { const y = l.lum * k; dir[0] += dx * y; dir[1] += dy * y; dir[2] += dz * y; dir[3] += y; }
    }
  };
  const basis = (nx, ny, nz) => { const s = nz >= 0 ? 1 : -1, a = -1 / (s + nz), b = nx * ny * a; return [1 + s * nx * nx * a, s * b, -s * nx, b, s + ny * ny * a, -ny]; };
  const c3 = [0, 0, 0];
  const normalOf = (h) => {
    const f = h.faceIndex * 3, a = idx[f] * 3;
    return h.face ? [h.face.normal.x, h.face.normal.y, h.face.normal.z] : [m.nor[a], m.nor[a + 1], m.nor[a + 2]];
  };
  // What a ray sees: sky and city, or a lit surface.
  const see = (ox, oy, oz, dx, dy, dz, depth, out) => {
    const h = cast(ox, oy, oz, dx, dy, dz, 90);
    if (!h) { sky(dx, dy, dz, c3); out[0] = c3[0]; out[1] = c3[1]; out[2] = c3[2]; return true; }
    const v = idx[h.faceIndex * 3], mm = m.mat[v];
    out[0] = out[1] = out[2] = 0;
    if (mm === BOARD) { out[0] = m.col[v * 3] * 1.4; out[1] = m.col[v * 3 + 1] * 1.4; out[2] = m.col[v * 3 + 2] * 1.4; return; }
    if (mm === LAMP || mm === SCREEN || mm === BULBS) return;
    let [nx, ny, nz] = normalOf(h);
    if (nx * dx + ny * dy + nz * dz > 0) { nx = -nx; ny = -ny; nz = -nz; }
    const px = h.point.x, py = h.point.y, pz = h.point.z;
    const e = [0, 0, 0];
    fromLamps(px, py, pz, nx, ny, nz, false, e, null);
    if (depth > 0) {
      const u = rnd(), a = rnd() * 6.2831853, r = Math.sqrt(u), z = Math.sqrt(1 - u), x = r * Math.cos(a), y = r * Math.sin(a);
      const t = basis(nx, ny, nz), s = [0, 0, 0];
      see(px + nx * 0.004, py + ny * 0.004, pz + nz * 0.004, t[0] * x + t[3] * y + nx * z, t[1] * x + t[4] * y + ny * z, t[2] * x + t[5] * y + nz * z, depth - 1, s);
      e[0] += s[0]; e[1] += s[1]; e[2] += s[2];
    }
    out[0] = e[0] * m.col[v * 3]; out[1] = e[1] * m.col[v * 3 + 1]; out[2] = e[2] * m.col[v * 3 + 2];
  };

  const CHUNK = 256, s = [0, 0, 0];
  for (;;) {
    const a = Atomics.add(next, 0, CHUNK);
    if (a >= m.n) break;
    for (let i = a; i < Math.min(m.n, a + CHUNK); i++) {
      const px = m.pos[i * 3], py = m.pos[i * 3 + 1], pz = m.pos[i * 3 + 2], nx = m.nor[i * 3], ny = m.nor[i * 3 + 1], nz = m.nor[i * 3 + 2];
      const e = [0, 0, 0], d = [0, 0, 0, 0], t = basis(nx, ny, nz);
      for (let q = 0; q < TRIES; q++) fromLamps(px, py, pz, nx, ny, nz, true, e, d);
      for (let k = 0; k < 3; k++) e[k] /= TRIES;
      for (let k = 0; k < 4; k++) d[k] /= TRIES;
      let open = 0;
      const ju = rnd(), jv = rnd(), g3 = [0, 0, 0], gd = [0, 0, 0, 0];
      for (let q = 0; q < samples; q++) {
        // R2 sequence, shifted per vertex: evenly spread directions
        const u = (ju + q * 0.7548776662466927) % 1, v = (jv + q * 0.5698402909980532) % 1;
        const r = Math.sqrt(u), an = v * 6.2831853, z = Math.sqrt(1 - u), x = r * Math.cos(an), y = r * Math.sin(an);
        const dx = t[0] * x + t[3] * y + nx * z, dy = t[1] * x + t[4] * y + ny * z, dz = t[2] * x + t[5] * y + nz * z;
        if (see(px + nx * 0.004, py + ny * 0.004, pz + nz * 0.004, dx, dy, dz, 1, s)) open++;
        // Tame rare hot samples
        const lum = (s[0] + s[1] + s[2]) / 3, cap = lum > 6 ? 6 / lum : 1;
        for (let k = 0; k < 3; k++) g3[k] += s[k] * cap;
        const yy = lum * cap;
        gd[0] += dx * yy; gd[1] += dy * yy; gd[2] += dz * yy; gd[3] += yy;
      }
      for (let k = 0; k < 3; k++) e[k] += g3[k] / samples;
      for (let k = 0; k < 4; k++) d[k] += gd[k] / samples;
      const l = d[3] || 1;
      light.set([e[0], e[1], e[2], d[0] / l, d[1] / l, d[2] / l, open / samples], i * 7);
    }
  }
  parentPort.close();
}
