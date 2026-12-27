import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { gsap } from "../../shared/gsap";
import { prefersReducedMotion } from "../../shared/hooks";
import { world } from "../scene/world";
import { Button } from "../../shared/ui/Button";
import { Checkbox, ChipGroup, FormGroup, FormGroups, FormProgress, TextAreaField, TextField } from "../../shared/ui/Form";
import { submitToGoogleSheet } from "../../shared/forms/googleSheets";
import { createCashfreeOrder, getCashfreeOrderStatus, openCashfreeCheckout } from "../../shared/forms/cashfree";
import { useLoaderPhase } from "../../shared/loader/useLoader";
import { goTo } from "../../shared/scroll";
import { currentPartner } from "../../shared/partnerRef";
import { isGitHubUrl, isLinkedInUrl, isPortfolioUrl } from "../../shared/registration/schema";
import { lightMine } from "../live/mine";
import { PostcardButton } from "./Postcard";

const PARTICIPANT_STEPS = ["Your build", "Your team", "Your plan", "Confirm"] as const;
type TeamMember = { name: string; github: string; linkedin: string };
type ParticipantValues = { fullName: string; role: string; teamStatus: string; teamName: string; phone: string; whatsapp: string; email: string; city: string; experience: string; heard: string; teamMembers: TeamMember[]; portfolio: string; linkedin: string; travel: string; idea: string; aid: string; terms: boolean };
const EMPTY_PARTICIPANT: ParticipantValues = { fullName: "", role: "", teamStatus: "", teamName: "", phone: "", whatsapp: "", email: "", city: "", experience: "", heard: "", teamMembers: [], portfolio: "", linkedin: "", travel: "", idea: "", aid: "", terms: false };

const EMAIL_RE = /^\S+@\S+\.\S+$/;

/** Short, actionable message for one field. The rules are the same as before the redesign. */
function fieldMessage(key: string, v: ParticipantValues, sameWhatsapp: boolean): string {
  if (key.startsWith("member:")) {
    const [, index, part] = key.split(":");
    const member = v.teamMembers[Number(index)];
    if (!member) return "";
    if (part === "name") return member.name.trim() ? "" : "Enter your teammate's name.";
    if (part === "github") return !member.github.trim() ? "Enter their GitHub URL." : isGitHubUrl(member.github) ? "" : "Enter a valid GitHub URL, like github.com/username.";
    return !member.linkedin.trim() ? "Enter their LinkedIn URL." : isLinkedInUrl(member.linkedin) ? "" : "Enter a valid LinkedIn URL, like linkedin.com/in/username.";
  }
  switch (key) {
    case "fullName": return v.fullName.trim() ? "" : "Enter your full name.";
    case "email": return !v.email.trim() ? "Enter your email address." : EMAIL_RE.test(v.email.trim()) ? "" : "Enter a valid email, like name@domain.com.";
    case "phone": return v.phone.trim() ? "" : "Enter your phone number.";
    case "whatsapp": return sameWhatsapp || v.whatsapp.trim() ? "" : "Enter your WhatsApp number, or tick the box above.";
    case "city": return v.city.trim() ? "" : "Enter your city.";
    case "role": return v.role ? "" : "Pick your primary role.";
    case "experience": return v.experience ? "" : "Pick your hackathon experience.";
    case "heard": return v.heard ? "" : "Tell us how you heard about Yugma.";
    case "teamStatus": return v.teamStatus ? "" : "Pick your team status.";
    case "teamName": return v.teamStatus === "I have a team" && !v.teamName.trim() ? "Enter your team name." : "";
    case "teamMembers": return v.teamStatus === "I have a team" && !v.teamMembers.length ? "Add at least one teammate, or pick another team status." : "";
    case "portfolio": return !v.portfolio.trim() ? "Enter your GitHub or portfolio URL." : isPortfolioUrl(v.portfolio) ? "" : "Enter a valid URL, like github.com/you or yourname.dev.";
    case "linkedin": return !v.linkedin.trim() ? "Enter your LinkedIn profile URL." : isLinkedInUrl(v.linkedin) ? "" : "Enter a valid LinkedIn URL, like linkedin.com/in/you.";
    case "travel": return v.travel ? "" : "Choose if you can travel to Indore.";
    case "terms": return v.terms ? "" : "Tick this box to continue.";
    default: return "";
  }
}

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

