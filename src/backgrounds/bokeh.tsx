"use client";
import { motion } from "motion/react";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { djb2 } from "../lib/ids";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps, PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface BokehProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Number of light discs. Default 16 (clamped to 1-60). */
  count?: number;
  /** Disc colors. Default the first five chart tokens. */
  colors?: string[];
  /** Seconds per drift cycle. Default 18. */
  speed?: number;
  /** Largest blur in px; nearer discs blur more. Default 18. */
  blur?: number;
  /** Seed for the layout; the same seed gives the same lights on server and client. Default "bokeh". */
  seed?: string;
  /** Default "none". */
  mask?: PatternMask;
}
const defaultColors = [1, 2, 3, 4, 5].map((n) => `var(--pui-chart-${n})`);
export interface BokehDisc {
  left: number;
  top: number;
  size: number;
  depth: number;
  dx: number;
  dy: number;
  color: string;
  opacity: number;
  duration: number;
}
/** Deterministic disc layout. Exported for tests and custom renderers. */
export function bokehDiscs(count: number, seed: string, colors: string[], speed: number): BokehDisc[] {
  const rand = mulberry32(djb2(seed));
  const palette = colors.length > 0 ? colors : defaultColors;
  const n = Math.min(60, Math.max(1, Math.round(count)));
  return Array.from({ length: n }, (_, i) => {
    const depth = rand();
    return {
      left: rand() * 100,
      top: rand() * 100,
      size: 24 + depth * 120,
      depth,
      dx: (rand() - 0.5) * 60,
      dy: (rand() - 0.5) * 40,
      color: palette[i % palette.length] ?? defaultColors[0] ?? "",
      opacity: 0.25 + (1 - depth) * 0.35,
      duration: speed * (0.7 + rand() * 0.6),
    };
  });
}
/**
 * Out-of-focus lights drifting behind a hero or sign-in card, like a camera's bokeh. Near discs are
 * larger and softer, far ones small and crisp, so the layer has depth without a canvas. Seeded for
 * an identical server render; reduced motion holds the lights still.
 */
export const Bokeh = React.forwardRef<HTMLDivElement, BokehProps>(function Bokeh(
  { count = 16, colors = defaultColors, speed = 18, blur = 18, seed = "bokeh", mask = "none", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const discs = React.useMemo(() => bokehDiscs(count, seed, colors, Math.max(2, speed)), [count, seed, colors, speed]);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-mask={mask}
      data-state={reduced ? "static" : "animated"}
      {...props}
      className={cn(blockReset, backgroundBase, "overflow-hidden", patternMasks[mask], className)}
    >
      {discs.map((d, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0 }}
          animate={reduced ? { x: 0, y: 0 } : { x: [0, d.dx, 0], y: [0, d.dy, 0], opacity: [d.opacity, d.opacity * 1.5, d.opacity] }}
          transition={reduced ? { duration: 0 } : { duration: d.duration, repeat: Infinity, ease: "easeInOut", delay: -(i % 5) * 1.3 }}
          className={cn(blockReset, "pointer-events-none absolute block rounded-full")}
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            marginLeft: -d.size / 2,
            marginTop: -d.size / 2,
            opacity: d.opacity,
            filter: `blur(${Math.round(Math.max(0, blur) * d.depth * 10) / 10}px)`,
            backgroundImage: `radial-gradient(circle, color-mix(in oklab, ${d.color} 70%, transparent) 0%, color-mix(in oklab, ${d.color} 35%, transparent) 58%, transparent 72%)`,
            boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${d.color} 30%, transparent)`,
          }}
        />
      ))}
    </div>
  );
});
