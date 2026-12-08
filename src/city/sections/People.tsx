import { judges, partners, sealed } from "../../shared/content/event";
import { mentorsJudges, organizers, safeLinkedIn, type PersonCard } from "../../shared/content/people";
import { goTo } from "../../shared/scroll";
import { Arrow } from "./Chrome";
import { Cipher, Redacted, SealStamp } from "./Sealed";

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

/* 8 · Partners — their names go on the skyline; until the reveal, the billboards say so.
   The call to sponsor leads straight into the Sponsor section below. */
export function Partners() {
  const revealed = partners.length > 0;
  return (
    <section id="partners" className="cy-section cy-partners" data-dim="0" aria-labelledby="cy-partners-title">
      <div className="cy-wrap">
        <div className="cy-panel cy-partners__panel" data-reveal="l">
          <p className="cy-label cy-plate">Partners</p>
          <h2 id="cy-partners-title" className="cy-h2" data-chars>
            {revealed ? "On the skyline" : "Under wraps"}
          </h2>
          {revealed ? (
            <dl className="cy-tiers">
              {partners.map((t) => (
                <div key={t.tier}>
                  <dt className="cy-label">{t.tier}</dt>
                  <dd>{t.names.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <>
              <p className="cy-lead cy-lead--sm">{sealed.partners.body}</p>
              <Redacted widths={[78, 54, 66]} />
              <SealStamp />
              <a
                className="cy-link cy-partners__cta"
                href="#sponsor"
                onClick={(e) => {
                  e.preventDefault();
                  goTo("sponsor");
                }}
              >
                {sealed.partners.cta} <Arrow />
              </a>
            </>
          )}
        </div>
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
