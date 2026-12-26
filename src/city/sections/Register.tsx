import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { gsap } from "../../shared/gsap";
import { prefersReducedMotion } from "../../shared/hooks";
import { world } from "../scene/world";
import { Arrow } from "./Chrome";
import { submitToGoogleSheet } from "../../shared/forms/googleSheets";
import { createCashfreeOrder, getCashfreeOrderStatus, openCashfreeCheckout } from "../../shared/forms/cashfree";
import { useLoaderPhase } from "../../shared/loader/useLoader";
import { goTo } from "../../shared/scroll";
import { currentPartner } from "../../shared/partnerRef";
import { lightMine } from "../live/mine";
import { PostcardButton } from "./Postcard";

const WHATSAPP = "https://chat.whatsapp.com/GiAjNyNs6VWDyjLoujw4CK";
const STEPS = ["Profile", "Contact", "Contribution"] as const;
const FIELDS = ["Tech", "Management", "Arts & Humanities", "Media & Mass Communication", "Law", "Designing / Graphic", "Other"] as const;
const TEAMS = ["Core Management Committee", "Student Volunteer Team", "Open to Both"] as const;
const ROLES = ["Marketing and social media", "Tech Department", "College and community outreach", "Partnerships and sponsorships", "Event management and coordination", "Registration and participant management", "Creative and design", "Public relations and communication", "Operations and logistics", "Other"] as const;

type Values = {
  fullName: string; age: string; city: string; college: string; field: string; course: string; year: string;
  contact: string; whatsapp: string; email: string; linkedin: string; team: string; roles: string[]; available: string;
};

const EMPTY: Values = { fullName: "", age: "", city: "", college: "", field: "", course: "", year: "", contact: "", whatsapp: "", email: "", linkedin: "", team: "", roles: [], available: "" };

