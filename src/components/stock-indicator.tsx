"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { BellIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type StockLevel = "in" | "low" | "out";
export interface StockIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Units available. 0 or less is out of stock. */
  quantity: number;
  /** At or below this many units the indicator turns "low". Default 10. */
  lowThreshold?: number;
  /** Units a full bar represents. Default twice `lowThreshold`. */
  capacity?: number;
  /** Number of bar segments. Default 10. */
  segments?: number;
  /** Shown when out of stock, e.g. "Back Dec 12". */
  restock?: React.ReactNode;
  /** Shows a "Notify me" button when out of stock. */
  onNotify?: () => void;
  /** Hides the segmented bar. */
  hideBar?: boolean;
}
// Maps a quantity to a stock level.
function stockLevel(quantity: number, lowThreshold = 10): StockLevel {
  if (quantity <= 0) return "out";
  return quantity <= lowThreshold ? "low" : "in";
}
const tone: Record<StockLevel, { dot: string; text: string; bar: string }> = {
  in: { dot: "bg-pui-success", text: "text-pui-success-text", bar: "bg-pui-success" },
  low: { dot: "bg-pui-warning", text: "text-pui-warning-text", bar: "bg-pui-warning" },
  out: { dot: "bg-pui-muted-foreground", text: "text-pui-muted-foreground", bar: "bg-pui-muted-foreground" },
};
/**
 * Honest stock urgency for product pages: "In stock", "Only 3 left" or "Out of stock" with a
 * segmented bar that drains as stock runs low, a pulsing dot when scarce, a restock date and a
 * "Notify me" action instead of a dead end.
 */
export const StockIndicator = React.forwardRef<HTMLDivElement, StockIndicatorProps>(function StockIndicator(
  { quantity, lowThreshold = 10, capacity, segments = 10, restock, onNotify, hideBar = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const level = stockLevel(quantity, lowThreshold);
  const max = Math.max(1, capacity ?? lowThreshold * 2);
  const filled = level === "out" ? 0 : Math.max(1, Math.min(segments, Math.round((quantity / max) * segments)));
  const t = tone[level];
  const label = level === "out" ? "Out of stock" : level === "low" ? (quantity === 1 ? "Only 1 left" : `Only ${quantity} left`) : "In stock";
  return (
    <div ref={ref} data-level={level} {...props} className={cn(blockReset, "inline-flex flex-col gap-2 text-sm", className)}>
      <div className={cn(blockReset, "flex flex-wrap items-center gap-x-2 gap-y-1")}>
        <span aria-hidden="true" className={cn(blockReset, "relative inline-flex size-2.5")}>
          {level === "low" && !reduced ? (
            <motion.span
              className={cn(blockReset, "absolute inset-0 rounded-full", t.dot)}
              animate={{ scale: [1, 2.2], opacity: [0.55, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            />
          ) : null}
          <span className={cn(blockReset, "relative inline-flex size-2.5 rounded-full", t.dot)} />
        </span>
        <span className={cn("font-medium", t.text)}>{label}</span>
        {level === "in" && quantity <= max ? <span className="text-pui-muted-foreground">· {quantity} available</span> : null}
        {level === "out" && restock ? <span className="text-pui-muted-foreground">· {restock}</span> : null}
      </div>
      {!hideBar ? (
        <div
          role="meter"
          aria-label="Stock level"
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={Math.max(0, Math.min(max, quantity))}
          aria-valuetext={label}
          className={cn(blockReset, "flex w-full min-w-40 gap-1")}
        >
          {Array.from({ length: segments }, (_, i) => (
            <span key={i} className={cn(blockReset, "relative h-1.5 flex-1 overflow-hidden rounded-pui-full bg-pui-muted")}>
              <motion.span
                className={cn(blockReset, "absolute inset-0 origin-left rounded-pui-full", t.bar)}
                initial={false}
                animate={{ scaleX: i < filled ? 1 : 0 }}
                transition={reduced ? { duration: 0 } : { ...springs.smooth, delay: i * 0.025 }}
              />
            </span>
          ))}
        </div>
      ) : null}
      {level === "out" && onNotify ? (
        <button
          type="button"
          onClick={onNotify}
          className={cn(
            controlReset,
            focusRing,
            "inline-flex h-8 w-fit cursor-pointer items-center gap-1.5 rounded-pui-md border border-pui-border bg-pui-surface px-3 text-xs font-medium text-pui-foreground hover:bg-pui-muted",
          )}
        >
          <BellIcon className="size-3.5" />
          Notify me when it&rsquo;s back
        </button>
      ) : null}
    </div>
  );
});
