"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface DateTileProps extends Omit<React.HTMLAttributes<HTMLTimeElement>, "children"> {
  /** A Date or an ISO date. "2026-12-14" is read as that local day, not UTC midnight. */
  date: Date | string;
  /** Last day of a multi-day event; shows "12–14" (or both months when they differ). */
  endDate?: Date | string;
  /** Default "en-US" (fixed so server and client render the same). */
  locale?: string;
  /** Show the weekday under the day number. Default false. */
  showWeekday?: boolean;
  /** "calendar" (colored month band), "outline" or "soft". Default "calendar". */
  variant?: "calendar" | "outline" | "soft";
  /** Band color. Default "danger" (the classic calendar red). */
  tone?: Tone;
  /** 48 / 56 / 72 px wide. Default "md". */
  size?: "sm" | "md" | "lg";
  /** After mount, mark today with a dot and dim past dates. Default true. */
  relative?: boolean;
}

function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
}

const dayKey = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const sizes = {
  sm: { box: "w-12", band: "h-4 text-[9px]", day: "text-lg", week: "text-[9px]" },
  md: { box: "w-14", band: "h-[18px] text-[10px]", day: "text-2xl", week: "text-[10px]" },
  lg: { box: "w-[72px]", band: "h-6 text-xs", day: "text-[32px]", week: "text-xs" },
} as const;

/**
 * The tear-off calendar leaf for event lists, agendas and invites: month and day you can scan in a
 * column, multi-day ranges, an optional weekday, a dot on today and dimmed past dates. Screen
 * readers hear the full date, and the markup is a <time> element with a machine-readable value.
 */
export const DateTile = React.forwardRef<HTMLTimeElement, DateTileProps>(function DateTile(
  {
    date,
    endDate,
    locale = "en-US",
    showWeekday = false,
    variant = "calendar",
    tone = "danger",
    size = "md",
    relative = true,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const client = useIsClient();
  const start = toDate(date);
  const end = endDate ? toDate(endDate) : null;
  const range = end && dayKey(end) !== dayKey(start) ? end : null;
  const month = (d: Date) => new Intl.DateTimeFormat(locale, { month: "short" }).format(d).replace(".", "").toUpperCase();
  const full = (d: Date) => new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(d);
  const sameMonth = range ? range.getMonth() === start.getMonth() && range.getFullYear() === start.getFullYear() : true;
  const monthText = range && !sameMonth ? `${month(start)}–${month(range)}` : month(start);
  const dayText = range ? `${start.getDate()}–${range.getDate()}` : String(start.getDate());
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(start);

  const today = client && relative ? dayKey(new Date()) : null;
  const last = range ?? start;
  const isToday = today !== null && dayKey(start) <= today && today <= dayKey(last);
  const isPast = today !== null && dayKey(last) < today;
  const s = sizes[size];

  return (
    <time
      ref={ref}
      dateTime={range ? `${iso(start)}/${iso(range)}` : iso(start)}
      data-variant={variant}
      data-today={isToday ? "" : undefined}
      data-past={isPast ? "" : undefined}
      {...props}
      className={cn(
        blockReset,
        toneClasses[tone],
        "relative inline-flex shrink-0 flex-col overflow-hidden rounded-pui-md text-center leading-none transition-opacity duration-(--pui-duration-base)",
        s.box,
        variant === "calendar" && "border border-pui-border bg-pui-surface shadow-pui-xs",
        variant === "outline" && "border border-pui-border",
        variant === "soft" && "bg-(--pui-tone)/10",
        isPast && "opacity-60",
        className,
      )}
    >
      <span className={cn(blockReset, "sr-only")}>
        {range ? `${full(start)} to ${full(range)}` : full(start)}
        {isToday ? " (today)" : ""}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          blockReset,
          "flex items-center justify-center font-semibold tracking-wider",
          s.band,
          variant === "calendar" ? "bg-(--pui-tone) text-(--pui-tone-fg)" : "pt-1.5 text-(--pui-tone-text)",
        )}
      >
        {monthText}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          blockReset,
          "flex flex-col items-center justify-center gap-0.5 pt-1 pb-1.5 font-semibold tracking-tight text-pui-foreground tabular-nums",
        )}
      >
        <span className={cn(blockReset, range ? "text-base" : s.day)}>{dayText}</span>
        {showWeekday ? <span className={cn(blockReset, "font-medium text-pui-muted-foreground", s.week)}>{weekday}</span> : null}
      </span>
      {isToday ? (
        <motion.span
          aria-hidden="true"
          initial={reduced ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          className={cn(
            blockReset,
            "absolute right-1 bottom-1 size-1.5 rounded-pui-full bg-pui-primary",
            !reduced && "motion-safe:animate-pulse",
          )}
        />
      ) : null}
    </time>
  );
});
