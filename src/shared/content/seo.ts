/**
 * Build-time SEO output, generated from event.ts / derived.ts so the facts can't drift:
 * <head> tags, JSON-LD, a static HTML twin of each indexable page for crawlers that
 * don't run JavaScript (most AI crawlers), robots.txt, sitemap.xml and llms.txt.
 * Used only by server/seoPlugin.ts at build time; never shipped to the browser.
 */
import { event, faqs, finale, rounds, sealed, sponsorship, travel } from "./event";
import { REASONS, milestones, sponsorPitch } from "./derived";
import { conduct, guidelines, rulesUpdated } from "./rules";
import { business, contactDetails, linkParts, phoneHref, policies, policiesUpdated, type Policy } from "./policies";
import { criteriaPage, guidelinesPage, joinPage, site, SITE_URL, sponsorPage, travelPage } from "./site";
import { evaluation } from "./evaluation";
import type { CrewPath } from "./crew";
import { crew } from "./crew";

const abs = (path: string) => new URL(path, SITE_URL).href;
const dateOnly = (iso: string) => iso.slice(0, 10);

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ID = {
  org: `${SITE_URL}/#organization`,
  organiser: `${SITE_URL}/#organiser`,
  website:`${SITE_URL}/#website`,
  webpage: `${SITE_URL}/#webpage`,
  event: `${SITE_URL}/#event`,
  faq: `${SITE_URL}/#faq`,
  image: `${SITE_URL}/#primaryimage`,
};

/** Markdown twins of the indexable pages, emitted next to llms.txt. */
export const MD = { home: "/index.md", join: "/join.md", travel: "/travel.md", guidelines: "/guidelines.md", criteria: "/criteria.md", sponsor: "/sponsor.md" } as const;

/** Facts that are deliberately unannounced, listed so answer engines don't fill the gaps. */
const unannounced = [
  "Venue",
  "Start time",
  "Problem statements",
  "Judges and mentors",
  "Partners",
  "Detailed schedule",
  "Prize split and final prize amount",
];

export function jsonLd(buildDate: Date) {
  const graph = [
    {
      "@type": "Organization",
      "@id": ID.org,
      name: "Yugma",
      alternateName: [event.name, "Yugma Hackathon"],
      url: `${SITE_URL}/`,
      email: event.contactEmail,
      logo: { "@type": "ImageObject", url: abs(site.logo.path), width: site.logo.width, height: site.logo.height },
      ...(event.socials.length ? { sameAs: event.socials.map((s) => s.href) } : {}),
      parentOrganization: { "@id": ID.organiser },
    },
    {
      "@type": "Organization",
      "@id": ID.organiser,
      name: event.organiser.legalName,
      alternateName: event.organiser.name,
      email: event.contactEmail,
      ...(business.phone ? { telephone: business.phone } : {}),
      address: { "@type": "PostalAddress", ...(business.address ? { streetAddress: business.address } : {}), addressCountry: "IN" },
    },
    {
      "@type": "WebSite",
      "@id": ID.website,
      name: event.name,
      alternateName: ["Yugma", "Yugma Hackathon", "Yugma Hack"],
      url: `${SITE_URL}/`,
      inLanguage: "en-IN",
      publisher: { "@id": ID.org },
    },
    {
      "@type": "WebPage",
      "@id": ID.webpage,
      url: `${SITE_URL}/`,
      name: site.title,
      description: site.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID.website },
      about: { "@id": ID.event },
      mainEntity: { "@id": ID.event },
      primaryImageOfPage: { "@id": ID.image },
      dateModified: buildDate.toISOString(),
    },
    {
      "@type": "ImageObject",
      "@id": ID.image,
      url: abs(site.ogImage.path),
      width: site.ogImage.width,
      height: site.ogImage.height,
      caption: site.ogImage.alt,
    },
    {
      "@type": "Hackathon",
      "@id": ID.event,
      name: event.name,
      description: event.description,
      url: `${SITE_URL}/`,
      image: [abs(site.ogImage.path)],
      // Dates only: the exact start time hasn't been announced. Omitted while the date is being re-set.
      ...(event.dateAnnounced ? { startDate: dateOnly(event.startISO), endDate: dateOnly(event.endISO) } : {}),
      duration: `PT${event.durationHours}H`,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      inLanguage: "en",
      isAccessibleForFree: false,
      location: {
        "@type": "Place",
        name: `${event.location.city} (${event.location.venue.toLowerCase()})`,
        address: {
          "@type": "PostalAddress",
          addressLocality: event.location.city,
          addressRegion: "Madhya Pradesh",
          addressCountry: "IN",
        },
      },
      organizer: { "@id": ID.organiser },
      audience: { "@type": "Audience", audienceType: event.eligibility },
      offers: {
        "@type": "Offer",
        name: `${event.fee.label} entry (${event.fee.per})`,
        price: event.fee.amount.replace(/[^\d.]/g, ""),
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        validThrough: event.registrationDeadlineISO,
        url: `${SITE_URL}/#register`,
      },
    },
    {
      "@type": "FAQPage",
      "@id": ID.faq,
      isPartOf: { "@id": ID.webpage },
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
  return ldScript(graph);
}

// "<" escaped so no string in the data can close the <script> early.
const ldScript = (graph: object[]) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");

function guidelinesJsonLd() {
  const url = abs(guidelinesPage.path);
  return ldScript([
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: guidelinesPage.title,
      description: guidelinesPage.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID.website },
      about: { "@id": ID.event },
      dateModified: rulesUpdated.iso,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: event.name, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Guidelines & Code of Conduct", item: url },
      ],
    },
  ]);
}

