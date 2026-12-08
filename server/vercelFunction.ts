/**
 * Vercel entry for POST /api/register. Bundled into api/register.js by
 * `npm run build:api` (self-contained, so the function needs no TypeScript
 * step on Vercel). Same handler, validation and messages as the local API.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { handleRegistration } from "./registrationHandler";

type VercelRequest = IncomingMessage & { body?: unknown };

const MAX_BYTES = 20_000;

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readJson(req: VercelRequest): Promise<unknown> {
  // Vercel pre-parses JSON bodies; plain Node servers (local tests) don't.
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BYTES) throw new RangeError("Payload too large");
  }
  return JSON.parse(raw);
}

export default async function handler(req: VercelRequest, res: ServerResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { message: "Use POST." });
  }
  let parsed: unknown;
  try {
    parsed = await readJson(req);
  } catch (err) {
    if (err instanceof RangeError) return send(res, 413, { message: "Registration is too large." });
    return send(res, 400, { message: "Request body must be valid JSON." });
  }
  try {
    const result = await handleRegistration(parsed);
    send(res, result.status, result.body);
  } catch (err) {
    console.error("[registration]", err);
    send(res, 500, { message: "Registration failed on the server. Try again in a moment." });
  }
}
