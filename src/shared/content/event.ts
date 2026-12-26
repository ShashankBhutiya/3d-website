/**
 * Single source of truth for all event content. Every design reads this file.
 *
 * Confirmed by the organisers (Nov 2026): name, city, dates, duration, format,
 * eligibility, team size, early-bird fee, prize range, registration deadline and the
 * Round 1 / shortlist dates (`rounds`).
 * Finale dates confirmed 25 Dec 2026: 12–14 February 2027, starting in the evening of the 12th.
 * Still to come: venue, exact reporting time, problem statements, judges, partners, the
 * detailed schedule, the prize split, contact email and social links.
 * Anything not confirmed is either marked "to be announced" or kept sealed (see `sealed`).
 */

export interface Track {
  id: string;
  code: string;
  name: string;
  summary: string;
  focus: string[];
}

export interface ScheduleItem {
  time: string;
  title: string;
  detail: string;
  kind: "milestone" | "session" | "social";
}

export interface ScheduleDay {
  id: string;
  label: string;
  date: string;
  items: ScheduleItem[];
}

export interface Person {
  name: string;
  role: string;
  org: string;
  focus: string;
}

export interface PartnerTier {
  tier: string;
  names: string[];
}

export interface Faq {
  q: string;
  a: string;
}

export const event = {
  name: "Yugma 1.0",
  shortName: "YUGMA",
  edition: "1.0",
  kind: "36-hour hackathon",
  tagline: "36 hours to build what the next decade runs on.",
  manifesto: "Every system the world runs on in 2035 starts as a weekend prototype.",
  coordinates: "22.72° N · 75.86° E",
  description:
    "Yugma brings students and working professionals together in Indore for one 36-hour, on-site build sprint. Form a team of up to five, build something real, and demo it before the clock runs out.",
  /** Date only: it starts in the evening, and the exact time is still to be announced. */
  startISO: "2027-02-12T00:00:00+05:30",
  /** Last day. The finale starts in the evening of the 12th, so its 36 hours end on the 14th. */
  endISO: "2027-02-14T00:00:00+05:30",
  /** Set to false if the date is ever re-set: hides the countdown and the exact start date from the page and search data. */
  dateAnnounced: true,
  timeAnnounced: false,
  durationHours: 36,
  dateLabel: "12–14 February 2027",
  dateShort: "12–14 Feb 2027",
  location: {
    hub: "Indore, India",
    city: "Indore",
    venue: "Venue to be announced",
    format: "On-site",
  },
  /** The pool is AI credits, not cash (from the organisers, 23 Dec 2026). */
  prizeLabel: "AI credits prize pool",
  prizePool: "₹10–15L",
  prizePoolLong: "₹10–15 lakh in AI credits",
  prizeNote: "Final amount to be announced",
  fee: { label: "Early bird", amount: "₹119", per: "per person" },
  eligibility: "Students and working professionals",
  team: { min: 1, max: 5 },
  /** Moved from 25 to 15 January by the organisers (29 Nov 2026) to make room for Round 1 and the shortlist (see `rounds`). */
  registrationDeadline: "15 January 2027",
  registrationDeadlineISO: "2027-01-15T23:59:59+05:30",
  contactEmail: "core@yugmahack.xyz",
  /**
   * The company organising Yugma (confirmed by the organisers, 28 Nov 2026). Registrations and
   * payments go to this company's account, so legalName must match the registered company name.
   */
  organiser: { name: "Learnpilot", legalName: "Learnpilot Technologies Pvt. Ltd." },
  socials:[] as { label: string; href: string }[],
  /**
   * The participants' WhatsApp group "for updates, discussions, and support", as the organisers'
   * registration form puts it (link taken from that form, 29 Nov 2026). Shown with the contact
   * details; an empty href hides it.
   */
  community: { label: "WhatsApp group", href: "https://chat.whatsapp.com/KY5R7yE8KBNL6w9znNcm9c" as string },
  /**
   * Registration runs on a Tally form, opened in a popup over the site.
   * Paste the form's share link (https://tally.so/r/…) into tallyUrl. While it's empty,
   * every Register button says registration opens shortly.
   * "built-in" switches back to the site's own form + /api/register (needs Redis on Vercel).
   */
  registration: { provider: "tally" as "tally" | "built-in", tallyUrl: "https://tally.so/r/M1REJA" as string },
} as const;

/** Headline numbers, all confirmed. `display` overrides the counted figure where a number can't count up. */
export const stats: { value: number; prefix?: string; suffix?: string; display?: string; label: string }[] = [
  { value: 36, suffix: "h", label: "Non-stop build time" },
  { value: 5, prefix: "1–", label: "Builders per team" },
  { value: 119, prefix: "₹", label: "Early bird, per person" },
  { value: 15, prefix: "₹10–", suffix: "L", display: "₹10–15L", label: "AI credits prize pool" },
];

