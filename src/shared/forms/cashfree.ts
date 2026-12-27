type CashfreeOrder = { orderId: string; paymentSessionId: string; environment: "sandbox" | "production"; returnUrl: string; memberCount: number; totalAmount: number; pricePerMember: number };

type CashfreeWindow = Window & {
  Cashfree?: (options: { mode: "sandbox" | "production" }) => {
    checkout: (options: { paymentSessionId: string; returnUrl: string; redirectTarget: "_self" }) => Promise<{ error?: { message?: string }; redirect?: boolean }>;
  };
};

const SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";
const TEST_MODE = import.meta.env.VITE_FORM_TEST_MODE === "true";
const TEST_ORDER_KEY = "yugma_cashfree_test_order";
const PRICE_PER_MEMBER = 119;

/** Build-only test mode: remembers a fake paid order so the full flow can run without Cashfree. */
function saveTestOrder(order: { orderId: string; totalAmount: number; pricePerMember: number; memberCount: number }) {
  try {
    localStorage.setItem(TEST_ORDER_KEY, JSON.stringify(order));
  } catch { /* storage blocked: the return step will report it */ }
}

function readTestOrder(): { orderId: string; totalAmount: number; pricePerMember: number; memberCount: number } | null {
  try {
    return JSON.parse(localStorage.getItem(TEST_ORDER_KEY) ?? "null");
  } catch {
    return null;
  }
}

function loadCashfreeSdk() {
  const existing = (window as CashfreeWindow).Cashfree;
  if (existing) return Promise.resolve(existing);
  return new Promise<NonNullable<CashfreeWindow["Cashfree"]>>((resolve, reject) => {
    const script = document.querySelector<HTMLScriptElement>(`script[src="${SDK_URL}"]`) || document.createElement("script");
    if (!script.src) {
      script.src = SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => {
      if ((window as CashfreeWindow).Cashfree) resolve((window as CashfreeWindow).Cashfree!);
      else reject(new Error("Secure payment could not be loaded."));
    }, { once: true });
    script.addEventListener("error", () => reject(new Error("Secure payment could not be loaded.")), { once: true });
  });
}

/** `partnerRef`: the community partner shown above the form. The server checks it again and ignores what it doesn't know. */
export async function createCashfreeOrder(
  values: { fullName: string; email: string; phone: string; teamStatus?: string; teamMembers?: unknown[] },
  partnerRef?: string,
): Promise<CashfreeOrder> {
  if (TEST_MODE) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const memberCount = values.teamStatus === "I have a team" && Array.isArray(values.teamMembers) ? 1 + values.teamMembers.length : 1;
    const totalAmount = PRICE_PER_MEMBER * memberCount;
    const orderId = `TEST-${Date.now()}`;
    saveTestOrder({ orderId, totalAmount, pricePerMember: PRICE_PER_MEMBER, memberCount });
    console.info("[form test mode] created order", orderId, totalAmount);
    return {
      orderId,
      paymentSessionId: "test-session",
      environment: "sandbox",
      returnUrl: `${window.location.origin}${window.location.pathname}`,
      memberCount,
      totalAmount,
      pricePerMember: PRICE_PER_MEMBER,
    };
  }
  const response = await fetch("/api/cashfree", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, partnerRef }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.orderId || !result.paymentSessionId) throw new Error("Could not start secure payment.");
  return result;
}

export async function openCashfreeCheckout(paymentSessionId: string, environment: CashfreeOrder["environment"], returnUrl: string) {
  if (TEST_MODE) {
    const order = readTestOrder();
    await new Promise((resolve) => setTimeout(resolve, 250));
    if (!order) throw new Error("Secure payment could not be opened.");
    console.info("[form test mode] paying test order", order.orderId, paymentSessionId);
    window.location.assign(`${returnUrl}?cashfree_order_id=${encodeURIComponent(order.orderId)}#register`);
    return;
  }
  const cashfree = await loadCashfreeSdk();
  const result = await cashfree({ mode: environment }).checkout({ paymentSessionId, returnUrl, redirectTarget: "_self" });
  if (result?.error) throw new Error("Secure payment could not be opened.");
}

export async function getCashfreeOrderStatus(orderId: string) {
  if (TEST_MODE) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const order = readTestOrder();
    if (!order || order.orderId !== orderId) throw new Error("Could not verify payment status.");
    return { orderId, orderStatus: "PAID", orderAmount: order.totalAmount, orderCurrency: "INR" };
  }
  const response = await fetch(`/api/cashfree?order_id=${encodeURIComponent(orderId)}`, { cache: "no-store" });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Could not verify payment status.");
  return result as { orderId: string; orderStatus: string; orderAmount: number; orderCurrency: string; partnerRef?: string };
}
