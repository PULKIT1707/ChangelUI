"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface LiquidGlassProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** How much the backdrop bends, 0 to 1. Needs a browser that runs SVG filters in backdrop-filter (Chromium); others get plain frosted glass. Default 0.5. */
  refraction?: number;
  /** Backdrop blur in px. Default 10. */
  blur?: number;
  /** Strength of the background-colored tint that keeps text readable, 0 to 1. Default 0.35. */
  tint?: number;
  /** Specular rim that follows the pointer. Default true. */
  glare?: boolean;
  /** Lift slightly on hover. Default true. */
  lift?: boolean;
}
type GlassVars = React.CSSProperties & Record<`--${string}`, string>;
function canRefract(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined") return false;
  // Firefox parses url() in backdrop-filter but drops the whole filter, so only Chromium gets it.
  return "chrome" in window && CSS.supports("backdrop-filter", "url(#pui) blur(1px)");
}
/**
 * Liquid-glass surface: backdrop blur plus an SVG displacement that bends what is behind it, a
 * pointer-lit specular rim and a theme tint that keeps the content readable.
 */
export const LiquidGlass = React.forwardRef<HTMLDivElement, LiquidGlassProps>(function LiquidGlass(
  { refraction = 0.5, blur = 10, tint = 0.35, glare = true, lift = true, style, className, onPointerMove, onPointerLeave, children, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  const rawId = React.useId();
  const filterId = `pui-glass-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const amount = Math.min(1, Math.max(0, refraction));
  const refract = isClient && amount > 0 && canRefract();
  const tintPct = Math.round(Math.min(1, Math.max(0, tint)) * 100);
  const blurPx = Math.max(0, blur);
  const backdrop = `${refract ? `url(#${filterId}) ` : ""}blur(${blurPx}px) saturate(160%)`;
  const vars: GlassVars = {
    "--pui-glass-x": "30%",
    "--pui-glass-y": "0%",
    backdropFilter: backdrop,
    WebkitBackdropFilter: `blur(${blurPx}px) saturate(160%)`,
    backgroundColor: `color-mix(in oklab, var(--pui-background) ${tintPct}%, transparent)`,
    boxShadow:
      "inset 0 1px 0 0 color-mix(in oklab, var(--pui-shimmer-fg) 55%, transparent), inset 0 -1px 0 0 color-mix(in oklab, var(--pui-foreground) 8%, transparent), 0 12px 32px -12px color-mix(in oklab, var(--pui-foreground) 28%, transparent)",
  };
  return (
    <motion.div
      ref={ref}
      data-refraction={refract ? "on" : "off"}
      whileHover={lift && !reduced ? { y: -2, scale: 1.01 } : undefined}
      transition={springs.smooth}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (!glare || reduced) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        event.currentTarget.style.setProperty("--pui-glass-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
        event.currentTarget.style.setProperty("--pui-glass-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        event.currentTarget.style.setProperty("--pui-glass-x", "30%");
        event.currentTarget.style.setProperty("--pui-glass-y", "0%");
      }}
      {...props}
      style={{ ...vars, ...style }}
      className={cn(
        blockReset,
        "relative isolate overflow-hidden rounded-pui-xl border border-[color-mix(in_oklab,var(--pui-shimmer-fg)_30%,transparent)] text-pui-foreground",
        className,
      )}
    >
      {refract ? (
        <svg aria-hidden="true" width="0" height="0" focusable="false" className="pointer-events-none absolute">
          <filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves={2} seed={7} result="noise" />
            <feGaussianBlur in="noise" stdDeviation={2} result="soft" />
            <feDisplacementMap in="SourceGraphic" in2="soft" scale={Math.round(amount * 48)} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      ) : null}
      {glare ? (
        <span
          aria-hidden="true"
          className={cn(
            blockReset,
            "pointer-events-none absolute inset-0 -z-10 rounded-[inherit] p-px",
            "bg-[radial-gradient(160px_circle_at_var(--pui-glass-x)_var(--pui-glass-y),color-mix(in_oklab,var(--pui-shimmer-fg)_85%,transparent),transparent_70%)]",
            "[mask-image:linear-gradient(black,black),linear-gradient(black,black)] [mask-clip:content-box,border-box] [-webkit-mask-composite:xor] [mask-composite:exclude]",
          )}
        />
      ) : null}
      {glare ? (
        <span
          aria-hidden="true"
          className={cn(
            blockReset,
            "pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-60",
            "bg-[radial-gradient(240px_circle_at_var(--pui-glass-x)_var(--pui-glass-y),color-mix(in_oklab,var(--pui-shimmer-fg)_18%,transparent),transparent_75%)]",
          )}
        />
      ) : null}
      {children}
    </motion.div>
  );
});
