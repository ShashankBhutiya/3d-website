import { useEffect, useRef } from "react";
import { event } from "../../../shared/content/event";
import {
  ASK_TRACK,
  EXPERIENCE_OPTIONS,
  ROLE_OPTIONS,
  TEAM_OPTIONS,
  TRACK_OPTIONS,
} from "../../../shared/registration/schema";
import { useRegistration, type RegistrationController } from "../../../shared/registration/useRegistration";
import { Button } from "../../../shared/ui/Button";
import { Checkbox, ChipGroup, FormGroup, FormGroups, SelectField, TextField } from "../../../shared/ui/Form";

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
          {reg.status === "success" && reg.result ? (
            <AccessPass reg={reg} />
          ) : (
            <form className="fm-form df-form" noValidate onSubmit={reg.handleSubmit}>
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

              <div>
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
