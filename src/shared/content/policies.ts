import { event } from "./event";

/**
 * The policy pages payment gateways (Razorpay, Cashfree, PhonePe…) check before approving a website:
 * Terms & Conditions, Privacy, Cancellation & Refunds, Shipping & Delivery, and Contact.
 *
 * Drafted by Claude and approved as written by the organisers on 28 Nov 2026. If the copy changes
 * materially, set `policiesApproved` back to false (pages show a "Draft" plate) until it's re-approved,
 * and move `policiesUpdated` to the new date.
 * Event facts come from event.ts. The company name comes from event.organiser and must match the
 * bank account the gateway pays into.
 *
 * Approved terms include: non-refundable except a full refund if the event is cancelled, or if its
 * dates change and the participant claims within 7 days; refunds within 5–7 working days; courts in
 * Indore. Phone from the organisers (28 Nov 2026). They chose not to show an address; the row
 * appears on /contact only once `business.address` is filled in. Still to fill in: the gateway's name.
 *
 * Travel-together lines in the privacy policy (collect / use / share, for /travel) approved by the
 * organisers on 29 Nov 2026.
 *
 * Community-partner lines (collect / share / cookies) added at the organisers' request, 25 Dec 2026.
 * Tally removed from the providers list, 27 Dec 2026: all registrations use the site's own forms.
 *
 * Inline links use [label](/path) or [label](mailto:…); both the pages and the static HTML render them.
 */

export const policiesApproved = true;

export const policiesUpdated = { label: "27 December 2026", iso: "2026-12-27" };

/** Facts only the organisers can supply. */
export const business = {
  /**
   * Registered office address, as on the certificate of incorporation. Left out at the organisers'
   * request; if a payment gateway asks for one during verification, add it here and it shows on /contact.
   */
  address: "" as string,
  /** Support phone number with country code. */
  phone: "+91 70001 71007" as string,
  /** The payment gateway shown in the payment and service disclosures. */
  gateway: "Cashfree" as string,
  /** Courts that handle disputes. Usually the city of the registered office. */
  jurisdiction: "Indore, Madhya Pradesh",
  /** How long an approved refund takes to reach the original payment method. */
  refundDays: "5–7 working days",
  /** How quickly we reply to emails. */
  replyTime: "within 2 working days",
};

export type PolicyId = "terms" | "privacy" | "refunds" | "shipping" | "contact";

export interface PolicySection {
  id: string;
  title: string;
  paras?: string[];
  items?: string[];
}

export interface Policy {
  id: PolicyId;
  path: string;
  /** Build-time HTML file served for `path` by a rewrite in vercel.json. */
  file: string;
  /** Short label for navigation. */
  nav: string;
  title: string;
  /** Meta description. */
  description: string;
  intro: string;
  sections: PolicySection[];
}

const org = event.organiser.legalName;
const orgShort = event.organiser.name;
const pay = business.gateway || "our payment partner";
const mail = `[${event.contactEmail}](mailto:${event.contactEmail})`;
const fee = `${event.fee.amount} ${event.fee.per}`;

