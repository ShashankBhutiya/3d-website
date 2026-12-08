import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { event } from "../../shared/content/event";
import { ASK_TRACK, EXPERIENCE_OPTIONS, ROLE_OPTIONS, TEAM_OPTIONS, TRACK_OPTIONS, type RegistrationField } from "../../shared/registration/schema";
import { useRegistration, type RegistrationController } from "../../shared/registration/useRegistration";
import { registrationMode, TallyPanel, useRegistrationState } from "../../shared/registration/tally";
import { gsap } from "../../shared/gsap";
import { prefersReducedMotion } from "../../shared/hooks";
import { world } from "../scene/world";
import { Arrow } from "./Chrome";

const STEPS: { title: string; fields: RegistrationField[] }[] = [
  { title: "You", fields: ["fullName", "email", "city", "role"] },
  { title: "Your team", fields: [...(ASK_TRACK ? (["track"] as const) : []), "teamStatus", "teamName", "experience"] },
  { title: "Confirm", fields: ["portfolio", "acceptCoc"] },
];

function Err({ reg, name }: { reg: RegistrationController; name: RegistrationField }) {
  const m = reg.errors[name];
  return m ? (
    <p className="cy-field__err" id={`reg-${name}-error`}>
      {m}
    </p>
  ) : null;
}

