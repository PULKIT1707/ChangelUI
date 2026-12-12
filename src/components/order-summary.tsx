"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { MinusIcon, PlusIcon, XIcon } from "../lib/icons";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface OrderItem {
  id: string;
  name: string;
  /** Unit price in major units (12.5 = $12.50). */
  price: number;
  quantity: number;
  /** "Size M · Navy". */
  variant?: string;
  /** Thumbnail URL; without one the first letter is shown. */
  image?: string;
  /** Highest allowed quantity. Default 99. */
  max?: number;
}

export interface OrderDiscount {
  code: string;
  /** "percent" takes value as 0–100, "amount" in major units. */
  type: "percent" | "amount";
  value: number;
  /** e.g. "15% off your first order". */
  description?: string;
}

export type ApplyCodeResult = { ok: true; discount: OrderDiscount } | { ok: false; message: string };

export interface OrderSummaryProps extends MotionSafeHTMLProps<HTMLDivElement> {
  items: OrderItem[];
  /** ISO 4217 code. Default "USD". */
  currency?: string;
  locale?: string;
  onQuantityChange?: (id: string, quantity: number) => void;
  onRemove?: (id: string) => void;
  /** Validates a promo code; without it the promo field is hidden. */
  onApplyCode?: (code: string) => ApplyCodeResult | Promise<ApplyCodeResult>;
  /** Called when the applied code is removed. */
  onRemoveCode?: (code: string) => void;
  /** A code that is already applied. */
  defaultDiscount?: OrderDiscount;
  /** Flat shipping cost. Default 0. */
  shipping?: number;
  /** Subtotal (after discount) at which shipping becomes free; shows a progress bar. */
  freeShippingThreshold?: number;
  /** Estimated tax rate on the discounted subtotal, e.g. 0.08. */
  taxRate?: number;
  /** Footer slot, usually the checkout button. */
  action?: React.ReactNode;
  /** Default "Order summary". */
  title?: string;
  /** Override any label. */
  labels?: Partial<Record<
    | "subtotal" | "discount" | "shipping" | "free" | "tax" | "total" | "promo" | "apply" | "remove" | "removeCode"
    | "decrease" | "increase" | "quantity" | "freeLeft" | "freeReached" | "empty",
    string
  >>;
}

const defaultLabels = {
  subtotal: "Subtotal",
  discount: "Discount",
  shipping: "Shipping",
  free: "Free",
  tax: "Estimated tax",
  total: "Total",
  promo: "Promo code",
  apply: "Apply",
  remove: "Remove {name}",
  removeCode: "Remove code {code}",
  decrease: "Decrease quantity of {name}",
  increase: "Increase quantity of {name}",
  quantity: "Quantity of {name}",
  freeLeft: "Add {amount} more for free shipping",
  freeReached: "You've unlocked free shipping",
  empty: "Your cart is empty.",
};

const round = (n: number) => Math.round(n * 100) / 100;

