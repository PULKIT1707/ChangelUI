"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface TiltMarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** One array of items per row. Rows alternate direction. */
  rows: React.ReactNode[][];
  /** Tilt of the plane in degrees. 0 lays it flat. Default 20. */
  tilt?: number;
  /** Seconds per loop of the first row; later rows run a little faster or slower. Default 40. */
  speed?: number;
  /** CSS length between items and rows. Default "1rem". */
  gap?: string;
  /** Pause every row while the pointer or focus is inside. Default true. */
  pauseOnHover?: boolean;
  /** Height of the visible window, as a CSS length. Default "22rem". */
  height?: string;
}
/** Copies 2 and 3 of a row are duplicates: hidden from AT and out of the tab order. */
function makeInert(el: HTMLDivElement | null): void {
  if (el) el.inert = true;
}
/**
 * Several marquee rows laid on a tilted 3D plane, for logo walls, testimonials and screenshots.
 * Rows alternate direction at slightly different speeds and pause on hover or focus. With reduced
 * motion the plane lies flat and the items wrap into a still grid.
 */
export const TiltMarquee = React.forwardRef<HTMLDivElement, TiltMarqueeProps>(function TiltMarquee(
  { rows, tilt = 20, speed = 40, gap = "1rem", pauseOnHover = true, height = "22rem", className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const deg = Math.min(60, Math.max(0, Number.isFinite(tilt) ? tilt : 20));
  const seconds = Math.max(4, Number.isFinite(speed) ? speed : 40);
  if (reduced) {
    return (
      <div ref={ref} data-state="static" {...props} style={{ ...style }} className={cn(blockReset, "w-full", className)}>
        <ul className={cn(listReset, "flex flex-wrap justify-center")} style={{ gap }}>
          {rows.flat().map((node, i) => (
            <li key={i} className={blockReset}>
              {node}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div
      ref={ref}
      data-state="running"
      {...props}
      style={{ height, perspective: "1200px", ...style }}
      className={cn(
        blockReset,
        "group/tilt relative w-full overflow-hidden",
        "[mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_78%)]",
        className,
      )}
    >
      <div
        className={cn(blockReset, "absolute top-1/2 left-1/2 flex w-[150%] flex-col [transform-style:preserve-3d]")}
        style={{ gap, transform: `translate(-50%, -50%) rotateX(${deg}deg) rotateZ(${-deg * 0.6}deg) rotateY(${deg * 0.25}deg)` }}
      >
        {rows.map((row, r) => {
          const vars = {
            "--pui-marquee-gap": gap,
            "--pui-marquee-duration": `${seconds * (1 + ((r % 3) - 1) * 0.18)}s`,
          } as React.CSSProperties;
          return (
            <div key={r} style={{ ...vars, gap }} className={cn(blockReset, "flex overflow-hidden")}>
              {[0, 1, 2].map((copy) => (
                <div
                  key={copy}
                  ref={copy > 0 ? makeInert : undefined}
                  aria-hidden={copy > 0 ? true : undefined}
                  role={copy === 0 ? "list" : undefined}
                  style={{ gap }}
                  className={cn(
                    blockReset,
                    "flex shrink-0 items-center motion-safe:animate-pui-marquee-x",
                    r % 2 === 1 && "[animation-direction:reverse]",
                    pauseOnHover && "group-hover/tilt:[animation-play-state:paused] group-focus-within/tilt:[animation-play-state:paused]",
                  )}
                >
                  {row.map((node, i) => (
                    <div key={i} role={copy === 0 ? "listitem" : undefined} className={cn(blockReset, "shrink-0")}>
                      {node}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
});
