// Temporary headless-Chromium screenshot + audit helper for the mobile tone pass.
// Usage: node qa/mobile-tone-tools/shot.mjs <before|after> [route-slug ...]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const BASE = process.env.SHOT_BASE || "http://localhost:4175";
const PHASE = process.argv[2] || "before";
const ONLY = process.argv.slice(3);
const OUT = join(process.cwd(), "qa", "mobile-tone", PHASE);
const WIDTHS = [320, 375, 430];
const HEIGHT = 812;

const PAGES = [
  { slug: "home", path: "/", wait: "#participant-fullName", settle: 1400, shot: true, loader: true },
  { slug: "meridian", path: "/meridian", wait: ".mx h1", settle: 2200, shot: true },
  { slug: "cyberverse", path: "/cyberverse", wait: ".cv h1", settle: 2200, shot: true },
  { slug: "digital-frontier", path: "/digital-frontier", wait: ".df-loader.is-done", settle: 4200, shot: true },
  { slug: "guidelines", path: "/guidelines", wait: "h1", settle: 900, shot: true },
  { slug: "code-of-conduct", path: "/code-of-conduct", wait: "h1", settle: 900, shot: false },
  { slug: "travel", path: "/travel", wait: "h1", settle: 900, shot: true },
  { slug: "join", path: "/join", wait: "h1", settle: 900, shot: true },
  { slug: "criteria", path: "/criteria", wait: "h1", settle: 900, shot: true },
  { slug: "sponsor", path: "/sponsor", wait: "h1", settle: 900, shot: true },
  { slug: "contact", path: "/contact", wait: "h1", settle: 900, shot: true },
  { slug: "terms", path: "/terms", wait: "h1", settle: 900, shot: false },
  { slug: "privacy", path: "/privacy", wait: "h1", settle: 900, shot: false },
  { slug: "refunds", path: "/refunds", wait: "h1", settle: 900, shot: false },
  { slug: "shipping", path: "/shipping", wait: "h1", settle: 900, shot: false },
  { slug: "design-preview", path: "/design-preview", wait: ".dp-card", settle: 900, shot: true },
].filter((p) => !ONLY.length || ONLY.includes(p.slug));

const profile = join(tmpdir(), `yugma-cdp-${Date.now()}`);
const chromeExe = `${process.env.LOCALAPPDATA}\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe`;
const port = 9333;
const chrome = spawn(chromeExe, [
  "--headless=new",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-extensions",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "--use-angle=swiftshader",
  "--enable-unsafe-swiftshader",
  "--autoplay-policy=no-user-gesture-required",
  "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getTarget() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page;
    } catch {}
    await sleep(150);
  }
  throw new Error("Chrome did not start");
}

const target = await getTarget();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
  }
};
function send(method, params = {}) {
  const id = ++seq;
  return new Promise((res, rej) => {
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " " + (r.exceptionDetails.exception?.description || ""));
  return r.result.value;
}
async function waitFor(expr, timeoutMs = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try { if (await evaluate(expr)) return true; } catch {}
    await sleep(120);
  }
  return false;
}

await send("Page.enable");
await send("Runtime.enable");
mkdirSync(OUT, { recursive: true });

for (const width of WIDTHS) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: HEIGHT, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: HEIGHT });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  for (const page of PAGES) {
    await send("Page.navigate", { url: BASE + page.path });
    await waitFor("document.readyState === 'complete'", 15000);
    await waitFor(`!!document.querySelector(${JSON.stringify(page.wait)})`, 15000);
    if (page.loader) await waitFor("!document.querySelector('.zl')", 20000);
    await sleep(page.settle);
    await evaluate("window.scrollTo(0, 0)");
    await sleep(120);
    const info = await evaluate(`JSON.stringify({ iw: innerWidth, ih: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, url: location.pathname })`);
    console.log(PHASE, width, page.slug, info);
    if (page.shot) {
      const file = join(OUT, `${page.slug}-${width}.png`);
      if (existsSync(file)) rmSync(file);
      const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
      writeFileSync(file, Buffer.from(shot.data, "base64"));
    }
  }
}

ws.close();
chrome.kill();
await sleep(300);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
