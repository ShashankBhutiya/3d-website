import type { RegistrationInput, RegistrationErrors } from "./schema";

export interface RegistrationSuccess {
  id: string;
  createdAt: string;
}

export class RegistrationApiError extends Error {
  status: number;
  fieldErrors: RegistrationErrors;
  constructor(message: string, status: number, fieldErrors: RegistrationErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const ENDPOINT = (import.meta.env.VITE_REGISTRATION_ENDPOINT as string | undefined) ?? "/api/register";
const TEST_MODE = import.meta.env.VITE_FORM_TEST_MODE === "true";

/** The only client-side entry point to the registration backend. */
export async function submitRegistration(input: RegistrationInput): Promise<RegistrationSuccess> {
  if (TEST_MODE) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    console.info("[form test mode] saved registration", input);
    return { id: "YG-TEST-0001", createdAt: new Date().toISOString() };
  }
  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new RegistrationApiError("Can't reach the registration server. Check your connection and try again.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new RegistrationApiError(
      data.message ?? "Registration failed. Try again in a moment.",
      res.status,
      data.errors ?? {},
    );
  }
  return data as RegistrationSuccess;
}
