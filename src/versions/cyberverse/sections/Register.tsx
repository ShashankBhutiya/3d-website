import { useEffect, useRef } from "react";
import { event } from "../../../shared/content/event";
import {
  ASK_TRACK,
  EXPERIENCE_OPTIONS,
  ROLE_OPTIONS,
  TEAM_OPTIONS,
  TRACK_OPTIONS,
} from "../../../shared/registration/schema";
import { useRegistration } from "../../../shared/registration/useRegistration";
import { Button } from "../../../shared/ui/Button";
import { Checkbox, ChipGroup, FormGroup, FormGroups, SelectField, TextField } from "../../../shared/ui/Form";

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

          {reg.status === "success" && reg.result ? (
            <div className="cv-success" role="status" aria-live="polite">
              <p className="cv-success__flag cv-mono">Access granted</p>
              <h3 className="cv-success__title">You're registered, {reg.values.fullName.split(" ")[0]}.</h3>
              <p>
                Registration ID <strong className="cv-mono">{reg.result.id}</strong>. Keep it handy. {event.fee.label} fee:{" "}
                {event.fee.amount} {event.fee.per}.
              </p>
              <Button variant="secondary" onClick={reg.reset}>
                Register another person
              </Button>
            </div>
          ) : (
            <form className="fm-form cv-form" noValidate onSubmit={reg.handleSubmit}>
              <FormGroups>
                <FormGroup title="About you">
                  <TextField label="Full name" error={reg.errors.fullName} {...reg.field("fullName")} autoComplete="name" enterKeyHint="next" placeholder="Ada Lovelace" />
                  <TextField label="Email" error={reg.errors.email} {...reg.field("email")} type="email" inputMode="email" autoComplete="email" enterKeyHint="next" placeholder="you@domain.com" />
                  <TextField label="City" error={reg.errors.city} {...reg.field("city")} autoComplete="address-level2" enterKeyHint="next" placeholder="Indore" />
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
                  <ChipGroup id="reg-role" name="role" label="Your role" options={ROLE_OPTIONS} value={reg.values.role} onChange={(next) => reg.choose("role", String(next))} onBlur={() => reg.blurField("role")} error={reg.errors.role} />
                </FormGroup>
                <FormGroup title="Experience">
                  <ChipGroup id="reg-teamStatus" name="teamStatus" label="Team" options={TEAM_OPTIONS} value={reg.values.teamStatus} onChange={(next) => reg.choose("teamStatus", String(next))} onBlur={() => reg.blurField("teamStatus")} error={reg.errors.teamStatus} />
                  {reg.values.teamStatus === "have-team" && (
                    <TextField full label="Team name" error={reg.errors.teamName} {...reg.field("teamName")} placeholder="Null Pointers" autoComplete="organization" enterKeyHint="next" />
                  )}
                  <ChipGroup id="reg-experience" name="experience" label="Hackathon experience" options={EXPERIENCE_OPTIONS} value={reg.values.experience} onChange={(next) => reg.choose("experience", String(next))} onBlur={() => reg.blurField("experience")} error={reg.errors.experience} />
                  <TextField full label="GitHub or portfolio URL *" error={reg.errors.portfolio} {...reg.field("portfolio")} type="url" inputMode="url" autoComplete="url" enterKeyHint="done" placeholder="https://github.com/you" />
                </FormGroup>
              </FormGroups>

              <Checkbox id="reg-acceptCoc" name="acceptCoc" full checked={reg.values.acceptCoc} onChange={(checked) => reg.setChecked("acceptCoc", checked)} onBlur={() => reg.blurField("acceptCoc")} error={reg.errors.acceptCoc}>
                I agree to the <a href="#faq">code of conduct</a> and event rules.
              </Checkbox>

              {reg.serverError && (
                <p className="fm-alert" role="alert">
                  {reg.serverError}
                </p>
              )}

              <div className="cv-form__submit">
                <Button type="submit" variant="primary" block loading={reg.status === "submitting"} disabled={reg.status === "submitting"}>
                  {reg.status === "submitting" ? "Registering…" : `Register for ${event.name}`}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
