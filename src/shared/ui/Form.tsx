import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import "./form.css";

/* Shared form pieces: notched fields, chips (real radios/checkboxes), checkboxes, groups and a
   progress bar. Colours and fonts come from the site's dark + cyan launch-key palette. */

export type FieldError = string | undefined;

/** On phones, keep the focused field and its error (inside the same .fm-field) above the keyboard. */
let viewportBound = false;
function keepFieldInView(target: EventTarget | null) {
  if (typeof window === "undefined" || !window.matchMedia("(max-width: 639.98px)").matches) return;
  if (!viewportBound && window.visualViewport) {
    viewportBound = true;
    window.visualViewport.addEventListener("resize", () => {
      const active = document.activeElement;
      if (active instanceof HTMLElement) keepFieldInView(active);
    });
  }
  const field = target instanceof HTMLElement ? target.closest<HTMLElement>(".fm-field") : null;
  if (!field) return;
  const reveal = () => field.scrollIntoView({ block: "center", inline: "nearest" });
  // Now, then after React has shown the error and the phone keyboard has settled.
  reveal();
  requestAnimationFrame(reveal);
  window.setTimeout(reveal, 250);
}

const cx = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(" ");
const slug = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "-");
const describedBy = (id: string, hint: ReactNode, error: FieldError) => {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
};

type ShellProps = {
  id: string;
  label: ReactNode;
  error?: FieldError;
  hint?: ReactNode;
  optional?: boolean;
  full?: boolean;
  className?: string;
  children: ReactNode;
};

function FieldShell({ id, label, error, hint, optional, full, className, children }: ShellProps) {
  return (
    <div className={cx("fm-field", full && "fm-field--full", error && "is-invalid", className)}>
      <label className="fm-label" htmlFor={id}>
        {label}
        {optional && <span className="fm-optional">Optional</span>}
      </label>
      {children}
      {hint && (
        <p className="fm-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="fm-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className"> &
  Omit<ShellProps, "children">;

export function TextField({ id, label, error, hint, optional, full, className, type = "text", ...rest }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} full={full} className={className}>
      <div className={cx("fm-control", error && "is-invalid")}>
        <div className="fm-control__inner">
          <input
            {...rest}
            id={id}
            className="fm-input"
            type={type}
            onFocus={(e) => keepFieldInView(e.currentTarget)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(id, hint, error)}
          />
        </div>
      </div>
    </FieldShell>
  );
}

export type TextAreaFieldProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "className"> &
  Omit<ShellProps, "children">;

export function TextAreaField({ id, label, error, hint, optional, full, className, ...rest }: TextAreaFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} full={full} className={className}>
      <div className={cx("fm-control", "fm-control--area", error && "is-invalid")}>
        <div className="fm-control__inner">
          <textarea
            {...rest}
            id={id}
            className="fm-input fm-input--area"
            onFocus={(e) => keepFieldInView(e.currentTarget)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(id, hint, error)}
          />
        </div>
      </div>
    </FieldShell>
  );
}

export type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "className"> &
  Omit<ShellProps, "children">;

export function SelectField({ id, label, error, hint, optional, full, className, children, ...rest }: SelectFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} full={full} className={className}>
      <div className={cx("fm-control", "fm-control--select", error && "is-invalid")}>
        <div className="fm-control__inner">
          <select
            {...rest}
            id={id}
            className="fm-input fm-select"
            onFocus={(e) => keepFieldInView(e.currentTarget)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(id, hint, error)}
          >
            {children}
          </select>
        </div>
      </div>
    </FieldShell>
  );
}

export type ChipOption = string | { value: string; label: ReactNode };

type ChipGroupProps = {
  id: string;
  name: string;
  label: ReactNode;
  options: readonly ChipOption[];
  value: string | readonly string[];
  onChange: (next: string | string[]) => void;
  multiple?: boolean;
  /** Most options a person may pick when `multiple` is on. */
  max?: number;
  error?: FieldError;
  hint?: ReactNode;
  optional?: boolean;
  full?: boolean;
  className?: string;
  onBlur?: () => void;
};

