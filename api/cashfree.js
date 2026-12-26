const API_VERSION = process.env.CASHFREE_API_VERSION || "2025-01-01";
const PRICE_PER_MEMBER = 119;

function sheetsEndpoint() {
  return (process.env.GOOGLE_SHEETS_ENDPOINT || process.env.VITE_GOOGLE_SHEETS_ENDPOINT || "").trim();
}

async function writeSheet(form, data) {
  const endpoint = sheetsEndpoint();
  if (!endpoint) return;
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ form, data }),
    });
    if (!response.ok) console.error(`[sheets:${form}]`, response.status);
  } catch (error) {
    console.error(`[sheets:${form}]`, error);
  }
}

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

function cashfreeConfig() {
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

function headers(config) {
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

  const config = cashfreeConfig();
  const orderId = `yugma_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const configuredReturnUrl = process.env.CASHFREE_RETURN_URL;
  const returnUrl = configuredReturnUrl || `${originFromRequest(req)}/?cashfree_order_id={order_id}`;
  const response = await fetch(`${config.baseUrl}/orders`, {
    method: "POST",
    headers: headers(config),
    body: JSON.stringify({
      order_id: orderId,
      order_amount: PRICE_PER_MEMBER * memberCount,
      order_currency: "INR",
      customer_details: {
        customer_id: `yugma_${phone}_${Date.now()}`,
        customer_name: fullName,
        customer_email: email,
        customer_phone: phone,
      },
      order_meta: { return_url: returnUrl },
      order_note: "Yugma 1.0 participant registration",
      order_tags: { checkout_context: "Yugma 1.0 early bird entry" },
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.payment_session_id) {
    console.error("[cashfree:create-order]", response.status, result);
    return send(res, 502, { message: result.message || "Cashfree could not create the payment order." });
  }
  await writeSheet("Participant", {
    ...body,
    cashfreeOrderId: orderId,
    paymentStatus: "NOT PAID YET",
    paymentAmount: PRICE_PER_MEMBER * memberCount,
    pricePerMember: PRICE_PER_MEMBER,
    paidMemberCount: memberCount,
    isTest: false,
  });
  return send(res, 200, { orderId, paymentSessionId: result.payment_session_id, environment: config.environment, returnUrl, memberCount, totalAmount: PRICE_PER_MEMBER * memberCount, pricePerMember: PRICE_PER_MEMBER });
}

async function getStatus(req, res) {
  const url = new URL(req.url || "/", "http://localhost");
  const orderId = url.searchParams.get("order_id");
  if (!orderId || !/^yugma_[a-z0-9_]+$/i.test(orderId)) return send(res, 400, { message: "A valid order_id is required." });
  const config = cashfreeConfig();
  const response = await fetch(`${config.baseUrl}/orders/${encodeURIComponent(orderId)}`, { headers: headers(config) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) return send(res, 502, { message: result.message || "Could not verify the Cashfree order." });
  const orderStatus = result.order_status || "UNKNOWN";
  if (orderStatus === "PAID") {
    await writeSheet("PaymentUpdate", {
      cashfreeOrderId: orderId,
      paymentStatus: "PAID",
      paymentAmount: Number(result.order_amount || 0),
      pricePerMember: PRICE_PER_MEMBER,
      paidMemberCount: Number(result.order_amount || 0) / PRICE_PER_MEMBER,
      isTest: false,
    });
  }
  return send(res, 200, { orderId, orderStatus, orderAmount: Number(result.order_amount || 0), orderCurrency: result.order_currency || "INR" });
}

export default async function handler(req, res) {
  try {
    if (req.method === "POST") return await createOrder(req, res);
    if (req.method === "GET") return await getStatus(req, res);
    res.setHeader("Allow", "GET, POST");
    return send(res, 405, { message: "Use GET to check an order or POST to create one." });
  } catch (error) {
    console.error("[cashfree]", error);
    return send(res, 500, { message: error instanceof Error ? error.message : "Cashfree integration failed." });
  }
}
