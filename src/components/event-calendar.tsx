"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import {
  addDays,
  addMonthsToMonth,
  compareISO,
  formatISO,
  localeWeekStart,
  monthMatrix,
  todayISO,
  toISOMonth,
  type WeekDay,
  weekdayNames,
} from "../lib/date";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "../lib/icons";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CalendarEvent {
  id: string;
  title: string;
  /** ISO date "YYYY-MM-DD". */
  date: string;
  /** Last day for multi-day events (inclusive). */
  end?: string;
  /** Short time label, e.g. "09:30". Omit for all-day. */
  time?: string;
  /** Default "primary". */
  tone?: Tone;
}

export interface EventCalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  events: readonly CalendarEvent[];
  /** Visible month "YYYY-MM" (controlled). */
  month?: string;
  /** Initial month when uncontrolled. Default: the month of `today`, else the first event. */
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** Called when an event chip is activated. */
  onEventClick?: (event: CalendarEvent) => void;
  /** Called when an empty part of a day is activated (Enter on the day, or a click). */
  onDayClick?: (date: string) => void;
  /** Chips shown per day before "+N more". Default 3. */
  maxPerDay?: number;
  /** BCP 47 locale for names. Default "en-US". */
  locale?: string;
  /** First day of the week. Default: from the locale. */
  weekStartsOn?: WeekDay;
  /** ISO "today". Default: the client's date after mount (none on the server). */
  today?: string;
  /** Accessible name. Default "Calendar". */
  label?: string;
}

function eventsByDay(events: readonly CalendarEvent[], first: string, last: string) {
  const map = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const end = event.end && compareISO(event.end, event.date) > 0 ? event.end : event.date;
    let day = compareISO(event.date, first) < 0 ? first : event.date;
    while (compareISO(day, end) <= 0 && compareISO(day, last) <= 0) {
      const list = map.get(day) ?? [];
      list.push(event);
      map.set(day, list);
      day = addDays(day, 1);
    }
  }
  for (const list of map.values()) {
    list.sort((a, b) => {
      const allDayA = a.time ? 1 : 0;
      const allDayB = b.time ? 1 : 0;
      return allDayA - allDayB || (a.time ?? "").localeCompare(b.time ?? "") || a.title.localeCompare(b.title);
    });
  }
  return map;
}

/**
 * Month view for events: chips sit inside each day sorted all-day first, busy days fold into a
 * "+N more" button that opens the whole day in place, multi-day events run across cells, and the
 * grid is keyboard-first (arrows, Home/End, PageUp/PageDown to change month). Intl only.
 */
