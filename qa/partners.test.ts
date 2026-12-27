// Community partners: the config, the 30-day cookie, and who a partner is paid for.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { communityPartners, currentSlug, partnerFor } from "../src/shared/content/communityPartners.js";
import { identity, isTestEntry, peopleOn, tally, toCsv } from "../server/partnerReport.js";
import remember from "../api/partner-ref.js";
import report from "../api/partner-report.js";

const DAY = 86_400_000;
const T0 = Date.parse("2027-01-05T12:00:00+05:30");
let n = 0;
const reg = (over: object = {}) => ({ orderId: `yugma_${++n}`, at: T0 + n, partner: "pydata-indore", paid: true, test: false, seats: 1, refundedSeats: 0, people: [[`email:p${n}@x.in`]], ...over });
const pydata = (regs: ReturnType<typeof reg>[], period = {}) => tally(regs, period).find((r) => r.slug === "pydata-indore")!;
const totals = (regs: ReturnType<typeof reg>[], period = {}) => {
  const r = pydata(regs, period);
  return [r.registrations, r.paid, r.refunded, r.netPaid, r.due];
};

test("every partner in the config can have a working short link", () => {
  const routes = [...readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8").matchAll(/path="\/([a-z-]+)"|"\/([a-z-]+)"/g)].map((m) => m[1] ?? m[2]);
  assert.ok(routes.includes("join") && routes.includes("terms"));
  for (const p of communityPartners) {
    for (const slug of [p.slug, ...(p.formerly ?? [])]) assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(p.name.trim());
    assert.ok(![...routes, "partner-report", "api", "assets"].includes(p.slug), `/${p.slug} is already a page`);
  }
  const all = communityPartners.flatMap((p) => [p.slug, ...(p.formerly ?? [])]).map((slug) => slug.replaceAll("-", ""));
  assert.equal(new Set(all).size, all.length, "two partners share a link");
});

test("only active partners are known", () => {
  assert.equal(partnerFor("pydata-indore")?.name, "PyData Indore");
  for (const typed of [" PyData-Indore ", "PyDataIndore", "pydata indore", "pydata_indore", "pydata", "PyData"]) assert.equal(partnerFor(typed)?.slug, "pydata-indore", typed);
  assert.equal(partnerFor("pydata-indore-2"), null);
  for (const bad of ["", "nobody", null, undefined, 1, {}, "__proto__"]) assert.equal(partnerFor(bad), null);
  communityPartners.push({ slug: "asleep", name: "Asleep", active: false });
  assert.equal(partnerFor("asleep"), null);
  assert.equal(currentSlug("asleep"), "asleep");
  assert.equal(currentSlug("pydata"), "pydata-indore");
  assert.equal(currentSlug(""), "");
  communityPartners.pop();
});

test("the server keeps a valid partner for 30 days and ignores the rest", () => {
  const ask = (ref: string, proto = "https", method = "POST") => {
    const got: Record<string, string> = {};
    const res = { statusCode: 0, setHeader: (k: string, v: string) => void (got[k] = v), end() {} };
    remember({ method, url: `/api/partner-ref?ref=${ref}`, headers: { "x-forwarded-proto": proto } }, res);
    return [res.statusCode, got["Set-Cookie"]];
  };
  assert.deepEqual(ask("pydata-indore"), [204, "yugma_ref=pydata-indore; Max-Age=2592000; Path=/; SameSite=Lax; Secure"]);
  assert.deepEqual(ask("nobody"), [204, undefined]);
  assert.deepEqual(ask("pydata-indore", "https", "GET"), [405, undefined]);
});

test("unpaid people are registrations, not payouts", () => {
  assert.deepEqual(totals([reg(), reg({ paid: false }), reg({ partner: "" })]), [2, 1, 0, 1, 24]);
});

test("everyone a team payment covers counts, listed or not", () => {
  assert.deepEqual(totals([reg({ seats: 3, people: [["email:a@x.in"], ["github:b"]] })]), [3, 3, 0, 3, 72]);
});

test("a person counts once, whatever they have in common", () => {
  const a = { people: [["email:a@x.in", "phone:9999999991"]] };
  assert.deepEqual(totals([reg(a), reg(a), reg({ people: [["email:other@x.in", "phone:9999999991"]] })]), [1, 1, 0, 1, 24]);
  assert.equal(pydata([reg(a), reg(a)]).duplicates, 1);
  // Tried, gave up, came back and paid.
  assert.deepEqual(totals([reg({ ...a, paid: false }), reg(a)]), [1, 1, 0, 1, 24]);
  // A teammate who also registered alone.
  assert.deepEqual(totals([reg({ seats: 2, people: [["email:a@x.in"], ["linkedin:ravi"]] }), reg({ people: [["email:ravi@x.in", "linkedin:ravi"]] })]), [2, 2, 0, 2, 48]);
});

test("the first payment that stands gets the credit, partner or not", () => {
  const a = { people: [["email:a@x.in"]] };
  assert.deepEqual(totals([reg({ ...a, partner: "" }), reg(a)]), [0, 0, 0, 0, 0]);
  assert.deepEqual(totals([reg({ ...a, partner: "", refundedSeats: 1 }), reg(a)]), [1, 1, 0, 1, 24]);
  assert.deepEqual(totals([reg({ ...a, partner: "", paid: false }), reg(a)]), [1, 1, 0, 1, 24]);
  const old = tally([reg({ ...a, partner: "gone" }), reg(a)]);
  assert.deepEqual(old.map((r) => [r.slug, r.netPaid]), [["pydata-indore", 0], ["gone", 1]], "a partner taken out of the config is still owed");
});

test("refunds come off, whole or in part, and tests never count", () => {
  assert.deepEqual(totals([reg({ refundedSeats: 1 }), reg()]), [2, 2, 1, 1, 24]);
  assert.deepEqual(totals([reg({ seats: 3, refundedSeats: 1, people: [[], [], []] })]), [3, 3, 1, 2, 48]);
  assert.deepEqual(totals([reg({ test: true })]), [0, 0, 0, 0, 0]);
  assert.equal(pydata([reg({ test: true, seats: 2 })]).tests, 2);
});

test("periods never pay for the same person twice", () => {
  const a = { people: [["email:a@x.in"]] };
  const regs = [reg({ ...a, at: T0 }), reg({ ...a, at: T0 + 40 * DAY }), reg({ at: T0 + 40 * DAY })];
  assert.deepEqual(totals(regs, { to: T0 + DAY }), [1, 1, 0, 1, 24]);
  assert.deepEqual(totals(regs, { from: T0 + DAY }), [1, 1, 0, 1, 24]);
});

test("people are recognised from what they typed", () => {
  assert.deepEqual(identity({ email: " A@X.in ", phone: "+91 99999-99991", linkedin: "https://www.linkedin.com/in/Asha-K/?a=1", github: "github.com/Asha" }), ["email:a@x.in", "phone:9999999991", "linkedin:asha-k", "github:asha"]);
  assert.deepEqual(identity({ linkedin: "https://linkedin.com", github: "https://github.com/you", phone: "123" }), []);
  const filler = { github: "https://github.com/x", linkedin: "https://linkedin.com/in/x" };
  assert.deepEqual(peopleOn({ email: "a@x.in", teamMembers: JSON.stringify([filler, filler]) }), [["email:a@x.in"], [], []], "one link pasted for everybody is nobody's");
  assert.deepEqual(peopleOn({ email: "a@x.in", teamMembers: "not json" }), [["email:a@x.in"]]);
});

test("tests are spotted, and the organisers have the last word", () => {
  for (const row of [{ fullName: "TEST ORDER please ignore" }, { email: "test1@gmail.com" }, { email: "a@example.com" }, { fullName: "Asha", isTest: "Yes" }, { fullName: "Asha", isTest: "true" }, { fullName: "TEST ORDER please ignore", isTest: "false" }]) assert.equal(isTestEntry(row), true, JSON.stringify(row));
  for (const row of [{ fullName: "Asha Testa", email: "asha@gmail.com" }, { fullName: "Mike Test", isTest: "no" }, { fullName: "Contest Rao" }]) assert.equal(isTestEntry(row), false, JSON.stringify(row));
});

// The report itself, against stand-ins for the sheet and Cashfree.
type Order = { amount?: number; status?: string; tag?: string; at?: string; refunds?: object[]; test?: string };
let cashfree: Record<string, Order>;
let rows: Record<string, string>[];
let slow: number;
const add = (id: string, order: Order, row: object = {}) => {
  cashfree[id] = order;
  rows.push({ cashfreeOrderId: id, partner_ref: order.tag ?? "", fullName: "Asha Rao", email: `${id}@x.in`, phone: "", teamMembers: "[]", ...row });
};
beforeEach(() => {
  cashfree = {};
  rows = [];
  slow = 0;
  Object.assign(process.env, { CASHFREE_CLIENT_ID: "x", CASHFREE_CLIENT_SECRET: "x", VITE_GOOGLE_SHEETS_ENDPOINT: "https://sheet.test/exec", PARTNER_REPORT_PASSWORD: "local-test-value", SHARED_REPORT_KEY: "sheet-key" });
  console.error = () => {};
  globalThis.setTimeout = ((f: () => void) => setImmediate(f)) as never; // no real waiting between calls
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const answer = (status: number, body: unknown, headers = {}) => new Response(JSON.stringify(body), { status, headers });
    if (url.startsWith("https://sheet.test")) return JSON.parse(String(init.body)).key === "sheet-key" ? answer(200, { ok: true, rows }) : answer(200, { ok: false, message: "Not allowed." });
    const [, id, refunds] = /\/pg\/orders\/([^/]+)(\/refunds)?$/.exec(url)!;
    const o = cashfree[id];
    if (o?.status === "DOWN") return answer(500, {});
    if (slow-- > 0) return answer(429, {}, { "x-ratelimit-retry": "1" });
    if (!o) return answer(404, {});
    if (refunds) return answer(200, o.refunds ?? []);
    return answer(200, { order_id: id, order_amount: o.amount ?? 119, order_currency: "INR", order_status: o.status ?? "PAID", created_at: o.at ?? "2027-01-05T12:00:00+05:30", order_tags: { ...(o.tag && { partner_ref: o.tag }), ...(o.test && { is_test: o.test }) } });
  }) as typeof fetch;
});
async function open(query = "", password: string | null = "local-test-value") {
  let body = "";
  const got: Record<string, string> = {};
  const res = { statusCode: 200, setHeader: (k: string, v: string) => void (got[k] = v), write: (t: string) => void (body += t), end: (t = "") => void (body += t) };
  await report({ method: "GET", url: `/api/partner-report${query}`, headers: password === null ? {} : { authorization: `Basic ${Buffer.from(`anyone:${password}`).toString("base64")}` } }, res);
  return { status: res.statusCode, headers: got, body };
}
const csvRow = async (query = "") => (await open(`?format=csv${query}`)).body.trim().split("\r\n").at(-1)!.split(",").slice(4).join(" ");

