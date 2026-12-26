/** Vercel entry for GET /api/sky and /api/visitor. Bundled by `npm run build:api`. */
import type { IncomingMessage, ServerResponse } from "node:http";
import { KEEP_SECONDS, skyReport, visitorFrom } from "./sky";

const send = (res: ServerResponse, status: number, body: unknown, cache: string) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
};

export async function sky(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") return send(res, 405, { message: "Use GET." }, "no-store");
  const report = await skyReport();
  // Missing weather is asked for again soon; a full answer is good for hours.
  const keep = report.hours.length ? KEEP_SECONDS : 600;
  send(res, 200, report, `public, max-age=300, s-maxage=${keep}, stale-while-revalidate=${keep}`);
}
export function visitor(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") return send(res, 405, { message: "Use GET." }, "no-store");
  send(res, 200, visitorFrom(req.headers), "private, no-store");
}
