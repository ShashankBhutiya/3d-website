import { Link } from "react-router";
import { criteriaPage, joinPage, sponsorPage, travelPage } from "../../shared/content/site";
import { Arrow } from "./Chrome";

const DOORS = [
  { to: criteriaPage.path, title: "Selection & winning criteria", body: "The two rounds, and what each one is scored on." },
  { to: joinPage.path, title: "Join the team", body: "Run Yugma with the core committee, or volunteer at the event." },
  { to: sponsorPage.path, title: "Sponsor Yugma", body: "Back the prizes, set a challenge or send mentors." },
  { to: travelPage.path, title: "Travel together", body: "Meet builders coming to Indore from your city." },
];

/* 9 · More: the sections that have pages of their own, so the home page stays short. */
export function More() {
  return (
    <section id="more" className="cy-section cy-more" data-dim="0.6" aria-labelledby="cy-more-title">
      <div className="cy-wrap">
        <h2 id="cy-more-title" className="cy-h2" data-chars>
          Go deeper
        </h2>
        <ul className="cy-more__list" data-reveal>
          {DOORS.map((d) => (
            <li key={d.to}>
              <Link to={d.to} className="cy-more__door">
                <span className="cy-more__title">{d.title}</span>
                <span className="cy-more__body">{d.body}</span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
