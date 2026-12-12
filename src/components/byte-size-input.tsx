"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronDownIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type ByteBase = 1000 | 1024;

export interface ByteSizeInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Controlled size in bytes; null for empty. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called on commit (Enter, blur, unit change, arrow keys) with bytes, or null when empty or unreadable. */
  onValueChange?: (bytes: number | null) => void;
  /** Bytes. */
  min?: number;
  /** Bytes. */
  max?: number;
  /** 1024 shows KiB/MiB/GiB/TiB, 1000 shows KB/MB/GB/TB. Typed units are read in this base. Default 1024. */
  base?: ByteBase;
  /** Visible label. Default "Size". */
  label?: string;
  /** Helper text under the field when there's nothing else to say. */
  hint?: string;
  name?: string;
  disabled?: boolean;
}

const POWERS = ["B", "K", "M", "G", "T"] as const;
type Power = (typeof POWERS)[number];
const unitName = (p: Power, base: ByteBase) => (p === "B" ? "B" : base === 1024 ? `${p}iB` : `${p}B`);
const factor = (p: Power, base: ByteBase) => base ** POWERS.indexOf(p);
const intFmt = new Intl.NumberFormat("en-US");
const numFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2, useGrouping: false });

/** Reads "1.5 GB", "512m", "2 tib", "4096" (bytes, or `fallback` unit) into bytes. Units are read in `base`. */
export function parseByteSize(text: string, base: ByteBase = 1024, fallback: Power = "B"): number | null {
  const m = /^\s*(\d+(?:[.,]\d+)?|\.\d+)\s*([kmgt]?)(i?b|bytes?)?\s*$/i.exec(text.replace(/_/g, ""));
  if (!m) return null;
  const n = Number((m[1] as string).replace(",", "."));
  const letter = (m[2] ?? "").toUpperCase();
  const p: Power = letter ? (letter as Power) : m[3] ? "B" : fallback;
  if (!Number.isFinite(n)) return null;
  return Math.round(n * factor(p, base));
}

/** Picks the largest unit that keeps the number at 1 or more, e.g. 1610612736 → { amount: "1.5", unit: "G" }. */
function split(bytes: number, base: ByteBase): { amount: string; unit: Power } {
  let unit: Power = "B";
  for (const p of POWERS) if (bytes >= factor(p, base)) unit = p;
  return { amount: numFmt.format(bytes / factor(unit, base)), unit };
}

/** Formats bytes in the largest fitting unit, e.g. "1.5 GiB". */
export function formatByteSize(bytes: number, base: ByteBase = 1024): string {
  const { amount, unit } = split(bytes, base);
  return `${amount} ${unitName(unit, base)}`;
}

/**
 * A size field for quotas and upload limits: type a number and pick a unit, or type "1.5 GB" in
 * one go. It shows the exact bytes as you type, tidies "2048 MB" into "2 GB" and checks min and
 * max across units.
 */
