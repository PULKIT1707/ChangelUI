"use client";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { useCanvasLoop, type CanvasFrame } from "../lib/canvas-loop";
import { useCanvasPalette } from "../lib/canvas-palette";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { blockReset } from "../lib/styles";
import type { PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PlasmaBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Colors the plasma cycles through (2..6). Default the chart tokens 1–3. */
  colors?: string[];
  /** Animation speed multiplier (0..4). Default 1. */
  speed?: number;
  /** Blob size: larger values give wider, calmer bands (0.25..4). Default 1. */
  scale?: number;
  /** Opacity of the field (0..1). Default 0.55. */
  opacity?: number;
  /** Render resolution divisor (2..16). Higher is softer and cheaper. Default 6. */
  resolution?: number;
  /** Default "none". */
  mask?: PatternMask;
}

const DEFAULT_COLORS = ["var(--pui-chart-1)", "var(--pui-chart-2)", "var(--pui-chart-3)"];
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/** Converts any computed CSS color (rgb, oklch, color-mix output) to RGB bytes through a 1×1 canvas. */
function toRgb(color: string, cache: Map<string, [number, number, number]>): [number, number, number] {
  const hit = cache.get(color);
  if (hit) return hit;
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  let out: [number, number, number] = [128, 128, 128];
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    out = [d[0] ?? 128, d[1] ?? 128, d[2] ?? 128];
  }
  cache.set(color, out);
  return out;
}

/**
 * Shader-style plasma without WebGL: layered sine fields are evaluated on a small offscreen buffer,
 * mapped through theme colors and upscaled with smoothing, so it costs little and stays soft.
 */
export const PlasmaBackground = React.forwardRef<HTMLDivElement, PlasmaBackgroundProps>(function PlasmaBackground(
  {
    colors = DEFAULT_COLORS,
    speed = 1,
    scale = 1,
    opacity = 0.55,
    resolution = 6,
    mask = "none",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, rootRef), [ref]);
  const list = colors.length >= 2 ? colors.slice(0, 6) : DEFAULT_COLORS;
  const palette = useCanvasPalette(rootRef, list);
  const rate = clamp(speed, 0, 4);
  const zoom = clamp(scale, 0.25, 4);
  const alpha = clamp(opacity, 0, 1);
  const step = Math.round(clamp(resolution, 2, 16));
  const buffer = React.useRef<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; image: ImageData } | null>(
    null,
  );
  const rgbCache = React.useRef(new Map<string, [number, number, number]>());

  const draw = (frame: CanvasFrame) => {
    const { ctx, width: w, height: h } = frame;
    const bw = Math.max(2, Math.ceil(w / step));
    const bh = Math.max(2, Math.ceil(h / step));
    let b = buffer.current;
    if (!b || b.canvas.width !== bw || b.canvas.height !== bh) {
      const canvas = document.createElement("canvas");
      canvas.width = bw;
      canvas.height = bh;
      const bctx = canvas.getContext("2d");
      if (!bctx) return;
      b = { canvas, ctx: bctx, image: bctx.createImageData(bw, bh) };
      buffer.current = b;
    }
    const stops = palette(frame.color).map((c) => toRgb(c, rgbCache.current));
    const n = stops.length;
    const t = reduced ? 2 : frame.time * rate;
    const f = (0.045 * step) / zoom;
    const data = b.image.data;
    for (let y = 0; y < bh; y++) {
      for (let x = 0; x < bw; x++) {
        const dx = x - bw / 2;
        const dy = y - bh / 2;
        let v =
          Math.sin(x * f + t) +
          Math.sin(y * f * 1.3 - t * 0.8) +
          Math.sin((x + y) * f * 0.7 + t * 0.6) +
          Math.sin(Math.sqrt(dx * dx + dy * dy) * f * 1.1 - t * 1.2);
        v = (v + 4) / 8; // 0..1
        // Walk the color ring smoothly: position along n stops, wrapping back to the first.
        const pos = (v * n * 1.5) % n;
        const i0 = Math.floor(pos);
        const k = pos - i0;
        const s = k * k * (3 - 2 * k);
        const a = stops[i0] as [number, number, number];
        const c = stops[(i0 + 1) % n] as [number, number, number];
        const o = (y * bw + x) * 4;
        data[o] = a[0] + (c[0] - a[0]) * s;
        data[o + 1] = a[1] + (c[1] - a[1]) * s;
        data[o + 2] = a[2] + (c[2] - a[2]) * s;
        data[o + 3] = 255;
      }
    }
    b.ctx.putImageData(b.image, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(b.canvas, 0, 0, w, h);
    ctx.globalAlpha = 1;
  };

  useCanvasLoop(canvasRef, draw, {
    running: !reduced && rate > 0,
    fps: 30,
    redrawKey: `${list.join(",")}|${zoom}|${alpha}|${step}`,
  });

  return (
    <div
      ref={mergedRef}
      aria-hidden="true"
      data-mask={mask}
      data-state={reduced || rate === 0 ? "static" : "animated"}
      {...props}
      className={cn(blockReset, backgroundBase, "overflow-hidden text-pui-primary", patternMasks[mask], className)}
    >
      <canvas ref={canvasRef} className={cn(blockReset, "absolute inset-0 block size-full")} />
    </div>
  );
});
