"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface SwatchFanItem {
  /** Value reported by onValueChange. */
  value: string;
  /** Visible name of the palette. */
  label: string;
  /** CSS colors, top to bottom. One color makes a single paint chip. */
  colors: string[];
  disabled?: boolean;
}

export interface SwatchFanProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  swatches: SwatchFanItem[];
  /** Controlled selected value. */
  value?: string | null;
  /** Initial value when uncontrolled. Default the first swatch. */
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Total fan angle in degrees when spread. Default 64. */
  spread?: number;
  /** Force the fan open (true) or stacked (false). Default: spread on hover and focus. */
  fanned?: boolean;
  /** Default "md". */
  size?: "sm" | "md";
  /** Show the selected palette's name under the fan. Default true. */
  showValue?: boolean;
}

const CARD = {
  sm: { box: "w-12 h-32", label: "h-6 text-[0.6rem]", h: 128, w: 48 },
  md: { box: "w-16 h-44", label: "h-8 text-[0.7rem]", h: 176, w: 64 },
} as const;

/**
 * A fan of paint-chip cards for choosing between a few curated palettes (brand themes, chart
 * schemes, room colors). The stack spreads on hover or focus, the chosen card lifts out, and the
 * whole thing is a radiogroup: arrow keys move and select, Home and End jump, and each card names
 * its palette. Reduced motion keeps the fan spread and skips the springs.
 */
export const SwatchFan = React.forwardRef<HTMLDivElement, SwatchFanProps>(function SwatchFan(
  { swatches, value: valueProp, defaultValue, onValueChange, spread = 64, fanned, size = "md", showValue = true, className, onPointerEnter, onPointerLeave, onFocus, onBlur, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue: defaultValue !== undefined ? defaultValue : (swatches.find((s) => !s.disabled)?.value ?? null),
    onChange: (next) => {
      if (next !== null) onValueChange?.(next);
    },
  });
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const cardRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const open = fanned ?? (reduced || hovered || focused);
  const n = swatches.length;
  const step = n > 1 ? (open ? spread / (n - 1) : 3) : 0;
  const card = CARD[size];
  const reach = Math.sin(((spread / 2) * Math.PI) / 180) * card.h;
  const selectedIndex = swatches.findIndex((s) => s.value === value);
  const tabIndexOf = (i: number) => (selectedIndex >= 0 ? i === selectedIndex : i === swatches.findIndex((s) => !s.disabled));
  const selected = selectedIndex >= 0 ? swatches[selectedIndex] : undefined;

  const move = (from: number, dir: 1 | -1 | "first" | "last") => {
    const order = swatches.map((_, i) => i).filter((i) => !swatches[i]?.disabled);
    if (order.length === 0) return;
    let next: number;
    if (dir === "first") next = order[0] as number;
    else if (dir === "last") next = order[order.length - 1] as number;
    else {
      const at = order.indexOf(from);
      next = order[(at + dir + order.length) % order.length] as number;
    }
    const target = swatches[next];
    if (!target) return;
    setValue(target.value);
    cardRefs.current[next]?.focus();
  };

  return (
    <div
      ref={ref}
      role="radiogroup"
      data-state={open ? "fanned" : "stacked"}
      {...props}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setHovered(false);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        setFocused(true);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      className={cn(blockReset, "inline-flex flex-col items-center gap-3", className)}
    >
      <div className={cn(blockReset, "relative pt-5")} style={{ width: card.w + reach * 2 + 16, height: card.h + 20 + 8 }}>
        {swatches.map((swatch, i) => {
          const isSelected = swatch.value === value;
          const angle = (i - (n - 1) / 2) * step;
          return (
            <motion.button
              key={swatch.value}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={swatch.label}
              disabled={swatch.disabled}
              tabIndex={tabIndexOf(i) ? 0 : -1}
              initial={false}
              animate={{ rotate: angle, y: isSelected ? -16 : 0 }}
              whileHover={reduced || swatch.disabled ? undefined : { y: isSelected ? -18 : -8 }}
              transition={reduced ? { duration: 0 } : springs.smooth}
              onClick={() => setValue(swatch.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowDown") move(i, 1);
                else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(i, -1);
                else if (e.key === "Home") move(i, "first");
                else if (e.key === "End") move(i, "last");
                else return;
                e.preventDefault();
              }}
              style={{ marginLeft: -card.w / 2, transformOrigin: "50% 100%", zIndex: isSelected ? n + 1 : i + 1 }}
              className={cn(
                controlReset,
                focusRing,
                card.box,
                "absolute bottom-2 left-1/2 flex cursor-pointer flex-col overflow-hidden rounded-pui-lg border bg-pui-surface shadow-pui-md disabled:cursor-not-allowed disabled:opacity-50",
                isSelected ? "border-pui-ring shadow-pui-xl" : "border-pui-border",
              )}
            >
              <span aria-hidden="true" className={cn(blockReset, "flex min-h-0 flex-1 flex-col")}>
                {swatch.colors.map((color, c) => (
                  <span key={`${color}-${c}`} className={cn(blockReset, "min-h-0 flex-1")} style={{ background: color }} />
                ))}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  blockReset,
                  card.label,
                  "flex shrink-0 items-center justify-center gap-0.5 border-t border-pui-border px-1 font-semibold text-pui-foreground",
                )}
              >
                {isSelected ? <CheckIcon className="size-3 text-pui-primary-text" /> : null}
                <span className={cn(blockReset, "truncate")}>{swatch.label}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
      {showValue && selected ? (
        <span aria-hidden="true" className={cn(blockReset, "flex items-center gap-2 text-sm text-pui-muted-foreground")}>
          <span className={cn(blockReset, "flex -space-x-1")}>
            {selected.colors.map((color, c) => (
              <span key={`${color}-${c}`} className={cn(blockReset, "size-3.5 rounded-full ring-2 ring-pui-background")} style={{ background: color }} />
            ))}
          </span>
          <span className={cn(blockReset, "font-medium text-pui-foreground")}>{selected.label}</span>
        </span>
      ) : null}
    </div>
  );
});
