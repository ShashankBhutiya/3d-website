/**
 * /partner-report: what each community partner has brought in and is owed. Behind a password
 * (PARTNER_REPORT_PASSWORD), with ?from= and ?to= dates and &format=csv for files.
 *
 * The sheet only says which payment orders to look at. Whether an order was paid, how many people it
 * covers, which partner it came from and what was refunded is asked of Cashfree every time, so nothing
 * typed into the sheet can earn a payout. If anything can't be checked there are no totals at all.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { cashfreeConfig, headers, ORDER_ID, PRICE_PER_MEMBER, sheetUrl } from "./cashfree.js";
import { currentSlug, PAYOUT_PER_PERSON } from "../src/shared/content/communityPartners.js";
import { isTestEntry, peopleOn, tally, toCsv } from "../server/partnerReport.js";

/** Vercel stops a function after 5 minutes. */
const TIME_LIMIT = 270_000;
const REFUND_MEMORY = 5 * 60_000;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** Paid orders never change; refunds can. Kept between visits while the function stays warm. */
const paidOrders = new Map();
const refundChecks = new Map();

function allowed(req) {
  const password = process.env.PARTNER_REPORT_PASSWORD || "";
  const [scheme, value = ""] = String(req.headers.authorization || "").split(" ");
  const given = scheme.toLowerCase() === "basic" ? Buffer.from(value, "base64").toString("utf8").replace(/^[^:]*:/, "") : "";
  const hash = (text) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(given), hash(password));
}

async function sheetRows() {
  const reportKey = process.env.SHARED_REPORT_KEY || process.env.SHEET_REPORT_KEY || "";
  const response = await fetch(sheetUrl(), {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ form: "PartnerReport", key: reportKey }),
    signal: AbortSignal.timeout(30_000),
  });
  const result = await response.json().catch(() => ({}));
  if (result.ok === true && Array.isArray(result.rows)) return result.rows;
  if (result.message === "Unknown form.") throw new Error("The Google Sheet still runs an older script. Paste in scripts/google-sheets-apps-script.gs and publish a new version.");
  if (result.message === "Not allowed.") throw new Error("The Google Sheet refused the key. REPORT_KEY in the sheet's Script properties must equal SHARED_REPORT_KEY in Vercel.");
  throw new Error("The Google Sheet did not answer. Try again in a minute.");
}

/** One row per payment order: before December 2026 an order could be saved twice. */
function byOrder(rows) {
  const orders = new Map();
  for (const row of rows) {
    const id = String(row.cashfreeOrderId ?? "");
    if (!ORDER_ID.test(id)) continue;
    const filled = Object.entries(row).filter(([, value]) => value !== "");
    orders.set(id, { ...orders.get(id), ...Object.fromEntries(filled) });
  }
  return [...orders.values()];
}

/** Asks Cashfree, waiting when it says to slow down. Null when it doesn't know the order. */
async function ask(path, until) {
  const config = cashfreeConfig();
  for (;;) {
    const response = await fetch(`${config.baseUrl}${path}`, { headers: headers(config), signal: AbortSignal.timeout(15_000) });
    if (response.ok) return response.json();
    if (response.status === 404) return null;
    const wait = (Number(response.headers.get("x-ratelimit-retry")) || 5) * 1000;
    if (response.status !== 429) throw new Error(`Cashfree answered ${response.status}, so the payments could not be checked. Try again in a minute.`);
    if (Date.now() + wait > until) throw new Error("There are too many payments to check in one go. Choose a shorter period, or reload to carry on where this stopped.");
    await sleep(wait);
  }
}

/** A few at a time, at most one a second each: people paying right now share Cashfree's limits with this. */
async function each(list, workers, work) {
  const queue = [...list];
  await Promise.all(Array.from({ length: workers }, async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const asked = await work(item);
      if (asked && queue.length) await sleep(1000);
    }
  }));
}

