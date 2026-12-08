// Run: node --test "qa/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { decimateIndices, framingBounds } from "../src/shared/loader/framing.ts";

const BASE = { x0: -1, x1: 1, y0: -1, y1: 1 };
const open = { x0: 0, x1: 0.5, y0: 0, y1: 0.5 };
const wide = { x0: -6, x1: 9, y0: -5, y1: 5 };

test("a loop that is fading out stays framed while it is still clearly visible", () => {
  const chunks = [{ box: wide, retireAt: 10 }];
  // 1 s into a 3 s fade (opacity ≈ 0.67): still framed, so it can't be cut off at the edge.
  assert.deepEqual(framingBounds(BASE, chunks, open, 11, 3), { x0: -6, x1: 9, y0: -5, y1: 5 });
  // 2.7 s in (opacity ≈ 0.1): nearly gone, so the view may start easing back in.
  assert.deepEqual(framingBounds(BASE, chunks, open, 12.7, 3), BASE);
});

test("live loops and the open stretch are always framed, on top of the base box", () => {
  const chunks = [{ box: { x0: -2, x1: 0, y0: 0, y1: 3 }, retireAt: Infinity }];
  assert.deepEqual(framingBounds(BASE, chunks, { x0: 0, x1: 4, y0: -1, y1: 0 }, 5, 3), { x0: -2, x1: 4, y0: -1, y1: 3 });
});

test("thinning a dense path keeps both ends and drops points closer than the threshold", () => {
  const n = 1001; // points 0.001 apart along a line, packed t, x, y
  const d = new Float64Array(3 * n);
  for (let i = 0; i < n; i++) {
    d[3 * i] = i;
    d[3 * i + 1] = i * 0.001;
    d[3 * i + 2] = 0;
  }
  const kept = decimateIndices(d, 0, n - 1, 0.01);
  assert.equal(kept[0], 0);
  assert.equal(kept[kept.length - 1], n - 1);
  assert.ok(kept.length >= 100 && kept.length <= 102, `kept ${kept.length}`);
  for (let i = 1; i < kept.length - 1; i++) assert.ok(d[3 * kept[i] + 1] - d[3 * kept[i - 1] + 1] >= 0.01 - 1e-12);
  assert.equal(decimateIndices(d, 0, n - 1, 0).length, n);
});
