// Run: node --test qa/   (Node 24 strips the TypeScript types)
import { test } from "node:test";
import assert from "node:assert/strict";
import { advanceT, bisectZero, hardyZ, tRate, zetaHalf } from "../src/shared/zeta/zeta.ts";

const abs = ([re, im]: [number, number]) => Math.hypot(re, im);

function scanZeros(from: number, to: number, step: number): number[] {
  const out: number[] = [];
  let prevT = from;
  let prev = hardyZ(from);
  for (let t = from + step; t <= to; t += step) {
    const v = hardyZ(t);
    if (Math.sign(v) !== Math.sign(prev)) out.push(bisectZero(prevT, t));
    prev = v;
    prevT = t;
  }
  return out;
}

test("zeta(1/2) is the known real value -1.4603545", () => {
  const [re, im] = zetaHalf(0);
  assert.ok(Math.abs(re - -1.4603545088) < 1e-6, `re = ${re}`);
  assert.ok(Math.abs(im) < 1e-12, `im = ${im}`);
});

test("zeta vanishes at the known non-trivial zeros", () => {
  for (const z of [14.134725142, 21.022039639, 25.01085758, 49.773832478]) {
    assert.ok(abs(zetaHalf(z)) < 1e-5, `|zeta(1/2 + ${z}i)| = ${abs(zetaHalf(z))}`);
  }
});

test("scanning Hardy Z finds the 13 zeros below 60", () => {
  const zeros = scanZeros(10, 60, 0.05);
  assert.equal(zeros.length, 13);
  assert.ok(Math.abs(zeros[0] - 14.134725) < 1e-5);
  assert.ok(Math.abs(zeros[1] - 21.02204) < 1e-5);
  assert.ok(Math.abs(zeros[2] - 25.010858) < 1e-5);
  assert.ok(Math.abs(zeros[12] - 59.347044) < 1e-5);
});

test("a coarse scan (a stalled frame) still finds the first 10 zeros", () => {
  const fine = scanZeros(10, 50, 0.05);
  const coarse = scanZeros(10, 50, 0.5);
  assert.equal(coarse.length, 10);
  coarse.forEach((z, i) => assert.ok(Math.abs(z - fine[i]) < 1e-6));
});

test("after 4 s the curve has passed exactly 8 zeros", () => {
  const t = advanceT(0, 4);
  assert.ok(t >= 43.4 && t <= 48.0, `t(4s) = ${t}`);
});

test("advanceT is independent of frame size", () => {
  let t = 0;
  for (let i = 0; i < 400; i++) t = advanceT(t, 0.01);
  assert.ok(Math.abs(t - advanceT(0, 4)) < 1e-6, `${t} vs ${advanceT(0, 4)}`);
});

test("late pace is a steady 3 zeros per second", () => {
  const density = Math.log(200 / (2 * Math.PI)) / (2 * Math.PI);
  assert.ok(Math.abs(tRate(200) * density - 3) < 0.01);
  assert.equal(tRate(5), 12);
});

test("zetaFast matches the exact value below 2000 and stays within 2e-3 above", async () => {
  const { zetaFast } = await import("../src/shared/zeta/zeta.ts");
  for (const t of [0, 14.1, 777.7, 1999.9]) assert.deepEqual(zetaFast(t), zetaHalf(t));
  for (const t of [2000.3, 2500.7, 4000.1, 9000.9, 20000.2]) {
    const [a, b] = zetaFast(t);
    const [c, d] = zetaHalf(t);
    assert.ok(Math.hypot(a - c, b - d) < 2e-3, `t=${t}: ${Math.hypot(a - c, b - d)}`);
  }
});

test("zeta stays exact at large t: e^{iθ}·ζ(½+it) is real to 1e-6", () => {
  // Hardy's Z is real for the true ζ, so its imaginary part measures our error directly.
  const theta = (t: number) => (t / 2) * Math.log(t / (2 * Math.PI)) - t / 2 - Math.PI / 8 + 1 / (48 * t) + 7 / (5760 * t ** 3);
  for (const t of [200.7, 1000.5, 1999.9]) {
    const [re, im] = zetaHalf(t);
    const th = theta(t);
    const imagZ = re * Math.sin(th) + im * Math.cos(th);
    assert.ok(Math.abs(imagZ) < 1e-6, `t=${t}: Im Z = ${imagZ}`);
  }
});

test("the pace clock rides out stalls but pauses through long gaps (locked screen, hidden tab)", async () => {
  const { PaceClock } = await import("../src/shared/zeta/zeta.ts");
  const c = new PaceClock();
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
  near(c.tick(0), 0);
  near(c.tick(0.5), 0.5);
  near(c.tick(0.9), 0.9); // a 0.4 s shader-compile stall lands exactly
  near(c.tick(120.9), 1.65); // two minutes asleep: at most 0.75 s of pace per frame
  near(c.tick(121.0), 1.75);
});

test("refining a zero an hour in (t ≈ 10 000) costs under 2 ms", () => {
  // Bracket a zero near 10 000 by scanning Z coarsely, then time the refinement alone.
  let lo = 10000;
  let flo = hardyZ(lo);
  let hi = lo;
  for (;;) {
    hi = lo + 0.02;
    const fhi = hardyZ(hi);
    if (Math.sign(fhi) !== Math.sign(flo)) break;
    lo = hi;
    flo = fhi;
  }
  const t0 = performance.now();
  for (let i = 0; i < 5; i++) bisectZero(lo, hi);
  const ms = (performance.now() - t0) / 5;
  const z = bisectZero(lo, hi);
  assert.ok(ms < 2, `${ms.toFixed(2)} ms per zero`);
  assert.ok(z > lo && z < hi && Math.abs(hardyZ(z)) < 1e-6, `z=${z} Z=${hardyZ(z)}`);
});

test("a bracket that just misses the exact zero (from the fast formula) still finds it", () => {
  const z = bisectZero(2358.905, 2358.915); // exact zero ≈ 2358.9047 sits just left of this bracket
  assert.ok(Math.abs(z - 2358.9047) < 1e-4, `z=${z}`);
  assert.ok(Math.abs(hardyZ(z)) < 1e-6);
});
