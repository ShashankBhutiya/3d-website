import { partnerFor, REF_COOKIE, REF_SECONDS } from "../src/shared/content/communityPartners.js";

/** POST /api/partner-ref?ref=pydata-indore: remembers a community partner's link for 30 days (src/shared/partnerRef.ts). */
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.statusCode = 405;
    return res.end();
  }
  const partner = partnerFor(new URL(req.url || "/", "http://localhost").searchParams.get("ref"));
  if (partner) {
    const secure = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
    res.setHeader("Set-Cookie", `${REF_COOKIE}=${partner.slug}; Max-Age=${REF_SECONDS}; Path=/; SameSite=Lax${secure}`);
  }
  res.statusCode = 204;
  return res.end();
}
