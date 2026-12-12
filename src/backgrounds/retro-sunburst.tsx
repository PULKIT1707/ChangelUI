"use client";
import { motion } from "motion/react";
import * as React from "react";
import { backgroundBase } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type SunburstOrigin = "center" | "top" | "bottom" | "bottom-left" | "bottom-right" | "left" | "right";
export interface RetroSunburstProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of rays (6..72). Default 24. */
  rays?: number;
  /** Ray color. Default the primary token. */
  color?: string;
  /** Color between the rays. Default the background token. */
  base?: string;
  /** How strongly the rays show (0..1). Default 0.18. */
  intensity?: number;
  /** Where the rays come from. Default "bottom". */
  origin?: SunburstOrigin;
  /** Seconds per full turn; 0 holds still. Default 120. */
  speed?: number;
  /** Fade the rays out toward the edges. Default true. */
  fade?: boolean;
  /** A soft glowing sun at the origin. Default true. */
  sun?: boolean;
}
const ORIGINS: Record<SunburstOrigin, [number, number]> = {
  center: [50, 50],
  top: [50, 0],
  bottom: [50, 100],
  "bottom-left": [0, 100],
  "bottom-right": [100, 100],
  left: [0, 50],
  right: [100, 50],
};
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
/** The conic gradient for n alternating rays. */
export function sunburstGradient(rays: number, ray: string, between: string): string {
  const n = Math.round(clamp(rays, 6, 72));
  const step = 360 / n;
  return `repeating-conic-gradient(from 0deg, ${ray} 0deg ${(step / 2).toFixed(3)}deg, ${between} ${(step / 2).toFixed(3)}deg ${step.toFixed(3)}deg)`;
}
/**
 * Retro sunburst: alternating rays fan out from an edge or the center and turn very slowly, with
 * an optional glowing sun and an edge fade, for event, sale and poster-style sections. Pure CSS.
 */
export const RetroSunburst = React.forwardRef<HTMLDivElement, RetroSunburstProps>(function RetroSunburst(
  { rays = 24, color = "var(--pui-primary)", base = "transparent", intensity = 0.18, origin = "bottom", speed = 120, fade = true, sun = true, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [ox, oy] = ORIGINS[origin] ?? ORIGINS.bottom;
  const a = clamp(intensity, 0, 1);
  const ray = `color-mix(in oklab, ${color} ${Math.round(a * 100)}%, transparent)`;
  const spin = !reduced && speed > 0;
  const mask = fade ? `radial-gradient(circle at ${ox}% ${oy}%, black 0%, black 25%, transparent 75%)` : undefined;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-state={spin ? "animated" : "static"}
      {...props}
      style={{ ...style, maskImage: mask, WebkitMaskImage: mask }}
      className={cn(blockReset, backgroundBase, "overflow-hidden", className)}
    >
      <motion.div
        className={cn(blockReset, "absolute aspect-square rounded-pui-full")}
        style={{ left: `${ox}%`, top: `${oy}%`, width: "300%", x: "-50%", y: "-50%", background: `${sunburstGradient(rays, ray, base)}` }}
        animate={spin ? { rotate: 360 } : undefined}
        transition={spin ? { duration: Math.max(10, speed), ease: "linear", repeat: Infinity } : undefined}
      />
      {sun ? (
        <div
          className={cn(blockReset, "absolute aspect-square w-[45%] max-w-[520px] rounded-pui-full")}
          style={{
            left: `${ox}%`,
            top: `${oy}%`,
            transform: "translate(-50%, -50%)",
            background: `radial-gradient(circle, color-mix(in oklab, ${color} ${Math.round(Math.min(1, a * 2.2) * 100)}%, transparent) 0%, transparent 65%)`,
          }}
        />
      ) : null}
    </div>
  );
});
