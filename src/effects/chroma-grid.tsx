"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { composeEventHandlers } from "../lib/compose";
import { blockReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ChromaGridItem {
  title: string;
  subtitle?: string;
  /** Image URL shown at the top of the card. */
  image?: string;
  /** Alt text for the image. Default "" (decorative). */
  imageAlt?: string;
  /** Turns the card into a link. */
  href?: string;
  /** Accent color of the card's gradient. Default the primary token. */
  accent?: string;
  /** Small meta line in the corner, e.g. a handle or a price. */
  meta?: string;
}

export interface ChromaGridProps extends React.HTMLAttributes<HTMLDivElement> {
  items: ChromaGridItem[];
  /** Columns from the sm breakpoint up. Default 3. */
  columns?: 2 | 3 | 4;
  /** Radius in px of the colour spotlight around the pointer (80..800). Default 280. */
  radius?: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
const columnClasses = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;
const filterFor = (lit: number) => `grayscale(${(1 - lit).toFixed(3)}) brightness(${(0.9 + lit * 0.1).toFixed(3)})`;

/**
 * Card grid that rests in grayscale and floods with colour around the pointer, so a team page or
 * portfolio stays calm until someone explores it. Keyboard focus colours the focused card fully, and
 * touch taps colour the tapped area.
 */
export const ChromaGrid = React.forwardRef<HTMLDivElement, ChromaGridProps>(function ChromaGrid(
  { items, columns = 3, radius = 280, className, onPointerMove, onPointerLeave, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const cardRefs = React.useRef<Array<HTMLElement | null>>([]);
  const reach = clamp(radius, 80, 800);

  const paint = (x: number | null, y: number | null) => {
    for (const card of cardRefs.current) {
      if (!card) continue;
      if (x === null || y === null) {
        card.style.filter = filterFor(0);
        card.style.setProperty("--pui-chroma-spot", "0");
        continue;
      }
      const rect = card.getBoundingClientRect();
      const dx = Math.max(rect.left - x, 0, x - rect.right);
      const dy = Math.max(rect.top - y, 0, y - rect.bottom);
      const lit = clamp(1 - Math.hypot(dx, dy) / reach, 0, 1);
      card.style.filter = filterFor(lit);
      card.style.setProperty("--pui-chroma-x", `${x - rect.left}px`);
      card.style.setProperty("--pui-chroma-y", `${y - rect.top}px`);
      card.style.setProperty("--pui-chroma-spot", lit > 0 ? "1" : "0");
    }
  };

  return (
    <div
      ref={ref}
      {...props}
      onPointerMove={composeEventHandlers(onPointerMove, (event: React.PointerEvent<HTMLDivElement>) =>
        paint(event.clientX, event.clientY),
      )}
      onPointerLeave={composeEventHandlers(onPointerLeave, () => paint(null, null))}
      className={cn(blockReset, "w-full", className)}
    >
      <ul className={cn(listReset, "grid grid-cols-1 gap-4", columnClasses[columns])}>
        {items.map((item, index) => {
          const accent = item.accent ?? "var(--pui-primary)";
          const body = (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 motion-reduce:transition-none"
                style={{
                  opacity: "var(--pui-chroma-spot, 0)",
                  background: `radial-gradient(220px circle at var(--pui-chroma-x, 50%) var(--pui-chroma-y, 50%), color-mix(in oklab, ${accent} 28%, transparent), transparent 70%)`,
                }}
              />
              {item.image && (
                <img
                  src={item.image}
                  alt={item.imageAlt ?? ""}
                  loading="lazy"
                  className="relative aspect-[4/3] w-full rounded-pui-lg object-cover"
                />
              )}
              <span className="relative flex items-end justify-between gap-3">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-pui-display text-base font-semibold text-pui-surface-foreground">{item.title}</span>
                  {item.subtitle && <span className="truncate text-sm text-pui-muted-foreground">{item.subtitle}</span>}
                </span>
                {item.meta && <span className="shrink-0 font-pui-mono text-xs text-pui-muted-foreground">{item.meta}</span>}
              </span>
            </>
          );
          const cardClass = cn(
            blockReset,
            "relative flex h-full flex-col gap-3 overflow-hidden rounded-pui-xl border border-pui-border p-3 text-left no-underline",
            "focus-visible:[filter:none]!",
            !reduced && "transition-[filter] duration-300 ease-out",
            focusRing,
          );
          const style: React.CSSProperties = {
            filter: filterFor(0),
            background: `linear-gradient(150deg, color-mix(in oklab, ${accent} 32%, var(--pui-surface)), var(--pui-surface) 65%)`,
          };
          const setRef = (node: HTMLElement | null) => {
            cardRefs.current[index] = node;
          };
          return (
            <li key={`${item.title}-${index}`} className="min-w-0">
              {item.href ? (
                <a ref={setRef} href={item.href} className={cardClass} style={style}>
                  {body}
                </a>
              ) : (
                <div ref={setRef} className={cardClass} style={style}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
});
