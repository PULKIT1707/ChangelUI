"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { MoonIcon, RotateCcwIcon, SparklesIcon, SunIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface TeamClocksPerson {
  id?: string;
  name: string;
  /** IANA time zone, e.g. "Europe/Berlin". */
  timeZone: string;
  /** Local working hours as [start, end] in hours (0-24). Default [9, 17]. */
  workHours?: [number, number];
  /** Optional place label; defaults to the city part of the time zone. */
  location?: string;
}

export interface TeamClocksProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  people: TeamClocksPerson[];
  /** Controlled preview offset from now, in minutes. */
  value?: number;
  /** Initial preview offset when uncontrolled. Default 0 (now). */
  defaultValue?: number;
  onValueChange?: (minutes: number) => void;
  /** How far the scrubber reaches either side of now, in hours. Default 12. */
  rangeHours?: number;
  /** Scrubber step in minutes. Default 15. */
  step?: number;
  /** Use a 24-hour clock. Default follows the viewer's locale. */
  hour12?: boolean;
  /** Label for the scrubber. Default "Preview a time". */
  scrubLabel?: string;
}

type Phase = "work" | "awake" | "night";

const formatters = new Map<string, Intl.DateTimeFormat>();
function hourIn(timeZone: string, ms: number): number {
  let f = formatters.get(timeZone);
  if (!f) {
    try {
      f = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "numeric", hourCycle: "h23" });
    } catch {
      f = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", hour: "numeric", minute: "numeric", hourCycle: "h23" });
    }
    formatters.set(timeZone, f);
  }
  let h = 0;
  let m = 0;
  for (const p of f.formatToParts(ms)) {
    if (p.type === "hour") h = Number(p.value) % 24;
    if (p.type === "minute") m = Number(p.value);
  }
  return h + m / 60;
}

function inRange(h: number, [a, b]: [number, number]): boolean {
  return a <= b ? h >= a && h < b : h >= a || h < b;
}

function phaseOf(h: number, work: [number, number]): Phase {
  if (inRange(h, work)) return "work";
  return h >= 7 && h < 22 ? "awake" : "night";
}

const PHASE_LABEL: Record<Phase, string> = { work: "Working hours", awake: "Off hours", night: "Night" };

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function cityOf(tz: string): string {
  return (tz.split("/").pop() ?? tz).replace(/_/g, " ");
}

function signed(minutes: number): string {
  if (minutes === 0) return "now";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const text = `${h ? `${h}h` : ""}${h && m ? " " : ""}${m ? `${m}m` : ""}`;
  return minutes > 0 ? `in ${text}` : `${text} ago`;
}

const subscribeMinute = (cb: () => void) => {
  const t = window.setInterval(cb, 30_000);
  return () => window.clearInterval(t);
};
// Snapshot rounds to the minute so useSyncExternalStore sees a stable value between ticks.
const minuteNow = () => Math.floor(Date.now() / 60_000) * 60_000;
const serverNow = () => 0;

/**
 * Teammate clocks for distributed teams: each person shows their local time, a day or night
 * tint and whether they are in working hours. Scrub the shared slider to preview a meeting time
 * across every zone at once, or jump straight to the slot where most people are working.
 */
