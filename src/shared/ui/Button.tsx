import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router";
import "./button.css";

type Variant = "primary" | "secondary";
type Size = "md" | "sm";

type CommonProps = {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  loading?: boolean;
  className?: string;
  children: ReactNode;
};

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined; href?: undefined };
type AnchorProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; to?: undefined };
type LinkButtonProps = CommonProps & Omit<LinkProps, "className" | "children"> & { to: string; href?: undefined };

export type ButtonLinkProps = ButtonProps | AnchorProps | LinkButtonProps;

const ArrowIcon = (
  <svg viewBox="0 0 20 12" width="18" height="11" aria-hidden="true" focusable="false">
    <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

/**
 * The shared launch-key button: label on the left, arrow (or spinner while loading) in its own
 * slanted right-hand cell. Use `to` for router links, `href` for plain links, or neither for a
 * real <button>. Icon-only buttons and text links are not this component.
 */
export function Button(props: ButtonLinkProps) {
  const { variant = "primary", size = "md", block = false, loading = false, className, children, ...rest } = props as CommonProps &
    Record<string, unknown>;
  const cls = [
    "lk",
    `lk--${variant}`,
    size === "sm" ? "lk--sm" : "",
    block ? "lk--block" : "",
    loading ? "is-loading" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span className="lk__frame" aria-hidden="true" />
      <span className="lk__label">
        <span className="lk__text">{children}</span>
      </span>
      <span className="lk__cell" aria-hidden="true">
        <span className="lk__arrows">
          <span className="lk__arrow lk__arrow--out">{ArrowIcon}</span>
          <span className="lk__arrow lk__arrow--in">{ArrowIcon}</span>
        </span>
        <span className="lk__spinner" />
      </span>
    </>
  );

  if (typeof rest.to === "string") {
    const { to, ...linkRest } = rest;
    return (
      <Link to={to} {...(linkRest as Omit<LinkProps, "to" | "className" | "children">)} className={cls}>
        {content}
      </Link>
    );
  }
  if (typeof rest.href === "string") {
    const { href, ...anchorRest } = rest;
    return (
      <a href={href} {...(anchorRest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={cls}>
        {content}
      </a>
    );
  }
  return (
    <button {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={cls}>
      {content}
    </button>
  );
}
