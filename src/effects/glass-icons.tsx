"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, focusRing, listReset } from "../lib/styles";

export interface GlassIconsItem {
  /** Icon element (an SVG or emoji). */
  icon: React.ReactNode;
  /** Visible label, also the accessible name. */
  label: string;
  /** Color of the back tile. Default the primary token. */
  color?: string;
  /** Turns the tile into a link. */
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
}

export interface GlassIconsProps extends React.HTMLAttributes<HTMLUListElement> {
  items: GlassIconsItem[];
  /** Tile size in px (40..120). Default 64. */
  size?: number;
  /** Show labels under the tiles. "hover" reveals them on hover and focus. Default "always". */
  labels?: "always" | "hover" | "none";
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/**
 * Feature or app icons on two layered tiles: a colored back plate and a frosted glass front.
 * On hover or focus the plates separate in depth, which gives an icon row real dimension
 * without images.
 */
export const GlassIcons = React.forwardRef<HTMLUListElement, GlassIconsProps>(function GlassIcons(
  { items, size = 64, labels = "always", className, style, ...props },
  ref,
) {
  const px = clamp(size, 40, 120);
  return (
    <ul
      ref={ref}
      {...props}
      style={{ ...style, ["--gi-size" as string]: `${px}px` }}
      className={cn(listReset, "flex flex-wrap justify-center gap-x-6 gap-y-5", className)}
    >
      {items.map((item, i) => {
        const tile = (
          <>
            <span
              aria-hidden="true"
              className="relative block size-[var(--gi-size)] [perspective:24em] [transform-style:preserve-3d]"
            >
              <span
                className={cn(
                  "absolute inset-0 rounded-[28%] shadow-pui-md transition-transform duration-300 ease-out motion-reduce:transition-none",
                  "rotate-[15deg] group-hover:[transform:rotate(25deg)_translate3d(-0.35em,-0.35em,0.5em)] group-focus-visible:[transform:rotate(25deg)_translate3d(-0.35em,-0.35em,0.5em)]",
                )}
                style={{
                  background: `linear-gradient(135deg, ${item.color ?? "var(--pui-primary)"}, color-mix(in oklab, ${item.color ?? "var(--pui-primary)"} 70%, var(--pui-foreground)))`,
                }}
              />
              <span
                className={cn(
                  "absolute inset-0 grid place-items-center rounded-[28%] border border-white/40 bg-white/20 text-pui-foreground backdrop-blur-md",
                  "shadow-[inset_0_1px_0_rgb(255_255_255/0.45)] transition-transform duration-300 ease-out motion-reduce:transition-none",
                  "group-hover:[transform:translateZ(2em)] group-focus-visible:[transform:translateZ(2em)] dark:border-white/15 dark:bg-white/10",
                  "[&_svg]:size-[45%] text-[calc(var(--gi-size)*0.4)] leading-none",
                )}
              >
                {item.icon}
              </span>
            </span>
            {labels !== "none" ? (
              <span
                className={cn(
                  "text-xs font-medium text-pui-foreground transition-[opacity,transform] duration-300 motion-reduce:transition-none",
                  labels === "hover" &&
                    "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100",
                )}
              >
                {item.label}
              </span>
            ) : null}
          </>
        );
        const shared = cn(
          blockReset,
          "group flex cursor-pointer flex-col items-center gap-2.5 rounded-pui-lg border-0 bg-transparent p-1.5 text-inherit no-underline",
          focusRing,
        );
        return (
          <li key={`${item.label}-${i}`}>
            {item.href ? (
              <a href={item.href} onClick={item.onClick} aria-label={labels === "always" ? undefined : item.label} className={shared}>
                {tile}
              </a>
            ) : (
              <button
                type="button"
                onClick={item.onClick}
                aria-label={labels === "always" ? undefined : item.label}
                className={shared}
              >
                {tile}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
});
