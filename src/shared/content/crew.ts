/**
 * Join the team: core team and volunteers. Read by the home section, a future /join page,
 * llms.txt and JSON-LD.
 *
 * Both paths use the join-team form on the Yugma website and are saved to the organiser's Google Sheet.
 * The stipend is performance-based and only for selected core roles. Never promise it to everyone.
 *
 * Confirmed by the organisers (29 Nov 2026): two separate ways in. Core team members are paid
 * a stipend and the role is a lot of work; volunteers get a certificate.
 * Everything else was drafted by Claude and approved as written by the organisers (29 Nov 2026):
 * the teams, the commitment wording, the process, the eligibility line and the FAQ. Stipend range
 * confirmed by the organisers (27 Dec 2026): ₹5,000 to ₹15,000, performance-based, selected roles
 * only. No meals, swag or letters of recommendation are promised until the organisers confirm them.
 */
import { event } from "./event";

export interface CrewPath {
  id: "core" | "volunteer";
  name: string;
  /** What you get: only confirmed rewards go first. */
  reward: string;
  summary: string;
  commitment: string[];
  gets: string[];
  teams: { id: string; title: string; body: string }[];
  /** ISO date applications close; empty = rolling, closing at the latest when the event starts. */
  closesISO: string;
}

export const crew = {
  path: "/join",
  /** Both paths apply through the form on this page. */
  applyUrl: "/join#apply",
  updated: { iso: "2026-12-08", label: "8 December 2026" },
  kicker: "Build Yugma with us",
  /** The /join page headline, two lines (the second is outlined). */
  pageTitle: ["Make Yugma", "happen."],
  title: "Run the city, not just build in it",
  lead: `${event.name} is made by people as much as by code. There are two ways to help make it happen: join the Core Managing Committee that runs it, or volunteer at the event.`,
  paths: [
    {
      id: "core",
      name: "Core Managing Committee",
      reward: "Performance-based stipend of ₹5,000 to ₹15,000 for selected roles",
      summary: "Own a part of the event, working directly with the organisers. Selected roles get a performance-based stipend of ₹5,000 to ₹15,000. It goes only to selected roles, not to every member.",
      commitment: [
        "Several hours every week from now until the event, with more in the final weeks",
        "Mostly remote planning, then on-site in Indore for the finale",
        "You own outcomes, not shifts: your part of the event is yours to deliver",
      ],
      gets: [
        "Leadership experience",
        "Direct work with the organisers",
        "Professional networking",
        "Ownership of real event operations",
        "Performance-based stipend of ₹5,000 to ₹15,000 for selected roles",
      ],
      teams: [
        { id: "marketing", title: "Marketing", body: "Posts, campaigns and the story people see before they register." },
        { id: "outreach", title: "Outreach", body: "Get builders from colleges and companies to show up." },
        { id: "partnerships", title: "Partnerships", body: "Find and look after sponsors, mentors and community partners." },
        { id: "events", title: "Event Management", body: "Venue, run-of-show and everything that has to work on the day." },
      ],
      closesISO: "",
    },
    {
      id: "volunteer",
      name: "Student Volunteers",
      reward: "Certificate",
      summary: "Help during the event and its run-up. Less time, still right in the middle of it.",
      commitment: [
        "Shifts and tasks in the run-up and during the event, plus a short briefing before",
        "On-site in Indore for your event shifts",
        "Pick the kind of work that suits you",
      ],
      gets: ["A certificate of volunteering", "Event experience", "Networking with builders and mentors"],
      teams: [
        { id: "promotions", title: "Promotions", body: "Spread the word on campus and online." },
        { id: "registration", title: "Registration", body: "Help teams register and check in smoothly." },
        { id: "support", title: "Event Support", body: "Keep teams moving on the floor: questions, setup and logistics." },
      ],
      closesISO: "",
    },
  ] as CrewPath[],
  /** Side-by-side comparison, for the page and for answer engines. */
  compare: [
    { label: "What you get", core: "Leadership experience, networking and, for selected roles, a performance-based stipend of ₹5,000 to ₹15,000", volunteer: "Certificate, event experience, networking" },
    { label: "Teams", core: "Marketing, Outreach, Partnerships, Event Management", volunteer: "Promotions, Registration, Event Support" },
    { label: "Time", core: "A lot: several hours a week, then the finale", volunteer: "Your shifts and tasks" },
    { label: "Where", core: "Remote, then on-site in Indore", volunteer: "On-site in Indore" },
  ],
  steps: [
    { title: "Apply", body: "Fill in the short form: who you are, which path and which teams interest you." },
    { title: "Talk", body: "Core committee applicants get a short call. Volunteers get a confirmation." },
    { title: "Start", body: "The committee starts right away. Volunteers join a briefing before the event." },
  ],
  rule: "If you're on the core committee or volunteering, you can't also compete in Yugma.",
  faqs: [
    {
      q: "How do I join the Yugma core committee or volunteer?",
      a: `Use the join-team form on this page: pick the core committee or volunteering, and tell us which teams interest you. You can also write to ${event.contactEmail}.`,
    },
    {
      q: "Is the Yugma core committee paid?",
      a: "Selected roles get a performance-based stipend of ₹5,000 to ₹15,000. It is not guaranteed for every member.",
    },
    { q: "What do Yugma volunteers get?", a: "Volunteers get a certificate, event experience and the chance to network with builders and mentors." },
    { q: "Can I volunteer and compete at the same time?", a: "No. Committee members and volunteers can't also compete in Yugma." },
    {
      q: "Do I need to live in Indore?",
      a: "Volunteers need to be in Indore for their event shifts. Core committee work is mostly remote until the event, then on-site in Indore.",
    },
    { q: "Do I need experience running events?", a: "No. Tell us what you're good at and which teams interest you. Core committee applicants get a short call." },
  ],
};
