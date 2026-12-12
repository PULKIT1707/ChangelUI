"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { StarIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Avatar } from "./avatar";

export interface SocialProofPerson {
  name: string;
  src?: string;
}

export interface SocialProofProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "prefix"> {
  /** Faces to show; only the first `max` are drawn. */
  people: SocialProofPerson[];
  /** Avatars drawn before the "+N". Default 5. */
  max?: number;
  /** The headline number, e.g. 12400. */
  count?: number;
  /** Text after the number. Default "people already use it". */
  label?: React.ReactNode;
  /** Text before the number, e.g. "Loved by". */
  prefix?: React.ReactNode;
  /** Adds a "+" after the number (12,400+). Default true. */
  plus?: boolean;
  /** Formats as 12.4K instead of 12,400. Default false. */
  compact?: boolean;
  /** Average rating from 0 to 5; shows stars when set. */
  rating?: number;
  /** Shown after the stars, e.g. "from 2,100 reviews". */
  ratingLabel?: React.ReactNode;
  /** Default "md". */
  size?: "sm" | "md";
  /** Default "en-US". */
  locale?: string;
}

function Stars({ rating, size }: { rating: number; size: "sm" | "md" }) {
  const clamped = Math.max(0, Math.min(5, rating));
  const star = size === "sm" ? "size-3.5" : "size-4";
  return (
    <span
      role="img"
      aria-label={`Rated ${clamped.toFixed(1)} out of 5`}
      className={cn(blockReset, "relative inline-flex")}
    >
      <span aria-hidden="true" className={cn(blockReset, "flex text-pui-muted-foreground/35")}>
        {[0, 1, 2, 3, 4].map((i) => (
          <StarIcon key={i} className={star} fill="currentColor" stroke="none" />
        ))}
      </span>
      <span
        aria-hidden="true"
        style={{ width: `${(clamped / 5) * 100}%` }}
        className={cn(blockReset, "absolute inset-y-0 start-0 flex overflow-hidden text-pui-warning")}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <StarIcon key={i} className={cn(star, "shrink-0")} fill="currentColor" stroke="none" />
        ))}
      </span>
    </span>
  );
}

/**
 * The "Join 12,400+ teams" strip under a sign-up button: overlapping faces with a "+N" bubble, a
 * clear number and an optional star rating with partial stars. Faces pop in one after another,
 * and screen readers hear one sentence instead of a list of names.
 */
export const SocialProof = React.forwardRef<HTMLDivElement, SocialProofProps>(function SocialProof(
  {
    people,
    max = 5,
    count,
    label = "people already use it",
    prefix,
    plus = true,
    compact = false,
    rating,
    ratingLabel,
    size = "md",
    locale = "en-US",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const shown = people.slice(0, max);
  const total = count ?? people.length;
  const extra = Math.max(0, total - shown.length);
  const number = new Intl.NumberFormat(locale, compact ? { notation: "compact", maximumFractionDigits: 1 } : {}).format(
    total,
  );
  const avatarSize = size === "sm" ? "sm" : "md";

  return (
    <div
      ref={ref}
      data-size={size}
      {...props}
      className={cn(blockReset, "inline-flex flex-wrap items-center gap-x-3 gap-y-2 text-pui-foreground", className)}
    >
      <ul aria-hidden="true" className={cn(listReset, "flex items-center")}>
        {shown.map((person, i) => (
          <motion.li
            key={`${person.name}-${i}`}
            initial={reduced ? false : { opacity: 0, scale: 0.6, x: -6 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ ...springs.bouncy, delay: reduced ? 0 : i * 0.06 }}
            style={{ zIndex: shown.length - i }}
            className={cn(blockReset, "relative rounded-pui-full ring-2 ring-pui-background not-first:-ms-2.5")}
          >
            <Avatar size={avatarSize} src={person.src} name={person.name} />
          </motion.li>
        ))}
        {extra > 0 ? (
          <motion.li
            initial={reduced ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...springs.bouncy, delay: reduced ? 0 : shown.length * 0.06 }}
            className={cn(
              blockReset,
              "relative -ms-2.5 grid place-items-center rounded-pui-full bg-pui-muted font-semibold text-pui-foreground ring-2 ring-pui-background",
              size === "sm" ? "size-8 text-[10px]" : "size-10 text-xs",
            )}
          >
            +{new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 0 }).format(extra)}
          </motion.li>
        ) : null}
      </ul>
      <div className={cn(blockReset, "flex flex-col gap-0.5")}>
        {rating !== undefined ? (
          <div className={cn(blockReset, "flex items-center gap-1.5")}>
            <Stars rating={rating} size={size} />
            <span className={cn(blockReset, "text-xs font-semibold tabular-nums")}>{rating.toFixed(1)}</span>
            {ratingLabel ? (
              <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{ratingLabel}</span>
            ) : null}
          </div>
        ) : null}
        <p className={cn(blockReset, size === "sm" ? "text-xs" : "text-sm", "text-pui-muted-foreground")}>
          {prefix ? <>{prefix} </> : null}
          <strong className={cn(blockReset, "font-semibold text-pui-foreground tabular-nums")}>
            {number}
            {plus ? "+" : ""}
          </strong>{" "}
          {label}
        </p>
      </div>
    </div>
  );
});
