import { useEffect, useRef } from "react";
import { event } from "../../../shared/content/event";
import {
  ASK_TRACK,
  EXPERIENCE_OPTIONS,
  ROLE_OPTIONS,
  TEAM_OPTIONS,
  TRACK_OPTIONS,
  type RegistrationField,
} from "../../../shared/registration/schema";
import { useRegistration, type RegistrationController } from "../../../shared/registration/useRegistration";
import { registrationMode, TallyPanel } from "../../../shared/registration/tally";

function Err({ reg, name }: { reg: RegistrationController; name: RegistrationField }) {
  const m = reg.errors[name];
  return m ? (
    <p className="df-field__error" id={`reg-${name}-error`}>
      {m}
    </p>
  ) : null;
}

function Options({
  reg,
  name,
  legend,
  options,
}: {
  reg: RegistrationController;
  name: RegistrationField;
  legend: string;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <fieldset className="df-field df-field--full" aria-describedby={reg.errors[name] ? `reg-${name}-error` : undefined}>
      <legend className="df-field__label">{legend}</legend>
      <div className="df-pills">
        {options.map((o) => (
          <label key={o.value} className="df-pill">
            <input type="radio" name={name} value={o.value} checked={reg.values[name] === o.value} onChange={() => reg.choose(name, o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      <Err reg={reg} name={name} />
    </fieldset>
  );
}

function AccessPass({ reg }: { reg: RegistrationController }) {
  const v = reg.values;
  const team = v.teamStatus === "have-team" && v.teamName ? v.teamName : TEAM_OPTIONS.find((t) => t.value === v.teamStatus)?.label;
  return (
    <div className="df-pass-wrap" role="status" aria-live="polite">
      <p className="df-micro">Registration confirmed</p>
      <article className="df-pass" aria-label="Your access pass">
        <div className="df-pass__main">
          <span className="df-micro">Access pass · {event.name}</span>
          <h3 className="df-pass__name">{v.fullName}</h3>
          <dl className="df-pass__grid">
            <div>
              <dt>Team</dt>
              <dd>{team}</dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>
                {event.location.format} · {event.location.city}
              </dd>
            </div>
            <div>
              <dt>Dates</dt>
              <dd>{event.dateLabel}</dd>
            </div>
            <div>
              <dt>Pass ID</dt>
              <dd className="df-pass__id">{reg.result?.id}</dd>
            </div>
          </dl>
        </div>
        <div className="df-pass__stub" aria-hidden>
          <span className="df-pass__code">{event.shortName.slice(0, 2)}</span>
          <span>{event.edition}</span>
        </div>
      </article>
      <p className="df-pass__note">
        Keep your pass ID. {event.fee.label} fee: {event.fee.amount} {event.fee.per}.
      </p>
      <button type="button" className="df-link" onClick={reg.reset}>
        Register another person
      </button>
    </div>
  );
}

export function DfRegister() {
  const reg = useRegistration();
  const plateRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reg.status === "success") plateRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [reg.status]);
  return (
    <section id="register" className="df-section df-register-section" data-scrim="0.66" aria-labelledby="df-register-title">
      <div className="df-container df-register">
        <div className="df-register__intro">
          <p className="df-micro df-head__label" data-df-reveal>
            <span className="df-rule-mark" aria-hidden />
            Registration closes {event.registrationDeadline}
          </p>
          <h2 id="df-register-title" className="df-h2" data-df-lines>
            Claim your pass
          </h2>
          <p className="df-head__intro" data-df-reveal>
            Two minutes to register. Come solo or as a team of up to {event.team.max}.
          </p>
          <ul className="df-register__perks" data-df-reveal>
            <li>
              <strong>{event.fee.amount}</strong> {event.fee.label.toLowerCase()} entry, {event.fee.per}
            </li>
            <li>
              <strong>{event.durationHours}h</strong> on-site in {event.location.city}
            </li>
            <li>
              <strong>
                {event.team.min}–{event.team.max}
              </strong>{" "}
              builders per team
            </li>
            <li>
              <strong>{event.prizePool}</strong> {event.prizeLabel}
            </li>
          </ul>
        </div>

        <div className="df-plate" data-df-reveal ref={plateRef}>
          {registrationMode !== "built-in" ? (
            <TallyPanel p="df" buttonClass="df-btn df-btn--primary df-btn--lg" linkClass="df-link" doneTitle="Your pass is claimed." />
          ) : reg.status === "success" && reg.result ? (
            <AccessPass reg={reg} />
          ) : (
            <form className="df-form" noValidate onSubmit={reg.handleSubmit}>
              <div className="df-field">
                <label className="df-field__label" htmlFor="reg-fullName">
                  Full name
                </label>
                <input className="df-input" autoComplete="name" placeholder="Ada Lovelace" {...reg.field("fullName")} />
                <Err reg={reg} name="fullName" />
              </div>
              <div className="df-field">
                <label className="df-field__label" htmlFor="reg-email">
                  Email
                </label>
                <input className="df-input" type="email" inputMode="email" autoComplete="email" placeholder="you@domain.com" {...reg.field("email")} />
                <Err reg={reg} name="email" />
              </div>
              <div className="df-field">
                <label className="df-field__label" htmlFor="reg-city">
                  City
                </label>
                <input className="df-input" autoComplete="address-level2" placeholder="Indore" {...reg.field("city")} />
                <Err reg={reg} name="city" />
              </div>
              {ASK_TRACK && (
              <div className="df-field">
                <label className="df-field__label" htmlFor="reg-track">
                  Track
                </label>
                <select className="df-input df-select" {...reg.field("track")}>
                  <option value="">Select a track</option>
                  {TRACK_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <Err reg={reg} name="track" />
              </div>
              )}

              <Options reg={reg} name="role" legend="Your role" options={ROLE_OPTIONS} />
              <Options reg={reg} name="teamStatus" legend="Team" options={TEAM_OPTIONS} />
              {reg.values.teamStatus === "have-team" && (
                <div className="df-field df-field--full">
                  <label className="df-field__label" htmlFor="reg-teamName">
                    Team name
                  </label>
                  <input className="df-input" placeholder="Null Pointers" {...reg.field("teamName")} />
                  <Err reg={reg} name="teamName" />
                </div>
              )}
              <Options reg={reg} name="experience" legend="Hackathon experience" options={EXPERIENCE_OPTIONS} />

              <div className="df-field df-field--full">
                <label className="df-field__label" htmlFor="reg-portfolio">
                  GitHub or portfolio <span className="df-optional">Optional</span>
                </label>
                <input className="df-input" inputMode="url" placeholder="github.com/you" {...reg.field("portfolio")} />
                <Err reg={reg} name="portfolio" />
              </div>

              <div className="df-field df-field--full df-checks">
                <label className="df-check">
                  <input {...reg.checkbox("acceptCoc")} />
                  <span>
                    I agree to the <a href="#faq">code of conduct</a> and event rules.
                  </span>
                </label>
                <Err reg={reg} name="acceptCoc" />
              </div>

              {reg.serverError && (
                <p className="df-form__alert" role="alert">
                  {reg.serverError}
                </p>
              )}

              <div className="df-field--full">
                <button type="submit" className="df-btn df-btn--primary df-btn--lg df-btn--block" disabled={reg.status === "submitting"}>
                  {reg.status === "submitting" ? "Registering…" : `Register for ${event.name}`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
