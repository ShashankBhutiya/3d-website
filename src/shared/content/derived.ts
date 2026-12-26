/**
 * Facts derived from event.ts — never new information, only re-expressed.
 * Shared by every design so the wording can't drift between them.
 */
import { event, finale, rounds } from "./event";

export interface Reason {
  /** The big figure, already formatted (e.g. "36h", "₹119"). */
  figure: string;
  /** Short billboard line. */
  title: string;
  body: string;
}

export const REASONS: Reason[] = [
  {
    figure: `${event.durationHours}h`,
    title: "One build sprint",
    body: `${event.durationHours} hours, on-site in ${event.location.city}, ${event.dateLabel}. It starts on the ${finale.startLabel}.`,
  },
  {
    figure: `${event.team.min}–${event.team.max}`,
    title: "Builders per team",
    body: `${event.eligibility}, in teams of ${event.team.min} to ${event.team.max}. Solo builders are welcome.`,
  },
  {
    figure: event.prizePool.replace(/\s/g, ""),
    title: "In AI credits",
    body: `A prize pool worth ${event.prizePoolLong}. ${event.prizeNote}; how it's split stays a secret for now.`,
  },
  {
    figure: event.fee.amount,
    title: "Early bird entry",
    body: `${event.fee.label} entry is ${event.fee.amount} ${event.fee.per}. Registration closes on ${event.registrationDeadline}.`,
  },
];

export const reasonFigure = (r: Reason) => r.figure;

export interface Milestone {
  when: string;
  title: string;
  detail: string;
  now: boolean;
}

/** The road to the event: registration, Round 1 (online PPT), shortlist, the 36-hour finale, results. */
export function milestones(now = Date.now()): Milestone[] {
  const deadline = new Date(event.registrationDeadlineISO).getTime();
  const open = now < deadline;
  return [
    {
      when: open ? "Open now" : "Closed",
      title: open ? "Registration is open" : "Registration closed",
      detail: open ? `Register solo or as a team of up to ${event.team.max}.` : "Thanks to everyone who registered.",
      now: open,
    },
    { when: `${event.registrationDeadline}, 23:59 IST`, title: "Registration closes", detail: "Last day to register.", now: false },
    ...rounds.map((r) => ({ ...r, now: false })),
    {
      when: event.dateLabel,
      title: `${event.durationHours}-hour finale in ${event.location.city}`,
      detail: `On-site build sprint, starting on the ${finale.startLabel}. ${finale.reporting}.`,
      now: false,
    },
    { when: "After the 36 hours · TBA", title: "Results", detail: finale.endNote + ". Timings to be announced.", now: false },
  ];
}

/** Prize amount formatting for Indian rupees (1,00,000 grouping). */
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Who a sponsor reaches, from confirmed facts only (no audience numbers until they exist). */
export const sponsorPitch = `For ${event.durationHours} hours, ${event.eligibility.toLowerCase()} build side by side, on-site in ${event.location.city}, ${event.dateLabel}.`;
