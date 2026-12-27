/**
 * Community partners who send people to register. THE ONLY FILE TO EDIT to add one: copy a line,
 * change the slug and the name, deploy. The short link (/pydata-indore), the line above the form, the
 * check on the server and the payout report all read this list.
 *
 * slug: small letters, numbers and dashes, not the name of a page that exists (/join, /travel…).
 *       Capitals, spaces, dashes and underscores don't matter in what a visitor types.
 * formerly: older slugs of the same partner. Their links keep working and count as the new slug, so
 *       when a slug that has been shared changes, move the old one here. Never reuse one.
 * active: false switches the link off. What the partner has already earned stays in the report.
 *
 * Plain JavaScript because the server functions in api/ read it as it is, without a build step.
 *
 * @type {{ slug: string; name: string; active: boolean; formerly?: string[] }[]}
 */
export const communityPartners = [
  { slug: "pydata-indore", name: "PyData Indore", active: true, formerly: ["pydata"] },
];

/** What a partner gets for each person who paid, in rupees. */
export const PAYOUT_PER_PERSON = 24;

/** The visitor's last partner link, remembered in this cookie. */
export const REF_COOKIE = "yugma_ref";
export const REF_SECONDS = 30 * 24 * 60 * 60;

/** @param {unknown} ref */
const plain = (ref) => (typeof ref === "string" ? ref.toLowerCase().replace(/[\s_-]+/g, "") : "");

/** @param {unknown} ref */
const find = (ref) => communityPartners.find((p) => [p.slug, ...(p.formerly ?? [])].some((slug) => plain(slug) === plain(ref)));

/**
 * The active partner with this slug, or null for anything else.
 * @param {unknown} ref
 */
export function partnerFor(ref) {
  const partner = find(ref);
  return partner?.active ? partner : null;
}

/**
 * The slug a saved registration counts under today, for one saved under an older slug too.
 * @param {string} ref
 */
export const currentSlug = (ref) => find(ref)?.slug ?? ref;
