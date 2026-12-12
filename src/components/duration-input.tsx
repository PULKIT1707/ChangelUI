"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { ClockIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type DurationUnit = "w" | "d" | "h" | "m" | "s";
const UNIT_SECONDS: Record<DurationUnit, number> = { w: 604800, d: 86400, h: 3600, m: 60, s: 1 };
const UNIT_WORDS: Record<DurationUnit, [string, string]> = { w: ["week", "weeks"], d: ["day", "days"], h: ["hour", "hours"], m: ["minute", "minutes"], s: ["second", "seconds"] };
const ALIASES: Record<string, DurationUnit> = { w: "w", wk: "w", wks: "w", week: "w", weeks: "w", d: "d", day: "d", days: "d", h: "h", hr: "h", hrs: "h", hour: "h", hours: "h", m: "m", min: "m", mins: "m", minute: "m", minutes: "m", s: "s", sec: "s", secs: "s", second: "s", seconds: "s" };
const ORDER: DurationUnit[] = ["w", "d", "h", "m", "s"];
export interface ParsedDuration {
  seconds: number;
  /** The smallest unit the text used; arrow keys step by it. */
  unit: DurationUnit;
}
/**
 * Parses "1h 30m", "1.5h", "90m", "1:30" (h:mm), "1:30:15" (h:mm:ss), "2 days" or a bare number
 * (read in `defaultUnit`). Returns null for anything else.
 */
export function parseDuration(text: string, defaultUnit: DurationUnit = "m"): ParsedDuration | null {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  const clock = /^(\d+):([0-5]\d)(?::([0-5]\d))?$/.exec(t);
  if (clock) {
    const [, h, m, s] = clock;
    return { seconds: Number(h) * 3600 + Number(m) * 60 + Number(s ?? 0), unit: s ? "s" : "m" };
  }
  if (/^\d+(\.\d+)?$/.test(t)) return { seconds: Math.round(Number(t) * UNIT_SECONDS[defaultUnit]), unit: defaultUnit };
  const re = /(\d+(?:\.\d+)?)\s*([a-z]+)\s*,?\s*(?:and\s+)?/gy;
  let total = 0;
  let unit: DurationUnit | null = null;
  let match: RegExpExecArray | null;
  let consumed = 0;
  while ((match = re.exec(t))) {
    const u = ALIASES[match[2]!];
    if (!u) return null;
    total += Number(match[1]) * UNIT_SECONDS[u];
    if (!unit || UNIT_SECONDS[u] < UNIT_SECONDS[unit]) unit = u;
    consumed = re.lastIndex;
  }
  if (!unit || consumed !== t.length) return null;
  return { seconds: Math.round(total), unit };
}
/** "1h 30m" (short) or "1 hour 30 minutes" (long). Zero is "0m" / "0 minutes". */
export function durationToText(seconds: number, style: "short" | "long" = "short"): string {
  let rest = Math.max(0, Math.round(seconds));
  const parts: string[] = [];
  for (const u of ORDER) {
    if (u === "w" && rest % UNIT_SECONDS.w !== 0) continue;
    const n = Math.floor(rest / UNIT_SECONDS[u]);
    if (!n) continue;
    rest -= n * UNIT_SECONDS[u];
    parts.push(style === "short" ? `${n}${u}` : `${n} ${UNIT_WORDS[u][n === 1 ? 0 : 1]}`);
  }
  if (!parts.length) return style === "short" ? "0m" : "0 minutes";
  return parts.join(" ");
}
export interface DurationInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Controlled value in seconds; null when empty or invalid. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (seconds: number | null) => void;
  /** Seconds. Default 0. */
  min?: number;
  /** Seconds. */
  max?: number;
  /** Unit for bare numbers like "45". Default "m". */
  defaultUnit?: DurationUnit;
  /** One-tap choices, in seconds. */
  presets?: readonly number[];
  /** Field label. Default "Duration". */
  label?: React.ReactNode;
  /** Default "e.g. 1h 30m". */
  placeholder?: string;
  disabled?: boolean;
  /** Passed to the input. */
  name?: string;
}
/**
 * One field for durations: type "1h 30m", "90m", "1:30" or "2d" and see the normalized value as
 * you type. On blur the text tidies itself to the short form. Arrow keys step by the smallest unit
 * you typed (Shift for ten), and optional presets fill common values.
 */
