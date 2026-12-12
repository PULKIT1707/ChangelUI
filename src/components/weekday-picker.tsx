"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, disabledStyles, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

/** 0 = Sunday ... 6 = Saturday, like Date#getDay. */
export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface WeekdayPickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: WeekdayIndex[];
  defaultValue?: WeekdayIndex[];
  /** Called with the selected days, sorted from Sunday. */
  onValueChange?: (days: WeekdayIndex[]) => void;
  /** First column. Default 1 (Monday). */
  weekStartsOn?: WeekdayIndex;
  /** Used for day names and the summary. Default "en-US" so server and client agree. */
  locale?: string;
  /** Shows "Weekdays", "Weekends" and "Every day" shortcuts. Default true. */
  presets?: boolean;
  /** Shows a plain-language summary ("Mon, Wed and Fri"). Default true. */
  showSummary?: boolean;
  /** Group label for screen readers. Default "Repeat on". */
  label?: string;
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  /** Overrides the summary text. */
  formatSummary?: (days: WeekdayIndex[]) => string;
}

const ALL: WeekdayIndex[] = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS: WeekdayIndex[] = [1, 2, 3, 4, 5];
const WEEKENDS: WeekdayIndex[] = [0, 6];
const dayButton = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-12 text-base" } as const;

function dayName(day: WeekdayIndex, locale: string, weekday: "narrow" | "short" | "long") {
  // 2023-01-01 was a Sunday.
  return new Intl.DateTimeFormat(locale, { weekday, timeZone: "UTC" }).format(new Date(Date.UTC(2023, 0, 1 + day)));
}

const sameSet = (a: readonly WeekdayIndex[], b: readonly WeekdayIndex[]) =>
  a.length === b.length && a.every((d) => b.includes(d));

function listFormat(items: string[], locale: string) {
  if (typeof Intl !== "undefined" && "ListFormat" in Intl) {
    return new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(items);
  }
  return items.join(", ");
}

/**
 * Days-of-week toggles for repeating schedules (alarms, recurring meetings, opening hours): one
 * round button per day, shortcuts for weekdays, weekends and every day, and a plain-language summary
 * of the choice. The week can start on any day, and arrow keys move between days.
 */
export const WeekdayPicker = React.forwardRef<HTMLDivElement, WeekdayPickerProps>(function WeekdayPicker(
  {
    value,
    defaultValue = [],
    onValueChange,
    weekStartsOn = 1,
    locale = "en-US",
    presets = true,
    showSummary = true,
    label = "Repeat on",
    size = "md",
    disabled = false,
    formatSummary,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const summaryId = React.useId();
  const [days, setDaysRaw] = useControllableState<WeekdayIndex[]>({
    value,
    defaultValue,
    onChange: onValueChange,
    name: "WeekdayPicker",
  });
  const setDays = (next: WeekdayIndex[]) => setDaysRaw([...new Set(next)].sort((a, b) => a - b));
  const order = React.useMemo(() => ALL.map((_, i) => ((weekStartsOn + i) % 7) as WeekdayIndex), [weekStartsOn]);
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = React.useState(0);

  const toggle = (day: WeekdayIndex) =>
    setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day]);

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let next: number | null = null;
    if (event.key in moves) next = (index + (moves[event.key] ?? 0) + 7) % 7;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 6;
    if (next === null) return;
    event.preventDefault();
    setFocusIndex(next);
    buttons.current[next]?.focus();
  };

  const summary = (() => {
    if (formatSummary) return formatSummary(days);
    if (days.length === 0) return "No days selected";
    if (days.length === 7) return "Every day";
    if (sameSet(days, WEEKDAYS)) return "Every weekday";
    if (sameSet(days, WEEKENDS)) return "Weekends";
    const sorted = order.filter((d) => days.includes(d));
    return listFormat(
      sorted.map((d) => dayName(d, locale, "short")),
      locale,
    );
  })();

  const presetList: { label: string; days: WeekdayIndex[] }[] = [
    { label: "Weekdays", days: WEEKDAYS },
    { label: "Weekends", days: WEEKENDS },
    { label: "Every day", days: ALL },
  ];

  return (
    <div
      ref={ref}
      data-size={size}
      {...props}
      className={cn(blockReset, "inline-flex flex-col gap-3", disabled && "opacity-60", className)}
    >
      <div
        role="group"
        aria-label={label}
        aria-describedby={showSummary ? summaryId : undefined}
        className={cn(blockReset, "flex flex-wrap items-center gap-1.5")}
      >
        {order.map((day, index) => {
          const on = days.includes(day);
          return (
            <motion.button
              key={day}
              ref={(node) => {
                buttons.current[index] = node;
              }}
              type="button"
              aria-pressed={on}
              aria-label={dayName(day, locale, "long")}
              disabled={disabled}
              tabIndex={index === focusIndex ? 0 : -1}
              onFocus={() => setFocusIndex(index)}
              onClick={() => toggle(day)}
              onKeyDown={(event) => onKeyDown(event, index)}
              whileTap={reduced ? undefined : { scale: 0.9 }}
              transition={springs.press}
              className={cn(
                controlReset,
                focusRing,
                disabledStyles,
                "relative inline-flex cursor-pointer select-none items-center justify-center rounded-pui-full border font-semibold transition-colors duration-(--pui-duration-fast)",
                dayButton[size],
                on
                  ? "border-pui-primary bg-pui-primary text-pui-primary-foreground shadow-[inset_0_1px_0_var(--pui-solid-highlight)]"
                  : "border-pui-border bg-pui-surface text-pui-foreground hover:bg-pui-muted",
                (day === 0 || day === 6) && !on && "text-pui-muted-foreground",
              )}
            >
              <span aria-hidden="true" className={blockReset}>{dayName(day, locale, "narrow")}</span>
            </motion.button>
          );
        })}
      </div>
      {presets || showSummary ? (
        <div className={cn(blockReset, "flex flex-wrap items-center gap-x-3 gap-y-2")}>
          {presets ? (
            <div className={cn(blockReset, "flex flex-wrap gap-1")}>
              {presetList.map((preset) => {
                const active = sameSet(days, preset.days);
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => setDays(active ? [] : preset.days)}
                    className={cn(
                      controlReset,
                      focusRing,
                      disabledStyles,
                      "h-7 cursor-pointer rounded-pui-full px-2.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-pui-primary/12 text-pui-primary-text"
                        : "text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground",
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          ) : null}
          {showSummary ? (
            <p
              id={summaryId}
              aria-live="polite"
              className={cn(
                blockReset,
                "text-xs",
                days.length === 0 ? "text-pui-muted-foreground" : "text-pui-foreground",
              )}
            >
              {summary}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});
