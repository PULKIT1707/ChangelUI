"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "../lib/icons";
import { addDays, addMonths, compareISO, dateFormatter, endOfWeek, formatISO, localeWeekStart, startOfWeek, todayISO, type WeekDay } from "../lib/date";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type DateStepperPeriod = "day" | "week" | "month";

export interface DateStepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Any ISO date (YYYY-MM-DD) inside the shown period. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, range: { start: string; end: string }) => void;
  period?: DateStepperPeriod;
  /** Default "week". */
  defaultPeriod?: DateStepperPeriod;
  onPeriodChange?: (period: DateStepperPeriod) => void;
  /** Periods offered in the switcher. One entry hides it. Default ["day", "week", "month"]. */
  periods?: readonly DateStepperPeriod[];
  /** Default "en-US". */
  locale?: string;
  /** First day of the week; defaults to the locale's. */
  weekStartsOn?: WeekDay;
  /** Today's ISO date. Pass it for deterministic server rendering. */
  today?: string;
  /** Earliest ISO date that may be shown. */
  min?: string;
  /** Latest ISO date that may be shown. */
  max?: string;
  /** Accessible name. Default "Date range". */
  "aria-label"?: string;
}

const periodLabels: Record<DateStepperPeriod, string> = { day: "Day", week: "Week", month: "Month" };
const todayLabels: Record<DateStepperPeriod, string> = { day: "Today", week: "This week", month: "This month" };

