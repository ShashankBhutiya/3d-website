import { useEffect } from "react";
import { Link } from "react-router";
import { event, rounds } from "../shared/content/event";
import { evaluation } from "../shared/content/evaluation";
import { criteriaPage } from "../shared/content/site";
import { useFontStylesheet } from "../shared/hooks";
import { Footer, SkylineFallback } from "../city/sections/Chrome";
import { Button } from "../shared/ui/Button";
import { Rubric } from "../city/sections/Evaluation";
import { Schedule } from "../city/sections/Info";
import { PageBar, useRegister } from "../city/sections/PageBar";
import "../city/city.css";
import "../rules/rules.css";
import "../travel/travel.css";
import "./criteria.css";
import "../mobile.css";

/*
 * /criteria: how teams are selected (Round 1 and the shortlist) and how winners are judged (the final).
 * Rubrics: shared/content/evaluation.ts. Dates: `rounds` in shared/content/event.ts.
 */

const FONTS =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap";

const [screening, final] = evaluation.rounds;

export default function CriteriaPage() {
  useFontStylesheet(FONTS);
  const register = useRegister();
  useEffect(() => {
    document.title = criteriaPage.title;
  }, []);

  return (
    <div className="cy cy-rules cy-criteria">
      <PageBar
        links={[
          { to: "selection", label: "Selection" },
          { to: "winning", label: "Winning" },
          { to: "schedule", label: "Schedule" },
        ]}
      />
      <main>
        <section id="top" className="cy-rules-hero" aria-labelledby="cy-criteria-title">
          <div className="cy-rules-hero__sky" aria-hidden>
            <SkylineFallback />
          </div>
          <div className="cy-wrap cy-rules-hero__inner">
            <p className="cy-label cy-plate">Selection &amp; winning criteria</p>
            <h1 id="cy-criteria-title" className="cy-rules-hero__title cy-travel-hero__title">
              <span>Get selected.</span>
              <span className="cy-rules-hero__outline">Then win it.</span>
            </h1>
            <p className="cy-lead">{evaluation.lead}</p>
          </div>
        </section>

        <section id="selection" className="cy-criteria__round" aria-labelledby="cy-selection-title">
          <div className="cy-wrap cy-criteria__grid">
            <div>
              <h2 id="cy-selection-title" className="cy-h2">
                Selection
              </h2>
              <p className="cy-lead cy-lead--sm">{screening.note}</p>
              <ol className="cy-travel-steps">
                {rounds.map((r, i) => (
                  <li key={r.title}>
                    <span className="cy-travel-steps__no" aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{r.title}</h3>
                      <p className="cy-label cy-criteria__when">{r.when}</p>
                      <p>{r.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="cy-panel">
              <h3 className="cy-eval__title">{screening.title}</h3>
              <Rubric round={screening} />
            </div>
          </div>
        </section>

        <section id="winning" className="cy-criteria__round" aria-labelledby="cy-winning-title">
          <div className="cy-wrap cy-criteria__grid">
            <div>
              <h2 id="cy-winning-title" className="cy-h2">
                Winning
              </h2>
              <p className="cy-lead cy-lead--sm">{final.note}</p>
              <p className="cy-label cy-criteria__prize-label">{event.prizeLabel}</p>
              <p className="cy-rewards__pool">{event.prizePool}</p>
              <p className="cy-criteria__fine">
                {event.prizeNote}. What you can submit and how demos work is in the <Link to="/guidelines">guidelines</Link>.
              </p>
            </div>
            <div className="cy-panel">
              <h3 className="cy-eval__title">{final.title}</h3>
              <Rubric round={final} />
            </div>
          </div>
        </section>

        <Schedule />

        <div className="cy-wrap">
          <div className="cy-rules-end cy-criteria__end">
            <p>Registration closes on {event.registrationDeadline}.</p>
            <Button variant="primary" onClick={register}>
              Register for {event.name}
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
