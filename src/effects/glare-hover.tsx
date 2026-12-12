"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { composeEventHandlers } from "../lib/compose";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { playKeyframes } from "../lib/waapi";

export type GlareSide = "left" | "right" | "top" | "bottom";

export interface GlareHoverProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Sheen color; any CSS color or token. Default "white". */
  color?: string;
  /** Sheen strength, 0-1. Default 0.4. */
  opacity?: number;
  /** Width of the light band as a share of the element, 5-80 (%). Default 30. */
  width?: number;
  /** Tilt of the band in degrees. Default 25. */
  angle?: number;
  /** Seconds for one sweep. Default 0.7. */
  duration?: number;
  /** Turn the sweep off, e.g. on a disabled button. Default false. */
  disabled?: boolean;
}

/**
 * The edge the pointer crossed to enter a box of `width` x `height`, from its position inside the
 * box. Uses the nearest edge after scaling to a square, so wide cards still read left/right
 * correctly. Exported for tests.
 */
export function glareEntrySide(x: number, y: number, width: number, height: number): GlareSide {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const dx = x / w - 0.5;
  const dy = y / h - 0.5;
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? "left" : "right";
  return dy < 0 ? "top" : "bottom";
}

const sweep: Record<GlareSide, [string, string]> = {
  left: ["translateX(-100%)", "translateX(100%)"],
  right: ["translateX(100%)", "translateX(-100%)"],
  top: ["translateY(-100%)", "translateY(100%)"],
  bottom: ["translateY(100%)", "translateY(-100%)"],
};

/**
 * Wraps any card, tile or button and sweeps a band of light across it when the pointer enters,
 * travelling away from the edge the pointer came in on (so it feels like light catching the
 * surface). Keyboard focus inside plays the same sweep from the left. The sheen is a decorative,
 * aria-hidden layer; reduced motion turns it off.
 */
export const GlareHover = React.forwardRef<HTMLDivElement, GlareHoverProps>(function GlareHover(
  {
    color = "white",
    opacity = 0.4,
    width = 30,
    angle = 25,
    duration = 0.7,
    disabled = false,
    onPointerEnter,
    onFocus,
    className,
    children,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const sheenRef = React.useRef<HTMLSpanElement>(null);
  const live = !reduced && !disabled;
  const play = (side: GlareSide) => {
    if (!live) return;
    const [from, to] = sweep[side];
    playKeyframes(
      sheenRef.current,
      [
        { transform: from, opacity: 1 },
        { transform: to, opacity: 1 },
      ],
      { duration: Math.max(0.15, duration) * 1000, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" },
    );
  };
  const band = Math.min(80, Math.max(5, Number.isFinite(width) ? width : 30));
  const alpha = Math.round(Math.min(1, Math.max(0, opacity)) * 100);
  const tint = `color-mix(in oklab, ${color} ${alpha}%, transparent)`;
  return (
    <div
      ref={ref}
      data-state={live ? "interactive" : "static"}
      {...props}
      onPointerEnter={composeEventHandlers(onPointerEnter, (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        play(glareEntrySide(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height));
      })}
      onFocus={composeEventHandlers(onFocus, (event) => {
        if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) play("left");
      })}
      className={cn(blockReset, "relative isolate overflow-hidden", className)}
    >
      {children}
      <span
        ref={sheenRef}
        aria-hidden="true"
        data-pui-glare=""
        className={cn(blockReset, "pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0")}
        style={{
          backgroundImage: `linear-gradient(${90 + angle}deg, transparent ${50 - band / 2}%, ${tint} 50%, transparent ${50 + band / 2}%)`,
        }}
      />
    </div>
  );
});
