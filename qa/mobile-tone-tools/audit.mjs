// Temporary headless-Chromium audit for the mobile tone pass.
// Usage: node qa/mobile-tone-tools/audit.mjs [route-slug ...]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const BASE = process.env.SHOT_BASE || "http://localhost:4175";
const ONLY = process.argv.slice(2);
const OUT = join(process.cwd(), "qa", "mobile-tone", "audit.json");
const WIDTHS = [320, 375, 430];
const HEIGHT = 812;

const PAGES = [
  { slug: "home", path: "/", wait: "#participant-fullName", settle: 1400, loader: true },
  { slug: "meridian", path: "/meridian", wait: ".mx h1", settle: 1400 },
  { slug: "cyberverse", path: "/cyberverse", wait: ".cv h1", settle: 1400 },
  { slug: "digital-frontier", path: "/digital-frontier", wait: ".df-loader.is-done", settle: 2200 },
  { slug: "guidelines", path: "/guidelines", wait: "h1", settle: 700 },
  { slug: "code-of-conduct", path: "/code-of-conduct", wait: "h1", settle: 700 },
  { slug: "travel", path: "/travel", wait: "h1", settle: 700 },
  { slug: "join", path: "/join", wait: "h1", settle: 700 },
  { slug: "criteria", path: "/criteria", wait: "h1", settle: 700 },
  { slug: "sponsor", path: "/sponsor", wait: "h1", settle: 700 },
  { slug: "contact", path: "/contact", wait: "h1", settle: 700 },
  { slug: "terms", path: "/terms", wait: "h1", settle: 700 },
  { slug: "privacy", path: "/privacy", wait: "h1", settle: 700 },
  { slug: "refunds", path: "/refunds", wait: "h1", settle: 700 },
  { slug: "shipping", path: "/shipping", wait: "h1", settle: 700 },
  { slug: "design-preview", path: "/design-preview", wait: ".dp-card", settle: 900 },
].filter((p) => !ONLY.length || ONLY.includes(p.slug));

