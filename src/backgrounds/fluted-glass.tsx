"use client";
import { motion } from "motion/react";
import * as React from "react";
import { backgroundBase } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface FlutedGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Blob colors behind the glass (2..5 used). Default four chart tokens. */
  colors?: readonly string[];
  /** Width of one rib in px (6..120). Default 28. */
  ribWidth?: number;
  /** Rib direction in degrees; 0 is vertical. Default 0. */
  angle?: number;
  /** Frosting blur in px (0..40). Default 14. */
  blur?: number;
  /** Strength of each rib's highlight and shadow (0..1). Default 0.5. */
  sheen?: number;
  /** Seconds for one slow drift of the blobs. Default 16. */
  speed?: number;
  /** Fine grain over the glass. Default true. */
  grain?: boolean;
}
const DEFAULT_COLORS = ["var(--pui-chart-1)", "var(--pui-chart-3)", "var(--pui-chart-5)", "var(--pui-chart-2)"] as const;
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
/** Blob layout: position (%), size (% of the larger side) and the drift path. */
const BLOBS = [
  { left: 8, top: 10, size: 62, x: [0, 18, -6, 0], y: [0, 10, 22, 0] },
  { left: 52, top: 4, size: 54, x: [0, -16, 8, 0], y: [0, 18, -4, 0] },
  { left: 30, top: 48, size: 58, x: [0, 12, -14, 0], y: [0, -16, 6, 0] },
  { left: 66, top: 52, size: 46, x: [0, -10, 12, 0], y: [0, -8, -18, 0] },
  { left: 0, top: 60, size: 40, x: [0, 14, 4, 0], y: [0, -12, 8, 0] },
] as const;
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")";
/**
 * Reeded (fluted) glass: soft color blobs drift behind a frosted pane split into ribs, each with
 * its own highlight and shadow, for a calm, tactile hero or card backdrop. Pure CSS, no canvas.
 */
export const FlutedGlass = React.forwardRef<HTMLDivElement, FlutedGlassProps>(function FlutedGlass(
  { colors = DEFAULT_COLORS, ribWidth = 28, angle = 0, blur = 14, sheen = 0.5, speed = 16, grain = true, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const palette = colors.length >= 2 ? colors.slice(0, 5) : DEFAULT_COLORS;
  const rib = clamp(ribWidth, 6, 120);
  const s = clamp(sheen, 0, 1);
  const b = clamp(blur, 0, 40);
  const dir = 90 + clamp(angle, -90, 90);
  const ribs = `repeating-linear-gradient(${dir}deg, rgb(255 255 255 / ${(0.28 * s).toFixed(3)}) 0px, rgb(255 255 255 / 0) ${(rib * 0.35).toFixed(1)}px, rgb(0 0 0 / 0) ${(rib * 0.6).toFixed(1)}px, rgb(0 0 0 / ${(0.22 * s).toFixed(3)}) ${(rib - 1).toFixed(1)}px, rgb(255 255 255 / ${(0.32 * s).toFixed(3)}) ${rib}px)`; // pui-allow-color
  const frost = `blur(${b}px) saturate(1.25)`;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-state={reduced ? "static" : "animated"}
      {...props}
      className={cn(blockReset, backgroundBase, "overflow-hidden bg-pui-background", className)}
    >
      {palette.map((color, i) => {
        const blob = BLOBS[i]!;
        return (
          <motion.span
            key={i}
            className={cn(blockReset, "absolute block aspect-square rounded-pui-full opacity-80")}
            style={{ left: `${blob.left}%`, top: `${blob.top}%`, width: `${blob.size}%`, background: `radial-gradient(circle, ${color}, transparent 68%)` }}
            animate={reduced ? undefined : { x: blob.x.map((v) => `${v}%`), y: blob.y.map((v) => `${v}%`) }}
            transition={reduced ? undefined : { duration: Math.max(4, speed) + i * 2, ease: "easeInOut", repeat: Infinity }}
          />
        );
      })}
      <div
        className={cn(blockReset, "absolute inset-0")}
        style={{ backdropFilter: frost, WebkitBackdropFilter: frost, backgroundImage: ribs }}
      />
      {grain ? <div className={cn(blockReset, "absolute inset-0 opacity-20 mix-blend-overlay")} style={{ backgroundImage: GRAIN }} /> : null}
    </div>
  );
});
