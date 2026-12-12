"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useDocumentVisible } from "../lib/use-document-visible";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface LogoSwapLogo {
  /** Company name: the accessible text for the logo. */
  name: string;
  /** The mark itself (an <img>, inline SVG or styled wordmark). Defaults to the name. */
  logo?: React.ReactNode;
}

export interface LogoSwapProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  logos: LogoSwapLogo[];
  /** Slots visible at once. Default 6. */
  slots?: number;
  /** Columns from the small breakpoint up (two below it). Default 3. */
  columns?: number;
  /** Seconds between swaps (one slot changes per swap). Default 2.4. */
  interval?: number;
  /** Show the pause / play button. Default true. */
  showControl?: boolean;
  /** Accessible name of the list. Default "Customers". */
  label?: string;
}

/** A slot order that hops around the grid so neighbours rarely swap back to back. */
function slotOrder(n: number): number[] {
  const step = [5, 3, 7, 2].find((s) => n % s !== 0 && s < n) ?? 1;
  return Array.from({ length: n }, (_, i) => (i * step) % n);
}

/**
 * A "trusted by" grid that shows more logos than fit: one slot at a time cross-fades to the next
 * logo from the pool, so the strip stays calm and readable. It pauses on hover, focus, when off
 * screen or with the pause button, and the full list is always available to assistive tech.
 */
export const LogoSwap = React.forwardRef<HTMLDivElement, LogoSwapProps>(function LogoSwap(
  {
    logos,
    slots = 6,
    columns = 3,
    interval = 2.4,
    showControl = true,
    label = "Customers",
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const inView = useInViewTrigger(localRef, { once: false });
  const visible = useDocumentVisible();
  const count = Math.max(1, Math.min(logos.length || 1, Math.round(slots) || 1));
  const [shown, setShown] = React.useState<number[]>(() => Array.from({ length: count }, (_, i) => i));
  const [paused, setPaused] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const cursor = React.useRef(count);
  const tick = React.useRef(0);
  const rotates = logos.length > count && !reduced;
  const running = rotates && !paused && !hovered && inView && visible;

  React.useEffect(() => {
    setShown(Array.from({ length: count }, (_, i) => i));
    cursor.current = count;
    tick.current = 0;
  }, [count, logos.length]);

  React.useEffect(() => {
    if (!running) return;
    const order = slotOrder(count);
    const id = setInterval(() => {
      setShown((prev) => {
        const slot = order[tick.current % order.length]!;
        tick.current += 1;
        let next = cursor.current % logos.length;
        for (let guard = 0; prev.includes(next) && guard < logos.length; guard++) next = (next + 1) % logos.length;
        cursor.current = next + 1;
        const copy = prev.slice();
        copy[slot] = next;
        return copy;
      });
    }, Math.max(0.8, interval) * 1000);
    return () => clearInterval(id);
  }, [running, count, interval, logos.length]);

  return (
    <div
      ref={mergedRef}
      data-state={!rotates ? "static" : running ? "playing" : "paused"}
      {...props}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setHovered(false);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        setHovered(true);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false);
      }}
      style={{ ...style, "--pui-ls-cols": Math.max(1, Math.min(count, Math.round(columns) || 3)) } as React.CSSProperties}
      className={cn(blockReset, "relative", className)}
    >
      <ul aria-label={label} className="sr-only">
        {logos.map((l) => (
          <li key={l.name}>{l.name}</li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className={cn(
          blockReset,
          "grid grid-cols-2 gap-px overflow-hidden rounded-pui-xl border border-pui-border bg-pui-border sm:[grid-template-columns:repeat(var(--pui-ls-cols),minmax(0,1fr))]",
        )}
      >
        {shown.map((idx, slot) => {
          const l = logos[idx];
          return (
            <div
              key={slot}
              className={cn(blockReset, "relative grid h-20 place-items-center overflow-hidden bg-pui-background px-4 text-pui-muted-foreground")}
            >
              <AnimatePresence initial={false} mode="popLayout">
                {l ? (
                  <motion.div
                    key={idx}
                    className="flex items-center justify-center"
                    initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
                    transition={{ duration: 0.55, ease: easings.out }}
                  >
                    {l.logo ?? <span className="text-lg font-semibold tracking-tight">{l.name}</span>}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      {showControl && rotates ? (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className={cn(
            blockReset,
            "absolute -bottom-3 right-3 inline-flex h-6 items-center gap-1 rounded-full border border-pui-border bg-pui-background px-2.5 text-[11px] font-medium text-pui-muted-foreground shadow-sm hover:text-pui-foreground",
            focusRing,
          )}
        >
          <svg aria-hidden="true" viewBox="0 0 10 10" className="size-2.5" fill="currentColor">
            {paused ? <path d="M2 1.2v7.6L8.6 5z" /> : <path d="M2 1h2.2v8H2zM5.8 1H8v8H5.8z" />}
          </svg>
          {paused ? "Play logos" : "Pause logos"}
        </button>
      ) : null}
    </div>
  );
});
