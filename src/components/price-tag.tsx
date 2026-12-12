"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PriceTagProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The price to pay, in major units (12.5 = $12.50). */
  amount: number;
  /** The original price; shows struck through with a saving badge when higher than `amount`. */
  compareAt?: number;
  /** ISO 4217 code. Default "USD". */
  currency?: string;
  /** Default "en-US" (fixed so server and client render the same). */
  locale?: string;
  /** Billing period, e.g. "month" shows "/month". */
  period?: string;
  /** Extra line after the price, e.g. "per seat" or "billed yearly". */
  unit?: React.ReactNode;
  /** Saving badge: "percent" (-20%), "amount" (Save $10) or "none". Default "percent". */
  discount?: "percent" | "amount" | "none";
  /** Hide ".00" on whole amounts. Default true. */
  trimZeroCents?: boolean;
  /** Text for a zero amount. Default "Free". */
  freeLabel?: string;
  /** Default "md". */
  size?: "sm" | "md" | "lg" | "xl";
}

const sizes = {
  sm: { main: "text-base", small: "text-[0.7em]", meta: "text-xs" },
  md: { main: "text-2xl", small: "text-[0.6em]", meta: "text-xs" },
  lg: { main: "text-4xl", small: "text-[0.5em]", meta: "text-sm" },
  xl: { main: "text-5xl", small: "text-[0.45em]", meta: "text-sm" },
} as const;

/**
 * A price that reads at a glance: a large whole number with a smaller currency sign and cents, the
 * old price struck through with what you save, a period and unit line, and "Free" for zero. Screen
 * readers hear one sentence ("Now $16, was $20, per month"), and changing plans rolls the number.
 */
export const PriceTag = React.forwardRef<HTMLSpanElement, PriceTagProps>(function PriceTag(
  {
    amount,
    compareAt,
    currency = "USD",
    locale = "en-US",
    period,
    unit,
    discount = "percent",
    trimZeroCents = true,
    freeLabel = "Free",
    size = "md",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const formatter = (n: number) => {
    const whole = trimZeroCents && Number.isInteger(n);
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: whole ? 0 : undefined,
      maximumFractionDigits: whole ? 0 : undefined,
    });
  };
  const format = (n: number) => formatter(n).format(n);
  const parts = formatter(amount).formatToParts(amount);
  const text = amount === 0 ? freeLabel : format(amount);
  const was = compareAt !== undefined && compareAt > amount ? compareAt : null;
  const onSale = was !== null;
  const save = was !== null ? was - amount : 0;
  const saveText =
    was === null || discount === "none"
      ? ""
      : discount === "percent"
        ? `-${Math.round((save / was) * 100)}%`
        : `Save ${format(save)}`;
  const s = sizes[size];
  const sentence = [
    was !== null ? `Now ${text}, was ${format(was)}` : text,
    period ? `per ${period}` : "",
    typeof unit === "string" ? unit : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <span
      ref={ref}
      data-size={size}
      data-sale={onSale ? "" : undefined}
      {...props}
      className={cn(blockReset, "inline-flex flex-col gap-0.5 text-pui-foreground", className)}
    >
      <span className={cn(blockReset, "sr-only")}>{sentence}</span>
      <span aria-hidden="true" className={cn(blockReset, "inline-flex flex-wrap items-baseline gap-x-2 gap-y-1")}>
        <span className={cn(blockReset, "relative inline-flex overflow-hidden font-semibold tracking-tight tabular-nums", s.main)}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={text}
              initial={reduced ? false : { y: "60%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { y: "-60%", opacity: 0 }}
              transition={springs.snappy}
              className={cn(blockReset, "inline-flex items-start leading-none")}
            >
              {amount === 0
                ? freeLabel
                : parts.map((p, i) =>
                    p.type === "currency" || p.type === "fraction" || p.type === "decimal" ? (
                      <span key={i} className={cn(blockReset, "mt-[0.12em] font-medium", s.small)}>
                        {p.value}
                      </span>
                    ) : (
                      <span key={i} className={blockReset}>
                        {p.value}
                      </span>
                    ),
                  )}
            </motion.span>
          </AnimatePresence>
        </span>
        {period && amount !== 0 ? <span className={cn(blockReset, "text-pui-muted-foreground", s.meta)}>/{period}</span> : null}
        {onSale ? (
          <span className={cn(blockReset, "text-pui-muted-foreground line-through decoration-pui-muted-foreground/70", s.meta)}>
            {was !== null ? format(was) : null}
          </span>
        ) : null}
        {onSale && saveText ? (
          <motion.span
            initial={reduced ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={springs.bouncy}
            className={cn(blockReset, "inline-flex h-5 items-center rounded-pui-full bg-pui-success/12 px-1.5 text-[11px] font-semibold text-pui-success-text")}
          >
            {saveText}
          </motion.span>
        ) : null}
      </span>
      {unit ? <span aria-hidden={typeof unit === "string" ? "true" : undefined} className={cn(blockReset, "text-pui-muted-foreground", s.meta)}>{unit}</span> : null}
    </span>
  );
});
