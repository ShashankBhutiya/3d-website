import { useEffect, useRef, useState } from "react";
import { sealed } from "../content/event";
import { prefersReducedMotion } from "../hooks";

/*
 * Building blocks for content the organisers are keeping secret until the reveal.
 * Each design passes its class prefix (`p`) and styles `${p}-cipher`, `${p}-redacted`
 * and `${p}-seal` in its own visual language.
 */

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@*";
const scramble = (n: number) => Array.from({ length: n }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join("");

/** Ciphertext that keeps re-scrambling and never resolves. */
export function Cipher({ p, length = 18, className = "" }: { p: string; length?: number; className?: string }) {
  const [text, setText] = useState(() => scramble(length));
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = window.setInterval(() => setText(scramble(length)), 140);
    return () => window.clearInterval(id);
  }, [length]);
  return (
    <span className={`${p}-cipher ${className}`} aria-hidden>
      {text}
    </span>
  );
}

/** Decorative redaction bars (widths only — they say nothing about how much is hidden). */
export function Redacted({ p, widths }: { p: string; widths: number[] }) {
  return (
    <span className={`${p}-redacted`} aria-hidden>
      {widths.map((w, i) => (
        <i key={i} style={{ width: `${w}%` }} />
      ))}
    </span>
  );
}

/** The reason, stated once and the same everywhere. */
export function SealStamp({ p }: { p: string }) {
  return (
    <p className={`${p}-seal`}>
      <span className={`${p}-seal__dot`} aria-hidden />
      <span>{sealed.why}</span>
    </p>
  );
}

/** Cycles a highlight index while an element is on screen — a scan that never decodes. */
export function useScanWhileVisible<T extends HTMLElement>(count: number, set: (i: number) => void, enabled = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!enabled || !ref.current || prefersReducedMotion()) return;
    let timer = 0;
    let i = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (!e.isIntersecting) return set(-1);
      timer = window.setInterval(() => set(i++ % count), 1400);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
      set(-1);
    };
  }, [count, set, enabled]);
  return ref;
}
