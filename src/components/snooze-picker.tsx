"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CalendarIcon, CheckIcon, ClockIcon, SunIcon } from "../lib/icons";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface SnoozePreset {
  id: string;
  label: string;
  /** Returns the snooze time for this moment, or null to hide the preset (it no longer makes sense). */
  resolve: (now: Date, morningHour: number) => Date | null;
  icon?: React.ReactNode;
}

export interface SnoozePickerProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "onSelect"> {
  /** Called with the chosen time and the preset id ("custom" for the date-time field). */
  onSnooze?: (date: Date, presetId: string) => void;
  /** Override the presets. Default: Later today, Tomorrow, This weekend, Next week. */
  presets?: SnoozePreset[];
  /** Hour used by morning presets (Tomorrow, This weekend, Next week). Default 9. */
  morningHour?: number;
  /** Freeze the clock (tests, demos, server render). Default: the live client clock. */
  now?: Date;
  /** Show the "Pick date & time" row. Default true. */
  allowCustom?: boolean;
  /** The current snooze, marked with a check. */
  value?: Date | null;
  /** BCP 47 locale for the resolved times. Default: the reader's. */
  locale?: string;
  /** Accessible name of the menu. Default "Snooze until". */
  label?: string;
  /** Override any label. */
  labels?: Partial<Record<"custom" | "set" | "heading", string>>;
}

const defaultLabels = { custom: "Pick date & time", set: "Snooze", heading: "Snooze until…" };

const at = (base: Date, days: number, hour: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const MoonGlyph = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4">
    <path d="M12 3v2M5.6 5.6l1.4 1.4M3 12h2M17 12a5 5 0 1 0-10 0M3 17h18M7 21h10" />
  </svg>
);
const WeekGlyph = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4M8 15h3" />
  </svg>
);

/** The built-in presets; spread and extend them to add your own. */
export const defaultSnoozePresets: SnoozePreset[] = [
  {
    id: "later-today",
    label: "Later today",
    icon: <ClockIcon aria-hidden="true" className="size-4" />,
    resolve: (now) => {
      const d = new Date(now);
      d.setHours(d.getHours() + 3, 0, 0, 0);
      return d.getDate() === now.getDate() && d.getHours() <= 21 ? d : null;
    },
  },
  {
    id: "tomorrow",
    label: "Tomorrow",
    icon: <SunIcon aria-hidden="true" className="size-4" />,
    resolve: (now, hour) => at(now, 1, hour),
  },
  {
    id: "this-weekend",
    label: "This weekend",
    icon: <MoonGlyph />,
    // Hidden on Saturday and Sunday: the weekend is already here.
    resolve: (now, hour) => (now.getDay() === 0 || now.getDay() === 6 ? null : at(now, 6 - now.getDay(), hour)),
  },
  {
    id: "next-week",
    label: "Next week",
    icon: <WeekGlyph />,
    resolve: (now, hour) => at(now, ((8 - now.getDay()) % 7) || 7, hour),
  },
];

const pad = (n: number) => String(n).padStart(2, "0");
const toLocalInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