function ParticipantForm() {
  const [values, setValues] = useState<ParticipantValues>(EMPTY_PARTICIPANT);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [paymentPending, setPaymentPending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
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

  const dropErrors = (keys: string[]) =>
    setErrors((current) => {
      if (!keys.some((key) => key in current)) return current;
      const next = { ...current };
      keys.forEach((key) => delete next[key]);
      return next;
    });

  const checkField = (key: string) =>
    setErrors((current) => {
      const message = fieldMessage(key, values, sameWhatsapp);
      if (!message) {
        if (!(key in current)) return current;
        const next = { ...current };
        delete next[key];
        return next;
      }
      return current[key] === message ? current : { ...current, [key]: message };
    });

  const update = (name: keyof ParticipantValues, value: string | boolean) => {
    setValues((current) => {
      const next = { ...current, [name]: value } as ParticipantValues;
      if (name === "phone" && sameWhatsapp) next.whatsapp = String(value);
      return next;
    });
    dropErrors(name === "phone" && sameWhatsapp ? ["phone", "whatsapp"] : [String(name)]);
  };

  const toggleSameWhatsapp = (checked: boolean) => {
    setSameWhatsapp(checked);
    if (checked) setValues((current) => ({ ...current, whatsapp: current.phone }));
    dropErrors(["whatsapp"]);
  };

  const setTeamStatus = (status: string) => {
    setValues((current) => ({ ...current, teamStatus: status, teamName: status === "I have a team" ? current.teamName : "", teamMembers: status === "I have a team" && current.teamMembers.length === 0 ? [{ name: "", github: "", linkedin: "" }] : status === "I have a team" ? current.teamMembers : [] }));
    dropErrors(Object.keys(errors).filter((key) => key === "teamStatus" || key === "teamName" || key === "teamMembers" || key.startsWith("member:")));
  };

  const updateMember = (index: number, key: keyof TeamMember, value: string) => {
    setValues((current) => ({ ...current, teamMembers: current.teamMembers.map((member, memberIndex) => memberIndex === index ? { ...member, [key]: value } : member) }));
    dropErrors([`member:${index}:${key}`]);
  };

  const addMember = () => {
    setValues((current) => current.teamMembers.length < 4 ? { ...current, teamMembers: [...current.teamMembers, { name: "", github: "", linkedin: "" }] } : current);
    dropErrors(["teamMembers"]);
  };

  const removeMember = (index: number) => {
    setValues((current) => ({ ...current, teamMembers: current.teamMembers.filter((_, memberIndex) => memberIndex !== index) }));
    dropErrors(Object.keys(errors).filter((key) => key.startsWith("member:")));
  };

  const validateStep = () => {
    let keys: string[] = [];
    if (step === 0) keys = ["fullName", "email", "phone", ...(sameWhatsapp ? [] : ["whatsapp"]), "city", "role", "experience", "heard"];
    if (step === 1) {
      keys = ["teamStatus"];
      if (values.teamStatus === "I have a team") {
        keys.push("teamName");
        if (!values.teamMembers.length) keys.push("teamMembers");
        values.teamMembers.forEach((_, index) => keys.push(`member:${index}:name`, `member:${index}:github`, `member:${index}:linkedin`));
      }
    }
    if (step === 2) keys = ["portfolio", "linkedin", "travel"];
    if (step === 3) keys = ["terms"];
    const found: Record<string, string> = {};
    keys.forEach((key) => {
      const message = fieldMessage(key, values, sameWhatsapp);
      if (message) found[key] = message;
    });
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => {
        const first = formRef.current?.querySelector<HTMLElement>('input[aria-invalid="true"], textarea[aria-invalid="true"], select[aria-invalid="true"], .fm-field.is-invalid button');
        first?.focus();
      });
      return false;
    }
    return true;
  };

  const next = async () => {
    if (isSubmitting || paymentPending) return;
    if (unsettled && returned) return finish(returned);
    if (!validateStep()) return;
    if (step < PARTICIPANT_STEPS.length - 1) {
      setErrors({});
      setStep((current) => current + 1);
      requestAnimationFrame(() => heading.current?.focus());
    } else {
      setSubmitError("");
      setIsSubmitting(true);
      try {
        const order = await createCashfreeOrder(values, partner?.slug);
        localStorage.setItem(PENDING_KEY, JSON.stringify({ orderId: order.orderId, values, memberCount: order.memberCount, totalAmount: order.totalAmount, pricePerMember: order.pricePerMember, savedAt: Date.now() } satisfies PendingPayment));
        await openCashfreeCheckout(order.paymentSessionId, order.environment, order.returnUrl);
      } catch (error) {
        clearPending();
        setSubmitError(error instanceof Error ? error.message : "Could not start secure payment.");
        setIsSubmitting(false);
      }
    }
  };

  const back = () => {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
    requestAnimationFrame(() => heading.current?.focus());
  };

  const members = values.teamStatus === "I have a team" ? values.teamMembers.length + 1 : 1;
  const total = 119 * members;
  const errorCount = Object.keys(errors).length;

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
        </div> : <>{partner && <p className="cy-partner-ref">Registering via <strong>{partner.name}</strong></p>}<form className="fm-form cy-form" ref={formRef} noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
          <FormProgress steps={PARTICIPANT_STEPS} current={step} label="Participant registration progress" headingRef={heading} />
          <FormGroups>
            {step === 0 && <>
              <FormGroup title="About you">
                <TextField id="participant-fullName" name="fullName" label="Full name *" value={values.fullName} onChange={(e) => update("fullName", e.target.value)} onBlur={() => checkField("fullName")} placeholder="Ada Lovelace" autoComplete="name" enterKeyHint="next" error={errors.fullName} />
                <TextField id="participant-email" name="email" label="Email address *" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={(e) => update("email", e.target.value)} onBlur={() => checkField("email")} placeholder="you@domain.com" enterKeyHint="next" error={errors.email} />
              </FormGroup>
              <FormGroup title="Contact">
                <TextField id="participant-phone" name="phone" label="Phone number *" type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={(e) => update("phone", e.target.value)} onBlur={() => checkField("phone")} placeholder="+91 00000 00000" enterKeyHint="next" error={errors.phone} />
                <TextField id="participant-city" name="city" label="City *" autoComplete="address-level2" value={values.city} onChange={(e) => update("city", e.target.value)} onBlur={() => checkField("city")} placeholder="Indore" enterKeyHint="next" error={errors.city} />
                <Checkbox id="participant-sameWhatsapp" name="sameWhatsapp" full checked={sameWhatsapp} onChange={toggleSameWhatsapp}>WhatsApp number is the same as contact number</Checkbox>
                {!sameWhatsapp && <TextField full id="participant-whatsapp" name="whatsapp" label="WhatsApp number *" type="tel" inputMode="tel" autoComplete="tel" value={values.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} onBlur={() => checkField("whatsapp")} placeholder="+91 00000 00000" enterKeyHint="next" error={errors.whatsapp} />}
              </FormGroup>
              <FormGroup title="Experience">
                <ChipGroup id="participant-role" name="role" label="Primary role *" options={["Developer", "Designer", "Data / AI", "Product", "Student", "Other"]} value={values.role} onChange={(next) => update("role", String(next))} onBlur={() => checkField("role")} error={errors.role} />
                <ChipGroup id="participant-experience" name="experience" label="Hackathon experience *" options={["First hackathon", "1–3 hackathons", "4 or more"]} value={values.experience} onChange={(next) => update("experience", String(next))} onBlur={() => checkField("experience")} error={errors.experience} />
                <ChipGroup id="participant-heard" name="heard" label="How did you hear about us? *" options={["Social Media", "University", "Friend / Referral", "Other"]} value={values.heard} onChange={(next) => update("heard", String(next))} onBlur={() => checkField("heard")} error={errors.heard} />
              </FormGroup>
            </>}
            {step === 1 && <>
              <FormGroup title="Your team">
                <ChipGroup id="participant-teamStatus" name="teamStatus" label="Team status *" options={["I have a team", "Find me a team", "Going solo"]} value={values.teamStatus} onChange={(next) => setTeamStatus(String(next))} onBlur={() => checkField("teamStatus")} error={errors.teamStatus} />
                {values.teamStatus === "I have a team" && <TextField full id="participant-teamName" name="teamName" label="Team name *" value={values.teamName} onChange={(e) => update("teamName", e.target.value)} onBlur={() => checkField("teamName")} placeholder="Team name" autoComplete="organization" enterKeyHint="next" error={errors.teamName} />}
                {values.teamStatus === "I have a team" && <div className={`fm-field fm-field--full fm-subgroup cy-teammates${errors.teamMembers ? " is-invalid" : ""}`}>
                  <p className="fm-subgroup__title">Teammates — maximum 5 people total</p>
                  <p className="fm-hint">Add up to 4 teammates besides yourself. Every teammate needs GitHub and LinkedIn.</p>
                  {values.teamMembers.map((member, index) => <div className="cy-team-member" key={index}>
                    <p className="cy-team-member__title">Member {index + 2}</p>
                    <div className="fm-grid">
                      <TextField full id={`participant-member-${index}-name`} label="Name *" value={member.name} onChange={(e) => updateMember(index, "name", e.target.value)} onBlur={() => checkField(`member:${index}:name`)} placeholder="Teammate name" autoComplete="off" enterKeyHint="next" error={errors[`member:${index}:name`]} />
                      <TextField id={`participant-member-${index}-github`} label="GitHub URL *" type="url" inputMode="url" autoComplete="url" value={member.github} onChange={(e) => updateMember(index, "github", e.target.value)} onBlur={() => checkField(`member:${index}:github`)} placeholder="https://github.com/you" enterKeyHint="next" error={errors[`member:${index}:github`]} />
                      <TextField id={`participant-member-${index}-linkedin`} label="LinkedIn URL *" type="url" inputMode="url" autoComplete="url" value={member.linkedin} onChange={(e) => updateMember(index, "linkedin", e.target.value)} onBlur={() => checkField(`member:${index}:linkedin`)} placeholder="https://linkedin.com/in/you" enterKeyHint="next" error={errors[`member:${index}:linkedin`]} />
                    </div>
                    <button type="button" className="fm-back" onClick={() => removeMember(index)}>Remove teammate</button>
                  </div>)}
                  {errors.teamMembers && <p className="fm-error" id="participant-teamMembers-error">{errors.teamMembers}</p>}
                  {values.teamMembers.length < 4 && <button type="button" className="fm-back cy-teammates__add" onClick={addMember}>+ Add teammate</button>}
                </div>}
              </FormGroup>
            </>}
            {step === 2 && <>
              <FormGroup title="Experience">
                <TextField id="participant-portfolio" name="portfolio" label="GitHub or portfolio URL *" type="url" inputMode="url" autoComplete="url" value={values.portfolio} onChange={(e) => update("portfolio", e.target.value)} onBlur={() => checkField("portfolio")} placeholder="https://github.com/you" enterKeyHint="next" error={errors.portfolio} />
                <TextField id="participant-linkedin" name="linkedin" label="LinkedIn profile *" type="url" inputMode="url" autoComplete="url" value={values.linkedin} onChange={(e) => update("linkedin", e.target.value)} onBlur={() => checkField("linkedin")} placeholder="https://linkedin.com/in/you" enterKeyHint="next" error={errors.linkedin} />
              </FormGroup>
              <FormGroup title="Your plan">
                <ChipGroup id="participant-travel" name="travel" label="Can you travel to Indore? *" options={["I can travel to Indore", "I really need an online option"]} value={values.travel} onChange={(next) => update("travel", String(next))} onBlur={() => checkField("travel")} error={errors.travel} />
                <TextAreaField full id="participant-idea" name="idea" label="Project idea — optional" rows={4} value={values.idea} onChange={(e) => update("idea", e.target.value)} placeholder="What would you like to build?" autoComplete="off" />
                <ChipGroup id="participant-aid" name="aid" label="Do you need financial aid? — optional" options={["Yes", "No"]} value={values.aid} onChange={(next) => update("aid", String(next))} />
              </FormGroup>
            </>}
            {step === 3 && <FormGroup title="Confirm">
              <div className="cy-payment-summary fm-field--full">
                <p className="fm-label">Payment summary</p>
                <div className="cy-payment-summary__rows">
                  <span>Registered members</span><strong>{members}</strong>
                  <span>Price per member</span><strong>₹119</strong>
                  <span className="cy-payment-summary__total-label">Total payable</span><strong className="cy-payment-summary__total">₹{total}</strong>
                </div>
                <p className="fm-hint">One combined secure payment is collected for the whole team. Every member is charged equally at ₹119 per person. Your details are saved when you continue to payment.</p>
              </div>
              <Checkbox id="participant-terms" name="terms" full checked={values.terms} onChange={(checked) => update("terms", checked)} onBlur={() => checkField("terms")} error={errors.terms}>I agree to the buildathon <Link to="/code-of-conduct">code of conduct</Link> and event guidelines.</Checkbox>
            </FormGroup>}
          </FormGroups>
          {errorCount > 0 && <p className="fm-alert" role="alert">Please fix the highlighted fields before continuing.</p>}
          {submitError && <p className="fm-alert" role="alert">{submitError}</p>}
          <div className="fm-nav">{step > 0 ? <button type="button" className="fm-back" disabled={isSubmitting || paymentPending || unsettled} onClick={back}>← Back</button> : <span />}<Button type="submit" variant="primary" loading={isSubmitting || paymentPending} disabled={isSubmitting || paymentPending}>{isSubmitting ? "Submitting…" : paymentPending ? "Checking payment" : unsettled ? "Try again" : step < PARTICIPANT_STEPS.length - 1 ? "Continue" : `Pay ₹${total} & submit`}</Button></div>
        </form></>}
      </div>
    </div>
  </section>;
}

export function Register() {
  return <ParticipantForm />;
}
