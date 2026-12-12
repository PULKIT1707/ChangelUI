"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CharCounterProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The text being counted. Emoji and accented letters count as one character each. */
  value?: string;
  /** A precomputed length; used when `value` is not given. */
  count?: number;
  /** The limit. */
  max: number;
  /** Fraction of `max` where the counter turns to a warning and shows what is left. Default 0.8. */
  warnAt?: number;
  /** "ring" (fills up, like a post composer) or "text" ("120 / 280"). Default "ring". */
  variant?: "ring" | "text";
  /** Default "md". */
  size?: "sm" | "md";
}

let segmenter: Intl.Segmenter | null | undefined;
/** Counts user-perceived characters (grapheme clusters) where the platform supports it. */
function countCharacters(text: string): number {
  if (segmenter === undefined) {
    segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  }
  if (!segmenter) return [...text].length;
  return Array.from(segmenter.segment(text)).length;
}

const ringSize = { sm: 20, md: 26 } as const;

/**
 * Shows how close a text is to its limit. The ring fills quietly at first, turns amber and shows
 * the characters left near the limit, then red with a negative number when over. Screen readers
 * hear it only at a few milestones (20 left, 10 left, at the limit, over), not on every keystroke.
 */
export const CharCounter = React.forwardRef<HTMLSpanElement, CharCounterProps>(function CharCounter(
  { value, count, max, warnAt = 0.8, variant = "ring", size = "md", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const used = value !== undefined ? countCharacters(value) : (count ?? 0);
  const left = max - used;
  const state = left < 0 ? "over" : used >= max * warnAt ? "warn" : "ok";
  const milestone = left < 0 ? "over" : left === 0 ? "limit" : left <= 10 ? "10" : left <= 20 ? "20" : "ok";
  const announcement =
    milestone === "over"
      ? `${-left} characters over the limit`
      : milestone === "limit"
        ? "Character limit reached"
        : milestone === "ok"
          ? ""
          : `${left} characters left`;
  const [spoken, setSpoken] = React.useState({ milestone, text: "" });
  if (spoken.milestone !== milestone) setSpoken({ milestone, text: announcement });

  const color =
    state === "over" ? "text-pui-danger-text" : state === "warn" ? "text-pui-warning-text" : "text-pui-muted-foreground";
  const px = ringSize[size];
  const r = px / 2 - 2.5;
  const circumference = 2 * Math.PI * r;
  const fill = Math.min(1, max > 0 ? used / max : 0);

  return (
    <span
      ref={ref}
      data-state={state}
      {...props}
      className={cn(blockReset, "inline-flex items-center gap-1.5 tabular-nums", color, className)}
    >
      <span className={cn(blockReset, "sr-only")}>
        {used} of {max} characters
      </span>
      {variant === "ring" ? (
        <span aria-hidden="true" className={cn(blockReset, "relative inline-grid place-items-center")}>
          <motion.svg
            width={px}
            height={px}
            viewBox={`0 0 ${px} ${px}`}
            animate={state === "over" && !reduced ? { scale: [1, 1.18, 1] } : { scale: 1 }}
            transition={{ duration: 0.3 }}
            className={cn(blockReset, "block -rotate-90")}
          >
            <circle cx={px / 2} cy={px / 2} r={r} fill="none" strokeWidth={2.5} className="stroke-pui-muted" />
            <motion.circle
              cx={px / 2}
              cy={px / 2}
              r={r}
              fill="none"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{ strokeDashoffset: circumference * (1 - fill) }}
              transition={reduced ? { duration: 0 } : springs.smooth}
              className={
                state === "over" ? "stroke-pui-danger" : state === "warn" ? "stroke-pui-warning" : "stroke-pui-primary"
              }
            />
          </motion.svg>
        </span>
      ) : null}
      {variant === "text" ? (
        <span aria-hidden="true" className={cn(blockReset, size === "sm" ? "text-[11px]" : "text-xs")}>
          {used} / {max}
        </span>
      ) : state !== "ok" ? (
        <span aria-hidden="true" className={cn(blockReset, "font-medium", size === "sm" ? "text-[11px]" : "text-xs")}>
          {left}
        </span>
      ) : null}
      <span aria-live="polite" className={cn(blockReset, "sr-only")}>
        {spoken.text}
      </span>
    </span>
  );
});
