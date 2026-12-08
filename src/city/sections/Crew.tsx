import { Link } from "react-router";
import { crew, type CrewPath } from "../../shared/content/crew";
import { Arrow } from "./Chrome";

/* 8c · Join the team: two prominent cards, right after Sponsor. Core Managing Committee (violet) and
   Student Volunteers (cyan). Both apply through one Google Form (crew.applyUrl). All copy lives in
   shared/content/crew.ts. The stipend is performance-based and only for selected core roles. */

export const crewPath = (id: CrewPath["id"]) => crew.paths.find((p) => p.id === id)!;

function ApplyLink({ path, className = "" }: { path: CrewPath; className?: string }) {
  return (
    <a className={`cy-btn cy-btn--lg ${path.id === "core" ? "cy-btn--cool" : "cy-btn--warm"} ${className}`} href={crew.applyUrl} target="_blank" rel="noopener noreferrer">
      {path.id === "core" ? "Apply to the committee" : "Apply as a volunteer"} <Arrow />
      <span className="sr-only"> (opens the Google Form in a new tab)</span>
    </a>
  );
}

function JoinCard({ path }: { path: CrewPath }) {
  return (
    <article className={`cy-joincard cy-joincard--${path.id}`} data-reveal aria-labelledby={`cy-joincard-${path.id}`}>
      <p className="cy-label cy-joincard__badge">{path.id === "core" ? "Leadership" : "Hands-on"}</p>
      <h3 id={`cy-joincard-${path.id}`} className="cy-joincard__name">
        {path.name}
      </h3>
      <p className="cy-joincard__reward">{path.reward}</p>
      <p className="cy-joincard__summary">{path.summary}</p>
      <h4 className="cy-label cy-joincard__sub">Teams</h4>
      <ul className="cy-joincard__teams">
        {path.teams.map((t) => (
          <li key={t.id} title={t.body}>
            {t.title}
          </li>
        ))}
      </ul>
      <h4 className="cy-label cy-joincard__sub">What you get</h4>
      <ul className="cy-path__list cy-joincard__list">
        {path.gets.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      <ApplyLink path={path} className="cy-joincard__cta" />
    </article>
  );
}

export function Crew() {
  return (
    <section id="join" className="cy-section cy-crew" data-dim="0.6" aria-labelledby="cy-crew-title">
      <div className="cy-wrap">
        <p className="cy-label cy-plate" data-reveal="l">
          {crew.kicker}
        </p>
        <h2 id="cy-crew-title" className="cy-h2" data-chars>
          Join the Team
        </h2>
        <p className="cy-lead" data-reveal="l">
          {crew.lead}
        </p>
        <div className="cy-joincards">
          {crew.paths.map((p) => (
            <JoinCard key={p.id} path={p} />
          ))}
        </div>
        <p className="cy-crew__more" data-reveal="l">
          <Link to={crew.path} className="cy-link">
            Teams, timeline &amp; FAQ <Arrow />
          </Link>
          <span className="cy-dim cy-crew__rule"> {crew.rule}</span>
        </p>
      </div>
    </section>
  );
}

/** The /join page's apply panel: the same Google Form, one button per path. */
export function CrewApply() {
  return (
    <div className="cy-crew-apply">
      <p className="cy-label cy-sponsor__kicker">Apply</p>
      <h3 className="cy-form__heading">Pick your path</h3>
      <p className="cy-sponsor__fine">Both applications use one short Google Form. It opens in a new tab. {crew.rule}</p>
      <div className="cy-crew-apply__btns">
        {crew.paths.map((p) => (
          <ApplyLink key={p.id} path={p} />
        ))}
      </div>
    </div>
  );
}