export const terms: Policy = {
  id: "terms",
  path: "/terms",
  file: "terms.html",
  nav: "Terms",
  title: "Terms & Conditions",
  description: `Terms and conditions for registering for, paying for and taking part in ${event.name}, organised by ${org}.`,
  intro: `These terms apply when you register for, pay for or take part in ${event.name}, or use this website. ${event.name} is organised by ${org} ("${orgShort}", "we", "us"). By registering, you agree to them.`,
  sections: [
    {
      id: "event",
      title: "The event",
      paras: [
        `${event.name} is a ${event.durationHours}-hour hackathon held ${event.location.format.toLowerCase()} in ${event.location.hub} on ${event.dateLabel}. The venue and exact reporting time will be announced on this website.`,
      ],
    },
    {
      id: "registering",
      title: "Registering",
      paras: [
        `${event.name} is open to ${event.eligibility.toLowerCase()}, in teams of ${event.team.min} to ${event.team.max}. Every participant registers individually, team members included, and must give accurate details. Registration closes on ${event.registrationDeadline}.`,
      ],
    },
    {
      id: "fees",
      title: "Fees and payment",
      paras: [
        `${event.fee.label} entry costs ${fee}. Prices are in Indian rupees (INR). Payments are processed securely by ${pay}, and your place is confirmed once your payment succeeds.`,
      ],
    },
    {
      id: "service",
      title: "Product or service",
      paras: [
        `${event.name} participant registration is the service sold on this website. It provides one participant with entry to the ${event.durationHours}-hour, on-site hackathon in ${event.location.hub}, subject to selection and the participant guidelines. The early-bird price is ${fee} per person in INR.`,
      ],
    },
    {
      id: "refunds",
      title: "Cancellations and refunds",
      paras: ["When you can get your money back, and how, is set out in our [Cancellation & Refund Policy](/refunds)."],
    },
    {
      id: "conduct",
      title: "Rules and conduct",
      paras: [
        `Everyone at ${event.name} must follow the [participant guidelines and code of conduct](/guidelines). We may refuse entry to, or remove, anyone who breaks them, and the fee is not refunded in that case.`,
      ],
    },
    {
      id: "changes",
      title: "Changes to the event",
      paras: [
        "We may need to change the venue, schedule or format, or in rare cases postpone or cancel the event, for reasons such as safety or circumstances outside our control. If that happens, we'll tell registered participants by email and on this website. The [Cancellation & Refund Policy](/refunds) explains what you're entitled to.",
      ],
    },
    {
      id: "work",
      title: "Your work",
      paras: ["Teams keep ownership of what they build at the event, as set out in the [guidelines](/guidelines)."],
    },
    {
      id: "media",
      title: "Photos and video",
      paras: [
        `We may take photos and video at the event and use them to report on and promote ${event.name}. If you'd rather not appear, tell an organiser at check-in.`,
      ],
    },
    {
      id: "liability",
      title: "Belongings and liability",
      paras: [
        "You're responsible for your own devices and belongings at the venue. As far as the law allows, our total liability to you for anything connected with the event is limited to the fee you paid.",
      ],
    },
    {
      id: "data",
      title: "Your data",
      paras: ["How we collect and use your personal information is explained in our [Privacy Policy](/privacy)."],
    },
    {
      id: "law",
      title: "Governing law",
      paras: [`These terms are governed by the laws of India. The courts in ${business.jurisdiction} have exclusive jurisdiction over any dispute.`],
    },
    {
      id: "updates",
      title: "Changes to these terms",
      paras: [`We may update these terms. The date at the top of this page shows when they last changed. Questions? Write to ${mail}.`],
    },
  ],
};

