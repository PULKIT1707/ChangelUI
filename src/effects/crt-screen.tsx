"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface CrtScreenProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  /** Power state. Turning it off collapses the picture to a line, then a dot. Default true. */
  on?: boolean;
  /** Phosphor tint. "none" keeps your colors. Default "none". */
  tint?: "none" | "green" | "amber" | "blue";
  /** Scanline strength (0..1). Default 0.35. */
  scanlines?: number;
  /** Subtle brightness flicker (off under reduced motion). Default true. */
  flicker?: boolean;
  /** Phosphor glow around text. Default true. */
  glow?: boolean;
  /** Dark vignette toward the corners. Default true. */
  vignette?: boolean;
  /** Play the power-on sweep the first time it mounts. Default true. */
  bootOnMount?: boolean;
}
const TINTS = {
  none: null,
  green: "oklch(0.86 0.2 145)", // pui-allow-color
  amber: "oklch(0.82 0.16 70)", // pui-allow-color
  blue: "oklch(0.8 0.12 230)", // pui-allow-color
} as const;
const clamp01 = (v: number) => Math.min(Math.max(Number.isFinite(v) ? v : 0, 0), 1);
/**
 * Retro CRT wrapper: rounded tube, scanlines, vignette, phosphor glow, a gentle flicker and a
 * power on/off sweep around any content. The content stays real, selectable and readable; every
 * overlay is decorative and lets the pointer through.
 */
export const CrtScreen = React.forwardRef<HTMLDivElement, CrtScreenProps>(function CrtScreen(
  { children, on = true, tint = "none", scanlines = 0.35, flicker = true, glow = true, vignette = true, bootOnMount = true, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const phosphor = TINTS[tint];
  const lines = clamp01(scanlines);
  const power = on
    ? { scaleY: 1, scaleX: 1, opacity: 1, filter: "brightness(1)" }
    : { scaleY: [1, 0.012, 0.012], scaleX: [1, 1, 0.02], opacity: [1, 1, 0], filter: ["brightness(1)", "brightness(3)", "brightness(3)"] };
  return (
    <div
      ref={ref}
      data-state={on ? "on" : "off"}
      data-tint={tint}
      {...props}
      style={style}
      className={cn(
        blockReset,
        "relative isolate overflow-hidden rounded-[1.75rem] border-[10px] border-[oklch(0.26_0.01_250)] bg-[oklch(0.16_0.01_250)] p-0 text-[oklch(0.95_0_0)] shadow-pui-lg ring-1 ring-pui-border", // pui-allow-color
        className,
      )}
    >
      <motion.div
        className={cn(blockReset, "relative size-full origin-center")}
        initial={bootOnMount && !reduced ? { scaleY: 0.012, scaleX: 0.02, opacity: 0, filter: "brightness(3)" } : false}
        animate={power}
        transition={reduced ? { duration: 0 } : { duration: on ? 0.55 : 0.5, ease: easings.out, times: on ? undefined : [0, 0.55, 1] }}
        aria-hidden={on ? undefined : true}
      >
        <motion.div
          className={cn(blockReset, "relative size-full")}
          style={{
            color: phosphor ?? undefined,
            textShadow: glow ? `0 0 6px ${phosphor ? `color-mix(in oklab, ${phosphor} 60%, transparent)` : "color-mix(in oklab, currentColor 45%, transparent)"}` : undefined,
          }}
          animate={flicker && !reduced && on ? { opacity: [1, 0.96, 1, 0.985, 1] } : { opacity: 1 }}
          transition={flicker && !reduced && on ? { duration: 3.2, repeat: Infinity, ease: "linear", times: [0, 0.03, 0.06, 0.5, 1] } : { duration: 0 }}
        >
          {children}
        </motion.div>
        <div
          aria-hidden="true"
          className={cn(blockReset, "pointer-events-none absolute inset-0 z-10")}
          style={{
            backgroundImage: `repeating-linear-gradient(to bottom, rgb(0 0 0 / ${(lines * 0.9).toFixed(2)}) 0px, rgb(0 0 0 / ${(lines * 0.9).toFixed(2)}) 1px, transparent 1px, transparent 3px)`, // pui-allow-color
          }}
        />
        {phosphor ? (
          <div aria-hidden="true" className={cn(blockReset, "pointer-events-none absolute inset-0 z-10 mix-blend-color")} style={{ background: phosphor, opacity: 0.35 }} />
        ) : null}
        {vignette ? (
          <div
            aria-hidden="true"
            className={cn(blockReset, "pointer-events-none absolute inset-0 z-10")}
            style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgb(0 0 0 / 0.55) 100%)"  /* pui-allow-color */ }}
          />
        ) : null}
        <div
          aria-hidden="true"
          className={cn(blockReset, "pointer-events-none absolute inset-0 z-10")}
          style={{ background: "linear-gradient(160deg, rgb(255 255 255 / 0.09), transparent 40%)"  /* pui-allow-color */ }}
        />
      </motion.div>
      {!on ? <span className={cn(blockReset, "sr-only")}>Screen off</span> : null}
    </div>
  );
});
