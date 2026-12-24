// Run: node --test "qa/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { drawSpiral, parseBag, spiralFor, SPIRALS, type Bag } from "../src/shared/loader/shuffle.ts";
import {
  ANGLE_MAX, ANGLE_MIN, circlePass, circlesFor, GOLDEN_ANGLE, nearestMiss, petalsOpen, piDigits, piTurns, PRIME_MAX, primeEdge, primesUpTo,
  roseMiss, roseYears, seedAngle, timesTable, VENUS_PER_YEAR, Y_SHAPE,
} from "../src/shared/loader/spirals/numbers.ts";

const near = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);

test("every spiral is shown once per bag, and never twice in a row", () => {
  for (let visitor = 0; visitor < 300; visitor++) {
    let bag: Bag = { left: [], last: null };
    let previous: string | null = null;
    for (let round = 0; round < 4; round++) {
      const seen = new Set<string>();
      for (let i = 0; i < SPIRALS.length; i++) {
        const next = drawSpiral(bag);
        assert.notEqual(next.id, previous);
        seen.add((previous = next.id));
        bag = next.bag;
      }
      assert.equal(seen.size, SPIRALS.length);
    }
  }
});

test("each spiral is equally likely to greet a new visitor", () => {
  const count: Record<string, number> = {};
  for (let i = 0; i < 20000; i++) {
    const { id } = drawSpiral({ left: [], last: null });
    count[id] = (count[id] ?? 0) + 1;
  }
  for (const id of SPIRALS) near(count[id] / 20000, 1 / SPIRALS.length, 0.02);
});

test("a damaged or outdated saved bag is ignored, not fatal", () => {
  assert.deepEqual(parseBag(null), { left: [], last: null });
  assert.deepEqual(parseBag("{oops"), { left: [], last: null });
  assert.deepEqual(parseBag("7"), { left: [], last: null });
  assert.deepEqual(parseBag('{"left":["pi","gone","pi"],"last":"gone"}'), { left: ["pi"], last: null });
});

test("one loader run keeps its spiral across renders; the next run changes it (storage blocked)", () => {
  const first = spiralFor(0);
  assert.equal(spiralFor(0), first);
  assert.notEqual(spiralFor(1), first);
});

test("primes: the sieve agrees with the known prime counts", () => {
  assert.deepEqual([...primesUpTo(30)], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  assert.equal(primesUpTo(9000).length, 1117);
  assert.equal(primesUpTo(100_000).length, 9592);
});

test("primes: the zoom opens on the 20-arm view, has no jumps and never outruns the sieve", () => {
  near(primeEdge(4), 9000, 1e-6);
  let was = primeEdge(0);
  for (let s = 1 / 60; s < 200; s += 1 / 60) {
    const edge = primeEdge(s);
    assert.ok(edge <= PRIME_MAX * (1 + 1e-9), `${edge} at ${s}`);
    assert.ok(Math.abs(Math.log(edge / was)) < 0.05, `jump at ${s}`);
    was = edge;
  }
});

test("sunflower: the golden angle, reached before the loader can close, without jumps", () => {
  near(GOLDEN_ANGLE, 137.50776405003785, 1e-10);
  near(seedAngle(3), GOLDEN_ANGLE);
  near(petalsOpen(seedAngle(3)), 1);
  near(petalsOpen(seedAngle(0)), 0);
  let was = seedAngle(0);
  let lo = was;
  let hi = was;
  for (let s = 1 / 60; s < 100; s += 1 / 60) {
    const a = seedAngle(s);
    assert.ok(Math.abs(a - was) < 0.02, `jump at ${s}`);
    lo = Math.min(lo, (was = a));
    hi = Math.max(hi, a);
  }
  assert.ok(lo >= ANGLE_MIN - 1e-9 && hi <= ANGLE_MAX + 1e-9 && hi > ANGLE_MAX - 0.01);
});

test("π: digits, the 22/7 near miss, and seven turns before the loader can close", () => {
  assert.equal(piDigits(15), "3.141592653589793");
  assert.ok(piDigits(160).startsWith("3.14159265358979323846264338327950288419716939937510"));
  assert.equal(piDigits(160).length, 162);
  assert.equal(piDigits(400).slice(0, 162), piDigits(160)); // the guard digits hold
  assert.equal(nearestMiss(0.9), null);
  const at = (t: number) => nearestMiss(t)!;
  assert.deepEqual([at(7).p, at(7).q], [22, 7]);
  near(at(7).degrees, 3.186, 1e-3);
  assert.deepEqual([at(106).p, at(106).q], [333, 106]);
  assert.deepEqual([at(1e9).p, at(1e9).q], [355, 113]);
  near(piTurns(3.7), 7);
  for (let s = 0; s < 20; s += 0.01) assert.ok(piTurns(s + 0.01) > piTurns(s));
});

test("Venus: 13 orbits in 8 years, 1.5° short of repeating, drawn before the loader can close", () => {
  assert.equal(Math.round(VENUS_PER_YEAR * 8), 13);
  near(roseMiss(), 1.5, 0.05);
  near(roseYears(3.7), 8);
  for (let s = 0; s < 20; s += 0.01) assert.ok(roseYears(s + 0.01) > roseYears(s));
});

test("times tables: starts at 2, shows 3 and 4 in the loader, stays in range without jumps", () => {
  near(timesTable(0), 2);
  near(timesTable(0.9 + 1.25 + 0.2), 3);
  near(timesTable(3.7), 4);
  let was = timesTable(0);
  let hi = 0;
  for (let s = 1 / 60; s < 200; s += 1 / 60) {
    const k = timesTable(s);
    assert.ok(k >= 2 && k <= 34 && Math.abs(k - was) < 0.05, `${was} → ${k} at ${s}`);
    hi = Math.max(hi, (was = k));
  }
  near(hi, 34);
});

test("circles: 60 of them follow the Y closely, and fewer follow it less closely", () => {
  // Largest distance from the drawn curve to the nearest edge of the letter.
  const worst = (count: number) => {
    const { centre, circles } = circlesFor(Y_SHAPE, count);
    assert.equal(circles.length, count);
    let far = 0;
    for (let i = 0; i < 400; i++) {
      let [x, y] = centre;
      for (const c of circles) {
        const a = (Math.PI * 2 * c.turns * i) / 400;
        x += c.x * Math.cos(a) - c.y * Math.sin(a);
        y += c.x * Math.sin(a) + c.y * Math.cos(a);
      }
      let best = Infinity;
      Y_SHAPE.forEach(([ax, ay], e) => {
        const [bx, by] = Y_SHAPE[(e + 1) % Y_SHAPE.length];
        const u = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
        best = Math.min(best, Math.hypot(x - ax - u * (bx - ax), y - ay - u * (by - ay)));
      });
      far = Math.max(far, best);
    }
    return far;
  };
  const far = [2, 8, 60].map(worst);
  assert.ok(far[2] < 0.06, `60 circles: ${far[2]}`);
  assert.ok(far[0] > far[1] && far[1] > far[2], far.join(" > "));
});

test("circles: the loader sees one whole letter with all 60, then the passes repeat", () => {
  assert.deepEqual([circlePass(3.3).count, circlePass(3.3).lap], [60, 1]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((p) => circlePass(p * 4.6 + 0.1).count), [2, 4, 8, 16, 32, 60]);
});
