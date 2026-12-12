"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface MonthRange {
  /** "YYYY-MM". */
  start: string | null;
  /** "YYYY-MM". */
  end: string | null;
}
export interface MonthPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Default "single". */
  mode?: "single" | "range";
  /** Single mode: selected "YYYY-MM". */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (month: string) => void;
  /** Range mode: selected months. */
  range?: MonthRange;
  defaultRange?: MonthRange;
  onRangeChange?: (range: MonthRange) => void;
  /** Earliest selectable "YYYY-MM". */
  min?: string;
  /** Latest selectable "YYYY-MM". */
  max?: string;
  /** Year shown first when nothing is selected. Default: the current year. */
  defaultYear?: number;
  /** Month names come from Intl in this locale. Default "en-US". */
  locale?: string;
  /** Accessible name. Default "Choose a month". */
  label?: string;
}
const EMPTY: MonthRange = { start: null, end: null };
const iso = (y: number, m: number) => `${String(y).padStart(4, "0")}-${String(m + 1).padStart(2, "0")}`;
const yearOf = (m: string | null | undefined) => (m ? Number(m.slice(0, 4)) : undefined);
function monthsBetween(a: string, b: string): number {
  const [ay, am] = a.split("-").map(Number) as [number, number];
  const [by, bm] = b.split("-").map(Number) as [number, number];
  return (by - ay) * 12 + (bm - am) + 1;
}
/**
 * Month-and-year picker for billing periods, card expiry, reports and "since" filters: a 4x3 month
 * grid with a sliding year header, arrow / Page key navigation that crosses year boundaries,
 * min / max limits, a today marker, and a range mode with a hover preview and a month count.
 */
