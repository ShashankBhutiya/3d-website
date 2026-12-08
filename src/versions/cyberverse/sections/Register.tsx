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

function FieldError({ reg, name }: { reg: RegistrationController; name: RegistrationField }) {
  const msg = reg.errors[name];
  return msg ? (
    <p className="cv-field__error" id={`reg-${name}-error`}>
      {msg}
    </p>
  ) : null;
}

function Choice({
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
    <fieldset className="cv-field cv-field--full" aria-describedby={reg.errors[name] ? `reg-${name}-error` : undefined}>
      <legend className="cv-field__label">{legend}</legend>
      <div className="cv-chips">
        {options.map((o) => (
          <label key={o.value} className="cv-chip">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={reg.values[name] === o.value}
              onChange={() => reg.choose(name, o.value)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      <FieldError reg={reg} name={name} />
    </fieldset>
  );
}

export function CvRegister() {
  const reg = useRegistration();
  const consoleRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reg.status === "success") consoleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [reg.status]);
  const perks = [
    `${event.fee.label} entry: ${event.fee.amount} ${event.fee.per}`,
    `${event.eligibility}`,
    `Teams of ${event.team.min} to ${event.team.max}; solo builders welcome`,
    `${event.location.format} in ${event.location.city}, ${event.dateLabel}`,
  ];

  return (
    <section id="register" className="cv-section cv-register-section" data-scrim="0.7" aria-labelledby="cv-register-title">
      <div className="cv-container cv-register">
        <div className="cv-register__intro">
          <p className="cv-eyebrow" data-cv-reveal>
            <span className="cv-eyebrow__tick" aria-hidden />
            Registration open until {event.registrationDeadline}
          </p>
          <h2 id="cv-register-title" className="cv-h2" data-cv-scramble>
            Jack into {event.name.split(" ")[0]}
          </h2>
          <p className="cv-head__intro" data-cv-reveal>
            Register in two minutes. Solo builders and teams of up to {event.team.max} are welcome.
          </p>
          <ul className="cv-perks" data-cv-reveal>
            {perks.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        <div className="cv-console cv-frame" data-cv-reveal ref={consoleRef}>
          <div className="cv-console__bar cv-mono">
            <span className="cv-console__dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            registration.terminal
            <span className="cv-console__status">{reg.status === "submitting" ? "Transmitting" : "Secure link"}</span>
          </div>

          {registrationMode !== "built-in" ? (
            <TallyPanel p="cv" buttonClass="cv-btn cv-btn--primary cv-btn--lg" linkClass="cv-link" doneTitle="Access granted." />
          ) : reg.status === "success" && reg.result ? (
            <div className="cv-success" role="status" aria-live="polite">
              <p className="cv-success__flag cv-mono">Access granted</p>
              <h3 className="cv-success__title">You're registered, {reg.values.fullName.split(" ")[0]}.</h3>
              <p>
                Registration ID <strong className="cv-mono">{reg.result.id}</strong>. Keep it handy. {event.fee.label} fee:{" "}
                {event.fee.amount} {event.fee.per}.
              </p>
              <button type="button" className="cv-btn cv-btn--ghost" onClick={reg.reset}>
                Register another person
              </button>
            </div>
          ) : (
            <form className="cv-form" noValidate onSubmit={reg.handleSubmit}>
              <div className="cv-field">
                <label className="cv-field__label" htmlFor="reg-fullName">
                  Full name
                </label>
                <input className="cv-input" autoComplete="name" placeholder="Ada Lovelace" {...reg.field("fullName")} />
                <FieldError reg={reg} name="fullName" />
              </div>
              <div className="cv-field">
                <label className="cv-field__label" htmlFor="reg-email">
                  Email
                </label>
                <input
                  className="cv-input"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@domain.com"
                  {...reg.field("email")}
                />
                <FieldError reg={reg} name="email" />
              </div>
              <div className="cv-field">
                <label className="cv-field__label" htmlFor="reg-city">
                  City
                </label>
                <input className="cv-input" autoComplete="address-level2" placeholder="Indore" {...reg.field("city")} />
                <FieldError reg={reg} name="city" />
              </div>
              {ASK_TRACK && (
              <div className="cv-field">
                <label className="cv-field__label" htmlFor="reg-track">
                  Track
                </label>
                <select className="cv-input cv-select" {...reg.field("track")}>
                  <option value="">Select a track</option>
                  {TRACK_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <FieldError reg={reg} name="track" />
              </div>
              )}

              <Choice reg={reg} name="role" legend="Your role" options={ROLE_OPTIONS} />
              <Choice reg={reg} name="teamStatus" legend="Team" options={TEAM_OPTIONS} />

              {reg.values.teamStatus === "have-team" && (
                <div className="cv-field cv-field--full">
                  <label className="cv-field__label" htmlFor="reg-teamName">
                    Team name
                  </label>
                  <input className="cv-input" placeholder="Null Pointers" {...reg.field("teamName")} />
                  <FieldError reg={reg} name="teamName" />
                </div>
              )}

              <Choice reg={reg} name="experience" legend="Hackathon experience" options={EXPERIENCE_OPTIONS} />

              <div className="cv-field cv-field--full">
                <label className="cv-field__label" htmlFor="reg-portfolio">
                  GitHub or portfolio <span className="cv-optional">optional</span>
                </label>
                <input className="cv-input" inputMode="url" placeholder="github.com/you" {...reg.field("portfolio")} />
                <FieldError reg={reg} name="portfolio" />
              </div>

              <div className="cv-field cv-field--full cv-checks">
                <label className="cv-check">
                  <input {...reg.checkbox("acceptCoc")} />
                  <span>
                    I agree to the <a href="#faq">code of conduct</a> and event rules.
                  </span>
                </label>
                <FieldError reg={reg} name="acceptCoc" />
              </div>

              {reg.serverError && (
                <p className="cv-form__alert" role="alert">
                  {reg.serverError}
                </p>
              )}

              <div className="cv-field--full cv-form__submit">
                <button type="submit" className="cv-btn cv-btn--primary cv-btn--lg cv-btn--block" disabled={reg.status === "submitting"}>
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