/** Problem statements are not decided yet: every design shows the sealed panel instead. */
export const tracks: Track[] = [];

/** Only the known arc: the full schedule is sealed. Start time to be announced. */
export const schedule: ScheduleDay[] = [
  {
    id: "day-1",
    label: "Day 1",
    date: "12 February",
    items: [{ time: "Evening", title: "The finale begins", detail: "The 36-hour clock starts, on-site in Indore. Exact reporting time and venue to be announced.", kind: "milestone" }],
  },
  {
    id: "day-3",
    label: "Day 3",
    date: "14 February",
    items: [{ time: "Time to be announced", title: "The 36 hours end", detail: "Results, prize distribution and closing ceremony follow.", kind: "milestone" }],
  },
];

/**
 * The road from registration to the finale (from the organisers, 29 Nov 2026): registration closes,
 * then Round 1, a shortlist, and shortlisted teams confirm before the finale in Indore.
 * Only these dates are confirmed. What a Round 1 entry contains, where it's submitted and how
 * the shortlist is chosen are still to come, so the copy says nothing about them.
 */
export const rounds = [
  // TODO(organisers): confirm these dates (set 8 Dec 2026). Round 1 is the online PPT screening round.
  { when: "1 – 24 January 2027", title: "Round 1: online PPT screening", detail: "Registered teams submit a PPT online. Submissions run alongside registration, which closes 15 January." },
  { when: "25 January 2027", title: "Shortlist announced", detail: "We announce the teams going through to the finale." },
  { when: "By 27 January 2027", title: "Shortlisted teams confirm", detail: "Shortlisted teams confirm their place, then book their travel to Indore." },
];

/**
 * The finale (confirmed by the organisers, 25 Dec 2026): 12–14 February 2027 (event.dateLabel),
 * starting in the evening of the 12th. The exact reporting time, the venue and the closing programme
 * are still to come. Edit here and the timeline and FAQ follow.
 */
export const finale = {
  startLabel: "evening of 12 February",
  /** TODO(organisers): reporting time is still to be announced. */
  reporting: "Exact reporting time and venue to be announced",
  endNote: "Results, prize distribution and closing ceremony follow the 36 hours",
};

/** Judges, partners and the prize split are deliberately kept hidden for now. */
export const judges: Person[] = [];
export const partners: PartnerTier[] = [];

/**
 * What's hidden, and why. The organisers want these kept secret because they're
 * too exciting to spoil early — the copy says so, in every design.
 */
export const sealed = {
  why: "Some things are too exciting to spoil early.",
  tracks: {
    title: "Problem statements: sealed",
    body: "Yugma's problem statements are under wraps. They're too much fun to spoil this early, so they'll be revealed closer to the event.",
  },
  judges: {
    title: "Judges & mentors: classified",
    body: "Who's in the room is a surprise we're not ready to spoil. Names will be revealed closer to the event.",
  },
  partners: {
    title: "Partners: under wraps",
    body: "Our partners are being kept under wraps until the big reveal.",
    cta: "Partner with Yugma",
  },
  schedule: {
    title: "The schedule is sealed",
    body: "Half the fun is not knowing what's coming. Here's what we can tell you: 36 hours, on-site in Indore, 12–14 February 2027.",
  },
  prizes: {
    title: "The split is a secret",
    body: "How the AI credits are divided stays secret for now. The final amount will be announced.",
  },
};

/**
 * Becoming a sponsor. DRAFT written by Claude (28 Nov 2026), awaiting the organisers' approval.
 * The ways to help are common hackathon contributions, not promised packages: no tiers,
 * prices or perks are listed until the organisers provide them. Enquiries go to contactEmail.
 */
export const sponsorship = {
  kicker: "Sponsor Yugma",
  title: "Your name on the skyline",
  /** Follows the derived pitch (who, how long, where, when). */
  promise: "Help them build, and your name goes up on this skyline when partners are revealed.",
  ways: [
    { id: "prizes", title: "Back the prizes", body: "Fund a prize, or add to the pool." },
    { id: "challenge", title: "Set a challenge", body: "Bring a real problem from your team for builders to take on." },
    { id: "mentors", title: "Send mentors", body: "Lend engineers and designers to guide teams through the night." },
    { id: "tools", title: "Give tools & credits", body: "Put your APIs, cloud credits or hardware in builders' hands." },
    { id: "fuel", title: "Fuel the 36 hours", body: "Meals, coffee and swag for the people building." },
  ],
  note: "Tell us what you have in mind and we'll work out the details together.",
};

