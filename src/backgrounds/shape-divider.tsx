"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type ShapeDividerShape = "wave" | "curve" | "tilt" | "zigzag" | "torn" | "peaks" | "arrow";
export interface ShapeDividerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Edge silhouette. Default "wave". */
  shape?: ShapeDividerShape;
  /** Edge of the positioned parent the divider sits on. Default "bottom". */
  position?: "top" | "bottom";
  /** Height of the shape, any CSS length. Default "4rem". */
  height?: string;
  /** Fill color; match the section that comes next. Default "var(--pui-background)". */
  color?: string;
  /** Mirror the shape horizontally. Default false. */
  flip?: boolean;
  /** Add two translucent layers behind the shape for depth. Default false. */
  layered?: boolean;
  /** Teeth, tears or peaks across the width (zigzag, torn, peaks). Default 18. */
  count?: number;
  /** Seed for the torn edge, so the same seed always tears the same way. Default 7. */
  seed?: number;
  /** Let the wave drift sideways (wave only; off under reduced motion). Default false. */
  animate?: boolean;
  /** Seconds per drift cycle. Default 12. */
  duration?: number;
  /** "absolute" pins it to the parent's edge; "static" renders it in flow. Default "absolute". */
  strategy?: "absolute" | "static";
}
const W = 1200;
const H = 120;
const clampInt = (v: number, min: number, max: number) => Math.round(Math.min(Math.max(Number.isFinite(v) ? v : min, min), max));
const n1 = (v: number) => Math.round(v * 10) / 10;
/** One wave period spans 600 units; `periods` repeats it so the drift loops seamlessly. */
function wavePath(periods: number, amp: number, mid: number): string {
  let d = `M0,${mid}`;
  for (let i = 0; i < periods; i++) {
    const x = i * 600;
    d += ` C${x + 150},${mid + amp} ${x + 350},${mid - amp} ${x + 600},${mid}`;
  }
  return `${d} L${periods * 600},${H} L0,${H} Z`;
}
/** The filled region under the silhouette, in a 1200 x 120 box. `depth` (0..1) lowers back layers. */
export function shapeDividerPath(shape: ShapeDividerShape, count = 18, seed = 7, depth = 0): string {
  const n = clampInt(count, 2, 80);
  const top = 12 + depth * 30;
  switch (shape) {
    case "curve":
      return `M0,${H} L0,${n1(H - 24 + depth * 10)} Q${W / 2},${n1(top - 20)} ${W},${n1(H - 24 + depth * 10)} L${W},${H} Z`;
    case "tilt":
      return `M0,${H} L0,${n1(H - 8)} L${W},${n1(top)} L${W},${H} Z`;
    case "arrow":
      return `M0,${H} L0,${n1(70 + depth * 10)} L${W / 2 - 50},${n1(70 + depth * 10)} L${W / 2},${n1(top + 10)} L${W / 2 + 50},${n1(70 + depth * 10)} L${W},${n1(70 + depth * 10)} L${W},${H} Z`;
    case "zigzag": {
      const step = W / n;
      let d = `M0,${H} L0,${n1(H - 30)}`;
      for (let i = 0; i < n; i++) d += ` L${n1(i * step + step / 2)},${n1(top + 50)} L${n1((i + 1) * step)},${n1(H - 30)}`;
      return `${d} L${W},${H} Z`;
    }
    case "peaks": {
      const rand = mulberry32(seed * 31 + 3 + Math.round(depth * 10));
      const step = W / n;
      let d = `M0,${H} L0,${n1(H - 20)}`;
      for (let i = 0; i < n; i++) {
        const peak = top + rand() * 60;
        d += ` L${n1(i * step + step * (0.35 + rand() * 0.3))},${n1(peak)} L${n1((i + 1) * step)},${n1(H - 20 - rand() * 25)}`;
      }
      return `${d} L${W},${H} Z`;
    }
    case "torn": {
      const rand = mulberry32(seed + Math.round(depth * 10));
      const pts = n * 3;
      const step = W / pts;
      let d = `M0,${H} L0,${n1(70 + depth * 15)}`;
      for (let i = 1; i <= pts; i++) d += ` L${n1(i * step - rand() * step * 0.4)},${n1(55 + depth * 15 + (rand() - 0.5) * 34)}`;
      return `${d} L${W},${n1(70 + depth * 15)} L${W},${H} Z`;
    }
    default:
      return wavePath(2, 40 - depth * 10, 60 + depth * 10);
  }
}
/**
 * Section edge: a wave, curve, tilt, zigzag, torn paper, peaks or arrow silhouette that pins to the
 * top or bottom of a section and fills with the next section's color, so sections flow into each
 * other instead of meeting at a hard line.
 */
export const ShapeDivider = React.forwardRef<HTMLDivElement, ShapeDividerProps>(function ShapeDivider(
  {
    shape = "wave",
    position = "bottom",
    height = "4rem",
    color = "var(--pui-background)",
    flip = false,
    layered = false,
    count = 18,
    seed = 7,
    animate = false,
    duration = 12,
    strategy = "absolute",
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const drifting = animate && shape === "wave" && !reduced;
  const layers = layered ? [0.6, 0.3, 0] : [0];
  const flipX = flip ? -1 : 1;
  const flipY = position === "top" ? -1 : 1;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-shape={shape}
      data-position={position}
      data-state={drifting ? "animated" : "static"}
      {...props}
      style={{ height, ...style }}
      className={cn(
        blockReset,
        "pointer-events-none z-0 w-full overflow-hidden leading-none",
        strategy === "absolute" ? cn("absolute inset-x-0", position === "top" ? "top-0" : "bottom-0") : "relative block",
        className,
      )}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={cn(blockReset, "block size-full")}
        style={{ transform: `scale(${flipX}, ${flipY})` }}
        focusable="false"
      >
        {layers.map((depth) => {
          const opacity = depth === 0 ? 1 : depth > 0.5 ? 0.25 : 0.5;
          const d = shape === "wave" ? wavePath(drifting ? 4 : 2, 40 - depth * 18, 60 - depth * 24) : shapeDividerPath(shape, count, seed, depth === 0 ? 0 : -depth);
          if (!drifting) return <path key={depth} d={d} fill={color} fillOpacity={opacity} />;
          return (
            <motion.path
              key={depth}
              d={d}
              fill={color}
              fillOpacity={opacity}
              initial={{ x: 0 }}
              animate={{ x: depth === 0 ? -600 : -1200 }}
              transition={{ duration: Math.max(2, duration) * (1 + depth), ease: "linear", repeat: Infinity }}
            />
          );
        })}
      </svg>
    </div>
  );
});
