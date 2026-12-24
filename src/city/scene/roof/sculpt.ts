import * as THREE from "three";
import url from "./person.bin?url";
import { fetchPacked } from "./unpack";

/** Bones, in the order the sculptor (tools/bake/person.mjs) numbers them. */
export const BONES = ["hips", "spine", "head", "thighL", "shinL", "footL", "thighR", "shinR", "footR"] as const;
export const PARENT = [-1, 0, 1, 0, 3, 4, 0, 6, 7];

export interface Sculpt {
  geometry: THREE.BufferGeometry;
  joints: THREE.Vector3[];
}

export async function loadPerson(): Promise<Sculpt | null> {
  const data = await fetchPacked(url);
  if (!data) return null;
  const size = new DataView(data.buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(data.subarray(4, 4 + size))) as { n: number; faces: number; lo: number[]; hi: number[]; joints: [number, number, number][] };
  const { n, faces, lo, hi } = head;
  let o = 4 + size;
  // Values are stored as steps from the one before
  const wide = (count: number) => {
    const out = new Uint16Array(count);
    let v = 0;
    for (let i = 0; i < count; i++) {
      const z = data[o + i] | (data[o + count + i] << 8);
      v = (v + (z & 1 ? -((z + 1) >> 1) : z >> 1)) & 65535;
      out[i] = v;
    }
    o += count * 2;
    return out;
  };
  const byte = () => {
    const out = new Uint8Array(n);
    let v = 0;
    for (let i = 0; i < n; i++) out[i] = v = (v + data[o + i]) & 255;
    o += n;
    return out;
  };
  const weave = <T extends Float32Array | Int8Array | Uint8Array>(to: T, stride: number, at: number, from: ArrayLike<number>, f: (v: number) => number) => {
    for (let i = 0; i < n; i++) to[i * stride + at] = f(from[i]);
  };
  const signed = (v: number) => (v > 127 ? v - 256 : v);
  const pos = new Float32Array(n * 3);
  const nor = new Int8Array(n * 4);
  const bent = new Int8Array(n * 4);
  const info = new Uint8Array(n * 4);
  const bone = new Uint8Array(n * 4);
  const weight = new Uint8Array(n * 4);
  for (let c = 0; c < 3; c++) weave(pos, 3, c, wide(n), (v) => lo[c] + (v / 32767) * (hi[c] - lo[c]));
  for (let c = 0; c < 3; c++) weave(nor, 4, c, byte(), signed);
  for (let c = 0; c < 3; c++) weave(bent, 4, c, byte(), signed);
  weave(info, 4, 0, byte(), (v) => v);
  weave(info, 4, 1, byte(), (v) => v);
  for (let c = 0; c < 3; c++) weave(bone, 4, c, byte(), (v) => v);
  for (let c = 0; c < 2; c++) weave(weight, 4, c, byte(), (v) => v);
  for (let i = 0; i < n; i++) weight[i * 4 + 2] = Math.max(0, 255 - weight[i * 4] - weight[i * 4 + 1]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(nor, 4, true));
  geometry.setAttribute("aBent", new THREE.BufferAttribute(bent, 4, true));
  geometry.setAttribute("aInfo", new THREE.BufferAttribute(info, 4, false));
  geometry.setAttribute("aBone", new THREE.BufferAttribute(bone, 4, false));
  geometry.setAttribute("aWeight", new THREE.BufferAttribute(weight, 4, true));
  geometry.setIndex(new THREE.BufferAttribute(wide(faces * 3), 1));
  return { geometry, joints: head.joints.map((j) => new THREE.Vector3(...j)) };
}