async function registrationsFor({ from, to }, until) {
  const rows = byOrder(await sheetRows()).map((row) => ({ row, people: peopleOn(row) }));
  // Partner registrations, and any other that may be the same person: the first payment gets the credit.
  const partnerKeys = new Set(rows.filter((r) => r.row.partner_ref).flatMap((r) => r.people.flat()));
  const relevant = rows.filter((r) => r.row.partner_ref || r.people.flat().some((key) => partnerKeys.has(key)));

  const found = [];
  const unmatched = [];
  await each(relevant, 4, async ({ row, people }) => {
    const id = row.cashfreeOrderId;
    const known = paidOrders.get(id);
    const order = known ?? (await ask(`/orders/${encodeURIComponent(id)}`, until));
    if (order?.order_status === "PAID") paidOrders.set(id, order);
    const partner = currentSlug(order?.order_tags?.partner_ref ?? "");
    if (row.partner_ref && partner !== currentSlug(row.partner_ref)) unmatched.push(id);
    if (order) {
      found.push({
        orderId: id,
        at: Date.parse(order.created_at),
        partner,
        paid: order.order_status === "PAID" && order.order_currency === "INR" && order.order_amount > 0,
        test: order.order_tags?.is_test === "yes" || isTestEntry(row),
        seats: Math.round(order.order_amount / PRICE_PER_MEMBER),
        refundedSeats: 0,
        people,
      });
    }
    return !known;
  });

  const uses = new Map();
  for (const key of found.flatMap((r) => r.people.flat())) uses.set(key, (uses.get(key) ?? 0) + 1);
  const matters = (r) => r.paid && !r.test && ((r.at >= from && r.at < to) || r.people.flat().some((key) => uses.get(key) > 1));
  await each(found.filter(matters), 2, async (r) => {
    let check = refundChecks.get(r.orderId);
    const known = check && Date.now() - check.at < REFUND_MEMORY;
    if (!known) {
      const refunds = (await ask(`/orders/${encodeURIComponent(r.orderId)}/refunds`, until)) ?? [];
      // Money on its way back counts as refunded already.
      const back = refunds.filter((x) => !["CANCELLED", "REJECTED", "FAILED"].includes(x.refund_status)).reduce((sum, x) => sum + Number(x.refund_amount || 0), 0);
      check = { at: Date.now(), back };
      refundChecks.set(r.orderId, check);
    }
    r.refundedSeats = Math.min(r.seats, Math.ceil(check.back / PRICE_PER_MEMBER));
    return !known;
  });
  return { registrations: found, unmatched };
}

/** Whole days in India, both included. */
function period(params) {
  const day = (name) => (/^\d{4}-\d{2}-\d{2}$/.test(params.get(name) ?? "") && !Number.isNaN(Date.parse(params.get(name))) ? params.get(name) : "");
  const [fromDay, toDay] = [day("from"), day("to")];
  return {
    fromDay,
    toDay,
    from: fromDay ? Date.parse(`${fromDay}T00:00:00+05:30`) : -Infinity,
    to: toDay ? Date.parse(`${toDay}T00:00:00+05:30`) + 86_400_000 : Infinity,
  };
}

const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

