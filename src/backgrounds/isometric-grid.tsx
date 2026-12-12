"use client";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import type { PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface IsometricGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Tile size in px before the isometric skew. Default 48. */
  cell?: number;
  /** Tiles per row. Default 16. */
  cols?: number;
  /** Tile rows. Default 16. */
  rows?: number;
  /** CSS color of a lit tile. Default the theme primary. */
  color?: string;
  /** Light the tiles the pointer passes over. Default true. */
  interactive?: boolean;
  /** Light a random tile now and then when idle. Default true. */
  ambient?: boolean;
  /** Milliseconds a lit tile takes to fade back. Default 900. */
  fade?: number;
  /** Default "radial". */
  mask?: PatternMask;
}

const clampInt = (n: number, min: number, max: number, fallback: number) =>
  Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;

/**
 * Isometric floor of tiles drawn with CSS 3D transforms only. Tiles under the pointer light up and
 * fade back, and an idle shimmer lights random tiles. Decorative: aria-hidden, and static under
 * reduced motion.
 */
export const IsometricGrid = React.forwardRef<HTMLDivElement, IsometricGridProps>(function IsometricGrid(
  {
    cell = 48,
    cols = 16,
    rows = 16,
    color = "var(--pui-primary)",
    interactive = true,
    ambient = true,
    fade = 900,
    mask = "radial",
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const planeRef = React.useRef<HTMLDivElement>(null);
  const timers = React.useRef(new Map<Element, ReturnType<typeof setTimeout>>());
  const size = clampInt(cell, 12, 160, 48);
  const c = clampInt(cols, 2, 40, 16);
  const r = clampInt(rows, 2, 40, 16);
  const live = !reduced;

  const light = React.useCallback((tile: Element) => {
    const map = timers.current;
    const prev = map.get(tile);
    if (prev) clearTimeout(prev);
    tile.setAttribute("data-lit", "");
    map.set(
      tile,
      setTimeout(() => {
        tile.removeAttribute("data-lit");
        map.delete(tile);
      }, 120),
    );
  }, []);

  React.useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearTimeout(t));
      map.clear();
    };
  }, []);

  React.useEffect(() => {
    if (!live || !ambient) return;
    const id = setInterval(() => {
      const plane = planeRef.current;
      if (!plane || document.hidden) return;
      const tiles = plane.children;
      const tile = tiles[Math.floor(Math.random() * tiles.length)];
      if (tile) light(tile);
    }, 650);
    return () => clearInterval(id);
  }, [live, ambient, light]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-mask={mask}
      data-state={live ? "animated" : "static"}
      {...props}
      style={
        {
          ...style,
          "--pui-ig-color": `color-mix(in oklab, ${color} 55%, transparent)`,
          "--pui-ig-fade": `${Math.max(0, fade)}ms`,
        } as React.CSSProperties
      }
      className={cn(blockReset, backgroundBase, "overflow-hidden", patternMasks[mask], className)}
    >
      <div
        ref={planeRef}
        onPointerOver={
          live && interactive
            ? (e) => {
                const t = e.target as HTMLElement;
                if (t.dataset.tile !== undefined) light(t);
              }
            : undefined
        }
        className={cn(
          blockReset,
          "absolute left-1/2 top-1/2 grid [transform-style:preserve-3d]",
          live && interactive && "pointer-events-auto",
        )}
        style={{
          width: c * size,
          height: r * size,
          gridTemplateColumns: `repeat(${c}, ${size}px)`,
          transform: "translate(-50%, -50%) rotateX(58deg) rotateZ(-45deg)",
        }}
      >
        {Array.from({ length: c * r }, (_, i) => (
          <div
            key={i}
            data-tile=""
            className={cn(
              blockReset,
              "[box-shadow:inset_0_0_0_0.5px_var(--pui-border)]",
              "[transition:background-color_var(--pui-ig-fade)_ease-out,transform_var(--pui-ig-fade)_ease-out]",
              "data-[lit]:[transition-duration:0ms] data-[lit]:[background-color:var(--pui-ig-color)] data-[lit]:[transform:translateZ(6px)]",
            )}
          />
        ))}
      </div>
    </div>
  );
});
