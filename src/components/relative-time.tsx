"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type RelativeTimeStyle = "long" | "short" | "narrow";

export interface FormatRelativeTimeOptions {
  /** BCP 47 locale. Default: the runtime locale. */
  locale?: string;
  /** Default "long" ("3 minutes ago"); "short" gives "3 min. ago", "narrow" "3m ago". */
  format?: RelativeTimeStyle;
  /** Past this many days, show an absolute date instead. Default 7. Infinity keeps it relative. */
  absoluteAfterDays?: number;
  /** Under this many seconds, say "now". Default 45. */
  nowWithinSeconds?: number;
  /** Time zone for absolute dates. Default: the runtime zone. */
  timeZone?: string;
}

export interface RelativeTimeProps
  extends Omit<MotionSafeHTMLProps<HTMLTimeElement>, "children">,
    FormatRelativeTimeOptions {
  /** The moment to describe: a Date, an ISO string or epoch milliseconds. */
  date: Date | string | number;
  /**
   * Fixed "now" (epoch ms or Date). Freezes the label, which suits tests, screenshots and server
   * rendering. Default: a shared live clock.
   */
  now?: Date | number;
  /** Show the full date and time as a native tooltip. Default true. */
  showTitle?: boolean;
  /** Cross-fade the label when it changes. Default true (off under reduced motion). */
  animate?: boolean;
}

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const toMs = (value: Date | string | number) => (value instanceof Date ? value.getTime() : new Date(value).getTime());

/** "3 minutes ago", "in 2 hours", "yesterday", or an absolute date past `absoluteAfterDays`. */
export function formatRelativeTime(
  date: Date | string | number,
  now: Date | number,
  { locale, format = "long", absoluteAfterDays = 7, nowWithinSeconds = 45, timeZone }: FormatRelativeTimeOptions = {},
): string {
  const at = toMs(date);
  const base = now instanceof Date ? now.getTime() : now;
  if (!Number.isFinite(at)) return "";
  const diff = at - base;
  const abs = Math.abs(diff);
  if (abs >= absoluteAfterDays * DAY) {
    const sameYear = new Date(at).getFullYear() === new Date(base).getFullYear();
    return new Intl.DateTimeFormat(locale, {
      month: format === "long" ? "long" : "short",
      day: "numeric",
      year: sameYear ? undefined : "numeric",
      timeZone,
    }).format(at);
  }
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: format });
  if (abs < nowWithinSeconds * 1000) return rtf.format(0, "second");
  const sign = diff < 0 ? -1 : 1;
  if (abs < HOUR) return rtf.format(sign * Math.max(1, Math.round(abs / MINUTE)), "minute");
  if (abs < DAY) return rtf.format(sign * Math.round(abs / HOUR), "hour");
  if (abs < 30 * DAY) return rtf.format(sign * Math.round(abs / DAY), "day");
  if (abs < 365 * DAY) return rtf.format(sign * Math.round(abs / (30 * DAY)), "month");
  return rtf.format(sign * Math.round(abs / (365 * DAY)), "year");
}

/* One shared 1 s interval for every timestamp on screen. Each one coarsens its own snapshot
   (seconds, then 15 s, then 5 min steps), so a label only re-renders when its text can change. */
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
function subscribe(fn: () => void) {
  listeners.add(fn);
  timer ??= setInterval(() => listeners.forEach((l) => l()), 1000);
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}
const serverSnapshot = () => null;
const noop = () => () => {};

function cadenceFor(diffMs: number) {
  const abs = Math.abs(diffMs);
  if (abs < MINUTE) return 1000;
  if (abs < HOUR) return 15_000;
  return 5 * MINUTE;
}

function useLiveNow(at: number, frozen: number | undefined): number | null {
  const getSnapshot = React.useCallback(() => {
    if (frozen !== undefined) return frozen;
    const now = Date.now();
    const step = cadenceFor(at - now);
    return Math.floor(now / step) * step;
  }, [at, frozen]);
  return React.useSyncExternalStore(
    frozen === undefined ? subscribe : noop,
    getSnapshot,
    frozen === undefined ? serverSnapshot : getSnapshot,
  );
}

/**
 * A `<time>` that keeps "3 minutes ago" true: it ticks on a shared clock that slows down as the
 * moment recedes, says "yesterday" and "in 2 hours" in the reader's language, switches to a date
 * past a threshold, and shows the exact time on hover. Server and hydration render a UTC date.
 */
export const RelativeTime = React.forwardRef<HTMLTimeElement, RelativeTimeProps>(function RelativeTime(
  {
    date,
    now,
    locale,
    format = "long",
    absoluteAfterDays = 7,
    nowWithinSeconds = 45,
    timeZone,
    showTitle = true,
    animate = true,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const at = toMs(date);
  const frozen = now === undefined ? undefined : now instanceof Date ? now.getTime() : now;
  const live = useLiveNow(at, frozen);
  const valid = Number.isFinite(at);
  const iso = valid ? new Date(at).toISOString() : undefined;
  const label = !valid
    ? ""
    : live === null
      ? // Server and hydration: a deterministic date, identical on both sides.
        new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(at)
      : formatRelativeTime(at, live, { locale, format, absoluteAfterDays, nowWithinSeconds, timeZone });
  const title =
    showTitle && valid && live !== null
      ? new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short", timeZone }).format(at)
      : undefined;
  const fade = animate && !reduced && live !== null;
  return (
    <time
      ref={ref}
      dateTime={iso}
      title={title}
      data-pui-relative-time=""
      {...props}
      className={cn(blockReset, "inline-grid tabular-nums", className)}
    >
      {fade ? (
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={label}
            className="[grid-area:1/1]"
            initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
            transition={{ duration: 0.25, ease: easings.out }}
          >
            {label}
          </motion.span>
        </AnimatePresence>
      ) : (
        <span className="[grid-area:1/1]">{label}</span>
      )}
    </time>
  );
});
