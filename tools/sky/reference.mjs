// Turns downloads from NASA's JPL Horizons into qa/data/horizons.json (every 13th line keeps it small).
// node tools/sky/reference.mjs <folder with h10.csv, h301.csv …>
import { readFileSync, writeFileSync } from "node:fs";
const dir = process.argv[2];
const rows = (id, step) =>
  readFileSync(`${dir}/h${id}.csv`, "utf8").trim().split(/\r?\n/).filter((_, i) => i % step === 0).map((l) => {
    const c = l.split(",").map((x) => x.trim());
    return [Date.parse(`${c[0].replace(/-/g, " ")} UTC`) / 60000, +c[3], +c[4], +c[5] || null, +c[7] || null];
  });
const names = { sun: 10, moon: 301, Mercury: 199, Venus: 299, Mars: 499, Jupiter: 599, Saturn: 699 };
const out = Object.fromEntries(Object.entries(names).map(([k, id]) => [k, rows(id, 13)]));
out.station = rows("iss", 9);
out.tle = ["1 25544U 98067A   26357.96178094  .00004904  00000+0  93929-4 0  9999", "2 25544  51.6328  80.8067 0006726 160.5949 199.5297 15.49970573601178"];
writeFileSync("qa/data/horizons.json", JSON.stringify(out).replaceAll("],[", "],\n["));