export const privacy: Policy = {
  id: "privacy",
  path: "/privacy",
  file: "privacy.html",
  nav: "Privacy",
  title: "Privacy Policy",
  description: `How ${org} collects, uses and protects personal information when you visit the ${event.name} website or register for the event.`,
  intro: `This policy explains what personal information ${org} collects when you visit this website or register for ${event.name}, how we use it, and the choices you have. We handle it in line with Indian law, including the Digital Personal Data Protection Act, 2023.`,
  sections: [
    {
      id: "collect",
      title: "What we collect",
      items: [
        "Registration details: what you enter in the registration form, such as your name, email address, phone number, city, college or company, role and team. They are saved when you continue to payment, even if you don't finish paying.",
        `Payment details: the amount, date and transaction reference. Your card, UPI and bank details are handled by ${pay} and never reach us.`,
        "Which community partner sent you, if you open one of our community partners' links before you register. We save the partner's name with your registration.",
        "Travel-together details: your city and contact details, if you use the [travel-together form](/travel).",
        "Messages you send us, for example by email.",
        "Basic technical data, such as your IP address, browser and device, which our hosting provider records in server logs to keep this site running and secure.",
      ],
    },
    {
      id: "use",
      title: "How we use it",
      items: [
        "To register you, confirm your payment and process any refund.",
        "To send you event updates, such as the venue, start time and any changes.",
        "To count how many people registered and paid through each community partner's link, so we can pay the partner.",
        "To help you find a team, if you ask us to.",
        "To introduce you to other participants travelling from your city, if you sign up for it.",
        "To check you in, keep the event safe and handle code of conduct reports.",
        "To answer your questions and meet our legal, tax and accounting obligations.",
      ],
      paras: ["We don't sell your personal information."],
    },
    {
      id: "share",
      title: "Who we share it with",
      items: [
        `Service providers who help us run the event: Vercel (website hosting), Google (Google Sheets, where registrations are kept), ${business.gateway ? `${business.gateway} (payments)` : "our payment partner"} and our email provider. They may use your information only to provide their service to us.`,
        `Event partners, only if you agree to it, for example by opting in on the registration form.`,
        "Community partners get totals only: how many people registered, paid or were refunded through their link, and what we owe them. They never get your name, phone number or email address from us.",
        "Other participants from your city who've also signed up to travel together: your name, city and the contact details you gave on that form.",
        "Authorities, when the law requires it.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      paras: [
        "This website doesn't use advertising or analytics cookies. If you open a community partner's link, one cookie (yugma_ref) remembers that partner for 30 days, so your registration is counted for them. The latest partner link you open replaces the one before, and you can delete the cookie in your browser at any time. The registration form and the payment page may set cookies they need to work. Fonts are loaded from Google Fonts, which receives your IP address.",
      ],
    },
    {
      id: "retention",
      title: "How long we keep it",
      paras: [
        "We keep registration and payment records for as long as we need them to run the event and to meet legal, tax and accounting requirements. After that, we delete them or make them anonymous.",
      ],
    },
    {
      id: "rights",
      title: "Your rights",
      paras: [
        `You can ask to see the personal information we hold about you, correct it, or have it deleted, and you can withdraw any consent you've given. Write to ${mail} and we'll reply ${business.replyTime}.`,
        "If you're under 18, we need your parent's or guardian's consent before we process your details.",
      ],
    },
    {
      id: "security",
      title: "Security",
      paras: [
        "We use established providers and limit access to the people running the event. No system is completely secure; if a breach affects your information, we'll tell you.",
      ],
    },
    {
      id: "complaints",
      title: "Questions and complaints",
      paras: [
        `For any privacy question or complaint, write to ${mail} with "Privacy" in the subject line. If you're not satisfied with our answer, you can complain to the Data Protection Board of India.`,
      ],
    },
  ],
};

export const refunds: Policy = {
  id: "refunds",
  path: "/refunds",
  file: "refunds.html",
  nav: "Refunds",
  title: "Cancellation & Refund Policy",
  description: `Cancellations and refunds for the ${event.name} registration fee (${fee}): when you can get your money back and how long it takes.`,
  intro: `How cancellations and refunds work for the ${event.name} registration fee (${event.fee.label.toLowerCase()} ${fee}).`,
  sections: [
    {
      id: "you-cancel",
      title: "If you cancel",
      paras: ["The registration fee is non-refundable once paid. That includes cancelling, being unable to attend, or not showing up on the day."],
    },
    {
      id: "we-cancel",
      title: "If we cancel or change the dates",
      paras: [
        `If we cancel ${event.name}, everyone gets a full refund; you don't need to ask. If we move it to new dates and you can't make them, ask for a refund within 7 days of our announcement and we'll refund you in full.`,
      ],
    },
    {
      id: "removed",
      title: "If you're removed from the event",
      paras: ["There's no refund if you're removed for breaking the [guidelines or code of conduct](/guidelines)."],
    },
    {
      id: "payment-problems",
      title: "Duplicate or failed payments",
      paras: [
        "If you're charged twice, or money leaves your account but your registration doesn't go through, write to us with the transaction reference and we'll refund the extra amount in full.",
      ],
    },
    {
      id: "how-paid",
      title: "How refunds are paid",
      paras: [
        `Approved refunds go back to the original payment method (card, UPI or bank account) within ${business.refundDays}. Your bank may take a little longer to show it.`,
      ],
    },
    {
      id: "ask",
      title: "How to ask for a refund",
      paras: [`Email ${mail} from the address you registered with. Include your name and the transaction reference. We reply ${business.replyTime}.`],
    },
  ],
};

