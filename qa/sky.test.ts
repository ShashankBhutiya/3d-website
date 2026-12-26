// Run: node --test "qa/*.test.ts"
// The city's sun, moon, planets and space station against NASA's JPL Horizons, as seen from Indore (qa/data/horizons.json).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { aim, dot, farFromIndore, moonAt, moonName, nextPass, planetsAt, readOrbit, stationAt, sunAt, sunTimes, type V3 } from "../src/city/live/astro.ts";

type Row = [minutes: number, az: number, alt: number, mag: number | null, lit: number | null];
const ref = JSON.parse(readFileSync(new URL("./data/horizons.json", import.meta.url), "utf8")) as Record<string, Row[]> & { tle: [string, string] };
const apart = (a: V3, b: V3) => (Math.acos(Math.min(1, dot(a, b))) * 180) / Math.PI;
const worst = (name: string, at: (ms: number) => V3) => Math.max(...ref[name].map(([m, az, alt]) => apart(at(m * 60000), aim(az, alt))));

test("sun: within 0.02° from December to June", () => {
  const off = worst("sun", (t) => sunAt(t).dir);
  assert.ok(off < 0.02, `${off}°`);
});

test("moon: within 0.05°, and its lit share within 1%", () => {
  const off = worst("moon", (t) => moonAt(t).dir);
  assert.ok(off < 0.05, `${off}°`);
  for (const [m, , , , lit] of ref.moon) assert.ok(Math.abs(moonAt(m * 60000).lit * 100 - lit!) < 1, `${m}`);
});

test("planets: within 0.1°, brightness within 0.35", () => {
  for (const name of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"]) {
    const at = (t: number) => planetsAt(t).find((p) => p.name === name)!;
    const off = worst(name, (t) => at(t).dir);
    assert.ok(off < 0.1, `${name} ${off}°`);
    const dim = Math.max(...ref[name].filter((r) => r[3] !== null).map(([m, , , mag]) => Math.abs(at(m * 60000).mag - mag!)));
    assert.ok(dim < 0.35, `${name} ${dim} mag`);
  }
});

test("space station: within 2° over a day while it is up", () => {
  const o = readOrbit(...ref.tle)!;
  const up = ref.station.filter((r) => r[2] > 0);
  assert.ok(up.length > 3);
  const off = Math.max(...up.map(([m, az, alt]) => apart(stationAt(o, m * 60000).dir, aim(az, alt))));
  assert.ok(off < 2, `${off}°`);
  assert.equal(readOrbit("hello", "2 junk"), null);
});

test("a pass is only promised when the station is lit, high enough and the city is dark", () => {
  const o = readOrbit(...ref.tle)!;
  const start = Date.UTC(2026, 11, 24);
  let t = start;
  let n = 0;
  for (let p = nextPass(o, t, 72); p && t < start + 72 * 3600000; p = nextPass(o, t, 72)) {
    assert.ok(sunAt(p.top).alt < -6 && stationAt(o, p.top).sunlit && p.alt > 15 && p.to > p.from);
    t = p.to + 600000;
    n++;
  }
  assert.ok(n < 15);
});

test("sunrise and sunset on 24 December 2026", () => {
  const { rise, set } = sunTimes(Date.UTC(2026, 11, 24, 6));
  const clock = (ms: number) => new Date(ms + 19800000).toISOString().slice(11, 16);
  assert.equal(clock(rise), "07:03");
  assert.equal(clock(set), "17:48");
});

test("names for the moon, and distances", () => {
  assert.equal(moonName(moonAt(Date.UTC(2026, 11, 24, 15, 30))), "full moon");
  assert.equal(moonName(moonAt(Date.UTC(2027, 1, 12, 15, 30))), "young crescent moon");
  const blr = farFromIndore(12.97, 77.59);
  assert.ok(Math.abs(blr.km - 1100) < 15 && blr.az > 165 && blr.az < 180, `${blr.km} ${blr.az}`);
});
