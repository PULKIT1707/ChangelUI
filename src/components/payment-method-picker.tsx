"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, PlusIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type PaymentBrand = "visa" | "mastercard" | "amex" | "discover" | "paypal" | "bank" | "card";
export interface PaymentMethod {
  id: string;
  brand: PaymentBrand;
  /** Default: brand name plus "•••• last4". */
  label?: string;
  last4?: string;
  /** 1-12. */
  expMonth?: number;
  /** Four digits. */
  expYear?: number;
  /** Secondary line, e.g. the cardholder or account email. */
  detail?: string;
  disabled?: boolean;
}
export interface PaymentMethodPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  methods: PaymentMethod[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Id that gets the "Default" badge. */
  defaultMethodId?: string;
  /** Shows an "Add payment method" row when set. */
  onAdd?: () => void;
  /** Reference date for expiry badges. Default: today, read after mount so SSR output stays stable. */
  now?: Date;
  /** Days before expiry that show "Expires soon". Default 45. */
  warnDays?: number;
  /** Accessible group name. Default "Payment method". */
  label?: string;
}
const BRAND: Record<PaymentBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  discover: "Discover",
  paypal: "PayPal",
  bank: "Bank account",
  card: "Card",
};
/** Monochrome brand marks drawn with theme tokens only. */
function BrandMark({ brand }: { brand: PaymentBrand }) {
  const box = cn(blockReset, "grid h-7 w-11 shrink-0 place-items-center rounded-[0.3rem] border border-pui-border bg-pui-background text-pui-foreground");
  if (brand === "mastercard")
    return (
      <span aria-hidden="true" className={box}>
        <svg viewBox="0 0 24 14" className={cn(blockReset, "h-3.5 w-6")}>
          <circle cx="8.5" cy="7" r="6" fill="currentColor" opacity="0.85" />
          <circle cx="15.5" cy="7" r="6" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    );
  if (brand === "bank")
    return (
      <span aria-hidden="true" className={box}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={cn(blockReset, "size-4")}>
          <path d="M3 9.5 12 4l9 5.5zM5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18" />
        </svg>
      </span>
    );
  const text = { visa: "VISA", amex: "AMEX", discover: "DISC", paypal: "PayPal", card: "CARD" }[brand];
  return (
    <span aria-hidden="true" className={cn(box, "text-[0.5625rem] font-bold tracking-wider", brand === "visa" && "italic", brand === "paypal" && "normal-case tracking-normal")}>
      {text}
    </span>
  );
}
type Expiry = "expired" | "soon" | null;
function expiryOf(m: PaymentMethod, now: Date | null, warnDays: number): Expiry {
  if (!now || !m.expMonth || !m.expYear) return null;
  // Cards are valid through the last day of their expiry month.
  const end = new Date(m.expYear, m.expMonth, 1).getTime();
  if (now.getTime() >= end) return "expired";
  return end - now.getTime() <= warnDays * 86_400_000 ? "soon" : null;
}
/**
 * Saved payment method chooser for checkout and billing: a radio group of cards and accounts with
 * brand marks, masked numbers, expiry badges that disable expired cards, a Default badge, a
 * sliding selection ring and an optional "Add payment method" row.
 */