export const EventCalendar = React.forwardRef<HTMLDivElement, EventCalendarProps>(function EventCalendar(
  {
    events,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    onEventClick,
    onDayClick,
    maxPerDay = 3,
    locale = "en-US",
    weekStartsOn,
    today: todayProp,
    label = "Calendar",
    className,
    ...props
  },
  ref,
) {
  const isClient = useIsClient();
  const reduced = usePrefersReducedMotion();
  const today = todayProp ?? (isClient ? todayISO() : null);
  const [month, setMonth] = useControllableState<string>({
    value: monthProp,
    defaultValue: () => defaultMonth ?? toISOMonth(todayProp ?? events[0]?.date ?? todayISO()) ?? "2026-01",
    onChange: onMonthChange,
    name: "EventCalendar.month",
  });
  const weekStart = weekStartsOn ?? localeWeekStart(locale);
  const weeks = React.useMemo(() => monthMatrix(month, weekStart, false), [month, weekStart]);
  const first = weeks[0]?.[0]?.iso ?? `${month}-01`;
  const last = weeks[weeks.length - 1]?.[6]?.iso ?? `${month}-28`;
  const byDay = React.useMemo(() => eventsByDay(events, first, last), [events, first, last]);
  const names = React.useMemo(() => weekdayNames(locale, weekStart, "short"), [locale, weekStart]);
  const [focusDay, setFocusDay] = React.useState<string>(() => `${month}-01`);
  const [openDay, setOpenDay] = React.useState<string | null>(null);
  const [direction, setDirection] = React.useState(0);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const wantFocus = React.useRef(false);
  const focusedInMonth = focusDay.startsWith(month) ? focusDay : `${month}-01`;

  React.useEffect(() => {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${focusedInMonth}"]`)?.focus();
  }, [focusedInMonth]);

  const goMonth = (delta: number, keepFocus = false) => {
    const next = addMonthsToMonth(month, delta);
    setDirection(delta);
    setOpenDay(null);
    setMonth(next);
    if (keepFocus) {
      wantFocus.current = true;
      setFocusDay(`${next}-01`);
    }
  };

  const moveFocus = (target: string) => {
    wantFocus.current = true;
    const targetMonth = target.slice(0, 7);
    if (targetMonth !== month) {
      setDirection(compareISO(target, focusedInMonth));
      setOpenDay(null);
      setMonth(targetMonth);
    }
    setFocusDay(target);
  };

  const onCellKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, iso: string) => {
    if (event.target !== event.currentTarget) return;
    const row = weeks.find((w) => w.some((d) => d.iso === iso)) ?? [];
    const index = row.findIndex((d) => d.iso === iso);
    let target: string | null = null;
    if (event.key === "ArrowRight") target = addDays(iso, 1);
    else if (event.key === "ArrowLeft") target = addDays(iso, -1);
    else if (event.key === "ArrowDown") target = addDays(iso, 7);
    else if (event.key === "ArrowUp") target = addDays(iso, -7);
    else if (event.key === "Home") target = addDays(iso, -index);
    else if (event.key === "End") target = addDays(iso, 6 - index);
    else if (event.key === "PageDown" || event.key === "PageUp") {
      event.preventDefault();
      goMonth(event.key === "PageDown" ? 1 : -1, true);
      return;
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onDayClick?.(iso);
      return;
    } else if (event.key === "Escape" && openDay) {
      event.preventDefault();
      setOpenDay(null);
      return;
    } else return;
    event.preventDefault();
    moveFocus(target);
  };

  const title = formatISO(`${month}-01`, locale, { month: "long", year: "numeric" });
  const chip = (event: CalendarEvent, iso: string, compact: boolean) => {
    const starts = event.date === iso || iso === first;
    const continues = !!event.end && compareISO(event.end, iso) > 0;
    return (
      <button
        type="button"
        key={event.id}
        onClick={(e) => {
          e.stopPropagation();
          onEventClick?.(event);
        }}
        title={event.time ? `${event.time} ${event.title}` : event.title}
        className={cn(
          controlReset,
          focusRing,
          toneClasses[event.tone ?? "primary"],
          "flex w-full min-w-0 cursor-pointer items-center gap-1 px-1.5 py-0.5 text-left text-[11px] leading-4",
          event.time
            ? "rounded-pui-sm text-pui-foreground hover:bg-pui-muted"
            : "bg-(--pui-tone)/15 font-medium text-(--pui-tone-text) hover:bg-(--pui-tone)/25",
          !event.time && starts ? "rounded-l-pui-sm" : null,
          !event.time && !continues ? "rounded-r-pui-sm" : null,
          compact ? null : "text-xs",
        )}
      >
        {event.time ? (
          <>
            <span aria-hidden="true" className={cn(blockReset, "size-1.5 shrink-0 rounded-pui-full bg-(--pui-tone)")} />
            <span className={cn(blockReset, "shrink-0 tabular-nums text-pui-muted-foreground")}>{event.time}</span>
          </>
        ) : null}
        <span className={cn(blockReset, "truncate")}>{starts || !event.end ? event.title : `↳ ${event.title}`}</span>
      </button>
    );
  };

  return (
    <div
      ref={ref}
      {...props}
      className={cn(
        blockReset,
        "flex w-full flex-col rounded-pui-lg border border-pui-border bg-pui-background text-pui-foreground",
        className,
      )}
    >
      <div className={cn(blockReset, "flex items-center gap-2 border-b border-pui-border px-3 py-2")}>
        <h2 aria-live="polite" className={cn(blockReset, "flex-1 text-sm font-semibold")}>
          {title}
        </h2>
        {today ? (
          <button
            type="button"
            onClick={() => {
              const target = toISOMonth(today);
              if (target && target !== month) {
                setDirection(compareISO(target, month));
                setOpenDay(null);
                setMonth(target);
              }
              setFocusDay(today);
            }}
            className={cn(controlReset, focusRing, "h-7 cursor-pointer rounded-pui-md border border-pui-border px-2.5 text-xs hover:bg-pui-muted")}
          >
            Today
          </button>
        ) : null}
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => goMonth(-1)}
          className={cn(controlReset, focusRing, "flex size-7 cursor-pointer items-center justify-center rounded-pui-md hover:bg-pui-muted")}
        >
          <ChevronLeftIcon className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => goMonth(1)}
          className={cn(controlReset, focusRing, "flex size-7 cursor-pointer items-center justify-center rounded-pui-md hover:bg-pui-muted")}
        >
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
      <div role="grid" aria-label={`${label}, ${title}`} ref={gridRef} className={cn(blockReset, "relative flex flex-col overflow-x-clip")}>
        <div role="row" className={cn(blockReset, "grid grid-cols-7 border-b border-pui-border")}>
          {names.map((name) => (
            <div
              key={name}
              role="columnheader"
              className={cn(blockReset, "px-2 py-1.5 text-[11px] font-medium uppercase tracking-wide text-pui-muted-foreground")}
            >
              {name}
            </div>
          ))}
        </div>
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div
            key={month}
            role="rowgroup"
            className={cn(blockReset, "flex flex-col")}
            initial={reduced ? false : { opacity: 0, x: direction >= 0 ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: direction >= 0 ? -24 : 24 }}
            transition={{ duration: 0.22, ease: easings.out }}
          >
            {weeks.map((week) => (
              <div role="row" key={week[0]?.iso} className={cn(blockReset, "grid grid-cols-7 border-b border-pui-border last:border-b-0")}>
                {week.map((day, col) => {
                  const list = byDay.get(day.iso) ?? [];
                  const visible = list.length > maxPerDay ? list.slice(0, Math.max(0, maxPerDay - 1)) : list;
                  const hidden = list.length - visible.length;
                  const isToday = day.iso === today;
                  const isOpen = openDay === day.iso;
                  const dayLabel = formatISO(day.iso, locale, { weekday: "long", month: "long", day: "numeric" });
                  return (
                    <div
                      key={day.iso}
                      role="gridcell"
                      data-date={day.iso}
                      data-outside={day.outside || undefined}
                      tabIndex={day.iso === focusedInMonth ? 0 : -1}
                      aria-label={`${dayLabel}${list.length ? `, ${list.length} event${list.length === 1 ? "" : "s"}` : ""}`}
                      aria-current={isToday ? "date" : undefined}
                      onKeyDown={(e) => onCellKeyDown(e, day.iso)}
                      onFocus={(e) => e.target === e.currentTarget && setFocusDay(day.iso)}
                      onClick={(e) => e.target === e.currentTarget && onDayClick?.(day.iso)}
                      className={cn(
                        blockReset,
                        focusRing,
                        "relative flex min-h-24 min-w-0 flex-col gap-0.5 border-r border-pui-border p-1 last:border-r-0 focus-visible:-outline-offset-2",
                        day.outside ? "bg-pui-muted/40" : null,
                        onDayClick ? "cursor-pointer" : null,
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          blockReset,
                          "mb-0.5 ml-0.5 flex size-6 items-center justify-center rounded-pui-full text-xs tabular-nums",
                          isToday ? "bg-pui-primary font-semibold text-pui-primary-foreground" : null,
                          !isToday && day.outside ? "text-pui-muted-foreground" : null,
                        )}
                      >
                        {day.day}
                      </span>
                      {visible.map((event) => chip(event, day.iso, true))}
                      {hidden > 0 ? (
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenDay(isOpen ? null : day.iso);
                            if (!isOpen) {
                              requestAnimationFrame(() =>
                                gridRef.current?.querySelector<HTMLElement>(`[data-day-close="${day.iso}"]`)?.focus(),
                              );
                            }
                          }}
                          className={cn(
                            controlReset,
                            focusRing,
                            "cursor-pointer rounded-pui-sm px-1.5 py-0.5 text-left text-[11px] font-medium text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground",
                          )}
                        >
                          +{hidden} more
                        </button>
                      ) : null}
                      <AnimatePresence>
                        {isOpen ? (
                          <motion.div
                            role="dialog"
                            aria-label={dayLabel}
                            initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.94 }}
                            transition={{ duration: 0.16, ease: easings.out }}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") {
                                e.stopPropagation();
                                setOpenDay(null);
                                gridRef.current?.querySelector<HTMLElement>(`[data-date="${day.iso}"]`)?.focus();
                              }
                            }}
                            className={cn(
                              blockReset,
                              col >= 5 ? "-right-1 origin-top-right" : "-left-1 origin-top-left",
                              "absolute -top-1 z-10 flex w-[calc(100%+3rem)] min-w-44 flex-col gap-0.5 rounded-pui-md border border-pui-border bg-pui-background p-1.5 shadow-pui-lg",
                            )}
                          >
                            <div className={cn(blockReset, "mb-1 flex items-center justify-between gap-2 px-1 text-xs font-semibold")}>
                              <span>{dayLabel}</span>
                              <button
                                type="button"
                                aria-label="Close"
                                data-day-close={day.iso}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenDay(null);
                                }}
                                className={cn(controlReset, focusRing, "flex size-5 cursor-pointer items-center justify-center rounded-pui-sm hover:bg-pui-muted")}
                              >
                                <XIcon className="size-3.5" />
                              </button>
                            </div>
                            <ul className={cn(listReset, "flex flex-col gap-0.5")}>
                              {list.map((event) => (
                                <li key={event.id}>{chip(event, day.iso, false)}</li>
                              ))}
                            </ul>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
});
