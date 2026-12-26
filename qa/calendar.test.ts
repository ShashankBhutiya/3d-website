// Run: node --test "qa/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import "./ts.ts";

const { awake, bustle, kites, lanterns, newYear, season, stalls, tricolour, washed } = await import("../src/city/live/calendar.ts");
const { hourOf, timeOf } = await import("../src/city/live/clock.ts");

const at = (iso: string) => Date.parse(`${iso}+05:30`);

test("clock reads in Indore's time wherever the visitor is", () => {
  assert.equal(timeOf(at("2027-01-15T17:42")), "5:42 pm");
  assert.equal(timeOf(at("2027-01-15T00:05")), "12:05 am");
  assert.equal(hourOf(at("2027-01-15T18:30")), 18.5);
});

test("the city keeps its hours", () => {
  assert.ok(awake(at("2027-01-10T20:30")) > 0.95);
  assert.ok(awake(at("2027-01-10T03:00")) < 0.25);
  assert.ok(stalls(at("2027-01-10T22:00")) > 0.95 && stalls(at("2027-01-10T13:00")) === 0 && stalls(at("2027-01-10T04:00")) === 0);
  assert.ok(bustle(at("2027-01-10T12:00")) > 0.9 && bustle(at("2027-01-10T03:30")) < 0.2);
  assert.ok(washed(at("2027-01-10T14:00"), 0) < 0.3 && washed(at("2027-01-10T14:00"), 2) === 1 && washed(at("2027-01-10T21:00"), 0) === 1);
  for (let h = 0; h < 24; h += 0.1) for (const f of [awake, bustle, stalls]) {
    const v = f(at("2027-01-10T00:00") + h * 3600000);
    assert.ok(v >= 0 && v <= 1, `${f.name} at ${h}`);
  }
});

test("special days fall on the right dates", () => {
  assert.equal(kites(at("2027-01-15T12:00")), 1);
  assert.ok(kites(at("2027-01-13T12:00")) < 0.2);
  assert.ok(lanterns(at("2027-01-15T19:00")) && !lanterns(at("2027-01-14T19:00")));
  assert.ok(tricolour(at("2027-01-26T00:01")) && !tricolour(at("2027-01-27T00:01")));
  assert.ok(Math.abs(newYear(at("2027-01-01T00:00")) - 0) < 1);
});

test("seasons: palash in March, gulmohar in May, green in August", () => {
  assert.ok(season(at("2027-03-10T12:00")).share > 0.25 && season(at("2027-05-15T12:00")).share > 0.25);
  assert.equal(season(at("2026-12-24T12:00")).share, 0);
  const aug = season(at("2027-08-10T12:00")).leaf;
  assert.ok(aug[1] > aug[0]);
});
