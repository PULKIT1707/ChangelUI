"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface MasonryGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Narrowest a column may get, in px. The column count follows the width. Default 220. */
  minColumnWidth?: number;
  /** Fixed column count; overrides minColumnWidth. */
  columns?: number;
  /** Most columns at any width. Default 6. */
  maxColumns?: number;
  /** Space between items, in px. Default 16. */
  gap?: number;
  /** Items glide to their new spot when the layout changes. Default true. */
  animate?: boolean;
  /** Renders the root as a list and each item as a listitem. Default true. */
  list?: boolean;
}

interface Placement {
  x: number;
  y: number;
}

interface Layout {
  columns: number;
  columnWidth: number;
  height: number;
  places: Placement[];
}

/** Shortest-column placement in source order. Exported for tests and server-side planning. */
export function planMasonry(heights: number[], width: number, columns: number, gap: number): Layout {
  const cols = Math.max(1, columns);
  const columnWidth = Math.max(0, (width - gap * (cols - 1)) / cols);
  const tops = new Array<number>(cols).fill(0);
  const places = heights.map((h) => {
    let col = 0;
    // Ties go to the leftmost column, so a row of equal heights reads left to right.
    for (let c = 1; c < cols; c++) if (tops[c]! < tops[col]! - 0.5) col = c;
    const place = { x: col * (columnWidth + gap), y: tops[col]! };
    tops[col] = tops[col]! + h + gap;
    return place;
  });
  const height = Math.max(0, Math.max(...tops) - (heights.length ? gap : 0));
  return { columns: cols, columnWidth, height, places };
}

function columnCount(width: number, minColumnWidth: number, gap: number, maxColumns: number) {
  return Math.max(1, Math.min(maxColumns, Math.floor((width + gap) / (minColumnWidth + gap))));
}

/**
 * A masonry (Pinterest-style) grid that keeps reading order: items are placed into the shortest
 * column in source order, so Tab, screen readers and "newest first" all follow what people see,
 * unlike CSS columns that read down each column. Columns follow the width, items glide to their
 * new spot on resize or filter, and before measuring it renders as a plain responsive grid.
 */
export const MasonryGrid = React.forwardRef<HTMLDivElement, MasonryGridProps>(function MasonryGrid(
  { minColumnWidth = 220, columns: fixedColumns, maxColumns = 6, gap = 16, animate = true, list = true, className, style, children, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const itemRefs = React.useRef(new Map<React.Key, HTMLDivElement>());
  const items = React.Children.toArray(children).filter(React.isValidElement);
  const keys = items.map((child, i) => child.key ?? i);
  const keySig = keys.join("|");

  const [width, setWidth] = React.useState(0);
  const [heights, setHeights] = React.useState<Record<string, number>>({});
  // Glide only after the first placed frame, so items don't fly in from the corner.
  const [settled, setSettled] = React.useState(false);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const nextHeights: Record<string, number> = {};
      let nextWidth: number | null = null;
      for (const entry of entries) {
        if (entry.target === root) {
          nextWidth = Math.round(entry.contentRect.width);
          continue;
        }
        const k = (entry.target as HTMLElement).dataset.masonryKey;
        if (k != null) nextHeights[k] = Math.round((entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height) * 10) / 10;
      }
      if (nextWidth != null) setWidth(nextWidth);
      if (Object.keys(nextHeights).length) {
        setHeights((prev) => {
          let changed = false;
          for (const k in nextHeights) if (prev[k] !== nextHeights[k]) changed = true;
          return changed ? { ...prev, ...nextHeights } : prev;
        });
      }
    });
    observer.observe(root);
    for (const el of itemRefs.current.values()) observer.observe(el, { box: "border-box" });
    return () => observer.disconnect();
  }, [keySig]);

  const columns = fixedColumns ?? columnCount(width, minColumnWidth, gap, maxColumns);
  // The first layout waits for every height. After that, a newly added item is placed with
  // height 0 and stays transparent until it has been measured, so the grid never falls back.
  const measured = width > 0 && (settled || keys.every((k) => heights[String(k)] != null));
  const layout = measured ? planMasonry(keys.map((k) => heights[String(k)] ?? 0), width, columns, gap) : null;

  React.useEffect(() => {
    if (!measured || settled) return;
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, [measured, settled]);

  const glide = animate && !reduced && settled;
  const ItemRole = list ? "listitem" : undefined;

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      role={list ? "list" : undefined}
      data-layout={layout ? "masonry" : "grid"}
      data-columns={layout ? layout.columns : undefined}
      {...props}
      style={
        layout
          ? { height: layout.height, ...style }
          : {
              gap,
              gridTemplateColumns: fixedColumns
                ? `repeat(${fixedColumns}, minmax(0, 1fr))`
                : `repeat(auto-fill, minmax(min(${minColumnWidth}px, 100%), 1fr))`,
              ...style,
            }
      }
      className={cn(blockReset, layout ? "relative" : "grid items-start", glide ? "transition-[height] duration-(--pui-duration-slow) ease-(--pui-ease-out)" : "", className)}
    >
      {items.map((child, i) => {
        const k = keys[i]!;
        const place = layout?.places[i];
        const pending = layout != null && heights[String(k)] == null;
        return (
          <div
            key={k}
            role={ItemRole}
            data-masonry-key={String(k)}
            ref={(node) => {
              if (node) itemRefs.current.set(k, node);
              else itemRefs.current.delete(k);
            }}
            style={
              layout && place
                ? {
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: layout.columnWidth,
                    transform: `translate3d(${place.x}px, ${place.y}px, 0)`,
                    opacity: pending ? 0 : 1,
                  }
                : undefined
            }
            className={cn(
              blockReset,
              "min-w-0",
              glide ? "transition-[transform,opacity] duration-(--pui-duration-page) ease-(--pui-ease-out) will-change-transform" : "",
            )}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
});
