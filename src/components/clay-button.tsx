"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface ClayButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
  > {
  /** Default "primary". */
  tone?: Tone;
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  /** Shows bouncing dots, keeps the width and blocks clicks while true. */
  loading?: boolean;
  /** Text read while loading. Default "Working". */
  loadingLabel?: string;
  /** Icon before the label. */
  icon?: React.ReactNode;
}
const sizes = {
  sm: "h-9 gap-1.5 px-4 text-sm rounded-[0.9rem]",
  md: "h-11 gap-2 px-5 text-[0.95rem] rounded-[1.1rem]",
  lg: "h-14 gap-2.5 px-7 text-lg rounded-[1.35rem]",
} as const;
// Puffy clay: a soft highlight on top, a darker rim inside the bottom edge and a tinted drop shadow.
const clay =
  "bg-(--pui-tone) text-(--pui-tone-fg) shadow-[inset_0_2px_3px_color-mix(in_oklab,white_55%,transparent),inset_0_-5px_8px_color-mix(in_oklab,var(--pui-tone)_70%,black),0_10px_20px_-8px_color-mix(in_oklab,var(--pui-tone)_70%,transparent),0_3px_0_color-mix(in_oklab,var(--pui-tone)_65%,black)]";
const pressed =
  "active:shadow-[inset_0_2px_3px_color-mix(in_oklab,white_40%,transparent),inset_0_-2px_5px_color-mix(in_oklab,var(--pui-tone)_70%,black),0_4px_10px_-6px_color-mix(in_oklab,var(--pui-tone)_70%,transparent),0_1px_0_color-mix(in_oklab,var(--pui-tone)_65%,black)]";
/**
 * Claymorphism button: a puffy, tinted button that lifts on hover and squishes when pressed, with a
 * loading state that keeps its width, tone variants and a visible focus ring. A real button.
 */
export const ClayButton = React.forwardRef<HTMLButtonElement, ClayButtonProps>(function ClayButton(
  { tone = "primary", size = "md", loading = false, loadingLabel = "Working", icon, type = "button", disabled, onClick, className, children, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const inert = disabled || loading;
  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      data-tone={tone}
      data-state={loading ? "loading" : "idle"}
      onClick={(e) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      whileHover={inert || reduced ? undefined : { y: -2 }}
      whileTap={inert || reduced ? undefined : { scaleX: 1.05, scaleY: 0.9, y: 1 }}
      transition={springs.wobbly}
      {...props}
      className={cn(
        controlReset,
        focusRing,
        toneClasses[tone],
        clay,
        pressed,
        sizes[size],
        "relative inline-flex cursor-pointer select-none items-center justify-center whitespace-nowrap font-semibold tracking-tight transition-[box-shadow,filter] duration-150 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-55 disabled:saturate-50",
        loading ? "cursor-progress" : null,
        className,
      )}
    >
      <span className={cn(blockReset, "inline-flex items-center gap-[inherit]", loading ? "invisible" : null)}>
        {icon ? (
          <span aria-hidden="true" className={cn(blockReset, "inline-flex shrink-0 [&>svg]:size-[1.1em]")}>
            {icon}
          </span>
        ) : null}
        {children}
      </span>
      {loading ? (
        <span className={cn(blockReset, "absolute inset-0 inline-flex items-center justify-center gap-1")} role="status">
          <span className={cn(blockReset, "sr-only")}>{loadingLabel}</span>
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className={cn(blockReset, "block size-[0.42em] rounded-pui-full bg-current")}
              animate={reduced ? { opacity: [0.4, 1, 0.4] } : { y: ["0em", "-0.35em", "0em"] }}
              transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
            />
          ))}
        </span>
      ) : null}
    </motion.button>
  );
});
