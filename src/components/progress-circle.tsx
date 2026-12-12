"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ProgressCircleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 0 to `max`. `null` shows an indeterminate spinning arc. */
  value: number | null;
  /** Default 100. */
  max?: number;
  /** "full" ring or "half" gauge. Default "full". */
  shape?: "full" | "half";
  /** Diameter: preset or px. Default "md" (64px). */
  size?: "sm" | "md" | "lg" | number;
  /** Stroke width in px. Default: scales with size. */
  thickness?: number;
  /** Default "primary". */
  tone?: Tone;
  /** Center content. Default: the rounded percentage. Pass null for an empty center. */
  label?: React.ReactNode;
  /** Small text under the value, for example "Uploaded". */
  caption?: React.ReactNode;
  /** Swap the number for a check at 100%. Default true. */
  showComplete?: boolean;
  /** Accessible name. Default "Progress". */
  ariaLabel?: string;
}

const PRESET = { sm: 40, md: 64, lg: 112 } as const;

/**
 * A ring or half-gauge progress indicator for uploads, profile completion and quotas. It springs
 * to new values, counts the percentage in tabular digits, switches to a spinning arc when the
 * total is unknown, and turns into a check when done. It is a real progressbar for assistive tech.
 */
export const ProgressCircle = React.forwardRef<HTMLDivElement, ProgressCircleProps>(function ProgressCircle(
  {
    value,
    max = 100,
    shape = "full",
    size = "md",
    thickness,
    tone = "primary",
    label,
    caption,
    showComplete = true,
    ariaLabel = "Progress",
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const px = typeof size === "number" ? Math.max(16, size) : PRESET[size];
  const stroke = thickness ?? Math.max(3, Math.round(px / 12));
  const r = (px - stroke) / 2;
  const c = 2 * Math.PI * r;
  const arc = shape === "half" ? c / 2 : c;
  const safeMax = max > 0 ? max : 100;
  const indeterminate = value === null || !Number.isFinite(value);
  const ratio = indeterminate ? 0 : Math.min(1, Math.max(0, (value ?? 0) / safeMax));
  const pct = Math.round(ratio * 100);
  const done = !indeterminate && ratio >= 1 && showComplete;
  const height = shape === "half" ? px / 2 + stroke / 2 : px;
  const small = px < 56;
  const center =
    label !== undefined ? (
      label
    ) : indeterminate ? null : (
      <span className={cn(blockReset, "font-semibold tabular-nums text-pui-foreground", small ? "text-[11px]" : px >= 100 ? "text-2xl" : "text-sm")}>
        {pct}
        <span className={cn(blockReset, "text-[0.7em] font-medium text-pui-muted-foreground")}>%</span>
      </span>
    );

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={indeterminate ? undefined : safeMax}
      aria-valuenow={indeterminate ? undefined : Math.min(safeMax, Math.max(0, value ?? 0))}
      aria-valuetext={indeterminate ? "Loading" : done ? "Complete" : `${pct}%`}
      data-state={indeterminate ? "indeterminate" : done ? "complete" : "loading"}
      {...props}
      style={{ width: px, height, ...style }}
      className={cn(blockReset, "relative inline-flex shrink-0", toneClasses[tone], className)}
    >
      <svg
        aria-hidden="true"
        width={px}
        height={height}
        viewBox={`0 0 ${px} ${height}`}
        className={cn(blockReset, "absolute inset-0 overflow-visible")}
      >
        <g transform={shape === "half" ? `rotate(180 ${px / 2} ${px / 2})` : `rotate(-90 ${px / 2} ${px / 2})`}>
          <circle
            cx={px / 2}
            cy={px / 2}
            r={r}
            fill="none"
            stroke="var(--pui-muted)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={shape === "half" ? `${arc} ${c}` : undefined}
          />
          {indeterminate ? (
            <motion.circle
              cx={px / 2}
              cy={px / 2}
              r={r}
              fill="none"
              stroke="var(--pui-tone)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${arc * 0.28} ${c}`}
              style={{ originX: "50%", originY: "50%", transformBox: "fill-box" }}
              animate={reduced || shape === "half" ? undefined : { rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}
            />
          ) : (
            <motion.circle
              cx={px / 2}
              cy={px / 2}
              r={r}
              fill="none"
              stroke={done ? "var(--pui-success)" : "var(--pui-tone)"}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${arc} ${c}`}
              initial={false}
              animate={{ strokeDashoffset: arc * (1 - ratio) }}
              transition={reduced ? { duration: 0 } : springs.smooth}
              opacity={ratio === 0 ? 0 : 1}
            />
          )}
        </g>
      </svg>
      <div
        className={cn(
          blockReset,
          "relative flex size-full flex-col items-center leading-none",
          shape === "half" ? "justify-end pb-0.5" : "justify-center",
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {done ? (
            <motion.span
              key="done"
              initial={reduced ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={springs.bouncy}
              className={cn(
                blockReset,
                "inline-flex items-center justify-center rounded-pui-full bg-pui-success text-pui-success-foreground",
                small ? "size-5" : "size-8",
              )}
            >
              <CheckIcon aria-hidden="true" className={small ? "size-3" : "size-4.5"} />
            </motion.span>
          ) : (
            <motion.span key="value" exit={reduced ? undefined : { scale: 0.6, opacity: 0 }} className={cn(blockReset, "inline-flex")}>
              {center}
            </motion.span>
          )}
        </AnimatePresence>
        {caption && !small ? <span className={cn(blockReset, "mt-1 text-[11px] text-pui-muted-foreground")}>{caption}</span> : null}
      </div>
    </div>
  );
});
