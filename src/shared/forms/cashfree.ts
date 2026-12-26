type CashfreeOrder = { orderId: string; paymentSessionId: string; environment: "sandbox" | "production"; returnUrl: string; memberCount: number; totalAmount: number; pricePerMember: number };

type CashfreeWindow = Window & {
  Cashfree?: (options: { mode: "sandbox" | "production" }) => {
    checkout: (options: { paymentSessionId: string; returnUrl: string; redirectTarget: "_self" }) => Promise<{ error?: { message?: string }; redirect?: boolean }>;
  };
};

const SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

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
      else reject(new Error("Cashfree checkout could not be loaded."));
    }, { once: true });
    script.addEventListener("error", () => reject(new Error("Cashfree checkout could not be loaded.")), { once: true });
  });
}

/** `partnerRef`: the community partner shown above the form. The server checks it again and ignores what it doesn't know. */
export async function createCashfreeOrder(values: { fullName: string; email: string; phone: string }, partnerRef?: string): Promise<CashfreeOrder> {
  const response = await fetch("/api/cashfree", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, partnerRef }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.orderId || !result.paymentSessionId) throw new Error(result.message || "Could not start Cashfree checkout.");
  return result;
}

export async function openCashfreeCheckout(paymentSessionId: string, environment: CashfreeOrder["environment"], returnUrl: string) {
  const cashfree = await loadCashfreeSdk();
  const result = await cashfree({ mode: environment }).checkout({ paymentSessionId, returnUrl, redirectTarget: "_self" });
  if (result?.error) throw new Error(result.error.message || "Cashfree checkout could not be opened.");
}

export async function getCashfreeOrderStatus(orderId: string) {
  const response = await fetch(`/api/cashfree?order_id=${encodeURIComponent(orderId)}`, { cache: "no-store" });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || "Could not verify payment status.");
  return result as { orderId: string; orderStatus: string; orderAmount: number; orderCurrency: string; partnerRef?: string };
}
