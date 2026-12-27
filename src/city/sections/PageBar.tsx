import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { event } from "../../shared/content/event";
import { goTo } from "../../shared/scroll";
import { startRegistration } from "../../shared/registration/start";
import { Wordmark } from "./Chrome";
import { Button } from "../../shared/ui/Button";

/** In-page jump that keeps the URL shareable and moves focus for keyboard users. */
export function Jump({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        goTo(to);
      }}
    >
      {children}
    </a>
  );
}

/** Register from a page that isn't the city: goes to the home page's form. */
export function useRegister() {
  const navigate = useNavigate();
  return () => startRegistration(() => navigate("/#register"));
}

/** The fixed bar on the pages split off from the home page (/criteria, /sponsor). Styles: rules.css. */
export function PageBar({ links }: { links: { to: string; label: string }[] }) {
  const register = useRegister();
  return (
    <header className="cy-nav is-scrolled cy-rules-bar">
      <Link to="/" className="cy-nav__brand" aria-label={`${event.name} home`}>
        <Wordmark />
      </Link>
      <nav className="cy-nav__links" aria-label="This page">
        {links.map((l) => (
          <Jump key={l.to} to={l.to}>
            {l.label}
          </Jump>
        ))}
      </nav>
      <Link to="/" className="cy-rules-bar__back">
        <span aria-hidden>←</span> The city
      </Link>
      <Button variant="primary" size="sm" className="cy-rules-bar__cta" onClick={register}>
        Register
      </Button>
    </header>
  );
}
