"use client";
import { motion } from "motion/react";
import * as React from "react";
import { backgroundBase } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface GradientBlindsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Gradient stops across the whole set of slats. Default primary, chart 3 and chart 5. */
  colors?: readonly string[];
  /** Number of slats (4..48). Default 16. */
  count?: number;
  /** "vertical" slats (side by side) or "horizontal" (stacked). Default "vertical". */
  orientation?: "vertical" | "horizontal";
  /** How far slats close at the bottom of the wave (0 = fully, 1 = never). Default 0.45. */
  closeTo?: number;
  /** Seconds for one wave to pass. Default 5. */
  speed?: number;
  /** Layer opacity (0..1). Default 1. */
  opacity?: number;
}
const DEFAULT_COLORS = ["var(--pui-primary)", "var(--pui-chart-3)", "var(--pui-chart-5)"] as const;
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
/** Background for slat `i` of `n`: one slice of a gradient that runs across all slats, plus a shaded edge. */
export function slatBackground(colors: readonly string[], i: number, n: number, horizontal: boolean): React.CSSProperties {
  const dir = horizontal ? "to bottom" : "to right";
  const edge = horizontal ? "to bottom" : "to right";
  const stops = colors.length > 1 ? colors.join(", ") : `${colors[0] ?? "var(--pui-primary)"}, ${colors[0] ?? "var(--pui-primary)"}`;
  const pos = n > 1 ? (i / (n - 1)) * 100 : 0;
  return {
    backgroundImage: `linear-gradient(${edge}, color-mix(in oklab, var(--pui-background) 22%, transparent), transparent 35%, color-mix(in oklab, var(--pui-foreground) 22%, transparent)), linear-gradient(${dir}, ${stops})`,
    backgroundSize: horizontal ? `100% 100%, 100% ${n * 100}%` : `100% 100%, ${n * 100}% 100%`,
    backgroundPosition: horizontal ? `0 0, 0 ${pos}%` : `0 0, ${pos}% 0`,
  };
}
/**
 * Gradient blinds: a gradient sliced into slats that turn in a slow wave, each slat lit on one edge
 * and shaded on the other. CSS only, decorative and static under reduced motion.
 */
export const GradientBlinds = React.forwardRef<HTMLDivElement, GradientBlindsProps>(function GradientBlinds(
  { colors = DEFAULT_COLORS, count = 16, orientation = "vertical", closeTo = 0.45, speed = 5, opacity = 1, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const n = Math.round(clamp(count, 4, 48));
  const horizontal = orientation === "horizontal";
  const pal = colors.length ? colors : DEFAULT_COLORS;
  const low = clamp(closeTo, 0, 1);
  const dur = clamp(speed, 0.5, 60);
  const axis = horizontal ? "scaleY" : "scaleX";
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-orientation={orientation}
      {...props}
      style={{ ...style, opacity: clamp(opacity, 0, 1) }}
      className={cn(blockReset, backgroundBase, "flex overflow-hidden bg-pui-foreground/5", horizontal ? "flex-col" : "flex-row", className)}
    >
      {Array.from({ length: n }, (_, i) => (
        <motion.div
          key={i}
          className={cn(blockReset, "min-h-0 min-w-0 flex-1")}
          style={slatBackground(pal, i, n, horizontal)}
          initial={false}
          animate={reduced ? { [axis]: 1 } : { [axis]: [1, low, 1] }}
          transition={reduced ? { duration: 0 } : { duration: dur, repeat: Infinity, ease: "easeInOut", delay: (i / n) * dur * 0.6 }}
        />
      ))}
    </div>
  );
});
