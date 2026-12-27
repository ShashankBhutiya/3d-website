import { useId, useState } from "react";
import { event, faqs, schedule, sealed } from "../../shared/content/event";
import { useIsPhone } from "../../shared/hooks";
import { Cipher, Redacted, SealStamp } from "../../shared/components/Sealed";

/* ------------------------------------------------------------------ */
/* 9 · Schedule — choose a day on the left, read it on the right        */
/* ------------------------------------------------------------------ */
const KIND = { milestone: "Milestone", session: "Session", social: "Social" } as const;

export function Schedule() {
  const [day, setDay] = useState(0);
  const base = useId();
  const current = schedule[day];
  const select = (i: number) => {
    setDay(i);
    document.getElementById(`${base}-tab-${i}`)?.focus();
  };
  return (
    <section id="schedule" className="mx-section mx-schedule" data-scene="off" aria-labelledby="mx-schedule-title">
      <div className="mx-wrap mx-hemi">
        <div className="mx-hemi__l mx-schedule__nav">
          <p className="mx-label" data-reveal="l">
            <span className="mx-tick" aria-hidden />
            Event schedule · {event.durationHours} hours
          </p>
          <h2 id="mx-schedule-title" className="sr-only">
            Event schedule
          </h2>
          <div className="mx-days" role="tablist" aria-label="Event days" data-reveal="l">
            {schedule.map((d, i) => (
              <button
                key={d.id}
                id={`${base}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === day}
                aria-controls={`${base}-panel`}
                tabIndex={i === day ? 0 : -1}
                className="mx-days__tab"
                onClick={() => setDay(i)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowRight") select((day + 1) % schedule.length);
                  if (e.key === "ArrowUp" || e.key === "ArrowLeft") select((day + schedule.length - 1) % schedule.length);
                }}
              >
                <span className="mx-days__label">{d.label}</span>
                <span className="mx-days__date mx-label">{d.date}</span>
              </button>
            ))}
          </div>
          <p className="mx-schedule__note" data-reveal="l">
            {sealed.schedule.body} Times will be announced in India Standard Time.
          </p>
          <SealStamp p="mx" />
        </div>
        <div className="mx-hemi__r">
          <ol key={current.id} className="mx-agenda" id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${day}`}>
            {current.items.map((it) => (
              <li key={it.time} className={`mx-agenda__item mx-agenda__item--${it.kind}`}>
                <time className="mx-agenda__time">{it.time}</time>
                <div>
                  <h3 className="mx-agenda__title">{it.title}</h3>
                  <p className="mx-agenda__detail">{it.detail}</p>
                </div>
                <span className="mx-agenda__kind mx-label">{KIND[it.kind]}</span>
              </li>
            ))}
            <li className="mx-agenda__item mx-agenda__item--sealed" aria-label={sealed.schedule.title}>
              <span className="mx-agenda__time">— — —</span>
              <div>
                <h3 className="mx-agenda__title">{sealed.schedule.title}</h3>
                <Redacted p="mx" widths={[70, 46]} />
                <Cipher p="mx" length={14} />
              </div>
              <span className="mx-agenda__kind mx-label">Sealed</span>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 10 · FAQ                                                             */
/* ------------------------------------------------------------------ */
export function Faq() {
  const phone = useIsPhone();
  const [open, setOpen] = useState<number | null>(phone ? null : 0);
  return (
    <section id="faq" className="mx-section mx-faq" data-scene="off" aria-labelledby="mx-faq-title">
      <div className="mx-wrap mx-hemi">
        <div className="mx-hemi__l">
          <p className="mx-label" data-reveal="l">
            <span className="mx-tick" aria-hidden />
            FAQ
          </p>
          <h2 id="mx-faq-title" className="mx-h2" data-lines>
            Good to know
          </h2>
          <p className="mx-faq__contact" data-reveal="l">
            Still have a question? <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>
          </p>
        </div>
        <div className="mx-hemi__r">
          <div className="mx-accordion" data-reveal="r">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className={`mx-accordion__item ${isOpen ? "is-open" : ""}`}>
                  <h3>
                    <button
                      type="button"
                      id={`mx-faq-b${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`mx-faq-p${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                    >
                      <span>{f.q}</span>
                      <span className="mx-accordion__icon" aria-hidden />
                    </button>
                  </h3>
                  <div className="mx-accordion__panel" id={`mx-faq-p${i}`} role="region" aria-labelledby={`mx-faq-b${i}`} inert={!isOpen}>
                    <div>
                      <p>{f.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