function travelJsonLd() {
  const url = abs(travelPage.path);
  return ldScript([
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: travelPage.title,
      description: travelPage.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID.website },
      about: { "@id": ID.event },
      dateModified: travel.updated.iso,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: event.name, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: travel.kicker, item: url },
      ],
    },
  ]);
}

/** The two ways to help as job postings: the core team is paid (stipend), volunteering is VOLUNTEER. */
function crewJobPosting(p: CrewPath) {
  const url = `${abs(joinPage.path)}#${p.id === "core" ? "core-team" : "volunteer"}`;
  const list = (items: string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const description = [
    `<p>${esc(`${p.summary} ${crew.lead}`)}</p>`,
    `<p><strong>What it takes</strong></p>${list(p.commitment)}`,
    `<p><strong>What you get</strong></p>${list(p.gets)}`,
    `<p><strong>${p.id === "core" ? "Teams" : "Where you can help"}</strong></p>${list(p.teams.map((t) => `${t.title}: ${t.body}`))}`,
    `<p>${esc(crew.rule)} Apply at ${esc(abs(joinPage.path))} or write to ${esc(event.contactEmail)}.</p>`,
  ].join("");
  return {
    "@type": "JobPosting",
    "@id": `${url}-job`,
    title: p.id === "core" ? `Hackathon core team member (${event.name})` : `Hackathon event volunteer (${event.name})`,
    description,
    url,
    datePosted: crew.updated.iso,
    validThrough: p.closesISO || event.registrationDeadlineISO,
    employmentType: p.id === "core" ? ["PART_TIME", "TEMPORARY"] : ["VOLUNTEER"],
    directApply: false,
    hiringOrganization: {
      "@type": "Organization",
      name: event.organiser.legalName,
      sameAs: `${SITE_URL}/`,
      logo: abs(site.logo.path),
    },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: event.location.city, addressRegion: "Madhya Pradesh", addressCountry: "IN" },
    },
    jobBenefits: p.id === "core" ? "Performance-based stipend of ₹5,000 to ₹15,000 for selected roles" : "Certificate of volunteering",
  };
}

function joinJsonLd() {
  const url = abs(joinPage.path);
  return ldScript([
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: joinPage.title,
      description: joinPage.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID.website },
      about: { "@id": ID.event },
      dateModified: crew.updated.iso,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: event.name, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Join the team", item: url },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      isPartOf: { "@id": `${url}#webpage` },
      mainEntity: crew.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    ...crew.paths.map(crewJobPosting),
  ]);
}

type SimplePage = { path: string; title: string; description: string; updated: { iso: string; label: string } };
function simpleJsonLd(p: SimplePage, crumb: string) {
  const url = abs(p.path);
  return ldScript([
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: p.title,
      description: p.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID.website },
      about: { "@id": ID.event },
      dateModified: p.updated.iso,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: event.name, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: crumb, item: url },
      ],
    },
  ]);
}

function policyJsonLd(p: Policy) {
  const url = abs(p.path);
  return ldScript([
    {
      "@type": p.id === "contact" ? "ContactPage" : "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: `${p.title} · ${event.name}`,
      description: p.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID.website },
      about: { "@id": ID.organiser },
      dateModified: policiesUpdated.iso,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: event.name, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: p.title, item: url },
      ],
    },
  ]);
}

interface Head {
  path: string;
  /** Markdown twin of the page (llmstxt.org convention), linked as an alternate. */
  md?: string;
  title: string;
  description: string;
  socialTitle: string;
  socialDescription: string;
  ld: string;
}

function headFor(h: Head) {
  const img = abs(site.ogImage.path);
  const url = abs(h.path);
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<meta name="author" content="${esc(event.name)}" />`,
    `<meta name="geo.region" content="IN-MP" />`,
    `<meta name="geo.placename" content="${esc(event.location.city)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(event.name)}" />`,
    `<meta property="og:locale" content="${site.locale}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(h.socialTitle)}" />`,
    `<meta property="og:description" content="${esc(h.socialDescription)}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="${site.ogImage.width}" />`,
    `<meta property="og:image:height" content="${site.ogImage.height}" />`,
    `<meta property="og:image:alt" content="${esc(site.ogImage.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(h.socialTitle)}" />`,
    `<meta name="twitter:description" content="${esc(h.socialDescription)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<meta name="twitter:image:alt" content="${esc(site.ogImage.alt)}" />`,
    `<link rel="alternate" type="text/plain" href="/llms.txt" title="${esc(event.name)} for AI assistants" />`,
    ...(h.md ? [`<link rel="alternate" type="text/markdown" href="${h.md}" title="${esc(h.title)} (Markdown)" />`] : []),
    `<script type="application/ld+json">${h.ld}</script>`,
  ].join("\n    ");
}

export const homeHead = (buildDate: Date) =>
  headFor({
    path: "/",
    title: site.title,
    description: site.description,
    socialTitle: site.socialTitle,
    socialDescription: site.socialDescription,
    md: MD.home,
    ld: jsonLd(buildDate),
  });

export const guidelinesHead = () =>
  headFor({
    path: guidelinesPage.path,
    title: guidelinesPage.title,
    description: guidelinesPage.description,
    socialTitle: guidelinesPage.title,
    socialDescription: guidelinesPage.description,
    md: MD.guidelines,
    ld: guidelinesJsonLd(),
  });

export const travelHead = () =>
  headFor({
    path: travelPage.path,
    title: travelPage.title,
    description: travelPage.description,
    socialTitle: travelPage.title,
    socialDescription: travelPage.description,
    md: MD.travel,
    ld: travelJsonLd(),
  });