export const TeamClocks = React.forwardRef<HTMLDivElement, TeamClocksProps>(function TeamClocks(
  { people, value, defaultValue = 0, onValueChange, rangeHours = 12, step = 15, hour12, scrubLabel = "Preview a time", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [offset, setOffset] = useControllableState<number>({ value, defaultValue, onChange: onValueChange, name: "TeamClocks" });
  // Times depend on the clock and the viewer's zone, so they render only after mount.
  const now = React.useSyncExternalStore(subscribeMinute, minuteNow, serverNow);
  const mounted = now !== 0;
  const at = now + offset * 60_000;
  const range = rangeHours * 60;
  const sliderId = React.useId();

  const fmt = React.useCallback(
    (tz: string | undefined, ms: number) => {
      try {
        return new Intl.DateTimeFormat(undefined, { timeZone: tz, hour: "numeric", minute: "2-digit", hour12 }).format(ms);
      } catch {
        return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", hour12 }).format(ms);
      }
    },
    [hour12],
  );
  const dayOf = React.useCallback((tz: string, ms: number) => {
    try {
      return new Intl.DateTimeFormat(undefined, { timeZone: tz, weekday: "short" }).format(ms);
    } catch {
      return "";
    }
  }, []);

  const rows = people.map((p, i) => {
    const work = p.workHours ?? [9, 17];
    const h = mounted ? hourIn(p.timeZone, at) : 12;
    return { key: p.id ?? `${p.name}-${i}`, person: p, work, h, phase: mounted ? phaseOf(h, work) : "awake" };
  });
  const working = rows.filter((r) => r.phase === "work").length;

  const bestOffset = React.useMemo(() => {
    if (!mounted || !people.length) return null;
    let best = 0;
    let score = -1;
    for (let m = 0; m <= range; m += Math.max(step, 15)) {
      const t = now + m * 60_000;
      const s = people.filter((p) => inRange(hourIn(p.timeZone, t), p.workHours ?? [9, 17])).length;
      if (s > score) {
        score = s;
        best = m;
      }
    }
    return { minutes: Math.round(best / step) * step, score };
  }, [mounted, people, range, step, now]);

  const valueText = mounted ? `${fmt(undefined, at)} your time, ${signed(offset)}` : signed(offset);

  return (
    <div
      ref={ref}
      {...props}
      data-preview={offset === 0 ? "now" : "scrubbed"}
      className={cn(blockReset, "flex w-full max-w-2xl flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground shadow-sm", className)}
    >
      <div className={cn(blockReset, "flex flex-wrap items-center justify-between gap-2")}>
        <p role="status" className={cn(blockReset, "text-sm text-pui-muted-foreground")}>
          <span className={cn(blockReset, "font-semibold text-pui-foreground tabular-nums")}>
            {mounted ? working : "–"} of {people.length}
          </span>{" "}
          in working hours {offset === 0 ? "now" : signed(offset)}
        </p>
        <div className={cn(blockReset, "flex items-center gap-1")}>
          {bestOffset && bestOffset.minutes !== offset ? (
            <button
              type="button"
              onClick={() => setOffset(bestOffset.minutes)}
              className={cn(controlReset, focusRing, "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md border border-pui-border bg-pui-background px-2.5 text-xs font-medium text-pui-foreground transition-colors hover:bg-pui-muted")}
            >
              <SparklesIcon aria-hidden="true" className={cn(blockReset, "size-3.5 text-pui-primary-text")} />
              Best overlap ({bestOffset.score}/{people.length})
            </button>
          ) : null}
          {offset !== 0 ? (
            <button
              type="button"
              onClick={() => setOffset(0)}
              className={cn(controlReset, focusRing, "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md px-2.5 text-xs font-medium text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground")}
            >
              <RotateCcwIcon aria-hidden="true" className={cn(blockReset, "size-3.5")} />
              Now
            </button>
          ) : null}
        </div>
      </div>

      <ul aria-label="Team clocks" className={cn(listReset, "grid grid-cols-1 gap-2 sm:grid-cols-2")}>
        {rows.map(({ key, person, work, h, phase }) => {
          const time = mounted ? fmt(person.timeZone, at) : "--:--";
          const day = mounted ? dayOf(person.timeZone, at) : "";
          const Icon = phase === "night" ? MoonIcon : SunIcon;
          const [ws, we] = work;
          const workLeft = (ws / 24) * 100;
          const workWidth = (((we - ws + 24) % 24 || 24) / 24) * 100;
          return (
            <li
              key={key}
              data-phase={phase}
              aria-label={`${person.name}, ${person.location ?? cityOf(person.timeZone)}: ${mounted ? `${day} ${time}, ${PHASE_LABEL[phase]}` : "time loading"}`}
              className={cn(
                blockReset,
                "flex flex-col gap-2 rounded-pui-lg border p-3 transition-colors",
                phase === "work" ? "border-pui-success bg-pui-background" : phase === "night" ? "border-pui-border bg-pui-muted" : "border-pui-border bg-pui-background",
              )}
            >
              <div aria-hidden="true" className={cn(blockReset, "flex items-center gap-3")}>
                <span className={cn(blockReset, "relative inline-flex size-9 shrink-0 items-center justify-center rounded-pui-full bg-pui-muted text-xs font-semibold text-pui-foreground")}>
                  {initials(person.name)}
                  <span
                    className={cn(
                      blockReset,
                      "absolute -bottom-0.5 -right-0.5 size-3 rounded-pui-full border-2 border-pui-surface",
                      phase === "work" ? "bg-pui-success" : phase === "night" ? "bg-pui-muted-foreground" : "bg-pui-warning",
                    )}
                  />
                </span>
                <span className={cn(blockReset, "min-w-0 flex-1")}>
                  <span className={cn(blockReset, "block truncate text-sm font-medium text-pui-foreground")}>{person.name}</span>
                  <span className={cn(blockReset, "block truncate text-xs text-pui-muted-foreground")}>{person.location ?? cityOf(person.timeZone)}</span>
                </span>
                <span className={cn(blockReset, "flex flex-col items-end")}>
                  <span className={cn(blockReset, "inline-flex items-center gap-1 text-base font-semibold tabular-nums text-pui-foreground")}>
                    <Icon className={cn(blockReset, "size-3.5", phase === "night" ? "text-pui-muted-foreground" : "text-pui-warning-text")} />
                    {time}
                  </span>
                  <span className={cn(blockReset, "text-[11px] text-pui-muted-foreground")}>
                    {day} · {PHASE_LABEL[phase]}
                  </span>
                </span>
              </div>
              <div aria-hidden="true" className={cn(blockReset, "relative h-2 rounded-pui-full bg-pui-muted")}>
                <span className={cn(blockReset, "absolute inset-y-0 rounded-pui-full bg-pui-success opacity-60")} style={{ left: `${workLeft}%`, width: `${Math.min(workWidth, 100 - workLeft)}%` }} />
                {workLeft + workWidth > 100 ? (
                  <span className={cn(blockReset, "absolute inset-y-0 left-0 rounded-pui-full bg-pui-success opacity-60")} style={{ width: `${workLeft + workWidth - 100}%` }} />
                ) : null}
                {mounted ? (
                  <motion.span
                    className={cn(blockReset, "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-pui-full border-2 border-pui-surface bg-pui-foreground shadow-sm")}
                    initial={false}
                    animate={{ left: `${(h / 24) * 100}%` }}
                    transition={reduced ? { duration: 0 } : springs.smooth}
                  />
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <div className={cn(blockReset, "flex flex-col gap-1.5")}>
        <div className={cn(blockReset, "flex items-baseline justify-between text-xs")}>
          <label htmlFor={sliderId} className={cn(blockReset, "font-medium text-pui-foreground")}>
            {scrubLabel}
          </label>
          <span aria-hidden="true" className={cn(blockReset, "tabular-nums text-pui-muted-foreground")}>
            {valueText}
          </span>
        </div>
        <input
          id={sliderId}
          type="range"
          min={-range}
          max={range}
          step={step}
          value={offset}
          aria-valuetext={valueText}
          onChange={(e) => setOffset(Number(e.currentTarget.value))}
          className={cn(controlReset, focusRing, "h-2 w-full cursor-pointer accent-pui-primary")}
        />
        <div aria-hidden="true" className={cn(blockReset, "flex justify-between text-[10px] tabular-nums text-pui-muted-foreground")}>
          <span>-{rangeHours}h</span>
          <span>now</span>
          <span>+{rangeHours}h</span>
        </div>
      </div>
    </div>
  );
});