export const DurationInput = React.forwardRef<HTMLDivElement, DurationInputProps>(function DurationInput(
  { value, defaultValue = null, onValueChange, min = 0, max, defaultUnit = "m", presets, label = "Duration", placeholder = "e.g. 1h 30m", disabled = false, name, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState<number | null>(defaultValue);
  const current = value !== undefined ? value : inner;
  const [text, setText] = React.useState(() => (current != null ? durationToText(current) : ""));
  const committed = React.useRef(current);
  React.useEffect(() => {
    // Only external value changes rewrite the text; our own commits keep what the user typed.
    if (committed.current === current) return;
    committed.current = current;
    setText(current != null ? durationToText(current) : "");
  }, [current]);
  const parsed = parseDuration(text, defaultUnit);
  const error = !text.trim() ? null : !parsed ? "Try 1h 30m, 90m or 1:30." : parsed.seconds < min ? `At least ${durationToText(min, "long")}.` : max != null && parsed.seconds > max ? `At most ${durationToText(max, "long")}.` : null;
  const commit = (next: number | null) => {
    committed.current = next;
    if (value === undefined) setInner(next);
    if (next !== current) onValueChange?.(next);
  };
  const setFromText = (next: string) => {
    setText(next);
    const p = parseDuration(next, defaultUnit);
    commit(p && p.seconds >= min && (max == null || p.seconds <= max) ? p.seconds : null);
  };
  const step = (dir: 1 | -1, big: boolean) => {
    const unit = parsed?.unit ?? defaultUnit;
    const base = parsed?.seconds ?? current ?? 0;
    let next = base + dir * (big ? 10 : 1) * UNIT_SECONDS[unit];
    next = Math.max(min, max != null ? Math.min(max, next) : next);
    setText(durationToText(next));
    commit(next);
  };
  const preview = error ?? (parsed ? durationToText(parsed.seconds, "long") : "Type a duration like 45m, 2h or 1:30.");
  const fade = reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out };
  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full max-w-xs flex-col gap-1.5 text-sm text-pui-foreground", className)}>
      <label htmlFor={`${id}-i`} className={cn(blockReset, "font-medium")}>
        {label}
      </label>
      <div className={cn(blockReset, "relative")}>
        <ClockIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-pui-muted-foreground" />
        <input
          id={`${id}-i`}
          name={name}
          value={text}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          role="spinbutton"
          aria-valuenow={current ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={current != null ? durationToText(current, "long") : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-p`}
          onBlur={() => {
            if (parsed && !error) setText(durationToText(parsed.seconds));
          }}
          onChange={(event) => setFromText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              step(event.key === "ArrowUp" ? 1 : -1, event.shiftKey);
            }
            if (event.key === "Enter" && parsed && !error) setText(durationToText(parsed.seconds));
          }}
          className={cn(controlReset, fieldClasses, "h-10 pl-9 pr-3 font-mono text-sm tabular-nums", error && invalidClasses)}
        />
      </div>
      <p id={`${id}-p`} aria-live="polite" className={cn(blockReset, "relative min-h-4 overflow-hidden text-xs", error ? "text-pui-danger-text" : parsed ? "text-pui-foreground" : "text-pui-muted-foreground")}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={preview} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={fade} className={cn(blockReset, "block")}>
            {parsed && !error ? <span aria-hidden="true" className="text-pui-muted-foreground">= </span> : null}
            {preview}
          </motion.span>
        </AnimatePresence>
      </p>
      {presets?.length ? (
        <div role="group" aria-label="Common durations" className={cn(blockReset, "flex flex-wrap gap-1.5")}>
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              disabled={disabled}
              aria-pressed={current === p}
              onClick={() => {
                setText(durationToText(p));
                commit(p);
              }}
              className={cn(
                controlReset,
                focusRing,
                "h-7 cursor-pointer rounded-pui-full border px-2.5 font-mono text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                current === p ? "border-pui-primary bg-pui-primary text-pui-primary-foreground" : "border-pui-border bg-pui-surface text-pui-foreground hover:bg-pui-muted",
              )}
            >
              {durationToText(p)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
});