test("nobody gets in without the password", async () => {
  add("yugma_a1", { tag: "pydata-indore" });
  for (const wrong of [null, "", "wrong", "local-test-valu"]) {
    const page = await open("?format=csv", wrong);
    assert.equal(page.status, 401);
    assert.match(page.headers["WWW-Authenticate"], /^Basic /);
    assert.ok(!page.body.includes("PyData"));
  }
  process.env.PARTNER_REPORT_PASSWORD = "";
  assert.equal((await open("", "")).status, 503, "no password set means switched off, not open");
});

test("only what Cashfree confirms earns a payout", async () => {
  add("yugma_b1", { tag: "pydata-indore" });
  add("yugma_b2", { tag: "pydata-indore", status: "ACTIVE" });
  add("yugma_b3", { tag: "pydata-indore", status: "EXPIRED" }, { paymentStatus: "PAID" });
  add("yugma_b4", {}, { partner_ref: "pydata-indore", paymentStatus: "PAID" });
  rows.push({ cashfreeOrderId: "yugma_madeup", partner_ref: "pydata-indore", paymentStatus: "PAID", email: "z@x.in" });
  add("yugma_b5", { tag: "pydata-indore", refunds: [{ refund_amount: 119, refund_status: "SUCCESS" }] });
  add("yugma_b6", { tag: "pydata-indore", amount: 238, refunds: [{ refund_amount: 238, refund_status: "CANCELLED" }] });
  add("yugma_b7", { tag: "pydata-indore", test: "yes" });
  assert.equal(await csvRow(), "6 4 1 3 24 72");
  const page = await open();
  assert.match(page.body, /2 rows in the sheet named a partner/);
  assert.match(page.body, /yugma_b4, yugma_madeup|yugma_madeup, yugma_b4/);
  assert.match(page.body, /₹72/);
});

