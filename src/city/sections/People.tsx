import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { judges, sealed } from "../../shared/content/event";
import { mentorsJudges, organizers, safeLinkedIn, type PersonCard } from "../../shared/content/people";
import { lockScroll } from "../../shared/scroll";
import { Arrow } from "./Chrome";
import { Cipher, Redacted, SealStamp } from "./Sealed";
import vvdxLogo from "../assets/partners/vvdx.jpg";
import skillfulLogo from "../assets/partners/skillful-night.webp";
import osenLogo from "../assets/partners/osen-night.webp";
import craftoraLogo from "../assets/partners/craftora-white.png";
import "../organizerHover.css";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** One person: photo (or a monogram when there is none), name, title, LinkedIn. Used by judges and organizers. */
type OrganizerHoverApi = {
  enter: (person: PersonCard, card: HTMLDivElement) => void;
  leave: () => void;
  activate: (person: PersonCard, card: HTMLDivElement) => void;
};

export function PersonTile({ p, tone, organizerHover }: { p: PersonCard; tone: "cool" | "warm"; organizerHover?: OrganizerHoverApi }) {
  const link = safeLinkedIn(p.linkedin);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    if (dialog.current?.open) lockScroll(false);
  }, []);

  const openDialog = (element: HTMLElement) => {
    trigger.current = element;
    setClosing(false);
    if (!dialog.current?.open) {
      dialog.current?.showModal();
      lockScroll(true);
    }
    window.requestAnimationFrame(() => closeButton.current?.focus());
  };

  const isDesktopHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches && window.innerWidth >= 640;

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.target instanceof HTMLAnchorElement) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (organizerHover && isDesktopHover()) organizerHover.activate(p, event.currentTarget);
      else openDialog(event.currentTarget);
    }
  };

  const finishClose = () => {
    if (!dialog.current?.open) return;
    dialog.current.close();
    lockScroll(false);
  };

  const closeDialog = () => {
    if (!dialog.current?.open || closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(finishClose, 200);
  };

  const trapFocus = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab" || !dialog.current) return;
    const focusable = Array.from(dialog.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
    if (!focusable.length) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <li className={`cy-person cy-person--${tone}`} data-reveal>
      <div className={organizerHover ? "cy-organizer-card" : "cy-person__card"} tabIndex={0} role="button" aria-label={`Open profile for ${p.name}`} onPointerEnter={(event) => organizerHover?.enter(p, event.currentTarget)} onPointerLeave={() => organizerHover?.leave()} onClick={(event) => { if (!(event.target instanceof Element && event.target.closest("a"))) { if (organizerHover && isDesktopHover()) organizerHover.activate(p, event.currentTarget); else openDialog(event.currentTarget); } }} onKeyDown={handleCardKeyDown}>
        <div className="cy-person__button" aria-hidden="true">
          <div className="cy-person__frame">
          {p.photo ? <img src={p.photo} alt={`Photo of ${p.name}`} loading="lazy" width={320} height={320} /> : <span className="cy-person__mono" aria-hidden>{initials(p.name)}</span>}
          </div>
        </div>
        <h3 className="cy-person__name">{p.name}</h3>
        <p className="cy-person__title">{p.title}</p>
        {link && !organizerHover && (
          <a className="cy-person__in cy-label" href={link} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on LinkedIn (opens in a new tab)`}>
            <LinkedInIcon /> LinkedIn <Arrow />
          </a>
        )}
      </div>
      <dialog ref={dialog} className={`cy-person-dialog${closing ? " is-closing" : ""}`} aria-label={`${p.name} organizer profile`} onCancel={(event) => { event.preventDefault(); closeDialog(); }} onClose={() => { setClosing(false); lockScroll(false); trigger.current?.focus(); }} onClick={(event) => { if (event.target === dialog.current) closeDialog(); }} onKeyDown={trapFocus}>
        <div className="cy-person-dialog__glow" aria-hidden="true" />
        <div className="cy-person-dialog__top">
          <button ref={closeButton} type="button" className="cy-person-dialog__close" onClick={closeDialog} aria-label="Close profile">×</button>
        </div>
        <div className="cy-person-dialog__photo">
          <div className="cy-person-dialog__portrait">
            {p.photo ? <img src={p.photo} alt={`Photo of ${p.name}`} width={180} height={180} /> : <span className="cy-person__mono" aria-hidden>{initials(p.name)}</span>}
          </div>
        </div>
        <div className="cy-person-dialog__copy">
          <p className="cy-label">Organizer profile</p>
          <div className="cy-person-dialog__head">
            <h2>{p.name}</h2>
            <p className="cy-person-dialog__title">{p.title}</p>
          </div>
          <p className="cy-person-dialog__bio">{p.bio ?? "Part of the team building Yugma 1.0."}</p>
          {link && <a className="cy-person-dialog__linkedin" href={link} target="_blank" rel="noopener noreferrer" aria-label={`View ${p.name}'s LinkedIn profile`}><LinkedInIcon /><span className="cy-person-dialog__linkedin-text">View LinkedIn profile</span></a>}
        </div>
      </dialog>
    </li>
  );
}

function LinkedInIcon() {
  return <svg className="cy-person__linkedin-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.95v5.66H9.35V8.99h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.45v6.3ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM3.56 20.45h3.57V8.99H3.56v11.46Z" /></svg>;
}

type OrganizerHoverState = {
  person: PersonCard;
  card: HTMLDivElement;
  row: DOMRect;
  position: { left: number; top: number; width: number; maxHeight: number };
  ready: boolean;
  phase: "measuring" | "opening" | "open" | "swapping" | "closing";
};

const desktopHoverAvailable = () => typeof window !== "undefined" && window.innerWidth >= 640 && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const clampNumber = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

function OrganizerHoverPanel({ active, panelRef, onEnter, onLeave, onEscape }: { active: OrganizerHoverState; panelRef: React.RefObject<HTMLDivElement | null>; onEnter: () => void; onLeave: () => void; onEscape: () => void }) {
  const { person, position } = active;
  const link = safeLinkedIn(person.linkedin);
  const bridgeWidth = Math.min(160, position.width);
  const cardRect = active.card.getBoundingClientRect();
  const bridgeLeft = clampNumber(cardRect.left + cardRect.width / 2 - bridgeWidth / 2, position.left, position.left + position.width - bridgeWidth);
  const panelHeight = panelRef.current?.getBoundingClientRect().height ?? Math.min(360, position.maxHeight);
  const below = position.top > active.row.bottom;
  const bridgeTop = below ? active.row.bottom : position.top + panelHeight;
  const bridgeHeight = below ? position.top - active.row.bottom : active.row.top - (position.top + panelHeight);
  const visibility: "visible" | "hidden" = active.ready ? "visible" : "hidden";
  const bridgeStyle = { left: bridgeLeft, top: bridgeTop, width: bridgeWidth, height: Math.max(12, bridgeHeight), visibility };
  const outerStyle = { left: position.left, top: position.top, width: position.width, height: active.ready ? position.maxHeight : undefined, maxHeight: position.maxHeight, visibility };
  const panelClass = `org-hover${active.phase === "opening" ? " is-opening" : ""}${active.phase === "closing" ? " is-closing" : ""}`;
  const contentClass = `org-hover__content${active.phase === "opening" ? " is-opening" : active.phase === "swapping" ? " is-swapping" : ""}`;
  return createPortal(
    <>
      <div className="org-hover__bridge" style={bridgeStyle} onPointerEnter={onEnter} onPointerLeave={onLeave} aria-hidden="true" />
      <div className="org-hover__outer" style={outerStyle} onPointerEnter={onEnter} onPointerLeave={onLeave}>
        <div ref={panelRef} className={panelClass} role="dialog" aria-label={`${person.name} organizer profile`} tabIndex={-1} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); onEscape(); } }}>
          <div key={person.name} className={contentClass}>
            <div className="org-hover__photo">
              {person.photo ? <img src={person.photo} alt={`Photo of ${person.name}`} width={180} height={225} /> : <span className="org-hover__mono" aria-hidden>{initials(person.name)}</span>}
            </div>
            <div className="org-hover__copy">
              <p className="org-hover__kicker">Organizer profile</p>
              <h2 className="org-hover__name">{person.name}</h2>
              <p className="org-hover__role">{person.title}</p>
              <p className="org-hover__bio">{person.bio ?? "Part of the team building Yugma 1.0."}</p>
              {link && <a className="org-hover__linkedin" href={link} target="_blank" rel="noopener noreferrer" aria-label={`View ${person.name}'s LinkedIn profile`}><LinkedInIcon /></a>}
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}

