"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { ChevronDownIcon, CopyIcon, GlobeIcon, PlusIcon, TriangleAlertIcon, XIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Switch } from "./switch";

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

/** 24-hour "HH:MM" times; end may be "24:00" (midnight at the end of the day). */
export interface TimeRange {
  start: string;
  end: string;
}

/** Ranges per day; a missing or empty day is unavailable. */
export type WeeklyAvailability = Partial<Record<Weekday, TimeRange[]>>;

export interface AvailabilityIssue {
  day: Weekday;
  /** Index of the range with the problem. */
  index: number;
  kind: "order" | "overlap";
  /** For overlaps: the range it collides with. */
  other?: number;
}

export interface AvailabilityEditorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "title"> {
  value?: WeeklyAvailability;
  defaultValue?: WeeklyAvailability;
  onValueChange?: (value: Required<WeeklyAvailability>) => void;
  /** Minutes between time choices. Default 15. */
  step?: number;
  /** IANA zone shown in the header (e.g. "Europe/Berlin"). Default: the browser's zone after mount. */
  timezone?: string;
  /** Called from the zone chip; shows it as a button. */
  onTimezoneClick?: () => void;
  /** 12 (9:00am) or 24 (09:00) hour labels; "auto" follows the browser after mount. Default "auto". */
  hourCycle?: 12 | 24 | "auto";
  /** Default "mon". */
  weekStartsOn?: "mon" | "sun";
  /** First range when a day is switched on. Default 09:00–17:00. */
  defaultRange?: TimeRange;
  /** Day names. Default English. */
  dayLabels?: Partial<Record<Weekday, string>>;
  /** Default "Weekly hours". */
  title?: React.ReactNode;
  /** Show the week preview strip. Default true. */
  preview?: boolean;
  disabled?: boolean;
}

const DAYS_MON: readonly Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAYS_SUN: readonly Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const WEEKDAYS: readonly Weekday[] = ["mon", "tue", "wed", "thu", "fri"];
const NAMES: Record<Weekday, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

const toMin = (t: string) => {
  const [h, m] = t.split(":");
  return Number(h) * 60 + Number(m);
};
const toTime = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** Problems in a week: ranges that end before they start, and ranges that overlap another. */
export function findAvailabilityIssues(value: WeeklyAvailability): AvailabilityIssue[] {
  const issues: AvailabilityIssue[] = [];
  for (const day of DAYS_MON) {
    const ranges = value[day] ?? [];
    ranges.forEach((r, index) => {
      if (toMin(r.end) <= toMin(r.start)) issues.push({ day, index, kind: "order" });
    });
    const valid = ranges.map((r, index) => ({ r, index })).filter(({ r }) => toMin(r.end) > toMin(r.start));
    valid.sort((a, b) => toMin(a.r.start) - toMin(b.r.start));
    let reach = -1;
    let owner = -1;
    for (const { r, index } of valid) {
      if (toMin(r.start) < reach) issues.push({ day, index, kind: "overlap", other: owner });
      if (toMin(r.end) > reach) {
        reach = toMin(r.end);
        owner = index;
      }
    }
  }
  return issues;
}

/** Sorts ranges and merges the ones that overlap or touch. Backwards ranges are dropped. */
export function mergeTimeRanges(ranges: readonly TimeRange[]): TimeRange[] {
  const sorted = ranges.filter((r) => toMin(r.end) > toMin(r.start)).sort((a, b) => toMin(a.start) - toMin(b.start));
  const out: { start: number; end: number }[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && toMin(r.start) <= last.end) last.end = Math.max(last.end, toMin(r.end));
    else out.push({ start: toMin(r.start), end: toMin(r.end) });
  }
  return out.map((r) => ({ start: toTime(r.start), end: toTime(r.end) }));
}

/** Available minutes in a day (overlaps counted once). */
function minutesOf(ranges: readonly TimeRange[]): number {
  return mergeTimeRanges(ranges).reduce((sum, r) => sum + toMin(r.end) - toMin(r.start), 0);
}

const hoursLabel = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : h === 0 ? `${m}m` : `${h}h ${m}m`;
};