export const ByteSizeInput = React.forwardRef<HTMLDivElement, ByteSizeInputProps>(function ByteSizeInput(
  { value: valueProp, defaultValue = null, onValueChange, min = 0, max, base = 1024, label = "Size", hint, name, disabled, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState<number | null>(defaultValue);
  const bytes = valueProp === undefined ? inner : valueProp;
  const [unit, setUnit] = React.useState<Power>(() => (bytes === null ? "M" : split(bytes, base).unit));
  const [seen, setSeen] = React.useState(bytes);
  const [draft, setDraft] = React.useState<string | null>(null);
  // A value set from outside picks its own best unit.
  if (seen !== bytes) {
    setSeen(bytes);
    if (bytes !== null) setUnit(split(bytes, base).unit);
  }
  const amountIn = (b: number, u: Power) => numFmt.format(b / factor(u, base));
  const text = draft ?? (bytes === null ? "" : amountIn(bytes, unit));
  const parsed = text.trim() ? parseByteSize(text, base, unit) : null;
  const unreadable = text.trim() !== "" && parsed === null;
  const tooBig = parsed !== null && max !== undefined && parsed > max;
  const tooSmall = parsed !== null && parsed < min;
  const invalid = unreadable || tooBig || tooSmall;

  /** Stores a value; `keepUnit` leaves the unit menu alone (arrow keys, unit changes). */
  const emit = (next: number | null, keepUnit = false) => {
    setDraft(null);
    setSeen(next);
    if (next !== null && !keepUnit) setUnit(split(next, base).unit);
    if (valueProp === undefined) setInner(next);
    if (next !== bytes) onValueChange?.(next);
  };

  const commitText = () => {
    if (draft === null || unreadable) return;
    emit(parsed);
  };

  const readAmount = () => Number.parseFloat(text.replace(",", "."));

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitText();
    } else if (e.key === "Escape" && draft !== null) {
      e.preventDefault();
      setDraft(null);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const step = (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1);
      let next = Math.max(0, Math.round(((readAmount() || 0) + step) * factor(unit, base)));
      if (max !== undefined) next = Math.min(next, max);
      emit(Math.max(next, min), true);
    }
  };

  const changeUnit = (u: Power) => {
    setUnit(u);
    const amount = text.trim() ? readAmount() : Number.NaN;
    if (Number.isFinite(amount)) emit(Math.round(amount * factor(u, base)), true);
  };

  const inputId = `${id}-input`;
  const msgId = `${id}-msg`;
  const tidy = parsed !== null && !invalid && draft !== null ? formatByteSize(parsed, base) : null;
  const message = unreadable
    ? "Use a number and a unit, like 1.5 GB"
    : tooBig
      ? `Max is ${formatByteSize(max, base)}`
      : tooSmall
        ? `Min is ${formatByteSize(min, base)}`
        : parsed !== null
          ? `${intFmt.format(parsed)} bytes${tidy && tidy !== `${text.trim()} ${unitName(unit, base)}` ? ` · saves as ${tidy}` : ""}`
          : (hint ?? "");
  const usage = parsed !== null && max !== undefined ? Math.min(1, parsed / max) : null;
  const fade = reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out };

  return (
    <div
      ref={ref}
      {...props}
      data-invalid={invalid ? "" : undefined}
      className={cn(blockReset, "flex w-full flex-col gap-1.5 text-sm text-pui-foreground", className)}
    >
      <label htmlFor={inputId} className={cn(blockReset, "font-medium")}>
        {label}
      </label>
      <div
        className={cn(
          blockReset,
          "relative flex h-10 w-full items-stretch overflow-hidden rounded-pui-md border bg-pui-surface shadow-pui-sm transition-[border-color,box-shadow] duration-(--pui-duration-base) focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
          invalid ? "border-pui-danger" : "border-pui-input focus-within:border-pui-ring",
          disabled && "opacity-50",
        )}
      >
        <input
          id={inputId}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={text}
          aria-describedby={msgId}
          aria-invalid={invalid || undefined}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitText}
          onKeyDown={onKeyDown}
          placeholder="0"
          className={cn(controlReset, "min-w-0 flex-1 px-3 tabular-nums outline-hidden placeholder:text-pui-muted-foreground disabled:cursor-not-allowed")}
        />
        <span className={cn(blockReset, "relative flex items-stretch border-l border-pui-border bg-pui-muted")}>
          <select
            aria-label="Unit"
            disabled={disabled}
            value={unit}
            onChange={(e) => changeUnit(e.target.value as Power)}
            className={cn(controlReset, focusRing, "cursor-pointer appearance-none bg-transparent py-0 pr-7 pl-3 text-sm font-medium disabled:cursor-not-allowed")}
          >
            {POWERS.map((p) => (
              <option key={p} value={p}>
                {unitName(p, base)}
              </option>
            ))}
          </select>
          <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-pui-muted-foreground" />
        </span>
        {usage !== null ? (
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ scaleX: usage }}
            transition={fade}
            className={cn(blockReset, "absolute bottom-0 left-0 block h-0.5 w-full origin-left", invalid ? "bg-pui-danger" : "bg-pui-primary/60")}
          />
        ) : null}
      </div>
      <div className={cn(blockReset, "flex min-h-5 flex-wrap items-center gap-x-2 text-xs")}>
        <span id={msgId} className={cn(blockReset, "relative")}>
          <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={invalid ? "bad" : "ok"}
            initial={{ opacity: 0, y: reduced ? 0 : -2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className={cn(blockReset, "tabular-nums", invalid ? "text-pui-danger-text" : "text-pui-muted-foreground")}
          >
            {message}
          </motion.span>
          </AnimatePresence>
        </span>
        {tooBig ? (
          <button
            type="button"
            onClick={() => emit(max)}
            className={cn(controlReset, focusRing, "cursor-pointer rounded-pui-sm font-medium text-pui-primary-text underline underline-offset-2 hover:no-underline")}
          >
            Use max
          </button>
        ) : null}
      </div>
      {name ? <input type="hidden" name={name} value={bytes ?? ""} /> : null}
    </div>
  );
});
