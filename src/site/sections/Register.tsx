import { useEffect, useRef, useState } from "react";
import { event } from "../../shared/content/event";
import {
  ASK_TRACK,
  EXPERIENCE_OPTIONS,
  ROLE_OPTIONS,
  TEAM_OPTIONS,
  TRACK_OPTIONS,
  type RegistrationField,
} from "../../shared/registration/schema";
import { useRegistration, type RegistrationController } from "../../shared/registration/useRegistration";
import { registrationMode, TallyPanel } from "../../shared/registration/tally";
import { Arrow } from "./Chrome";

const STEPS: { title: string; fields: RegistrationField[] }[] = [
  { title: "You", fields: ["fullName", "email", "city", "role"] },
  { title: ASK_TRACK ? "Team & track" : "Your team", fields: [...(ASK_TRACK ? (["track"] as const) : []), "teamStatus", "teamName", "experience"] },
  { title: "Confirm", fields: ["portfolio", "acceptCoc"] },
];

function Err({ reg, name }: { reg: RegistrationController; name: RegistrationField }) {
  const m = reg.errors[name];
  return m ? (
    <p className="mx-field__err" id={`reg-${name}-error`}>
      {m}
    </p>
  ) : null;
}

function Choice({ reg, name, legend, options }: { reg: RegistrationController; name: RegistrationField; legend: string; options: readonly { value: string; label: string }[] }) {
  return (
    <fieldset className="mx-field mx-field--full" aria-describedby={reg.errors[name] ? `reg-${name}-error` : undefined}>
      <legend className="mx-field__label">{legend}</legend>
      <div className="mx-options">
        {options.map((o) => (
          <label key={o.value} className="mx-option">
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
    <div className="mx-field">
      <label className="mx-field__label" htmlFor={`reg-${name}`}>
        {label}
      </label>
      <input className="mx-input" {...rest} {...reg.field(name)} />
      <Err reg={reg} name={name} />
    </div>
  );
}


export function Register() {
  const reg = useRegistration();
  const [step, setStep] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (reg.status === "success") panel.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [reg.status]);

  const next = () => {
    if (reg.validateFields(STEPS[step].fields.filter((f) => f !== "teamName" || reg.values.teamStatus === "have-team"))) {
      setStep((s) => s + 1);
      requestAnimationFrame(() => heading.current?.focus());
    }
  };
  const back = () => {
    setStep((s) => Math.max(0, s - 1));
    requestAnimationFrame(() => heading.current?.focus());
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    reg.handleSubmit();
  };

  // A server-side error on an earlier step jumps back to it.
  useEffect(() => {
    if (reg.status !== "error") return;
    const bad = Object.keys(reg.errors)[0] as RegistrationField | undefined;
    if (!bad) return;
    const at = STEPS.findIndex((s) => s.fields.includes(bad));
    if (at >= 0 && at !== step) setStep(at);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reg.status, reg.errors]);

  const v = reg.values;

  return (
    <section id="register" className="mx-section mx-register" data-scene="on" aria-labelledby="mx-register-title">
      <h2 id="mx-register-title" className="mx-register__title" aria-label={`Cross the line — register for ${event.name}`}>
        <span className="mx-register__half mx-register__half--l" data-lines>
          Cross the
        </span>
        <span className="mx-register__half mx-register__half--r" data-lines>
          line
        </span>
      </h2>
      <div className="mx-wrap mx-hemi mx-register__body">
        <div className="mx-hemi__l">
          <p className="mx-label" data-reveal="l">
            <span className="mx-tick" aria-hidden />
            Registration closes {event.registrationDeadline}
          </p>
          <ul className="mx-register__points" data-reveal="l">
            <li>
              {event.fee.label} entry: {event.fee.amount} {event.fee.per}.
            </li>
            <li>
              {event.eligibility}, in teams of {event.team.min} to {event.team.max}. Solo builders are welcome.
            </li>
            <li>
              {event.location.format} in {event.location.city}, {event.dateLabel}.
            </li>
          </ul>
        </div>
        <div className="mx-hemi__r">
          <div className="mx-form-panel" ref={panel} data-reveal="r">
            {registrationMode !== "built-in" ? (
              <TallyPanel p="mx" buttonClass="mx-btn mx-btn--signal mx-btn--lg" linkClass="mx-link" doneTitle="You're on the line." />
            ) : reg.status === "success" && reg.result ? (
              <div className="mx-done" role="status" aria-live="polite">
                <p className="mx-label mx-signal">Registered</p>
                <p className="mx-done__id">{reg.result.id}</p>
                <h3 className="mx-done__title">You&rsquo;re on the line, {v.fullName.split(" ")[0]}.</h3>
                <dl className="mx-done__grid">
                  <div>
                    <dt className="mx-label">Team</dt>
                    <dd>{v.teamStatus === "have-team" && v.teamName ? v.teamName : TEAM_OPTIONS.find((t) => t.value === v.teamStatus)?.label}</dd>
                  </div>
                  <div>
                    <dt className="mx-label">Where</dt>
                    <dd>
                      {event.location.format} · {event.location.city}
                    </dd>
                  </div>
                  <div>
                    <dt className="mx-label">Dates</dt>
                    <dd>{event.dateLabel}</dd>
                  </div>
                  <div>
                    <dt className="mx-label">{event.fee.label} fee</dt>
                    <dd>
                      {event.fee.amount} {event.fee.per}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className="mx-link"
                  onClick={() => {
                    reg.reset();
                    setStep(0);
                  }}
                >
                  Register someone else
                </button>
              </div>
            ) : (
              <form className="mx-form" noValidate onSubmit={submit}>
                <div className="mx-steps" aria-hidden>
                  {STEPS.map((s, i) => (
                    <span key={s.title} className={i === step ? "is-current" : i < step ? "is-done" : undefined}>
                      <i>{String(i + 1).padStart(2, "0")}</i> {s.title}
                    </span>
                  ))}
                </div>
                <h3 className="mx-form__heading" tabIndex={-1} ref={heading}>
                  <span className="sr-only">
                    Step {step + 1} of {STEPS.length}:{" "}
                  </span>
                  {STEPS[step].title}
                </h3>

                <div className="mx-form__grid" key={step}>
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
                      <div className="mx-field mx-field--full">
                        <label className="mx-field__label" htmlFor="reg-track">
                          Track
                        </label>
                        <select className="mx-input mx-select" {...reg.field("track")}>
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
                            GitHub or portfolio <span className="mx-dim">— optional</span>
                          </>
                        }
                        inputMode="url"
                        placeholder="github.com/you"
                      />
                      <div className="mx-field mx-field--full mx-checks">
                        <label className="mx-check">
                          <input {...reg.checkbox("acceptCoc")} />
                          <span>I agree to the code of conduct and event rules.</span>
                        </label>
                        <Err reg={reg} name="acceptCoc" />
                      </div>
                    </>
                  )}
                </div>

                {reg.serverError && (
                  <p className="mx-form__alert" role="alert">
                    {reg.serverError}
                  </p>
                )}

                <div className="mx-form__nav">
                  {step > 0 ? (
                    <button type="button" className="mx-link" onClick={back}>
                      ← Back
                    </button>
                  ) : (
                    <span />
                  )}
                  <button type="submit" className="mx-btn mx-btn--signal mx-btn--lg" disabled={reg.status === "submitting"}>
                    {step < STEPS.length - 1 ? "Continue" : reg.status === "submitting" ? "Registering…" : "Register"}
                    <Arrow />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
