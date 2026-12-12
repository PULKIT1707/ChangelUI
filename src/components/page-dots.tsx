"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PageDotsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Number of pages. */
  count: number;
  /** Zero-based active page. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  /** Dots shown at once; more pages shrink the edge dots and slide the window. Default 7. */
  maxVisible?: number;
  /** 0 to 1: fills the active pill, for autoplay timers. */
  progress?: number;
  /** "light" for use over photos and video. Default "default". */
  variant?: "default" | "light";
  /** Group name. Default "Pages". */
  label?: string;
  /** Default (i, n) => `Page ${i} of ${n}`. */
  getDotLabel?: (index: number, count: number) => string;
}

const defaultDotLabel = (i: number, n: number) => `Page ${i} of ${n}`;

/**
 * Carousel and onboarding pagination: the active dot stretches into a pill (optionally filling as
 * an autoplay timer), long sets keep a sliding window with shrinking edge dots instead of a row of
 * thirty, and every dot is a labelled button with arrow-key, Home and End support.
 */
export const PageDots = React.forwardRef<HTMLDivElement, PageDotsProps>(function PageDots(
  {
    count,
    value: valueProp,
    defaultValue = 0,
    onValueChange,
    maxVisible = 7,
    progress,
    variant = "default",
    label = "Pages",
    getDotLabel = defaultDotLabel,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const total = Math.max(0, Math.floor(count));
  const [raw, setValue] = useControllableState<number>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
    name: "PageDots",
  });
  const value = Math.min(Math.max(0, raw), Math.max(0, total - 1));
  const groupRef = React.useRef<HTMLDivElement>(null);
  const merged = React.useMemo(() => mergeRefs(groupRef, ref), [ref]);
  const windowSize = Math.max(3, Math.min(maxVisible, total));
  const start = total <= windowSize ? 0 : Math.min(Math.max(0, value - Math.floor(windowSize / 2)), total - windowSize);
  const visible = Array.from({ length: Math.min(windowSize, total) }, (_, i) => start + i);
  const moreBefore = start > 0;
  const moreAfter = start + windowSize < total;

  const go = (index: number) => {
    const next = Math.min(Math.max(0, index), total - 1);
    setValue(next);
    requestAnimationFrame(() => groupRef.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus());
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === fwd) go(value + 1);
    else if (event.key === back) go(value - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(total - 1);
    else return;
    event.preventDefault();
  };

  const light = variant === "light";

  return (
    <div
      ref={merged}
      role="group"
      aria-label={label}
      data-variant={variant}
      {...props}
      className={cn(
        blockReset,
        "inline-flex items-center gap-0.5 rounded-pui-full px-1.5 py-1",
        light && "bg-pui-overlay/35 backdrop-blur-sm",
        className,
      )}
    >
      {visible.map((index, i) => {
        const active = index === value;
        const edge = (moreBefore && i === 0) || (moreAfter && i === visible.length - 1);
        const nearEdge = (moreBefore && i === 1) || (moreAfter && i === visible.length - 2);
        const scale = edge ? 0.5 : nearEdge ? 0.75 : 1;
        const fill = active && progress !== undefined ? Math.min(1, Math.max(0, progress)) : null;
        return (
          <motion.button
            key={index}
            layout={!reduced}
            type="button"
            data-index={index}
            aria-label={getDotLabel(index + 1, total)}
            aria-current={active ? "true" : undefined}
            tabIndex={active ? 0 : -1}
            onClick={() => setValue(index)}
            onKeyDown={onKeyDown}
            transition={springs.snappy}
            className={cn(controlReset, focusRing, "group inline-flex h-5 cursor-pointer items-center justify-center rounded-pui-full px-[3px]")}
          >
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ width: active ? 22 : 7, scale: active ? 1 : scale }}
              transition={reduced ? { duration: 0 } : springs.snappy}
              className={cn(
                blockReset,
                "relative block h-[7px] overflow-hidden rounded-pui-full transition-colors",
                fill !== null
                  ? light
                    ? "bg-pui-background/40"
                    : "bg-pui-foreground/20"
                  : active
                    ? light
                      ? "bg-pui-background"
                      : "bg-pui-primary"
                    : light
                      ? "bg-pui-background/55 group-hover:bg-pui-background/80"
                      : "bg-pui-foreground/25 group-hover:bg-pui-foreground/45",
              )}
            >
              {fill !== null ? (
                <span
                  className={cn(blockReset, "absolute inset-y-0 left-0 block rounded-pui-full", light ? "bg-pui-background" : "bg-pui-primary")}
                  style={{ width: `${fill * 100}%` }}
                />
              ) : null}
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
});
