/**
 * GET /api/sky: the weather over Indore hour by hour, the space station's orbit, and how many have registered
 * (only the number). Everything is fetched on the server and kept for hours, so visitors never talk to these services
 * themselves. Any part that can't be had is left out; the page then shows a usual day for the month.
 *
 * Weather: MET Norway, Locationforecast 2.0, CC BY 4.0 (credited on the page). Their terms ask every site to say who it is,
 * with a way to reach it (AGENT, sent to them only), and, outside the Nordics, not to ask again within three hours.
 * Orbit: CelesTrak.
 */
export const KEEP_SECONDS = 3 * 3600;
const WHERE = "lat=22.72&lon=75.86";
const AGENT = process.env.SKY_USER_AGENT || "www.yugmahack.xyz core@yugmahack.xyz";

type Get = (url: string, init?: RequestInit) => Promise<Response>;
const patient = (ms: number) => ({ signal: AbortSignal.timeout(ms) });

interface Step {
  time: string;
  data: { instant: { details: Record<string, number> }; next_1_hours?: { details?: { precipitation_amount?: number } }; next_6_hours?: { details?: { precipitation_amount?: number } } };
}
const round = (x: unknown, k = 10) => (typeof x === "number" && Number.isFinite(x) ? Math.round(x * k) / k : 0);

/** Rows as described in src/city/live/weather.ts. Throws if it isn't a forecast. */
export function hoursFrom(body: unknown, now: number): number[][] {
  const list = (body as { properties?: { timeseries?: Step[] } })?.properties?.timeseries;
  if (!Array.isArray(list) || !list.length) throw new Error("no forecast in the answer");
  return list
    .map((s) => {
      const d = s.data.instant.details;
      if (typeof d.air_temperature !== "number") throw new Error("no temperature in the answer");
      const rain = s.data.next_1_hours?.details?.precipitation_amount ?? (s.data.next_6_hours?.details?.precipitation_amount ?? 0) / 6;
      return [Date.parse(s.time) / 1000, round(d.air_temperature), round(d.relative_humidity, 1), round(d.cloud_area_fraction_low, 1), round(d.cloud_area_fraction_medium, 1), round(d.cloud_area_fraction_high, 1), round(d.fog_area_fraction, 1), round(d.wind_speed), round(d.wind_from_direction, 1), round(rain, 100)];
    })
    .filter((r) => r[0] * 1000 > now - 2 * 3600000 && r[0] * 1000 < now + 60 * 3600000);
}

async function weather(get: Get, now: number) {
  const r = await get(`https://api.met.no/weatherapi/locationforecast/2.0/complete?${WHERE}`, { headers: { "User-Agent": AGENT }, ...patient(6000) });
  if (!r.ok) throw new Error(`weather answered ${r.status}`);
  return hoursFrom(await r.json(), now);
}
async function orbit(get: Get): Promise<[string, string]> {
  const r = await get("https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE", patient(6000));
  if (!r.ok) throw new Error(`orbit answered ${r.status}`);
  const [, a, b] = (await r.text()).split(/\r?\n/).map((l) => l.trimEnd());
  if (!a?.startsWith("1 25544") || !b?.startsWith("2 25544")) throw new Error("no orbit in the answer");
  return [a, b];
}
/** Only a number ever leaves the sheet's script; see doGet in scripts/google-sheets-apps-script.gs. */
async function lights(get: Get): Promise<number | null> {
  const sheet = process.env.VITE_GOOGLE_SHEETS_ENDPOINT;
  if (!sheet || process.env.SKY_LIGHTS === "off") return null;
  const r = await get(`${sheet}?count=lights`, patient(6000));
  const n = r.ok ? ((await r.json().catch(() => null)) as { lights?: unknown } | null)?.lights : null;
  return typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : null;
}

export async function skyReport(get: Get = fetch, now = Date.now()) {
  const [w, o, l] = await Promise.allSettled([weather(get, now), orbit(get), lights(get)]);
  for (const x of [w, o, l]) if (x.status === "rejected") console.warn("[sky]", x.reason instanceof Error ? x.reason.message : x.reason);
  return { hours: w.status === "fulfilled" ? w.value : [], station: o.status === "fulfilled" ? o.value : null, lights: l.status === "fulfilled" ? l.value : null };
}

/** GET /api/visitor: the visitor's city, roughly, from what the network already knows. Nothing is stored or passed on. */
export function visitorFrom(headers: Record<string, string | string[] | undefined>) {
  const one = (k: string) => {
    const v = headers[k];
    return typeof v === "string" ? v : undefined;
  };
  let city = "";
  try {
    city = decodeURIComponent(one("x-vercel-ip-city") ?? "").trim();
  } catch {
    // a name we can't read is no name
  }
  const [lat, lon] = [Number(one("x-vercel-ip-latitude") ?? NaN), Number(one("x-vercel-ip-longitude") ?? NaN)];
  if (!city || city.length > 40 || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { city, lat: Math.round(lat * 10) / 10, lon: Math.round(lon * 10) / 10 };
}
