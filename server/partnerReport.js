/**
 * Who a community partner is paid for. Pure counting: api/partner-report.js fetches, this decides.
 *
 * The unit is a person, not a form: one payment can cover a team, and everyone in it paid the fee.
 * A person counts once, however many forms or payments they appear in. If they paid more than once,
 * the first payment that was not refunded decides who gets the credit, a partner or nobody.
 */
import { communityPartners, PAYOUT_PER_PERSON } from "../src/shared/content/communityPartners.js";

/** What identifies a person across forms: any one in common means the same person. */
export function identity({ email = "", phone = "", linkedin = "", github = "" }) {
  const digits = String(phone).replace(/\D/g, "");
  const profile = (text, pattern) => pattern.exec(String(text))?.[1].toLowerCase();
  const keys = [
    ["email", String(email).trim().toLowerCase()],
    ["phone", digits.length >= 10 ? digits.slice(-10) : ""],
    ["linkedin", profile(linkedin, /linkedin\.com\/in\/([^/?#\s]+)/i)],
    ["github", profile(github, /github\.com\/([^/?#\s]+)/i)],
  ];
  // "you" is the example shown in the form's empty boxes.
  return keys.filter(([, value]) => value && value !== "you").map(([kind, value]) => `${kind}:${value}`);
}

/** The people on one form, the person who filled it first. */
export function peopleOn(row) {
  let team = [];
  try {
    team = JSON.parse(row.teamMembers || "[]");
  } catch { /* a cell someone edited by hand: the payment still says how many people it covers */ }
  const people = [identity({ email: row.email, phone: row.phone, linkedin: row.linkedin, github: row.portfolio })];
  for (const member of Array.isArray(team) ? team : []) people.push(identity({ linkedin: member?.linkedin, github: member?.github }));
  // The same link for several teammates is filler, not a person.
  const all = people.flat();
  return people.map((keys) => keys.filter((key) => all.indexOf(key) === all.lastIndexOf(key)));
}

/**
 * An organiser's yes or no in the sheet's isTest column decides; otherwise the name or address gives a test
 * away. The website itself writes true or false there, and its false only means "not from a preview".
 */
export function isTestEntry(row) {
  const said = String(row.isTest ?? "").trim().toLowerCase();
  if (["yes", "true", "1"].includes(said)) return true;
  if (said === "no") return false;
  return /\btest\b/i.test(row.fullName ?? "") || /(^test|@(example|test)\.)/i.test(String(row.email ?? "").trim());
}

const UNPAID = 0, REFUNDED = 1, PAID = 2;

/**
 * @param {{ orderId: string; at: number; partner: string; paid: boolean; test: boolean; seats: number; refundedSeats: number; people: string[][] }[]} registrations
 *   One per payment order, as Cashfree confirms it. `seats`: how many people the payment covers.
 * @param {{ from?: number; to?: number }} [period] Registered from (included) to (not included), in ms.
 */
export function tally(registrations, { from = -Infinity, to = Infinity } = {}) {
  const seats = registrations
    .filter((r) => !r.test)
    .flatMap((r) => Array.from({ length: r.seats }, (_, i) => ({ r, keys: r.people[i] ?? [], state: !r.paid ? UNPAID : i >= r.seats - r.refundedSeats ? REFUNDED : PAID, duplicate: false })));
  seats.sort((a, b) => b.state - a.state || a.r.at - b.r.at);
  /** Each key belongs to the seat its person was counted in. */
  const counted = new Map();
  for (const seat of seats) {
    // People on the same payment are different people, whatever they typed.
    const person = seat.keys.map((key) => counted.get(key)).find((other) => other && other.r !== seat.r);
    seat.duplicate = Boolean(person);
    for (const key of seat.keys) if (!counted.has(key)) counted.set(key, person ?? seat);
  }

  const inPeriod = (r) => r.at >= from && r.at < to;
  const slugs = new Set([...communityPartners.map((p) => p.slug), ...registrations.map((r) => r.partner).filter(Boolean)]);
  return [...slugs].map((slug) => {
    const mine = seats.filter((s) => s.r.partner === slug && inPeriod(s.r));
    const people = mine.filter((s) => !s.duplicate);
    const count = (state) => people.filter((s) => s.state === state).length;
    const [netPaid, refunded] = [count(PAID), count(REFUNDED)];
    return {
      slug,
      name: communityPartners.find((p) => p.slug === slug)?.name ?? slug,
      registrations: people.length,
      paid: netPaid + refunded,
      refunded,
      netPaid,
      due: netPaid * PAYOUT_PER_PERSON,
      duplicates: mine.length - people.length,
      tests: registrations.filter((r) => r.test && r.partner === slug && inPeriod(r)).reduce((sum, r) => sum + r.seats, 0),
    };
  });
}

/** Totals only: this is the file partners get, so nothing about a person may ever be added to it. */
export function toCsv(rows, { from = "", to = "" }) {
  const cell = (value) => (/[",\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value));
  const lines = rows.map((r) => [r.name, r.slug, from || "start", to || "today", r.registrations, r.paid, r.refunded, r.netPaid, PAYOUT_PER_PERSON, r.due]);
  const head = ["partner", "slug", "from", "to", "total_registrations", "paid", "refunded", "net_paid", "rate_inr", "amount_due_inr"];
  // The mark at the start makes Excel read names in any script correctly.
  return "\uFEFF" + [head, ...lines].map((line) => line.map(cell).join(",")).join("\r\n") + "\r\n";
}
