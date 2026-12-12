"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { CircleCheckIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useIsomorphicLayoutEffect } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "diners" | "jcb" | "unionpay" | "unknown";
export type PaymentCardField = "number" | "expiry" | "cvc" | "name";
export interface PaymentCardValue {
  /** Digits only. */
  number: string;
  /** As typed and formatted, "MM/YY". */
  expiry: string;
  cvc: string;
  name: string;
}
export interface PaymentCardMeta {
  brand: CardBrand;
  /** Every shown field is filled and valid. */
  complete: boolean;
  /** Current problems per field, whether or not they are shown yet. */
  errors: Partial<Record<PaymentCardField, string>>;
}
export interface PaymentCardInputProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: PaymentCardValue;
  defaultValue?: Partial<PaymentCardValue>;
  onValueChange?: (value: PaymentCardValue, meta: PaymentCardMeta) => void;
  /** Adds the "Name on card" field. Default true. */
  showName?: boolean;
  /** Live card preview above the fields. Default true. */
  preview?: boolean;
  /** Shows dots instead of the security code on the card preview. Default true. */
  maskCvc?: boolean;
  labels?: Partial<Record<PaymentCardField, string>>;
  /** Reference time for the expiry check. Default: now. */
  now?: Date;
  disabled?: boolean;
  /** Focus ring of the active field on the card. Default "primary". */
  tone?: Tone;
}
interface BrandSpec {
  label: string;
  pattern: RegExp;
  lengths: readonly number[];
  groups: readonly number[];
  cvc: number;
  /** Card gradient ends and text, as theme tokens. */
  paint: readonly [string, string, string];
}
const BRANDS: Record<Exclude<CardBrand, "unknown">, BrandSpec> = {
  amex: { label: "AMEX", pattern: /^3[47]/, lengths: [15], groups: [4, 6, 5], cvc: 4, paint: ["var(--pui-success)", "var(--pui-info)", "var(--pui-success-foreground)"] },
  diners: { label: "Diners", pattern: /^(36|30[0-5]|3095|38|39)/, lengths: [14, 16], groups: [4, 6, 4], cvc: 3, paint: ["var(--pui-info)", "var(--pui-foreground)", "var(--pui-info-foreground)"] },
  jcb: { label: "JCB", pattern: /^35(2[89]|[3-8])/, lengths: [16, 17, 18, 19], groups: [4, 4, 4, 4, 3], cvc: 3, paint: ["var(--pui-info)", "var(--pui-success)", "var(--pui-info-foreground)"] },
  visa: { label: "VISA", pattern: /^4/, lengths: [13, 16, 19], groups: [4, 4, 4, 4, 3], cvc: 3, paint: ["var(--pui-primary)", "var(--pui-info)", "var(--pui-primary-foreground)"] },
  mastercard: {
    label: "Mastercard",
    pattern: /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/,
    lengths: [16],
    groups: [4, 4, 4, 4],
    cvc: 3,
    paint: ["var(--pui-warning)", "var(--pui-danger)", "var(--pui-warning-foreground)"],
  },
  discover: { label: "Discover", pattern: /^(6011|65|64[4-9]|622)/, lengths: [16, 17, 18, 19], groups: [4, 4, 4, 4, 3], cvc: 3, paint: ["var(--pui-warning)", "var(--pui-foreground)", "var(--pui-warning-foreground)"] },
  unionpay: { label: "UnionPay", pattern: /^62/, lengths: [16, 17, 18, 19], groups: [4, 4, 4, 4, 3], cvc: 3, paint: ["var(--pui-danger)", "var(--pui-info)", "var(--pui-danger-foreground)"] },
};
const UNKNOWN: BrandSpec = { label: "", pattern: /^/, lengths: [16, 17, 18, 19], groups: [4, 4, 4, 4, 3], cvc: 3, paint: ["var(--pui-foreground)", "var(--pui-muted-foreground)", "var(--pui-background)"] };
const spec = (brand: CardBrand) => (brand === "unknown" ? UNKNOWN : BRANDS[brand]);
const onlyDigits = (s: string) => s.replace(/\D/g, "");
/** Card network from the leading digits (IIN ranges); "unknown" until it can tell. */
export function detectCardBrand(number: string): CardBrand {
  const digits = onlyDigits(number);
  if (!digits) return "unknown";
  for (const [brand, s] of Object.entries(BRANDS) as [Exclude<CardBrand, "unknown">, BrandSpec][]) if (s.pattern.test(digits)) return brand;
  return "unknown";
}
/** Luhn (mod 10) checksum, which catches single typos and most swapped digits. */
export function luhnCheck(number: string): boolean {
  const digits = onlyDigits(number);
  if (digits.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}
/** Groups digits the way the brand prints them: 4-6-5 for Amex, 4-4-4-4 for most cards. */
export function formatCardNumber(number: string, brand: CardBrand = detectCardBrand(number)): string {
  const s = spec(brand);
  const digits = onlyDigits(number).slice(0, Math.max(...s.lengths));
  const out: string[] = [];
  let at = 0;
  for (const size of s.groups) {
    if (at >= digits.length) break;
    out.push(digits.slice(at, at + size));
    at += size;
  }
  if (at < digits.length) out.push(digits.slice(at));
  return out.join(" ");
}
const formatExpiry = (digits: string) => (digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2, 4)}` : digits);
function caretAfterDigits(text: string, count: number): number {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i] ?? "")) seen += 1;
    if (seen === count) return i + 1;
  }
  return text.length;
}
function validate(value: PaymentCardValue, brand: CardBrand, showName: boolean, now: Date): Partial<Record<PaymentCardField, string>> {
  const s = spec(brand);
  const errors: Partial<Record<PaymentCardField, string>> = {};
  const n = value.number;
  if (!n) errors.number = "Enter your card number";
  else if (!s.lengths.includes(n.length) && n.length < Math.max(...s.lengths)) errors.number = "Card number is incomplete";
  else if (!luhnCheck(n)) errors.number = "Check the card number for a typo";
  const e = onlyDigits(value.expiry);
  if (!e) errors.expiry = "Enter the expiry date";
  else if (e.length < 4) errors.expiry = "Use MM/YY";
  else {
    const month = Number(e.slice(0, 2));
    const year = 2000 + Number(e.slice(2, 4));
    if (month < 1 || month > 12) errors.expiry = "Month must be 01 to 12";
    else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) errors.expiry = "This card has expired";
  }
  if (!value.cvc) errors.cvc = "Enter the security code";
  else if (value.cvc.length < s.cvc) errors.cvc = `Use ${s.cvc} digits`;
  if (showName && !value.name.trim()) errors.name = "Enter the name on the card";
  return errors;
}
const EMPTY: PaymentCardValue = { number: "", expiry: "", cvc: "", name: "" };
const LABELS: Record<PaymentCardField, string> = { number: "Card number", expiry: "Expiry", cvc: "Security code", name: "Name on card" };
/**
 * Card details with a live preview. The number groups the way the brand prints it without moving
 * the caret, the brand is detected from the first digits, and focus advances when a field is
 * complete. Errors appear on blur (Luhn typo check, expired dates) and clear as soon as they are
 * fixed. The preview highlights the field being edited and flips over for the security code,
 * except on Amex, whose code is printed on the front. Nothing is stored or sent.
 */
export const PaymentCardInput = React.forwardRef<HTMLDivElement, PaymentCardInputProps>(function PaymentCardInput(
  {
    value: valueProp,
    defaultValue,
    onValueChange,
    showName = true,
    preview = true,
    maskCvc = true,
    labels: labelsProp,
    now,
    disabled = false,
    tone = "primary",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const uid = React.useId();
  const labels = { ...LABELS, ...labelsProp };
  const [value, setValue] = useControllableState<PaymentCardValue>({
    value: valueProp,
    defaultValue: () => ({ ...EMPTY, ...defaultValue, number: onlyDigits(defaultValue?.number ?? "") }),
    onChange: (v) => {
      const b = detectCardBrand(v.number);
      const errors = validate(v, b, showName, now ?? new Date());
      onValueChange?.(v, { brand: b, complete: Object.keys(errors).length === 0, errors });
    },
    name: "value",
  });
  const [focus, setFocus] = React.useState<PaymentCardField | null>(null);
  const [touched, setTouched] = React.useState<ReadonlySet<PaymentCardField>>(() => new Set());
  const refs = {
    number: React.useRef<HTMLInputElement>(null),
    expiry: React.useRef<HTMLInputElement>(null),
    cvc: React.useRef<HTMLInputElement>(null),
    name: React.useRef<HTMLInputElement>(null),
  };
  const caret = React.useRef<{ field: PaymentCardField; pos: number } | null>(null);
  const brand = detectCardBrand(value.number);
  const s = spec(brand);
  const formatted = formatCardNumber(value.number, brand);
  const allErrors = touched.size > 0 ? validate(value, brand, showName, now ?? new Date()) : {};
  const errorOf = (f: PaymentCardField) => (touched.has(f) ? allErrors[f] : undefined);
  useIsomorphicLayoutEffect(() => {
    const pending = caret.current;
    if (!pending) return;
    caret.current = null;
    const el = refs[pending.field].current;
    if (el && el === document.activeElement) el.setSelectionRange(pending.pos, pending.pos);
  });
  const update = (patch: Partial<PaymentCardValue>) => setValue((prev) => ({ ...prev, ...patch }));
  const atEnd = (el: HTMLInputElement) => (el.selectionStart ?? el.value.length) >= el.value.length;
  const onNumber = (event: React.ChangeEvent<HTMLInputElement>) => {
    const el = event.currentTarget;
    const raw = el.value;
    const pos = el.selectionStart ?? raw.length;
    let digits = onlyDigits(raw);
    let before = onlyDigits(raw.slice(0, pos)).length;
    // Backspace over a space: remove the digit before it instead of doing nothing.
    if (digits === value.number && raw.length < formatted.length && before > 0) {
      digits = digits.slice(0, before - 1) + digits.slice(before);
      before -= 1;
    }
    const b = detectCardBrand(digits);
    const bs = spec(b);
    digits = digits.slice(0, Math.max(...bs.lengths));
    const next = formatCardNumber(digits, b);
    caret.current = { field: "number", pos: caretAfterDigits(next, Math.min(before, digits.length)) };
    update({ number: digits, cvc: value.cvc.slice(0, bs.cvc) });
    const done = bs.lengths.includes(digits.length) && luhnCheck(digits) && (b !== "unknown" || digits.length === 16);
    if (done && atEnd(el) && digits.length > value.number.length) refs.expiry.current?.focus();
  };
  const onExpiry = (event: React.ChangeEvent<HTMLInputElement>) => {
    const el = event.currentTarget;
    const raw = el.value;
    const pos = el.selectionStart ?? raw.length;
    const prevDigits = onlyDigits(value.expiry);
    let digits = onlyDigits(raw);
    let before = onlyDigits(raw.slice(0, pos)).length;
    if (digits === prevDigits && raw.length < value.expiry.length && before > 0) {
      digits = digits.slice(0, before - 1) + digits.slice(before);
      before -= 1;
    }
    // "4" can only be April: write it as 04 so the slash lands where people expect.
    if (digits.length === 1 && Number(digits) > 1 && prevDigits.length === 0) {
      digits = `0${digits}`;
      before += 1;
    }
    digits = digits.slice(0, 4);
    const next = formatExpiry(digits);
    caret.current = { field: "expiry", pos: caretAfterDigits(next, Math.min(before, digits.length)) };
    update({ expiry: next });
    if (digits.length === 4 && atEnd(el) && digits.length > prevDigits.length) {
      const month = Number(digits.slice(0, 2));
      if (month >= 1 && month <= 12) refs.cvc.current?.focus();
    }
  };
  const onCvc = (event: React.ChangeEvent<HTMLInputElement>) => {
    const digits = onlyDigits(event.currentTarget.value).slice(0, s.cvc);
    update({ cvc: digits });
    if (digits.length === s.cvc && digits.length > value.cvc.length && showName && !value.name) refs.name.current?.focus();
  };
  const blur = (f: PaymentCardField) => {
    setFocus((cur) => (cur === f ? null : cur));
    setTouched((prev) => (prev.has(f) ? prev : new Set(prev).add(f)));
  };
  const flipped = focus === "cvc" && brand !== "amex";
  const [from, to, ink] = s.paint;
  const t = reduced ? { duration: 0 } : springs.snappy;
  const highlight = (f: PaymentCardField | "front-cvc") =>
    (focus === f || (f === "front-cvc" && focus === "cvc" && brand === "amex")) ? (
      <motion.span
        aria-hidden="true"
        layoutId={`${uid}-focus`}
        transition={t}
        className={cn(blockReset, "pointer-events-none absolute -inset-x-2 -inset-y-1 block rounded-[10px] border border-current/55 bg-current/8")}
      />
    ) : null;
  const masked = (n: number) => "•".repeat(n);
  // The brand's usual length as a template, typed digits first and dots for the rest.
  const typical = s.lengths.includes(16) ? 16 : (s.lengths[0] ?? 16);
  let digitCursor = 0;
  const previewChars = formatCardNumber("0".repeat(Math.max(typical, value.number.length)), brand)
    .split("")
    .map((ch) => {
      if (ch === " ") return " ";
      const typed = value.number[digitCursor];
      digitCursor += 1;
      return typed ?? "•";
    });
  const field = (f: PaymentCardField, extra: React.InputHTMLAttributes<HTMLInputElement>, adornment?: React.ReactNode) => {
    const error = errorOf(f);
    const id = `${uid}-${f}`;
    const hintId = `${id}-msg`;
    return (
      <div className={cn(blockReset, "flex min-w-0 flex-col gap-1.5")}>
        <label htmlFor={id} className={cn(blockReset, "text-sm font-medium text-pui-foreground")}>
          {labels[f]}
        </label>
        <div className={cn(blockReset, "relative")}>
          <input
            ref={refs[f]}
            id={id}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? hintId : undefined}
            onFocus={() => setFocus(f)}
            onBlur={() => blur(f)}
            spellCheck={false}
            {...extra}
            className={cn(controlReset, fieldClasses, "h-10 px-3 text-sm tabular-nums", adornment ? "pr-24" : "", error && invalidClasses)}
          />
          {adornment}
        </div>
        <AnimatePresence initial={false}>
          {error ? (
            <motion.p
              key="error"
              id={hintId}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: reduced ? 0 : durations.fast } }}
              transition={reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out }}
              className={cn(blockReset, "text-xs text-pui-danger-text")}
            >
              {error}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    );
  };
  const numberDone = !allErrors.number && value.number.length > 0 && s.lengths.includes(value.number.length) && luhnCheck(value.number);
  return (
    <div
      ref={ref}
      data-brand={brand}
      data-tone={tone}
      {...props}
      className={cn(blockReset, "flex w-full max-w-md flex-col gap-5 text-pui-foreground", toneClasses[tone], disabled && "opacity-60", className)}
    >
      {preview ? (
        <div aria-hidden="true" className={cn(blockReset, "mx-auto w-full max-w-[21rem] [perspective:1100px]")}>
          <motion.div
            className={cn(blockReset, "relative aspect-[1.586] w-full [transform-style:preserve-3d]")}
            animate={reduced ? { rotateY: 0 } : { rotateY: flipped ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 20 }}
            style={{ ["--pui-card-from" as string]: from, ["--pui-card-to" as string]: to, ["--pui-card-ink" as string]: ink }}
          >
            <motion.div
              className={cn(
                blockReset,
                "absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] bg-linear-135 from-(--pui-card-from) to-(--pui-card-to) p-5 text-(--pui-card-ink) shadow-pui-lg [backface-visibility:hidden]",
              )}
              animate={{ opacity: reduced && flipped ? 0 : 1 }}
              transition={{ duration: reduced ? durations.fast : 0 }}
              data-pui-card-face="front"
            >
              <span className={cn(blockReset, "pointer-events-none absolute -top-1/2 -right-1/4 block size-[120%] rounded-full bg-(--pui-card-ink)/8")} />
              <span className={cn(blockReset, "pointer-events-none absolute -bottom-2/3 -left-1/3 block size-[110%] rounded-full bg-(--pui-card-ink)/6")} />
              <div className={cn(blockReset, "relative flex items-start justify-between")}>
                <span className={cn(blockReset, "relative block h-8 w-11 overflow-hidden rounded-md bg-linear-to-br from-pui-warning/90 to-pui-warning/55 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pui-card-ink)_25%,transparent)]")}>
                  <span className={cn(blockReset, "absolute inset-x-0 top-1/3 block h-px bg-(--pui-card-ink)/25")} />
                  <span className={cn(blockReset, "absolute inset-x-0 top-2/3 block h-px bg-(--pui-card-ink)/25")} />
                  <span className={cn(blockReset, "absolute inset-y-0 left-1/2 block w-px bg-(--pui-card-ink)/25")} />
                </span>
                <span className={cn(blockReset, "relative flex flex-col items-end gap-1")}>
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={brand}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      transition={t}
                      className={cn(blockReset, "block text-lg leading-none font-bold tracking-wide italic")}
                      data-pui-card-brand=""
                    >
                      {s.label || "\u00a0"}
                    </motion.span>
                  </AnimatePresence>
                  {brand === "amex" ? (
                    <span className={cn(blockReset, "relative mt-1 block px-1 font-mono text-xs tracking-widest")}>
                      {highlight("front-cvc")}
                      {value.cvc ? (maskCvc ? masked(value.cvc.length) : value.cvc) : "••••"}
                    </span>
                  ) : null}
                </span>
              </div>
              <div className={cn(blockReset, "relative self-start font-mono text-[clamp(1rem,4.6vw,1.3rem)] tracking-[0.12em] whitespace-pre tabular-nums")}>
                {highlight("number")}
                <span className={cn(blockReset, "relative")}>
                  {previewChars.map((ch, i) => (
                    <AnimatePresence key={i} initial={false} mode="popLayout">
                      <motion.span
                        key={ch}
                        className={cn(blockReset, "inline-block", ch === "•" && "opacity-55")}
                        initial={reduced ? false : { opacity: 0, y: -10, rotateX: 80 }}
                        animate={{ opacity: ch === "•" ? 0.55 : 1, y: 0, rotateX: 0 }}
                        exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 8 }}
                        transition={reduced ? { duration: 0 } : springs.snappy}
                      >
                        {ch}
                      </motion.span>
                    </AnimatePresence>
                  ))}
                </span>
              </div>
              <div className={cn(blockReset, "relative flex items-end justify-between gap-4 text-xs")}>
                <span className={cn(blockReset, "relative flex min-w-0 flex-col gap-0.5")}>
                  {highlight("name")}
                  <span className={cn(blockReset, "relative text-[10px] tracking-widest uppercase opacity-70")}>Card holder</span>
                  <span className={cn(blockReset, "relative truncate text-sm font-medium tracking-wide uppercase")}>{value.name.trim() || "Your name"}</span>
                </span>
                <span className={cn(blockReset, "relative flex shrink-0 flex-col items-end gap-0.5")}>
                  {highlight("expiry")}
                  <span className={cn(blockReset, "relative text-[10px] tracking-widest uppercase opacity-70")}>Expires</span>
                  <span className={cn(blockReset, "relative font-mono text-sm tabular-nums")}>{value.expiry || "MM/YY"}</span>
                </span>
              </div>
            </motion.div>
            <motion.div
              className={cn(
                blockReset,
                "absolute inset-0 flex flex-col overflow-hidden rounded-[18px] bg-linear-135 from-(--pui-card-to) to-(--pui-card-from) py-5 text-(--pui-card-ink) shadow-pui-lg [backface-visibility:hidden]",
              )}
              style={{ rotateY: reduced ? 0 : 180 }}
              animate={{ opacity: reduced ? (flipped ? 1 : 0) : 1 }}
              initial={false}
              transition={{ duration: reduced ? durations.fast : 0 }}
              data-pui-card-face="back"
            >
              <span className={cn(blockReset, "mt-2 block h-10 w-full bg-(--pui-card-from) brightness-[0.35]")} />
              <span className={cn(blockReset, "mt-5 flex items-center gap-3 px-5")}>
                <span className={cn(blockReset, "block h-8 flex-1 rounded-sm bg-(--pui-card-ink)/25")} />
                <span className={cn(blockReset, "relative grid h-8 min-w-14 place-items-center rounded-sm bg-pui-background px-2 font-mono text-sm text-pui-foreground tabular-nums")}>
                  {focus === "cvc" && flipped ? (
                    <motion.span
                      aria-hidden="true"
                      className={cn(blockReset, "pointer-events-none absolute -inset-1.5 block rounded-[8px] border-2 border-(--pui-card-ink)")}
                      initial={reduced ? false : { opacity: 0, scale: 1.2 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={t}
                    />
                  ) : null}
                  {value.cvc ? (maskCvc ? masked(value.cvc.length) : value.cvc) : "•••"}
                </span>
              </span>
              <span className={cn(blockReset, "mt-auto px-5 text-[10px] tracking-wide opacity-70")}>Security code: the {s.cvc} digits by the signature strip</span>
            </motion.div>
          </motion.div>
        </div>
      ) : null}
      <div className={cn(blockReset, "grid grid-cols-2 gap-x-3 gap-y-4")}>
        <div className={cn(blockReset, "col-span-2")}>
          {field(
            "number",
            {
              value: formatted,
              onChange: onNumber,
              inputMode: "numeric",
              autoComplete: "cc-number",
              placeholder: brand === "amex" ? "3782 822463 10005" : "1234 1234 1234 1234",
              maxLength: Math.max(...s.lengths) + s.groups.length,
            },
            <span className={cn(blockReset, "pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1.5")}>
              <AnimatePresence initial={false} mode="popLayout">
                {brand !== "unknown" ? (
                  <motion.span
                    key={brand}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                    transition={t}
                    className={cn(blockReset, "inline-flex h-6 items-center rounded-pui-sm border border-pui-border px-1.5 text-[10px] font-bold tracking-wide text-pui-muted-foreground italic")}
                    data-pui-brand-chip=""
                  >
                    {s.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
              {numberDone ? <CircleCheckIcon className={cn("size-4 text-pui-success")} /> : null}
            </span>,
          )}
        </div>
        {field("expiry", { value: value.expiry, onChange: onExpiry, inputMode: "numeric", autoComplete: "cc-exp", placeholder: "MM/YY", maxLength: 5 })}
        {field("cvc", {
          value: value.cvc,
          onChange: onCvc,
          inputMode: "numeric",
          autoComplete: "cc-csc",
          placeholder: brand === "amex" ? "4 digits" : "3 digits",
          maxLength: s.cvc,
        })}
        {showName ? (
          <div className={cn(blockReset, "col-span-2")}>
            {field("name", { value: value.name, onChange: (e) => update({ name: e.currentTarget.value }), autoComplete: "cc-name", placeholder: "As printed on the card", spellCheck: false })}
          </div>
        ) : null}
      </div>
    </div>
  );
});