function useOrganizerHover(): { api: OrganizerHoverApi; panel: React.ReactNode } {
  const [active, setActive] = useState<OrganizerHoverState | null>(null);
  const activeRef = useRef<OrganizerHoverState | null>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const focusPanel = useRef(false);

  const clearTimers = () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };
  const readState = (person: PersonCard, card: HTMLDivElement): OrganizerHoverState => {
    const row = card.closest(".cy-people")?.getBoundingClientRect() ?? card.getBoundingClientRect();
    const width = Math.min(600, window.innerWidth - 32);
    return { person, card, row, position: { left: clampNumber(card.getBoundingClientRect().left + card.getBoundingClientRect().width / 2 - width / 2, 16, window.innerWidth - width - 16), top: row.bottom + 12, width, maxHeight: window.innerHeight - 32 }, ready: false, phase: "measuring" };
  };
  const show = (person: PersonCard, card: HTMLDivElement, focus = false) => {
    clearTimers();
    const current = activeRef.current;
    if (current && current.card !== card) {
      const width = current.position.width;
      const cardRect = card.getBoundingClientRect();
      const next = { ...current, person, card, row: card.closest(".cy-people")?.getBoundingClientRect() ?? card.getBoundingClientRect(), position: { ...current.position, left: clampNumber(cardRect.left + cardRect.width / 2 - width / 2, 16, window.innerWidth - width - 16) }, phase: "swapping" as const };
      activeRef.current = next;
      focusPanel.current = focus;
      setActive(next);
      return;
    }
    const next = readState(person, card);
    activeRef.current = next;
    focusPanel.current = focus;
    setActive(next);
  };
  const close = (returnFocus = false) => {
    clearTimers();
    const current = activeRef.current;
    if (!current || current.phase === "closing") return;
    const card = current.card;
    const closing = { ...current, phase: "closing" as const };
    activeRef.current = closing;
    setActive(closing);
    closeTimer.current = window.setTimeout(() => {
      activeRef.current = null;
      setActive(null);
      if (returnFocus) window.requestAnimationFrame(() => card.focus());
    }, 180);
  };
  const enter = (person: PersonCard, card: HTMLDivElement) => {
    if (!desktopHoverAvailable()) return;
    clearTimers();
    if (activeRef.current && activeRef.current.card !== card) {
      show(person, card);
      return;
    }
    if (activeRef.current) return;
    openTimer.current = window.setTimeout(() => show(person, card), 150);
  };
  const leave = () => {
    if (!desktopHoverAvailable()) return;
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
    closeTimer.current = window.setTimeout(() => close(), 200);
  };

  useEffect(() => {
    const onScroll = () => close();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && activeRef.current) {
        event.preventDefault();
        close(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimers();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useLayoutEffect(() => {
    if (!active || !panelRef.current) return;
    const panel = panelRef.current;
    if (active.ready || active.phase === "closing") return;
    const resize = () => {
      const cardRect = active.card.getBoundingClientRect();
      const row = active.card.closest(".cy-people")?.getBoundingClientRect() ?? active.row;
      const width = Math.min(600, window.innerWidth - 32);
      const naturalHeight = panel.offsetHeight;
      const belowSpace = Math.max(0, window.innerHeight - row.bottom - 28);
      const aboveSpace = Math.max(0, row.top - 28);
      const fitsBelow = naturalHeight <= belowSpace;
      const fitsAbove = naturalHeight <= aboveSpace;
      const placeBelow = fitsBelow || (!fitsAbove && belowSpace >= aboveSpace);
      const availableHeight = Math.max(1, placeBelow ? belowSpace : aboveSpace);
      const top = placeBelow ? row.bottom + 12 : Math.max(16, row.top - availableHeight - 12);
      const left = clampNumber(cardRect.left + cardRect.width / 2 - width / 2, 16, window.innerWidth - width - 16);
      setActive((current) => current ? { ...current, row, ready: true, phase: "opening", position: { left, top, width, maxHeight: availableHeight } } : current);
    };
    resize();
  }, [active?.person.name, active?.ready, active?.phase]);

  useEffect(() => {
    if (!active || !focusPanel.current) return;
    focusPanel.current = false;
    window.requestAnimationFrame(() => panelRef.current?.focus());
  }, [active?.person.name, active?.ready]);

  return {
    api: { enter, leave, activate: (person, card) => desktopHoverAvailable() && show(person, card, true) },
    panel: active && typeof document !== "undefined" ? <OrganizerHoverPanel active={active} panelRef={panelRef} onEnter={() => { clearTimers(); }} onLeave={leave} onEscape={() => close(true)} /> : null,
  };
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
  const organizerHover = useOrganizerHover();
  return (
    <section id="organizers" className="cy-section cy-organizers" data-dim="0.7" aria-labelledby="cy-organizers-title">
      {has && <div className="cy-organizer-preload" aria-hidden="true">{organizers.filter((person) => person.photo).map((person) => <img key={person.photo} src={person.photo} alt="" width={180} height={225} loading="eager" />)}</div>}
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
              <PersonTile key={p.name} p={p} tone="warm" organizerHover={organizerHover.api} />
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
      {organizerHover.panel}
    </section>
  );
}
