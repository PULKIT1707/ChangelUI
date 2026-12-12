"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ElectricBorderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Arc color; any CSS color or token. Default var(--pui-primary). */
  color?: string;
  /** How far the arc jitters off the edge, in px, 0-24. Default 6. */
  chaos?: number;
  /** Speed multiplier for the crackle; 2 is twice as fast. Default 1. */
  speed?: number;
  /** Line thickness in px. Default 2. */
  thickness?: number;
  /** Show the arc. Set false to keep the layout but turn the effect off (e.g. unselected plan). Default true. */
  active?: boolean;
}

/** Seconds for the noise to travel one loop at `speed`. Exported for tests. */
export function electricLoopSeconds(speed: number): number {
  const s = Number.isFinite(speed) && speed > 0 ? speed : 1;
  return Math.round((6 / s) * 100) / 100;
}

/**
 * A crackling, electric outline for the one thing on a page that must stand out: the recommended
 * plan, a live event card, a "now streaming" tile or a featured CTA. An SVG turbulence filter
 * displaces a plain border so the line flickers like an arc, with a soft glow behind it. Pure SVG
 * filter, no canvas; decorative layers are aria-hidden. Reduced motion freezes the arc in place.
 * Round the corners with a rounded-* class on the component itself.
 */
export const ElectricBorder = React.forwardRef<HTMLDivElement, ElectricBorderProps>(function ElectricBorder(
  { color = "var(--pui-primary)", chaos = 6, speed = 1, thickness = 2, active = true, className, children, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rawId = React.useId();
  const id = `pui-electric-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const scale = Math.min(24, Math.max(0, Number.isFinite(chaos) ? chaos : 6));
  const line = Math.max(1, Number.isFinite(thickness) ? thickness : 2);
  const loop = electricLoopSeconds(speed);
  const moving = active && !reduced;
  return (
    <div
      ref={ref}
      data-state={!active ? "off" : moving ? "animated" : "static"}
      {...props}
      style={{ "--pui-electric": color, ...style } as React.CSSProperties}
      className={cn(blockReset, "relative isolate", className)}
    >
      {active ? (
        <>
          <svg aria-hidden="true" focusable="false" className={cn(blockReset, "pointer-events-none absolute h-0 w-0")}>
            <defs>
              <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
                <feTurbulence type="turbulence" baseFrequency="0.022" numOctaves="4" seed="3" result="n1" />
                <feOffset in="n1" dx="0" dy="0" result="o1">
                  {moving ? <animate attributeName="dy" values="320;0" dur={`${loop}s`} repeatCount="indefinite" /> : null}
                </feOffset>
                <feTurbulence type="turbulence" baseFrequency="0.022" numOctaves="4" seed="7" result="n2" />
                <feOffset in="n2" dx="0" dy="0" result="o2">
                  {moving ? <animate attributeName="dx" values="0;320" dur={`${loop}s`} repeatCount="indefinite" /> : null}
                </feOffset>
                <feComposite in="o1" in2="o2" operator="arithmetic" k1="0" k2="0.5" k3="0.5" k4="0" result="mix" />
                <feDisplacementMap in="SourceGraphic" in2="mix" scale={scale * 2} xChannelSelector="R" yChannelSelector="B" />
              </filter>
            </defs>
          </svg>
          <span
            aria-hidden="true"
            data-pui-electric-glow=""
            className={cn(blockReset, "pointer-events-none absolute -inset-px -z-10 rounded-[inherit] opacity-60 blur-md")}
            style={{ border: `${line + 2}px solid var(--pui-electric)` }}
          />
          <span
            aria-hidden="true"
            data-pui-electric-arc=""
            className={cn(blockReset, "pointer-events-none absolute inset-0 rounded-[inherit]")}
            style={{ border: `${line}px solid var(--pui-electric)`, filter: `url("#${id}")` }}
          />
          <span
            aria-hidden="true"
            className={cn(blockReset, "pointer-events-none absolute inset-0 rounded-[inherit] opacity-50")}
            style={{ border: `1px solid color-mix(in oklab, var(--pui-electric) 60%, white)` }}
          />
        </>
      ) : null}
      {children}
    </div>
  );
});
