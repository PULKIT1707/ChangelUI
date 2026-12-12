"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronDownIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface StoreHoursRange {
  /** 0 = Sunday … 6 = Saturday. */
  day: number;
  /** 24-hour "HH:MM" in the store's time zone. */
  open: string;
  /** 24-hour "HH:MM". Use "24:00" for midnight; a close before open runs past midnight. */
  close: string;
}
export interface StoreHoursProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Opening ranges. Days with no range are closed. */
  hours: StoreHoursRange[];
  /** IANA zone of the store, e.g. "Europe/Paris". Default: the visitor's zone. */
  timeZone?: string;
  /** Minutes before closing that show "Closes soon". Default 60. */
  closingSoonMinutes?: number;
  /** Locale for day and time labels. */
  locale?: string;
  /** Opens the weekly table by default. */
  defaultExpanded?: boolean;
  /** Fixed "now" for demos and tests. Default: the live clock, read after mount. */
  now?: Date;
}
const subscribe = (onChange: () => void) => {
  const t = setInterval(onChange, 30_000);
  return () => clearInterval(t);
};
const getSnapshot = () => Math.floor(Date.now() / 60_000) * 60_000;
const getServerSnapshot = () => null;
function useMinuteClock(): number | null {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
const WEEK = 7 * 1440;
const toMin = (hhmm: string) => {
  const [h = "0", m = "0"] = hhmm.split(":");
  return Number(h) * 60 + Number(m);
};
/** Day of week and minute of day of `t` in `timeZone`. */
function zonedWeekMinute(t: number, timeZone?: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(t);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, minute: day * 1440 + Number(get("hour")) * 60 + Number(get("minute")) };
}
function intervals(hours: StoreHoursRange[]) {
  return hours.map((r) => {
    const start = r.day * 1440 + toMin(r.open);
    let end = r.day * 1440 + toMin(r.close);
    if (end <= start) end += 1440;
    return { start, end };
  });
}
/**
 * "Open now · Closes 6 PM" for store, restaurant and support pages: the live status in the
 * store's own time zone, a "Closes soon" warning, the next opening when closed, and an expandable
 * week with today highlighted. Overnight ranges are handled.
 */
export const StoreHours = React.forwardRef<HTMLDivElement, StoreHoursProps>(function StoreHours(
  { hours, timeZone, closingSoonMinutes = 60, locale, defaultExpanded = false, now, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const clock = useMinuteClock();
  const t = now ? now.getTime() : clock;
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const panelId = React.useId();
  const fmtTime = (min: number) => {
    const m = ((min % 1440) + 1440) % 1440;
    return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: m % 60 ? "2-digit" : undefined, timeZone: "UTC" }).format(Date.UTC(2024, 0, 1, Math.floor(m / 60), m % 60));
  };
  const dayName = (d: number, style: "long" | "short" = "long") =>
    new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" }).format(Date.UTC(2024, 0, 7 + d));
  const ranges = intervals(hours);
  let state: "unknown" | "open" | "soon" | "closed" = "unknown";
  let detail = "";
  let today = -1;
  if (t !== null) {
    const { day, minute } = zonedWeekMinute(t, timeZone);
    today = day;
    const current = ranges.find((r) => [minute, minute + WEEK].some((m) => m >= r.start && m < r.end));
    if (current) {
      const left = (current.end - minute + WEEK) % WEEK;
      state = left <= closingSoonMinutes ? "soon" : "open";
      detail = state === "soon" ? `Closes in ${left} min` : `Closes ${fmtTime(current.end)}`;
    } else if (ranges.length) {
      const next = ranges.map((r) => ({ r, wait: (r.start - minute + WEEK) % WEEK })).sort((a, b) => a.wait - b.wait)[0]!;
      const nextDay = Math.floor((next.r.start % WEEK) / 1440);
      const when = next.wait < 1440 - (minute % 1440) ? "" : nextDay === (day + 1) % 7 ? "tomorrow " : `${dayName(nextDay, "short")} `;
      state = "closed";
      detail = `Opens ${when}${fmtTime(next.r.start)}`;
    } else {
      state = "closed";
      detail = "Temporarily closed";
    }
  }
  const badge = {
    unknown: { text: "Hours", cls: "bg-pui-muted text-pui-muted-foreground", dot: "bg-pui-muted-foreground" },
    open: { text: "Open now", cls: "bg-pui-success/12 text-pui-success-text", dot: "bg-pui-success" },
    soon: { text: "Closes soon", cls: "bg-pui-warning/15 text-pui-warning-text", dot: "bg-pui-warning" },
    closed: { text: "Closed", cls: "bg-pui-danger/10 text-pui-danger-text", dot: "bg-pui-danger" },
  }[state];
  const byDay = Array.from({ length: 7 }, (_, d) => hours.filter((r) => r.day === d));
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <div
      ref={ref}
      data-state={state}
      {...props}
      className={cn(blockReset, "w-full rounded-pui-xl border border-pui-border bg-pui-surface text-sm text-pui-surface-foreground", className)}
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((v) => !v)}
        className={cn(controlReset, focusRing, "flex w-full cursor-pointer items-center gap-3 rounded-pui-xl px-4 py-3 text-left")}
      >
        <span className={cn(blockReset, "inline-flex items-center gap-1.5 rounded-pui-full px-2 py-0.5 text-xs font-semibold", badge.cls)}>
          <span aria-hidden="true" className={cn(blockReset, "size-1.5 rounded-full", badge.dot)} />
          {badge.text}
        </span>
        <span className={cn(blockReset, "min-w-0 flex-1 truncate text-pui-foreground")}>{detail || "\u00a0"}</span>
        <span className="sr-only">{expanded ? "Hide weekly hours" : "Show weekly hours"}</span>
        <motion.span aria-hidden="true" animate={{ rotate: expanded ? 180 : 0 }} transition={reduced ? { duration: 0 } : springs.snappy} className="inline-flex text-pui-muted-foreground">
          <ChevronDownIcon className="size-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            id={panelId}
            key="panel"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : springs.smooth}
            className="overflow-hidden"
          >
            <ul aria-label="Weekly hours" className={cn(listReset, "border-t border-pui-border px-2 py-2")}>
              {order.map((d) => {
                const isToday = d === today;
                const slots = byDay[d]!;
                return (
                  <li
                    key={d}
                    aria-current={isToday ? "date" : undefined}
                    className={cn(blockReset, "flex items-baseline justify-between gap-4 rounded-pui-md px-2 py-1.5", isToday ? "bg-pui-muted font-medium text-pui-foreground" : "text-pui-muted-foreground")}
                  >
                    <span>
                      {dayName(d)}
                      {isToday ? <span className="ml-1.5 text-xs text-pui-primary-text">Today</span> : null}
                    </span>
                    <span className="tabular-nums">{slots.length ? slots.map((r) => `${fmtTime(toMin(r.open))} – ${fmtTime(toMin(r.close))}`).join(", ") : "Closed"}</span>
                  </li>
                );
              })}
            </ul>
            {timeZone ? <p className={cn(blockReset, "px-4 pb-3 text-xs text-pui-muted-foreground")}>Times shown in {timeZone.replace(/_/g, " ")}</p> : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
