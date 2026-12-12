"use client";
import * as React from "react";
import { backgroundBase, patternMasks } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import type { PatternMask } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface MagnetLinesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Rows of lines. Default 9. */
  rows?: number;
  /** Columns of lines. Default 14. */
  columns?: number;
  /** Line color; any CSS color or token. Default var(--pui-muted-foreground). */
  color?: string;
  /** Line length as a share of a cell, 0.2-1. Default 0.55. */
  length?: number;
  /** Line thickness as a share of a cell, 0.02-0.3. Default 0.08. */
  thickness?: number;
  /** Resting angle in degrees, used before the pointer arrives and under reduced motion. Default -30. */
  angle?: number;
  /** Line strength, 0-1. Default 0.5. */
  opacity?: number;
  /** Default "radial". */
  mask?: PatternMask;
}

/** Angle in degrees from the point (cx, cy) toward (px, py); 0 points right, 90 down. Exported for tests. */
export function angleToward(cx: number, cy: number, px: number, py: number): number {
  return (Math.atan2(py - cy, px - cx) * 180) / Math.PI;
}

const CELL = 10;
const clampInt = (n: number, lo: number, hi: number, fallback: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : fallback);

/**
 * A grid of short lines that turn to point at the pointer like iron filings around a magnet. A
 * quiet, tactile backdrop for hero sections, sign-in pages and empty states that reacts without
 * pulling focus from the content. Listens to the pointer on the page (the layer itself ignores
 * pointer events), updates in one animation frame and never re-renders React. Reduced motion
 * keeps every line at `angle`.
 */
export const MagnetLines = React.forwardRef<HTMLDivElement, MagnetLinesProps>(function MagnetLines(
  {
    rows = 9,
    columns = 14,
    color = "var(--pui-muted-foreground)",
    length = 0.55,
    thickness = 0.08,
    angle = -30,
    opacity = 0.5,
    mask = "radial",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const svgRef = React.useRef<SVGSVGElement>(null);
  const r = clampInt(rows, 1, 40, 9);
  const c = clampInt(columns, 1, 60, 14);
  const len = Math.min(1, Math.max(0.2, length)) * CELL;
  const th = Math.min(0.3, Math.max(0.02, thickness)) * CELL;
  const rest = Number.isFinite(angle) ? angle : -30;
  const cells = React.useMemo(() => Array.from({ length: r * c }, (_, i) => ({ x: (i % c) * CELL + CELL / 2, y: Math.floor(i / c) * CELL + CELL / 2 })), [r, c]);
  React.useEffect(() => {
    const svg = svgRef.current;
    if (reduced || !svg || typeof window === "undefined") return;
    const marks = Array.from(svg.querySelectorAll<SVGRectElement>("[data-magnet-line]"));
    let frame = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      frame = 0;
      const ctm = svg.getScreenCTM?.();
      if (!ctm) return;
      const p = new DOMPoint(px, py).matrixTransform(ctm.inverse());
      marks.forEach((mark, i) => {
        const cell = cells[i];
        if (!cell) return;
        mark.setAttribute("transform", `rotate(${angleToward(cell.x, cell.y, p.x, p.y).toFixed(1)} ${cell.x} ${cell.y})`);
      });
    };
    const onMove = (event: PointerEvent) => {
      px = event.clientX;
      py = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
      marks.forEach((mark, i) => {
        const cell = cells[i];
        if (cell) mark.setAttribute("transform", `rotate(${rest} ${cell.x} ${cell.y})`);
      });
    };
  }, [reduced, cells, rest]);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-mask={mask}
      data-state={reduced ? "static" : "interactive"}
      {...props}
      className={cn(blockReset, backgroundBase, "overflow-hidden", patternMasks[mask], className)}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${c * CELL} ${r * CELL}`}
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        className={cn(blockReset, "block h-full w-full")}
        style={{ opacity: Math.min(1, Math.max(0, opacity)) }}
      >
        {cells.map((cell, i) => (
          <rect
            key={i}
            data-magnet-line=""
            x={cell.x - len / 2}
            y={cell.y - th / 2}
            width={len}
            height={th}
            rx={th / 2}
            fill={color}
            transform={`rotate(${rest} ${cell.x} ${cell.y})`}
          />
        ))}
      </svg>
    </div>
  );
});
