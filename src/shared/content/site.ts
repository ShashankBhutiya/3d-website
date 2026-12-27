/**
 * Site-level identity for search engines, AI crawlers and link previews.
 * Event facts stay in event.ts; this file only re-expresses them for <head>.
 */
import { event } from "./event";

/** Production origin. The apex (yugmahack.xyz) 308-redirects here. */
export const SITE_URL = "https://www.yugmahack.xyz";

const kind = event.kind; // "36-hour hackathon"

export const site = {
  url: SITE_URL,
  /** <title> for the main page (~55 chars: brand, what, where, when). */
  title: `${event.name} — ${kind} in ${event.location.city}, ${event.dateShort}`,
  /** Meta description (~155 chars). */
  description: `${event.name} is a ${event.durationHours}-hour on-site hackathon in ${event.location.city}, ${event.dateShort}, for ${event.eligibility.toLowerCase()} in teams of ${event.team.min}–${event.team.max}. Register by ${event.registrationDeadline}.`,
  /** Shorter line for social cards, where the title already carries the facts. */
  socialTitle: `${event.name} · ${kind} in ${event.location.city}`,
  socialDescription: `${event.tagline} On-site in ${event.location.city}, ${event.dateLabel}. Teams of ${event.team.min}–${event.team.max}, ${event.fee.amount} ${event.fee.label.toLowerCase()}.`,
  /** The picture shows dateLabel, format and city: retake it when they change, and raise v so apps that show links fetch the new one. */
  ogImage: { path: "/og.jpg?v=3", width: 1200, height: 630, alt: `${event.name}: a lone builder on a rooftop facing a neon city, ${kind} in ${event.location.city}` },
  logo: { path: "/icon-512.png", width: 512, height: 512 },
  locale: "en_IN",
} as const;

/**
 * Indexable pages besides the home page. Each gets its own build-time HTML file
 * (title, canonical, crawlable content) served by a rewrite in vercel.json.
 * `title` matches the document.title the page sets at runtime.
 */
export const guidelinesPage = {
  path: "/guidelines",
  /** Same page opened at the code of conduct; canonicalised to `path`. */
  aliases: ["/code-of-conduct"],
  file: "guidelines.html",
  title: `Guidelines & Code of Conduct · ${event.name}`,
  description: `Participant guidelines and code of conduct for ${event.name}, the ${kind} in ${event.location.city}: eligibility, teams, building, submitting, judging, and how to report a concern.`,
} as const;

export const travelPage = {
  path: "/travel",
  file: "travel.html",
  title: `Travel together · ${event.name}`,
  description: `Travelling to ${event.name} in ${event.location.city} from another city? Sign up and we'll connect you with other participants from your city, so you can plan the trip as a group.`,
} as const;

export const joinPage = {
  path: "/join",
  file: "join.html",
  title: `Volunteer or join the core team · ${event.name}`,
  description: `Help run ${event.name}, the ${kind} in ${event.location.city}. Join the core team (performance-based stipend of ₹5,000 to ₹15,000 for selected roles, a serious time commitment) or volunteer at the event (certificate). Teams, timeline and how to apply.`,
} as const;

export const criteriaPage = {
  path: "/criteria",
  file: "criteria.html",
  title: `Selection & winning criteria · ${event.name}`,
  description: `How teams are selected and how winners are judged at ${event.name}, the ${kind} in ${event.location.city}: the online PPT round, the shortlist, the final round and the weight of each criterion.`,
  updated: { iso: "2026-12-23", label: "23 December 2026" },
} as const;

export const sponsorPage = {
  path: "/sponsor",
  file: "sponsor.html",
  title: `Sponsor ${event.name}`,
  description: `Sponsor ${event.name}, the ${kind} in ${event.location.city}: back the prizes, set a challenge, send mentors, give tools and credits, or fuel the ${event.durationHours} hours.`,
  updated: { iso: "2026-12-23", label: "23 December 2026" },
} as const;

/** Home sections that became pages: old links like /#sponsor still land in the right place. */
export const MOVED_SECTIONS: Record<string, string> = {
  "#evaluation": criteriaPage.path,
  "#schedule": `${criteriaPage.path}#schedule`,
  "#sponsor": sponsorPage.path,
  "#join": joinPage.path,
};

/** Earlier design explorations: kept online, kept out of search results. */
export const NOINDEX_ROUTES = ["/meridian", "/cyberverse", "/digital-frontier", "/design-preview"] as const;
