import { useRef, useState } from "react";
import { Button } from "../../shared/ui/Button";
import { Checkbox, ChipGroup, FormGroup, FormGroups, FormProgress, TextField } from "../../shared/ui/Form";
import { submitToGoogleSheet } from "../../shared/forms/googleSheets";
import { isLinkedInUrl } from "../../shared/registration/schema";

/* The team application, on /join. Saves to the CommitteeVolunteer sheet. Page copy: shared/content/crew.ts. */

type CrewFormValues = { fullName: string; age: string; city: string; college: string; field: string; course: string; year: string; contact: string; whatsapp: string; email: string; linkedin: string; team: string; roles: string[]; available: string };
const CREW_EMPTY: CrewFormValues = { fullName: "", age: "", city: "", college: "", field: "", course: "", year: "", contact: "", whatsapp: "", email: "", linkedin: "", team: "", roles: [], available: "" };
const CREW_STEPS = ["Profile", "Contact", "Contribution"] as const;
const CREW_FIELDS = ["Tech", "Management", "Arts & Humanities", "Media & Mass Communication", "Law", "Designing / Graphic", "Other"];
const CREW_ROLES = ["Marketing and social media", "Tech Department", "College and community outreach", "Partnerships and sponsorships", "Event management and coordination", "Registration and participant management", "Creative and design", "Public relations and communication", "Operations and logistics", "Other"];
const EMAIL_RE = /^\S+@\S+\.\S+$/;

/** Short, actionable message for one field. The rules are the same as before the redesign. */
function fieldMessage(key: keyof CrewFormValues, v: CrewFormValues, sameWhatsapp: boolean): string {
  switch (key) {
    case "fullName": return v.fullName.trim() ? "" : "Enter your full name.";
    case "age": return v.age.trim() ? "" : "Enter your age.";
    case "city": return v.city.trim() ? "" : "Enter your city.";
    case "college": return v.college.trim() ? "" : "Enter your college or university.";
    case "field": return v.field ? "" : "Pick your field of study.";
    case "course": return v.course.trim() ? "" : "Enter your course or degree.";
    case "year": return v.year ? "" : "Pick your year of study.";
    case "contact": return v.contact.trim() ? "" : "Enter your contact number.";
    case "whatsapp": return sameWhatsapp || v.whatsapp.trim() ? "" : "Enter your WhatsApp number, or tick the box above.";
    case "email": return !v.email.trim() ? "Enter your email address." : EMAIL_RE.test(v.email.trim()) ? "" : "Enter a valid email, like name@domain.com.";
    case "linkedin": return !v.linkedin.trim() ? "Enter your LinkedIn profile URL." : isLinkedInUrl(v.linkedin) ? "" : "Enter a valid LinkedIn URL, like linkedin.com/in/you.";
    case "team": return v.team ? "" : "Pick the team you want to join.";
    case "roles": return v.roles.length ? "" : "Pick at least one role.";
    case "available": return v.available ? "" : "Tell us if you can contribute before the event.";
    default: return "";
  }
}

