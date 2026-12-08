// Run: node --test qa/
import { test } from "node:test";
import assert from "node:assert/strict";
import { CurveSampler } from "../src/shared/zeta/zeta.ts";

const KNOWN = [14.134725, 21.02204, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832];

test("sampling to t = 50 reports the first 10 zeros in order", () => {
  const s = new CurveSampler();
  const seen: [number, number][] = [];
  s.advanceTo(50, (n, t) => seen.push([n, t]));
  assert.equal(seen.length, 10);
  seen.forEach(([n, t], i) => {
    assert.equal(n, i + 1);
    assert.ok(Math.abs(t - KNOWN[i]) < 1e-5, `zero ${n}: ${t}`);
  });
  assert.equal(s.zeros.length, 10);
  s.zeros.forEach((z, i) => assert.ok(Math.abs(z - seen[i][1]) < 1e-12));
});

test("one big jump (a stalled frame) gives the same samples and zeros as many small ones", () => {
  const big = new CurveSampler();
  big.advanceTo(50);
  const small = new CurveSampler();
  for (let t = 0.2; t <= 50; t += 0.2) small.advanceTo(t);
  small.advanceTo(50);
  assert.equal(small.count, big.count);
  assert.deepEqual(small.zeros, big.zeros);
});

test("the curve starts at zeta(1/2) and stays smooth (chords at most 0.025)", () => {
  const s = new CurveSampler();
  s.advanceTo(100);
  const d = s.data;
  assert.equal(d[0], 0);
  assert.ok(Math.abs(d[1] - -1.4603545) < 1e-6);
  let worst = 0;
  for (let i = 1; i < s.count; i++) {
    worst = Math.max(worst, Math.hypot(d[3 * i + 1] - d[3 * i - 2], d[3 * i + 2] - d[3 * i - 1]));
  }
  assert.ok(worst <= 0.025, `worst chord ${worst}`);
  assert.ok(s.t <= 100 && s.t > 99.9);
});

test("discarding drawn samples changes nothing about what comes next", () => {
  const a = new CurveSampler();
  a.advanceTo(50);
  const keep = a.count - 10;
  const lastT = a.t;
  a.discardBefore(keep);
  assert.equal(a.count, 10);
  assert.equal(a.t, lastT);
  a.advanceTo(80);
  const b = new CurveSampler();
  b.advanceTo(80);
  assert.deepEqual(a.zeros, b.zeros);
  assert.equal(a.t, b.t);
});

test("an hour in (t = 10 000), one second of pace samples in well under 100 ms", async () => {
  const { advanceT } = await import("../src/shared/zeta/zeta.ts");
  const s = new CurveSampler(10000);
  const target = advanceT(10000, 1);
  const t0 = performance.now();
  s.advanceTo(target);
  const ms = performance.now() - t0;
  assert.ok(ms < 100, `${ms.toFixed(1)} ms for ${s.count} samples`);
  assert.ok(s.zeros.length >= 2, `zeros ${s.zeros.length}`);
});
