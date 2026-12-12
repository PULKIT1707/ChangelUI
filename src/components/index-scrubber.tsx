"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface IndexScrubberProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "onChange"> {
  /** Called with the chosen section key while scrubbing, clicking or using the keyboard. */
  onSelect: (key: string) => void;
  /** Section keys in order. Default A to Z plus "#". */
  letters?: readonly string[];
  /** Keys that have a section. Missing ones are dimmed and skipped. Default: all. */
  available?: readonly string[];
  /** The section in view (from your scroll position), shown as the current value. */
  value?: string;
  /** Show the large letter bubble while scrubbing. Default true. */
  bubble?: boolean;
  /** Accessible name. Default "Jump to section". */
  label?: string;
}

const AZ = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"];

/**
 * The A-Z index from phone contact lists for any long list: press and drag down the rail to jump
 * section by section with a big letter bubble, or focus it and use the arrow keys or type a letter.
 * Letters without a section are dimmed and skipped, so it never jumps to nothing.
 */
export const IndexScrubber = React.forwardRef<HTMLDivElement, IndexScrubberProps>(function IndexScrubber(
  { onSelect, letters = AZ, available, value, bubble = true, label = "Jump to section", className, onKeyDown, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const railRef = React.useRef<HTMLDivElement>(null);
  const [scrub, setScrub] = React.useState<string | null>(null);
  const [picked, setPicked] = React.useState<string | null>(null);
  const lastRef = React.useRef<string | null>(null);
  const has = React.useCallback((key: string) => !available || available.includes(key), [available]);
  const enabled = letters.filter(has);
  const current = scrub ?? value ?? picked;
  const currentIndex = current ? letters.indexOf(current) : -1;

  const nearestAvailable = (index: number): string | null => {
    for (let d = 0; d < letters.length; d++) {
      const after = letters[index + d];
      if (after !== undefined && has(after)) return after;
      const before = letters[index - d];
      if (before !== undefined && has(before)) return before;
    }
    return null;
  };

  const pick = (key: string | null) => {
    if (!key || key === lastRef.current) return;
    lastRef.current = key;
    setPicked(key);
    onSelect(key);
  };

  const fromPointer = (clientY: number) => {
    const rail = railRef.current;
    if (!rail) return null;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(0.9999, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
    return nearestAvailable(Math.floor(ratio * letters.length));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    lastRef.current = null;
    const key = fromPointer(event.clientY);
    setScrub(key);
    pick(key);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (scrub === null) return;
    const key = fromPointer(event.clientY);
    if (key && key !== scrub) setScrub(key);
    pick(key);
  };
  const end = () => {
    setScrub(null);
    lastRef.current = null;
  };

  const step = (dir: 1 | -1) => {
    const at = current ? enabled.indexOf(current) : -1;
    const next = enabled[at === -1 ? (dir === 1 ? 0 : enabled.length - 1) : Math.min(enabled.length - 1, Math.max(0, at + dir))];
    pick(next ?? null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const typed = event.key.length === 1 ? event.key.toUpperCase() : "";
    lastRef.current = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") step(-1);
    else if (event.key === "Home") pick(enabled[0] ?? null);
    else if (event.key === "End") pick(enabled[enabled.length - 1] ?? null);
    else if (typed && letters.includes(typed)) pick(nearestAvailable(letters.indexOf(typed)));
    else return;
    event.preventDefault();
  };

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={Math.max(0, letters.length - 1)}
      aria-valuenow={Math.max(0, currentIndex)}
      aria-valuetext={current ? `Section ${current}` : "No section"}
      data-scrubbing={scrub !== null ? "" : undefined}
      {...props}
      onKeyDown={handleKeyDown}
      className={cn(
        blockReset,
        focusRing,
        "relative inline-flex touch-none flex-col items-center rounded-pui-full py-1 select-none",
        className,
      )}
    >
      <div
        ref={railRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        className={cn(
          blockReset,
          "flex cursor-pointer flex-col items-center rounded-pui-full px-0.5 transition-colors duration-(--pui-duration-fast)",
          scrub !== null && "bg-pui-muted",
        )}
      >
        {letters.map((key) => {
          const on = has(key);
          const active = key === current;
          return (
            <span
              key={key}
              aria-hidden="true"
              data-key={key}
              data-active={active ? "" : undefined}
              className={cn(
                blockReset,
                "grid h-[15px] w-5 place-items-center rounded-pui-full text-[10px] leading-none font-semibold tabular-nums transition-colors duration-(--pui-duration-fast)",
                !on && "text-pui-muted-foreground/40",
                on && !active && "text-pui-primary-text",
                active && "bg-pui-primary text-pui-primary-foreground",
              )}
            >
              {key}
            </span>
          );
        })}
      </div>
      <AnimatePresence>
        {bubble && scrub !== null ? (
          <motion.span
            key="bubble"
            aria-hidden="true"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.6, x: reduced ? 0 : 8 }}
            animate={{ opacity: 1, scale: 1, x: 0, top: `${((letters.indexOf(scrub) + 0.5) / letters.length) * 100}%` }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
            transition={reduced ? { duration: 0 } : springs.snappy}
            className={cn(
              blockReset,
              "pointer-events-none absolute right-full mr-3 grid size-14 -translate-y-1/2 place-items-center rounded-pui-full bg-pui-foreground/80 text-2xl font-semibold text-pui-background shadow-pui-lg backdrop-blur-sm",
            )}
          >
            {scrub}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
