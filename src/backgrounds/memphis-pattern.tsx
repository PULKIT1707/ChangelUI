"use client";
import { motion } from "motion/react";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import type { PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type MemphisShape = "squiggle" | "triangle" | "ring" | "dot" | "zigzag" | "half" | "cross" | "bar";
export interface MemphisPatternProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shape colors (one is picked per shape). Default five chart tokens. */
  colors?: readonly string[];
  /** Shapes to use. Default all eight. */
  shapes?: readonly MemphisShape[];
  /** Grid cells across the 1000 px wide pattern (4..24); more cells, more shapes. Default 10. */
  density?: number;
  /** Shape size multiplier (0.4..2.5). Default 1. */
  scale?: number;
  /** Stroke width in pattern px. Default 5. */
  strokeWidth?: number;
  /** Layout seed: the same seed gives the same pattern on the server and the client. Default 7. */
  seed?: number;
  /** Shapes bob and turn a little. Default true. */
  float?: boolean;
  /** Overall opacity of the shapes (0..1). Default 0.9. */
  opacity?: number;
  /** Edge mask. Default "none". */
  mask?: PatternMask;
}
const ALL: readonly MemphisShape[] = ["squiggle", "triangle", "ring", "dot", "zigzag", "half", "cross", "bar"];
const DEFAULT_COLORS = ["var(--pui-chart-1)", "var(--pui-chart-2)", "var(--pui-chart-3)", "var(--pui-chart-4)", "var(--pui-chart-5)"] as const;
const W = 1000;
const H = 600;
export interface MemphisItem {
  /** Index into the shapes list. */
  shape: number;
  x: number;
  y: number;
  rotate: number;
  size: number;
  color: number;
  phase: number;
}
/** Jittered-grid layout so shapes spread evenly without overlapping much. Pure and seeded. */
export function memphisLayout(density: number, shapeCount: number, colorCount: number, seed: number): MemphisItem[] {
  const r = mulberry32(seed);
  const cols = Math.round(Math.min(24, Math.max(4, Number.isFinite(density) ? density : 10)));
  const cell = W / cols;
  const rows = Math.ceil(H / cell);
  const out: MemphisItem[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (r() < 0.22) continue;
      out.push({
        shape: 0,
        x: (col + 0.2 + r() * 0.6) * cell,
        y: (row + 0.2 + r() * 0.6) * cell,
        rotate: Math.round(r() * 360),
        size: cell * (0.28 + r() * 0.18),
        color: Math.floor(r() * Math.max(1, colorCount)),
        phase: r(),
      });
      out[out.length - 1]!.shape = Math.floor(r() * Math.max(1, shapeCount));
    }
  }
  return out;
}
function Shape({ shape, s, color, sw }: { shape: MemphisShape; s: number; color: string; sw: number }) {
  const h = s / 2;
  const stroke = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (shape) {
    case "squiggle":
      return <path d={`M${-h} 0 q${s / 8} ${-s / 4} ${s / 4} 0 t${s / 4} 0 t${s / 4} 0 t${s / 4} 0`} {...stroke} />;
    case "zigzag":
      return <path d={`M${-h} ${s / 8} l${s / 6} ${-s / 4} l${s / 6} ${s / 4} l${s / 6} ${-s / 4} l${s / 6} ${s / 4} l${s / 6} ${-s / 4} l${s / 6} ${s / 4}`} {...stroke} />;
    case "triangle":
      return <path d={`M0 ${-h} L${h} ${h * 0.75} L${-h} ${h * 0.75} Z`} {...stroke} />;
    case "ring":
      return <circle r={h * 0.8} {...stroke} />;
    case "dot":
      return <circle r={h * 0.38} fill={color} />;
    case "half":
      return <path d={`M${-h * 0.8} 0 A${h * 0.8} ${h * 0.8} 0 0 1 ${h * 0.8} 0 Z`} fill={color} />;
    case "cross":
      return <path d={`M${-h * 0.6} 0 H${h * 0.6} M0 ${-h * 0.6} V${h * 0.6}`} {...stroke} />;
    case "bar":
      return <rect x={-h} y={-s / 10} width={s} height={s / 5} rx={s / 10} fill={color} />;
  }
}
/**
 * Memphis-style pattern: squiggles, zigzags, rings, triangles, half-moons and dots scattered on a
 * jittered grid in theme colors, with a gentle bob. Seeded, so it renders the same on the server.
 */
export const MemphisPattern = React.forwardRef<HTMLDivElement, MemphisPatternProps>(function MemphisPattern(
  { colors = DEFAULT_COLORS, shapes = ALL, density = 10, scale = 1, strokeWidth = 5, seed = 7, float = true, opacity = 0.9, mask = "none", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const set = shapes.length ? shapes : ALL;
  const palette = colors.length ? colors : DEFAULT_COLORS;
  const items = React.useMemo(() => memphisLayout(density, set.length, palette.length, seed), [density, set.length, palette.length, seed]);
  const k = Math.min(2.5, Math.max(0.4, Number.isFinite(scale) ? scale : 1));
  const moving = float && !reduced;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-state={moving ? "animated" : "static"}
      {...props}
      className={cn(blockReset, backgroundBase, "overflow-hidden", patternMasks[mask], className)}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={cn(blockReset, "block size-full")} style={{ opacity: Math.min(1, Math.max(0, opacity)) }}>
        {items.map((it, i) => {
          const shape = set[it.shape] ?? set[0]!;
          return (
            <g key={i} transform={`translate(${it.x.toFixed(1)} ${it.y.toFixed(1)})`}>
              <motion.g
                initial={false}
                style={{ rotate: it.rotate }}
                animate={moving ? { y: [0, -8, 0], rotate: [it.rotate, it.rotate + 8, it.rotate] } : undefined}
                transition={moving ? { duration: 5 + it.phase * 4, delay: it.phase * 3, ease: "easeInOut", repeat: Infinity } : undefined}
              >
                <Shape shape={shape} s={it.size * k} color={palette[it.color % palette.length]!} sw={strokeWidth} />
              </motion.g>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