test("the dates are whole days in India", async () => {
  add("yugma_c1", { tag: "pydata-indore", at: "2027-01-04T23:59:59+05:30" });
  add("yugma_c2", { tag: "pydata-indore", at: "2027-01-05T00:00:00+05:30" });
  add("yugma_c3", { tag: "pydata-indore", at: "2027-01-06T23:59:59+05:30" });
  add("yugma_c4", { tag: "pydata-indore", at: "2027-01-07T00:00:00+05:30" });
  assert.equal(await csvRow("&from=2027-01-05&to=2027-01-06"), "2 2 0 2 24 48");
  assert.equal(await csvRow("&from=garbage&to=2027-99-99"), "4 4 0 4 24 96");
});

test("a registration saved under the partner's older link counts under the new one", async () => {
  add("yugma_o1", { tag: "pydata" });
  add("yugma_o2", { tag: "pydata-indore" });
  const file = await open("?format=csv");
  assert.equal(file.body.split("\r\n")[1], "PyData Indore,pydata-indore,start,today,2,2,0,2,24,48");
  assert.equal(file.body.trim().split("\r\n").length, 2, "one line, not one per link");
  assert.ok(!(await open("")).body.includes("named a partner that"));
});

test("files for partners hold nothing about a person", async () => {
  add("yugma_d1", { tag: "pydata-indore", amount: 238 }, { fullName: "Secret Name", email: "secret@mail.in", phone: "+91 98765 43210", teamMembers: '[{"name":"Buddy Pal","github":"https://github.com/buddypal","linkedin":"https://linkedin.com/in/buddypal"}]' });
  const file = await open("?format=csv&partner=pydata-indore");
  assert.equal(file.body, "\uFEFFpartner,slug,from,to,total_registrations,paid,refunded,net_paid,rate_inr,amount_due_inr\r\nPyData Indore,pydata-indore,start,today,2,2,0,2,24,48\r\n");
  assert.match(file.headers["Content-Disposition"], /filename="yugma-pydata-indore\.csv"/);
  for (const text of [file.body, (await open()).body]) assert.ok(!/secret|buddy|98765|yugma_d1/i.test(text));
  assert.ok(!toCsv([], {}).includes("email"));
});

