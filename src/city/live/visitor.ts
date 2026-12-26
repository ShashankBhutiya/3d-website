import { farFromIndore } from "./astro";

/** Where the visitor is, as roughly as the network knows it (their city). Asked once, kept nowhere. */
export interface Visitor {
  city: string;
  /** From Indore, in a straight line. */
  km: number;
  bearing: number;
}
let asking: Promise<Visitor | null> | null = null;

export function whereFrom(): Promise<Visitor | null> {
  return (asking ??= (async () => {
    try {
      // While developing: ?from=Pune,18.5,73.9
      const test = import.meta.env.DEV ? new URLSearchParams(location.search).get("from")?.split(",") : undefined;
      const r = test ? null : await fetch("/api/visitor", { signal: AbortSignal.timeout(6000) });
      const v = (test ? { city: test[0], lat: +test[1], lon: +test[2] } : r?.ok ? await r.json() : null) as { city?: unknown; lat?: unknown; lon?: unknown } | null;
      if (!v || typeof v.city !== "string" || !v.city || typeof v.lat !== "number" || typeof v.lon !== "number") return null;
      const far = farFromIndore(v.lat, v.lon);
      return { city: v.city, km: Math.round(far.km), bearing: far.az };
    } catch {
      return null;
    }
  })());
}
