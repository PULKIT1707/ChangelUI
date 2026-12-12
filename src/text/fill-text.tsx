"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface FillTextProps extends Omit<TextBaseProps, "trigger" | "once"> {
  children: React.ReactNode;
  /** Progress from 0 to `max`. Leave undefined for an indeterminate sweep. */
  value?: number;
  /** Default 100. */
  max?: number;
  /** Accessible name of the progress bar. Defaults to the text itself. */
  label?: string;
  /** Human-readable value, e.g. "3 of 8 files". Defaults to a percentage. */
  valueText?: string;
  /** CSS background painted into the filled letters. Default a theme gradient. */
  fill?: string;
  /** Opacity of the unfilled letters. Default 0.25. */
  track?: number;
}

const DEFAULT_FILL = "linear-gradient(90deg,var(--pui-chart-1),var(--pui-chart-2) 55%,var(--pui-chart-5))";

/**
 * Headline-sized progress: the text itself fills left to right as `value` grows, so an upload,
 * import or setup screen reads as one confident line instead of a bar plus a label. It is a real
 * progressbar for assistive tech, and sweeps a highlight when the value is unknown.
 */
export const FillText = React.forwardRef<HTMLElement, FillTextProps>(function FillText(
  {
    as = "span",
    delay = 0,
    value,
    max = 100,
    label,
    valueText,
    fill = DEFAULT_FILL,
    track = 0.25,
    children,
    className,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const top = max > 0 && Number.isFinite(max) ? max : 100;
  const known = typeof value === "number" && Number.isFinite(value);
  const pct = known ? Math.min(100, Math.max(0, (value / top) * 100)) : 0;
  const state = !known ? "indeterminate" : pct >= 100 ? "complete" : "progress";
  const name = label ?? (typeof children === "string" ? children : undefined);
  const Tag = motionTagMap[as];
  const fillLayer = cn(
    blockReset,
    "pointer-events-none absolute inset-0 select-none bg-clip-text [-webkit-background-clip:text] [-webkit-text-fill-color:transparent]",
    "forced-colors:bg-none forced-colors:[-webkit-text-fill-color:Highlight]",
  );
  return (
    <Tag
      ref={mergedRef}
      role="progressbar"
      aria-label={name}
      aria-valuemin={known ? 0 : undefined}
      aria-valuemax={known ? top : undefined}
      aria-valuenow={known ? Math.min(top, Math.max(0, value)) : undefined}
      aria-valuetext={known ? (valueText ?? `${Math.round(pct)}%`) : valueText}
      data-state={state}
      {...props}
      className={cn(blockReset, "relative inline-block", className)}
    >
      <span className={cn(blockReset, "block")} style={{ opacity: Math.min(1, Math.max(0, track)) }}>
        {children}
      </span>
      {known ? (
        <motion.span
          aria-hidden="true"
          className={fillLayer}
          style={{ backgroundImage: fill }}
          initial={false}
          animate={{ clipPath: `inset(-20% ${100 - pct}% -20% 0%)` }}
          transition={reduced ? { duration: 0 } : { ...springs.smooth, delay }}
        >
          {children}
        </motion.span>
      ) : reduced ? null : (
        <motion.span
          aria-hidden="true"
          className={fillLayer}
          style={{ backgroundImage: fill }}
          initial={{ clipPath: "inset(-20% 100% -20% 0%)" }}
          animate={{ clipPath: ["inset(-20% 100% -20% 0%)", "inset(-20% 0% -20% 35%)", "inset(-20% 0% -20% 100%)"] }}
          transition={{ duration: 1.8, delay, repeat: Infinity, ease: "easeInOut" }}
        >
          {children}
        </motion.span>
      )}
    </Tag>
  );
});
