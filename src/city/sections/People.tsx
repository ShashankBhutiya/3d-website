import { Fragment } from "react";
import { judges, sealed } from "../../shared/content/event";
import { mentorsJudges, organizers, safeLinkedIn, type PersonCard } from "../../shared/content/people";
import { Arrow } from "./Chrome";
import { Cipher, Redacted, SealStamp } from "./Sealed";
import vvdxLogo from "../assets/partners/vvdx.jpg";
import skillfulLogo from "../assets/partners/skillful-night.webp";
import osenLogo from "../assets/partners/osen-night.webp";
import craftoraLogo from "../assets/partners/craftora-white.png";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** One person: photo (or a monogram when there is none), name, title, LinkedIn. Used by judges and organizers. */
export function PersonTile({ p, tone }: { p: PersonCard; tone: "cool" | "warm" }) {
  const link = safeLinkedIn(p.linkedin);
  return (
    <li className={`cy-person cy-person--${tone}`} data-reveal>
      <div className="cy-person__frame">
        {p.photo ? <img src={p.photo} alt={`Photo of ${p.name}`} loading="lazy" width={320} height={320} /> : <span className="cy-person__mono" aria-hidden>{initials(p.name)}</span>}
      </div>
      <h3 className="cy-person__name">{p.name}</h3>
      <p className="cy-person__title">{p.title}</p>
      {link && (
        <a className="cy-person__in cy-label" href={link} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on LinkedIn (opens in a new tab)`}>
          LinkedIn <Arrow />
        </a>
      )}
    </li>
  );
}

/* 7 · Judges — rolled like the end credits of a film, over a dimmed city.
   Until they're announced the credits roll anyway, every name redacted. */
export function Judges() {
  // Cards come from shared/content/mentors-judges.json. While that list is empty the section stays classified.
  const cards = mentorsJudges.length > 0;
  const revealed = cards || judges.length > 0;
  return (
    <section id="judges" className="cy-section cy-judges" data-dim="0.96" aria-labelledby="cy-judges-title">
      <div className="cy-wrap">
        <header className="cy-credits__head">
          <p className="cy-label cy-plate" data-reveal>
            Judges &amp; mentors
          </p>
          <h2 id="cy-judges-title" className="cy-h2 cy-h2--center" data-chars>
            {revealed ? "Mentors & Judges" : "Classified"}
          </h2>
          {!revealed && (
            <p className="cy-credits__lead" data-reveal>
              {sealed.judges.body}
            </p>
          )}
        </header>
        {cards ? (
          <ul className="cy-people">
            {mentorsJudges.map((p) => (
              <PersonTile key={p.name} p={p} tone="cool" />
            ))}
          </ul>
        ) : revealed ? (
          <ul className="cy-credits">
            {judges.map((j) => (
              <li key={j.name} className="cy-credit" data-reveal>
                <span className="cy-credit__role cy-label">
                  {j.role} · {j.org}
                </span>
                <span className="cy-credit__name">{j.name}</span>
                <span className="cy-credit__focus">{j.focus}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="cy-credits cy-credits--sealed" aria-hidden>
            {[
              [38, 62],
              [30, 74],
              [44, 56],
            ].map(([role, name], i) => (
              <div key={i} className="cy-credit" data-reveal>
                <span className="cy-credit__role">
                  <Redacted widths={[role]} />
                </span>
                <span className="cy-credit__name">
                  <Redacted widths={[name]} />
                </span>
                <Cipher length={12} className="cy-credit__focus" />
              </div>
            ))}
            <SealStamp />
          </div>
        )}
      </div>
    </section>
  );
}

type PartnerCard = {
  name: string;
  nameLinks?: { label: string; href: string }[];
  iconOnly?: boolean;
  tier: string;
  description: string;
  links: { label: string; href: string; kind: "website" | "linkedin" | "x" | "instagram" }[];
  variant: "dark" | "light";
  logoFrame?: "default" | "light";
  separator?: string;
  logo: { src: string; alt: string; className?: string }[];
};

const PARTNER_CARDS: PartnerCard[] = [
  {
    name: "VVDx",
    nameLinks: [{ label: "VVDx", href: "https://vvdx.in" }],
    tier: "Sponsor",
    description: "Event sponsor",
    links: [{ label: "Visit website", href: "https://vvdx.in", kind: "website" }],
    logo: [{ src: vvdxLogo, alt: "VVDx logo" }],
    variant: "dark",
  },
  {
    name: "Skillful × OSEN",
    nameLinks: [
      { label: "Skillful", href: "https://www.skillfulglobal.com/" },
      { label: "OSEN", href: "https://osen.live" },
    ],
    tier: "Collaboration Partner",
    description: "Official collaboration partner",
    links: [
      { label: "Skillful website", href: "https://www.skillfulglobal.com/", kind: "website" },
      { label: "Skillful LinkedIn", href: "https://www.linkedin.com/company/skillfulforcorporate/", kind: "linkedin" },
      { label: "OSEN website", href: "https://osen.live", kind: "website" },
      { label: "OSEN LinkedIn", href: "https://www.linkedin.com/company/osenofficial", kind: "linkedin" },
      { label: "OSEN X", href: "https://x.com/osenofficial", kind: "x" },
      { label: "OSEN Instagram", href: "https://www.instagram.com/osenofficial/", kind: "instagram" },
    ],
    logoFrame: "light",
    separator: "×",
    iconOnly: true,
    logo: [
      { src: skillfulLogo, alt: "Skillful logo", className: "cy-partner-card__logo--pair" },
      { src: osenLogo, alt: "OSEN logo", className: "cy-partner-card__logo--pair" },
    ],
    variant: "dark",
  },
  {
    name: "CRAFTORA",
    nameLinks: [{ label: "CRAFTORA", href: "https://craftora.tech" }],
    iconOnly: true,
    tier: "Platform / Community Partner",
    description: "Buildathon platform helping organizations run builder programs and turn ideas into products.",
    links: [
      { label: "CRAFTORA website", href: "https://craftora.tech", kind: "website" },
      { label: "CRAFTORA LinkedIn", href: "https://www.linkedin.com/company/craftorahq/", kind: "linkedin" },
      { label: "CRAFTORA X", href: "https://x.com/craftorahq", kind: "x" },
    ],
    logo: [{ src: craftoraLogo, alt: "CRAFTORA logo" }],
    variant: "dark",
  },
];

function PartnerIcon({ kind }: { kind: PartnerCard["links"][number]["kind"] }) {
  if (kind === "linkedin") {
    return (
      <svg className="cy-partner-card__icon cy-partner-card__icon--linkedin" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.95v5.66H9.35V8.99h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.45v6.3ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM3.56 20.45h3.57V8.99H3.56v11.46Z" />
      </svg>
    );
  }
  if (kind === "x") {
    return (
      <svg className="cy-partner-card__icon cy-partner-card__icon--x" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
      </svg>
    );
  }
  if (kind === "instagram") {
    return (
      <svg className="cy-partner-card__icon cy-partner-card__icon--instagram" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="4.25" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
      </svg>
    );
  }
  return <span className="cy-partner-card__icon" aria-hidden>↗</span>;
}

/* 8 · Sponsors & partners — confirmed entries shown as compact skyline cards. */
export function Partners() {
  return (
    <section id="partners" className="cy-section cy-partners" data-dim="0" aria-labelledby="cy-partners-title">
      <div className="cy-wrap">
        <div className="cy-partners__head" data-reveal="l">
          <p className="cy-label cy-plate">Partners</p>
          <h2 id="cy-partners-title" className="cy-h2" data-chars>Sponsors &amp; Partners</h2>
          <p className="cy-lead cy-lead--sm">In collaboration with Skillful × OSEN — the builders and partners behind Yugma, on the skyline.</p>
        </div>
        <ul className="cy-partner-grid" aria-label="Yugma sponsors and partners">
          {PARTNER_CARDS.map((partner) => (
            <li key={partner.name} className={`cy-partner-card cy-partner-card--${partner.variant}`} data-reveal>
              <div className="cy-partner-card__link">
                <div className={`cy-partner-card__logo-frame cy-partner-card__logo-frame--${partner.logoFrame ?? "default"}`}>
                  {partner.logo.map((logo, index) => (
                    <Fragment key={logo.src}>
                      {partner.separator && index > 0 && <span className="cy-partner-card__separator" aria-hidden>{partner.separator}</span>}
                      <img className={`cy-partner-card__logo ${logo.className ?? ""}`} src={logo.src} alt={logo.alt} loading="lazy" />
                    </Fragment>
                  ))}
                </div>
                <p className="cy-label cy-partner-card__tier">{partner.tier}</p>
                <h3 className="cy-partner-card__name">
                  {partner.nameLinks?.length ? partner.nameLinks.map((nameLink, index) => (
                    <Fragment key={nameLink.href}>
                      {index > 0 && <span aria-hidden> × </span>}
                      <a href={nameLink.href} target="_blank" rel="noopener noreferrer" aria-label={`${nameLink.label} website (opens in a new tab)`}>
                        {nameLink.label}
                      </a>
                    </Fragment>
                  )) : (
                    <a href={partner.links[0].href} target="_blank" rel="noopener noreferrer" aria-label={`${partner.name} website (opens in a new tab)`}>
                      {partner.name}
                    </a>
                  )}
                </h3>
                <p className="cy-partner-card__description">{partner.description}</p>
                <div className="cy-partner-card__links">
                  {partner.links.filter((link) => link.kind !== "website").map((link) => (
                    <a key={link.href} className={`cy-partner-card__visit${partner.iconOnly ? " cy-partner-card__visit--icon-only" : ""}`} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.label} for ${partner.name} (opens in a new tab)`}>
                      <PartnerIcon kind={link.kind} /> {!partner.iconOnly && <span>{link.label}</span>}
                    </a>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* 8b · Meet the Organizers: same card pattern, own config (shared/content/organizers.json).
   Empty list = "Announcing soon" with placeholder monogram cards. */
export function Organizers() {
  const has = organizers.length > 0;
  return (
    <section id="organizers" className="cy-section cy-organizers" data-dim="0.7" aria-labelledby="cy-organizers-title">
      <div className="cy-wrap">
        <p className="cy-label cy-plate" data-reveal>
          The people behind it
        </p>
        <h2 id="cy-organizers-title" className="cy-h2" data-chars>
          Meet the Organizers
        </h2>
        {has ? (
          <ul className="cy-people">
            {organizers.map((p) => (
              <PersonTile key={p.name} p={p} tone="warm" />
            ))}
          </ul>
        ) : (
          <>
            <p className="cy-lead cy-lead--sm" data-reveal role="status">
              Announcing soon. We'll introduce the team running Yugma here.
            </p>
            <ul className="cy-people cy-people--ghost" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="cy-person cy-person--warm" data-reveal>
                  <div className="cy-person__frame">
                    <span className="cy-person__mono">?</span>
                  </div>
                  <p className="cy-person__name">Announcing soon</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