test("it waits when Cashfree says slow down, and gives no totals if a check fails", async () => {
  add("yugma_e1", { tag: "pydata-indore" });
  slow = 3;
  assert.equal(await csvRow(), "1 1 0 1 24 24");
  add("yugma_e2", { tag: "pydata-indore", status: "DOWN" });
  const file = await open("?format=csv");
  assert.equal(file.status, 503);
  assert.ok(!file.body.includes("PyData"));
  assert.match((await open()).body, /No totals: Cashfree answered 500/);
  process.env.SHARED_REPORT_KEY = "wrong";
  assert.match((await open()).body, /refused the key/);
});

test("in the browser: the latest valid link wins, and a wrong one changes nothing", async () => {
  await import("./ts.ts");
  communityPartners.push({ slug: "second", name: "Second Club", active: true });
  const jar = new Map<string, string>();
  const sent: string[] = [];
  const location = { search: "", protocol: "https:" };
  globalThis.fetch = (async (url: string) => (sent.push(url), new Response(null, { status: 204 }))) as typeof fetch;
  Object.assign(globalThis, {
    window: { location },
    document: {
      get cookie() { return [...jar].map((c) => c.join("=")).join("; "); },
      set cookie(text: string) { const [, k, v] = /^([^=]+)=([^;]*)/.exec(text)!; assert.match(text, /Max-Age=2592000; Path=\/; SameSite=Lax; Secure$/); jar.set(k, v); },
    },
  });
  const { currentPartner, rememberPartner } = await import("../src/shared/partnerRef.ts");
  const visit = (search: string) => { location.search = search; rememberPartner(search); return currentPartner()?.slug ?? null; };
  assert.equal(visit(""), null);
  assert.equal(visit("?ref=nobody"), null);
  assert.equal(jar.size, 0);
  assert.equal(visit("?ref=pydata-indore"), "pydata-indore");
  assert.equal(visit("?cashfree_order_id=yugma_1"), "pydata-indore", "back from the payment page");
  assert.equal(visit("?ref=second"), "second");
  assert.equal(visit("?ref=nobody"), "second");
  assert.equal(visit(""), "second");
  assert.deepEqual(sent, ["/api/partner-ref?ref=pydata-indore", "/api/partner-ref?ref=second"]);
  communityPartners.pop();
  assert.equal(currentPartner(), null, "a partner switched off later no longer counts");
});