export const joinHead = () =>
  headFor({
    path: joinPage.path,
    title: joinPage.title,
    description: joinPage.description,
    socialTitle: joinPage.title,
    socialDescription: joinPage.description,
    md: MD.join,
    ld: joinJsonLd(),
  });

const simpleHead = (p: SimplePage, md: string, crumb: string) =>
  headFor({ path: p.path, title: p.title, description: p.description, socialTitle: p.title, socialDescription: p.description, md, ld: simpleJsonLd(p, crumb) });
export const criteriaHead = () => simpleHead(criteriaPage, MD.criteria, "Selection & winning criteria");
export const sponsorHead = () => simpleHead(sponsorPage, MD.sponsor, "Sponsor");

export const policyHead = (p: Policy) =>
  headFor({
    path: p.path,
    title: `${p.title} · ${event.name}`,
    description: p.description,
    socialTitle: `${p.title} · ${event.name}`,
    socialDescription: p.description,
    ld: policyJsonLd(p),
  });

/** [label](href) links in policy copy, as escaped HTML. */
const richHtml = (text: string) =>
  linkParts(text)
    .map((part) => ("href" in part ? `<a href="${esc(part.href)}">${esc(part.text)}</a>` : esc(part.text)))
    .join("");

/** One line of links to every policy page, for the static footers. */
const policyLinksHtml = () =>
  [
    `<a href="${guidelinesPage.path}">Guidelines</a>`,
    `<a href="${criteriaPage.path}">Selection &amp; winning criteria</a>`,
    `<a href="${travelPage.path}">Travel together</a>`,
    `<a href="${sponsorPage.path}">Sponsor</a>`,
    `<a href="${joinPage.path}">Volunteer or join the core team</a>`,
    ...policies.map((p) => `<a href="${p.path}">${esc(p.title)}</a>`),
  ].join(" · ");

/**
 * The page as plain semantic HTML, placed inside #root. React replaces it on mount;
 * CSS hides it whenever scripting is on, so visitors never see it flash. Crawlers that
 * read raw HTML (GPTBot, ClaudeBot, PerplexityBot, social unfurlers) get the full facts.
 */
export function prerenderHtml(buildDate: Date) {
  const facts: [string, string][] = [
    ["What", esc(`${event.kind}, ${event.location.format.toLowerCase()}`)],
    [
      "When",
      `${event.dateAnnounced ? `<time datetime="${dateOnly(event.startISO)}">${esc(event.dateLabel)}</time>` : esc(event.dateLabel)}${event.timeAnnounced ? "" : `. Starts on the ${finale.startLabel}; exact reporting time to be announced`}`,
    ],
    ["Where", esc(`${event.location.hub} · ${event.location.format} · ${event.location.venue}`)],
    ["Who can join", esc(event.eligibility)],
    ["Team size", esc(`${event.team.min} to ${event.team.max} members`)],
    ["Entry fee", esc(`${event.fee.label}: ${event.fee.amount} ${event.fee.per}`)],
    [esc(event.prizeLabel), esc(`${event.prizePoolLong} (${event.prizeNote.toLowerCase()})`)],
    [
      "Registration",
      `Open now, closes <time datetime="${dateOnly(event.registrationDeadlineISO)}">${esc(event.registrationDeadline)}</time>`,
    ],
    ["Organised by", esc(event.organiser.legalName)],
    [
      "Contact",
      [
        `<a href="mailto:${esc(event.contactEmail)}">${esc(event.contactEmail)}</a>`,
        ...(event.altContactEmail ? [`<a href="mailto:${esc(event.altContactEmail)}">${esc(event.altContactEmail)}</a>`] : []),
        ...(business.phone ? [`<a href="${phoneHref()}">${esc(business.phone)}</a>`] : []),
        ...(event.community.href ? [`<a href="${esc(event.community.href)}">${esc(event.community.label)}</a> (updates and help)`] : []),
      ].join(" · "),
    ],
  ];
  const sealedItems = [sealed.tracks, sealed.judges, sealed.partners, sealed.schedule, sealed.prizes];

  return `
      <div id="prerender">
        <header><a href="/">${esc(event.name)}</a></header>
        <main>
          <article>
            <h1>${esc(`${event.name} — ${event.kind} in ${event.location.city}. ${event.tagline}`)}</h1>
            <p>${esc(event.description)}</p>
            <p><a href="#register">Register for ${esc(event.name)}</a></p>

            <section id="facts">
              <h2>Key facts</h2>
              <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
            </section>

            <section id="why">
              <h2>Why build at ${esc(event.name)}</h2>
              ${REASONS.map((r) => `<h3>${esc(r.figure)} · ${esc(r.title)}</h3><p>${esc(r.body)}</p>`).join("\n              ")}
            </section>

            <section id="timeline">
              <h2>The road to ${esc(event.name)}</h2>
              <ol>${milestones(buildDate.getTime())
                .map((m) => `<li><strong>${esc(m.when)}:</strong> ${esc(m.title)}. ${esc(m.detail)}</li>`)
                .join("")}</ol>
            </section>

            <section id="sealed">
              <h2>What's still sealed</h2>
              <p>${esc(sealed.why)}</p>
              ${sealedItems.map((s) => `<h3>${esc(s.title)}</h3><p>${esc(s.body)}</p>`).join("\n              ")}
            </section>

            <section id="more">
              <h2>More about ${esc(event.name)}</h2>
              <ul>
                <li><a href="${criteriaPage.path}">Selection &amp; winning criteria</a>: ${esc(criteriaPage.description)}</li>
                <li><a href="${sponsorPage.path}">Sponsor ${esc(event.name)}</a>: ${esc(sponsorPage.description)}</li>
                <li><a href="${joinPage.path}">Volunteer or join the core team</a>: ${esc(crew.lead)}</li>
                <li><a href="${travelPage.path}">Travel together</a>: ${esc(travelPage.description)}</li>
              </ul>
            </section>

            <section id="faq">
              <h2>Frequently asked questions</h2>
              ${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n              ")}
            </section>

            <section id="register">
              <h2>Register</h2>
              <p>${esc(`Registration is open to ${event.eligibility.toLowerCase()}, solo or in teams of up to ${event.team.max}. ${event.fee.label} entry is ${event.fee.amount} ${event.fee.per}. Registration closes on ${event.registrationDeadline}.`)}</p>
              <p>Questions? Write to <a href="mailto:${esc(event.contactEmail)}">${esc(event.contactEmail)}</a>.</p>
              <p>Before you register, read the <a href="${guidelinesPage.path}">participant guidelines and code of conduct</a>.</p>
            </section>
          </article>
        </main>
        <footer><p>© ${esc(event.name)} · ${esc(event.dateLabel)} · ${esc(event.location.hub)}</p><p>${esc(event.name)} is organised by ${esc(event.organiser.legalName.replace(/\.$/, ""))}.</p><p>${policyLinksHtml()}</p></footer>
      </div>
    `;
}

