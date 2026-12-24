// Run: node --test "qa/*.test.ts"
// What the sky panel and the postcards say, and that they never claim weather nobody reported.
import "./ts.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
const { dateOf, partOfDay, under, weatherLine } = await import("../src/city/live/words.ts");
const { moonAt, sunAt } = await import("../src/city/live/astro.ts");

const at = (s: string) => Date.parse(`${s}:00+05:30`);
const clear = { low: 0, mid: 0, high: 0, rain: 0, fog: 0, temp: 25.6, thunder: 0, wind: 2, from: 90, humid: 50, gust: 3 };
const sky = (s: string, weather: object = {}, reported = true) => {
  const ms = at(s);
  return { ms, sun: sunAt(ms), moon: moonAt(ms), weather: { ...clear, ...weather }, reported } as Parameters<typeof under>[0];
};

test("dates read as Indore's, whatever the visitor's own clock says", () => {
  assert.equal(dateOf(at("2026-12-24T21:14")), "24 December 2026, 9:14 pm");
  assert.equal(dateOf(at("2027-01-01T00:05")), "1 January 2027, 12:05 am");
});
test("the caption names the moon, the sun or the weather", () => {
  assert.equal(under(sky("2026-12-24T21:00")), "under a full moon");
  assert.equal(under(sky("2027-02-12T18:18")), "at sunset");
  assert.equal(under(sky("2027-02-12T07:05")), "at sunrise");
  assert.equal(under(sky("2027-02-12T12:00")), "under a clear sky");
  assert.equal(under(sky("2027-02-12T12:00", { low: 0.8 })), "under a cloudy sky");
  assert.equal(under(sky("2027-07-20T12:00", { rain: 1 })), "in the rain");
});
test("no weather is claimed when none was reported", () => {
  for (const time of ["2027-07-20T12:00", "2027-07-20T02:00", "2026-12-24T21:00", "2027-07-20T19:05"]) {
    const s = sky(time, { rain: 5, low: 1, fog: 1 }, false);
    assert.doesNotMatch(under(s), /rain|cloud|fog|clear|stars/);
    assert.equal(weatherLine(s), "");
  }
  assert.match(weatherLine(sky("2026-12-24T21:00")), /^26°C, /);
});
test("each hour gets its photograph", () => {
  const part = (s: string) => partOfDay(sunAt(at(s)).alt, at(s));
  assert.deepEqual(["2027-02-12T03:00", "2027-02-12T07:06", "2027-02-12T12:00", "2027-02-12T18:14", "2027-02-12T21:00"].map(part), ["night", "dawn", "day", "dusk", "night"]);
});
