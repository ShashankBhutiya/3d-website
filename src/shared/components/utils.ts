import { prefersReducedMotion } from "../hooks";

/** Smooth-scrolls to a section and moves focus there for keyboard users. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  // Native smooth scrolling can stop short when reveals or pins shift the layout mid-flight: land precisely.
  window.setTimeout(() => {
    if (Math.abs(el.getBoundingClientRect().top) > 4) el.scrollIntoView({ behavior: "auto", block: "start" });
  }, 1100);
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}

export const initials = (name: string) =>
  name
    .replace(/^Dr\.\s*/, "")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

export const formatNumber = (n: number) => n.toLocaleString("en-US");
