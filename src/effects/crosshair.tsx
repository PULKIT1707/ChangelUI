"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { composeEventHandlers } from "../lib/compose";
import { blockReset } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CrosshairPoint {
  /** Pointer x inside the area, in px. */
  x: number;
  /** Pointer y inside the area, in px. */
  y: number;
  /** Area width in px. */
  width: number;
  /** Area height in px. */
  height: number;
}

export interface CrosshairProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Guide color; any CSS color or token. Default var(--pui-primary). */
  color?: string;
  /** Dashed guides instead of solid. Default true. */
  dashed?: boolean;
  /** Text for the readout next to the pointer; return "" to hide it. Default: "x, y" in px. */
  label?: (point: CrosshairPoint) => string;
  /** Turn the guides off. Default false. */
  disabled?: boolean;
}

/** Where the readout sits so it never leaves the area: flips left/up near the far edges. Exported for tests. */
export function crosshairLabelPlacement(point: CrosshairPoint, labelWidth: number, labelHeight: number, gap = 10): { left: number; top: number } {
  const right = point.x + gap + labelWidth <= point.width;
  const below = point.y + gap + labelHeight <= point.height;
  return {
    left: Math.max(0, right ? point.x + gap : point.x - gap - labelWidth),
    top: Math.max(0, below ? point.y + gap : point.y - gap - labelHeight),
  };
}

const defaultLabel = (p: CrosshairPoint) => `${Math.round(p.x)}, ${Math.round(p.y)}`;

/**
 * Full-height and full-width guide lines that follow the pointer over any area, with a readout
 * that flips to stay inside. For reading values off charts and maps, lining things up on design
 * canvases, image annotation and seat or floor plans. Wrap the content; the guides are an
 * aria-hidden overlay that ignores pointer events, so clicks still reach the content. Positions are
 * written straight to the DOM in one animation frame. Reduced motion drops the fade.
 */
export const Crosshair = React.forwardRef<HTMLDivElement, CrosshairProps>(function Crosshair(
  { color = "var(--pui-primary)", dashed = true, label, disabled = false, onPointerMove, onPointerLeave, className, children, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const layerRef = React.useRef<HTMLSpanElement>(null);
  const vRef = React.useRef<HTMLSpanElement>(null);
  const hRef = React.useRef<HTMLSpanElement>(null);
  const tagRef = React.useRef<HTMLSpanElement>(null);
  const frame = React.useRef(0);
  const labelRef = useLatestRef(label ?? defaultLabel);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const place = (point: CrosshairPoint) => {
    frame.current = 0;
    const layer = layerRef.current;
    if (!layer) return;
    layer.dataset.visible = "true";
    if (vRef.current) vRef.current.style.transform = `translateX(${point.x}px)`;
    if (hRef.current) hRef.current.style.transform = `translateY(${point.y}px)`;
    const tag = tagRef.current;
    if (!tag) return;
    const text = labelRef.current(point);
    tag.textContent = text;
    tag.hidden = !text;
    if (!text) return;
    const at = crosshairLabelPlacement(point, tag.offsetWidth, tag.offsetHeight);
    tag.style.transform = `translate(${at.left}px, ${at.top}px)`;
  };
  const line = dashed
    ? `repeating-linear-gradient(var(--pui-crosshair-dir), var(--pui-crosshair) 0 4px, transparent 4px 8px)`
    : "var(--pui-crosshair)";
  return (
    <div
      ref={ref}
      data-state={disabled ? "off" : "on"}
      {...props}
      onPointerMove={composeEventHandlers(onPointerMove, (event) => {
        if (disabled || event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        const point = { x: event.clientX - rect.left, y: event.clientY - rect.top, width: rect.width, height: rect.height };
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => place(point));
      })}
      onPointerLeave={composeEventHandlers(onPointerLeave, () => {
        cancelAnimationFrame(frame.current);
        if (layerRef.current) layerRef.current.dataset.visible = "false";
      })}
      style={{ "--pui-crosshair": color, ...style } as React.CSSProperties}
      className={cn(blockReset, "relative", className)}
    >
      {children}
      <span
        ref={layerRef}
        aria-hidden="true"
        data-pui-crosshair=""
        data-visible="false"
        className={cn(
          blockReset,
          "pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit] opacity-0 data-[visible=true]:opacity-100",
          !reduced && "transition-opacity duration-(--pui-duration-fast)",
        )}
      >
        <span
          ref={vRef}
          className={cn(blockReset, "absolute inset-y-0 left-0 w-px")}
          style={{ background: line, "--pui-crosshair-dir": "to bottom" } as React.CSSProperties}
        />
        <span
          ref={hRef}
          className={cn(blockReset, "absolute inset-x-0 top-0 h-px")}
          style={{ background: line, "--pui-crosshair-dir": "to right" } as React.CSSProperties}
        />
        <span
          ref={tagRef}
          className={cn(
            blockReset,
            "absolute left-0 top-0 whitespace-nowrap rounded-pui-sm px-1.5 py-0.5 font-mono text-xs tabular-nums text-pui-primary-foreground shadow-sm",
          )}
          style={{ background: "var(--pui-crosshair)" }}
        />
      </span>
    </div>
  );
});
