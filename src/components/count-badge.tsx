"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CountBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The number to show. 0 hides the badge unless `showZero`. */
  count?: number;
  /** Larger counts show as "99+". Default 99. */
  max?: number;
  /** A plain dot instead of a number (e.g. "something new"). */
  dot?: boolean;
  /** Keep the badge at 0. Default false. */
  showZero?: boolean;
  /** Default "danger". */
  tone?: Tone;
  /** Corner to sit on when wrapping an element. Default "top-end". */
  placement?: "top-end" | "top-start" | "bottom-end" | "bottom-start";
  /** "circle" pulls the badge inward for round anchors such as avatars. Default "rectangle". */
  overlap?: "rectangle" | "circle";
  /**
   * Screen reader text. Default n => `${n} unread`, or "New" for a dot. Also add the count to the
   * wrapped button's own label so it is read when the button is focused.
   */
  label?: (count: number) => string;
}

const corner = {
  rectangle: {
    "top-end": "top-0 right-0 translate-x-1/2 -translate-y-1/2",
    "top-start": "top-0 left-0 -translate-x-1/2 -translate-y-1/2",
    "bottom-end": "right-0 bottom-0 translate-x-1/2 translate-y-1/2",
    "bottom-start": "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
  },
  circle: {
    "top-end": "top-[14%] right-[14%] translate-x-1/2 -translate-y-1/2",
    "top-start": "top-[14%] left-[14%] -translate-x-1/2 -translate-y-1/2",
    "bottom-end": "right-[14%] bottom-[14%] translate-x-1/2 translate-y-1/2",
    "bottom-start": "bottom-[14%] left-[14%] -translate-x-1/2 translate-y-1/2",
  },
} as const;

const defaultLabel = (n: number) => `${n} unread`;

/**
 * The red count on a bell, inbox or avatar: wraps any element and pins a badge to its corner with a
 * ring that separates it from the icon, caps at "99+", hides at zero, can be a simple dot, and
 * bumps when the number goes up so new activity gets noticed.
 */
export const CountBadge = React.forwardRef<HTMLSpanElement, CountBadgeProps>(function CountBadge(
  {
    count = 0,
    max = 99,
    dot = false,
    showZero = false,
    tone = "danger",
    placement = "top-end",
    overlap = "rectangle",
    label = defaultLabel,
    children,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [prev, setPrev] = React.useState(count);
  const [up, setUp] = React.useState(true);
  if (count !== prev) {
    setUp(count > prev);
    setPrev(count);
  }
  const visible = dot || count > 0 || showZero;
  const shown = count > max ? `${max}+` : String(count);
  const anchored = children !== undefined && children !== null;

  const badge = (
    <AnimatePresence initial={false}>
      {visible ? (
        <motion.span
          key="badge"
          aria-hidden="true"
          initial={{ scale: reduced ? 1 : 0, opacity: reduced ? 0 : 1 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: reduced ? 1 : 0, opacity: 0 }}
          transition={reduced ? { duration: 0 } : springs.bouncy}
          data-count={dot ? undefined : shown}
          className={cn(
            blockReset,
            toneClasses[tone],
            "pointer-events-none inline-flex items-center justify-center rounded-pui-full bg-(--pui-tone) text-(--pui-tone-fg) font-semibold leading-none tabular-nums shadow-[0_0_0_2px_var(--pui-background)]",
            dot ? "size-2.5" : "h-[18px] min-w-[18px] px-[5px] text-[11px]",
            anchored && "absolute",
            anchored && corner[overlap][placement],
          )}
        >
          {dot ? null : (
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={shown}
                initial={reduced ? false : { y: up ? 8 : -8, opacity: 0, scale: up ? 1.4 : 1 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { y: up ? -8 : 8, opacity: 0 }}
                transition={springs.snappy}
                className={cn(blockReset, "inline-block")}
              >
                {shown}
              </motion.span>
            </AnimatePresence>
          )}
        </motion.span>
      ) : null}
    </AnimatePresence>
  );

  return (
    <span
      ref={ref}
      data-tone={tone}
      {...props}
      className={cn(blockReset, anchored ? "relative inline-flex shrink-0" : "inline-flex", className)}
    >
      {children}
      {badge}
      {visible ? <span className={cn(blockReset, "sr-only")}>{dot ? "New" : label(count)}</span> : null}
    </span>
  );
});