function describe(date: Date, now: Date, locale?: string) {
  const sameDay = date.toDateString() === now.toDateString();
  const days = (date.getTime() - now.getTime()) / 86_400_000;
  const opts: Intl.DateTimeFormatOptions = sameDay
    ? { hour: "numeric", minute: "2-digit" }
    : days < 6.5
      ? { weekday: "short", hour: "numeric", minute: "2-digit" }
      : { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" };
  return new Intl.DateTimeFormat(locale, opts).format(date);
}

/**
 * Snooze menu that does the date math for you: every preset shows the exact weekday and time it
 * resolves to, presets that no longer make sense hide themselves (no "Later today" at 10 pm, no
 * "This weekend" on a Sunday), duplicates collapse, number keys 1–9 pick, and "Pick date & time"
 * expands into a date-time field.
 */
export const SnoozePicker = React.forwardRef<HTMLDivElement, SnoozePickerProps>(function SnoozePicker(
  {
    onSnooze,
    presets = defaultSnoozePresets,
    morningHour = 9,
    now: nowProp,
    allowCustom = true,
    value,
    locale,
    label = "Snooze until",
    labels,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const id = React.useId();
  const clock = useMinuteClock();
  const now = nowProp ?? (clock === null ? null : new Date(clock));
  const nowKey = now?.getTime() ?? null;
  const [customOpen, setCustomOpen] = React.useState(false);
  const [custom, setCustom] = React.useState("");
  const [hovered, setHovered] = React.useState<string | null>(null);

  // Before the clock is known (server, hydration) every preset is listed without its time.
  const rows = React.useMemo(() => {
    const seen = new Set<number>();
    const list: { preset: SnoozePreset; date: Date | null }[] = [];
    const base = nowKey === null ? null : new Date(nowKey);
    for (const preset of presets) {
      if (!base) {
        list.push({ preset, date: null });
        continue;
      }
      const date = preset.resolve(base, morningHour);
      if (!date || date.getTime() <= base.getTime() || seen.has(date.getTime())) continue;
      seen.add(date.getTime());
      list.push({ preset, date });
    }
    return list;
  }, [presets, morningHour, nowKey]);

  const pick = (preset: SnoozePreset, date: Date | null) => {
    const resolved = date ?? preset.resolve(new Date(), morningHour);
    if (resolved) onSnooze?.(resolved, preset.id);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    const order = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=menuitem]")];
    const focusAt = (index: number) => order[(index + order.length) % order.length]?.focus();
    const current = order.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      focusAt(current < 0 ? 0 : current + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      focusAt(e.key === "Home" ? 0 : order.length - 1);
    } else if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const row = rows[Number(e.key) - 1];
      if (row) {
        e.preventDefault();
        pick(row.preset, row.date);
      }
    }
  };
  const minCustom = now ? toLocalInput(new Date(now.getTime() + 60_000)) : undefined;
  const customDate = custom ? new Date(custom) : null;
  const customValid = !!customDate && !Number.isNaN(customDate.getTime()) && (!now || customDate.getTime() > now.getTime());
  const isValue = (date: Date | null) => !!value && !!date && value.getTime() === date.getTime();

  const rowClass = cn(
    controlReset,
    focusRing,
    "relative isolate flex w-full cursor-pointer items-center gap-3 rounded-pui-md px-2.5 py-2 text-start text-sm text-pui-surface-foreground focus-visible:outline-offset-0",
  );
  const highlight = (key: string) =>
    hovered === key ? (
      <motion.span
        aria-hidden="true"
        layoutId={reduced ? undefined : `${id}-hl`}
        transition={springs.snappy}
        className={cn(blockReset, "absolute inset-0 -z-10 rounded-pui-md bg-pui-muted")}
      />
    ) : null;

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onMouseLeave={() => setHovered(null)}
      {...props}
      className={cn(
        blockReset,
        "flex w-full max-w-xs flex-col rounded-pui-lg outline-hidden border border-pui-border bg-pui-surface p-1 text-pui-surface-foreground shadow-pui-md",
        className,
      )}
    >
      <p aria-hidden="true" className={cn(blockReset, "px-2.5 pb-1 pt-1.5 text-xs font-medium text-pui-muted-foreground")}>
        {text.heading}
      </p>
      {rows.map(({ preset, date }, i) => (
        <motion.button
          key={preset.id}
          type="button"
          role="menuitem"
          aria-keyshortcuts={i < 9 ? String(i + 1) : undefined}
          aria-label={date ? `${preset.label}, ${describe(date, now ?? date, locale)}` : preset.label}
          data-preset={preset.id}
          initial={reduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, delay: reduced ? 0 : i * 0.03, ease: easings.out }}
          onMouseEnter={() => setHovered(preset.id)}
          onFocus={() => setHovered(preset.id)}
          onClick={() => pick(preset, date)}
          className={rowClass}
        >
          {highlight(preset.id)}
          <span aria-hidden="true" className={cn(blockReset, "grid size-7 shrink-0 place-items-center rounded-pui-md bg-pui-muted text-pui-muted-foreground")}>
            {preset.icon ?? <ClockIcon aria-hidden="true" className="size-4" />}
          </span>
          <span className={cn(blockReset, "min-w-0 flex-1 truncate font-medium")}>{preset.label}</span>
          {isValue(date) ? <CheckIcon aria-hidden="true" className="size-4 text-pui-primary" /> : null}
          <span aria-hidden="true" className={cn(blockReset, "shrink-0 text-xs tabular-nums text-pui-muted-foreground")}>
            {date ? describe(date, now ?? date, locale) : ""}
          </span>
          {i < 9 ? (
            <kbd aria-hidden="true" className={cn(blockReset, "hidden rounded-pui-sm border border-pui-border px-1 font-mono text-[0.65rem] leading-4 text-pui-muted-foreground sm:inline")}>
              {i + 1}
            </kbd>
          ) : null}
        </motion.button>
      ))}
      {allowCustom ? (
        <>
          <span aria-hidden="true" className={cn(blockReset, "mx-2 my-1 h-px bg-pui-border")} />
          <button
            type="button"
            role="menuitem"
            aria-expanded={customOpen}
            aria-controls={`${id}-custom`}
            onMouseEnter={() => setHovered("custom")}
            onFocus={() => setHovered("custom")}
            onClick={() => {
              setCustomOpen((o) => !o);
              if (!custom && now) setCustom(toLocalInput(at(now, 1, morningHour)));
            }}
            className={rowClass}
          >
            {highlight("custom")}
            <span aria-hidden="true" className={cn(blockReset, "grid size-7 shrink-0 place-items-center rounded-pui-md bg-pui-primary/12 text-pui-primary")}>
              <CalendarIcon aria-hidden="true" className="size-4" />
            </span>
            <span className={cn(blockReset, "flex-1 font-medium")}>{text.custom}</span>
          </button>
          <AnimatePresence initial={false}>
            {customOpen ? (
              <motion.div
                key="custom"
                id={`${id}-custom`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: easings.out }}
                className={cn(blockReset, "overflow-hidden")}
              >
                <form
                  className={cn(blockReset, "flex items-center gap-2 px-2.5 pb-2 pt-1")}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (customValid && customDate) onSnooze?.(customDate, "custom");
                  }}
                >
                  <input
                    type="datetime-local"
                    aria-label={text.custom}
                    value={custom}
                    min={minCustom}
                    onChange={(e) => setCustom(e.target.value)}
                    className={cn(
                      controlReset,
                      focusRing,
                      "h-8 min-w-0 flex-1 rounded-pui-md border border-pui-input bg-pui-background px-2 text-sm text-pui-foreground focus-visible:outline-offset-0",
                    )}
                  />
                  <button
                    type="submit"
                    disabled={!customValid}
                    className={cn(
                      controlReset,
                      focusRing,
                      "h-8 shrink-0 cursor-pointer rounded-pui-md bg-pui-primary px-3 text-sm font-medium text-pui-primary-foreground transition-opacity duration-(--pui-duration-fast) disabled:cursor-not-allowed disabled:opacity-50",
                    )}
                  >
                    {text.set}
                  </button>
                </form>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </>
      ) : null}
    </div>
  );
});
