"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CalendarIcon, XIcon } from "../lib/icons";
import { addDays, addMonths, dayDelta, dayOfWeek, daysInMonth, formatISO, parseDateInput, todayISO, toISODate } from "../lib/date";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface NaturalDate {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** 24-hour HH:mm, when the text named a time. */
  time?: string;
}

export interface NaturalDateInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm"; null for empty. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** The reference time. Pass it for deterministic rendering. */
  now?: Date;
  /** Default "en-US". */
  locale?: string;
  /** Keep the time of day. Default true. */
  withTime?: boolean;
  /** One-click phrases under the field. */
  suggestions?: readonly string[];
  /** Visible label. Default "Due date". */
  label?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const pad = (n: number) => String(n).padStart(2, "0");

function takeTime(input: string): { rest: string; time?: string } {
  const words: Record<string, string> = { noon: "12:00", midday: "12:00", midnight: "00:00" };
  for (const [word, time] of Object.entries(words)) {
    const re = new RegExp(`(?:\\bat\\s+)?\\b${word}\\b`);
    if (re.test(input)) return { rest: input.replace(re, " "), time };
  }
  const ampm = /(?:\bat\s+)?\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a|p)\b/.exec(input);
  if (ampm) {
    const h = Number(ampm[1]);
    const m = Number(ampm[2] ?? 0);
    if (h >= 1 && h <= 12 && m < 60) {
      const hour = (h % 12) + ((ampm[3] ?? "").startsWith("p") ? 12 : 0);
      return { rest: input.replace(ampm[0], " "), time: `${pad(hour)}:${pad(m)}` };
    }
  }
  const clock = /(?:\bat\s+)?\b(\d{1,2}):(\d{2})\b/.exec(input);
  if (clock && Number(clock[1]) < 24 && Number(clock[2]) < 60) return { rest: input.replace(clock[0], " "), time: `${pad(Number(clock[1]))}:${clock[2]}` };
  const at = /\bat\s+(\d{1,2})\b/.exec(input);
  if (at && Number(at[1]) <= 23) {
    const h = Number(at[1]);
    return { rest: input.replace(at[0], " "), time: `${pad(h >= 1 && h <= 7 ? h + 12 : h)}:00` };
  }
  return { rest: input };
}

function nextWeekday(today: string, target: number): string {
  const diff = (target - dayOfWeek(today) + 7) % 7 || 7;
  return addDays(today, diff);
}

function monthDay(month: number, day: number, year: number | undefined, today: string): string | null {
  const ty = Number(today.slice(0, 4));
  let y = year ?? ty;
  if (day < 1 || day > daysInMonth(y, month)) return null;
  let iso = toISODate({ year: y, month, day });
  if (year === undefined && iso < today) {
    y += 1;
    if (day > daysInMonth(y, month)) return null;
    iso = toISODate({ year: y, month, day });
  }
  return iso;
}

/**
 * Reads everyday phrases as a date and optional time: "tomorrow 9am", "next fri at 3",
 * "in 2 weeks", "dec 24", "the 15th", "end of month", "in 90 minutes", "noon", or a typed date.
 */
