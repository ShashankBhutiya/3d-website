import { event, judges, partners, sealed } from "../../shared/content/event";
import { Cipher, Redacted, SealStamp } from "../../shared/components/Sealed";

/* ------------------------------------------------------------------ */
/* 7 · Judges — an editorial masthead, not profile cards. Until the    */
/*     reveal, the masthead is printed with every name redacted.        */
/* ------------------------------------------------------------------ */
export function Judges() {
  const revealed = judges.length > 0;
  return (
    <section id="judges" className="mx-section mx-judges" data-scene="off" aria-labelledby="mx-judges-title">
      <div className="mx-wrap">
        <header className="mx-hemi mx-head">
          <div className="mx-hemi__l">
            <p className="mx-label" data-reveal="l">
              <span className="mx-tick" aria-hidden />
              Judges &amp; mentors
            </p>
            <h2 id="mx-judges-title" className="mx-h2" data-lines>
              {revealed ? "The jury" : "Classified"}
            </h2>
          </div>
          <div className="mx-hemi__r">
            <p className="mx-lead mx-lead--sm" data-reveal="r">
              {revealed ? `The ${event.name} judging and mentor panel.` : sealed.judges.body}
            </p>
          </div>
        </header>
        {revealed ? (
          <ul className="mx-masthead">
            {judges.map((j) => (
              <li key={j.name} className="mx-masthead__row" data-reveal="row" tabIndex={0}>
                <span className="mx-masthead__name">{j.name}</span>
                <span className="mx-masthead__role">
                  {j.role}
                  <span className="mx-dim">, {j.org}</span>
                </span>
                <span className="mx-masthead__focus mx-label">{j.focus}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mx-masthead mx-masthead--sealed" aria-hidden>
            {[
              [58, 40],
              [46, 52],
              [64, 34],
            ].map(([name, role], i) => (
              <div key={i} className="mx-masthead__row" data-reveal="row">
                <span className="mx-masthead__name">
                  <Redacted p="mx" widths={[name]} />
                </span>
                <span className="mx-masthead__role">
                  <Redacted p="mx" widths={[role]} />
                </span>
                <Cipher p="mx" length={10} className="mx-masthead__focus" />
              </div>
            ))}
          </div>
        )}
        {!revealed && <SealStamp p="mx" />}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 8 · Sponsors — title partner as a monument, tiers as a typeset table */
/* ------------------------------------------------------------------ */
export function Sponsors() {
  if (!partners.length) {
    return (
      <section id="sponsors" className="mx-section mx-sponsors" data-scene="off" aria-labelledby="mx-sponsors-title">
        <div className="mx-wrap">
          <h2 id="mx-sponsors-title" className="mx-label mx-sponsors__kicker" data-reveal>
            <span className="mx-tick" aria-hidden />
            Partners
          </h2>
          <div className="mx-sponsors__title" data-reveal>
            <span className="mx-label">{sealed.partners.title}</span>
            <p className="mx-sponsors__wordmark mx-sponsors__wordmark--sealed" aria-hidden>
              <Redacted p="mx" widths={[72]} />
            </p>
            <p className="mx-lead mx-lead--sm">{sealed.partners.body}</p>
            <SealStamp p="mx" />
            <a className="mx-link mx-sponsors__cta" href={`mailto:${event.contactEmail}?subject=${encodeURIComponent(`Partnering with ${event.name}`)}`}>
              {sealed.partners.cta} →
            </a>
          </div>
        </div>
      </section>
    );
  }
  const [title, ...tiers] = partners;
  return (
    <section id="sponsors" className="mx-section mx-sponsors" data-scene="off" aria-labelledby="mx-sponsors-title">
      <div className="mx-wrap">
        <h2 id="mx-sponsors-title" className="mx-label mx-sponsors__kicker" data-reveal>
          <span className="mx-tick" aria-hidden />
          Partners
        </h2>
        <div className="mx-sponsors__title" data-reveal>
          <span className="mx-label">{title.tier}</span>
          <p className="mx-sponsors__wordmark">{title.names[0]}</p>
        </div>
        <dl className="mx-tiers">
          {tiers.map((t) => (
            <div key={t.tier} className="mx-tiers__row" data-reveal="row">
              <dt className="mx-label">{t.tier}</dt>
              <dd>
                <ul>
                  {t.names.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
