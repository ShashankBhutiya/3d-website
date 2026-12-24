import type { Connect, Plugin } from "vite";
import { KEEP_SECONDS, skyReport, visitorFrom } from "./sky";

/** The last answer, kept as long as the live site's cache keeps it. */
let kept: { at: number; body: Awaited<ReturnType<typeof skyReport>> } | null = null;

const middleware: Connect.NextHandleFunction = async (req, res, next) => {
  const path = req.url?.split("?")[0];
  if (path !== "/api/sky" && path !== "/api/visitor") return next();
  let body: unknown;
  if (path === "/api/visitor") body = visitorFrom(req.headers);
  else {
    if (!kept || Date.now() - kept.at > (kept.body.hours.length ? KEEP_SECONDS : 600) * 1000) kept = { at: Date.now(), body: await skyReport() };
    body = kept.body;
  }
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
};

/** Answers /api/sky and /api/visitor in `vite` and `vite preview` as the live site does. */
export function skyApi(): Plugin {
  return {
    name: "yugma-sky-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
