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

export interface SilkThreadsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Thread colors, blended across the bundle (1..4). Default the primary and chart-2 tokens. */
  colors?: string[];
  /** Number of threads (4..80). Default 28. */
  count?: number;
  /** Wave height as a share of the box height (0..0.5). Default 0.18. */
  amplitude?: number;
  /** Animation speed multiplier (0..4). Default 1. */
  speed?: number;
  /** Threads bend away from the pointer. Default true. */
  interactive?: boolean;
  /** Opacity of the layer (0..1). Default 0.6. */
  opacity?: number;
  /** Default "none". */
  mask?: PatternMask;
}

const DEFAULT_COLORS = ["var(--pui-primary)", "var(--pui-chart-2)"];
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/**
 * A bundle of fine threads that ripple like silk across a section. Hairline strokes keep it quiet
 * enough to sit behind copy, and the bundle parts gently around the pointer.
 */
export const SilkThreads = React.forwardRef<HTMLDivElement, SilkThreadsProps>(function SilkThreads(
  { colors = DEFAULT_COLORS, count = 28, amplitude = 0.18, speed = 1, interactive = true, opacity = 0.6, mask = "none", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, rootRef), [ref]);
  const list = colors.length > 0 ? colors.slice(0, 4) : DEFAULT_COLORS;
  const palette = useCanvasPalette(rootRef, list);
  const lines = Math.round(clamp(count, 4, 80));
  const amp = clamp(amplitude, 0, 0.5);
  const rate = clamp(speed, 0, 4);
  const alpha = clamp(opacity, 0, 1);
  const pointer = React.useRef<{ x: number; y: number; k: number }>({ x: 0, y: 0, k: 0 });

  React.useEffect(() => {
    const root = rootRef.current?.parentElement;
    if (!interactive || reduced || !root) return;
    const move = (e: PointerEvent) => {
      const r = rootRef.current?.getBoundingClientRect();
      if (!r) return;
      pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top, k: 1 };
    };
    const leave = () => {
      pointer.current.k = 0;
    };
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, [interactive, reduced]);

  const ease = React.useRef(0);
  const draw = (frame: CanvasFrame) => {
    const { ctx, width: w, height: h, time } = frame;
    const stops = palette(frame.color);
    const t = reduced ? 1 : time * rate * 0.5;
    const p = pointer.current;
    ease.current += (p.k - ease.current) * 0.08;
    const pull = ease.current;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    const seg = Math.max(8, Math.round(w / 90));
    for (let i = 0; i < lines; i++) {
      const u = lines === 1 ? 0.5 : i / (lines - 1);
      ctx.strokeStyle = stops[Math.min(stops.length - 1, Math.floor(u * stops.length))] ?? frame.color;
      ctx.globalAlpha = alpha * (0.35 + 0.65 * Math.sin(Math.PI * u));
      ctx.beginPath();
      for (let s = 0; s <= seg; s++) {
        const x = (s / seg) * w;
        const nx = s / seg;
        const base = h * (0.5 + (u - 0.5) * 0.35);
        let y =
          base +
          Math.sin(nx * 5.5 + t + u * 1.6) * h * amp * (0.6 + 0.4 * u) +
          Math.sin(nx * 11 - t * 1.3 + u * 3) * h * amp * 0.18;
        if (pull > 0.01) {
          const dx = x - p.x;
          const dy = y - p.y;
          const d2 = dx * dx + dy * dy;
          const r = Math.min(w, h) * 0.3;
          y += (dy >= 0 ? 1 : -1) * pull * r * 0.35 * Math.exp(-d2 / (r * r));
        }
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  useCanvasLoop(canvasRef, draw, {
    running: !reduced && (rate > 0 || interactive),
    fps: 30,
    redrawKey: `${list.join(",")}|${lines}|${amp}|${alpha}`,
  });

  return (
    <div
      ref={mergedRef}
      aria-hidden="true"
      data-mask={mask}
      data-state={reduced || (rate === 0 && !interactive) ? "static" : "animated"}
      {...props}
      className={cn(blockReset, backgroundBase, "overflow-hidden text-pui-primary", patternMasks[mask], className)}
    >
      <canvas ref={canvasRef} className={cn(blockReset, "absolute inset-0 block size-full")} />
    </div>
  );
});
