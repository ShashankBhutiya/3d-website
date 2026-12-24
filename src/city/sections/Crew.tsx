import { useState } from "react";
import { Arrow } from "./Chrome";
import { submitToGoogleSheet } from "../../shared/forms/googleSheets";

/* The team application, on /join. Saves to the CommitteeVolunteer sheet. Page copy: shared/content/crew.ts. */

type CrewFormValues = { fullName: string; age: string; city: string; college: string; field: string; course: string; year: string; contact: string; whatsapp: string; email: string; linkedin: string; team: string; roles: string[]; available: string };
const CREW_EMPTY: CrewFormValues = { fullName: "", age: "", city: "", college: "", field: "", course: "", year: "", contact: "", whatsapp: "", email: "", linkedin: "", team: "", roles: [], available: "" };
const CREW_STEPS = ["Profile", "Contact", "Contribution"] as const;
const CREW_FIELDS = ["Tech", "Management", "Arts & Humanities", "Media & Mass Communication", "Law", "Designing / Graphic", "Other"];
const CREW_ROLES = ["Marketing and social media", "Tech Department", "College and community outreach", "Partnerships and sponsorships", "Event management and coordination", "Registration and participant management", "Creative and design", "Public relations and communication", "Operations and logistics", "Other"];

function CrewText({ label, name, value, setValue, ...rest }: { label: string; name: keyof CrewFormValues; value: string; setValue: (name: keyof CrewFormValues, value: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "name" | "value">) {
  return <div className="cy-field"><label className="cy-field__label" htmlFor={`crew-${name}`}>{label}</label><input id={`crew-${name}`} className="cy-input" value={value} onChange={(e) => setValue(name, e.target.value)} {...rest} /></div>;
}

function CrewChoices({ label, name, options, value, setValue, multiple = false }: { label: string; name: keyof CrewFormValues; options: readonly string[]; value: string | string[]; setValue: (name: keyof CrewFormValues, value: string | string[]) => void; multiple?: boolean }) {
  return <fieldset className="cy-field cy-field--full"><legend className="cy-field__label">{label}</legend><div className="cy-options">{options.map((option) => { const checked = multiple ? (value as string[]).includes(option) : value === option; return <label className="cy-option" key={option}><input type={multiple ? "checkbox" : "radio"} name={String(name)} checked={checked} onChange={() => { if (!multiple) setValue(name, option); else { const next = checked ? (value as string[]).filter((item) => item !== option) : [...(value as string[]), option]; if (next.length <= 3) setValue(name, next); } }} /><span>{option}</span></label>; })}</div></fieldset>;
}

export function CrewForm() {
  const [v, setV] = useState<CrewFormValues>(CREW_EMPTY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const setValue = (name: keyof CrewFormValues, value: string | string[]) => { setV((current) => ({ ...current, [name]: value, ...(name === "contact" && sameWhatsapp ? { whatsapp: String(value) } : {}) })); setErrors((current) => current.filter((item) => item !== name)); };
  const validate = () => { const missing: string[] = []; if (step === 0) ["fullName", "age", "city", "college", "field", "course", "year"].forEach((key) => { if (!v[key as keyof CrewFormValues]) missing.push(key); }); if (step === 1) { ["contact", "whatsapp", "email", "linkedin"].forEach((key) => { if (!v[key as keyof CrewFormValues]) missing.push(key); }); if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) missing.push("email"); if (v.linkedin && !/^https?:\/\//i.test(v.linkedin)) missing.push("linkedin"); } if (step === 2) { if (!v.team) missing.push("team"); if (!v.roles.length) missing.push("roles"); if (!v.available) missing.push("available"); } setErrors(missing); return missing.length === 0; };
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (isSubmitting || !validate()) return; if (step < CREW_STEPS.length - 1) setStep((current) => current + 1); else { setSubmitError(""); setIsSubmitting(true); try { await submitToGoogleSheet("CommitteeVolunteer", v); setSent(true); } catch (error) { setSubmitError(error instanceof Error ? error.message : "Could not save your application."); setIsSubmitting(false); } } };
  return (
    <>
          {sent ? <div className="cy-done" role="status" aria-live="polite">
            <p className="cy-label cy-plate">Application ready</p><h3 className="cy-done__title">Thanks, {v.fullName.trim().split(/\s+/)[0]}.</h3><p className="cy-sponsor__fine">Your application has been recorded for the {v.team} path. The team will review it and contact you with the next steps.</p>
          </div> : <form className="cy-form" noValidate onSubmit={submit}>
            <p className="cy-label cy-sponsor__kicker">Start a conversation</p>
            <h3 className="cy-form__heading">Join the team</h3>
            <div className="cy-steps" aria-label="Organizer application progress">{CREW_STEPS.map((title, index) => <span key={title} className={index === step ? "is-current" : index < step ? "is-done" : undefined}>{String(index + 1).padStart(2, "0")} {title}</span>)}</div>
            <div className="cy-form__grid" key={step}>
              {step === 0 && <><CrewText label="Full name *" name="fullName" value={v.fullName} setValue={setValue} placeholder="Ada Lovelace" /><CrewText label="Age *" name="age" value={v.age} setValue={setValue} type="number" placeholder="21" /><CrewText label="City *" name="city" value={v.city} setValue={setValue} placeholder="Indore" /><CrewText label="College / university name *" name="college" value={v.college} setValue={setValue} placeholder="Your college or university" /><CrewChoices label="Field of study *" name="field" options={CREW_FIELDS} value={v.field} setValue={setValue} /><CrewText label="Course / degree *" name="course" value={v.course} setValue={setValue} placeholder="B.Tech, BBA..." /><CrewChoices label="Year of study *" name="year" options={["1", "2", "3", "4"]} value={v.year} setValue={setValue} /></>}
              {step === 1 && <><CrewText label="Contact number *" name="contact" value={v.contact} setValue={setValue} type="tel" placeholder="+91 00000 00000" /><label className="cy-check cy-field--full"><input type="checkbox" checked={sameWhatsapp} onChange={(e) => { setSameWhatsapp(e.target.checked); if (e.target.checked) setValue("whatsapp", v.contact); }} /><span>WhatsApp number is the same as contact number</span></label><CrewText label="WhatsApp number *" name="whatsapp" value={v.whatsapp} setValue={setValue} type="tel" placeholder="+91 00000 00000" disabled={sameWhatsapp} /><CrewText label="E-mail address *" name="email" value={v.email} setValue={setValue} type="email" placeholder="you@domain.com" /><CrewText label="LinkedIn profile URL *" name="linkedin" value={v.linkedin} setValue={setValue} placeholder="https://linkedin.com/in/you" /></>}
              {step === 2 && <><CrewChoices label="Which team would you like to join? *" name="team" options={["Core Management Committee", "Student Volunteer Team", "Open to Both"]} value={v.team} setValue={setValue} /><CrewChoices label="Which department or role interests you the most? Pick any 3 *" name="roles" options={CREW_ROLES} value={v.roles} setValue={setValue} multiple /><CrewChoices label="Can you actively contribute before the event? *" name="available" options={["Yes", "No"]} value={v.available} setValue={setValue} /></>}
            </div>
            {errors.length > 0 && <p className="cy-form__alert" role="alert">Please complete the required fields before continuing.</p>}
            {submitError && <p className="cy-form__alert" role="alert">{submitError}</p>}
            <div className="cy-sponsor__submit"><div className="cy-form__nav">{step > 0 ? <button type="button" className="cy-link" disabled={isSubmitting} onClick={() => setStep((current) => current - 1)}>← Back</button> : <span />}<button type="submit" className="cy-btn cy-btn--cool cy-btn--lg" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : step < CREW_STEPS.length - 1 ? "Continue" : "Send application"} <Arrow /></button></div><p className="cy-sponsor__fine">Selected applicants will be contacted by Team Yugma.</p></div>
          </form>}
    </>
  );
}
