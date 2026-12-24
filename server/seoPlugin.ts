import type { Plugin, ResolvedConfig } from "vite";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  criteriaHead,
  criteriaMd,
  criteriaPrerenderHtml,
  guidelinesHead,
  guidelinesMd,
  guidelinesPrerenderHtml,
  homeHead,
  homeMd,
  joinHead,
  joinMd,
  joinPrerenderHtml,
  llmsFullTxt,
  llmsTxt,
  MD,
  policyHead,
  policyPrerenderHtml,
  prerenderHtml,
  robotsTxt,
  sitemapXml,
  sponsorHead,
  sponsorMd,
  sponsorPrerenderHtml,
  travelHead,
  travelMd,
  travelPrerenderHtml,
} from "../src/shared/content/seo";
import { policies } from "../src/shared/content/policies";
import { criteriaPage, guidelinesPage, joinPage, sponsorPage, travelPage } from "../src/shared/content/site";

const HEAD = ["<!--seo:head-->", "<!--/seo:head-->"] as const;
const BODY = ["<!--seo:prerender-->", "<!--/seo:prerender-->"] as const;
const between = ([open, close]: readonly [string, string], html: string, inner: string) =>
  html.replace(new RegExp(`${open}[\\s\\S]*?${close}`), `${open}${inner}${close}`);

/**
 * Injects SEO <head> tags, JSON-LD and the crawler-readable HTML twin into index.html,
 * writes one HTML file per extra indexable page (guidelines.html, served by a rewrite in
 * vercel.json), and emits robots.txt, sitemap.xml and llms.txt. All generated from the
 * content files at build time, so a rebuild is the only step after details change.
 */
export function seo(): Plugin {
  const buildDate = new Date();
  let config: ResolvedConfig;
  const files: Record<string, { type: string; body: () => string }> = {
    "robots.txt": { type: "text/plain; charset=utf-8", body: robotsTxt },
    "sitemap.xml": { type: "application/xml; charset=utf-8", body: () => sitemapXml(buildDate) },
    "llms.txt": { type: "text/plain; charset=utf-8", body: () => llmsTxt(buildDate) },
    "llms-full.txt": { type: "text/plain; charset=utf-8", body: () => llmsFullTxt(buildDate) },
    // Markdown twins of the indexable pages (llmstxt.org convention), linked from each page's <head>.
    [MD.home.slice(1)]: { type: "text/markdown; charset=utf-8", body: () => homeMd(buildDate) },
    [MD.join.slice(1)]: { type: "text/markdown; charset=utf-8", body: joinMd },
    [MD.travel.slice(1)]: { type: "text/markdown; charset=utf-8", body: travelMd },
    [MD.guidelines.slice(1)]: { type: "text/markdown; charset=utf-8", body: guidelinesMd },
    [MD.criteria.slice(1)]: { type: "text/markdown; charset=utf-8", body: criteriaMd },
    [MD.sponsor.slice(1)]: { type: "text/markdown; charset=utf-8", body: sponsorMd },
  };

  return {
    name: "yugma-seo",
    configResolved(c) {
      config = c;
    },
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html
          .replace(HEAD[0], `${HEAD[0]}\n    ${homeHead(buildDate)}\n    ${HEAD[1]}`)
          .replace(BODY[0], `${BODY[0]}${prerenderHtml(buildDate)}${BODY[1]}`);
      },
    },
    generateBundle() {
      for (const [fileName, f] of Object.entries(files)) {
        this.emitFile({ type: "asset", fileName, source: f.body() });
      }
    },
    closeBundle() {
      if (config.command !== "build") return;
      // Same built shell (scripts, styles), page-specific head and static content.
      const outDir = resolve(config.root, config.build.outDir);
      const shell = readFileSync(resolve(outDir, "index.html"), "utf8");
      let page = between(HEAD, shell, `\n    ${guidelinesHead()}\n    `);
      page = between(BODY, page, guidelinesPrerenderHtml());
      writeFileSync(resolve(outDir, guidelinesPage.file), page);
      writeFileSync(resolve(outDir, travelPage.file), between(BODY, between(HEAD, shell, `\n    ${travelHead()}\n    `), travelPrerenderHtml()));
      writeFileSync(resolve(outDir, joinPage.file), between(BODY, between(HEAD, shell, `\n    ${joinHead()}\n    `), joinPrerenderHtml()));
      writeFileSync(resolve(outDir, criteriaPage.file), between(BODY, between(HEAD, shell, `\n    ${criteriaHead()}\n    `), criteriaPrerenderHtml()));
      writeFileSync(resolve(outDir, sponsorPage.file), between(BODY, between(HEAD, shell, `\n    ${sponsorHead()}\n    `), sponsorPrerenderHtml()));
      // Policy pages (terms.html, privacy.html, …), each served at its clean URL by vercel.json.
      for (const p of policies) {
        const html = between(BODY, between(HEAD, shell, `\n    ${policyHead(p)}\n    `), policyPrerenderHtml(p));
        writeFileSync(resolve(outDir, p.file), html);
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const f = files[(req.url ?? "").replace(/^\//, "").split("?")[0]];
        if (!f) return next();
        res.setHeader("Content-Type", f.type);
        res.end(f.body());
      });
    },
  };
}
