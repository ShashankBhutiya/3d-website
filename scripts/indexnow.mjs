/**
 * Tell IndexNow search engines (Bing, Yandex, Seznam, Naver…) that the site's pages changed,
 * so they recrawl now instead of eventually. Bing's index feeds ChatGPT search and Copilot.
 *
 *   npm run build && npx vercel deploy --prod   # the key file must be live first
 *   npm run indexnow                            # submits every URL in dist/sitemap.xml
 *
 * The key is public by design: it's the file public/<key>.txt, which proves we own the host.
 */
import { readFileSync, readdirSync } from "node:fs";

const KEY = readdirSync("public").find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, 32);
if (!KEY) throw new Error("No IndexNow key file (public/<32 hex>.txt) found.");

const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const host = new URL(urlList[0]).host;

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: `https://${host}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: HTTP ${res.status} for ${urlList.length} URLs on ${host}`);
if (res.status >= 400) {
  console.log(await res.text());
  process.exit(1);
}