export function parseNaturalDate(text: string, now: Date, locale = "en-US"): NaturalDate | null {
  let input = text.trim().toLowerCase().replace(/,/g, " ").replace(/\s+/g, " ");
  if (!input) return null;
  const today = todayISO(now);
  const inTime = /^in\s+(\d+|an?|one)\s*(minutes?|mins?|m|hours?|hrs?|h)$/.exec(input);
  if (inTime) {
    const n = /^\d+$/.test(inTime[1] ?? "") ? Number(inTime[1]) : 1;
    const ms = n * ((inTime[2] ?? "").startsWith("h") ? 36e5 : 6e4);
    const d = new Date(now.getTime() + ms);
    return { date: todayISO(d), time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
  }
  let tonight = false;
  if (/\btonight\b/.test(input)) {
    tonight = true;
    input = input.replace(/\btonight\b/, "today");
  }
  const { rest, time: parsedTime } = takeTime(input);
  const time = parsedTime ?? (tonight ? "20:00" : undefined);
  const s = rest.replace(/\bon\b/g, " ").replace(/\s+/g, " ").trim();
  const done = (date: string | null): NaturalDate | null => (date ? (time ? { date, time } : { date }) : null);

  if (!s) {
    if (!time) return null;
    const [h = 0, m = 0] = time.split(":").map(Number);
    const later = h * 60 + m > now.getHours() * 60 + now.getMinutes();
    return { date: later ? today : addDays(today, 1), time };
  }
  if (s === "today" || s === "tod") return done(today);
  if (/^(tomorrow|tmr|tmrw|tomorow)$/.test(s)) return done(addDays(today, 1));
  if (s === "yesterday") return done(addDays(today, -1));
  if (s === "next week") return done(nextWeekday(today, 1));
  if (s === "next month") return done(addMonths(`${today.slice(0, 7)}-01`, 1));
  if (s === "next year") return done(`${Number(today.slice(0, 4)) + 1}-01-01`);
  if (/^(end of (the )?month|eom)$/.test(s)) return done(addDays(addMonths(`${today.slice(0, 7)}-01`, 1), -1));
  if (/^(end of (the )?week|eow)$/.test(s)) return done(dayOfWeek(today) === 5 ? today : nextWeekday(today, 5));
  if (/^end of (the )?year$/.test(s)) return done(`${today.slice(0, 4)}-12-31`);
  const inDays = /^in\s+(\d+|an?|one|two|three)\s*(days?|d|weeks?|w|months?|years?|y)$/.exec(s);
  if (inDays) {
    const words: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3 };
    const n = words[inDays[1] ?? ""] ?? Number(inDays[1]);
    const u = (inDays[2] ?? "d")[0];
    if (u === "d") return done(addDays(today, n));
    if (u === "w") return done(addDays(today, 7 * n));
    if (u === "m") return done(addMonths(today, n));
    return done(addMonths(today, 12 * n));
  }
  const weekday = /^(?:(this|next)\s+)?(sun|mon|tue|wed|thu|fri|sat)[a-z]*$/.exec(s);
  if (weekday) {
    const target = DAYS.indexOf(weekday[2] ?? "");
    let iso = nextWeekday(today, target);
    if (weekday[1] === "next") {
      const daysToSunday = (7 - dayOfWeek(today)) % 7;
      if (dayDelta(today, iso) <= daysToSunday) iso = addDays(iso, 7);
    }
    return done(iso);
  }
  const md = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s+(\d{4}))?$/.exec(s);
  if (md) return done(monthDay(MONTHS.indexOf(md[1] ?? "") + 1, Number(md[2]), md[3] ? Number(md[3]) : undefined, today));
  const dm = /^(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?:\s+(\d{4}))?$/.exec(s);
  if (dm) return done(monthDay(MONTHS.indexOf(dm[2] ?? "") + 1, Number(dm[1]), dm[3] ? Number(dm[3]) : undefined, today));
  const nth = /^(?:the\s+)?(\d{1,2})(st|nd|rd|th)$/.exec(s);
  if (nth) {
    const day = Number(nth[1]);
    let month = `${today.slice(0, 7)}-01`;
    if (day < Number(today.slice(8))) month = addMonths(month, 1);
    const [y = 0, m = 1] = month.split("-").map(Number);
    return done(day <= daysInMonth(y, m) ? toISODate({ year: y, month: m, day }) : null);
  }
  return done(parseDateInput(s, locale, today));
}

function toValue(parsed: NaturalDate, withTime: boolean): string {
  return withTime && parsed.time ? `${parsed.date}T${parsed.time}` : parsed.date;
}

