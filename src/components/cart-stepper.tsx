"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { MinusIcon, PlusIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CartStepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: number;
  /** Default 0. */
  defaultValue?: number;
  onValueChange?: (quantity: number) => void;
  /** Most units one order may hold. Default 99. */
  max?: number;
  /** Product name used in the accessible labels, e.g. "Avocado". */
  itemLabel: string;
  /** Text of the collapsed button. Default "Add". */
  addLabel?: string;
  /** Unit after the quantity, e.g. "kg". */
  unit?: string;
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
}

const HEIGHT: Record<NonNullable<CartStepperProps["size"]>, string> = { sm: "h-8 text-xs", md: "h-9 text-sm", lg: "h-11 text-base" };
const SQUARE: Record<NonNullable<CartStepperProps["size"]>, string> = { sm: "size-8", md: "size-9", lg: "size-11" };

function TrashIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
    </svg>
  );
}

/**
 * Add-to-cart control from grocery and food delivery apps: an Add button that springs open into a
 * minus / quantity / plus stepper, rolls the number up or down, swaps minus for a trash icon at one
 * unit and folds back into Add at zero, keeping keyboard focus in place throughout.
 */
export const CartStepper = React.forwardRef<HTMLDivElement, CartStepperProps>(function CartStepper(
  { value: valueProp, defaultValue = 0, onValueChange, max = 99, itemLabel, addLabel = "Add", unit, size = "md", disabled = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [qty, setQty] = useControllableState<number>({ value: valueProp, defaultValue, onChange: onValueChange, name: "CartStepper" });
  const [dir, setDir] = React.useState(1);
  const addRef = React.useRef<HTMLButtonElement>(null);
  const plusRef = React.useRef<HTMLButtonElement>(null);
  const focusNext = React.useRef<"add" | "plus" | null>(null);

  React.useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    (target === "add" ? addRef : plusRef).current?.focus();
  }, [qty]);

  const change = (delta: number) => {
    const next = Math.max(0, Math.min(max, qty + delta));
    if (next === qty) return;
    setDir(delta > 0 ? 1 : -1);
    if (qty === 0 && next > 0) focusNext.current = "plus";
    if (next === 0) focusNext.current = "add";
    setQty(next);
  };

  const open = qty > 0;
  const atMax = qty >= max;
  const spring = reduced ? { duration: 0 } : springs.layout;
  return (
    <div
      ref={ref}
      role="group"
      aria-label={`${itemLabel} quantity`}
      {...props}
      data-state={open ? "open" : "closed"}
      className={cn(blockReset, "inline-flex", className)}
    >
      <motion.div
        layout={!reduced}
        transition={spring}
        className={cn(
          blockReset,
          "inline-flex items-center overflow-hidden rounded-pui-full font-semibold shadow-sm",
          HEIGHT[size],
          open ? "bg-pui-primary text-pui-primary-foreground" : "bg-pui-surface text-pui-primary ring-1 ring-pui-border",
          disabled && "opacity-50",
        )}
      >
        {open ? (
          <>
            <button
              type="button"
              disabled={disabled}
              onClick={() => change(-1)}
              aria-label={qty === 1 ? `Remove ${itemLabel} from cart` : `Remove one ${itemLabel}`}
              className={cn(controlReset, focusRing, "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pui-full transition-colors hover:bg-pui-primary-foreground/15", SQUARE[size])}
            >
              {qty === 1 ? <TrashIcon className={cn(blockReset, "size-4")} /> : <MinusIcon className={cn(blockReset, "size-4")} />}
            </button>
            <output
              aria-live="polite"
              aria-label={`${qty}${unit ? ` ${unit}` : ""} ${itemLabel} in cart`}
              className={cn(blockReset, "relative inline-flex min-w-7 items-center justify-center overflow-hidden tabular-nums")}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={qty}
                  initial={reduced ? false : { y: dir > 0 ? "100%" : "-100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={reduced ? undefined : { y: dir > 0 ? "-100%" : "100%", opacity: 0 }}
                  transition={reduced ? { duration: 0 } : springs.snappy}
                  className={cn(blockReset, "inline-block")}
                >
                  {qty}
                </motion.span>
              </AnimatePresence>
              {unit ? <span className={cn(blockReset, "ml-0.5 text-[0.8em] font-medium opacity-80")}>{unit}</span> : null}
            </output>
            <button
              ref={plusRef}
              type="button"
              disabled={disabled || atMax}
              onClick={() => change(1)}
              aria-label={`Add one ${itemLabel}`}
              title={atMax ? `Limit ${max} per order` : undefined}
              className={cn(
                controlReset,
                focusRing,
                "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pui-full transition-colors hover:bg-pui-primary-foreground/15 disabled:cursor-not-allowed disabled:opacity-40",
                SQUARE[size],
              )}
            >
              <PlusIcon className={cn(blockReset, "size-4")} />
            </button>
          </>
        ) : (
          <button
            ref={addRef}
            type="button"
            disabled={disabled}
            onClick={() => change(1)}
            aria-label={`${addLabel} ${itemLabel} to cart`}
            className={cn(controlReset, focusRing, "inline-flex h-full cursor-pointer items-center gap-1.5 rounded-pui-full px-3.5 transition-colors hover:bg-pui-primary/10")}
          >
            <PlusIcon className={cn(blockReset, "size-4")} />
            {addLabel}
          </button>
        )}
      </motion.div>
    </div>
  );
});