const pageTop = ({ fromDay, toDay }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Partner report · Yugma 1.0</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;600&display=swap">
<style>
:root { color-scheme: dark; --night: #06071a; --line: rgba(140,190,255,.16); --line-2: rgba(140,190,255,.32); --ink: #eaf1ff; --ink-2: rgba(234,241,255,.76); --dim: #8a95c8; --cyan: #3be8f7; --warm: #ff7a3c; }
* { box-sizing: border-box; }
body { margin: 0; padding: clamp(24px,5vw,64px) clamp(20px,4vw,64px); background: var(--night); color: var(--ink); font: 17px/1.55 Onest, system-ui, "Segoe UI", sans-serif; }
main { max-width: 1040px; margin: 0 auto; }
h1 { margin: 0 0 8px; font: 400 clamp(30px,4vw,48px)/1.1 "Dela Gothic One", "Arial Black", sans-serif; }
p { max-width: 68ch; margin: 0 0 16px; color: var(--ink-2); }
form { display: flex; flex-wrap: wrap; align-items: end; gap: 16px; margin: 32px 0; }
label { display: grid; gap: 6px; font-size: 14px; color: var(--dim); }
input, button { min-height: 44px; padding: 0 14px; border: 1px solid var(--line-2); background: transparent; color: var(--ink); font: inherit; font-size: 16px; }
button { border-color: var(--warm); background: var(--warm); color: #1c0a02; font-weight: 600; cursor: pointer; }
a { color: var(--cyan); }
a:focus-visible, input:focus-visible, button:focus-visible { outline: 2px solid var(--cyan); outline-offset: 2px; }
.scroll { overflow-x: auto; border: 1px solid var(--line); }
table { width: 100%; min-width: 760px; border-collapse: collapse; }
th, td { padding: 14px 16px; border-bottom: 1px solid var(--line); text-align: right; font-variant-numeric: tabular-nums; }
th { font-size: 14px; font-weight: 400; color: var(--dim); vertical-align: bottom; }
th:first-child, td:first-child { text-align: left; }
tbody tr:last-child td { border-bottom: 0; }
td.due { font-weight: 600; color: var(--warm); }
small { display: block; font-size: 14px; color: var(--dim); }
.files { margin: 20px 0 40px; }
@media (max-width: 760px) {
  table { min-width: 0; }
  thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  tr { display: block; padding: 8px 0; border-bottom: 1px solid var(--line); }
  tbody tr:last-child { border-bottom: 0; }
  td { display: flex; justify-content: space-between; gap: 16px; padding: 8px 16px; border: 0; }
  td:first-child { display: block; }
  td[data-label]::before { content: attr(data-label); font-size: 14px; font-weight: 400; color: var(--dim); }
}
.alert { padding: 16px; border: 1px solid var(--warm); color: var(--ink); }
h2 { margin: 40px 0 12px; font-size: 20px; }
li { max-width: 68ch; margin: 0 0 8px; color: var(--ink-2); }
</style>
</head>
<body>
<main>
<h1>Partner report</h1>
<p>People who registered through a community partner's link, checked with Cashfree just now.</p>
<form method="get" action="/partner-report">
<label>Registered from <input type="date" name="from" value="${fromDay}"></label>
<label>Registered until <input type="date" name="to" value="${toDay}"></label>
<button type="submit">Show</button>
</form>
<p id="wait" role="status">Checking payments with Cashfree. With many payments this can take a few minutes.</p>
`;

function pageResult(rows, unmatched, { fromDay, toDay }) {
  const csv = (partner) => `/partner-report?${new URLSearchParams({ ...(fromDay && { from: fromDay }), ...(toDay && { to: toDay }), ...(partner && { partner }), format: "csv" })}`;
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const left = (r) => [r.duplicates && plural(r.duplicates, "duplicate"), r.tests && plural(r.tests, "test")].filter(Boolean).join(", ");
  return `<style>#wait { display: none; }</style>
<div class="scroll" tabindex="0" role="region" aria-label="Totals per partner">
<table>
<thead><tr><th scope="col">Partner</th><th scope="col">Total registrations</th><th scope="col">Paid</th><th scope="col">Refunded</th><th scope="col">Net paid</th><th scope="col">Amount due at ${rupees(PAYOUT_PER_PERSON)} each</th></tr></thead>
<tbody>
${rows
    .map((r) => `<tr><td>${esc(r.name)}<small>/${esc(r.slug)} · <a href="${esc(csv(r.slug))}">CSV for this partner</a>${left(r) ? ` · not counted: ${left(r)}` : ""}</small></td><td data-label="Total registrations">${r.registrations}</td><td data-label="Paid">${r.paid}</td><td data-label="Refunded">${r.refunded}</td><td data-label="Net paid">${r.netPaid}</td><td data-label="Amount due at ${rupees(PAYOUT_PER_PERSON)} each" class="due">${rupees(r.due)}</td></tr>`)
    .join("\n")}
</tbody>
</table>
</div>
<p class="files"><a href="${esc(csv(""))}">Download all partners as CSV</a><small>The files hold totals only: no names, phones or emails.</small></p>
${unmatched.length ? `<p class="alert">${plural(unmatched.length, "row")} in the sheet named a partner that the payment at Cashfree doesn't, so the partner gets nothing for ${unmatched.length === 1 ? "it" : "them"}: ${esc(unmatched.slice(0, 20).join(", "))}${unmatched.length > 20 ? "…" : ""}</p>` : ""}
<h2>What is counted</h2>
<ul>
<li>People, not forms. A team of three on one payment is three people. Total registrations includes people who never finished paying.</li>
<li>Each person once, matched by email, phone, LinkedIn or GitHub. If someone paid twice, their first payment decides which partner is credited, if any.</li>
<li>Net paid is what Cashfree confirms as paid, minus refunds, including refunds on their way.</li>
<li>Tests are left out. To mark an entry yourself, write yes (or no) in an isTest column of the Participant sheet.</li>
<li>Dates are the day of registration, in Indian time. A later refund lowers the total for that day.</li>
</ul>
</main>
</body>
</html>
`;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  const plain = (status, text) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end(text);
  };
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return plain(405, "Use GET.");
  }
  if ((process.env.PARTNER_REPORT_PASSWORD || "").length < 12) return plain(503, "The partner report is switched off: set PARTNER_REPORT_PASSWORD (12 characters or more) in Vercel and redeploy.");
  if (!allowed(req)) {
    if (req.headers.authorization) await sleep(1000);
    res.setHeader("WWW-Authenticate", 'Basic realm="Yugma partner report", charset="UTF-8"');
    return plain(401, "Sign in to see the partner report.");
  }

  const params = new URL(req.url || "/", "http://localhost").searchParams;
  const dates = period(params);
  const report = async () => {
    const { registrations, unmatched } = await registrationsFor(dates, Date.now() + TIME_LIMIT);
    return { rows: tally(registrations, dates), unmatched };
  };

  if (params.get("format") === "csv") {
    try {
      const only = params.get("partner");
      const rows = (await report()).rows.filter((r) => !only || r.slug === only);
      const name = ["yugma", only && rows.length ? rows[0].slug : "partners", dates.fromDay, dates.toDay && `to-${dates.toDay}`].filter(Boolean).join("-");
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${name.replace(/[^a-z0-9-]/gi, "")}.csv"`);
      return res.end(toCsv(rows, { from: dates.fromDay, to: dates.toDay }));
    } catch (error) {
      console.error("[partner-report]", error);
      return plain(503, `No file: ${error.message}`);
    }
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  // The top of the page goes out first, so there is something to read while the payments are checked.
  res.write(pageTop(dates));
  try {
    const { rows, unmatched } = await report();
    return res.end(pageResult(rows, unmatched, dates));
  } catch (error) {
    console.error("[partner-report]", error);
    return res.end(`<style>#wait { display: none; }</style>\n<p class="alert" role="alert">No totals: ${esc(error.message)}</p>\n</main></body></html>\n`);
  }
}
