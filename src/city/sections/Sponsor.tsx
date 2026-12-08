import { useRef, useState } from "react";
import { event, sponsorship } from "../../shared/content/event";
import { sponsorPitch } from "../../shared/content/derived";
import { Arrow } from "./Chrome";

/* 8b · Sponsor — right after the partner billboards: the empty skyline is the pitch.
   The enquiry opens as a pre-filled email to the organisers (no backend needed). */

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

function compose(v: Values) {
  const picked = CHOICES.filter((c) => v.ways.includes(c.id)).map((c) => c.title);
  const subject = `Sponsoring ${event.name} · ${v.company.trim()}`;
  const body = [
    `Hi ${event.shortName.charAt(0) + event.shortName.slice(1).toLowerCase()} team,`,
    "",
    `I'd like to talk about sponsoring ${event.name}.`,
    "",
    `Name: ${v.name.trim()}`,
    `Company: ${v.company.trim()}`,
    `Email: ${v.email.trim()}`,
    `Interested in: ${picked.length ? picked.join(", ") : "Open to ideas"}`,
    ...(v.message.trim() ? ["", v.message.trim()] : []),
    "",
  ].join("\n");
  const href = `mailto:${event.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, href };
}

export function Sponsor() {
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const form = useRef<HTMLFormElement>(null);
  const doneTitle = useRef<HTMLHeadingElement>(null);
  const mail = compose(v);

  const set = (name: Field | "message", value: string) => {
    setV((p) => ({ ...p, [name]: value }));
    if (name !== "message" && errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };
  const toggle = (id: string) => setV((p) => ({ ...p, ways: p.ways.includes(id) ? p.ways.filter((w) => w !== id) : [...p.ways, id] }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(v);
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`#sp-${first}`)?.focus();
      return;
    }
    window.location.href = mail.href;
    setSent(true);
    setCopied("idle");
    requestAnimationFrame(() => doneTitle.current?.focus());
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${event.contactEmail}\nSubject: ${mail.subject}\n\n${mail.body}`);
      setCopied("done");
    } catch {
      setCopied("failed");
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
              <p className="cy-sponsor__fine">
                Your email app should have opened with the enquiry ready to send to{" "}
                <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>. Nothing opened? Copy it and send it from wherever you write email.
              </p>
              <div className="cy-sponsor__actions">
                <button type="button" className="cy-btn cy-btn--cool" onClick={copy}>
                  {copied === "done" ? "Copied" : "Copy enquiry"}
                </button>
                <a className="cy-link" href={mail.href}>
                  Open email again
                </a>
              </div>
              {copied === "failed" && <p className="cy-field__err">Couldn't copy here. Select the address above and write to us directly.</p>}
              <button type="button" className="cy-link" onClick={() => setSent(false)}>
                ← Edit enquiry
              </button>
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
                <button type="submit" className="cy-btn cy-btn--cool cy-btn--lg">
                  Send enquiry <Arrow />
                </button>
                <p className="cy-sponsor__fine">
                  {sponsorship.note} This opens your email app, addressed to <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
