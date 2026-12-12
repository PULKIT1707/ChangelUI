"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings, springs } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type StrikeSwapPlacement = "after" | "above";

export interface StrikeSwapProps extends Omit<TextBaseProps, "children"> {
  /** The old text that gets struck out, for example "$99". */
  from: React.ReactNode;
  /** The new text, for example "$49". */
  to: React.ReactNode;
  /** Put the new text after the old one, or scribbled above it. Default "after". */
  placement?: StrikeSwapPlacement;
  /** Color of the strike line. Default the danger token. */
  strikeColor?: string;
  /** Color of the new text. Default the primary text token. */
  color?: string;
  /** Seconds the strike takes to draw. Default 0.45. */
  duration?: number;
  /** Fade the old text once it is struck. Default true. */
  dimOld?: boolean;
  /** Screen reader word before the old text. Default "was". */
  oldLabel?: string;
  /** Screen reader word before the new text. Default "now". */
  newLabel?: string;
}

/**
 * Strike and swap: a hand-drawn line strikes out the old text, then the new text pops in after it
 * or scribbled above it. For price drops, renamed plans and playful headline corrections. Uses
 * real `<del>` and `<ins>` with spoken "was" and "now", so the change reads correctly.
 */
export const StrikeSwap = React.forwardRef<HTMLElement, StrikeSwapProps>(function StrikeSwap(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    from,
    to,
    placement = "after",
    strikeColor = "var(--pui-danger)",
    color = "var(--pui-primary-text)",
    duration = 0.45,
    dimOld = true,
    oldLabel = "was",
    newLabel = "now",
    className,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const shown = active || reduced;
  const d = Math.max(0.1, Number.isFinite(duration) ? duration : 0.45);
  const above = placement === "above";
  const MotionTag = motionTagMap[as];
  return (
    <MotionTag
      ref={mergedRef}
      data-state={shown ? "swapped" : "idle"}
      {...props}
      className={cn(blockReset, "relative inline-flex items-baseline", above ? "pt-[0.9em]" : "gap-[0.35em]", className)}
    >
      <del className={cn(blockReset, "relative inline-block no-underline")}>
        <span className={cn(blockReset, "sr-only")}>{oldLabel} </span>
        <motion.span
          className={cn(blockReset, "inline-block")}
          initial={false}
          animate={{ opacity: shown && dimOld ? 0.55 : 1 }}
          transition={reduced ? { duration: 0 } : { duration: 0.3, delay: delay + d }}
        >
          {from}
        </motion.span>
        <svg aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none" className={cn(blockReset, "pointer-events-none absolute -inset-x-[0.12em] top-1/2 h-[0.5em] w-[calc(100%+0.24em)] -translate-y-1/2 overflow-visible")}>
          <motion.path
            d="M2 13 C 25 9, 55 12, 98 6"
            fill="none"
            stroke={strikeColor}
            strokeWidth={3.2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: shown ? 1 : 0 }}
            transition={reduced ? { duration: 0 } : { duration: d, delay, ease: easings.out }}
          />
        </svg>
      </del>
      <ins className={cn(blockReset, "no-underline", above ? "absolute left-1/2 top-0 whitespace-nowrap" : "inline-block")} style={{ color }}>
        <span className={cn(blockReset, "sr-only")}> {newLabel} </span>
        <motion.span
          className={cn(blockReset, "inline-block", above ? "origin-bottom-left text-[0.7em] font-semibold italic" : "origin-left font-semibold")}
          initial={reduced ? false : { opacity: 0, scale: 0.6, rotate: above ? -12 : 0, x: above ? "-50%" : 0 }}
          animate={
            shown
              ? { opacity: 1, scale: 1, rotate: above ? -6 : 0, x: above ? "-50%" : 0 }
              : { opacity: 0, scale: 0.6, rotate: above ? -12 : 0, x: above ? "-50%" : 0 }
          }
          transition={reduced ? { duration: 0 } : { ...springs.bouncy, delay: delay + d * 0.85 }}
        >
          {to}
        </motion.span>
      </ins>
    </MotionTag>
  );
});
