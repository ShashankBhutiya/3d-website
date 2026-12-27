import { useRef, useState } from "react";
import { sponsorship } from "../../shared/content/event";
import { sponsorPitch } from "../../shared/content/derived";
import { Button } from "../../shared/ui/Button";
import { ChipGroup, FormGroup, FormGroups, TextAreaField, TextField } from "../../shared/ui/Form";
import { submitToGoogleSheet } from "../../shared/forms/googleSheets";

/* The /sponsor page: the pitch beside the enquiry form. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // same rule as registration
const OTHER = { id: "other", title: "Something else" };
const CHOICES = [...sponsorship.ways, OTHER];
const WAY_OPTIONS = CHOICES.map((c) => ({ value: c.id, label: c.title }));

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

function fieldError(name: Field, v: Values) {
  return validate(v)[name];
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

  const check = (name: Field) =>
    setErrors((current) => {
      const message = fieldError(name, v);
      if (!message) {
        if (!(name in current)) return current;
        const next = { ...current };
        delete next[name];
        return next;
      }
      return current[name] === message ? current : { ...current, [name]: message };
    });

  const setWays = (next: string | string[]) => setV((p) => ({ ...p, ways: [...(next as string[])] }));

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

  return (
    <section id="sponsor" className="cy-section cy-sponsor" data-dim="0.6" aria-labelledby="cy-sponsor-title">
      <div className="cy-wrap cy-sponsor__grid">
        <div className="cy-sponsor__intro">
          <p className="cy-label cy-plate" data-reveal="l">
            {sponsorship.kicker}
          </p>
          <h1 id="cy-sponsor-title" className="cy-h2">
            {sponsorship.title}
          </h1>
          <p className="cy-lead" data-reveal="l">
            {sponsorPitch} {sponsorship.promise}
          </p>
          <h2 className="cy-label cy-ways__label" data-reveal="l">
            Ways to back it
          </h2>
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
            <form className="fm-form cy-form" noValidate onSubmit={submit} ref={form}>
              <p className="cy-label cy-sponsor__kicker">Start a conversation</p>
              <h2 className="fm-heading">Become a sponsor</h2>
              <FormGroups>
                <FormGroup title="About you">
                  <TextField id="sp-name" name="name" label="Your name" value={v.name} onChange={(e) => set("name", e.target.value)} onBlur={() => check("name")} autoComplete="name" enterKeyHint="next" placeholder="Ada Lovelace" error={errors.name} />
                  <TextField id="sp-email" name="email" label="Work email" type="email" inputMode="email" autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} onBlur={() => check("email")} placeholder="you@company.com" enterKeyHint="next" error={errors.email} />
                  <TextField full id="sp-company" name="company" label="Company or organisation" autoComplete="organization" value={v.company} onChange={(e) => set("company", e.target.value)} onBlur={() => check("company")} placeholder="Analytical Engines Ltd" enterKeyHint="next" error={errors.company} />
                </FormGroup>
                <FormGroup title="How you'd like to help">
                  <ChipGroup id="sp-ways" name="ways" label="How you'd like to help — pick any" options={WAY_OPTIONS} multiple value={v.ways} onChange={setWays} />
                  <TextAreaField full id="sp-message" name="message" label="Anything else — optional" rows={3} value={v.message} onChange={(e) => set("message", e.target.value)} placeholder="What you have in mind, timelines, questions" autoComplete="off" />
                </FormGroup>
              </FormGroups>
              <div className="cy-sponsor__submit">
                <Button type="submit" variant="primary" loading={isSubmitting} disabled={isSubmitting}>
                  {isSubmitting ? "Submitting…" : "Send enquiry"}
                </Button>
                <p className="cy-sponsor__fine">{sponsorship.note}</p>
                {submitError && <p className="fm-alert" role="alert">{submitError}</p>}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
