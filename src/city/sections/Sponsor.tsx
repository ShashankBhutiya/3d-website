import { useRef, useState } from "react";
import { sponsorship } from "../../shared/content/event";
import { sponsorPitch } from "../../shared/content/derived";
import { Arrow } from "./Chrome";
import { submitToGoogleSheet } from "../../shared/forms/googleSheets";

/* 8b · Sponsor — right after the partner billboards: the empty skyline is the pitch. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // same rule as registration
const OTHER = { id: "other", title: "Something else" };
const CHOICES = [...sponsorship.ways, OTHER];

type Field = "name" | "email" | "company";
type Values = Record<Field, string> & { ways: string[]; message: string };
const EMPTY: Values = { name: "", email: "", company: "", ways: [], message: "" };

function validate(v: Values) {
  const errors: Partial<Record<Field, string>> = {};
  if (!v.name.trim()) errors.name = "Tell us your name.";
  if (!EMAIL_RE.test(v.email.trim())) errors.email = "Enter a valid email, like name@company.com.";
  if (!v.company.trim()) errors.company = "Which company or organisation is this for?";
  return errors;
}

export function Sponsor() {
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const doneTitle = useRef<HTMLHeadingElement>(null);

  const set = (name: Field | "message", value: string) => {
    setV((p) => ({ ...p, [name]: value }));
    if (name !== "message" && errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };
  const toggle = (id: string) => setV((p) => ({ ...p, ways: p.ways.includes(id) ? p.ways.filter((w) => w !== id) : [...p.ways, id] }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const found = validate(v);
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`#sp-${first}`)?.focus();
      return;
    }
    setSubmitError("");
    setIsSubmitting(true);
    try {
      await submitToGoogleSheet("Sponsor", { ...v, ways: CHOICES.filter((c) => v.ways.includes(c.id)).map((c) => c.title) });
      setSent(true);
      requestAnimationFrame(() => doneTitle.current?.focus());
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not save your enquiry.");
      setIsSubmitting(false);
    }
  };

  const text = (name: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="cy-field">
      <label className="cy-field__label" htmlFor={`sp-${name}`}>
        {label}
      </label>
      <input
        id={`sp-${name}`}
        className="cy-input"
        value={v[name]}
        onChange={(e) => set(name, e.target.value)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `sp-${name}-error` : undefined}
        {...props}
      />
      {errors[name] && (
        <p className="cy-field__err" id={`sp-${name}-error`}>
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <section id="sponsor" className="cy-section cy-sponsor" data-dim="0.6" aria-labelledby="cy-sponsor-title">
      <div className="cy-wrap cy-sponsor__grid">
        <div className="cy-sponsor__intro">
          <p className="cy-label cy-plate" data-reveal="l">
            {sponsorship.kicker}
          </p>
          <h2 id="cy-sponsor-title" className="cy-h2" data-chars>
            {sponsorship.title}
          </h2>
          <p className="cy-lead" data-reveal="l">
            {sponsorPitch} {sponsorship.promise}
          </p>
          <h3 className="cy-label cy-ways__label" data-reveal="l">
            Ways to back it
          </h3>
          <ol className="cy-ways">
            {sponsorship.ways.map((w, i) => (
              <li key={w.id} className="cy-way" data-reveal="l">
                <span className="cy-way__no cy-tabular" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="cy-way__title">{w.title}</span>
                <span className="cy-way__body">{w.body}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="cy-panel cy-sponsor__panel" data-reveal="r">
          {sent ? (
            <div className="cy-done" role="status" aria-live="polite">
              <p className="cy-label cy-plate">Enquiry ready</p>
              <h3 className="cy-done__title" tabIndex={-1} ref={doneTitle}>
                Thanks, {v.name.trim().split(/\s+/)[0]}.
              </h3>
              <p className="cy-sponsor__fine">Your enquiry has been saved. The Yugma team will contact you with the next steps.</p>
            </div>
          ) : (
            <form className="cy-form" noValidate onSubmit={submit} ref={form}>
              <p className="cy-label cy-sponsor__kicker">Start a conversation</p>
              <h3 className="cy-form__heading">Become a sponsor</h3>
              <div className="cy-form__grid">
                {text("name", "Your name", { autoComplete: "name", placeholder: "Ada Lovelace" })}
                {text("email", "Work email", { type: "email", inputMode: "email", autoComplete: "email", placeholder: "you@company.com" })}
                <div className="cy-field--full">{text("company", "Company or organisation", { autoComplete: "organization", placeholder: "Analytical Engines Ltd" })}</div>
                <fieldset className="cy-field cy-field--full">
                  <legend className="cy-field__label">
                    How you'd like to help <span className="cy-dim">— pick any</span>
                  </legend>
                  <div className="cy-options">
                    {CHOICES.map((c) => (
                      <label key={c.id} className="cy-option">
                        <input type="checkbox" name="ways" value={c.id} checked={v.ways.includes(c.id)} onChange={() => toggle(c.id)} />
                        <span>{c.title}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="cy-field cy-field--full">
                  <label className="cy-field__label" htmlFor="sp-message">
                    Anything else <span className="cy-dim">— optional</span>
                  </label>
                  <textarea
                    id="sp-message"
                    className="cy-input cy-textarea"
                    rows={3}
                    value={v.message}
                    onChange={(e) => set("message", e.target.value)}
                    placeholder="What you have in mind, timelines, questions"
                  />
                </div>
              </div>
              <div className="cy-sponsor__submit">
                <button type="submit" className="cy-btn cy-btn--cool cy-btn--lg" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting…" : "Send enquiry"} <Arrow />
                </button>
                <p className="cy-sponsor__fine">{sponsorship.note}</p>
                {submitError && <p className="cy-field__err" role="alert">{submitError}</p>}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