function utc(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

/** The first and last ISO date of the period that contains `iso`. */
export function periodRange(iso: string, period: DateStepperPeriod, weekStartsOn: WeekDay): { start: string; end: string } {
  if (period === "day") return { start: iso, end: iso };
  if (period === "week") return { start: startOfWeek(iso, weekStartsOn), end: endOfWeek(iso, weekStartsOn) };
  const start = `${iso.slice(0, 7)}-01`;
  return { start, end: addDays(addMonths(start, 1), -1) };
}

function rangeLabel(iso: string, period: DateStepperPeriod, weekStartsOn: WeekDay, locale: string): string {
  if (period === "day") return formatISO(iso, locale, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  if (period === "month") return formatISO(iso, locale, { month: "long", year: "numeric" });
  const { start, end } = periodRange(iso, period, weekStartsOn);
  const f = dateFormatter(locale, { month: "short", day: "numeric", year: "numeric" });
  return typeof f.formatRange === "function" ? f.formatRange(utc(start), utc(end)) : `${f.format(utc(start))} – ${f.format(utc(end))}`;
}

function step(iso: string, period: DateStepperPeriod, dir: 1 | -1): string {
  if (period === "day") return addDays(iso, dir);
  if (period === "week") return addDays(iso, 7 * dir);
  return addMonths(`${iso.slice(0, 7)}-01`, dir);
}

/**
 * A compact "‹ Nov 9 – 15, 2026 ›" navigator for reports and calendars: step by day, week or
 * month, jump back to today, and use the arrow keys. The label slides in the direction of travel
 * and the new range is announced.
 */
export const DateStepper = React.forwardRef<HTMLDivElement, DateStepperProps>(function DateStepper(
  {
    value: valueProp,
    defaultValue,
    onValueChange,
    period: periodProp,
    defaultPeriod = "week",
    onPeriodChange,
    periods = ["day", "week", "month"],
    locale = "en-US",
    weekStartsOn: weekStartsOnProp,
    today: todayProp,
    min,
    max,
    "aria-label": ariaLabel = "Date range",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const today = todayProp ?? todayISO();
  const weekStartsOn = weekStartsOnProp ?? localeWeekStart(locale);
  const [innerValue, setInnerValue] = React.useState(defaultValue ?? today);
  const [innerPeriod, setInnerPeriod] = React.useState<DateStepperPeriod>(defaultPeriod);
  const value = valueProp ?? innerValue;
  const period = periodProp ?? innerPeriod;
  const [dir, setDir] = React.useState<1 | -1>(1);

  const range = periodRange(value, period, weekStartsOn);
  const label = rangeLabel(value, period, weekStartsOn, locale);
  const prevDisabled = min !== undefined && compareISO(range.start, min) <= 0;
  const nextDisabled = max !== undefined && compareISO(range.end, max) >= 0;
  const onToday = compareISO(range.start, today) <= 0 && compareISO(today, range.end) <= 0;

  const commit = (next: string, nextPeriod = period) => {
    if (valueProp === undefined) setInnerValue(next);
    onValueChange?.(next, periodRange(next, nextPeriod, weekStartsOn));
  };
  const move = (d: 1 | -1) => {
    if ((d < 0 && prevDisabled) || (d > 0 && nextDisabled)) return;
    setDir(d);
    commit(step(value, period, d));
  };
  const goToday = () => {
    if (onToday) return;
    setDir(compareISO(today, value) < 0 ? -1 : 1);
    commit(today);
  };
  const choosePeriod = (p: DateStepperPeriod) => {
    if (p === period) return;
    if (periodProp === undefined) setInnerPeriod(p);
    onPeriodChange?.(p);
  };

  const handleKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft") move(-1);
    else if (e.key === "ArrowRight") move(1);
    else if (e.key === "Home") goToday();
    else return;
    e.preventDefault();
  };

  const navButton = cn(
    controlReset,
    focusRing,
    "grid size-8 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-40",
  );
  const slide = reduced ? 0 : 14;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      {...props}
      data-period={period}
      className={cn(blockReset, "inline-flex flex-wrap items-center gap-2 text-sm text-pui-foreground", className)}
    >
      <div className={cn(blockReset, "inline-flex h-9 items-center gap-0.5 rounded-pui-lg border border-pui-border bg-pui-surface px-0.5 shadow-pui-sm")}>
        <button type="button" aria-label={`Previous ${period}`} disabled={prevDisabled} onClick={() => move(-1)} onKeyDown={handleKey} className={navButton}>
          <ChevronLeftIcon className="size-4" />
        </button>
        <span className={cn(blockReset, "relative grid min-w-44 overflow-hidden px-1 text-center font-medium tabular-nums")}>
          <AnimatePresence initial={false} mode="popLayout" custom={dir}>
            <motion.span
              key={`${period}-${label}`}
              custom={dir}
              initial={{ x: dir * slide, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -dir * slide, opacity: 0 }}
              transition={reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out }}
              className={cn(blockReset, "col-start-1 row-start-1 whitespace-nowrap")}
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
        <button type="button" aria-label={`Next ${period}`} disabled={nextDisabled} onClick={() => move(1)} onKeyDown={handleKey} className={navButton}>
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
      <button
        type="button"
        onClick={goToday}
        onKeyDown={handleKey}
        aria-disabled={onToday || undefined}
        className={cn(
          controlReset,
          focusRing,
          "h-9 cursor-pointer rounded-pui-lg border border-pui-border bg-pui-surface px-3 font-medium shadow-pui-sm transition-colors hover:bg-pui-muted aria-disabled:cursor-default aria-disabled:text-pui-muted-foreground aria-disabled:hover:bg-pui-surface",
        )}
      >
        {todayLabels[period]}
      </button>
      {periods.length > 1 ? (
        <div role="group" aria-label="Period" data-period-switch="" className={cn(blockReset, "inline-flex h-9 items-center gap-0.5 rounded-pui-lg bg-pui-muted p-0.5")}>
          {periods.map((p) => {
            const on = p === period;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={on}
                onClick={() => choosePeriod(p)}
                className={cn(controlReset, focusRing, "relative h-8 cursor-pointer rounded-pui-md px-3 font-medium transition-colors", on ? "text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground")}
              >
                {on ? <motion.span aria-hidden="true" layoutId={reduced ? undefined : `${id}-pill`} transition={springs.snappy} className={cn(blockReset, "absolute inset-0 rounded-[inherit] bg-pui-surface shadow-pui-sm")} /> : null}
                <span className={cn(blockReset, "relative")}>{periodLabels[p]}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {`Showing ${label}`}
      </span>
    </div>
  );
});