const profile = join(tmpdir(), `yugma-audit-${Date.now()}`);
const chromeExe = `${process.env.LOCALAPPDATA}\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe`;
const port = 9334;
const chrome = spawn(chromeExe, [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars",
  "--force-device-scale-factor=1", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
  "--autoplay-policy=no-user-gesture-required", "about:blank",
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
  return new Promise((res, rej) => { pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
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

const PROBE = `(() => {
  const W = innerWidth, H = innerHeight;
  const vis = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const rect = (el) => { const r = el.getBoundingClientRect(); return { t: Math.round(r.top + scrollY), b: Math.round(r.bottom + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
  const name = (el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).slice(0, 3).join('.') : '');
  const out = { iw: W, ih: H, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight };
  out.bodyFont = getComputedStyle(document.body).fontSize;
  const root = document.querySelector('.cy, .mx, .cv, .df, .dp');
  out.rootFont = root ? getComputedStyle(root).fontSize : null;

  // Horizontal overflow offenders
  const over = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 || r.left < -1) {
      if (r.width > W + 1 || r.right > W + 1) over.push({ el: name(el), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) });
    }
    if (over.length > 40) break;
  }
  out.overflow = over.slice(0, 8);

  // Nav
  const nav = document.querySelector('.cy-nav, .mx-nav, .cv-nav, .df-nav');
  out.nav = nav ? Math.round(nav.getBoundingClientRect().height) : null;

  // Hero + CTA
  const hero = document.querySelector('.cy-hero, .mx-hero, .cv-hero, .df-hero');
  if (hero) {
    const hr = rect(hero);
    out.hero = { h: hr.h, top: hr.t, bottom: hr.b };
    const cta = [...hero.querySelectorAll('.lk, .fm-submit, button')].find((b) => vis(b) && /register|claim|reserve/i.test(b.textContent || ''));
    out.heroCta = cta ? { text: (cta.textContent || '').trim().slice(0, 24), ...rect(cta), visibleFirst: rect(cta).b <= H } : null;
  }

  // Headings and largest text
  const fonts = [];
  for (const el of document.querySelectorAll('h1,h2,h3,h4')) {
    if (!vis(el)) continue;
    const cs = getComputedStyle(el);
    fonts.push({ el: name(el), fs: cs.fontSize, lh: cs.lineHeight, txt: (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 28) });
  }
  out.headings = fonts.slice(0, 18);
  const big = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el) || el.closest('[aria-hidden="true"]')) continue;
    if (el.children.length > 0 && !['P','SPAN','STRONG','H1','H2','H3','H4','DT','DD','LI','A','BUTTON','DIV'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    if (fs >= 26 && !el.closest('.sr-only')) {
      // skip if child also reports
      if ([...el.children].some((c) => parseFloat(getComputedStyle(c).fontSize) >= fs)) continue;
      big.push({ el: name(el), fs: cs.fontSize, txt: (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 30) });
    }
  }
  big.sort((a, b) => parseFloat(b.fs) - parseFloat(a.fs));
  out.bigText = big.slice(0, 14);

  // Controls
  const lk = [...document.querySelectorAll('.lk')].filter(vis).slice(0, 4).map((b) => Math.round(b.getBoundingClientRect().height));
  out.lkHeights = lk;
  const inp = document.querySelector('.fm-control, .df-input');
  if (inp) { const cs = getComputedStyle(inp); out.input = { h: Math.round(inp.getBoundingClientRect().height), fs: cs.fontSize }; }
  const inInput = document.querySelector('.fm-input, .df-input');
  if (inInput) out.inputText = getComputedStyle(inInput).fontSize;
  const lbl = document.querySelector('.fm-label, .df-field__label');
  if (lbl) out.label = getComputedStyle(lbl).fontSize;
  out.inputsAll = [...document.querySelectorAll('.fm-control, .df-input, .fm-chip__fill')].filter(vis).slice(0, 6).map((el) => Math.round(el.getBoundingClientRect().height));

  // Cards/padding samples
  const panels = [...document.querySelectorAll('.cy-panel, .cy-person, .cy-eval__card, .mx-why__frame, .cv-stat, .cv-track, .cv-prize, .cv-judge, .df-day, .df-awards li, .df-judge, .dp-card, .dp-feature, .cy-policy-card, .cy-partner-card__link, .m-accordion')].filter(vis);
  out.panels = panels.slice(0, 5).map((el) => ({ el: name(el), pad: getComputedStyle(el).paddingTop, h: Math.round(el.getBoundingClientRect().height), minH: getComputedStyle(el).minHeight }));

  // Organizer cards
  const org = [...document.querySelectorAll('.cy-organizer-card')].filter(vis);
  out.organizers = org.slice(0, 2).map((el) => {
    const r = el.getBoundingClientRect(); const ph = el.querySelector('.cy-person__frame');
    return { w: Math.round(r.width), h: Math.round(r.height), photo: ph ? { ...rect(ph), sideBySide: ph ? Math.abs(rect(ph).t - rect(el).t) < r.height && rect(ph).r < r.right - 40 : false } : null };
  });

  // Accordions
  out.accordions = { m: document.querySelectorAll('.m-accordion').length, mOpen: document.querySelectorAll('.m-accordion [aria-expanded="true"]').length, openAll: [...document.querySelectorAll('[aria-expanded="true"]')].filter(vis).length, faqQ: [...document.querySelectorAll('.cy-accordion__item button, .mx-faq__item button, .cv-faq__item button, .df-faq__item button')].filter(vis).length };

  // Tap targets under 44
  const small = [];
  for (const el of document.querySelectorAll('a, button, [role="button"], input, select, textarea, label.fm-chip')) {
    if (!vis(el) || el.closest('[hidden]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 44 || r.height < 44) {
      // skip things inside sr-only or hidden panels, and inline text links in paragraphs
      if (el.tagName === 'A' && el.closest('p')) continue;
      small.push({ el: name(el), w: Math.round(r.width), h: Math.round(r.height), txt: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 22) });
    }
  }
  out.smallTargets = small.slice(0, 8);
  out.smallCount = small.length;

  // Sections that are still very tall / full height (not the footer or hero)
  const tall = [];
  for (const el of document.querySelectorAll('section, .mx-why, .cv-manifesto')) {
    if (!vis(el) || el.matches('.cy-hero, .mx-hero, .cv-hero, .df-hero')) continue;
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.height > H * 1.15 || cs.minHeight === '100vh' || cs.minHeight === '100svh') {
      tall.push({ el: name(el), h: Math.round(r.height), minH: cs.minHeight });
    }
  }
  out.tallSections = tall.slice(0, 8);

  // Running long/infinite animations
  const anims = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el)) continue;
    for (const a of el.getAnimations()) {
      if (a.playState !== 'running') continue;
      const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : {};
      const dur = typeof t.duration === 'number' ? t.duration : 0;
      if (t.iterations === Infinity || dur > 260) anims.push({ el: name(el), dur: Math.round(dur), iter: t.iterations === Infinity ? 'inf' : t.iterations });
    }
    if (anims.length > 12) break;
  }
  out.longAnims = anims.slice(0, 10);

  // Glitch pseudo / text-shadow on non-aria-hidden headings
  const glitch = [...document.querySelectorAll('.cv-glitch, .df-hero__line, .mx-hero__name, .cy-person-dialog h2, .cy-why__title')].filter(vis).map((el) => {
    const cs = getComputedStyle(el); const b = getComputedStyle(el, '::before'); const a = getComputedStyle(el, '::after');
    return { el: name(el), shadow: cs.textShadow, before: b.display, after: a.display };
  });
  out.glitch = glitch.slice(0, 5);

  // Font sizes still above targets: sample visible text elements
  const tooBig = { h1: [], h2: [], h3: [], p: [], label: [] };
  for (const el of document.querySelectorAll('h1,h2,h3')) {
    if (!vis(el) || el.closest('.sr-only')) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    const tag = el.tagName.toLowerCase();
    const lim = tag === 'h1' ? 32.1 : tag === 'h2' ? 24.1 : 18.5;
    if (fs > lim) tooBig[tag].push({ el: name(el), fs: getComputedStyle(el).fontSize });
  }
  out.tooBigHeadings = tooBig;

  return JSON.stringify(out);
})()`;

await send("Page.enable");
await send("Runtime.enable");
mkdirSync(join(process.cwd(), "qa", "mobile-tone"), { recursive: true });
const results = [];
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
    await sleep(100);
    const data = JSON.parse(await evaluate(PROBE));
    data.slug = page.slug; data.width = width;
    results.push(data);
    const flags = [];
    if (data.iw !== width) flags.push(`IW=${data.iw}`);
    if (data.sw > data.iw) flags.push(`SW=${data.sw}`);
    if (data.nav !== 56 && data.nav !== null) flags.push(`nav=${data.nav}`);
    if (data.heroCta && !data.heroCta.visibleFirst) flags.push(`ctaBottom=${data.heroCta.b}`);
    const tb = data.tooBigHeadings;
    const tooMany = tb.h1.length + tb.h2.length + tb.h3.length;
    if (tooMany) flags.push(`bigH=${tooMany}`);
    if (data.smallCount) flags.push(`smallTap=${data.smallCount}`);
    if (data.longAnims.length) flags.push(`longAnim=${data.longAnims.length}`);
    if (data.tallSections.length) flags.push(`tall=${data.tallSections.length}`);
    if (data.lkHeights.some((h) => h !== 46 && h !== 44)) flags.push(`lk=${data.lkHeights.join('/')}`);
    console.log(`${String(width).padEnd(3)} ${page.slug.padEnd(16)} iw=${data.iw} sw=${data.sw} sh=${data.sh} nav=${data.nav} root=${data.rootFont} hero=${data.hero ? data.hero.h : '-'} cta=${data.heroCta ? data.heroCta.b : '-'} ${flags.length ? '| ' + flags.join(' ') : '| OK'}`);
    if (flags.length) {
      if (tb.h1.length || tb.h2.length || tb.h3.length) console.log("    bigH:", JSON.stringify({ h1: tb.h1, h2: tb.h2, h3: tb.h3 }).slice(0, 700));
      if (data.overflow.length) console.log("    overflow:", JSON.stringify(data.overflow).slice(0, 500));
      if (data.smallTargets.length) console.log("    smallTargets(", data.smallCount, "):", JSON.stringify(data.smallTargets).slice(0, 600));
      if (data.longAnims.length) console.log("    longAnims:", JSON.stringify(data.longAnims).slice(0, 500));
      if (data.tallSections.length) console.log("    tall:", JSON.stringify(data.tallSections).slice(0, 400));
      if (data.lkHeights.length) console.log("    lk:", data.lkHeights.join('/'), "inputs:", JSON.stringify(data.inputsAll));
    }
  }
}
writeFileSync(OUT, JSON.stringify(results, null, 1));
ws.close();
chrome.kill();
await sleep(300);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