export const shipping: Policy = {
  id: "shipping",
  path: "/shipping",
  file: "shipping.html",
  nav: "Delivery",
  title: "Shipping & Delivery Policy",
  description: `${event.name} is an in-person event: how your registration is delivered and confirmed. Nothing is shipped.`,
  intro: `${event.name} is an in-person event, so there's nothing to ship. Here's how your registration is delivered.`,
  sections: [
    {
      id: "receive",
      title: "What you receive",
      paras: ["When your payment succeeds, your registration is confirmed on screen and by email. That confirmation is your entry to the event."],
    },
    {
      id: "timeline",
      title: "When you receive it",
      paras: [
        `The confirmation email is sent straight away, usually within a few minutes. If it hasn't arrived within 24 hours, check your spam folder, then write to ${mail}.`,
      ],
    },
    {
      id: "where",
      title: "Where the event takes place",
      paras: [`${event.location.format} in ${event.location.hub}, on ${event.dateLabel}. The venue will be announced on this website.`],
    },
    {
      id: "goods",
      title: "Physical goods",
      paras: ["We don't ship physical products. Anything handed out at the event is given to you on-site."],
    },
  ],
};

export const contact: Policy = {
  id: "contact",
  path: "/contact",
  file: "contact.html",
  nav: "Contact",
  title: "Contact us",
  description: `Contact ${org}, the organiser of ${event.name}: email, phone and registered address for registration, payments and refunds.`,
  intro: `${event.name} is organised by ${org}. For anything about registration, payments or refunds, get in touch. We reply ${business.replyTime}.`,
  sections: [
    {
      id: "topics",
      title: "What to write about",
      items: [
        "Registration and payments: include your name and, if you've paid, the transaction reference.",
        "Refunds: see the [Cancellation & Refund Policy](/refunds) first.",
        "Sponsoring the event: see [Sponsor Yugma](/sponsor).",
        "Reporting a code of conduct concern: see [how to report](/code-of-conduct#report).",
      ],
    },
  ],
};

/** Order used in navigation and the footer. */
export const policies: Policy[] = [terms, privacy, refunds, shipping, contact];

export const policyByPath = (path: string) => policies.find((p) => p.path === path);

/** `tel:` link for the support phone ("+91 70001 71007" → "tel:+917000171007"). */
export const phoneHref = (phone = business.phone) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Contact details as label/value pairs. A missing phone reads "To be added"; the address row is optional. */
export const contactDetails = (): { label: string; value: string; href?: string; missing?: boolean }[] => [
  { label: "Organiser", value: org },
  { label: "Email", value: event.contactEmail, href: `mailto:${event.contactEmail}` },
  ...(event.altContactEmail ? [{ label: "Alternative email", value: event.altContactEmail, href: `mailto:${event.altContactEmail}` }] : []),
  business.phone ? { label: "Phone", value: business.phone, href: phoneHref() } : { label: "Phone", value: "To be added", missing: true },
  ...(business.address ? [{ label: "Registered office", value: business.address }] : []),
];

/** Splits text with [label](href) links into plain and link parts. */
export function linkParts(text: string): ({ text: string } | { text: string; href: string })[] {
  const out: ({ text: string } | { text: string; href: string })[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1], href: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