export const MonthPicker = React.forwardRef<HTMLDivElement, MonthPickerProps>(function MonthPicker(
  {
    mode = "single",
    value,
    defaultValue = null,
    onValueChange,
    range: rangeProp,
    defaultRange = EMPTY,
    onRangeChange,
    min,
    max,
    defaultYear,
    locale = "en-US",
    label = "Choose a month",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [single, setSingle] = useControllableState<string | null>({ value, defaultValue, onChange: (m) => m && onValueChange?.(m), name: "MonthPicker" });
  const [range, setRange] = useControllableState<MonthRange>({ value: rangeProp, defaultValue: defaultRange, onChange: onRangeChange, name: "MonthPicker" });
  const anchor = mode === "range" ? range.start ?? range.end : single;
  const [year, setYear] = React.useState(() => yearOf(anchor) ?? defaultYear ?? yearOf(max) ?? yearOf(min) ?? new Date().getFullYear());
  const [dir, setDir] = React.useState(0);
  const [focusIdx, setFocusIdx] = React.useState(() => (anchor && yearOf(anchor) === year ? Number(anchor.slice(5)) - 1 : 0));
  const [hover, setHover] = React.useState<string | null>(null);
  const [today, setToday] = React.useState<string | null>(null);
  React.useEffect(() => {
    const d = new Date();
    setToday(iso(d.getFullYear(), d.getMonth()));
  }, []);
  const cells = React.useRef<Array<HTMLButtonElement | null>>([]);
  const wantFocus = React.useRef(false);
  React.useEffect(() => {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    cells.current[focusIdx]?.focus();
  }, [focusIdx, year]);
  const names = React.useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
    const long = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
    return Array.from({ length: 12 }, (_, m) => ({ short: short.format(Date.UTC(2000, m, 1)), long: long.format(Date.UTC(2000, m, 1)) }));
  }, [locale]);
  const fmt = (m: string) => `${names[Number(m.slice(5)) - 1]?.short ?? ""} ${m.slice(0, 4)}`;
  const disabled = (m: string) => (min !== undefined && m < min) || (max !== undefined && m > max);
  const goYear = (next: number) => {
    setDir(next > year ? 1 : -1);
    setYear(next);
  };
  const choose = (m: string) => {
    if (disabled(m)) return;
    if (mode === "single") {
      setSingle(m);
      return;
    }
    if (!range.start || range.end) setRange({ start: m, end: null });
    else setRange(m < range.start ? { start: m, end: range.start } : { start: range.start, end: m });
  };
  const move = (delta: number) => {
    let idx = focusIdx + delta;
    let y = year;
    while (idx < 0) {
      idx += 12;
      y -= 1;
    }
    while (idx > 11) {
      idx -= 12;
      y += 1;
    }
    wantFocus.current = true;
    if (y !== year) goYear(y);
    setFocusIdx(idx);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4, PageUp: -12, PageDown: 12 };
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      wantFocus.current = true;
      setFocusIdx(e.key === "Home" ? 0 : 11);
      return;
    }
    const d = map[e.key];
    if (d === undefined) return;
    e.preventDefault();
    move(d);
  };
  const end = range.end ?? (range.start && hover && mode === "range" ? hover : null);
  const [lo, hi] = range.start && end ? (end < range.start ? [end, range.start] : [range.start, end]) : [range.start, range.start];
  const summary =
    mode === "range"
      ? range.start && range.end
        ? `${fmt(range.start)} – ${fmt(range.end)} · ${monthsBetween(range.start, range.end)} months`
        : range.start
          ? `From ${fmt(range.start)}: pick the last month`
          : "Pick the first month"
      : single
        ? fmt(single)
        : "No month selected";
  const navBtn = cn(controlReset, focusRing, "inline-flex size-8 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-40");
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      {...props}
      data-mode={mode}
      className={cn(blockReset, "inline-flex w-72 flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-3 text-pui-surface-foreground shadow-sm", className)}
    >
      <div className={cn(blockReset, "flex items-center justify-between")}>
        <button type="button" aria-label="Previous year" disabled={min !== undefined && year <= Number(min.slice(0, 4))} onClick={() => goYear(year - 1)} className={navBtn}>
          <ChevronLeftIcon className={cn(blockReset, "size-4")} />
        </button>
        <div className={cn(blockReset, "relative h-6 flex-1 overflow-hidden text-center")}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={year}
              aria-live="polite"
              initial={reduced ? false : { x: dir * 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduced ? undefined : { x: dir * -24, opacity: 0 }}
              transition={reduced ? { duration: 0 } : springs.snappy}
              className={cn(blockReset, "inline-block text-sm font-semibold tabular-nums leading-6")}
            >
              {year}
            </motion.span>
          </AnimatePresence>
        </div>
        <button type="button" aria-label="Next year" disabled={max !== undefined && year >= Number(max.slice(0, 4))} onClick={() => goYear(year + 1)} className={navBtn}>
          <ChevronRightIcon className={cn(blockReset, "size-4")} />
        </button>
      </div>
      <div className={cn(blockReset, "grid grid-cols-4 gap-y-1")}>
        {names.map((n, i) => {
          const m = iso(year, i);
          const off = disabled(m);
          const isEdge = mode === "range" ? m === range.start || m === range.end : m === single;
          const inside = mode === "range" && lo && hi ? m > lo && m < hi : false;
          const edgeLo = mode === "range" && lo && hi && lo !== hi && m === lo;
          const edgeHi = mode === "range" && lo && hi && lo !== hi && m === hi;
          return (
            <div key={m} className={cn(blockReset, "relative flex h-10 items-center justify-center")}>
              {inside || edgeLo || edgeHi ? (
                <span aria-hidden="true" className={cn(blockReset, "absolute inset-y-1 bg-pui-primary/10", inside && "inset-x-0", edgeLo && "left-1/2 right-0", edgeHi && "left-0 right-1/2")} />
              ) : null}
              <button
                ref={(el) => {
                  cells.current[i] = el;
                }}
                type="button"
                disabled={off}
                tabIndex={i === focusIdx ? 0 : -1}
                aria-pressed={isEdge}
                aria-label={`${n.long} ${year}${m === today ? ", current month" : ""}`}
                onFocus={() => setFocusIdx(i)}
                onPointerEnter={() => setHover(m)}
                onPointerLeave={() => setHover(null)}
                onKeyDown={onKeyDown}
                onClick={() => choose(m)}
                className={cn(
                  controlReset,
                  focusRing,
                  "relative z-10 inline-flex h-8 w-14 cursor-pointer items-center justify-center rounded-pui-full text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-35",
                  isEdge ? "bg-pui-primary font-semibold text-pui-primary-foreground" : "text-pui-foreground hover:bg-pui-muted",
                  inside && !isEdge && "text-pui-primary-text",
                )}
              >
                {isEdge ? (
                  <motion.span key={`${m}-on`} initial={reduced ? false : { scale: 0.7 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : springs.bouncy} className={cn(blockReset, "inline-block")}>
                    {n.short}
                  </motion.span>
                ) : (
                  n.short
                )}
                {m === today && !isEdge ? <span aria-hidden="true" className={cn(blockReset, "absolute bottom-0.5 size-1 rounded-pui-full bg-pui-primary")} /> : null}
              </button>
            </div>
          );
        })}
      </div>
      <p role="status" className={cn(blockReset, "border-t border-pui-border pt-2 text-center text-xs text-pui-muted-foreground")}>
        {summary}
      </p>
    </div>
  );
});
