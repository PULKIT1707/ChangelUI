"use client";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { useCanvasLoop, type CanvasFrame } from "../lib/canvas-loop";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import type { PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface DitherBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Dot color. Default the current text color (primary token via `text-pui-primary`). */
  color?: string;
  /** Size of one dither cell in CSS px (1..12). Default 3. */
  pixelSize?: number;
  /** Wave pattern under the dither. Default "waves". */
  pattern?: "waves" | "ripple" | "diagonal";
  /** Animation speed multiplier (0..4). Default 1. */
  speed?: number;
  /** Overall ink density offset (-0.5..0.5). Positive fills more cells. Default 0. */
  density?: number;
  /** Opacity of the layer (0..1). Default 0.5. */
  opacity?: number;
  /** Default "none". */
  mask?: PatternMask;
}

// 4×4 Bayer threshold matrix, normalised to 0..1.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/**
 * Ordered (Bayer) dither of a slow wave field: a retro print texture for heroes and empty panels
 * that reads as one flat token color, so it never fights the content on top.
 */
export const DitherBackground = React.forwardRef<HTMLDivElement, DitherBackgroundProps>(function DitherBackground(
  { color, pixelSize = 3, pattern = "waves", speed = 1, density = 0, opacity = 0.5, mask = "none", className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const cell = Math.round(clamp(pixelSize, 1, 12));
  const rate = clamp(speed, 0, 4);
  const bias = clamp(density, -0.5, 0.5);
  const alpha = clamp(opacity, 0, 1);

  const draw = ({ ctx, width: w, height: h, time, color: ink }: CanvasFrame) => {
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const t = reduced ? 1.5 : time * rate * 0.6;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let y = 0; y < rows; y++) {
      const ny = y / Math.max(rows, 1);
      for (let x = 0; x < cols; x++) {
        const nx = x / Math.max(cols, 1);
        let v: number;
        if (pattern === "ripple") {
          const dx = nx - 0.5;
          const dy = (ny - 0.5) * (h / Math.max(w, 1));
          v = 0.5 + 0.5 * Math.sin(Math.sqrt(dx * dx + dy * dy) * 28 - t * 2);
        } else if (pattern === "diagonal") {
          v = 0.5 + 0.5 * Math.sin((nx + ny) * 9 + t) * Math.cos(ny * 4 - t * 0.5);
        } else {
          v = 0.5 + 0.25 * Math.sin(nx * 7 + t) + 0.25 * Math.sin(ny * 5 + nx * 3 - t * 0.8);
        }
        // Fade toward the bottom-left so the texture has a direction instead of a flat fill.
        v = v * (0.35 + 0.65 * (1 - ny * 0.6)) + bias;
        if (v > (BAYER[(y % 4) * 4 + (x % 4)] as number)) ctx.rect(x * cell, y * cell, cell, cell);
      }
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  useCanvasLoop(canvasRef, draw, {
    running: !reduced && rate > 0,
    fps: 24,
    redrawKey: `${cell}|${pattern}|${bias}|${alpha}|${color ?? ""}`,
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-mask={mask}
      data-state={reduced || rate === 0 ? "static" : "animated"}
      {...props}
      style={color ? { ...style, color } : style}
      className={cn(blockReset, backgroundBase, "overflow-hidden text-pui-primary", patternMasks[mask], className)}
    >
      <canvas ref={canvasRef} className={cn(blockReset, "absolute inset-0 block size-full")} />
    </div>
  );
});
