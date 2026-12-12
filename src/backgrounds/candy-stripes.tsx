"use client";
import { motion } from "motion/react";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps, PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CandyStripesProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Stripe color; any CSS color or token. Default var(--pui-primary). */
  color?: string;
  /** Stripe strength, 0-1. Default 0.18. */
  opacity?: number;
  /** Stripe width in px (the gap is the same). Default 12. */
  width?: number;
  /** CSS gradient angle in degrees. Default 45. */
  angle?: number;
  /** Seconds for the stripes to travel one repeat; lower is faster. Default 1. */
  speed?: number;
  /** Travel the other way. Default false. */
  reverse?: boolean;
  /** Hold the stripes still, e.g. once a job finishes. Default false. */
  paused?: boolean;
  /** Soft top highlight, like a candy-coated progress bar. Default false. */
  gloss?: boolean;
  /** Default "none". */
  mask?: PatternMask;
}

/**
 * Background offset (px) that moves the stripes exactly one repeat, so the loop is seamless.
 * Travels along whichever axis crosses the stripes more steeply. Exported for tests.
 */
export function stripeLoop(width: number, angle: number): { x: number; y: number } {
  const period = 2 * Math.max(1, width);
  const rad = (angle * Math.PI) / 180;
  const sx = Math.sin(rad);
  const cy = Math.cos(rad);
  const round = (n: number) => Math.round(n * 1000) / 1000;
  if (Math.abs(sx) >= Math.abs(cy)) return { x: round(period / Math.abs(sx)), y: 0 };
  return { x: 0, y: round(period / Math.abs(cy)) };
}

/**
 * Moving diagonal stripes for "in progress" surfaces: a progress bar or upload row that is still
 * working, a drop zone while a file hovers, a maintenance banner or a preview-only area. The motion
 * reads as "busy" without a spinner; `paused` holds it once the work is done. Pure CSS gradients,
 * one animated layer; reduced motion holds the stripes still.
 */
export const CandyStripes = React.forwardRef<HTMLDivElement, CandyStripesProps>(function CandyStripes(
  {
    color = "var(--pui-primary)",
    opacity = 0.18,
    width = 12,
    angle = 45,
    speed = 1,
    reverse = false,
    paused = false,
    gloss = false,
    mask = "none",
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const w = Math.max(1, Number.isFinite(width) ? width : 12);
  const a = Number.isFinite(angle) ? angle : 45;
  const alpha = Math.round(Math.min(1, Math.max(0, opacity)) * 100);
  const loop = stripeLoop(w, a);
  const sign = reverse ? -1 : 1;
  const moving = !reduced && !paused;
  const lead = gloss ? "0px 0px, " : "";
  const stripe = `color-mix(in oklab, ${color} ${alpha}%, transparent)`;
  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      data-mask={mask}
      data-state={moving ? "animated" : "static"}
      initial={false}
      animate={moving ? { backgroundPosition: [`${lead}0px 0px`, `${lead}${sign * loop.x}px ${sign * loop.y}px`] } : { backgroundPosition: `${lead}0px 0px` }}
      transition={moving ? { duration: Math.max(0.2, speed), repeat: Infinity, ease: "linear" } : { duration: 0 }}
      {...props}
      style={{
        backgroundImage: `${gloss ? "linear-gradient(to bottom, color-mix(in oklab, white 28%, transparent), transparent 55%), " : ""}repeating-linear-gradient(${a}deg, ${stripe} 0px, ${stripe} ${w}px, transparent ${w}px, transparent ${w * 2}px)`,
        backgroundSize: gloss ? `100% 100%, auto` : undefined,
        ...style,
      }}
      className={cn(blockReset, backgroundBase, patternMasks[mask], className)}
    />
  );
});
