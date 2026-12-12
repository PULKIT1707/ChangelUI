"use client";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { useCanvasLoop, type CanvasFrame } from "../lib/canvas-loop";
import { useCanvasPalette } from "../lib/canvas-palette";
import { useCanvasPointer } from "../lib/canvas-pointer";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { blockReset } from "../lib/styles";
import type { PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface HexGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Hexagon radius in px (8..80). Default 26. */
  size?: number;
  /** Gap between cells in px (0..12). Default 3. */
  gap?: number;
  /** Outline color. Default the border token. */
  lineColor?: string;
  /** Glow color for lit cells. Default the primary token. */
  glowColor?: string;
  /** Cells light up near the pointer (mouse and pen). Default true. */
  interactive?: boolean;
  /** Glow radius around the pointer in px. Default 140. */
  radius?: number;
  /** A slow diagonal wave of light washes across the grid. Default true. */
  pulse?: boolean;
  /** Default "radial". */
  mask?: PatternMask;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/**
 * Honeycomb background drawn on a canvas: thin hexagon outlines, a slow wave of light and cells that
 * glow and fill near the pointer, fading out as it moves on. Token-tinted, so it works in light and dark.
 */
export const HexGrid = React.forwardRef<HTMLDivElement, HexGridProps>(function HexGrid(
  {
    size = 26,
    gap = 3,
    lineColor = "var(--pui-border)",
    glowColor = "var(--pui-primary)",
    interactive = true,
    radius = 140,
    pulse = true,
    mask = "radial",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, rootRef), [ref]);
  const palette = useCanvasPalette(rootRef, [lineColor, glowColor]);
  const live = !reduced && (interactive || pulse);
  const pointer = useCanvasPointer(rootRef, interactive && !reduced);
  const r = clamp(size, 8, 80);
  const g = clamp(gap, 0, 12);
  const reach = clamp(radius, 20, 600);
  // Per-cell glow memory so lit cells fade out instead of switching off.
  const heat = React.useRef<Float32Array>(new Float32Array(0));

  const draw = (frame: CanvasFrame) => {
    const { ctx, width: w, height: h, time, delta } = frame;
    const [line = frame.color, glow = frame.color] = palette(frame.color);
    ctx.clearRect(0, 0, w, h);
    const hw = Math.sqrt(3) * r; // flat-to-flat width of a pointy-top hexagon
    const rowH = 1.5 * r;
    const cols = Math.ceil(w / hw) + 2;
    const rows = Math.ceil(h / rowH) + 2;
    const count = cols * rows;
    if (heat.current.length !== count) heat.current = new Float32Array(count);
    const cells = heat.current;
    const p = pointer.current;
    const near = interactive && !reduced && p.inside;
    const inner = r - g / 2;
    const decay = Math.min(1, (delta || 1 / 60) * 2.5);
    ctx.lineWidth = 1;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = (col - 0.5) * hw + (row % 2 ? hw / 2 : 0);
        const cy = (row - 0.5) * rowH;
        const i = row * cols + col;
        let target = 0;
        if (near) {
          const d = Math.hypot(cx - p.x, cy - p.y);
          if (d < reach) target = 1 - d / reach;
        }
        const prev = cells[i] as number;
        const value = target > prev ? target : prev + (target - prev) * decay;
        cells[i] = value;
        let wave = 0;
        if (pulse && !reduced) {
          const phase = (cx + cy) * 0.004 - time * 0.6;
          wave = Math.max(0, Math.sin(phase)) ** 8 * 0.5;
        }
        const lit = Math.max(value, wave);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k - Math.PI / 2;
          const x = cx + inner * Math.cos(a);
          const y = cy + inner * Math.sin(a);
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        if (lit > 0.02) {
          ctx.globalAlpha = lit * 0.35;
          ctx.fillStyle = glow;
          ctx.fill();
          ctx.globalAlpha = 0.4 + lit * 0.6;
          ctx.strokeStyle = glow;
        } else {
          ctx.globalAlpha = 0.7;
          ctx.strokeStyle = line;
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  };

  useCanvasLoop(canvasRef, draw, {
    running: live,
    fps: 60,
    redrawKey: `${r}|${g}|${lineColor}|${glowColor}`,
  });

  return (
    <div
      ref={mergedRef}
      aria-hidden="true"
      data-mask={mask}
      data-state={live ? "animated" : "static"}
      {...props}
      className={cn(blockReset, backgroundBase, "overflow-hidden text-pui-border", patternMasks[mask], className)}
    >
      <canvas ref={canvasRef} className={cn(blockReset, "absolute inset-0 block size-full")} />
    </div>
  );
});
