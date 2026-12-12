"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";

export interface GradualBlurProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Edge the blur grows toward. Default "bottom". */
  position?: "top" | "bottom" | "left" | "right";
  /** Depth of the blurred band, any CSS length. Default "6rem". */
  size?: string;
  /** Blur in px at the very edge (1..64). Default 12. */
  strength?: number;
  /** Number of stacked layers (2..12). More is smoother. Default 6. */
  layers?: number;
  /** How the blur ramps up. "exponential" keeps most of the band sharp. Default "exponential". */
  curve?: "linear" | "exponential";
  /** Also fade toward the background color for extra legibility. Default false. */
  tint?: boolean;
  /** "absolute" covers the nearest positioned parent; "fixed" pins to the viewport. Default "absolute". */
  strategy?: "absolute" | "fixed";
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
const DIRECTION = { top: "to top", bottom: "to bottom", left: "to left", right: "to right" } as const;
const PLACE = {
  top: "inset-x-0 top-0",
  bottom: "inset-x-0 bottom-0",
  left: "inset-y-0 left-0",
  right: "inset-y-0 right-0",
} as const;

/**
 * Progressive edge blur: stacked backdrop-filter layers, each masked to a slice of the band, so
 * content dissolves into the edge of a scroller, header or image instead of being cut off.
 */
export const GradualBlur = React.forwardRef<HTMLDivElement, GradualBlurProps>(function GradualBlur(
  { position = "bottom", size = "6rem", strength = 12, layers = 6, curve = "exponential", tint = false, strategy = "absolute", className, style, ...props },
  ref,
) {
  const n = Math.round(clamp(layers, 2, 12));
  const max = clamp(strength, 1, 64);
  const vertical = position === "top" || position === "bottom";
  const dir = DIRECTION[position];
  const slices = Array.from({ length: n }, (_, i) => {
    const k = (i + 1) / n;
    const blur = curve === "exponential" ? max * Math.pow(2, (k - 1) * 4) : max * k;
    const step = 100 / (n + 1);
    const a = i * step;
    const b = (i + 1) * step;
    const c = (i + 2) * step;
    const maskImage = `linear-gradient(${dir}, transparent ${a.toFixed(2)}%, #000 ${b.toFixed(2)}%, #000 ${Math.min(c + step, 100).toFixed(2)}%${
      i < n - 1 ? `, transparent ${Math.min(c + step * 2, 100).toFixed(2)}%` : ""
    })`;
    const filter = `blur(${blur.toFixed(2)}px)`;
    return { filter, maskImage };
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-position={position}
      {...props}
      style={{ ...(vertical ? { height: size } : { width: size }), ...style }}
      className={cn(blockReset, "pointer-events-none isolate z-10", strategy === "fixed" ? "fixed" : "absolute", PLACE[position], className)}
    >
      {slices.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{
            backdropFilter: s.filter,
            WebkitBackdropFilter: s.filter,
            maskImage: s.maskImage,
            WebkitMaskImage: s.maskImage,
          }}
        />
      ))}
      {tint ? (
        <div
          className="absolute inset-0"
          style={{ backgroundImage: `linear-gradient(${dir}, transparent, color-mix(in oklab, var(--pui-background) 85%, transparent))` }}
        />
      ) : null}
    </div>
  );
});
