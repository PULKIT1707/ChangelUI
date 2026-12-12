"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface FlipbookProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Page contents in reading order; page 1 sits on the right of the first spread. */
  pages: React.ReactNode[];
  /** Starting spread (0 = the first page alone on the right). */
  defaultSpread?: number;
  onSpreadChange?: (spread: number) => void;
  /** Page width in px; the open book is twice as wide. Default 220. */
  pageWidth?: number;
  /** Page height in px. Default 300. */
  pageHeight?: number;
  /** Seconds per page turn. Default 0.7. */
  duration?: number;
  /** Prev/next buttons and the page readout. Default true. */
  controls?: boolean;
  /** Accessible name of the book. Default "Book". */
  label?: string;
}

/** Number of spreads for `pages` pages (spread 0 shows page 1 alone). Exported for tests. */
export function spreadCount(pages: number): number {
  return Math.floor(Math.max(0, pages) / 2) + 1;
}

/** Visible page numbers (1-based, 0 = blank) for a spread: [left, right]. Exported for tests. */
export function spreadPages(spread: number, pages: number): [number, number] {
  const left = spread * 2;
  const right = spread * 2 + 1;
  return [left >= 1 && left <= pages ? left : 0, right <= pages ? right : 0];
}

/**
 * A CSS-3D book whose pages turn around the spine: for lookbooks, menus, annual reports and photo
 * albums that would otherwise ship as a PDF. Every page is real, selectable markup. Click a page's
 * outer edge or a button to turn; on the buttons ArrowLeft and ArrowRight turn too and Home and End
 * jump to the covers. Hidden pages leave the tab order. Reduced motion swaps spreads without the
 * turn.
 */
export const Flipbook = React.forwardRef<HTMLDivElement, FlipbookProps>(function Flipbook(
  {
    pages,
    defaultSpread = 0,
    onSpreadChange,
    pageWidth = 220,
    pageHeight = 300,
    duration = 0.7,
    controls = true,
    label = "Book",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const total = pages.length;
  const last = spreadCount(total) - 1;
  const leaves = Math.ceil(total / 2);
  const [spread, setSpread] = React.useState(() => Math.min(last, Math.max(0, Math.round(defaultSpread))));
  const [turning, setTurning] = React.useState<number | null>(null);
  const w = Math.max(80, Number.isFinite(pageWidth) ? pageWidth : 220);
  const h = Math.max(80, Number.isFinite(pageHeight) ? pageHeight : 300);
  const go = (next: number) => {
    const target = Math.min(last, Math.max(0, next));
    if (target === spread) return;
    // The leaf that moves: the one between the current and the target spread nearest the reader.
    setTurning(reduced ? null : target > spread ? spread : spread - 1);
    setSpread(target);
    onSpreadChange?.(target);
  };
  const onKeys = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const map: Record<string, number> = { ArrowRight: spread + 1, ArrowLeft: spread - 1, Home: 0, End: last };
    const next = map[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  };
  const [left, right] = spreadPages(spread, total);
  const readout = left && right ? `Pages ${left}–${right} of ${total}` : `Page ${left || right} of ${total}`;
  const arrow = cn(
    controlReset,
    focusRing,
    "inline-flex size-9 cursor-pointer items-center justify-center rounded-pui-full border border-pui-border bg-pui-surface text-pui-foreground shadow-pui-sm transition-colors hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-40",
  );
  const corner = cn(
    controlReset,
    focusRing,
    "absolute inset-y-0 z-[999] w-[22%] cursor-pointer from-pui-foreground/[0.07] to-transparent opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100",
  );
  const face = "absolute inset-0 overflow-hidden border border-pui-border bg-pui-surface text-pui-foreground [backface-visibility:hidden]";

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="book"
      aria-label={label}
      data-spread={spread}
      data-state={turning != null && !reduced ? "turning" : "idle"}
      {...props}
      className={cn(blockReset, "flex flex-col items-center gap-4", className)}
    >
      <div style={{ width: w * 2, height: h, perspective: w * 6 }} className={cn(blockReset, "relative max-w-full")}>
        {/* Page edges under the spread, and the spine shadow. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-1 -right-1 left-1/2 rounded-r-pui-md bg-pui-muted shadow-pui-md" />
        {spread > 0 ? <span aria-hidden="true" className="pointer-events-none absolute inset-y-1 -left-1 right-1/2 rounded-l-pui-md bg-pui-muted shadow-pui-md" /> : null}
        {Array.from({ length: leaves }, (_, leaf) => {
          const flipped = leaf < spread;
          const isTurning = turning === leaf;
          const frontShown = leaf === spread || isTurning;
          const backShown = leaf === spread - 1 || isTurning;
          const z = isTurning ? leaves + 2 : flipped ? leaf + 1 : leaves - leaf;
          const front = pages[leaf * 2];
          const back = pages[leaf * 2 + 1];
          return (
            <motion.div
              key={leaf}
              initial={false}
              animate={{ rotateY: flipped ? -180 : 0 }}
              transition={reduced ? { duration: 0 } : { duration: Math.max(0.1, duration), ease: [0.45, 0.05, 0.25, 1] }}
              onAnimationComplete={() => {
                if (turning === leaf) setTurning(null);
              }}
              style={{ zIndex: z, width: w, height: h, left: w, transformOrigin: "0% 50%", transformStyle: "preserve-3d" }}
              className={cn(blockReset, "absolute top-0")}
            >
              <div
                aria-hidden={frontShown ? undefined : true}
                style={{ visibility: frontShown ? "visible" : "hidden" }}
                className={cn(face, "rounded-r-pui-md bg-linear-to-r from-pui-foreground/[0.06] via-transparent to-transparent shadow-pui-sm")}
              >
                <div className="relative size-full">{front}</div>
              </div>
              {back !== undefined ? (
                <div
                  aria-hidden={backShown ? undefined : true}
                  style={{ visibility: backShown ? "visible" : "hidden", transform: "rotateY(180deg)" }}
                  className={cn(face, "rounded-l-pui-md shadow-pui-sm")}
                >
                  <div className="relative size-full">{back}</div>
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-pui-foreground/[0.08] to-transparent" />
                </div>
              ) : null}
            </motion.div>
          );
        })}
        {/* Page corners: click (or, without the buttons, Tab to) the outer edge to turn. */}
        {spread > 0 ? (
          <button
            type="button"
            tabIndex={controls ? -1 : 0}
            aria-label="Previous page"
            onClick={() => go(spread - 1)}
            onKeyDown={onKeys}
            className={cn(corner, "left-0 rounded-l-pui-md bg-linear-to-r")}
          />
        ) : null}
        {spread < last ? (
          <button
            type="button"
            tabIndex={controls ? -1 : 0}
            aria-label="Next page"
            onClick={() => go(spread + 1)}
            onKeyDown={onKeys}
            className={cn(corner, "right-0 rounded-r-pui-md bg-linear-to-l")}
          />
        ) : null}
      </div>
      {controls ? (
        <div className={cn(blockReset, "flex items-center gap-4")}>
          <button type="button" aria-label="Previous page" disabled={spread === 0} onClick={() => go(spread - 1)} onKeyDown={onKeys} className={arrow}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <span aria-live="polite" className="min-w-32 text-center text-xs tabular-nums text-pui-muted-foreground">
            {readout}
          </span>
          <button type="button" aria-label="Next page" disabled={spread === last} onClick={() => go(spread + 1)} onKeyDown={onKeys} className={arrow}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  );
});