/**
 * Travel together (/travel). Confirmed by the organisers (28 Nov 2026): Yugma connects participants
 * travelling from the same city so they can plan the trip as a group. That is the whole offer:
 * no booking, travel money, stay or pickup. Copy drafted by Claude (28 Nov 2026).
 * Sign-ups go through a separate Tally form: paste its share link (https://tally.so/r/…) into
 * tallyUrl. While it's empty, the page says the form opens shortly and offers email instead.
 */
export const travel = {
  path: "/travel",
  tallyUrl: "" as string,
  /** A possible group bonus is undecided (28 Nov 2026). Fill this in to show one line on the page. */
  groupNote: "" as string,
  updated: { iso: "2026-11-28", label: "28 November 2026" },
  kicker: "Travel together",
  title: ["Same city.", "Same journey."],
  lead: "Coming to Indore from another city? Tell us where you're travelling from, and we'll put you in touch with other Yugma builders from the same city so you can plan the trip as a group.",
  steps: [
    { title: "Tell us your city", body: "Fill in the short form: where you're travelling from and how to reach you." },
    { title: "Meet your group", body: "We introduce you to other participants travelling from the same city." },
    { title: "Plan the trip", body: "Book trains, buses or shared rides together, whatever suits your group." },
  ],
  facts: [
    { title: "We only make introductions", body: "Yugma doesn't book or pay for travel, a place to stay or pickup. Your group plans and pays for its own trip." },
    { title: "Your details stay in your group", body: "Your name and contact details go only to people from your city who've also signed up." },
    { title: "Before or after you register", body: "You can sign up for a travel group whether or not you've registered for Yugma yet." },
    { title: "Travel safe", body: "Meeting people for the first time? Chat before you go, meet somewhere public, and tell someone at home your plans." },
  ],
};

export const faqs: Faq[] = [
  { q: "Who can take part?", a: "Students and working professionals. You don't need prior hackathon experience." },
  { q: "How big can a team be?", a: "1 to 5 members. Solo builders are welcome." },
  { q: "Is there a registration fee?", a: "Early bird entry is ₹119 per person." },
  /* Wording from the organisers, 25 Dec 2026. */
  {
    q: "Do I get cashback on the entry fee?",
    a: "Yes. You get 100% cashback through our sponsor VVDx, to use at VVDx partner outlets. If a shop you like isn't a partner yet, you can request it, even if it's a small one, and the VVDx team will review it. This is cashback, not a refund. VVDx's terms apply.",
  },
  /* The registration form asks "Do you need financial aid?" (yes/no). What aid covers isn't announced, so promise nothing more. */
  { q: "What if I need financial aid?", a: "Tell us in the registration form. It asks whether you need financial aid." },
  { q: "Where and when is it?", a: `On-site in Indore, ${event.dateLabel}. The finale starts on the ${finale.startLabel}. The exact reporting time and venue are to be announced.` },
  { q: "Can I join online?", a: "No. The finale is fully on-site in Indore." },
  {
    q: "Can you help with travel to Indore?",
    a: "We can connect you with other participants travelling from your city, so you can plan the trip as a group. Sign up at yugmahack.xyz/travel. We don't book or pay for travel, a place to stay or pickup.",
  },
  {
    q: "Can I volunteer or join the organising team?",
    a: "Yes, in two ways. Join the Core Managing Committee (Marketing, Outreach, Partnerships, Event Management), where selected roles get a performance-based stipend, or volunteer (Promotions, Registration, Event Support) and get a certificate. Apply at yugmahack.xyz/join.",
  },
  {
    q: "How can my company sponsor Yugma?",
    a: "Write to core@yugmahack.xyz or use the form at yugmahack.xyz/sponsor. You can back the prizes, set a challenge, send mentors, give tools and credits, or fuel the 36 hours with food and swag.",
  },
  { q: "When does registration close?", a: `Registration is open now and closes on ${event.registrationDeadline}.` },
  {
    q: "Is there a selection round?",
    a: `Yes. Registration closes on ${event.registrationDeadline}. Round 1 is an online PPT screening round, ${rounds[0].when}. The shortlist is announced on ${rounds[1].when} and shortlisted teams confirm ${rounds[2].when.replace(/^By /, "by ")}. The finale is on-site in Indore, ${event.dateLabel}, starting on the ${finale.startLabel}.`,
  },
  {
    q: "Why are the problem statements, judges and schedule hidden?",
    a: "Because they're too exciting to spoil early. Everything will be revealed closer to the event.",
  },
];

export const navLinks = [
  { id: "about", label: "About" },
  { id: "tracks", label: "Tracks" },
  { id: "schedule", label: "Schedule" },
  { id: "prizes", label: "Prizes" },
  { id: "judges", label: "Judges" },
  { id: "faq", label: "FAQ" },
] as const;

/** Whole days until the start date (used while the start time is still to be announced). */
export function daysUntilStart(now = Date.now()) {
  return Math.max(0, Math.ceil((new Date(event.startISO).getTime() - now) / 86_400_000));
}