/** A group of chip options built on real radio inputs (single) or checkboxes (multiple). */
export function ChipGroup({
  id,
  name,
  label,
  options,
  value,
  onChange,
  multiple = false,
  max,
  error,
  hint,
  optional,
  full = true,
  className,
  onBlur,
}: ChipGroupProps) {
  const chosen = Array.isArray(value) ? (value as readonly string[]) : [];
  const atMax = multiple && typeof max === "number" && chosen.length >= max;
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <fieldset
      className={cx("fm-field", "fm-chipgroup", full && "fm-field--full", error && "is-invalid", className)}
      aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.();
      }}
    >
      <legend className="fm-label">
        {label}
        {optional && <span className="fm-optional">Optional</span>}
      </legend>
      <div className="fm-chips">
        {options.map((option, index) => {
          const o = typeof option === "string" ? { value: option, label: option } : option;
          const checked = multiple ? chosen.includes(o.value) : value === o.value;
          const disabled = !checked && atMax;
          return (
            <label key={o.value} className={cx("fm-chip", checked && "is-checked", disabled && "is-disabled")}>
              <input
                id={`${id}-${slug(o.value)}-${index}`}
                className="fm-chip__input"
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={o.value}
                checked={checked}
                disabled={disabled}
                aria-invalid={error ? true : undefined}
                onFocus={(e) => keepFieldInView(e.currentTarget)}
                onChange={() => {
                  if (!multiple) return onChange(o.value);
                  onChange(checked ? chosen.filter((item) => item !== o.value) : [...chosen, o.value]);
                }}
              />
              <span className="fm-chip__body">
                <span className="fm-chip__fill">
                  <span className="fm-chip__text">{o.label}</span>
                  <svg className="fm-chip__check" viewBox="0 0 14 11" width="13" height="10" aria-hidden="true" focusable="false">
                    <path d="M1 5.6 5 9.5 13 1.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                  </svg>
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {hint && (
        <p className="fm-hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="fm-error" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

type CheckboxProps = {
  id: string;
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  error?: FieldError;
  onBlur?: () => void;
  full?: boolean;
  className?: string;
};

export function Checkbox({ id, name, checked, onChange, children, error, onBlur, full, className }: CheckboxProps) {
  return (
    <div className={cx("fm-field", "fm-checkfield", full && "fm-field--full", error && "is-invalid", className)}>
      <label className="fm-check" htmlFor={id}>
        <input
          id={id}
          name={name}
          className="fm-check__input"
          type="checkbox"
          checked={checked}
          onFocus={(e) => keepFieldInView(e.currentTarget)}
          onChange={(e) => onChange(e.target.checked)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <span className="fm-check__box" aria-hidden="true">
          <svg viewBox="0 0 14 11" width="12" height="10" focusable="false">
            <path d="M1 5.6 5 9.5 13 1.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
          </svg>
        </span>
        <span className="fm-check__label">{children}</span>
      </label>
      {error && (
        <p className="fm-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

/** One titled group of fields on the shared two-column grid. */
export function FormGroup({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("fm-group", className)}>
      {title ? <h4 className="fm-group__title">{title}</h4> : <span className="fm-group__rule" aria-hidden="true" />}
      <div className="fm-grid">{children}</div>
    </section>
  );
}

export function FormGroups({ children }: { children: ReactNode }) {
  return <div className="fm-groups">{children}</div>;
}

type FormProgressProps = {
  steps: readonly string[];
  current: number;
  label: string;
  /** Optional panel title. When set, the step name sits beside the step count. */
  title?: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
};

/** Progress bar with the step name: "About you", "2 of 4", and the bar itself. */
export function FormProgress({ steps, current, label, title, headingRef }: FormProgressProps) {
  const total = steps.length;
  const pct = Math.round(((current + 1) / total) * 100);
  return (
    <div className="fm-progress">
      {title ? (
        <h3 className="fm-progress__title" tabIndex={-1} ref={headingRef}>
          {title}
        </h3>
      ) : null}
      <div className="fm-progress__meta">
        {title ? (
          <span className="fm-progress__name">{steps[current]}</span>
        ) : (
          <h3 className="fm-progress__name" tabIndex={-1} ref={headingRef}>
            {steps[current]}
          </h3>
        )}
        <span className="fm-progress__count">
          Step {current + 1} of {total}
        </span>
      </div>
      <div
        className="fm-progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current + 1}
        aria-valuetext={`Step ${current + 1} of ${total}: ${steps[current]}`}
      >
        <span className="fm-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
