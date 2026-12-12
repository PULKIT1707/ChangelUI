"use client";
import { motion } from "motion/react";
import * as React from "react";
import { backgroundBase } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface TerrazzoPatternProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Chip colors. Default four theme chart colors. */
  colors?: readonly string[];
  /** Chips per tile (4..80). Default 26. */
  density?: number;
  /** Largest chip size in px (4..60). Default 22. */
  chipSize?: number;
  /** Tile size in px; the pattern repeats seamlessly at this size. Default 220. */
  tile?: number;
  /** How strongly the chips show (0..1). Default 0.5. */
  opacity?: number;
  /** Changes the layout; the same seed always gives the same pattern. Default 3. */
  seed?: number;
  /** Fade the chips in on mount. Default true. */
  fadeIn?: boolean;
}

const DEFAULT_COLORS = ["var(--pui-chart-1)", "var(--pui-chart-3)", "var(--pui-chart-4)", "var(--pui-chart-6)"] as const;

export interface TerrazzoChip {
  d: string;
  color: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/** The corners of an irregular stone chip centered on 0, 0. */
function chipPoints(rand: () => number, r: number): [number, number][] {
  const n = 5 + Math.floor(rand() * 3);
  const start = rand() * Math.PI * 2;
  const stretch = 0.55 + rand() * 0.45;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = start + (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.5;
    const rr = r * (0.6 + rand() * 0.4);
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * stretch]);
  }
  return pts;
}

const toPath = (pts: readonly [number, number][], x: number, y: number) => `M${pts.map(([a, b]) => `${(a + x).toFixed(1)} ${(b + y).toFixed(1)}`).join("L")}Z`;

/** Seeded chips for one tile. Chips that cross an edge are repeated on the far side, so tiles meet without seams. */
export function terrazzoChips(seed: number, count: number, size: number, tile: number, colorCount: number): TerrazzoChip[] {
  const rand = mulberry32(Math.round(seed) * 104729 + 1);
  const n = Math.round(clamp(count, 4, 80));
  const big = clamp(size, 4, 60);
  const t = Math.max(40, tile);
  const out: TerrazzoChip[] = [];
  for (let i = 0; i < n; i++) {
    const cx = rand() * t;
    const cy = rand() * t;
    // Mostly small chips, a few big ones, like poured stone.
    const r = (big / 2) * (rand() < 0.18 ? 0.8 + rand() * 0.2 : 0.18 + rand() * 0.35);
    const color = Math.floor(rand() * Math.max(1, colorCount));
    const pts = chipPoints(rand, r);
    for (const dx of [-t, 0, t]) {
      for (const dy of [-t, 0, t]) {
        const x = cx + dx;
        const y = cy + dy;
        if (x + r < 0 || x - r > t || y + r < 0 || y - r > t) continue;
        out.push({ d: toPath(pts, x, y), color });
      }
    }
  }
  return out;
}

/**
 * Terrazzo backdrop: seeded, irregular stone chips in theme colors, scattered on a seamless tile
 * that repeats at any size. Mostly small chips with a few large ones, like the real thing. Pure
 * SVG, the same on the server and the client.
 */
export const TerrazzoPattern = React.forwardRef<HTMLDivElement, TerrazzoPatternProps>(function TerrazzoPattern(
  { colors = DEFAULT_COLORS, density = 26, chipSize = 22, tile = 220, opacity = 0.5, seed = 3, fadeIn = true, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId().replace(/:/g, "");
  const pal = colors.length ? colors : DEFAULT_COLORS;
  const t = Math.max(40, Number.isFinite(tile) ? tile : 220);
  const chips = React.useMemo(() => terrazzoChips(seed, density, chipSize, t, pal.length), [seed, density, chipSize, t, pal.length]);
  return (
    <div ref={ref} aria-hidden="true" data-chips={chips.length} {...props} className={cn(blockReset, backgroundBase, "overflow-hidden", className)}>
      <motion.div
        className={cn(blockReset, "absolute inset-0")}
        initial={fadeIn && !reduced ? { opacity: 0 } : false}
        animate={{ opacity: clamp(opacity, 0, 1) }}
        transition={reduced ? { duration: 0 } : { duration: 0.8 }}
      >
      <svg width="100%" height="100%" className={cn(blockReset, "block size-full")}>
        <defs>
          <pattern id={`pui-terrazzo-${id}`} width={t} height={t} patternUnits="userSpaceOnUse">
            {chips.map((c, i) => (
              <path key={i} d={c.d} fill={pal[c.color % pal.length]} />
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#pui-terrazzo-${id})`} />
      </svg>
      </motion.div>
    </div>
  );
});