function TextField({ label, name, value, onChange, ...rest }: { label: string; name: keyof Values; value: string; onChange: (name: keyof Values, value: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "name" | "value">) {
  return <div className="cy-field"><label className="cy-field__label" htmlFor={`organizer-${name}`}>{label}</label><input id={`organizer-${name}`} className="cy-input" value={value} onChange={(e) => onChange(name, e.target.value)} {...rest} /></div>;
}

function ChoiceGroup({ label, name, options, value, onChange, multiple = false }: { label: string; name: keyof Values; options: readonly string[]; value: string | string[]; onChange: (name: keyof Values, value: string | string[]) => void; multiple?: boolean }) {
  return <fieldset className="cy-field cy-field--full"><legend className="cy-field__label">{label}</legend><div className="cy-options">{options.map((option) => {
    const checked = multiple ? (value as string[]).includes(option) : value === option;
    return <label className="cy-option" key={option}><input type={multiple ? "checkbox" : "radio"} name={String(name)} checked={checked} onChange={() => { if (!multiple) onChange(name, option); else { const next = checked ? (value as string[]).filter((item) => item !== option) : [...(value as string[]), option]; if (next.length <= 3) onChange(name, next); } }} /><span>{option}</span></label>;
  })}</div></fieldset>;
}

export function OrganizerForm({ initialTeam = "" }: { initialTeam?: string }) {
  const [values, setValues] = useState<Values>(() => ({ ...EMPTY, team: initialTeam }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (initialTeam) setValues((current) => ({ ...current, team: initialTeam }));
  }, [initialTeam]);

  useEffect(() => {
    if (!submitted) return;
    panel.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (world.cascade < 1) gsap.to(world, { cascade: 1, duration: prefersReducedMotion() ? 0 : 4.2, ease: "power1.out" });
  }, [submitted]);

  const update = (name: keyof Values, value: string | string[]) => {
    setValues((current) => ({ ...current, [name]: value, ...(name === "contact" && sameWhatsapp ? { whatsapp: String(value) } : {}) }));
    setErrors((current) => current.filter((item) => item !== name));
  };

  const validate = () => {
    const missing: string[] = [];
    if (step === 0) ["fullName", "age", "city", "college", "field", "course", "year"].forEach((key) => { if (!values[key as keyof Values]) missing.push(key); });
    if (step === 1) {
      ["contact", "whatsapp", "email", "linkedin"].forEach((key) => { if (!values[key as keyof Values]) missing.push(key); });
      if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) missing.push("email");
      if (values.linkedin && !/^https?:\/\//i.test(values.linkedin)) missing.push("linkedin");
    }
    if (step === 2) { if (!values.team) missing.push("team"); if (!values.roles.length) missing.push("roles"); if (!values.available) missing.push("available"); }
    setErrors(missing);
    return missing.length === 0;
  };

  const next = async () => {
    if (isSubmitting) return;
    if (!validate()) return;
    if (step < STEPS.length - 1) { setStep((current) => current + 1); requestAnimationFrame(() => heading.current?.focus()); }
    else {
      setSubmitError("");
      setIsSubmitting(true);
      try {
        await submitToGoogleSheet("CommitteeVolunteer", values);
        setSubmitted(true);
      } catch (error) {
        setSubmitError(error instanceof Error ? error.message : "Could not save your application.");
        setIsSubmitting(false);
      }
    }
  };

  const hasError = (name: string) => errors.includes(name);

  return <section id="register" className="cy-section cy-register" data-dim="0" aria-labelledby="cy-register-title">
    <div className="cy-wrap cy-register__grid">
      <div className="cy-register__intro">
        <p className="cy-label cy-plate" data-reveal="l">Start a conversation</p>
        <h2 id="cy-register-title" className="cy-register__title" data-chars>Become a volunteer.</h2>
        <p className="cy-lead" data-reveal="l">Join the Yugma Hackathon organizing team. Tell us what you bring, where you want to contribute, and how we can build an extraordinary hackathon together.</p>
        <p className="cy-register__fine" data-reveal="l">Applications are reviewed by Team Yugma. By applying, you agree to the <Link to="/guidelines">guidelines</Link> and <Link to="/code-of-conduct">code of conduct</Link>.</p>
      </div>
      <div className="cy-panel cy-form-panel" ref={panel} data-reveal="r">
        {submitted ? <div className="cy-done" role="status" aria-live="polite">
          <p className="cy-label cy-plate">Signal received</p>
          <h3 className="cy-done__title">You’re on the line.</h3>
          <p className="cy-tally__body">Thank you for expressing your interest in joining the Yugma Hackathon organizing team. Our team will review your response and connect with shortlisted students regarding the next steps.</p>
          <p className="cy-tally__body">Join the WhatsApp community for updates: <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">Tap here to connect</a>.</p>
        </div> : <form className="cy-form" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
          <div className="cy-steps" aria-label="Form progress">{STEPS.map((title, index) => <span key={title} className={index === step ? "is-current" : index < step ? "is-done" : undefined}>{String(index + 1).padStart(2, "0")} {title}</span>)}</div>
          <h3 className="cy-form__heading" tabIndex={-1} ref={heading}>{STEPS[step]}</h3>
          <div className="cy-form__grid" key={step}>
            {step === 0 && <>
              <TextField label="Full name *" name="fullName" value={values.fullName} onChange={update} placeholder="Ada Lovelace" aria-invalid={hasError("fullName")} />
              <TextField label="Age *" name="age" value={values.age} onChange={update} type="number" min="13" max="99" placeholder="21" aria-invalid={hasError("age")} />
              <TextField label="City *" name="city" value={values.city} onChange={update} placeholder="Indore" aria-invalid={hasError("city")} />
              <TextField label="College / university name *" name="college" value={values.college} onChange={update} placeholder="Your college or university" aria-invalid={hasError("college")} />
              <ChoiceGroup label="Field of study *" name="field" options={FIELDS} value={values.field} onChange={update} />
              <TextField label="Course / degree *" name="course" value={values.course} onChange={update} placeholder="B.Tech, BBA..." aria-invalid={hasError("course")} />
              <ChoiceGroup label="Year of study *" name="year" options={["1", "2", "3", "4"]} value={values.year} onChange={update} />
            </>}
            {step === 1 && <>
              <TextField label="Contact number *" name="contact" value={values.contact} onChange={update} type="tel" placeholder="+91 00000 00000" aria-invalid={hasError("contact")} />
              <label className="cy-check cy-field--full"><input type="checkbox" checked={sameWhatsapp} onChange={(e) => { setSameWhatsapp(e.target.checked); if (e.target.checked) update("whatsapp", values.contact); }} /><span>WhatsApp number is the same as contact number</span></label>
              <TextField label="WhatsApp number *" name="whatsapp" value={values.whatsapp} onChange={update} type="tel" placeholder="+91 00000 00000" aria-invalid={hasError("whatsapp")} disabled={sameWhatsapp} />
              <TextField label="E-mail address *" name="email" value={values.email} onChange={update} type="email" placeholder="you@domain.com" aria-invalid={hasError("email")} />
              <TextField label="LinkedIn profile URL *" name="linkedin" value={values.linkedin} onChange={update} type="url" placeholder="https://linkedin.com/in/you" aria-invalid={hasError("linkedin")} />
            </>}
            {step === 2 && <>
              <ChoiceGroup label="Which team would you like to join? *" name="team" options={TEAMS} value={values.team} onChange={update} />
              <ChoiceGroup label="Which department or role interests you the most? Pick any 3 *" name="roles" options={ROLES} value={values.roles} onChange={update} multiple />
              <ChoiceGroup label="Can you actively contribute before the event? *" name="available" options={["Yes", "No"]} value={values.available} onChange={update} />
            </>}
          </div>
          {errors.length > 0 && <p className="cy-form__alert" role="alert">Please complete the required fields before continuing.</p>}
          {submitError && <p className="cy-form__alert" role="alert">{submitError}</p>}
          <div className="cy-form__nav">{step > 0 ? <button type="button" className="cy-link" disabled={isSubmitting} onClick={() => setStep((current) => current - 1)}>← Back</button> : <span />}<button type="submit" className="cy-btn cy-btn--warm cy-btn--lg" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : step < STEPS.length - 1 ? "Continue" : "Send application"}<Arrow /></button></div>
        </form>}
      </div>
    </div>
  </section>;
}

const PARTICIPANT_STEPS = ["Your build", "Your team", "Your plan", "Confirm"] as const;
type TeamMember = { name: string; github: string; linkedin: string };
type ParticipantValues = { fullName: string; role: string; teamStatus: string; teamName: string; phone: string; whatsapp: string; email: string; city: string; experience: string; heard: string; teamMembers: TeamMember[]; portfolio: string; linkedin: string; travel: string; idea: string; aid: string; terms: boolean };
const EMPTY_PARTICIPANT: ParticipantValues = { fullName: "", role: "", teamStatus: "", teamName: "", phone: "", whatsapp: "", email: "", city: "", experience: "", heard: "", teamMembers: [], portfolio: "", linkedin: "", travel: "", idea: "", aid: "", terms: false };

/** A registration waiting for its payment: kept in this browser until the sheet has it, for a day at most. */
type PendingPayment = { orderId: string; values: ParticipantValues; memberCount: number; totalAmount: number; pricePerMember: number; savedAt: number };
const PENDING_KEY = "yugma_cashfree_pending";
const PENDING_MS = 24 * 60 * 60 * 1000;
const RESULT_ID = "registration-result";

function clearPending() {
  localStorage.removeItem(PENDING_KEY);
  sessionStorage.removeItem(PENDING_KEY);
}

// localStorage, because a payment app may bring people back in a new tab. Payments begun before
// 24 December 2026 are in sessionStorage, without a time.
function readPending(): PendingPayment | null {
  try {
    const pending = JSON.parse(localStorage.getItem(PENDING_KEY) ?? sessionStorage.getItem(PENDING_KEY) ?? "null") as PendingPayment | null;
    if (pending && Date.now() - (pending.savedAt ?? Date.now()) < PENDING_MS) return pending;
    clearPending();
  } catch { /* storage blocked or unreadable: nothing is waiting */ }
  return null;
}

/** Orders being checked right now, so a remount never saves the same registration twice. */
const checking = new Set<string>();

function ParticipantText({ label, name, value, onChange, ...rest }: { label: string; name: keyof ParticipantValues; value: string; onChange: (name: keyof ParticipantValues, value: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "name" | "value">) {
  return <div className="cy-field"><label className="cy-field__label" htmlFor={`participant-${name}`}>{label}</label><input id={`participant-${name}`} className="cy-input" value={value} onChange={(e) => onChange(name, e.target.value)} {...rest} /></div>;
}

function ParticipantChoice({ label, name, options, value, onChange }: { label: string; name: keyof ParticipantValues; options: readonly string[]; value: string; onChange: (name: keyof ParticipantValues, value: string) => void }) {
  return <fieldset className="cy-field cy-field--full"><legend className="cy-field__label">{label}</legend><div className="cy-options">{options.map((option) => <label className="cy-option" key={option}><input type="radio" name={String(name)} checked={value === option} onChange={() => onChange(name, option)} /><span>{option}</span></label>)}</div></fieldset>;
}

function ParticipantForm() {
  const [values, setValues] = useState<ParticipantValues>(EMPTY_PARTICIPANT);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [paymentPending, setPaymentPending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  // Back from Cashfree: this order's registration, and whether it still has to be checked or saved.
  const [returned] = useState<PendingPayment | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("cashfree_order_id") || params.get("order_id");
    const pending = readPending();
    return orderId && pending?.orderId === orderId ? pending : null;
  });
  const [unsettled, setUnsettled] = useState(false);
  const [partner] = useState(currentPartner);
  const loading = useLoaderPhase() === "loading";

  const finish = async (pending: PendingPayment) => {
    if (checking.has(pending.orderId)) return;
    checking.add(pending.orderId);
    setPaymentPending(true);
    setSubmitError("");
    setUnsettled(true);
    let paid = false;
    try {
      const status = await getCashfreeOrderStatus(pending.orderId);
      if (status.orderStatus !== "PAID") {
        setUnsettled(false);
        throw new Error("Payment was not completed. Your answers are still here, so you can try again.");
      }
      if (status.orderCurrency !== "INR" || status.orderAmount !== pending.totalAmount) throw new Error("The paid amount could not be verified. Please contact Team Yugma.");
      paid = true;
      await submitToGoogleSheet("Participant", { ...pending.values, cashfreeOrderId: pending.orderId, paymentStatus: "PAID", paymentAmount: pending.totalAmount, pricePerMember: pending.pricePerMember, paidMemberCount: pending.memberCount, ...(status.partnerRef && { partner_ref: status.partnerRef }) });
      clearPending();
      window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.hash}`);
      setUnsettled(false);
      setSubmitted(true);
    } catch (error) {
      setSubmitError(paid
        ? `Your payment went through, but your details are not saved yet. Please don't pay again: try saving once more, or contact Team Yugma with order ${pending.orderId}.`
        : error instanceof Error ? error.message : "Could not verify your payment.");
    } finally {
      checking.delete(pending.orderId);
      setPaymentPending(false);
    }
  };

  useEffect(() => {
    if (!returned) return;
    setValues(returned.values);
    setStep(PARTICIPANT_STEPS.length - 1);
    void finish(returned);
  }, [returned]);
  // The page opens at the top: take people who have just paid to their result.
  useEffect(() => {
    if (returned && !loading) goTo(RESULT_ID);
  }, [returned, loading]);
  // Browser "back" from the payment page can bring this page back as it was, still "submitting".
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => { if (event.persisted) setIsSubmitting(false); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  // In: their window is lit from now on, and the city says so with fireworks.
  useEffect(() => {
    if (!submitted) return;
    lightMine();
    if (prefersReducedMotion()) return;
    world.cheer++;
    if (world.cascade < 1) gsap.to(world, { cascade: 1, duration: 4.2, ease: "power1.out" });
  }, [submitted]);
  const update = (name: keyof ParticipantValues, value: string | boolean) => { setValues((current) => { const next = { ...current, [name]: value } as ParticipantValues; if (name === "phone" && sameWhatsapp) next.whatsapp = String(value); return next; }); setErrors((current) => current.filter((item) => item !== name)); };
  const setTeamStatus = (status: string) => { setValues((current) => ({ ...current, teamStatus: status, teamName: status === "I have a team" ? current.teamName : "", teamMembers: status === "I have a team" && current.teamMembers.length === 0 ? [{ name: "", github: "", linkedin: "" }] : status === "I have a team" ? current.teamMembers : [] })); setErrors((current) => current.filter((item) => item !== "teamStatus")); };
  const updateMember = (index: number, key: keyof TeamMember, value: string) => setValues((current) => ({ ...current, teamMembers: current.teamMembers.map((member, memberIndex) => memberIndex === index ? { ...member, [key]: value } : member) }));
  const addMember = () => setValues((current) => current.teamMembers.length < 4 ? { ...current, teamMembers: [...current.teamMembers, { name: "", github: "", linkedin: "" }] } : current);
  const removeMember = (index: number) => setValues((current) => ({ ...current, teamMembers: current.teamMembers.filter((_, memberIndex) => memberIndex !== index) }));
  const validate = () => {
    const missing: string[] = [];
    if (step === 0) ["fullName", "role", "phone", "whatsapp", "email", "city", "experience", "heard"].forEach((key) => { if (!values[key as keyof ParticipantValues]) missing.push(key); });
    if (step === 1) { if (!values.teamStatus) missing.push("teamStatus"); if (values.teamStatus === "I have a team" && !values.teamName.trim()) missing.push("teamName"); if (values.teamStatus === "I have a team" && !values.teamMembers.length) missing.push("teamMembers"); values.teamMembers.forEach((member, index) => { if (!member.name || !/^https?:\/\//i.test(member.github) || !/^https?:\/\//i.test(member.linkedin)) missing.push(`teamMember-${index}`); }); }
    if (step === 2) { if (!values.travel) missing.push("travel"); if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) missing.push("email"); }
    if (step === 3 && !values.terms) missing.push("terms");
    setErrors(missing);
    return missing.length === 0;
  };
  const next = async () => { if (isSubmitting || paymentPending) return; if (unsettled && returned) return finish(returned); if (!validate()) return; if (step < PARTICIPANT_STEPS.length - 1) { setStep((current) => current + 1); requestAnimationFrame(() => heading.current?.focus()); } else { setSubmitError(""); setIsSubmitting(true); try { const order = await createCashfreeOrder(values, partner?.slug); localStorage.setItem(PENDING_KEY, JSON.stringify({ orderId: order.orderId, values, memberCount: order.memberCount, totalAmount: order.totalAmount, pricePerMember: order.pricePerMember, savedAt: Date.now() } satisfies PendingPayment)); await openCashfreeCheckout(order.paymentSessionId, order.environment, order.returnUrl); } catch (error) { clearPending(); setSubmitError(error instanceof Error ? error.message : "Could not start Cashfree checkout."); setIsSubmitting(false); } } };
  const hasError = (name: string) => errors.includes(name);
  const members = values.teamStatus === "I have a team" ? values.teamMembers.length + 1 : 1;
  const total = 119 * members;

  return <section id="register" className="cy-section cy-register cy-participant" data-dim="0" aria-labelledby="cy-participant-title">
    <div className="cy-wrap cy-register__grid">
      <div className="cy-register__intro">
        <p className="cy-label cy-plate" data-reveal="l">Start building / participant registration</p>
        <h2 id="cy-participant-title" className="cy-register__title" data-chars>Your turn.</h2>
        <p className="cy-lead" data-reveal="l">Every participant fills this form individually. Early bird entry is ₹119 per person. Bring a team, find one, or go solo.</p>
        <p className="cy-register__fine" data-reveal="l">Need travel support? Visit the <Link to="/travel">travel page</Link>. Questions? Contact Team Yugma.</p>
      </div>
      <div id={RESULT_ID} className="cy-panel cy-form-panel" data-reveal="r">
        {submitted ? <div className="cy-done" role="status" aria-live="polite">
          <p className="cy-label cy-plate cy-plate--warm">Application received</p>
          <h3 className="cy-done__title">The city is yours.</h3>
          <p className="cy-tally__body">We received your participant registration. The team will review it and contact you with the next steps.</p>
          <p className="cy-tally__body">One more orange window is lit in the skyline: yours. <PostcardButton registered className="cy-link">Get your postcard</PostcardButton></p>
          <p className="cy-tally__body">For updates, join the <a href="https://chat.whatsapp.com/KY5R7yE8KBNL6w9znNcm9c" target="_blank" rel="noopener noreferrer">WhatsApp group</a>.</p>
        </div> : <>{partner && <p className="cy-partner-ref">Registering via <strong>{partner.name}</strong></p>}<form className="cy-form" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
          <div className="cy-steps" aria-label="Participant registration progress">{PARTICIPANT_STEPS.map((title, index) => <span key={title} className={index === step ? "is-current" : index < step ? "is-done" : undefined}>{String(index + 1).padStart(2, "0")} {title}</span>)}</div>
          <h3 className="cy-form__heading" tabIndex={-1} ref={heading}>{PARTICIPANT_STEPS[step]}</h3>
          <div className="cy-form__grid" key={step}>
            {step === 0 && <>
              <ParticipantText label="Full name *" name="fullName" value={values.fullName} onChange={update} placeholder="Ada Lovelace" aria-invalid={hasError("fullName")} />
              <ParticipantChoice label="Primary role *" name="role" options={["Developer", "Designer", "Data / AI", "Product", "Student", "Other"]} value={values.role} onChange={update} />
              <ParticipantText label="Phone number *" name="phone" value={values.phone} onChange={update} type="tel" placeholder="+91 00000 00000" aria-invalid={hasError("phone")} />
              <label className="cy-check cy-field--full"><input type="checkbox" checked={sameWhatsapp} onChange={(e) => { setSameWhatsapp(e.target.checked); if (e.target.checked) update("whatsapp", values.phone); }} /><span>WhatsApp number is the same as contact number</span></label>
              <ParticipantText label="WhatsApp number *" name="whatsapp" value={values.whatsapp} onChange={update} type="tel" placeholder="+91 00000 00000" aria-invalid={hasError("whatsapp")} disabled={sameWhatsapp} />
              <ParticipantText label="Email address *" name="email" value={values.email} onChange={update} type="email" placeholder="you@domain.com" aria-invalid={hasError("email")} />
              <ParticipantText label="City *" name="city" value={values.city} onChange={update} placeholder="Indore" aria-invalid={hasError("city")} />
              <ParticipantChoice label="Hackathon experience *" name="experience" options={["First hackathon", "1–3 hackathons", "4 or more"]} value={values.experience} onChange={update} />
              <ParticipantChoice label="How did you hear about us? *" name="heard" options={["Social Media", "University", "Friend / Referral", "Other"]} value={values.heard} onChange={update} />
            </>}
            {step === 1 && <>
              <ParticipantChoice label="Team status *" name="teamStatus" options={["I have a team", "Find me a team", "Going solo"]} value={values.teamStatus} onChange={(_, value) => setTeamStatus(value)} />
              {values.teamStatus === "I have a team" && <div className="cy-field cy-field--full"><ParticipantText label="Team name *" name="teamName" value={values.teamName} onChange={update} placeholder="Team name" /><p className="cy-field__label">Teammates — maximum 5 people total</p><p className="cy-field__hint">Add up to 4 teammates besides yourself. Every teammate needs GitHub and LinkedIn.</p>{values.teamMembers.map((member, index) => <div className="cy-team-member" key={index}><p className="cy-label">Member {index + 2}</p><input className="cy-input" value={member.name} onChange={(e) => updateMember(index, "name", e.target.value)} placeholder="Teammate name" /><input className="cy-input" value={member.github} onChange={(e) => updateMember(index, "github", e.target.value)} placeholder="GitHub URL" /><input className="cy-input" value={member.linkedin} onChange={(e) => updateMember(index, "linkedin", e.target.value)} placeholder="LinkedIn URL" /><button type="button" className="cy-link" onClick={() => removeMember(index)}>Remove teammate</button></div>)}{values.teamMembers.length < 4 && <button type="button" className="cy-link" onClick={addMember}>+ Add teammate</button>}</div>}
            </>}
            {step === 2 && <>
              <ParticipantText label="GitHub or portfolio URL — optional" name="portfolio" value={values.portfolio} onChange={update} placeholder="github.com/you" />
              <ParticipantText label="LinkedIn profile — optional" name="linkedin" value={values.linkedin} onChange={update} placeholder="linkedin.com/in/you" />
              <ParticipantChoice label="Can you travel to Indore? *" name="travel" options={["I can travel to Indore", "I really need an online option"]} value={values.travel} onChange={update} />
              <div className="cy-field cy-field--full"><label className="cy-field__label" htmlFor="participant-idea">Project idea — optional</label><textarea id="participant-idea" className="cy-input cy-textarea" value={values.idea} onChange={(e) => update("idea", e.target.value)} placeholder="What would you like to build?" /></div>
              <ParticipantChoice label="Do you need financial aid? — optional" name="aid" options={["Yes", "No"]} value={values.aid} onChange={update} />
            </>}
            {step === 3 && <>
              <div className="cy-field cy-field--full cy-payment-summary">
                <p className="cy-field__label">Payment summary</p>
                <div className="cy-payment-summary__rows">
                  <span>Registered members</span><strong>{members}</strong>
                  <span>Price per member</span><strong>₹119</strong>
                  <span className="cy-payment-summary__total-label">Total payable</span><strong className="cy-payment-summary__total">₹{total}</strong>
                </div>
                <p className="cy-field__hint">One combined Cashfree payment is collected for the whole team. Every member is charged equally at ₹119 per person. Your details are saved when you continue to payment.</p>
              </div>
              <div className="cy-field cy-field--full cy-checks"><label className="cy-check"><input type="checkbox" checked={values.terms} onChange={(e) => update("terms", e.target.checked)} aria-invalid={hasError("terms")} /><span>I agree to the buildathon <Link to="/code-of-conduct">code of conduct</Link> and event guidelines.</span></label></div>
            </>}
          </div>
          {errors.length > 0 && <p className="cy-form__alert" role="alert">Please complete the required fields before continuing.</p>}
          {submitError && <p className="cy-form__alert" role="alert">{submitError}</p>}
          <div className="cy-form__nav">{step > 0 ? <button type="button" className="cy-link" disabled={isSubmitting || paymentPending || unsettled} onClick={() => setStep((current) => current - 1)}>← Back</button> : <span />}<button type="submit" className="cy-btn cy-btn--warm cy-btn--lg" disabled={isSubmitting || paymentPending}>{isSubmitting ? "Submitting…" : paymentPending ? "Checking payment" : unsettled ? "Try again" : step < PARTICIPANT_STEPS.length - 1 ? "Continue" : `Pay ₹${total} & submit`}<Arrow /></button></div>
        </form></>}
      </div>
    </div>
  </section>;
}

export function Register() {
  return <ParticipantForm />;
}
