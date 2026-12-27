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
import { Button } from "../../shared/ui/Button";
import { Checkbox, ChipGroup, FormGroup, FormGroups, FormProgress, SelectField, TextField } from "../../shared/ui/Form";

const STEPS: { title: string; fields: RegistrationField[] }[] = [
  { title: "You", fields: ["fullName", "email", "city", "role"] },
  { title: ASK_TRACK ? "Team & track" : "Your team", fields: [...(ASK_TRACK ? (["track"] as const) : []), "teamStatus", "teamName", "experience"] },
  { title: "Confirm", fields: ["portfolio", "acceptCoc"] },
];

type LegacyTextProps = {
  reg: RegistrationController;
  name: "fullName" | "email" | "city" | "teamName" | "portfolio";
  label: string;
  full?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "value" | "onChange" | "onBlur" | "id">;

function LegacyText({ reg, name, label, full, ...rest }: LegacyTextProps) {
  return <TextField label={label} error={reg.errors[name]} full={full} {...reg.field(name)} {...rest} />;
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
            {reg.status === "success" && reg.result ? (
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
              <form className="fm-form mx-form" noValidate onSubmit={submit}>
                <FormProgress steps={STEPS.map((s) => s.title)} current={step} label="Registration progress" headingRef={heading} />
                <FormGroups>
                  {step === 0 && (
                    <FormGroup title="About you">
                      <LegacyText reg={reg} name="fullName" label="Full name" autoComplete="name" enterKeyHint="next" placeholder="Ada Lovelace" />
                      <LegacyText reg={reg} name="email" label="Email" type="email" inputMode="email" autoComplete="email" enterKeyHint="next" placeholder="you@domain.com" />
                      <LegacyText reg={reg} name="city" label="City" autoComplete="address-level2" enterKeyHint="next" placeholder="Indore" />
                      <ChipGroup id="reg-role" name="role" label="Your role" options={ROLE_OPTIONS} value={reg.values.role} onChange={(next) => reg.choose("role", String(next))} onBlur={() => reg.blurField("role")} error={reg.errors.role} />
                    </FormGroup>
                  )}
                  {step === 1 && (
                    <FormGroup title="Experience">
                      {ASK_TRACK && (
                        <SelectField full label="Track" error={reg.errors.track} {...reg.field("track")} autoComplete="off">
                          <option value="">Select a track</option>
                          {TRACK_OPTIONS.map((t) => (
                            <option key={t.value} value={t.value}>
                              {t.label}
                            </option>
                          ))}
                        </SelectField>
                      )}
                      <ChipGroup id="reg-teamStatus" name="teamStatus" label="Team" options={TEAM_OPTIONS} value={reg.values.teamStatus} onChange={(next) => reg.choose("teamStatus", String(next))} onBlur={() => reg.blurField("teamStatus")} error={reg.errors.teamStatus} />
                      {v.teamStatus === "have-team" && <LegacyText reg={reg} name="teamName" label="Team name" full placeholder="Null Pointers" autoComplete="organization" enterKeyHint="next" />}
                      <ChipGroup id="reg-experience" name="experience" label="Hackathon experience" options={EXPERIENCE_OPTIONS} value={reg.values.experience} onChange={(next) => reg.choose("experience", String(next))} onBlur={() => reg.blurField("experience")} error={reg.errors.experience} />
                    </FormGroup>
                  )}
                  {step === 2 && (
                    <FormGroup title="Confirm">
                      <LegacyText reg={reg} name="portfolio" label="GitHub or portfolio URL *" full type="url" inputMode="url" autoComplete="url" enterKeyHint="done" placeholder="https://github.com/you" />
                      <Checkbox id="reg-acceptCoc" name="acceptCoc" full checked={reg.values.acceptCoc} onChange={(checked) => reg.setChecked("acceptCoc", checked)} onBlur={() => reg.blurField("acceptCoc")} error={reg.errors.acceptCoc}>
                        I agree to the code of conduct and event rules.
                      </Checkbox>
                    </FormGroup>
                  )}
                </FormGroups>

                {reg.serverError && (
                  <p className="fm-alert" role="alert">
                    {reg.serverError}
                  </p>
                )}

                <div className="fm-nav">
                  {step > 0 ? (
                    <button type="button" className="fm-back" onClick={back}>
                      ← Back
                    </button>
                  ) : (
                    <span />
                  )}
                  <Button type="submit" variant="primary" loading={reg.status === "submitting"} disabled={reg.status === "submitting"}>
                    {step < STEPS.length - 1 ? "Continue" : reg.status === "submitting" ? "Registering…" : "Register"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
