// Build before/after contact sheets for the 11 shot pages and screenshot them with headless Chromium.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const ROOT = join(process.cwd(), "qa", "mobile-tone");
const OUT = join(ROOT, "sheets");
mkdirSync(OUT, { recursive: true });
const WIDTHS = [320, 375, 430];
const PAGES = [
  ["home", "Home / (city)"], ["meridian", "Meridian"], ["cyberverse", "Cyberverse"],
  ["digital-frontier", "Digital Frontier"], ["guidelines", "Guidelines"], ["travel", "Travel"],
  ["join", "Join"], ["criteria", "Criteria"], ["sponsor", "Sponsor"], ["contact", "Contact"],
  ["design-preview", "Design preview"],
];
const css = `
  * { box-sizing: border-box; }
  body { margin: 0; background: #111114; color: #f4f4f5; font-family: system-ui, "Segoe UI", sans-serif; padding: 28px 32px 36px; }
  h1 { margin: 0 0 4px; font-size: 22px; font-weight: 650; }
  p.sub { margin: 0 0 20px; color: #a1a1aa; font-size: 13px; }
  .row { display: grid; grid-template-columns: 74px repeat(3, 252px); gap: 14px; align-items: start; margin-bottom: 22px; }
  .tag { writing-mode: vertical-rl; transform: rotate(180deg); font-size: 13px; letter-spacing: .22em; text-transform: uppercase; font-weight: 700; padding-top: 4px; }
  .tag.before { color: #fca5a5; }
  .tag.after { color: #86efac; }
  figure { margin: 0; }
  figcaption { font-size: 12px; color: #a1a1aa; margin-bottom: 6px; text-align: center; }
  img { display: block; width: 252px; height: auto; border: 1px solid rgba(255,255,255,.16); border-radius: 8px; background: #000; }
`;
for (const [slug, title] of PAGES) {
  const row = (phase) => WIDTHS.map((w) => `<figure><figcaption>${w}px</figcaption><img src="../${phase}/${slug}-${w}.png" alt="${slug} ${phase} ${w}"></figure>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
    <h1>${title}</h1>
    <p class="sub">Before / after at 320, 375 and 430px wide (812px tall viewport).${slug === "digital-frontier" ? " Before 320/375 were rendered at 404px layout width because the page overflowed; that is fixed after." : ""}</p>
    <div class="row"><div class="tag before">Before</div>${row("before")}</div>
    <div class="row"><div class="tag after">After</div>${row("after")}</div>
  </body></html>`;
  writeFileSync(join(OUT, `${slug}.html`), html);
}

const profile = join(tmpdir(), `yugma-sheets-${Date.now()}`);
const chromeExe = `${process.env.LOCALAPPDATA}\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe`;
const port = 9336;
const chrome = spawn(chromeExe, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 80 && !target; i++) {
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch {}
  await sleep(150);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } };
const send = (method, params = {}) => { const id = ++seq; return new Promise((res, rej) => { pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); }); };
async function evaluate(expression) { const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result.value; }
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 900, deviceScaleFactor: 1, mobile: false });
for (const [slug] of PAGES) {
  await send("Page.navigate", { url: pathToFileURL(join(OUT, `${slug}.html`)).href });
  for (let i = 0; i < 60; i++) {
    const ok = await evaluate("document.readyState === 'complete' && [...document.images].every(i => i.complete && i.naturalWidth > 0)");
    if (ok) break;
    await sleep(120);
  }
  await sleep(150);
  const { cssContentSize } = await send("Page.getLayoutMetrics");
  const clip = { x: 0, y: 0, width: 1000, height: Math.ceil(cssContentSize.height), scale: 1 };
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip });
  writeFileSync(join(OUT, `${slug}.png`), Buffer.from(shot.data, "base64"));
  const jpg = await send("Page.captureScreenshot", { format: "jpeg", quality: 84, captureBeyondViewport: true, clip });
  writeFileSync(join(OUT, `${slug}.jpg`), Buffer.from(jpg.data, "base64"));
  console.log("sheet", slug, Math.ceil(cssContentSize.height));
}
ws.close(); chrome.kill();
await sleep(200);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
