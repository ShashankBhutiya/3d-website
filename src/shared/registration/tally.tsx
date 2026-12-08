import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { event } from "../content/event";
import "./tally.css";

/*
 * Registration via Tally, embedded inline in each design's Register section.
 * Register buttons elsewhere scroll (or navigate) to that section via startRegistration().
 * Tally's embed posts "Tally.FormSubmitted" to the parent window, which flips the
 * shared `submitted` flag so each design can celebrate (the city lights up).
 */

const TALLY_EMBED_JS = "https://tally.so/widgets/embed.js";
const ID_RE = /tally\.so\/(?:r|embed|forms)\/([A-Za-z0-9]+)/;
/** The form id in a Tally share/embed link, or null for an empty or unrecognised link. */
export const tallyIdFrom = (url: string) => url.match(ID_RE)?.[1] ?? null;
export const TALLY_ID = tallyIdFrom(event.registration.tallyUrl);
export const TALLY_SHARE_URL = TALLY_ID ? `https://tally.so/r/${TALLY_ID}` : null;
const EMBED_URL = TALLY_ID ? `https://tally.so/embed/${TALLY_ID}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1` : null;

declare global {
  interface Window {
    Tally?: { loadEmbeds: () => void };
  }
}

/** "tally" = form ready · "soon" = Tally chosen but no link yet · "built-in" = the site's own form. */
export const registrationMode: "tally" | "soon" | "built-in" = event.registration.provider === "built-in" ? "built-in" : TALLY_ID ? "tally" : "soon";

type State = { submitted: boolean };
let state: State = { submitted: false };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useRegistrationState() {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/** What every Register button calls: show the Register section, where the form is embedded. */
export function startRegistration(showSection: () => void) {
  showSection();
}

/** The registration form, inline. Tally's embed script sizes it to its content; without it, a fixed height. */
export function TallyEmbed() {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!EMBED_URL) return;
    const load = () => {
      if (window.Tally) window.Tally.loadEmbeds();
      else if (frame.current && !frame.current.src) frame.current.src = EMBED_URL;
    };
    if (window.Tally) {
      load();
      return;
    }
    let script = document.querySelector<HTMLScriptElement>(`script[src="${TALLY_EMBED_JS}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = TALLY_EMBED_JS;
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener("load", load);
    script.addEventListener("error", load);
    // If the script never answers, show the form anyway.
    const t = window.setTimeout(load, 4000);
    return () => {
      script.removeEventListener("load", load);
      script.removeEventListener("error", load);
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    let t = 0;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://tally.so" || typeof e.data !== "string" || !e.data.includes("Tally.FormSubmitted")) return;
      // Only this form counts: other Tally forms (the /travel sign-up) aren't registrations.
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      // Let them see Tally's own thank-you screen for a moment, then celebrate.
      t = window.setTimeout(() => set({ submitted: true }), 2500);
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(t);
    };
  }, []);

  if (!EMBED_URL) return null;
  return (
    <div className="tally-embed">
      <div className="tally-embed__card">
        <iframe ref={frame} data-tally-src={EMBED_URL} loading="lazy" width="100%" height="640" title={`${event.name} registration form`} />
      </div>
      <p className="tally-embed__alt">
        Trouble with the form?{" "}
        <a href={TALLY_SHARE_URL!} target="_blank" rel="noopener noreferrer">
          Open it in a new tab
        </a>
      </p>
    </div>
  );
}

/**
 * The Register section's panel when Tally is the provider. Each design passes its class
 * prefix and its own button/link classes; the copy and the logic are shared.
 */
export function TallyPanel({ p, doneTitle, children }: { p: string; /** Unused since the form is embedded inline. */ buttonClass?: string; linkClass?: string; doneTitle?: string; children?: ReactNode }) {
  const { submitted } = useRegistrationState();
  if (submitted) {
    return (
      <div className={`${p}-tally ${p}-tally--done`} role="status" aria-live="polite">
        <p className={`${p}-tally__kicker`}>Registered</p>
        <h3 className={`${p}-tally__title`}>{doneTitle ?? "You're in."}</h3>
        <p className={`${p}-tally__body`}>
          We've received your registration for {event.name}. Questions? Write to <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>.
        </p>
        {event.community.href && (
          <p className={`${p}-tally__body`}>
            For updates, join the{" "}
            <a href={event.community.href} target="_blank" rel="noopener noreferrer">
              {event.community.label}
            </a>
            .
          </p>
        )}
        {children}
      </div>
    );
  }
  if (registrationMode === "soon") {
    return (
      <div className={`${p}-tally`}>
        <p className={`${p}-tally__kicker`}>Registration</p>
        <h3 className={`${p}-tally__title`}>Opens shortly</h3>
        <p className={`${p}-tally__body`}>
          The registration form goes live shortly. {event.fee.label} entry is {event.fee.amount} {event.fee.per}; registration closes on {event.registrationDeadline}.
        </p>
        <p className={`${p}-tally__body`}>
          Want a heads-up? Write to <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>.
        </p>
      </div>
    );
  }
  return (
    <div className={`${p}-tally`}>
      <p className={`${p}-tally__kicker`}>Registration is open</p>
      <h3 className={`${p}-tally__title`}>Fill in the form below</h3>
      <p className={`${p}-tally__body`}>
        {event.fee.label} entry: {event.fee.amount} {event.fee.per}. Teams of {event.team.min} to {event.team.max}; solo builders welcome. Closes {event.registrationDeadline}.
      </p>
      <TallyEmbed />
    </div>
  );
}