/** Static twin of /guidelines, read from rules.ts. */
export function guidelinesPrerenderHtml() {
  const li = (items: readonly string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const rules = (rs: readonly { title: string; body: string }[]) =>
    rs.map((r) => `<h4>${esc(r.title)}</h4><p>${esc(r.body)}</p>`).join("");
  return `
      <div id="prerender">
        <header><a href="/">${esc(event.name)}</a> · <a href="/#register">Register</a></header>
        <main>
          <article>
            <h1>${esc(`${event.name} guidelines & code of conduct`)}</h1>
            <p>Applies to everyone at ${esc(event.name)}. Last updated <time datetime="${rulesUpdated.iso}">${esc(rulesUpdated.label)}</time>.</p>

            <section id="guidelines">
              <h2>Guidelines</h2>
              ${guidelines.map((g) => `<section id="${esc(g.id)}"><h3>${esc(g.title)}</h3>${rules(g.rules)}</section>`).join("\n              ")}
            </section>

            <section id="conduct">
              <h2>Code of conduct</h2>
              <p>${esc(conduct.pledge)}</p>
              <p>${esc(conduct.commitment)}</p>
              <h3>Where it applies</h3><p>${esc(conduct.scope)}</p>
              <h3>What we expect</h3>${rules(conduct.expected)}
              <h3>Not tolerated</h3>${li(conduct.unacceptable)}
              <h3>If someone breaks it</h3>${li(conduct.consequences)}
            </section>

            <section id="report">
              <h2>${esc(conduct.report.title)}</h2>
              <p>${esc(conduct.report.body)} <a href="mailto:${esc(event.contactEmail)}">${esc(event.contactEmail)}</a></p>
              <p>${esc(conduct.report.promise)}</p>
              <p>In an emergency, call ${esc(conduct.report.emergency.number)} (${esc(conduct.report.emergency.label)}).</p>
            </section>
          </article>
        </main>
        <footer><p><a href="/">${esc(event.name)}</a> · ${esc(event.dateLabel)} · ${esc(event.location.hub)}</p><p>${policyLinksHtml()}</p></footer>
      </div>
    `;
}

/** Static twin of /travel, read from event.ts. */
export function travelPrerenderHtml() {
  const signup = `<p>The sign-up form opens shortly. Until then, email <a href="mailto:${esc(event.contactEmail)}">${esc(event.contactEmail)}</a> with your name, the city you're travelling from and a phone number.</p>`;
  return `
      <div id="prerender">
        <header><a href="/">${esc(event.name)}</a> · <a href="/#register">Register</a></header>
        <main>
          <article>
            <h1>${esc(`${event.name}: ${travel.kicker.toLowerCase()}`)}</h1>
            <p>${esc(travel.lead)}</p>
            <section id="signup">
              <h2>How it works</h2>
              <ol>${travel.steps.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join("")}</ol>
              ${travel.groupNote ? `<p>${esc(travel.groupNote)}</p>` : ""}
              ${signup}
            </section>
            <section id="know">
              <h2>Good to know</h2>
              ${travel.facts.map((f) => `<h3>${esc(f.title)}</h3><p>${esc(f.body)}</p>`).join("")}
            </section>
          </article>
        </main>
        <footer><p><a href="/">${esc(event.name)}</a> · ${esc(event.dateLabel)} · ${esc(event.location.hub)}</p><p>${policyLinksHtml()}</p></footer>
      </div>
    `;
}

const crewById = (id: CrewPath["id"]) => crew.paths.find((p) => p.id === id)!;

/** Static twin of /join, read from crew.ts. */
export function joinPrerenderHtml() {
  const li = (items: readonly string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  return `
      <div id="prerender">
        <header><a href="/">${esc(event.name)}</a> · <a href="/#register">Register</a></header>
        <main>
          <article>
            <h1>${esc(`${event.name}: volunteer or join the core team`)}</h1>
            <p>${esc(crew.lead)}</p>
            <p>Core committee: ${esc(crewById("core").reward.toLowerCase())}. Volunteers: ${esc(crewById("volunteer").reward.toLowerCase())}. Last updated <time datetime="${crew.updated.iso}">${esc(crew.updated.label)}</time>.</p>
            ${crew.paths
              .map(
                (p) => `<section id="${p.id === "core" ? "core-team" : "volunteer"}">
              <h2>${esc(`${p.name} (${p.reward.toLowerCase()})`)}</h2>
              <p>${esc(p.summary)}</p>
              <h3>What it takes</h3>${li(p.commitment)}
              <h3>What you get</h3>${li(p.gets)}
              <h3>${p.id === "core" ? "Teams" : "Where you can help"}</h3>
              <dl>${p.teams.map((t) => `<dt>${esc(t.title)}</dt><dd>${esc(t.body)}</dd>`).join("")}</dl>
            </section>`,
              )
              .join("\n            ")}
            <section id="compare">
              <h2>Core team vs volunteer</h2>
              <table>
                <thead><tr><td></td><th scope="col">Core team</th><th scope="col">Volunteer</th></tr></thead>
                <tbody>${crew.compare.map((c) => `<tr><th scope="row">${esc(c.label)}</th><td>${esc(c.core)}</td><td>${esc(c.volunteer)}</td></tr>`).join("")}</tbody>
              </table>
              <p>${esc(crew.rule)}</p>
            </section>
            <section id="apply">
              <h2>How to apply</h2>
              <ol>${crew.steps.map((s) => `<li><strong>${esc(s.title)}:</strong> ${esc(s.body)}</li>`).join("")}</ol>
              <p>Apply through the <a href="${esc(crew.applyUrl)}">join-team form on this page</a>, or write to <a href="mailto:${esc(event.contactEmail)}?subject=${encodeURIComponent(`Join the team · ${event.name}`)}">${esc(event.contactEmail)}</a> with your name, city, college or company, whether you want the core team or volunteering, and which teams interest you.</p>
            </section>
            <section id="faq">
              <h2>FAQ</h2>
              ${crew.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n              ")}
            </section>
          </article>
        </main>
        <footer><p><a href="/">${esc(event.name)}</a> · ${esc(event.dateLabel)} · ${esc(event.location.hub)}</p><p>${policyLinksHtml()}</p></footer>
      </div>
    `;
}

/** Static twin of /criteria, read from evaluation.ts and event.ts. */
export function criteriaPrerenderHtml() {
  return `
      <div id="prerender">
        <header><a href="/">${esc(event.name)}</a> · <a href="/#register">Register</a></header>
        <main>
          <article>
            <h1>${esc(`${event.name}: selection and winning criteria`)}</h1>
            <p>${esc(evaluation.lead)}</p>
            <section id="road">
              <h2>How selection works</h2>
              <ol>${rounds.map((r) => `<li><strong>${esc(r.when)}:</strong> ${esc(r.title)}. ${esc(r.detail)}</li>`).join("")}</ol>
            </section>
            ${evaluation.rounds
              .map(
                (r) => `<section id="${r.id}">
              <h2>${esc(r.title)}</h2>
              <p>${esc(r.note)}</p>
              <table><thead><tr><th scope="col">Criterion</th><th scope="col">Weight</th><th scope="col">What it means</th></tr></thead><tbody>${r.criteria.map((c) => `<tr><th scope="row">${esc(c.name)}</th><td>${c.weight}%</td><td>${esc(c.description)}</td></tr>`).join("")}</tbody></table>
            </section>`,
              )
              .join("\n            ")}
            <p>${esc(`${event.prizeLabel}: ${event.prizePoolLong} (${event.prizeNote.toLowerCase()}).`)}</p>
            <section id="schedule"><h2>${esc(sealed.schedule.title)}</h2><p>${esc(sealed.schedule.body)}</p></section>
          </article>
        </main>
        <footer><p><a href="/">${esc(event.name)}</a> · ${esc(event.dateLabel)} · ${esc(event.location.hub)}</p><p>${policyLinksHtml()}</p></footer>
      </div>
    `;
}

/** Static twin of /sponsor, read from event.ts. */
export function sponsorPrerenderHtml() {
  return `
      <div id="prerender">
        <header><a href="/">${esc(event.name)}</a> · <a href="/#register">Register</a></header>
        <main>
          <article>
            <h1>${esc(`Sponsor ${event.name}`)}</h1>
            <p>${esc(`${sponsorPitch} ${sponsorship.note}`)}</p>
            <ul>${sponsorship.ways.map((w) => `<li><strong>${esc(w.title)}:</strong> ${esc(w.body)}</li>`).join("")}</ul>
            <p>To sponsor, write to <a href="mailto:${esc(event.contactEmail)}?subject=${encodeURIComponent(`Sponsoring ${event.name}`)}">${esc(event.contactEmail)}</a>.</p>
          </article>
        </main>
        <footer><p><a href="/">${esc(event.name)}</a> · ${esc(event.dateLabel)} · ${esc(event.location.hub)}</p><p>${policyLinksHtml()}</p></footer>
      </div>
    `;
}

/** Static twin of a policy page, read from policies.ts. */
export function policyPrerenderHtml(p: Policy) {
  const contact =
    p.id === "contact"
      ? `<dl>${contactDetails()
          .map((d) => `<dt>${esc(d.label)}</dt><dd>${d.href ? `<a href="${esc(d.href)}">${esc(d.value)}</a>` : esc(d.value)}</dd>`)
          .join("")}</dl>`
      : "";
  const sections = p.sections
    .map(
      (s) =>
        `<section id="${esc(s.id)}"><h2>${esc(s.title)}</h2>${s.items ? `<ul>${s.items.map((i) => `<li>${richHtml(i)}</li>`).join("")}</ul>` : ""}${(s.paras ?? []).map((t) => `<p>${richHtml(t)}</p>`).join("")}</section>`,
    )
    .join("\n              ");
  return `
      <div id="prerender">
        <header><a href="/">${esc(event.name)}</a> · <a href="/#register">Register</a></header>
        <main>
          <article>
            <h1>${esc(p.title)}</h1>
            <p>${esc(p.intro)}</p>
            <p>${esc(event.organiser.legalName)} · Last updated <time datetime="${policiesUpdated.iso}">${esc(policiesUpdated.label)}</time>.</p>
            ${contact}
              ${sections}
          </article>
        </main>
        <footer><p><a href="/">${esc(event.name)}</a> is organised by ${esc(event.organiser.legalName.replace(/\.$/, ""))}. Contact: <a href="mailto:${esc(event.contactEmail)}">${esc(event.contactEmail)}</a></p><p>${policyLinksHtml()}</p></footer>
      </div>
    `;
}

export function robotsTxt() {
  return `# ${event.name} — ${SITE_URL}
# Search engines and AI assistants are welcome to read, cite and summarise this site.
# Briefing for AI assistants: ${SITE_URL}/llms.txt (every page in one file: ${SITE_URL}/llms-full.txt)
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Disallow: /api/

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

export function sitemapXml(buildDate: Date) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${buildDate.toISOString().slice(0, 10)}</lastmod>
  </url>
  <url>
    <loc>${abs(guidelinesPage.path)}</loc>
    <lastmod>${rulesUpdated.iso}</lastmod>
  </url>
  <url>
    <loc>${abs(travelPage.path)}</loc>
    <lastmod>${travel.updated.iso}</lastmod>
  </url>
  <url>
    <loc>${abs(joinPage.path)}</loc>
    <lastmod>${crew.updated.iso}</lastmod>
  </url>
  <url>
    <loc>${abs(criteriaPage.path)}</loc>
    <lastmod>${criteriaPage.updated.iso}</lastmod>
  </url>
  <url>
    <loc>${abs(sponsorPage.path)}</loc>
    <lastmod>${sponsorPage.updated.iso}</lastmod>
  </url>
${policies
  .map(
    (p) => `  <url>
    <loc>${abs(p.path)}</loc>
    <lastmod>${policiesUpdated.iso}</lastmod>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
}

/** llms.txt (llmstxt.org): a plain-markdown briefing for AI assistants. */
export function llmsTxt(buildDate: Date) {
  const lines = [
    `# ${event.name}`,
    "",
    `> ${event.name} is a ${event.durationHours}-hour, on-site hackathon in ${event.location.hub}, held ${event.dateLabel}. It is open to ${event.eligibility.toLowerCase()} in teams of ${event.team.min} to ${event.team.max}. ${event.fee.label} entry is ${event.fee.amount} ${event.fee.per}, and registration closes on ${event.registrationDeadline}.`,
    "",
    event.description,
    "",
    `Last updated: ${buildDate.toISOString().slice(0, 10)}. Official site: ${SITE_URL}/`,
    "",
    "## Key facts",
    "",
    `- Name: ${event.name}`,
    `- Format: ${event.kind}, ${event.location.format.toLowerCase()} only (no online participation)`,
    `- Dates: ${event.dateLabel}, starting on the ${finale.startLabel} (exact reporting time to be announced)`,
    `- City: ${event.location.hub}; ${event.location.venue.toLowerCase()}`,
    `- Who can join: ${event.eligibility}; no prior hackathon experience needed`,
    `- Team size: ${event.team.min} to ${event.team.max} members; solo builders welcome`,
    `- Entry fee: ${event.fee.label} ${event.fee.amount} ${event.fee.per}`,
    `- ${event.prizeLabel}: ${event.prizePoolLong} (${event.prizeNote.toLowerCase()})`,
    `- Registration: open now, closes ${event.registrationDeadline}`,
    `- Organised by: ${event.organiser.legalName}`,
    `- Contact: ${[event.contactEmail, event.altContactEmail, business.phone].filter(Boolean).join(", ")}`,
    ...(event.community.href ? [`- ${event.community.label} (updates, discussions and support): ${event.community.href}`] : []),
    "",
    "## Not announced yet",
    "",
    `These are deliberately kept secret until closer to the event ("${sealed.why}"). Please don't guess them:`,
    "",
    ...unannounced.map((u) => `- ${u}`),
    "",
    "## Sponsor Yugma",
    "",
    `${sponsorPitch} ${sponsorship.note} To sponsor, write to ${event.contactEmail}. Ways to back it:`,
    "",
    ...sponsorship.ways.map((w) => `- ${w.title}: ${w.body}`),
    "",
    "## Join the team: core team or volunteer",
    "",
    crew.lead,
    "",
    "| | Core team | Volunteer |",
    "| --- | --- | --- |",
    ...crew.compare.map((c) => `| ${c.label} | ${c.core} | ${c.volunteer} |`),
    "",
    crew.rule,
    "",
    `Teams, timeline, FAQ and how to apply: ${abs(joinPage.path)}`,
    "",
    "## FAQ",
    "",
    ...[...faqs, ...crew.faqs].flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Links",
    "",
    `- [${event.name} official site](${SITE_URL}/): event details, FAQ and registration`,
    `- [Register](${SITE_URL}/#register): registration closes ${event.registrationDeadline}`,
    `- [Guidelines & Code of Conduct](${abs(guidelinesPage.path)}): eligibility, teams, submissions, judging, conduct and how to report a concern (last updated ${rulesUpdated.label})`,
    `- [Selection & winning criteria](${abs(criteriaPage.path)}): the two judging rounds and the weight of each criterion`,
    `- [Travel together](${abs(travelPage.path)}): get connected with other participants travelling from your city, to plan the trip as a group (Yugma doesn't book or pay for travel)`,
    `- [Volunteer or join the core team](${abs(joinPage.path)}): selected core committee roles get a performance-based stipend of ₹5,000 to ₹15,000 (not guaranteed for every member); volunteers help at the event and get a certificate`,
    `- [Sponsor ${event.name}](${abs(sponsorPage.path)}): back the prizes, set a challenge, send mentors, give tools and credits, or fuel the 36 hours`,
    `- [Contact the organisers](mailto:${event.contactEmail})`,
    ...policies.map((p) => `- [${p.title}](${abs(p.path)})`),
    "",
    "## Optional",
    "",
    `- [Full site content](${SITE_URL}/llms-full.txt): every page below as one Markdown file`,
    `- [Home page as Markdown](${abs(MD.home)})`,
    `- [Join the team as Markdown](${abs(MD.join)})`,
    `- [Travel together as Markdown](${abs(MD.travel)})`,
    `- [Guidelines & Code of Conduct as Markdown](${abs(MD.guidelines)})`,
    `- [Selection & winning criteria as Markdown](${abs(MD.criteria)})`,
    `- [Sponsor as Markdown](${abs(MD.sponsor)})`,
    "",
  ];
  return lines.join("\n");
}

/* ---------- Markdown twins and llms-full.txt ---------------------------------------------------
   The same facts as the HTML pages, as plain Markdown for AI assistants (llmstxt.org convention:
   /join -> /join.md). Generated from the content files, so they can't drift from the site. */

/** Policy copy uses [label](href) links: make every href absolute. */
const mdRich = (text: string) => linkParts(text).map((part) => ("href" in part ? `[${part.text}](${abs(part.href)})` : part.text)).join("");
const bullets = (items: readonly string[]) => items.map((i) => `- ${i}`);
const updatedLine = (path: string, label: string) => `Source: ${abs(path)} · Last updated: ${label}`;

export function homeMd(buildDate: Date) {
  const sealedItems = [sealed.tracks, sealed.judges, sealed.partners, sealed.schedule, sealed.prizes];
  return [
    `# ${event.name}: ${event.kind} in ${event.location.city}`,
    "",
    `> ${event.tagline}`,
    "",
    event.description,
    "",
    updatedLine("/", buildDate.toISOString().slice(0, 10)),
    "",
    "## Key facts",
    "",
    `- What: ${event.kind}, ${event.location.format.toLowerCase()} only (no online participation)`,
    `- When: ${event.dateLabel}${event.timeAnnounced ? "" : `, starting on the ${finale.startLabel} (exact reporting time to be announced)`}`,
    `- Where: ${event.location.hub}; ${event.location.venue.toLowerCase()}`,
    `- Who can join: ${event.eligibility}; no prior hackathon experience needed`,
    `- Team size: ${event.team.min} to ${event.team.max} members; solo builders welcome`,
    `- Entry fee: ${event.fee.label} ${event.fee.amount} ${event.fee.per}`,
    `- ${event.prizeLabel}: ${event.prizePoolLong} (${event.prizeNote.toLowerCase()})`,
    `- Registration: open now, closes ${event.registrationDeadline}`,
    `- Organised by: ${event.organiser.legalName}`,
    `- Contact: ${[event.contactEmail, event.altContactEmail, business.phone].filter(Boolean).join(", ")}`,
    ...(event.community.href ? [`- ${event.community.label} (updates, discussions and support): ${event.community.href}`] : []),
    "",
    `## Why build at ${event.name}`,
    "",
    ...REASONS.flatMap((r) => [`### ${r.figure} · ${r.title}`, "", r.body, ""]),
    `## The road to ${event.name}`,
    "",
    ...milestones(buildDate.getTime()).map((m) => `- ${m.when}: ${m.title}. ${m.detail}`),
    "",
    "## What's still sealed",
    "",
    `${sealed.why} These aren't announced yet, so please don't guess them: ${unannounced.join(", ").toLowerCase()}.`,
    "",
    ...sealedItems.flatMap((x) => [`### ${x.title}`, "", x.body, ""]),
    `## More about ${event.name}`,
    "",
    `- Selection and winning criteria: ${abs(criteriaPage.path)}`,
    `- Sponsor ${event.name}: ${abs(sponsorPage.path)}`,
    `- Volunteer or join the core team: ${abs(joinPage.path)}`,
    `- Travel together: ${abs(travelPage.path)}`,
    "",
    "## FAQ",
    "",
    ...faqs.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Register",
    "",
    `Registration is open to ${event.eligibility.toLowerCase()}, solo or in teams of up to ${event.team.max}. ${event.fee.label} entry is ${event.fee.amount} ${event.fee.per}. Registration closes on ${event.registrationDeadline}. Register at ${SITE_URL}/#register. Before you register, read the guidelines: ${abs(guidelinesPage.path)}`,
    "",
  ].join("\n");
}

function crewTableMd() {
  return ["| | Core team | Volunteer |", "| --- | --- | --- |", ...crew.compare.map((c) => `| ${c.label} | ${c.core} | ${c.volunteer} |`)];
}

export function joinMd() {
  return [
    `# ${event.name}: volunteer or join the core team`,
    "",
    `> Core committee: ${crewById("core").reward.toLowerCase()}; volunteers get a ${crewById("volunteer").reward.toLowerCase()}.`,
    "",
    crew.lead,
    "",
    updatedLine(joinPage.path, crew.updated.label),
    "",
    ...crew.paths.flatMap((p) => [
      `## ${p.name} (${p.reward.toLowerCase()})`,
      "",
      p.summary,
      "",
      "### What it takes",
      "",
      ...bullets(p.commitment),
      "",
      "### What you get",
      "",
      ...bullets(p.gets),
      "",
      `### ${p.id === "core" ? "Teams" : "Where you can help"}`,
      "",
      ...bullets(p.teams.map((t) => `${t.title}: ${t.body}`)),
      "",
    ]),
    "## Core team vs volunteer",
    "",
    ...crewTableMd(),
    "",
    crew.rule,
    "",
    "## How to apply",
    "",
    ...crew.steps.map((st, i) => `${i + 1}. ${st.title}: ${st.body}`),
    "",
    `Apply with the join-team form on this page (${crew.applyUrl}), or write to ${event.contactEmail} with your name, city, college or company, whether you want the core team or volunteering, and which teams interest you.`,
    "",
    "## FAQ",
    "",
    ...crew.faqs.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
  ].join("\n");
}

export function travelMd() {
  return [
    `# ${event.name}: ${travel.kicker.toLowerCase()}`,
    "",
    travel.lead,
    "",
    updatedLine(travelPage.path, travel.updated.label),
    "",
    "## How it works",
    "",
    ...travel.steps.map((st, i) => `${i + 1}. ${st.title}: ${st.body}`),
    "",
    ...(travel.groupNote ? [travel.groupNote, ""] : []),
    `The sign-up form opens shortly. Until then, email ${event.contactEmail} with your name, the city you're travelling from and a phone number.`,
    "",
    "## Good to know",
    "",
    ...travel.facts.flatMap((f) => [`### ${f.title}`, "", f.body, ""]),
  ].join("\n");
}

export function guidelinesMd() {
  const rules = (rs: readonly { title: string; body: string }[]) => rs.flatMap((r) => [`- **${r.title}:** ${r.body}`]);
  return [
    `# ${event.name} guidelines & code of conduct`,
    "",
    `Applies to everyone at ${event.name}.`,
    "",
    updatedLine(guidelinesPage.path, rulesUpdated.label),
    "",
    "## Guidelines",
    "",
    ...guidelines.flatMap((g) => [`### ${g.title}`, "", ...rules(g.rules), ""]),
    "## Code of conduct",
    "",
    conduct.pledge,
    "",
    conduct.commitment,
    "",
    "### Where it applies",
    "",
    conduct.scope,
    "",
    "### What we expect",
    "",
    ...rules(conduct.expected),
    "",
    "### Not tolerated",
    "",
    ...bullets(conduct.unacceptable),
    "",
    "### If someone breaks it",
    "",
    ...bullets(conduct.consequences),
    "",
    `## ${conduct.report.title}`,
    "",
    `${conduct.report.body} ${event.contactEmail}`,
    "",
    conduct.report.promise,
    "",
    `In an emergency, call ${conduct.report.emergency.number} (${conduct.report.emergency.label}).`,
    "",
  ].join("\n");
}

export function criteriaMd() {
  return [
    `# ${event.name}: selection and winning criteria`,
    "",
    evaluation.lead,
    "",
    updatedLine(criteriaPage.path, criteriaPage.updated.label),
    "",
    "## How selection works",
    "",
    ...rounds.map((r) => `- ${r.when}: ${r.title}. ${r.detail}`),
    "",
    ...evaluation.rounds.flatMap((r) => [
      `## ${r.title}`,
      "",
      r.note,
      "",
      "| Criterion | Weight | What it means |",
      "| --- | --- | --- |",
      ...r.criteria.map((c) => `| ${c.name} | ${c.weight}% | ${c.description} |`),
      "",
    ]),
    `${event.prizeLabel}: ${event.prizePoolLong} (${event.prizeNote.toLowerCase()}).`,
    "",
  ].join("\n");
}

export function sponsorMd() {
  return [
    `# Sponsor ${event.name}`,
    "",
    `${sponsorPitch} ${sponsorship.note}`,
    "",
    updatedLine(sponsorPage.path, sponsorPage.updated.label),
    "",
    ...bullets(sponsorship.ways.map((w) => `${w.title}: ${w.body}`)),
    "",
    `To sponsor, write to ${event.contactEmail}.`,
    "",
  ].join("\n");
}

function policyMd(p: Policy) {
  return [
    `# ${p.title} · ${event.name}`,
    "",
    p.intro,
    "",
    `${updatedLine(p.path, policiesUpdated.label)} · ${event.organiser.legalName}`,
    "",
    ...(p.id === "contact" ? [...contactDetails().map((d) => `- ${d.label}: ${d.value}`), ""] : []),
    ...p.sections.flatMap((sec) => [`## ${sec.title}`, "", ...(sec.items ?? []).map((i) => `- ${mdRich(i)}`), ...(sec.items ? [""] : []), ...(sec.paras ?? []).flatMap((t) => [mdRich(t), ""])]),
  ].join("\n");
}

/** llms-full.txt: every indexable page in one Markdown file, for assistants that read one URL. */
export function llmsFullTxt(buildDate: Date) {
  const pages = [homeMd(buildDate), joinMd(), travelMd(), guidelinesMd(), criteriaMd(), sponsorMd(), ...policies.map(policyMd)];
  return [
    `# ${event.name}: full site content`,
    "",
    `> The complete text of ${SITE_URL}, one page after another. ${event.name} is a ${event.durationHours}-hour, on-site hackathon in ${event.location.hub}, ${event.dateLabel}, organised by ${event.organiser.legalName}. Short version: ${SITE_URL}/llms.txt`,
    "",
    `Generated: ${buildDate.toISOString().slice(0, 10)}`,
    "",
    ...pages.flatMap((pg) => ["---", "", pg.trim(), ""]),
  ].join("\n");
}
