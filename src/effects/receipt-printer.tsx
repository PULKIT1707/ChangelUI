"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { blockReset } from "../lib/styles";
import type { Trigger } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface ReceiptPrinterProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"> {
  /** What is printed on the paper (lines, totals, a thank-you). */
  children: React.ReactNode;
  /** When printing starts. Default "inView". */
  trigger?: Trigger;
  /** Seconds the paper takes to come out. Default 2.4. */
  duration?: number;
  /** Motor steps: the paper feeds in this many short jerks, like a real printer (1..40). Default 14. */
  steps?: number;
  /** Seconds before printing starts. Default 0.2. */
  delay?: number;
  /** Draw the printer body with its slot above the paper. Default true. */
  housing?: boolean;
  /** Small text on the printer body. */
  label?: React.ReactNode;
  /** Torn zigzag bottom edge. Default true. */
  zigzag?: boolean;
  /** Called once the paper is fully out. */
  onPrinted?: () => void;
}
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
/**
 * Stepped easing: each step moves quickly and then rests, so the paper feeds in short jerks.
 * `t` and the result run 0..1; the curve is monotonic and ends at exactly 1.
 */
export function stepFeed(steps: number): (t: number) => number {
  const n = Math.round(clamp(steps, 1, 40));
  return (t: number) => {
    if (t >= 1) return 1;
    const k = Math.max(0, t) * n;
    const f = Math.floor(k);
    return (f + Math.min(1, (k - f) * 2.5)) / n;
  };
}
/**
 * Receipt printer: the paper feeds out of a printer slot in short, motor-like steps, leading with a
 * torn zigzag edge, then settles. The receipt content is real text in the DOM the whole time and the
 * root is aria-busy while printing. Under reduced motion the receipt is simply there.
 */
export const ReceiptPrinter = React.forwardRef<HTMLDivElement, ReceiptPrinterProps>(function ReceiptPrinter(
  { children, trigger = "inView", duration = 2.4, steps = 14, delay = 0.2, housing = true, label, zigzag = true, onPrinted, className, ...props },
  ref,
) {
  const localRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once: true });
  const reduced = usePrefersReducedMotion();
  const [done, setDone] = React.useState(false);
  const shown = active || reduced;
  const ease = React.useMemo(() => stepFeed(steps), [steps]);
  const id = React.useId().replace(/:/g, "");
  const printing = shown && !done && !reduced;
  const onPrintedRef = useLatestRef(onPrinted);
  React.useEffect(() => {
    // Reduced motion skips the feed, so report the receipt as printed straight away.
    if (reduced && shown && !done) {
      setDone(true);
      onPrintedRef.current?.();
    }
  }, [reduced, shown, done, onPrintedRef]);
  return (
    <div
      ref={mergedRef}
      aria-busy={printing || undefined}
      data-state={reduced || done ? "printed" : shown ? "printing" : "idle"}
      {...props}
      className={cn(blockReset, "relative flex w-full max-w-xs flex-col items-center", className)}
    >
      {housing ? (
        <div
          className={cn(
            blockReset,
            "relative z-10 flex h-14 w-[calc(100%+1.5rem)] items-start justify-between rounded-pui-xl border border-pui-border bg-pui-muted px-4 pt-2.5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--pui-background)_60%,transparent),0_6px_14px_-8px_color-mix(in_oklab,var(--pui-foreground)_40%,transparent)]",
          )}
        >
          <span className={cn(blockReset, "text-[10px] font-semibold uppercase tracking-[0.2em] text-pui-muted-foreground")}>{label}</span>
          <span aria-hidden="true" className={cn(blockReset, "flex items-center gap-1.5")}>
            <motion.span
              className={cn(blockReset, "block size-2 rounded-pui-full", printing ? "bg-pui-success" : "bg-pui-border")}
              animate={printing ? { opacity: [1, 0.35, 1] } : { opacity: 1 }}
              transition={printing ? { duration: 0.6, repeat: Infinity } : { duration: 0.2 }}
            />
          </span>
          <span aria-hidden="true" className={cn(blockReset, "absolute inset-x-5 bottom-2.5 block h-1.5 rounded-pui-full bg-pui-foreground/80")} />
        </div>
      ) : null}
      <div className={cn(blockReset, "relative -mt-4 w-full overflow-hidden px-1 pb-3", housing ? "pt-1" : null)}>
        <motion.div
          initial={reduced ? false : { y: "-102%" }}
          animate={{ y: shown ? "0%" : "-102%" }}
          transition={reduced ? { duration: 0 } : { duration: clamp(duration, 0.3, 20), delay, ease }}
          onAnimationComplete={() => {
            if (shown && !done) {
              setDone(true);
              onPrinted?.();
            }
          }}
          className={cn(blockReset, "relative")}
        >
          <motion.div
            animate={done && !reduced ? { rotate: [0, -0.8, 0.4, 0] } : { rotate: 0 }}
            transition={{ duration: 0.6 }}
            style={{ transformOrigin: "50% 0%" }}
            className={cn(
              blockReset,
              "relative bg-pui-surface px-5 pb-5 pt-8 font-mono text-[13px] leading-relaxed text-pui-foreground shadow-[0_10px_18px_-10px_color-mix(in_oklab,var(--pui-foreground)_35%,transparent)]",
              zigzag ? null : "rounded-b-pui-md",
            )}
          >
            {children}
          </motion.div>
          {zigzag ? (
            <svg aria-hidden="true" width="100%" height="8" className={cn(blockReset, "-mt-px block")}>
              <defs>
                <pattern id={`pui-zig-${id}`} width="12" height="8" patternUnits="userSpaceOnUse">
                  <path d="M0 0 L6 8 L12 0 Z" fill="var(--pui-surface)" />
                </pattern>
              </defs>
              <rect width="100%" height="8" fill={`url(#pui-zig-${id})`} />
            </svg>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
});
