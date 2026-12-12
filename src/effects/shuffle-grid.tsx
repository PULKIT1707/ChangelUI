"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useDocumentVisible } from "../lib/use-document-visible";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ShuffleGridProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Grid columns. Default 4. */
  columns?: number;
  /** Milliseconds between moves. Default 2400. */
  intervalMs?: number;
  /** "swap" (default) trades two tiles per move; "shuffle" reorders the whole grid. */
  mode?: "swap" | "shuffle";
  /** Stop moving (for example while a dialog is open). */
  paused?: boolean;
  /** Pause while hovered or while focus is inside. Default true. */
  pauseOnHover?: boolean;
  /** Show a small pause/play button so motion can be stopped (WCAG 2.2.2). Default true. */
  showControl?: boolean;
  /** Class for each tile wrapper. */
  tileClassName?: string;
}

function swapTwo(order: number[]): number[] {
  const next = order.slice();
  const a = Math.floor(Math.random() * next.length);
  let b = Math.floor(Math.random() * (next.length - 1));
  if (b >= a) b += 1;
  [next[a], next[b]] = [next[b] ?? 0, next[a] ?? 0];
  return next;
}

function shuffleAll(order: number[]): number[] {
  const next = order.slice();
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j] ?? 0, next[i] ?? 0];
  }
  return next;
}

/**
 * A grid of tiles (logos, product shots, avatars) that quietly trade places every few seconds with
 * a spring layout move, so a compact hero shows a lot without carousel controls. The DOM order never
 * changes (tiles move with CSS order), it pauses on hover, focus, a hidden tab or off screen, offers
 * a pause button, and stays still under reduced motion.
 */
export const ShuffleGrid = React.forwardRef<HTMLDivElement, ShuffleGridProps>(function ShuffleGrid(
  {
    columns = 4,
    intervalMs = 2400,
    mode = "swap",
    paused = false,
    pauseOnHover = true,
    showControl = true,
    tileClassName,
    className,
    style,
    children,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const visible = useDocumentVisible();
  const inView = useInViewTrigger(rootRef, { once: false });
  const tiles = React.Children.toArray(children);
  const count = tiles.length;
  const [order, setOrder] = React.useState<number[]>(() => tiles.map((_, i) => i));
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);

  React.useEffect(() => {
    setOrder((prev) => (prev.length === count ? prev : Array.from({ length: count }, (_, i) => i)));
  }, [count]);

  const running =
    !reduced && !paused && !stopped && visible && inView && count > 1 && !(pauseOnHover && (hovered || focused));

  React.useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setOrder((prev) => (mode === "shuffle" ? shuffleAll(prev) : swapTwo(prev)));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [running, intervalMs, mode]);

  const positionOf = new Map(order.map((tile, pos) => [tile, pos]));

  return (
    <div
      ref={mergedRef}
      data-state={reduced ? "static" : running ? "running" : "paused"}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        setHovered(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setHovered(false);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        setFocused(true);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      {...props}
      style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`, ...style }}
      className={cn(blockReset, "relative grid gap-3", className)}
    >
      {tiles.map((tile, i) => (
        <motion.div
          key={React.isValidElement(tile) && tile.key != null ? tile.key : i}
          layout={reduced ? false : "position"}
          transition={springs.layout}
          data-tile={i}
          style={{ order: positionOf.get(i) ?? i }}
          className={cn(blockReset, "min-w-0", tileClassName)}
        >
          {tile}
        </motion.div>
      ))}
      {showControl && !reduced && count > 1 ? (
        <button
          type="button"
          aria-pressed={stopped}
          aria-label={stopped ? "Play shuffling" : "Pause shuffling"}
          onClick={() => setStopped((s) => !s)}
          style={{ order: count + 1 }}
          className={cn(
            controlReset,
            focusRing,
            "absolute right-2 bottom-2 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-pui-full border border-pui-border bg-pui-surface/90 text-pui-foreground shadow-pui-sm backdrop-blur-sm hover:bg-pui-muted",
          )}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
            {stopped ? <path d="M5 3.5v9l7-4.5z" /> : <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" />}
          </svg>
        </button>
      ) : null}
    </div>
  );
});
