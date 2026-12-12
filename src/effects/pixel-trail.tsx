"use client";
import * as React from "react";
import { useCanvasLoop, type CanvasFrame } from "../lib/canvas-loop";
import { useCanvasPalette } from "../lib/canvas-palette";
import { useCanvasPointer } from "../lib/canvas-pointer";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PixelTrailProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  /** Cell size in px (6..80). Default 24. */
  cellSize?: number;
  /** Gap between cells in px (0..8). Default 1. */
  gap?: number;
  /** Cell color. Default the primary token. */
  color?: string;
  /** Seconds a lit cell takes to fade out (0.1..4). Default 0.7. */
  fade?: number;
  /** Default "square". */
  shape?: "square" | "circle";
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/**
 * Wraps a hero or card in a pixel grid that lights up under the pointer and fades out behind it,
 * like painting with a big pixel brush. Fast moves are filled in along the path, so the trail never
 * breaks up. Mouse and pen only; touch and reduced motion leave the content untouched.
 */
export const PixelTrail = React.forwardRef<HTMLDivElement, PixelTrailProps>(function PixelTrail(
  { children, cellSize = 24, gap = 1, color = "var(--pui-primary)", fade = 0.7, shape = "square", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, rootRef), [ref]);
  const palette = useCanvasPalette(rootRef, [color]);
  const pointer = useCanvasPointer(rootRef, !reduced);
  const size = clamp(cellSize, 6, 80);
  const g = clamp(gap, 0, 8);
  const life = clamp(fade, 0.1, 4);
  // Per-cell brightness (1 = just painted), plus the last painted pointer position for path fill.
  const heat = React.useRef<{ cells: Float32Array; cols: number; last: { x: number; y: number } | null }>({
    cells: new Float32Array(0),
    cols: 0,
    last: null,
  });

  const draw = (frame: CanvasFrame) => {
    const { ctx, width: w, height: h, delta } = frame;
    const [fill = frame.color] = palette(frame.color);
    ctx.clearRect(0, 0, w, h);
    const cols = Math.ceil(w / size);
    const rows = Math.ceil(h / size);
    const state = heat.current;
    if (state.cols !== cols || state.cells.length !== cols * rows) {
      state.cells = new Float32Array(cols * rows);
      state.cols = cols;
    }
    const cells = state.cells;
    const p = pointer.current;
    if (p.inside) {
      const from = state.last ?? { x: p.x, y: p.y };
      const steps = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / (size / 2)));
      for (let s = 1; s <= steps; s++) {
        const x = from.x + ((p.x - from.x) * s) / steps;
        const y = from.y + ((p.y - from.y) * s) / steps;
        const c = Math.floor(x / size);
        const r = Math.floor(y / size);
        if (c >= 0 && c < cols && r >= 0 && r < rows) cells[r * cols + c] = 1;
      }
      state.last = { x: p.x, y: p.y };
    } else {
      state.last = null;
    }
    const decay = (delta || 1 / 60) / life;
    ctx.fillStyle = fill;
    const inner = Math.max(1, size - g);
    for (let i = 0; i < cells.length; i++) {
      const v = cells[i] as number;
      if (v <= 0) continue;
      const next = v - decay;
      cells[i] = next > 0 ? next : 0;
      const x = (i % cols) * size + g / 2;
      const y = Math.floor(i / cols) * size + g / 2;
      ctx.globalAlpha = v * v * 0.85;
      if (shape === "circle") {
        ctx.beginPath();
        ctx.arc(x + inner / 2, y + inner / 2, (inner / 2) * (0.6 + v * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, inner, inner);
      }
    }
    ctx.globalAlpha = 1;
  };

  useCanvasLoop(canvasRef, draw, { running: !reduced, fps: 60, redrawKey: `${size}|${g}|${color}|${shape}` });

  return (
    <div
      ref={mergedRef}
      data-state={reduced ? "static" : "animated"}
      {...props}
      className={cn(blockReset, "relative isolate block overflow-hidden", className)}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none absolute inset-0 -z-10 block size-full")}
      />
      {children}
    </div>
  );
});
