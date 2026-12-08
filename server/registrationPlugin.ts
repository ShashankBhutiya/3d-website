import type { Plugin, Connect } from "vite";
import type { ServerResponse } from "node:http";
import { handleRegistration } from "./registrationHandler";

function readBody(req: Connect.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 20_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const send = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
};

const middleware: Connect.NextHandleFunction = async (req, res, next) => {
  if (req.url?.split("?")[0] !== "/api/register") return next();
  if (req.method !== "POST") return send(res, 405, { message: "Use POST." });
  try {
    const raw = await readBody(req);
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return send(res, 400, { message: "Request body must be valid JSON." });
    }
    const result = await handleRegistration(parsed);
    send(res, result.status, result.body);
  } catch (err) {
    console.error("[registration]", err);
    send(res, 500, { message: "Registration failed on the server. Try again in a moment." });
  }
};

/** Mounts POST /api/register on both `vite` (dev) and `vite preview`. */
export function registrationApi(): Plugin {
  return {
    name: "meridian-registration-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
