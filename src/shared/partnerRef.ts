import { partnerFor, REF_COOKIE, REF_SECONDS } from "./content/communityPartners.js";

const inAddress = (search: string) => partnerFor(new URLSearchParams(search).get("ref"));

function inCookie() {
  const pair = document.cookie.split("; ").find((c) => c.startsWith(`${REF_COOKIE}=`));
  return partnerFor(pair?.slice(REF_COOKIE.length + 1));
}

/** The community partner this visitor comes from: the link they are on, or the last one they opened. */
export const currentPartner = () => inAddress(window.location.search) ?? inCookie();

/** Keeps a valid ?ref= for 30 days, replacing an earlier one. Anything else is ignored. */
export function rememberPartner(search: string) {
  const partner = inAddress(search);
  if (!partner) return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${REF_COOKIE}=${partner.slug}; Max-Age=${REF_SECONDS}; Path=/; SameSite=Lax${secure}`;
  // Safari drops a cookie written by a page after 7 days. The same cookie sent by the server lasts all 30.
  void fetch(`/api/partner-ref?ref=${partner.slug}`, { method: "POST" }).catch(() => {});
}
