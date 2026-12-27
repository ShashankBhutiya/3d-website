import { partnerFor } from "../src/shared/content/communityPartners.js";

const API_VERSION = process.env.CASHFREE_API_VERSION || "2025-01-01";
export const PRICE_PER_MEMBER = 119;
export const ORDER_ID = /^yugma_[a-z0-9_]+$/i;
/** What the participant form asks for: nothing else reaches the sheet. */
const PARTICIPANT_FIELDS = ["fullName", "role", "teamStatus", "teamName", "phone", "whatsapp", "email", "city", "experience", "heard", "teamMembers", "portfolio", "linkedin", "travel", "idea", "aid", "terms"];
const MEMBER_FIELDS = ["name", "github", "linkedin"];

/** Same URL patterns as src/shared/registration/schema.ts. */
const GITHUB_URL_RE = /^(https?:\/\/)?(www\.)?github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?(?:\/[A-Za-z0-9._-]+)?\/?$/i;
const LINKEDIN_URL_RE = /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,98}[A-Za-z0-9])?\/?$/i;
const PORTFOLIO_URL_RE = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(?::\d{1,5})?(\/\S*)?$/i;
const validPortfolio = (value) => GITHUB_URL_RE.test(value) || PORTFOLIO_URL_RE.test(value);

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw || "{}");
}

export function cashfreeConfig() {
  const environment = (process.env.CASHFREE_ENVIRONMENT || "production").toLowerCase();
  const clientId = process.env.CASHFREE_CLIENT_ID;
  const clientSecret = process.env.CASHFREE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Cashfree credentials are not configured on the server.");
  if (environment !== "production") throw new Error("This integration is configured for production Cashfree payments only.");
  return {
    baseUrl: "https://api.cashfree.com/pg",
    environment: "production",
    clientId,
    clientSecret,
  };
}

export function headers(config) {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "x-api-version": API_VERSION,
    "x-client-id": config.clientId,
    "x-client-secret": config.clientSecret,
  };
}

function originFromRequest(req) {
  const forwardedHost = req.headers?.["x-forwarded-host"] || req.headers?.host;
  const forwardedProto = req.headers?.["x-forwarded-proto"] || "https";
  return forwardedHost ? `${forwardedProto}://${forwardedHost}` : "http://localhost:5173";
}

function phoneNumber(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

/** The same web app the forms use (scripts/google-sheets-apps-script.gs). */
export const sheetUrl = () => (process.env.GOOGLE_SHEETS_ENDPOINT || process.env.VITE_GOOGLE_SHEETS_ENDPOINT || "").trim();

async function saveToSheet(form, data) {
  if (!sheetUrl()) throw new Error("The Google Sheets endpoint is not configured on the server.");
  const response = await fetch(sheetUrl(), {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ form, data }),
    signal: AbortSignal.timeout(8000),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok !== true) throw new Error(result.message || `The sheet answered ${response.status}.`);
}

function pick(source, fields) {
  const kept = {};
  for (const field of fields) {
    const value = source?.[field];
    if (typeof value === "string") kept[field] = value.slice(0, 2000);
    else if (typeof value === "boolean") kept[field] = value;
  }
  return kept;
}