function Choice({ reg, name, legend, options }: { reg: RegistrationController; name: RegistrationField; legend: string; options: readonly { value: string; label: string }[] }) {
  return (
    <fieldset className="cy-field cy-field--full" aria-describedby={reg.errors[name] ? `reg-${name}-error` : undefined}>
      <legend className="cy-field__label">{legend}</legend>
      <div className="cy-options">
        {options.map((o) => (
          <label key={o.value} className="cy-option">
            <input type="radio" name={name} value={o.value} checked={reg.values[name] === o.value} onChange={() => reg.choose(name, o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      <Err reg={reg} name={name} />
    </fieldset>
  );
}

function Text({ reg, name, label, ...rest }: { reg: RegistrationController; name: "fullName" | "email" | "city" | "teamName" | "portfolio"; label: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="cy-field">
      <label className="cy-field__label" htmlFor={`reg-${name}`}>
        {label}
      </label>
      <input className="cy-input" {...rest} {...reg.field(name)} />
      <Err reg={reg} name={name} />
    </div>
  );
}


export function Register() {
  const reg = useRegistration();
  const [step, setStep] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const { submitted } = useRegistrationState();
  // Registering lights up the whole city — a wave of light from the spire.
  useEffect(() => {
    if (reg.status !== "success" && !submitted) return;
    panel.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (world.cascade >= 1) return;
    gsap.to(world, { cascade: 1, duration: prefersReducedMotion() ? 0 : 4.2, ease: "power1.out" });
  }, [reg.status, submitted]);

  useEffect(() => {
    if (reg.status !== "error") return;
    const bad = Object.keys(reg.errors)[0] as RegistrationField | undefined;
    const at = bad ? STEPS.findIndex((s) => s.fields.includes(bad)) : -1;
    if (at >= 0) setStep(at);
  }, [reg.status, reg.errors]);

  const focusHeading = () => requestAnimationFrame(() => heading.current?.focus());
  const next = () => {
    const fields = STEPS[step].fields.filter((f) => f !== "teamName" || reg.values.teamStatus === "have-team");
    if (reg.validateFields(fields)) {
      setStep((s) => s + 1);
      focusHeading();
    }
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    reg.handleSubmit();
  };
  const v = reg.values;

  return (
    <section id="register" className="cy-section cy-register" data-dim="0" aria-labelledby="cy-register-title">
      <div className="cy-wrap cy-register__grid">
        <div className="cy-register__intro">
          <p className="cy-label cy-plate" data-reveal="l">
            Registration closes {event.registrationDeadline}
          </p>
          <h2 id="cy-register-title" className="cy-register__title" data-chars>
            Your turn.
          </h2>
          <p className="cy-lead" data-reveal="l">
            {event.fee.label} entry is {event.fee.amount} {event.fee.per}. {event.eligibility} can take part, in teams of {event.team.min} to{" "}
            {event.team.max}; solo builders are welcome.
          </p>
          <p className="cy-register__fine" data-reveal="l">
            By registering, you agree to the <Link to="/guidelines">guidelines</Link> and <Link to="/code-of-conduct">code of conduct</Link>.
          </p>
        </div>
        <div className="cy-panel cy-form-panel" ref={panel} data-reveal="r">
          {registrationMode !== "built-in" ? (
            <TallyPanel p="cy" buttonClass="cy-btn cy-btn--warm cy-btn--lg" linkClass="cy-link" doneTitle="The city is yours." />
          ) : reg.status === "success" && reg.result ? (
            <div className="cy-done" role="status" aria-live="polite">
              <p className="cy-label cy-plate cy-plate--warm">Registered</p>
              <h3 className="cy-done__title">The city is yours, {v.fullName.split(" ")[0]}.</h3>
              <p className="cy-done__id">{reg.result.id}</p>
              <dl className="cy-done__grid">
                <div>
                  <dt className="cy-label">Team</dt>
                  <dd>{v.teamStatus === "have-team" && v.teamName ? v.teamName : TEAM_OPTIONS.find((t) => t.value === v.teamStatus)?.label}</dd>
                </div>
                <div>
                  <dt className="cy-label">Where</dt>
                  <dd>
                    {event.location.format} · {event.location.city}
                  </dd>
                </div>
                <div>
                  <dt className="cy-label">Dates</dt>
                  <dd>{event.dateLabel}</dd>
                </div>
                <div>
                  <dt className="cy-label">{event.fee.label} fee</dt>
                  <dd>
                    {event.fee.amount} {event.fee.per}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                className="cy-link"
                onClick={() => {
                  reg.reset();
                  setStep(0);
                }}
              >
                Register someone else
              </button>
            </div>
          ) : (
            <form className="cy-form" noValidate onSubmit={submit}>
              <div className="cy-steps" aria-hidden>
                {STEPS.map((s, i) => (
                  <span key={s.title} className={i === step ? "is-current" : i < step ? "is-done" : undefined}>
                    {String(i + 1).padStart(2, "0")} {s.title}
                  </span>
                ))}
              </div>
              <h3 className="cy-form__heading" tabIndex={-1} ref={heading}>
                <span className="sr-only">
                  Step {step + 1} of {STEPS.length}:{" "}
                </span>
                {STEPS[step].title}
              </h3>
              <div className="cy-form__grid" key={step}>
                {step === 0 && (
                  <>
                    <Text reg={reg} name="fullName" label="Full name" autoComplete="name" placeholder="Ada Lovelace" />
                    <Text reg={reg} name="email" label="Email" type="email" inputMode="email" autoComplete="email" placeholder="you@domain.com" />
                    <Text reg={reg} name="city" label="City" autoComplete="address-level2" placeholder="Indore" />
                    <Choice reg={reg} name="role" legend="Your role" options={ROLE_OPTIONS} />
                  </>
                )}
                {step === 1 && (
                  <>
                    {ASK_TRACK && (
                    <div className="cy-field cy-field--full">
                      <label className="cy-field__label" htmlFor="reg-track">
                        Track (district)
                      </label>
                      <select className="cy-input cy-select" {...reg.field("track")}>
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
                    <Choice reg={reg} name="teamStatus" legend="Team" options={TEAM_OPTIONS} />
                    {v.teamStatus === "have-team" && <Text reg={reg} name="teamName" label="Team name" placeholder="Null Pointers" />}
                    <Choice reg={reg} name="experience" legend="Hackathon experience" options={EXPERIENCE_OPTIONS} />
                  </>
                )}
                {step === 2 && (
                  <>
                    <Text
                      reg={reg}
                      name="portfolio"
                      label={
                        <>
                          GitHub or portfolio <span className="cy-dim">— optional</span>
                        </>
                      }
                      inputMode="url"
                      placeholder="github.com/you"
                    />
                    <div className="cy-field cy-field--full cy-checks">
                      <label className="cy-check">
                        <input {...reg.checkbox("acceptCoc")} />
                        <span>
                          I agree to the{" "}
                          <a href="/code-of-conduct" target="_blank" rel="noopener">
                            code of conduct
                          </a>{" "}
                          and{" "}
                          <a href="/guidelines" target="_blank" rel="noopener">
                            event guidelines
                          </a>
                          .
                        </span>
                      </label>
                      <Err reg={reg} name="acceptCoc" />
                    </div>
                  </>
                )}
              </div>
              {reg.serverError && (
                <p className="cy-form__alert" role="alert">
                  {reg.serverError}
                </p>
              )}
              <div className="cy-form__nav">
                {step > 0 ? (
                  <button
                    type="button"
                    className="cy-link"
                    onClick={() => {
                      setStep((s) => s - 1);
                      focusHeading();
                    }}
                  >
                    ← Back
                  </button>
                ) : (
                  <span />
                )}
                <button type="submit" className="cy-btn cy-btn--warm cy-btn--lg" disabled={reg.status === "submitting"}>
                  {step < STEPS.length - 1 ? "Continue" : reg.status === "submitting" ? "Registering…" : "Register"}
                  <Arrow />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
