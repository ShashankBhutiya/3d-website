/**
 * Registration contract shared by the browser (every design) and the
 * server handler. Validation lives here once, so the client and the API can
 * never disagree about what a valid registration is.
 */
import { tracks } from "../content/event";

export const ROLE_OPTIONS = [
  { value: "developer", label: "Developer" },
  { value: "designer", label: "Designer" },
  { value: "data-ai", label: "Data / AI" },
  { value: "product", label: "Product" },
  { value: "student", label: "Student" },
  { value: "other", label: "Other" },
] as const;

export const TEAM_OPTIONS = [
  { value: "have-team", label: "I have a team" },
  { value: "need-team", label: "Find me a team" },
  { value: "solo", label: "Going solo" },
] as const;

export const EXPERIENCE_OPTIONS = [
  { value: "first", label: "First hackathon" },
  { value: "some", label: "1–3 hackathons" },
  { value: "veteran", label: "4 or more" },
] as const;

/** Problem statements aren't announced yet; forms skip the track question while this is empty. */
export const TRACK_OPTIONS = tracks.map((t) => ({ value: t.id, label: t.name }));
export const ASK_TRACK = TRACK_OPTIONS.length > 0;

export interface RegistrationInput {
  fullName: string;
  email: string;
  city: string;
  role: string;
  track: string;
  teamStatus: string;
  teamName: string;
  experience: string;
  portfolio: string;
  acceptCoc: boolean;
}

export type RegistrationField = keyof RegistrationInput;
export type RegistrationErrors = Partial<Record<RegistrationField, string>>;

export interface RegistrationRecord extends RegistrationInput {
  id: string;
  createdAt: string;
}

export const emptyRegistration: RegistrationInput = {
  fullName: "",
  email: "",
  city: "",
  role: "",
  track: "",
  teamStatus: "",
  teamName: "",
  experience: "",
  portfolio: "",
  acceptCoc: false,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/i;

const oneOf = (options: readonly { value: string }[], v: string) => options.some((o) => o.value === v);

/** Trims strings and coerces types so both sides validate the same shape. */
export function normalizeRegistration(raw: Partial<Record<RegistrationField, unknown>>): RegistrationInput {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return {
    fullName: str(raw.fullName).replace(/\s+/g, " "),
    email: str(raw.email).toLowerCase(),
    city: str(raw.city),
    role: str(raw.role),
    track: ASK_TRACK ? str(raw.track) : "",
    teamStatus: str(raw.teamStatus),
    teamName: str(raw.teamName),
    experience: str(raw.experience),
    portfolio: str(raw.portfolio),
    acceptCoc: raw.acceptCoc === true,
  };
}

export function validateRegistration(input: RegistrationInput): RegistrationErrors {
  const errors: RegistrationErrors = {};

  if (input.fullName.length < 2) errors.fullName = "Enter your full name.";
  else if (input.fullName.length > 80) errors.fullName = "Use 80 characters or fewer.";

  if (!EMAIL_RE.test(input.email)) errors.email = "Enter a valid email, like name@domain.com.";

  if (input.city.length < 2) errors.city = "Enter the city you're coming from.";

  if (!oneOf(ROLE_OPTIONS, input.role)) errors.role = "Choose the role that fits you best.";
  if (ASK_TRACK && !oneOf(TRACK_OPTIONS, input.track)) errors.track = "Pick the track you want to compete in.";
  if (!oneOf(TEAM_OPTIONS, input.teamStatus)) errors.teamStatus = "Tell us how you're joining.";
  if (input.teamStatus === "have-team" && input.teamName.length < 2) errors.teamName = "Add your team's name.";
  if (!oneOf(EXPERIENCE_OPTIONS, input.experience)) errors.experience = "Choose your hackathon experience.";

  if (input.portfolio && !URL_RE.test(input.portfolio)) errors.portfolio = "Enter a full link, like github.com/you.";

  if (!input.acceptCoc) errors.acceptCoc = "Accept the code of conduct to register.";

  return errors;
}

export const hasErrors = (e: RegistrationErrors) => Object.keys(e).length > 0;
