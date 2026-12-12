"use client";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { useCanvasLoop, type CanvasFrame } from "../lib/canvas-loop";
import { useCanvasPalette } from "../lib/canvas-palette";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import type { PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface LetterGlitchProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Glyph size in px (8..40). Default 16. */
  fontSize?: number;
  /** Characters to draw from. Default letters, digits and symbols. */
  characters?: string;
  /** Up to 5 glyph colors. Default primary, chart-2 and chart-3 tokens. */
  colors?: string[];
  /** Share of glyphs that change per second (0..1). Default 0.25. */
  rate?: number;
  /** Seed for the first frame, so server and client agree on the static frame. Default 7. */
  seed?: number;
  /** Default "radial". */
  mask?: PatternMask;
}

const DEFAULT_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=<>/?!";
const DEFAULT_COLORS = ["var(--pui-primary)", "var(--pui-chart-2)", "var(--pui-chart-3)"];
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/**
 * Wall of monospace glyphs that keep flickering into new letters and colors, like a terminal
 * decoding a signal. Canvas drawn, token-tinted and seeded, with a single static frame under reduced motion.
 */
export const LetterGlitch = React.forwardRef<HTMLDivElement, LetterGlitchProps>(function LetterGlitch(
  { fontSize = 16, characters = DEFAULT_CHARS, colors = DEFAULT_COLORS, rate = 0.25, seed = 7, mask = "radial", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, rootRef), [ref]);
  const tones = colors.length > 0 ? colors.slice(0, 5) : DEFAULT_COLORS;
  const palette = useCanvasPalette(rootRef, tones);
  const glyphs = characters.length > 0 ? Array.from(characters) : Array.from(DEFAULT_CHARS);
  const fs = clamp(fontSize, 8, 40);
  const share = clamp(rate, 0, 1);
  const grid = React.useRef<{ chars: Uint16Array; tones: Uint8Array; glow: Float32Array; key: string }>({
    chars: new Uint16Array(0),
    tones: new Uint8Array(0),
    glow: new Float32Array(0),
    key: "",
  });
  const rand = React.useRef(mulberry32(seed));

  const draw = (frame: CanvasFrame) => {
    const { ctx, width: w, height: h, delta } = frame;
    const resolved = palette(frame.color);
    const cw = fs * 0.62;
    const ch = fs * 1.2;
    const cols = Math.ceil(w / cw);
    const rows = Math.ceil(h / ch);
    const count = cols * rows;
    const state = grid.current;
    const key = `${cols}x${rows}|${glyphs.length}|${tones.length}|${seed}`;
    if (state.key !== key) {
      const r = mulberry32(seed);
      state.chars = new Uint16Array(count);
      state.tones = new Uint8Array(count);
      state.glow = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        state.chars[i] = Math.floor(r() * glyphs.length);
        state.tones[i] = Math.floor(r() * tones.length);
      }
      state.key = key;
    }
    if (!reduced && delta > 0) {
      const changes = Math.round(count * share * delta + rand.current());
      for (let k = 0; k < changes; k++) {
        const i = Math.floor(rand.current() * count);
        state.chars[i] = Math.floor(rand.current() * glyphs.length);
        state.tones[i] = Math.floor(rand.current() * tones.length);
        state.glow[i] = 1;
      }
    }
    ctx.clearRect(0, 0, w, h);
    const family = rootRef.current ? getComputedStyle(rootRef.current).fontFamily : "monospace";
    ctx.font = `${fs}px ${family}`;
    ctx.textBaseline = "top";
    const fadeStep = (delta || 0) * 1.6;
    for (let i = 0; i < count; i++) {
      const glow = state.glow[i] as number;
      ctx.globalAlpha = 0.32 + glow * 0.68;
      ctx.fillStyle = resolved[state.tones[i] as number] ?? frame.color;
      ctx.fillText(glyphs[state.chars[i] as number] ?? "", (i % cols) * cw, Math.floor(i / cols) * ch);
      if (glow > 0) state.glow[i] = Math.max(0, glow - fadeStep);
    }
    ctx.globalAlpha = 1;
  };

  useCanvasLoop(canvasRef, draw, {
    running: !reduced && share > 0,
    fps: 30,
    redrawKey: `${fs}|${characters}|${tones.join(",")}|${seed}`,
  });

  return (
    <div
      ref={mergedRef}
      aria-hidden="true"
      data-mask={mask}
      data-state={!reduced && share > 0 ? "animated" : "static"}
      {...props}
      className={cn(blockReset, backgroundBase, "overflow-hidden font-pui-mono text-pui-primary", patternMasks[mask], className)}
    >
      <canvas ref={canvasRef} className={cn(blockReset, "absolute inset-0 block size-full")} />
    </div>
  );
});
