import { event } from "./event";

/**
 * Participant guidelines and code of conduct, shown at /guidelines and /code-of-conduct.
 *
 * Event facts (eligibility, team size, fee, deadline, city, contact) are read from event.ts.
 * The policy lines (photo ID at check-in, AI tools allowed with disclosure, teams keep ownership
 * of their work, source code + demo as the submission, no alcohol, drugs or smoking at the venue,
 * no code written before the start) were approved by the organisers on 26 Nov 2026.
 * Still open: the exact submission format, which "will be shared at the event".
 */

export interface Rule {
  title: string;
  body: string;
}

export interface RuleGroup {
  id: string;
  title: string;
  rules: Rule[];
}

export const rulesUpdated = { label: "26 November 2026", iso: "2026-11-26" };

export const guidelines: RuleGroup[] = [
  {
    id: "eligibility",
    title: "Who can take part",
    rules: [
      {
        title: `Open to ${event.eligibility.toLowerCase()}`,
        body: "You don't need any prior hackathon experience to join.",
      },
      {
        title: "Everyone registers",
        body: `Every builder registers individually, team members included. ${event.fee.label} entry is ${event.fee.amount} ${event.fee.per}, and registration closes on ${event.registrationDeadline}.`,
      },
      {
        title: "Bring a photo ID",
        body: "Carry a valid photo ID (college, company or government-issued). You'll need it to check in at the venue.",
      },
    ],
  },
  {
    id: "teams",
    title: "Teams",
    rules: [
      {
        title: `${event.team.min} to ${event.team.max} builders`,
        body: `Teams can have ${event.team.min} to ${event.team.max} members. Solo builders are welcome.`,
      },
      {
        title: "One team each",
        body: "Each person can be on one team only.",
      },
      {
        title: "Everyone builds on-site",
        body: `${event.name} is fully on-site in ${event.location.city}. Every team member builds at the venue; remote teammates can't take part.`,
      },
    ],
  },
  {
    id: "building",
    title: "Building",
    rules: [
      {
        title: "Start when the clock starts",
        body: `All project work happens during the ${event.durationHours} hours. Come with ideas and research, but make the code, designs and assets at the event.`,
      },
      {
        title: "Open source is fair game",
        body: "Public libraries, frameworks, APIs, templates and free assets are allowed. Credit them in your README.",
      },
      {
        title: "AI tools are allowed",
        body: "Use AI assistants if they help. Tell the judges which ones you used and what for.",
      },
      {
        title: "Your work stays yours",
        body: "Your team keeps ownership of everything it builds.",
      },
      {
        title: "No recycled projects",
        body: "Submitting an existing project, or someone else's work, as your own gets a team disqualified.",
      },
    ],
  },
  {
    id: "judging",
    title: "Submitting & judging",
    rules: [
      {
        title: "Submit before time's up",
        body: `Submissions close the moment the ${event.durationHours}-hour clock stops. Work pushed after that isn't judged.`,
      },
      {
        title: "Show the code",
        body: "Submit your source code and a working demo. The exact format will be shared at the event.",
      },
      {
        title: "Demo what's real",
        body: "Present only what your team built. Mock-ups are fine if you say they're mock-ups.",
      },
      {
        title: "The judges have the final word",
        body: "The judging panel is sealed for now and will be revealed closer to the event. Its decisions are final.",
      },
    ],
  },
  {
    id: "venue",
    title: "At the venue",
    rules: [
      {
        title: "Bring your kit",
        body: "Laptop, chargers and any hardware your project needs. Label your things; you're responsible for them.",
      },
      {
        title: "Respect the space",
        body: "Follow venue rules and staff instructions, look after the equipment, and leave your area clean.",
      },
      {
        title: "No alcohol, drugs or smoking",
        body: "None of these at the venue, at any point during the event.",
      },
      {
        title: "Pace yourself",
        body: `${event.durationHours} hours is a long time. Eat, drink water and take breaks. If you need help, find an organiser.`,
      },
    ],
  },
  {
    id: "fair-play",
    title: "Fair play",
    rules: [
      {
        title: "The rules apply to everyone",
        body: "Breaking these guidelines or the code of conduct can mean disqualification or removal from the event.",
      },
      {
        title: "These may be updated",
        body: "Organisers may update these guidelines before the event. Any change will appear on this page with a new date.",
      },
    ],
  },
];

export const conduct = {
  pledge: `${event.name} is for everyone who wants to build. Be kind, play fair and make room for others. Harassment is not tolerated, in any form.`,
  commitment:
    "We're committed to a harassment-free hackathon for everyone, regardless of gender, gender identity and expression, sexual orientation, disability, appearance, body size, race, caste, ethnicity, religion, region, language, age or level of experience.",
  scope: `This code applies to everyone involved in ${event.name}: participants, mentors, judges, volunteers, partners and organisers. It covers the venue, the event's online channels, social media and anything else connected to the event.`,
  expected: [
    { title: "Be respectful", body: "Treat everyone with respect, including people you disagree with. Critique ideas, not people." },
    { title: "Be welcoming", body: "Make room for first-timers and for people who think differently from you." },
    { title: "Ask first", body: "Get consent before touching, photographing or recording anyone." },
    { title: "Look out for each other", body: "If someone seems uncomfortable or unsafe, check in with them or tell an organiser." },
    { title: "Follow safety instructions", body: "Listen to organisers, volunteers and venue staff, especially on safety." },
  ] as Rule[],
  unacceptable: [
    "Offensive comments or jokes about gender, gender identity, sexual orientation, disability, appearance, body size, race, caste, ethnicity, religion, region or language",
    "Harassment, threats, intimidation, stalking or following someone",
    "Unwelcome physical contact or sexual attention",
    "Photographing or recording people without their consent",
    "Sexual or violent imagery in projects, slides, team names or chats",
    "Repeatedly disrupting talks, demos or other teams",
    "Retaliating against anyone who reports a concern",
    "Encouraging or excusing any of the above",
  ],
  consequences: [
    "If you're asked to stop, stop straight away.",
    `Organisers may take any action they consider appropriate, including a warning, disqualification, removal from the venue or a ban from future ${event.name.split(" ")[0]} events.`,
    "Where needed, we'll involve venue security or the police.",
  ],
  report: {
    title: "Report a concern",
    body: "If you're being harassed, notice someone else being harassed, or have any other concern, tell an organiser straight away or write to us.",
    promise: "Every report is taken seriously and handled confidentially. We'll listen, act, and help you feel safe.",
    emergency: { number: "112", label: "India's national emergency number" },
  },
};

/** Index for the page's table of contents. */
export const conductSections = [
  { id: "conduct-scope", title: "Where it applies" },
  { id: "conduct-expected", title: "What we expect" },
  { id: "conduct-unacceptable", title: "Not tolerated" },
  { id: "conduct-consequences", title: "If someone breaks it" },
  { id: "report", title: "Report a concern" },
] as const;
