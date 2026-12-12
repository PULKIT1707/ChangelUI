"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface AmountPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** One-tap amounts, in major units (e.g. dollars). */
  presets: readonly number[];
  /** ISO 4217 code. Default "USD". */
  currency?: string;
  /** Formatting locale. Default "en-US". */
  locale?: string;
  /** Controlled amount; null means nothing chosen. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** Smallest allowed amount. Default 1. */
  min?: number;
  /** Largest allowed amount. */
  max?: number;
  /** Group label. Default "Amount". */
  label?: React.ReactNode;
  /** Label for the custom field. Default "Other amount". */
  customLabel?: string;
  /** Preset to mark as recommended, e.g. the most common tip. */
  recommended?: number;
  /** Optional helper under each preset, keyed by amount, e.g. "Feeds a family for a day". */
  hints?: Readonly<Record<number, React.ReactNode>>;
  disabled?: boolean;
}
/** Parses user input like "1,250.50" or "$12" into a number, or null when it isn't one. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[^\d.,-]/g, "").replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!cleaned || cleaned === "." || cleaned === "-") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}
/**
 * Preset amount chips plus an "Other" field for tips, donations and top-ups. Chips are a
 * radio group with arrow-key navigation and a sliding selection pill; the custom field shows the
 * currency symbol, accepts pasted formats and explains min/max limits inline.
 */
export const AmountPicker = React.forwardRef<HTMLDivElement, AmountPickerProps>(function AmountPicker(
  { presets, currency = "USD", locale = "en-US", value, defaultValue = null, onValueChange, min = 1, max, label = "Amount", customLabel = "Other amount", recommended, hints, disabled = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState<number | null>(defaultValue);
  const current = value !== undefined ? value : inner;
  const isPreset = current != null && presets.includes(current);
  const [text, setText] = React.useState(() => (current != null && !isPreset ? String(current) : ""));
  const chips = React.useRef<(HTMLButtonElement | null)[]>([]);
  const fmt = React.useMemo(() => {
    const whole = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
    const exact = new Intl.NumberFormat(locale, { style: "currency", currency });
    return (n: number) => (Number.isInteger(n) ? whole.format(n) : exact.format(n));
  }, [locale, currency]);
  const symbol = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency, [locale, currency]);
  const commit = (next: number | null) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const typed = parseAmount(text);
  const error = text && !isPreset ? (typed == null ? "Enter a number." : typed < min ? `The minimum is ${fmt(min)}.` : max != null && typed > max ? `The maximum is ${fmt(max)}.` : null) : null;
  const focusIndex = Math.max(0, isPreset ? presets.indexOf(current) : 0);
  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (index + delta + presets.length) % presets.length;
    chips.current[next]?.focus();
    setText("");
    commit(presets[next]!);
  };
  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full max-w-md flex-col gap-3 text-sm text-pui-foreground", className)}>
      <div id={`${id}-l`} className={cn(blockReset, "font-medium")}>
        {label}
      </div>
      <div role="radiogroup" aria-labelledby={`${id}-l`} aria-disabled={disabled || undefined} className={cn(blockReset, "grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-2")}>
        {presets.map((amount, i) => {
          const checked = current === amount;
          return (
            <button
              key={amount}
              ref={(el) => {
                chips.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={i === focusIndex ? 0 : -1}
              disabled={disabled}
              data-state={checked ? "checked" : "unchecked"}
              onClick={() => {
                setText("");
                commit(amount);
              }}
              onKeyDown={(event) => onKeyDown(event, i)}
              className={cn(
                controlReset,
                focusRing,
                "relative flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-pui-lg border px-2 py-2 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                checked ? "border-pui-primary text-pui-primary-foreground" : "border-pui-border bg-pui-surface hover:border-pui-ring hover:bg-pui-muted",
              )}
            >
              {checked ? <motion.span aria-hidden="true" layoutId={reduced ? undefined : `${id}-pill`} transition={springs.snappy} className={cn(blockReset, "absolute inset-0 rounded-[inherit] bg-pui-primary shadow-pui-sm")} /> : null}
              <span className={cn(blockReset, "relative text-base font-semibold tabular-nums")}>{fmt(amount)}</span>
              {hints?.[amount] ? <span className={cn(blockReset, "relative mt-0.5 text-xs leading-tight", checked ? "opacity-90" : "text-pui-muted-foreground")}>{hints[amount]}</span> : null}
              {recommended === amount ? (
                <span className={cn(blockReset, "absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-pui-full border border-pui-border bg-pui-surface px-1.5 text-[10px] font-medium uppercase tracking-wide text-pui-primary-text")}>Popular</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className={cn(blockReset, "flex flex-col gap-1.5")}>
        <label htmlFor={`${id}-c`} className={cn(blockReset, "text-pui-muted-foreground")}>
          {customLabel}
        </label>
        <div
          className={cn(
            blockReset,
            "flex h-10 items-center gap-1 rounded-pui-md border bg-transparent px-3 transition-[border-color,box-shadow] focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
            error ? "border-pui-danger" : current != null && !isPreset ? "border-pui-primary" : "border-pui-input focus-within:border-pui-ring",
            disabled && "opacity-50",
          )}
        >
          <span aria-hidden="true" className={cn(blockReset, "text-pui-muted-foreground")}>
            {symbol}
          </span>
          <input
            id={`${id}-c`}
            inputMode="decimal"
            autoComplete="off"
            value={text}
            disabled={disabled}
            placeholder={presets.length ? String(presets[presets.length - 1]! * 2) : "0"}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-e`}
            onChange={(event) => {
              const next = event.target.value;
              setText(next);
              const n = parseAmount(next);
              commit(n != null && n >= min && (max == null || n <= max) ? n : null);
            }}
            className={cn(controlReset, "h-full min-w-0 flex-1 bg-transparent tabular-nums outline-hidden placeholder:text-pui-muted-foreground")}
          />
          <span aria-hidden="true" className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
            {currency}
          </span>
        </div>
        <p id={`${id}-e`} role="status" className={cn(blockReset, "min-h-4 text-xs", error ? "text-pui-danger-text" : "text-pui-muted-foreground")}>
          {error ?? (current != null ? `${fmt(current)} selected` : max != null ? `${fmt(min)} to ${fmt(max)}` : `At least ${fmt(min)}`)}
        </p>
      </div>
    </div>
  );
});