export const PaymentMethodPicker = React.forwardRef<HTMLDivElement, PaymentMethodPickerProps>(function PaymentMethodPicker(
  { methods, value, defaultValue, onValueChange, defaultMethodId, onAdd, now, warnDays = 45, label = "Payment method", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const isClient = useIsClient();
  const today = now ?? (isClient ? new Date() : null);
  const usable = methods.filter((m) => !m.disabled && expiryOf(m, today, warnDays) !== "expired");
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? defaultMethodId ?? methods[0]?.id ?? "",
    onChange: onValueChange,
    name: "PaymentMethodPicker",
  });
  const refs = React.useRef(new Map<string, HTMLButtonElement>());
  const tabStop = usable.some((m) => m.id === selected) ? selected : usable[0]?.id;
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, mid: string) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as const;
    const step = keys[e.key as keyof typeof keys];
    if (!step || !usable.length) return;
    e.preventDefault();
    const i = usable.findIndex((m) => m.id === mid);
    const next = usable[(i + step + usable.length) % usable.length];
    if (!next) return;
    setSelected(next.id);
    refs.current.get(next.id)?.focus();
  };
  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full flex-col gap-2", className)}>
      <div role="radiogroup" aria-label={label} className={cn(blockReset, "flex flex-col gap-2")}>
        {methods.map((m) => {
          const exp = expiryOf(m, today, warnDays);
          const off = Boolean(m.disabled) || exp === "expired";
          const checked = m.id === selected && !off;
          const name = m.label ?? `${BRAND[m.brand]}${m.last4 ? ` •••• ${m.last4}` : ""}`;
          const expText = m.expMonth && m.expYear ? `${String(m.expMonth).padStart(2, "0")}/${String(m.expYear).slice(-2)}` : null;
          return (
            <button
              key={m.id}
              ref={(el) => {
                if (el) refs.current.set(m.id, el);
                else refs.current.delete(m.id);
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-disabled={off || undefined}
              aria-describedby={`${id}-${m.id}-meta`}
              tabIndex={m.id === tabStop ? 0 : -1}
              onClick={() => !off && setSelected(m.id)}
              onKeyDown={(e) => onKeyDown(e, m.id)}
              className={cn(
                controlReset,
                focusRing,
                "relative flex w-full items-center gap-3 rounded-pui-lg border bg-pui-surface px-3 py-2.5 text-left transition-colors",
                checked ? "border-transparent" : "border-pui-border",
                off ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-pui-muted/60",
              )}
            >
              {checked ? (
                <motion.span
                  layoutId={`${id}-ring`}
                  transition={reduced ? { duration: 0 } : springs.snappy}
                  aria-hidden="true"
                  className={cn(blockReset, "pointer-events-none absolute -inset-px rounded-pui-lg border-2 border-pui-primary bg-pui-primary/5")}
                />
              ) : null}
              <BrandMark brand={m.brand} />
              <span className={cn(blockReset, "relative min-w-0 flex-1")}>
                <span className={cn(blockReset, "flex items-center gap-2")}>
                  <span className={cn(blockReset, "truncate text-sm font-medium tabular-nums text-pui-foreground")}>{name}</span>
                  {m.id === defaultMethodId ? (
                    <span className={cn(blockReset, "shrink-0 rounded-full bg-pui-muted px-1.5 py-px text-[0.6875rem] font-medium text-pui-muted-foreground")}>Default</span>
                  ) : null}
                </span>
                <span id={`${id}-${m.id}-meta`} className={cn(blockReset, "mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-pui-muted-foreground")}>
                  {m.detail ? <span className={cn(blockReset, "truncate")}>{m.detail}</span> : null}
                  {expText ? (
                    <span className={cn(blockReset, "tabular-nums", exp === "expired" && "font-medium text-pui-danger-text", exp === "soon" && "font-medium text-pui-warning-text")}>
                      {exp === "expired" ? `Expired ${expText}` : exp === "soon" ? `Expires soon · ${expText}` : `Expires ${expText}`}
                    </span>
                  ) : null}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  blockReset,
                  "relative grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                  checked ? "border-pui-primary bg-pui-primary text-pui-primary-foreground" : "border-pui-border bg-pui-surface",
                )}
              >
                {checked ? (
                  <motion.span initial={reduced ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : springs.bouncy} className={cn(blockReset, "inline-flex")}>
                    <CheckIcon className={cn(blockReset, "size-3")} />
                  </motion.span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
      {onAdd ? (
        <button
          type="button"
          onClick={onAdd}
          className={cn(
            controlReset,
            focusRing,
            "flex w-full cursor-pointer items-center gap-3 rounded-pui-lg border border-dashed border-pui-border px-3 py-2.5 text-left text-sm font-medium text-pui-muted-foreground transition-colors hover:border-pui-primary/50 hover:bg-pui-muted/60 hover:text-pui-foreground",
          )}
        >
          <span aria-hidden="true" className={cn(blockReset, "grid h-7 w-11 place-items-center rounded-[0.3rem] border border-dashed border-pui-border")}>
            <PlusIcon className={cn(blockReset, "size-4")} />
          </span>
          Add payment method
        </button>
      ) : null}
    </div>
  );
});