export function CrewForm() {
  const [v, setV] = useState<CrewFormValues>(CREW_EMPTY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<keyof CrewFormValues, string>>>({});
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const dropErrors = (keys: string[]) =>
    setErrors((current) => {
      if (!keys.some((key) => key in current)) return current;
      const next = { ...current };
      keys.forEach((key) => delete next[key as keyof CrewFormValues]);
      return next;
    });

  const checkField = (key: keyof CrewFormValues) =>
    setErrors((current) => {
      const message = fieldMessage(key, v, sameWhatsapp);
      if (!message) {
        if (!(key in current)) return current;
        const next = { ...current };
        delete next[key];
        return next;
      }
      return current[key] === message ? current : { ...current, [key]: message };
    });

  const setValue = (name: keyof CrewFormValues, value: string | string[]) =>
    setV((current) => ({ ...current, [name]: value, ...(name === "contact" && sameWhatsapp ? { whatsapp: String(value) } : {}) }));
  const change = (name: keyof CrewFormValues, value: string | string[]) => {
    setValue(name, value);
    dropErrors(name === "contact" && sameWhatsapp ? ["contact", "whatsapp"] : [String(name)]);
  };

  const toggleSameWhatsapp = (checked: boolean) => {
    setSameWhatsapp(checked);
    if (checked) setV((current) => ({ ...current, whatsapp: current.contact }));
    dropErrors(["whatsapp"]);
  };

  const validateStep = () => {
    let keys: (keyof CrewFormValues)[] = [];
    if (step === 0) keys = ["fullName", "age", "city", "college", "field", "course", "year"];
    if (step === 1) keys = ["contact", ...(sameWhatsapp ? [] : (["whatsapp"] as const)), "email", "linkedin"];
    if (step === 2) keys = ["team", "roles", "available"];
    const found: Partial<Record<keyof CrewFormValues, string>> = {};
    keys.forEach((key) => {
      const message = fieldMessage(key, v, sameWhatsapp);
      if (message) found[key] = message;
    });
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => {
        const first = formRef.current?.querySelector<HTMLElement>('input[aria-invalid="true"], textarea[aria-invalid="true"], select[aria-invalid="true"]');
        first?.focus();
      });
      return false;
    }
    return true;
  };

  const back = () => {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
    requestAnimationFrame(() => heading.current?.focus());
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting || !validateStep()) return;
    if (step < CREW_STEPS.length - 1) {
      setErrors({});
      setStep((current) => current + 1);
      requestAnimationFrame(() => heading.current?.focus());
      return;
    }
    setSubmitError("");
    setIsSubmitting(true);
    try {
      await submitToGoogleSheet("CommitteeVolunteer", v);
      setSent(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not save your application.");
      setIsSubmitting(false);
    }
  };

  const errorCount = Object.keys(errors).length;

  return (
    <>
      {sent ? <div className="cy-done" role="status" aria-live="polite">
        <p className="cy-label cy-plate">Application ready</p><h3 className="cy-done__title">Thanks, {v.fullName.trim().split(/\s+/)[0]}.</h3><p className="cy-sponsor__fine">Your application has been recorded for the {v.team} path. The team will review it and contact you with the next steps.</p>
      </div> : <form className="fm-form cy-form" ref={formRef} noValidate onSubmit={submit}>
        <p className="cy-label cy-sponsor__kicker">Start a conversation</p>
        <FormProgress steps={CREW_STEPS} current={step} label="Organizer application progress" title="Join the team" headingRef={heading} />
        <FormGroups>
          {step === 0 && <>
            <FormGroup title="About you">
              <TextField id="crew-fullName" name="fullName" label="Full name *" value={v.fullName} onChange={(e) => change("fullName", e.target.value)} onBlur={() => checkField("fullName")} placeholder="Ada Lovelace" autoComplete="name" enterKeyHint="next" error={errors.fullName} />
              <TextField id="crew-age" name="age" label="Age *" type="number" inputMode="numeric" min="13" max="99" value={v.age} onChange={(e) => change("age", e.target.value)} onBlur={() => checkField("age")} placeholder="21" autoComplete="off" enterKeyHint="next" error={errors.age} />
              <TextField id="crew-city" name="city" label="City *" value={v.city} onChange={(e) => change("city", e.target.value)} onBlur={() => checkField("city")} placeholder="Indore" autoComplete="address-level2" enterKeyHint="next" error={errors.city} />
              <TextField id="crew-college" name="college" label="College / university name *" value={v.college} onChange={(e) => change("college", e.target.value)} onBlur={() => checkField("college")} placeholder="Your college or university" autoComplete="organization" enterKeyHint="next" error={errors.college} />
            </FormGroup>
            <FormGroup title="Experience">
              <ChipGroup id="crew-field" name="field" label="Field of study *" options={CREW_FIELDS} value={v.field} onChange={(next) => change("field", String(next))} onBlur={() => checkField("field")} error={errors.field} />
              <TextField full id="crew-course" name="course" label="Course / degree *" value={v.course} onChange={(e) => change("course", e.target.value)} onBlur={() => checkField("course")} placeholder="B.Tech, BBA..." autoComplete="off" enterKeyHint="next" error={errors.course} />
              <ChipGroup id="crew-year" name="year" label="Year of study *" options={["1", "2", "3", "4"]} value={v.year} onChange={(next) => change("year", String(next))} onBlur={() => checkField("year")} error={errors.year} />
            </FormGroup>
          </>}
          {step === 1 && <FormGroup title="Contact">
            <TextField full={sameWhatsapp} id="crew-contact" name="contact" label="Contact number *" type="tel" inputMode="tel" autoComplete="tel" value={v.contact} onChange={(e) => change("contact", e.target.value)} onBlur={() => checkField("contact")} placeholder="+91 00000 00000" enterKeyHint="next" error={errors.contact} />
            {!sameWhatsapp && <TextField id="crew-whatsapp" name="whatsapp" label="WhatsApp number *" type="tel" inputMode="tel" autoComplete="tel" value={v.whatsapp} onChange={(e) => change("whatsapp", e.target.value)} onBlur={() => checkField("whatsapp")} placeholder="+91 00000 00000" enterKeyHint="next" error={errors.whatsapp} />}
            <Checkbox id="crew-sameWhatsapp" name="sameWhatsapp" full checked={sameWhatsapp} onChange={toggleSameWhatsapp}>WhatsApp number is the same as contact number</Checkbox>
            <TextField id="crew-email" name="email" label="E-mail address *" type="email" inputMode="email" autoComplete="email" value={v.email} onChange={(e) => change("email", e.target.value)} onBlur={() => checkField("email")} placeholder="you@domain.com" enterKeyHint="next" error={errors.email} />
            <TextField id="crew-linkedin" name="linkedin" label="LinkedIn profile URL *" type="url" inputMode="url" autoComplete="url" value={v.linkedin} onChange={(e) => change("linkedin", e.target.value)} onBlur={() => checkField("linkedin")} placeholder="https://linkedin.com/in/you" enterKeyHint="next" error={errors.linkedin} />
          </FormGroup>}
          {step === 2 && <FormGroup title="Experience">
            <ChipGroup id="crew-team" name="team" label="Which team would you like to join? *" options={["Core Management Committee", "Student Volunteer Team", "Open to Both"]} value={v.team} onChange={(next) => change("team", String(next))} onBlur={() => checkField("team")} error={errors.team} />
            <ChipGroup id="crew-roles" name="roles" label="Which department or role interests you the most? Pick any 3 *" options={CREW_ROLES} multiple max={3} hint="Pick up to 3 roles." value={v.roles} onChange={(next) => change("roles", next as string[])} onBlur={() => checkField("roles")} error={errors.roles} />
            <ChipGroup id="crew-available" name="available" label="Can you actively contribute before the event? *" options={["Yes", "No"]} value={v.available} onChange={(next) => change("available", String(next))} onBlur={() => checkField("available")} error={errors.available} />
          </FormGroup>}
        </FormGroups>
        {errorCount > 0 && <p className="fm-alert" role="alert">Please fix the highlighted fields before continuing.</p>}
        {submitError && <p className="fm-alert" role="alert">{submitError}</p>}
        <div className="cy-sponsor__submit">
          <div className="fm-nav">{step > 0 ? <button type="button" className="fm-back" disabled={isSubmitting} onClick={back}>← Back</button> : <span />}<Button type="submit" variant="primary" loading={isSubmitting} disabled={isSubmitting}>{isSubmitting ? "Submitting…" : step < CREW_STEPS.length - 1 ? "Continue" : "Send application"}</Button></div>
          <p className="cy-sponsor__fine">Selected applicants will be contacted by Team Yugma.</p>
        </div>
      </form>}
    </>
  );
}
