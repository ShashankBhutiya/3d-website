/**
 * Community partners who send people to register. THE ONLY FILE TO EDIT to add one: copy a line,
 * change the slug and the name, deploy. The short link (/pydata), the line above the form, the
 * check on the server and the payout report all read this list.
 *
 * slug: small letters, numbers and dashes, not the name of a page that exists (/join, /travel…).
 *       Never change or reuse one that has been shared: past registrations are filed under it.
 * active: false switches the link off. What the partner has already earned stays in the report.
 *
 * Plain JavaScript because the server functions in api/ read it as it is, without a build step.
 *
 * @type {{ slug: string; name: string; active: boolean }[]}
 */
export const communityPartners = [
  { slug: "pydata", name: "PyData Indore", active: true },
];

/** What a partner gets for each person who paid, in rupees. */
export const PAYOUT_PER_PERSON = 24;

/** The visitor's last partner link, remembered in this cookie. */
export const REF_COOKIE = "yugma_ref";
export const REF_SECONDS = 30 * 24 * 60 * 60;

/**
 * The active partner with this slug, or null for anything else.
 * @param {unknown} ref
 */
export function partnerFor(ref) {
  const slug = typeof ref === "string" ? ref.trim().toLowerCase() : "";
  return communityPartners.find((p) => p.active && p.slug === slug) ?? null;
}