async function createOrder(req, res) {
  const body = await readJson(req);
  const fullName = String(body.fullName || "").trim();
  const email = String(body.email || "").trim();
  const phone = phoneNumber(body.phone);
  const teamMembers = Array.isArray(body.teamMembers) ? body.teamMembers : [];
  const memberCount = body.teamStatus === "I have a team" ? 1 + teamMembers.length : 1;
  if (!fullName || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10) {
    return send(res, 400, { message: "A valid name, email and 10-digit phone number are required." });
  }
  if (memberCount < 1 || memberCount > 5) return send(res, 400, { message: "A team must contain between 1 and 5 members." });
  const portfolio = String(body.portfolio || "").trim();
  const linkedin = String(body.linkedin || "").trim();
  const teamProfilesOk = body.teamStatus !== "I have a team" || teamMembers.every((member) => {
    const github = String(member?.github || "").trim();
    const memberLinkedin = String(member?.linkedin || "").trim();
    return GITHUB_URL_RE.test(github) && LINKEDIN_URL_RE.test(memberLinkedin);
  });
  if (!validPortfolio(portfolio) || !LINKEDIN_URL_RE.test(linkedin) || !teamProfilesOk) {
    return send(res, 400, { message: "Add a valid GitHub or portfolio URL and a valid LinkedIn profile URL." });
  }

  // Which community partner sent them. Unknown or switched-off ones are dropped, never refused. It is kept
  // on the Cashfree order too: the sheet can be written to by anyone, so payouts are counted from there.
  const partnerRef = partnerFor(body.partnerRef)?.slug ?? "";
  // Vercel's preview deployments use the live Cashfree account and sheet: mark what they make as a test.
  const isTest = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

  const config = cashfreeConfig();
  const orderId = `yugma_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const origin = originFromRequest(req);
  const returnUrl = process.env.CASHFREE_RETURN_URL || `${origin}/?cashfree_order_id={order_id}`;
  const totalAmount = PRICE_PER_MEMBER * memberCount;
  // Saved while the order is being made, so whoever pays is in the sheet even if they never come back.
  // A failure here must not stop the payment: the notice from Cashfree and the page save it again.
  const saved = saveToSheet("Participant", {
    ...pick(body, PARTICIPANT_FIELDS),
    teamMembers: memberCount > 1 ? teamMembers.map((member) => pick(member, MEMBER_FIELDS)) : [],
    partner_ref: partnerRef,
    isTest,
    cashfreeOrderId: orderId,
    paymentStatus: "NOT PAID YET",
    paymentAmount: totalAmount,
    pricePerMember: PRICE_PER_MEMBER,
    paidMemberCount: memberCount,
  }).catch((error) => console.error("[cashfree:save-before-payment]", orderId, error));
  const response = await fetch(`${config.baseUrl}/orders`, {
    method: "POST",
    headers: headers(config),
    body: JSON.stringify({
      order_id: orderId,
      order_amount: totalAmount,
      order_currency: "INR",
      customer_details: {
        customer_id: `yugma_${phone}_${Date.now()}`,
        customer_name: fullName,
        customer_email: email,
        customer_phone: phone,
      },
      order_meta: { return_url: returnUrl, ...(origin.startsWith("https://") && { notify_url: `${origin}/api/cashfree?notify=1` }) },
      order_note: "Yugma 1.0 participant registration",
      order_tags: { checkout_context: "Yugma 1.0 early bird entry", ...(partnerRef && { partner_ref: partnerRef }), ...(isTest && { is_test: "yes" }) },
    }),
  });
  const result = await response.json().catch(() => ({}));
  await saved;
  if (!response.ok || !result.payment_session_id) {
    console.error("[cashfree:create-order]", response.status, result);
    return send(res, 502, { message: result.message || "Cashfree could not create the payment order." });
  }
  return send(res, 200, { orderId, paymentSessionId: result.payment_session_id, environment: config.environment, returnUrl, memberCount, totalAmount, pricePerMember: PRICE_PER_MEMBER });
}

async function fetchOrder(orderId) {
  const config = cashfreeConfig();
  const response = await fetch(`${config.baseUrl}/orders/${encodeURIComponent(orderId)}`, { headers: headers(config) });
  return { response, result: await response.json().catch(() => ({})) };
}

async function getStatus(req, res) {
  const url = new URL(req.url || "/", "http://localhost");
  const orderId = url.searchParams.get("order_id");
  if (!orderId || !ORDER_ID.test(orderId)) return send(res, 400, { message: "A valid order_id is required." });
  const { response, result } = await fetchOrder(orderId);
  if (!response.ok) return send(res, 502, { message: result.message || "Could not verify the Cashfree order." });
  // Marked paid here too, so it doesn't depend on the visitor's browser. The page saves it again if this fails.
  if (result.order_status === "PAID") await savePaid(orderId, result).catch((error) => console.error("[cashfree:save-on-return]", orderId, error));
  return send(res, 200, { orderId, orderStatus: result.order_status || "UNKNOWN", orderAmount: Number(result.order_amount || 0), orderCurrency: result.order_currency || "INR", partnerRef: result.order_tags?.partner_ref });
}

/** An order Cashfree says is paid, written to the sheet with what Cashfree knows about it. */
function savePaid(orderId, order) {
  const amount = Number(order.order_amount || 0);
  const partnerRef = order.order_tags?.partner_ref;
  return saveToSheet("PaymentUpdate", {
    fullName: order.customer_details?.customer_name || "",
    email: order.customer_details?.customer_email || "",
    phone: order.customer_details?.customer_phone || "",
    ...(partnerRef && { partner_ref: partnerRef }),
    isTest: order.order_tags?.is_test === "yes",
    cashfreeOrderId: orderId,
    paymentStatus: "PAID",
    paymentAmount: amount,
    pricePerMember: PRICE_PER_MEMBER,
    paidMemberCount: Math.round(amount / PRICE_PER_MEMBER),
  });
}

/**
 * Cashfree reports a payment here (order_meta.notify_url). The message only says which order to look at:
 * whether it is paid is asked of Cashfree itself, so a made-up message changes nothing. Any answer but
 * 200 makes Cashfree send it again later.
 */
async function recordPayment(req, res) {
  const orderId = (await readJson(req))?.data?.order?.order_id;
  if (typeof orderId !== "string" || !ORDER_ID.test(orderId)) return send(res, 200, { paid: false });
  const { response, result } = await fetchOrder(orderId);
  if (response.status >= 500 || response.status === 429) throw new Error(`Cashfree answered ${response.status}.`);
  if (!response.ok || result.order_status !== "PAID") return send(res, 200, { paid: false, sheet: Boolean(sheetUrl()) });
  await savePaid(orderId, result);
  return send(res, 200, { paid: true });
}

export default async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const notice = new URL(req.url || "/", "http://localhost").searchParams.has("notify");
      return await (notice ? recordPayment(req, res) : createOrder(req, res));
    }
    if (req.method === "GET") return await getStatus(req, res);
    res.setHeader("Allow", "GET, POST");
    return send(res, 405, { message: "Use GET to check an order or POST to create one." });
  } catch (error) {
    console.error("[cashfree]", error);
    return send(res, 500, { message: error instanceof Error ? error.message : "Cashfree integration failed." });
  }
}
