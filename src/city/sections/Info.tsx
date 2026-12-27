import { useState } from "react";
import { Link } from "react-router";
import { useIsPhone } from "../../shared/hooks";
import { event, faqs, schedule, sealed } from "../../shared/content/event";
import { business, phoneHref } from "../../shared/content/policies";
import { logistics } from "../../shared/content/logistics";
import { Cipher, Redacted, SealStamp } from "./Sealed";

/* 9 · Schedule — readable over a dimmed city. Only the arc is public: the clock
   starts, the clock stops, and everything between is sealed. */
export function Schedule() {
  const first = schedule[0];
  const last = schedule[schedule.length - 1];
  return (
    <section id="schedule" className="cy-section cy-schedule" data-dim="0.84" aria-labelledby="cy-schedule-title">
      <div className="cy-wrap">
        <p className="cy-label cy-plate" data-reveal>
          Event schedule
        </p>
        <h2 id="cy-schedule-title" className="cy-h2" data-chars>
          {event.durationHours} hours
        </h2>
        <ol className="cy-agenda cy-agenda--arc" data-reveal>
          <li className="cy-agenda__item cy-agenda__item--milestone">
            <time className="cy-agenda__time">{first.date}</time>
            <div>
              <h3 className="cy-agenda__title">{first.items[0].title}</h3>
              <p>{first.items[0].detail}</p>
            </div>
            <span className="cy-label cy-agenda__kind">{first.items[0].time}</span>
          </li>
          <li className="cy-agenda__item cy-agenda__item--sealed">
            <span className="cy-agenda__time cy-label">In between</span>
            <div>
              <h3 className="cy-agenda__title">{sealed.schedule.title}</h3>
              <Redacted widths={[72, 48]} />
              <Cipher length={16} />
            </div>
            <span className="cy-label cy-agenda__kind">Sealed</span>
          </li>
          <li className="cy-agenda__item cy-agenda__item--milestone">
            <time className="cy-agenda__time">{last.date}</time>
            <div>
              <h3 className="cy-agenda__title">{last.items[0].title}</h3>
              <p>{last.items[0].detail}</p>
            </div>
            <span className="cy-label cy-agenda__kind">{last.items[0].time}</span>
          </li>
        </ol>
        <div className="cy-schedule__foot" data-reveal>
          <p className="cy-schedule__note">{sealed.schedule.body}</p>
          <SealStamp />
        </div>
      </div>
    </section>
  );
}

function Accordion({ items, prefix, first = false }: { items: { q: string; a: string }[]; prefix: string; first?: boolean }) {
  const phone = useIsPhone();
  const [open, setOpen] = useState<number | null>(first && !phone ? 0 : null);
  return (
    <div className="cy-accordion" data-reveal>
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={`cy-accordion__item ${isOpen ? "is-open" : ""}`}>
            <h3>
              <button type="button" id={`${prefix}b${i}`} aria-expanded={isOpen} aria-controls={`${prefix}p${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                <span>{f.q}</span>
                <i aria-hidden />
              </button>
            </h3>
            <div className="cy-accordion__panel" id={`${prefix}p${i}`} role="region" aria-labelledby={`${prefix}b${i}`} inert={!isOpen}>
              <div>
                <p>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* 10 · FAQ */
export function Faq() {
  return (
    <section id="faq" className="cy-section cy-faq" data-dim="0.96" aria-labelledby="cy-faq-title">
      <div className="cy-wrap cy-faq__wrap">
        <div>
          <p className="cy-label cy-plate" data-reveal>
            FAQ
          </p>
          <h2 id="cy-faq-title" className="cy-h2" data-chars>
            Questions
          </h2>
          <p className="cy-faq__contact">
            Anything else? <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>
            {business.phone && (
              <>
                {" · "}
                <a href={phoneHref()}>{business.phone}</a>
              </>
            )}
          </p>
          {event.community.href && (
            <p className="cy-faq__contact">
              Updates and help:{" "}
              <a href={event.community.href} target="_blank" rel="noopener noreferrer">
                join the {event.community.label}
              </a>
              .
            </p>
          )}
          <p className="cy-faq__contact">
            Before you build, read the <Link to="/guidelines">guidelines</Link> and <Link to="/code-of-conduct">code of conduct</Link>.
          </p>
          <p className="cy-faq__contact">
            Coming from another city? <Link to="/travel">Find people to travel with</Link>.
          </p>
        </div>
        <div className="cy-faq__groups">
          <Accordion items={faqs} prefix="cy-f" first />
          <h3 className="cy-label cy-faq__group">{logistics.title}</h3>
          <Accordion items={logistics.items} prefix="cy-l" />
        </div>
      </div>
    </section>
  );
}