/** A money value that rolls to its new amount. */
function Rolling({ value, format, reduced, strong }: { value: number; format: (n: number) => string; reduced: boolean; strong?: boolean }) {
  const text = format(value);
  return (
    <span className={cn(blockReset, "relative inline-flex overflow-hidden tabular-nums", strong && "font-semibold")}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={text}
          initial={reduced ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: "100%", opacity: 0 }}
          transition={reduced ? { duration: 0.1 } : springs.snappy}
          className={cn(blockReset, "inline-block")}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Checkout summary that shows how the total is built: line items with quantity steppers and
 * remove, a promo field with async validation and a removable code chip, a free-shipping progress
 * bar, estimated tax and amounts that roll to their new values. Totals are announced politely.
 */
export const OrderSummary = React.forwardRef<HTMLDivElement, OrderSummaryProps>(function OrderSummary(
  {
    items,
    currency = "USD",
    locale,
    onQuantityChange,
    onRemove,
    onApplyCode,
    onRemoveCode,
    defaultDiscount,
    shipping = 0,
    freeShippingThreshold,
    taxRate = 0,
    action,
    title = "Order summary",
    labels,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const id = React.useId();
  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const fmt = (n: number) => money.format(n);
  const [discount, setDiscount] = React.useState<OrderDiscount | null>(defaultDiscount ?? null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");
  const [checking, setChecking] = React.useState(false);

  const subtotal = round(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const off = discount ? round(Math.min(subtotal, discount.type === "percent" ? (subtotal * discount.value) / 100 : discount.value)) : 0;
  const net = round(subtotal - off);
  const freeShip = freeShippingThreshold !== undefined && net >= freeShippingThreshold;
  const ship = items.length === 0 || freeShip ? 0 : shipping;
  const tax = round(net * taxRate);
  const total = round(net + ship + tax);
  const progress = freeShippingThreshold ? Math.min(1, net / freeShippingThreshold) : 0;

  const apply = async () => {
    const clean = code.trim();
    if (!clean || !onApplyCode) return;
    setChecking(true);
    setError("");
    try {
      const result = await onApplyCode(clean);
      if (result.ok) {
        setDiscount(result.discount);
        setCode("");
      } else setError(result.message);
    } finally {
      setChecking(false);
    }
  };

  const stepper = cn(
    controlReset,
    focusRing,
    "grid size-7 cursor-pointer place-items-center text-pui-muted-foreground transition-colors duration-(--pui-duration-fast) hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-offset-0",
  );
  const row = cn(blockReset, "flex items-center justify-between gap-3 text-sm");

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={`${id}-title`}
      {...props}
      className={cn(
        blockReset,
        "flex w-full max-w-md flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-sm",
        className,
      )}
    >
      <h3 id={`${id}-title`} className={cn(blockReset, "text-base font-semibold")}>
        {title}
      </h3>
      {items.length === 0 ? (
        <p className={cn(blockReset, "py-4 text-center text-sm text-pui-muted-foreground")}>{text.empty}</p>
      ) : (
        <ul aria-label={title} className={cn(listReset, "flex flex-col gap-3")}>
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const max = item.max ?? 99;
              return (
                <motion.li
                  key={item.id}
                  layout={reduced ? false : "position"}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: 24, height: 0, marginTop: -12 }}
                  transition={{ duration: 0.22, ease: easings.out }}
                  className={cn(blockReset, "flex items-center gap-3")}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      "grid size-14 shrink-0 place-items-center overflow-hidden rounded-pui-lg border border-pui-border bg-pui-muted text-lg font-semibold text-pui-muted-foreground",
                    )}
                  >
                    {item.image ? <img src={item.image} alt="" className={cn(blockReset, "size-full object-cover")} /> : item.name.slice(0, 1)}
                  </span>
                  <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-1")}>
                    <span className={cn(blockReset, "truncate text-sm font-medium")}>{item.name}</span>
                    {item.variant ? <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{item.variant}</span> : null}
                    {onQuantityChange ? (
                      <span
                        role="group"
                        aria-label={text.quantity.replace("{name}", item.name)}
                        className={cn(blockReset, "inline-flex w-fit items-center rounded-pui-md border border-pui-border")}
                      >
                        <button
                          type="button"
                          aria-label={text.decrease.replace("{name}", item.name)}
                          disabled={item.quantity <= 1}
                          onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                          className={stepper}
                        >
                          <MinusIcon aria-hidden="true" className="size-3.5" />
                        </button>
                        <span className={cn(blockReset, "min-w-6 text-center text-sm tabular-nums")}>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={text.increase.replace("{name}", item.name)}
                          disabled={item.quantity >= max}
                          onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                          className={stepper}
                        >
                          <PlusIcon aria-hidden="true" className="size-3.5" />
                        </button>
                      </span>
                    ) : (
                      <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>× {item.quantity}</span>
                    )}
                  </span>
                  <span className={cn(blockReset, "flex flex-col items-end gap-1 self-stretch")}>
                    <span className={cn(blockReset, "text-sm font-medium")}>
                      <Rolling value={round(item.price * item.quantity)} format={fmt} reduced={reduced} />
                    </span>
                    {onRemove ? (
                      <button
                        type="button"
                        aria-label={text.remove.replace("{name}", item.name)}
                        onClick={() => onRemove(item.id)}
                        className={cn(stepper, "mt-auto size-6 rounded-pui-md hover:bg-pui-muted")}
                      >
                        <XIcon aria-hidden="true" className="size-3.5" />
                      </button>
                    ) : null}
                  </span>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {onApplyCode ? (
        <div className={cn(blockReset, "flex flex-col gap-2 border-t border-pui-border pt-4")}>
          <AnimatePresence initial={false} mode="popLayout">
            {discount ? (
              <motion.div
                key="chip"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.9 }}
                transition={springs.snappy}
                className={cn(blockReset, "flex items-center gap-2")}
              >
                <span className={cn(blockReset, "inline-flex items-center gap-1 rounded-pui-full bg-pui-success/15 py-0.5 ps-2.5 pe-1 font-mono text-xs font-semibold uppercase text-pui-success-text")}>
                  {discount.code}
                  <button
                    type="button"
                    aria-label={text.removeCode.replace("{code}", discount.code)}
                    onClick={() => {
                      onRemoveCode?.(discount.code);
                      setDiscount(null);
                    }}
                    className={cn(controlReset, focusRing, "grid size-4 cursor-pointer place-items-center rounded-pui-full hover:bg-pui-success/20")}
                  >
                    <XIcon aria-hidden="true" className="size-3" />
                  </button>
                </span>
                {discount.description ? <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{discount.description}</span> : null}
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  void apply();
                }}
                className={cn(blockReset, "flex flex-col gap-1.5")}
              >
                <span className={cn(blockReset, "flex gap-2")}>
                  <motion.input
                    aria-label={text.promo}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-err` : undefined}
                    value={code}
                    placeholder={text.promo}
                    autoComplete="off"
                    spellCheck={false}
                    onChange={(e) => {
                      setCode(e.target.value);
                      if (error) setError("");
                    }}
                    animate={error && !reduced ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                    transition={{ duration: 0.35 }}
                    className={cn(
                      controlReset,
                      focusRing,
                      "h-9 min-w-0 flex-1 rounded-pui-md border bg-pui-background px-3 text-sm uppercase text-pui-foreground placeholder:normal-case placeholder:text-pui-muted-foreground focus-visible:outline-offset-0",
                      error ? "border-pui-danger" : "border-pui-input",
                    )}
                  />
                  <button
                    type="submit"
                    disabled={!code.trim() || checking}
                    className={cn(
                      controlReset,
                      focusRing,
                      "h-9 shrink-0 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-3 text-sm font-medium text-pui-surface-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-50",
                    )}
                  >
                    {checking ? "…" : text.apply}
                  </button>
                </span>
                {error ? (
                  <span id={`${id}-err`} role="alert" className={cn(blockReset, "text-xs text-pui-danger-text")}>
                    {error}
                  </span>
                ) : null}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      ) : null}

      {freeShippingThreshold !== undefined && items.length > 0 ? (
        <div className={cn(blockReset, "flex flex-col gap-1.5")}>
          <span className={cn(blockReset, "text-xs", freeShip ? "font-medium text-pui-success-text" : "text-pui-muted-foreground")}>
            {freeShip ? text.freeReached : text.freeLeft.replace("{amount}", fmt(round(freeShippingThreshold - net)))}
          </span>
          <span
            role="progressbar"
            aria-label={text.shipping}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className={cn(blockReset, "relative h-1.5 overflow-hidden rounded-pui-full bg-pui-muted")}
          >
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ scaleX: progress }}
              transition={reduced ? { duration: 0 } : springs.smooth}
              className={cn(blockReset, "absolute inset-0 origin-left rounded-pui-full", freeShip ? "bg-pui-success" : "bg-pui-primary")}
            />
          </span>
        </div>
      ) : null}

      <dl className={cn(blockReset, "flex flex-col gap-2 border-t border-pui-border pt-4")}>
        <div className={row}>
          <dt className={cn(blockReset, "text-pui-muted-foreground")}>{text.subtotal}</dt>
          <dd className={cn(blockReset)}>
            <Rolling value={subtotal} format={fmt} reduced={reduced} />
          </dd>
        </div>
        {off > 0 ? (
          <div className={row}>
            <dt className={cn(blockReset, "text-pui-muted-foreground")}>{text.discount}</dt>
            <dd className={cn(blockReset, "text-pui-success-text")}>
              <Rolling value={-off} format={fmt} reduced={reduced} />
            </dd>
          </div>
        ) : null}
        <div className={row}>
          <dt className={cn(blockReset, "text-pui-muted-foreground")}>{text.shipping}</dt>
          <dd className={cn(blockReset, ship === 0 && items.length > 0 ? "font-medium text-pui-success-text" : undefined)}>
            {ship === 0 && items.length > 0 ? text.free : <Rolling value={ship} format={fmt} reduced={reduced} />}
          </dd>
        </div>
        {taxRate > 0 ? (
          <div className={row}>
            <dt className={cn(blockReset, "text-pui-muted-foreground")}>{text.tax}</dt>
            <dd className={cn(blockReset)}>
              <Rolling value={tax} format={fmt} reduced={reduced} />
            </dd>
          </div>
        ) : null}
        <div className={cn(row, "border-t border-dashed border-pui-border pt-3 text-base")}>
          <dt className={cn(blockReset, "font-semibold")}>{text.total}</dt>
          <dd className={cn(blockReset)}>
            <Rolling value={total} format={fmt} reduced={reduced} strong />
          </dd>
        </div>
      </dl>
      <span role="status" aria-live="polite" className="sr-only">
        {`${text.total} ${fmt(total)}`}
      </span>
      {action ? <div className={cn(blockReset, "flex flex-col")}>{action}</div> : null}
    </div>
  );
});
