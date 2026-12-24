// Run: node --test "qa/*.test.ts"
// Indore's weather, hours and seasons as the home page reads them.
import { test } from "node:test";
import assert from "node:assert/strict";
import "./ts.ts";

const { hoursFrom, skyReport, visitorFrom } = await import("../server/sky.ts");
const { hazeOf, inWords, usual, weatherAt } = await import("../src/city/live/weather.ts");

const T0 = Date.UTC(2026, 11, 24, 12);
const step = (h: number, low: number, from = 90, rain?: number) => ({
  time: new Date(T0 + h * 3600000).toISOString(),
  data: { instant: { details: { air_temperature: 24 - h, relative_humidity: 44.6, cloud_area_fraction_low: low, cloud_area_fraction_medium: 17.2, cloud_area_fraction_high: 0, wind_speed: 1.44, wind_from_direction: from } }, ...(rain === undefined ? {} : { next_1_hours: { details: { precipitation_amount: rain } } }) },
});
const forecast = (...s: unknown[]) => ({ properties: { timeseries: s } });

test("a forecast becomes rows, and anything else is refused", () => {
  const rows = hoursFrom(forecast(step(0, 0), step(1, 50, 90, 0.4), step(90, 0)), T0);
  assert.equal(rows.length, 2); // 90 hours ahead is of no use
  assert.deepEqual(rows[1], [T0 / 1000 + 3600, 23, 45, 50, 17, 0, 0, 1.4, 90, 0.4]);
  assert.throws(() => hoursFrom({ error: "no" }, T0));
  assert.throws(() => hoursFrom(forecast({ time: "2026-12-24T12:00:00Z", data: { instant: { details: {} } } }), T0));
});

test("between two hours the weather glides, and wind turns the short way", () => {
  const rows = hoursFrom(forecast(step(0, 0, 350), step(1, 100, 20)), T0);
  const w = weatherAt(rows, T0 + 1800000)!;
  assert.equal(w.low, 0.5);
  assert.equal(w.temp, 23.5);
  assert.ok(Math.abs(w.from - 5) < 1e-6);
  assert.equal(weatherAt(rows, T0 + 7200000), null);
  assert.equal(weatherAt([], T0), null);
  assert.equal(weatherAt(rows, T0 - 3600000)!.low, 0);
});

test("one service failing leaves the others standing", async () => {
  const get = async (url: string) => {
    if (url.includes("met.no")) return new Response(JSON.stringify(forecast(step(0, 10))));
    if (url.includes("celestrak")) return new Response("busy", { status: 503 });
    throw new Error("unexpected");
  };
  const r = await skyReport(get, T0);
  assert.equal(r.hours.length, 1);
  assert.equal(r.station, null);
  assert.equal(r.lights, null);
  assert.deepEqual(await skyReport(async () => { throw new Error("offline"); }, T0), { hours: [], station: null, lights: null });
});

test("only the weather service is told who is asking", async () => {
  process.env.VITE_GOOGLE_SHEETS_ENDPOINT = "https://sheet.invalid/x";
  const told: Record<string, string | null> = {};
  await skyReport(async (url: string, init?: RequestInit) => {
    told[new URL(url).hostname] = new Headers(init?.headers).get("user-agent");
    return new Response("{}");
  }, T0);
  delete process.env.VITE_GOOGLE_SHEETS_ENDPOINT;
  assert.deepEqual(told, { "api.met.no": "www.yugmahack.xyz core@yugmahack.xyz", "celestrak.org": null, "sheet.invalid": null });
});

test("a visitor's city comes only from complete, sensible headers", () => {
  const h = { "x-vercel-ip-city": "S%C3%A3o%20Paulo", "x-vercel-ip-latitude": "-23.5475", "x-vercel-ip-longitude": "-46.6361" };
  assert.deepEqual(visitorFrom(h), { city: "São Paulo", lat: -23.5, lon: -46.6 });
  assert.equal(visitorFrom({}), null);
  assert.equal(visitorFrom({ ...h, "x-vercel-ip-latitude": "abc" }), null);
  assert.equal(visitorFrom({ ...h, "x-vercel-ip-city": "%E0%A4%A" }), null);
  assert.equal(visitorFrom({ ...h, "x-vercel-ip-latitude": undefined }), null);
});

test("usual weather: warm afternoons, wet August, plain words", () => {
  const at = (iso: string) => Date.parse(`${iso}+05:30`);
  assert.ok(usual(at("2027-01-15T15:00")).temp > usual(at("2027-01-15T04:00")).temp + 10);
  assert.ok(usual(at("2027-08-15T12:00")).low > 0.5 && usual(at("2027-02-12T12:00")).low < 0.05);
  const w = usual(at("2027-02-12T12:00"));
  assert.equal(inWords({ ...w, rain: 1 }, true), "rain");
  assert.equal(inWords({ ...w, high: 0 }, false), "clear night");
  assert.ok(hazeOf({ ...w, fog: 1 }) > hazeOf(w) + 2);
});