function formatTime(min: number, h12: boolean): string {
  if (!h12) return toTime(min);
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const suffix = h < 12 ? "am" : "pm";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")}${suffix}`;
}

function detect12h(): boolean {
  try {
    const cycle = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hourCycle;
    return cycle === "h12" || cycle === "h11";
  } catch {
    return true;
  }
}

function zoneLabel(zone: string): { city: string; offset: string } {
  const city = (zone.split("/").pop() ?? zone).replace(/_/g, " ");
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" }).formatToParts(new Date()).find((p) => p.type === "timeZoneName");
    return { city, offset: part?.value ?? "" };
  } catch {
    return { city, offset: "" };
  }
}

function normalize(value: WeeklyAvailability | undefined): Required<WeeklyAvailability> {
  const out = {} as Required<WeeklyAvailability>;
  for (const d of DAYS_MON) out[d] = (value?.[d] ?? []).map((r) => ({ start: r.start, end: r.end }));
  return out;
}

function TimeSelect({
  value,
  options,
  h12,
  label,
  invalid,
  describedBy,
  disabled,
  onChange,
}: {
  value: number;
  options: readonly number[];
  h12: boolean;
  label: string;
  invalid: boolean;
  describedBy?: string;
  disabled?: boolean;
  onChange: (min: number) => void;
}) {
  // A stored time off the step grid still shows as its own option.
  const list = options.includes(value) ? options : [...options, value].sort((a, b) => a - b);
  return (
    <span className={cn(blockReset, "relative inline-flex")}>
      <select
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn(
          controlReset,
          fieldClasses,
          "h-8 w-[6.75rem] cursor-pointer bg-pui-background ps-2.5 pe-7 text-sm tabular-nums",
          invalid && invalidClasses,
        )}
      >
        {list.map((m) => (
          <option key={m} value={m}>
            {m === 1440 ? (h12 ? "12:00am" : "24:00") : formatTime(m, h12)}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute end-2 top-1/2 size-3.5 -translate-y-1/2 text-pui-muted-foreground" />
    </span>
  );
}

const iconAction = cn(
  controlReset,
  focusRing,
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5",
);

function CopyMenu({ from, order, names, onApply, disabled }: { from: Weekday; order: readonly Weekday[]; names: Record<Weekday, string>; onApply: (days: Weekday[]) => void; disabled: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<Weekday[]>([]);
  const others = order.filter((d) => d !== from);
  const set = (days: readonly Weekday[]) => setPicked(days.filter((d) => d !== from));
  const quick = [
    { label: "Weekdays", days: WEEKDAYS },
    { label: "Every day", days: DAYS_MON },
  ];
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setPicked([]);
      }}
    >
      <PopoverTrigger aria-label={`Copy ${names[from]} hours to other days`} title="Copy to other days" disabled={disabled} className={iconAction}>
        <CopyIcon />
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={`Copy ${names[from]} hours`} className="w-60 p-0">
        <div className={cn(blockReset, "flex flex-col")}>
          <div className={cn(blockReset, "border-b border-pui-border px-3 py-2.5")}>
            <p className={cn(blockReset, "text-xs font-semibold text-pui-foreground")}>Copy {names[from]}'s hours to</p>
            <div className={cn(blockReset, "mt-2 flex gap-1.5")}>
              {quick.map((q) => {
                const target = q.days.filter((d) => d !== from);
                const on = target.length === picked.length && target.every((d) => picked.includes(d));
                return (
                  <button
                    key={q.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set(on ? [] : q.days)}
                    className={cn(
                      controlReset,
                      focusRing,
                      "h-6 cursor-pointer rounded-pui-full border px-2.5 text-[0.6875rem] font-medium transition-colors",
                      on ? "border-pui-primary/50 bg-pui-primary/10 text-pui-primary-text" : "border-pui-border text-pui-muted-foreground hover:text-pui-foreground",
                    )}
                  >
                    {q.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div role="group" aria-label="Days" className={cn(blockReset, "flex flex-col p-1.5")}>
            {others.map((d) => (
              <label key={d} className={cn(blockReset, "flex h-8 cursor-pointer items-center gap-2.5 rounded-pui-md px-2 text-sm text-pui-foreground hover:bg-pui-muted/60")}>
                <Checkbox size="sm" checked={picked.includes(d)} onCheckedChange={(c) => setPicked((list) => (c ? [...list, d] : list.filter((x) => x !== d)))} />
                {names[d]}
              </label>
            ))}
          </div>
          <div className={cn(blockReset, "flex justify-end border-t border-pui-border p-2")}>
            <Button
              size="sm"
              disabled={picked.length === 0}
              onClick={() => {
                onApply(picked);
                setOpen(false);
              }}
            >
              {picked.length ? `Copy to ${picked.length} day${picked.length === 1 ? "" : "s"}` : "Copy"}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Seven columns from the earliest to the latest hour in use; blocks light up with the hovered day. */
function WeekStrip({ value, order, names, active, issues, h12, reduced }: { value: Required<WeeklyAvailability>; order: readonly Weekday[]; names: Record<Weekday, string>; active: Weekday | null; issues: AvailabilityIssue[]; h12: boolean; reduced: boolean }) {
  let lo = 8 * 60;
  let hi = 18 * 60;
  for (const d of order)
    for (const r of value[d]) {
      if (toMin(r.end) <= toMin(r.start)) continue;
      lo = Math.min(lo, toMin(r.start));
      hi = Math.max(hi, toMin(r.end));
    }
  lo = Math.floor(lo / 60) * 60;
  hi = Math.min(1440, Math.ceil(hi / 60) * 60);
  const span = Math.max(60, hi - lo);
  const mid = lo + Math.round(span / 120) * 60;
  return (
    <div aria-hidden="true" className={cn(blockReset, "flex gap-2")}>
      <div className={cn(blockReset, "relative w-11 shrink-0 text-end text-[0.625rem] leading-none text-pui-muted-foreground tabular-nums")}>
        {[lo, mid, hi].map((m, i) => (
          <span key={i} className={cn(blockReset, "absolute end-0", i === 0 ? "top-0" : i === 1 ? "top-1/2 -translate-y-1/2" : "bottom-4")}>
            {h12 ? formatTime(m % 1440, true).replace(":00", "") : m === 1440 ? "24:00" : formatTime(m, false)}
          </span>
        ))}
      </div>
      <div className={cn(blockReset, "grid flex-1 grid-cols-7 gap-1.5")}>
        {order.map((d) => {
          const ranges = value[d];
          const lit = active === d;
          return (
            <div key={d} className={cn(blockReset, "flex flex-col items-center gap-1")}>
              <div
                className={cn(
                  blockReset,
                  "relative h-20 w-full overflow-hidden rounded-pui-md border transition-colors duration-(--pui-duration-base)",
                  lit ? "border-pui-primary/50 bg-pui-primary/6" : "border-pui-border bg-pui-muted/40",
                )}
              >
                <span className={cn(blockReset, "absolute inset-x-0 top-1/2 border-t border-dashed border-pui-border")} />
                <AnimatePresence initial={false}>
                  {ranges.map((r, i) => {
                    const s = toMin(r.start);
                    const e = toMin(r.end);
                    const bad = issues.some((x) => x.day === d && x.index === i);
                    const top = e > s ? ((s - lo) / span) * 100 : 0;
                    const height = e > s ? ((e - s) / span) * 100 : 0;
                    return (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0, top: `${top}%`, height: `${height}%` }}
                        animate={{ opacity: e > s ? 1 : 0, top: `${top}%`, height: `${height}%` }}
                        exit={{ opacity: 0 }}
                        transition={reduced ? { duration: 0 } : springs.smooth}
                        className={cn(
                          blockReset,
                          "absolute inset-x-1 rounded-[3px]",
                          bad ? "bg-pui-danger/70" : lit ? "bg-pui-primary" : "bg-pui-primary/65",
                        )}
                      />
                    );
                  })}
                </AnimatePresence>
              </div>
              <span className={cn(blockReset, "text-[0.6875rem] font-medium", lit ? "text-pui-primary-text" : ranges.length ? "text-pui-foreground" : "text-pui-muted-foreground")}>
                {names[d].slice(0, 3)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Weekly availability for booking and on-call tools: one row per day with an on/off switch and
 * one or more time ranges, add and remove ranges, and Copy to other days (with Weekdays and Every
 * day shortcuts) so a week takes one edit instead of seven. Backwards and overlapping ranges are
 * flagged inline with a one-click Merge, each day shows its hours, and a week strip previews the
 * whole schedule and follows the row you're on. Switching a day off remembers its ranges. The ref
 * goes to the root.
 */
export const AvailabilityEditor = React.forwardRef<HTMLDivElement, AvailabilityEditorProps>(function AvailabilityEditor(
  {
    value: valueProp,
    defaultValue,
    onValueChange,
    step = 15,
    timezone,
    onTimezoneClick,
    hourCycle = "auto",
    weekStartsOn = "mon",
    defaultRange = { start: "09:00", end: "17:00" },
    dayLabels,
    title = "Weekly hours",
    preview = true,
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  const id = React.useId();
  const [raw, setRaw] = useControllableState<WeeklyAvailability>({
    value: valueProp,
    defaultValue: () => normalize(defaultValue),
    onChange: onValueChange as ((value: WeeklyAvailability) => void) | undefined,
  });
  const value = normalize(raw);
  const remembered = React.useRef(new Map<Weekday, TimeRange[]>());
  const [active, setActive] = React.useState<Weekday | null>(null);
  const [flash, setFlash] = React.useState<readonly Weekday[]>([]);
  const [announcement, setAnnouncement] = React.useState("");
  const flashTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(flashTimer.current), []);

  const h12 = hourCycle === 12 || (hourCycle === "auto" && (isClient ? detect12h() : true));
  const zone = timezone ?? (isClient ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined);
  const zoneInfo = zone ? zoneLabel(zone) : null;
  const order = weekStartsOn === "sun" ? DAYS_SUN : DAYS_MON;
  const names = { ...NAMES, ...dayLabels };
  const safeStep = Math.max(1, Math.min(60, Math.round(step)));
  const startOptions = React.useMemo(() => Array.from({ length: Math.ceil(1440 / safeStep) }, (_, i) => i * safeStep).filter((m) => m < 1440), [safeStep]);
  const endOptions = React.useMemo(() => [...startOptions.filter((m) => m > 0), 1440], [startOptions]);
  const issues = findAvailabilityIssues(value);
  const weekMinutes = order.reduce((sum, d) => sum + minutesOf(value[d]), 0);
  const activeDays = order.filter((d) => value[d].length > 0).length;
  const fmt = (t: string) => (t === "24:00" ? (h12 ? "12:00am" : "24:00") : formatTime(toMin(t), h12));

  const write = (next: Required<WeeklyAvailability>, message?: string) => {
    setRaw(next);
    if (message) setAnnouncement(message);
  };
  const setDay = (day: Weekday, ranges: TimeRange[], message?: string) => write({ ...value, [day]: ranges }, message);

  const toggle = (day: Weekday, on: boolean) => {
    if (on) {
      const back = remembered.current.get(day);
      setDay(day, back?.length ? back : [{ ...defaultRange }], `${names[day]} available.`);
    } else {
      remembered.current.set(day, value[day]);
      setDay(day, [], `${names[day]} unavailable.`);
    }
  };

  const addRange = (day: Weekday) => {
    const ranges = value[day];
    const lastEnd = ranges.reduce((m, r) => Math.max(m, toMin(r.end)), 0);
    const start = Math.min(lastEnd + 60, 1440 - safeStep);
    const end = Math.min(start + 60, 1440);
    setDay(day, [...ranges, { start: toTime(start), end: toTime(end) }], `Added ${fmt(toTime(start))} to ${fmt(toTime(end))} on ${names[day]}.`);
  };

  const copyTo = (from: Weekday, days: Weekday[]) => {
    const next = { ...value };
    for (const d of days) next[d] = value[from].map((r) => ({ ...r }));
    write(next, `Copied ${names[from]}'s hours to ${days.map((d) => names[d]).join(", ")}.`);
    setFlash(days);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash([]), 900);
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={`${id}-title`}
      data-invalid={issues.length ? "" : undefined}
      {...props}
      className={cn(blockReset, "flex w-full min-w-0 flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm", className)}
    >
      <div className={cn(blockReset, "flex flex-col gap-3.5 border-b border-pui-border px-4 py-3.5")}>
        <div className={cn(blockReset, "flex flex-wrap items-center gap-x-3 gap-y-2")}>
          <h3 id={`${id}-title`} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
            {title}
          </h3>
          <span className={cn(blockReset, "text-xs text-pui-muted-foreground tabular-nums")}>
            {hoursLabel(weekMinutes)} a week · {activeDays} day{activeDays === 1 ? "" : "s"}
          </span>
          {zoneInfo ? (
            onTimezoneClick ? (
              <button
                type="button"
                onClick={onTimezoneClick}
                aria-label={`Time zone: ${zoneInfo.city} ${zoneInfo.offset}. Change`}
                className={cn(controlReset, focusRing, "ms-auto inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-pui-full border border-pui-border px-2.5 text-xs text-pui-muted-foreground transition-colors hover:text-pui-foreground")}
              >
                <GlobeIcon className="size-3.5" />
                {zoneInfo.city}
                <span className={cn(blockReset, "text-pui-muted-foreground/80")}>{zoneInfo.offset}</span>
              </button>
            ) : (
              <span className={cn(blockReset, "ms-auto inline-flex h-6 items-center gap-1.5 rounded-pui-full border border-pui-border px-2.5 text-xs text-pui-muted-foreground")}>
                <GlobeIcon className="size-3.5" />
                <span className={cn(blockReset, "sr-only")}>Time zone:</span>
                {zoneInfo.city}
                <span className={cn(blockReset, "text-pui-muted-foreground/80")}>{zoneInfo.offset}</span>
              </span>
            )
          ) : null}
        </div>
        {preview ? <WeekStrip value={value} order={order} names={names} active={active} issues={issues} h12={h12} reduced={reduced} /> : null}
      </div>
      <div className={cn(blockReset, "@container flex flex-col p-1.5")}>
        {order.map((day) => {
          const ranges = value[day];
          const on = ranges.length > 0;
          const dayIssues = issues.filter((x) => x.day === day);
          const overlap = dayIssues.find((x) => x.kind === "overlap");
          const errId = `${id}-${day}-error`;
          const lastEnd = ranges.reduce((m, r) => Math.max(m, toMin(r.end)), 0);
          const flashing = flash.includes(day);
          return (
            <div
              key={day}
              role="group"
              aria-label={names[day]}
              data-day={day}
              data-available={on ? "" : undefined}
              onPointerEnter={() => setActive(day)}
              onPointerLeave={() => setActive((a) => (a === day ? null : a))}
              onFocus={() => setActive(day)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setActive((a) => (a === day ? null : a));
              }}
              className={cn(
                blockReset,
                // Narrow: day and actions share the first line, ranges go below. Wide: three columns.
                "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5 rounded-pui-lg px-2.5 py-2 transition-colors duration-(--pui-duration-slow) @lg:grid-cols-[9rem_minmax(0,1fr)_auto]",
                flashing ? "bg-pui-primary/10" : active === day ? "bg-pui-muted/45" : "",
              )}
            >
              <div className={cn(blockReset, "order-1 flex h-8 min-w-0 items-center gap-2.5")}>
                <Switch size="sm" checked={on} disabled={disabled} onCheckedChange={(c) => toggle(day, c)} aria-label={`${names[day]} available`} />
                <span className={cn(blockReset, "truncate text-sm font-medium", on ? "text-pui-foreground" : "text-pui-muted-foreground")}>{names[day]}</span>
              </div>
              <div className={cn(blockReset, "order-3 col-span-2 flex min-w-0 flex-col gap-1.5 @lg:order-2 @lg:col-span-1")}>
                {on ? (
                  <AnimatePresence initial={false}>
                    {ranges.map((r, i) => {
                      const bad = dayIssues.find((x) => x.index === i);
                      return (
                        <motion.div
                          key={i}
                          initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, transition: { duration: durations.fast, ease: easings.inQuint } }}
                          transition={reduced ? { duration: durations.fast } : springs.smooth}
                          className={cn(blockReset, "overflow-visible")}
                        >
                          <div className={cn(blockReset, "flex flex-wrap items-center gap-1.5")}>
                            <TimeSelect
                              value={toMin(r.start)}
                              options={startOptions}
                              h12={h12}
                              label={`${names[day]} start${ranges.length > 1 ? `, range ${i + 1}` : ""}`}
                              invalid={Boolean(bad)}
                              describedBy={bad ? errId : undefined}
                              disabled={disabled}
                              onChange={(m) => setDay(day, ranges.map((x, j) => (j === i ? { ...x, start: toTime(m) } : x)))}
                            />
                            <span aria-hidden="true" className={cn(blockReset, "text-pui-muted-foreground")}>
                              –
                            </span>
                            <TimeSelect
                              value={toMin(r.end)}
                              options={endOptions}
                              h12={h12}
                              label={`${names[day]} end${ranges.length > 1 ? `, range ${i + 1}` : ""}`}
                              invalid={Boolean(bad)}
                              describedBy={bad ? errId : undefined}
                              disabled={disabled}
                              onChange={(m) => setDay(day, ranges.map((x, j) => (j === i ? { ...x, end: toTime(m) } : x)))}
                            />
                            <button
                              type="button"
                              disabled={disabled}
                              aria-label={`Remove ${names[day]} ${fmt(r.start)} to ${fmt(r.end)}`}
                              title="Remove"
                              onClick={() => {
                                const next = ranges.filter((_, j) => j !== i);
                                if (next.length === 0) remembered.current.set(day, [{ ...r }]);
                                setDay(day, next, next.length ? `Removed ${fmt(r.start)} to ${fmt(r.end)}.` : `${names[day]} unavailable.`);
                              }}
                              className={iconAction}
                            >
                              <XIcon />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                ) : (
                  <span className={cn(blockReset, "flex h-8 items-center text-sm text-pui-muted-foreground")}>Unavailable</span>
                )}
                {dayIssues.length > 0 ? (
                  <p id={errId} className={cn(blockReset, "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-pui-danger-text")}>
                    <TriangleAlertIcon className="size-3.5" />
                    {dayIssues.some((x) => x.kind === "order") ? <span>End must be after start.</span> : null}
                    {overlap && overlap.other !== undefined ? (
                      <span>
                        {fmt(ranges[overlap.index]?.start ?? "00:00")}–{fmt(ranges[overlap.index]?.end ?? "00:00")} overlaps {fmt(ranges[overlap.other]?.start ?? "00:00")}–
                        {fmt(ranges[overlap.other]?.end ?? "00:00")}.
                      </span>
                    ) : null}
                    {overlap ? (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => setDay(day, mergeTimeRanges(ranges), `Merged ${names[day]}'s overlapping hours.`)}
                        className={cn(controlReset, focusRing, "h-6 cursor-pointer rounded-pui-md bg-pui-danger/10 px-2 font-semibold transition-colors hover:bg-pui-danger/18")}
                      >
                        Merge
                      </button>
                    ) : null}
                  </p>
                ) : null}
              </div>
              <div className={cn(blockReset, "order-2 flex h-8 shrink-0 items-center gap-0.5 @lg:order-3")}>
                <span className={cn(blockReset, "w-14 pe-1 text-end text-xs text-pui-muted-foreground tabular-nums")}>{on ? hoursLabel(minutesOf(ranges)) : ""}</span>
                <button
                  type="button"
                  disabled={disabled || lastEnd >= 1440 - safeStep}
                  aria-label={`Add hours to ${names[day]}`}
                  title="Add hours"
                  onClick={() => (on ? addRange(day) : toggle(day, true))}
                  className={iconAction}
                >
                  <PlusIcon />
                </button>
                <CopyMenu from={day} order={order} names={names} disabled={disabled} onApply={(days) => copyTo(day, days)} />
              </div>
            </div>
          );
        })}
      </div>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {announcement}
      </span>
    </div>
  );
});
