"use client";
import { motion } from "motion/react";
import * as React from "react";
import { backgroundBase } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type GinghamVariant = "gingham" | "tartan" | "windowpane";
export interface GinghamPatternProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"> {
  /** "gingham" (even checks), "tartan" (checks plus pinstripes) or "windowpane" (thin lines). Default "gingham". */
  variant?: GinghamVariant;
  /** Main band color. Default the primary color. */
  color?: string;
  /** Pinstripe color for tartan and windowpane. Default the foreground. */
  accent?: string;
  /** One check in px (6..200). Default 28. */
  size?: number;
  /** How strongly the bands show (0..1). Default 0.35. */
  opacity?: number;
  /** Cut on the bias: rotate the weave 45 degrees. Default false. */
  bias?: boolean;
  /** Slowly slide the weave, like cloth on a breeze. Default false. */
  drift?: boolean;
  /** Fade in on mount. Default true. */
  fadeIn?: boolean;
}
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
const tint = (c: string, pct: number) => `color-mix(in oklab, ${c} ${pct}%, transparent)`;
/** The CSS background-image and background-size for a weave. Pure, so it is the same on the server. */
export function ginghamLayers(variant: GinghamVariant, color: string, accent: string, size: number): { image: string; size: string } {
  const s = clamp(size, 6, 200);
  const band = tint(color, 50);
  const line = tint(accent, 45);
  const checks = [`linear-gradient(90deg, ${band} 50%, transparent 50%)`, `linear-gradient(0deg, ${band} 50%, transparent 50%)`];
  const px = (n: number) => `${Math.max(1, Math.round(n))}px`;
  if (variant === "windowpane") {
    return {
      image: [`linear-gradient(90deg, ${line} ${px(s * 0.06)}, transparent 0)`, `linear-gradient(0deg, ${line} ${px(s * 0.06)}, transparent 0)`].join(", "),
      size: `${s}px ${s}px`,
    };
  }
  if (variant === "tartan") {
    const at = (f: number) => `${px(s * f)}`;
    const stripe = (deg: number) => `linear-gradient(${deg}deg, transparent ${at(0.72)}, ${line} ${at(0.72)}, ${line} ${at(0.78)}, transparent ${at(0.78)})`;
    return { image: [stripe(90), stripe(0), ...checks].join(", "), size: `${s}px ${s}px` };
  }
  return { image: checks.join(", "), size: `${s}px ${s}px` };
}
/**
 * Woven check backdrop: gingham, tartan with pinstripes, or a thin windowpane, from layered CSS
 * gradients in theme colors. Any check size, an optional bias cut and a slow drift. No images.
 */
export const GinghamPattern = React.forwardRef<HTMLDivElement, GinghamPatternProps>(function GinghamPattern(
  {
    variant = "gingham",
    color = "var(--pui-primary)",
    accent = "var(--pui-foreground)",
    size = 28,
    opacity = 0.35,
    bias = false,
    drift = false,
    fadeIn = true,
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const s = clamp(size, 6, 200);
  const layers = React.useMemo(() => ginghamLayers(variant, color, accent, s), [variant, color, accent, s]);
  const moving = drift && !reduced;
  return (
    <div ref={ref} aria-hidden="true" data-variant={variant} {...props} style={style} className={cn(blockReset, backgroundBase, "overflow-hidden", className)}>
      <motion.div
        className={cn(blockReset, "absolute", bias ? "-inset-1/2 rotate-45" : "inset-0")}
        style={{ backgroundImage: layers.image, backgroundSize: layers.size }}
        initial={fadeIn && !reduced ? { opacity: 0, backgroundPosition: "0px 0px" } : { backgroundPosition: "0px 0px" }}
        animate={{ opacity: clamp(opacity, 0, 1), backgroundPosition: moving ? `${s * 2}px ${s}px` : "0px 0px" }}
        transition={
          moving
            ? { opacity: { duration: 0.8 }, backgroundPosition: { duration: 12, repeat: Infinity, ease: "linear" } }
            : reduced
              ? { duration: 0 }
              : { duration: 0.8 }
        }
      />
    </div>
  );
});
