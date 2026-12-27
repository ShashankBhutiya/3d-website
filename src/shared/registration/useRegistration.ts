import { useCallback, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  emptyRegistration,
  hasErrors,
  normalizeRegistration,
  validateRegistration,
  type RegistrationErrors,
  type RegistrationField,
  type RegistrationInput,
} from "./schema";
import { RegistrationApiError, submitRegistration, type RegistrationSuccess } from "./api";

export type RegistrationStatus = "idle" | "submitting" | "success" | "error";

/**
 * Form state + submission, shared by every design version.
 * Versions only render UI; they never re-implement validation or networking.
 */
export function useRegistration() {
  const [values, setValues] = useState<RegistrationInput>(emptyRegistration);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [status, setStatus] = useState<RegistrationStatus>("idle");
  const [result, setResult] = useState<RegistrationSuccess | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const touched = useRef<Partial<Record<RegistrationField, boolean>>>({});
  const valuesRef = useRef(values);
  valuesRef.current = values;

  const revalidate = useCallback((field: RegistrationField, next: RegistrationInput) => {
    const all = validateRegistration(normalizeRegistration(next));
    setErrors((prev) => {
      if (prev[field] === all[field]) return prev;
      const copy = { ...prev };
      if (all[field]) copy[field] = all[field];
      else delete copy[field];
      return copy;
    });
  }, []);

  const setField = useCallback(
    <K extends RegistrationField>(field: K, value: RegistrationInput[K]) => {
      const next = { ...valuesRef.current, [field]: value };
      setValues(next);
      if (touched.current[field]) revalidate(field, next);
    },
    [revalidate],
  );

  const blurField = useCallback(
    (field: RegistrationField) => {
      touched.current[field] = true;
      revalidate(field, valuesRef.current);
    },
    [revalidate],
  );

  const handleSubmit = useCallback(async (e?: FormEvent) => {
    e?.preventDefault();
    const normalized = normalizeRegistration(valuesRef.current);
    const found = validateRegistration(normalized);
    setErrors(found);
    setServerError(null);
    (Object.keys(normalized) as RegistrationField[]).forEach((k) => (touched.current[k] = true));
    if (hasErrors(found)) {
      setStatus("error");
      const first = Object.keys(found)[0];
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("submitting");
    try {
      const res = await submitRegistration(normalized);
      setResult(res);
      setStatus("success");
    } catch (err) {
      const apiErr = err instanceof RegistrationApiError ? err : null;
      setErrors(apiErr?.fieldErrors ?? {});
      setServerError(apiErr?.message ?? "Registration failed. Try again in a moment.");
      setStatus("error");
    }
  }, []);

  /** Validate a subset of fields (multi-step forms). Returns true when they're all valid. */
  const validateFields = useCallback((fields: RegistrationField[]) => {
    const all = validateRegistration(normalizeRegistration(valuesRef.current));
    fields.forEach((f) => (touched.current[f] = true));
    setErrors((prev) => {
      const next = { ...prev };
      fields.forEach((f) => {
        if (all[f]) next[f] = all[f];
        else delete next[f];
      });
      return next;
    });
    const firstBad = fields.find((f) => all[f]);
    if (firstBad) document.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
    return !firstBad;
  }, []);

  const reset = useCallback(() => {
    setValues(emptyRegistration);
    setErrors({});
    touched.current = {};
    setStatus("idle");
    setResult(null);
    setServerError(null);
  }, []);

  /** Spread onto text inputs / selects. */
  const field = (name: Exclude<RegistrationField, "acceptCoc">) => ({
    name,
    id: `reg-${name}`,
    value: values[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setField(name, e.target.value),
    onBlur: () => blurField(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `reg-${name}-error` : undefined,
  });

  /** Spread onto checkboxes. */
  const checkbox = (name: "acceptCoc") => ({
    name,
    id: `reg-${name}`,
    type: "checkbox" as const,
    checked: values[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      touched.current[name] = true;
      setField(name, e.target.checked);
    },
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `reg-${name}-error` : undefined,
  });

  /** For chip checkboxes: marks the field touched, then stores the flag. */
  const setChecked = useCallback(
    (name: "acceptCoc", checked: boolean) => {
      touched.current[name] = true;
      setField(name, checked as never);
    },
    [setField],
  );

  /** For custom choice chips (radio-like buttons). */
  const choose = (name: RegistrationField, value: string) => {
    touched.current[name] = true;
    setField(name, value as never);
  };

  return { values, errors, status, result, serverError, setField, handleSubmit, reset, field, checkbox, choose, setChecked, blurField, validateFields };
}

export type RegistrationController = ReturnType<typeof useRegistration>;