function describe(value: string, locale: string): string {
  const [date = value, time] = value.split("T");
  const day = formatISO(date, locale, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  if (!time) return day;
  const [h, m] = time.split(":").map(Number);
  const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(Date.UTC(2000, 0, 1, h, m));
  return `${day} at ${clock}`;
}

function relative(value: string, now: Date, locale: string): string {
  const days = dayDelta(todayISO(now), value.slice(0, 10));
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (Math.abs(days) < 14) return rtf.format(days, "day");
  if (Math.abs(days) < 60) return rtf.format(Math.round(days / 7), "week");
  return rtf.format(Math.round(days / 30), "month");
}

const defaultSuggestions = ["tomorrow 9am", "next mon", "in 2 weeks", "end of month"];

/**
 * A date field that understands plain phrases. Type "next fri 3pm" or "in 2 weeks" and see the
 * exact date before you commit it with Enter; Escape puts the last value back.
 */
export const NaturalDateInput = React.forwardRef<HTMLDivElement, NaturalDateInputProps>(function NaturalDateInput(
  {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    now: nowProp,
    locale = "en-US",
    withTime = true,
    suggestions = defaultSuggestions,
    label = "Due date",
    placeholder = "Try “next fri 3pm” or “dec 24”",
    name,
    disabled,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const display = value ? describe(value, locale) : "";
  const [text, setText] = React.useState(display);
  const [shownDisplay, setShownDisplay] = React.useState(display);
  const [error, setError] = React.useState(false);
  const [clientNow, setClientNow] = React.useState<Date | null>(nowProp ?? null);
  React.useEffect(() => {
    if (!nowProp) setClientNow(new Date());
  }, [nowProp]);
  const now = nowProp ?? clientNow;
  if (shownDisplay !== display) {
    setShownDisplay(display);
    setText(display);
  }

  const editing = text.trim() !== display;
  const parsed = editing && now && text.trim() ? parseNaturalDate(text, now, locale) : null;
  const pending = parsed ? toValue(parsed, withTime) : null;

  const commit = (next: string | null) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
    const nextDisplay = next ? describe(next, locale) : "";
    setText(nextDisplay);
    setShownDisplay(nextDisplay);
    setError(false);
  };
  const submit = () => {
    if (!editing) return;
    if (!text.trim()) commit(null);
    else if (pending) commit(pending);
    else setError(true);
  };

  const inputId = `${id}-input`;
  const hintId = `${id}-hint`;
  const fade = reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out };
  const hint = error
    ? { key: "error", tone: "text-pui-danger-text", body: "Couldn't read that date. Try “tomorrow”, “next fri” or “dec 24”." }
    : pending
      ? { key: pending, tone: "text-pui-foreground", body: `${describe(pending, locale)}${now ? ` · ${relative(pending, now, locale)}` : ""} · press Enter` }
      : value && now
        ? { key: `v-${value}`, tone: "text-pui-muted-foreground", body: relative(value, now, locale).replace(/^./, (c) => c.toUpperCase()) }
        : null;

  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full flex-col gap-1.5 text-sm text-pui-foreground", className)}>
      <label htmlFor={inputId} className={cn(blockReset, "font-medium")}>
        {label}
      </label>
      <div className={cn(blockReset, "relative")}>
        <CalendarIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-pui-muted-foreground" />
        <input
          id={inputId}
          value={text}
          disabled={disabled}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          aria-describedby={hintId}
          aria-invalid={error || undefined}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            setText(e.target.value);
            setError(false);
          }}
          onBlur={submit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            } else if (e.key === "Escape" && editing) {
              e.preventDefault();
              setText(display);
              setError(false);
            }
          }}
          className={cn(
            controlReset,
            "h-10 w-full rounded-pui-md border bg-pui-surface pr-9 pl-9 shadow-pui-sm outline-hidden transition-[border-color,box-shadow] duration-(--pui-duration-base) placeholder:text-pui-muted-foreground focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)] disabled:cursor-not-allowed disabled:opacity-50",
            error ? "border-pui-danger" : "border-pui-input focus-visible:border-pui-ring",
          )}
        />
        {value && !disabled ? (
          <button
            type="button"
            aria-label={`Clear ${label.toLowerCase()}`}
            onClick={() => commit(null)}
            className={cn(controlReset, focusRing, "absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-pui-sm text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
          >
            <XIcon className="size-3.5" />
          </button>
        ) : null}
        {name ? <input type="hidden" name={name} value={value ?? ""} className={controlReset} /> : null}
      </div>
      <div id={hintId} aria-live="polite" className={cn(blockReset, "relative min-h-5 overflow-hidden text-xs")}>
        <AnimatePresence initial={false} mode="popLayout">
          {hint ? (
            <motion.span
              key={hint.key}
              initial={{ opacity: 0, y: reduced ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -6 }}
              transition={fade}
              className={cn(blockReset, "block tabular-nums", hint.tone)}
            >
              {hint.body}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      {suggestions.length ? (
        <ul aria-label="Suggestions" className={cn(listReset, "flex flex-wrap gap-1.5")}>
          {suggestions.map((s) => (
            <li key={s} className={blockReset}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  const p = parseNaturalDate(s, now ?? new Date(), locale);
                  if (p) commit(toValue(p, withTime));
                }}
                className={cn(
                  controlReset,
                  focusRing,
                  "h-7 cursor-pointer rounded-full border border-pui-border bg-pui-surface px-2.5 text-xs text-pui-muted-foreground transition-colors hover:border-pui-input hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-50",
                )}
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
});
