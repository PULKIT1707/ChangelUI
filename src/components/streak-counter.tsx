"use client";
import { motion } from "motion/react";
import * as React from "react";
import { burst } from "../lib/burst";
import { cn } from "../lib/cn";
import { addDays, dayDelta, formatISO, isISODate, startOfWeek, todayISO, type WeekDay } from "../lib/date";
import { CheckIcon, SnowflakeIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useIsClient } from "../lib/use-is-client";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { RollingNumber } from "../text/rolling-number";
/** active: done today. at-risk: alive, but today is still open. frozen: a freeze covers today. broken: no streak. */
export type StreakStatus = "active" | "at-risk" | "frozen" | "broken";
export interface StreakInfo {
  /** Active days in the current streak (frozen days keep it alive but do not add). */
  count: number;
  /** Longest streak in the history. */
  best: number;
  status: StreakStatus;
  /** Days inside the current streak that a freeze covered. */
  frozenInStreak: number;
}
export interface StreakCounterProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  /** ISO dates ("YYYY-MM-DD") with activity. Order does not matter; days after `today` are ignored. */
  days: readonly string[];
  /** ISO dates a streak freeze covered: they bridge a missed day without adding to the count. */
  frozen?: readonly string[];
  /** The viewer's current day (ISO). Pass it for SSR; default is the local date after mount. */
  today?: string;
  /** Freezes left to spend. Default 0 (the row is hidden). */
  freezes?: number;
  /** Streak lengths worth a celebration. Default [3, 7, 14, 30, 50, 100, 200, 365]. */
  milestones?: readonly number[];
  /** First day of the week row, 0 = Sunday. Default 1 (Monday). */
  weekStartsOn?: WeekDay;
  /** For weekday labels. Default "en-US". */
  locale?: string;
  /** "card" shows the week, freezes and the next milestone; "compact" is a pill for headers. Default "card". */
  variant?: "card" | "compact";
  /** Accessible name. Default "Daily streak". */
  label?: string;
  /** Hint under the count per status. The active hint defaults to the days left to the next milestone. */
  messages?: Partial<Record<StreakStatus, string>>;
  /** Called when the streak reaches a milestone while mounted. */
  onMilestone?: (milestone: number) => void;
}
const DEFAULT_MILESTONES: readonly number[] = [3, 7, 14, 30, 50, 100, 200, 365];
const DEFAULT_MESSAGES: Record<Exclude<StreakStatus, "active">, string> = {
  "at-risk": "Practice today to keep your streak",
  frozen: "A streak freeze covers today",
  broken: "Start a new streak today",
};
/** Current and best streak from activity days. Frozen days bridge gaps without adding to the count. */
export function computeStreak(days: readonly string[], today: string, frozen: readonly string[] = []): StreakInfo {
  const active = new Set(days.filter((d) => isISODate(d) && d <= today));
  const ice = new Set(frozen.filter((d) => isISODate(d) && d <= today && !active.has(d)));
  const kept = (d: string) => active.has(d) || ice.has(d);
  let status: StreakStatus = active.has(today) ? "active" : ice.has(today) ? "frozen" : "at-risk";
  let cursor = kept(today) ? today : addDays(today, -1);
  let count = 0;
  let frozenInStreak = 0;
  for (let guard = active.size + ice.size; guard >= 0 && kept(cursor); guard--) {
    if (active.has(cursor)) count++;
    else frozenInStreak++;
    cursor = addDays(cursor, -1);
  }
  if (count === 0 && status !== "active") status = "broken";
  if (status === "broken") frozenInStreak = 0;
  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of [...active, ...ice].sort()) {
    if (previous === null || dayDelta(previous, day) !== 1) run = 0;
    if (active.has(day)) run++;
    best = Math.max(best, run);
    previous = day;
  }
  return { count, best, status, frozenInStreak };
}
const plural = (n: number, one: string, other: string) => `${n} ${n === 1 ? one : other}`;
type DayState = "done" | "frozen" | "today" | "missed" | "future";
const DAY_TEXT: Record<DayState, string> = {
  done: "done",
  frozen: "covered by a freeze",
  today: "today, not done yet",
  missed: "missed",
  future: "upcoming",
};
const FLAME = "M12 1.6c.9 3.6-.6 5.7-2.3 7.6C8 11 6 13 6 15.8 6 19.2 8.7 22 12 22s6-2.8 6-6.3c0-2.6-1.2-4.6-2.6-6.2-.3 1.5-1.1 2.7-2.3 3.4.5-3.8-.1-8-1.1-11.3z";
const CORE = "M12.1 12.6c.4 1.6-.3 2.6-1 3.4-.7.8-1.4 1.5-1.4 2.8A2.3 2.3 0 0 0 12 21a2.3 2.3 0 0 0 2.3-2.3c0-1.2-.6-2.2-1.2-2.9-.2.6-.5 1-1 1.3.2-1.6 0-3.2 0-4.5z";
function Flame({ status, animate, size }: { status: StreakStatus | null; animate: boolean; size: number }) {
  const id = React.useId().replace(/:/g, "");
  const lit = status === "active";
  const icy = status === "frozen";
  const from = icy ? "var(--pui-info)" : lit ? "var(--pui-danger)" : "var(--pui-muted-foreground)";
  const to = icy ? "var(--pui-info)" : lit ? "var(--pui-warning)" : "var(--pui-muted-foreground)";
  const flicker = animate && lit;
  const breathe = animate && status === "at-risk";
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" className={cn(blockReset, "block overflow-visible")}>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style={{ stopColor: from }} />
          <stop offset="1" style={{ stopColor: to }} />
        </linearGradient>
      </defs>
      <motion.g
        style={{ transformOrigin: "50% 100%", transformBox: "fill-box" }}
        animate={
          flicker
            ? { scaleY: [1, 1.07, 0.96, 1.04, 1], scaleX: [1, 0.97, 1.02, 0.98, 1], rotate: [0, -2.5, 1.5, -1, 0] }
            : breathe
              ? { scale: [1, 0.94, 1], opacity: [0.9, 0.6, 0.9] }
              : { scale: 1, scaleX: 1, scaleY: 1, rotate: 0, opacity: status === "broken" || status === null ? 0.45 : 1 }
        }
        transition={flicker ? { duration: 1.7, ease: easings.inOut, repeat: Infinity } : breathe ? { duration: 2.4, ease: easings.inOut, repeat: Infinity } : { duration: durations.base }}
      >
        <path d={FLAME} fill={status === "broken" || status === null ? "none" : `url(#${id}-f)`} stroke={status === "broken" || status === null ? "var(--pui-muted-foreground)" : "none"} strokeWidth={1.5} />
        {lit || icy ? <path d={CORE} fill={icy ? "var(--pui-background)" : "var(--pui-warning)"} opacity={icy ? 0.7 : 0.9} /> : null}
        {lit ? <path d={CORE} fill="var(--pui-background)" opacity={0.35} transform="translate(12 21) scale(0.55) translate(-12 -21)" /> : null}
      </motion.g>
    </svg>
  );
}
/**
 * Motivating streak widget for habit, learning and fitness apps. A flame lit by today's activity
 * and wrapped in a ring that fills toward the next milestone, a rolling count with the best streak,
 * this week's days as done / frozen / missed dots, and freeze tokens that explain how a missed day is
 * forgiven. Reaching a milestone bursts the flame and is announced; an open day dims the flame and
 * says what to do.
 */
export const StreakCounter = React.forwardRef<HTMLDivElement, StreakCounterProps>(function StreakCounter(
  {
    days,
    frozen,
    today: todayProp,
    freezes = 0,
    milestones = DEFAULT_MILESTONES,
    weekStartsOn = 1,
    locale = "en-US",
    variant = "card",
    label = "Daily streak",
    messages,
    onMilestone,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  const today = todayProp ?? (isClient ? todayISO() : null);
  const info = React.useMemo(() => (today === null ? null : computeStreak(days, today, frozen)), [days, frozen, today]);
  const count = info?.count ?? 0;
  const status = info?.status ?? null;
  const sorted = React.useMemo(() => [...milestones].filter((m) => m > 0).sort((a, b) => a - b), [milestones]);
  const next = sorted.find((m) => m > count) ?? null;
  const reached = status === "active" && sorted.includes(count);
  const progress = next === null ? 1 : count / next;
  // Milestone celebrations and announcements follow changes after the first computed render.
  const [seen, setSeen] = React.useState<{ count: number; status: StreakStatus } | null>(null);
  const [celebrate, setCelebrate] = React.useState<{ milestone: number; n: number } | null>(null);
  const [message, setMessage] = React.useState("");
  if (info && (seen === null || seen.count !== info.count || seen.status !== info.status)) {
    setSeen({ count: info.count, status: info.status });
    if (seen !== null) {
      const hit = info.status === "active" ? sorted.find((m) => seen.count < m && info.count >= m) : undefined;
      if (hit !== undefined) setCelebrate((c) => ({ milestone: hit, n: (c?.n ?? 0) + 1 }));
      setMessage(
        hit !== undefined
          ? `${hit}-day milestone reached. Streak: ${plural(info.count, "day", "days")}.`
          : info.status === "broken"
            ? "Streak ended."
            : `Streak: ${plural(info.count, "day", "days")}.`,
      );
    }
  }
  const flameRef = React.useRef<HTMLSpanElement>(null);
  const milestoneRef = useLatestRef(onMilestone);
  React.useEffect(() => {
    if (celebrate === null) return;
    milestoneRef.current?.(celebrate.milestone);
    const el = flameRef.current;
    if (reduced || !el) return;
    const rect = el.getBoundingClientRect();
    return burst(el, {
      x: rect.width / 2,
      y: rect.height / 2,
      count: 16,
      colors: ["var(--pui-warning)", "var(--pui-danger)", "var(--pui-primary)"],
      shape: "star",
      distance: [30, 58],
      size: [5, 9],
      duration: 0.85,
      gravity: 10,
    });
  }, [celebrate, reduced, milestoneRef]);
  const hint =
    status === null
      ? ""
      : status === "active"
        ? (messages?.active ??
          (reached ? `${count}-day milestone reached!` : next === null ? "Every milestone reached" : `${plural(next - count, "day", "days")} to your ${next}-day milestone`))
        : (messages?.[status] ?? DEFAULT_MESSAGES[status]);
  const statusText = status === null ? "" : status === "active" ? "done today" : status === "at-risk" ? "today is still open" : status === "frozen" ? "today is covered by a freeze" : "no current streak";
  const summary =
    info === null
      ? ""
      : [
          `${plural(count, "day", "days")} streak, ${statusText}.`,
          info.best > count ? `Best ${plural(info.best, "day", "days")}.` : "",
          freezes > 0 ? `${plural(freezes, "streak freeze", "streak freezes")} left.` : "",
          next !== null && status !== "broken" ? `${plural(next - count, "day", "days")} to the ${next}-day milestone.` : "",
        ]
          .filter(Boolean)
          .join(" ");
  const halo =
    celebrate !== null && !reduced ? (
      <motion.span
        key={celebrate.n}
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none absolute inset-0 block rounded-pui-full bg-pui-warning/40")}
        initial={{ scale: 0.6, opacity: 0.8 }}
        animate={{ scale: 1.9, opacity: 0 }}
        transition={{ duration: 0.8, ease: easings.out }}
      />
    ) : null;
  const countNode =
    info === null ? (
      <span className={cn(blockReset, "opacity-40")}>–</span>
    ) : (
      <RollingNumber value={count} duration={0.7} />
    );
  if (variant === "compact") {
    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        data-status={status ?? "pending"}
        data-variant="compact"
        {...props}
        className={cn(
          blockReset,
          "inline-flex h-8 items-center gap-1 rounded-pui-full border border-pui-border bg-pui-surface ps-1.5 pe-3 text-sm font-semibold text-pui-foreground shadow-pui-xs tabular-nums",
          status === "active" && "border-pui-warning/40 bg-pui-warning/10",
          className,
        )}
      >
        <span ref={flameRef} className={cn(blockReset, "relative grid size-6 place-items-center")}>
          {halo}
          <Flame status={status} animate={!reduced} size={18} />
        </span>
        <span aria-hidden="true">{countNode}</span>
        {status === "at-risk" ? <span aria-hidden="true" className={cn(blockReset, "ms-0.5 block size-1.5 rounded-pui-full bg-pui-warning")} /> : null}
        <span className={cn(blockReset, "sr-only")}>{summary}</span>
        <span role="status" className={cn(blockReset, "sr-only")}>
          {message}
        </span>
      </div>
    );
  }
  const week = today === null ? null : Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(today, weekStartsOn), i));
  const activeSet = new Set(days);
  const iceSet = new Set(frozen ?? []);
  const dayState = (d: string): DayState =>
    today !== null && d > today ? "future" : activeSet.has(d) ? "done" : iceSet.has(d) ? "frozen" : d === today ? "today" : "missed";
  const ring = 2 * Math.PI * 26;
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      data-status={status ?? "pending"}
      data-variant="card"
      {...props}
      className={cn(blockReset, "flex w-full max-w-sm flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-foreground shadow-pui-sm", className)}
    >
      <div className={cn(blockReset, "flex items-center gap-3.5")}>
        <span ref={flameRef} className={cn(blockReset, "relative grid size-16 shrink-0 place-items-center")}>
          {halo}
          <svg viewBox="0 0 60 60" aria-hidden="true" focusable="false" className={cn(blockReset, "absolute inset-0 size-full -rotate-90")}>
            <circle cx="30" cy="30" r="26" fill="none" stroke="var(--pui-muted)" strokeWidth="4" />
            <motion.circle
              cx="30"
              cy="30"
              r="26"
              fill="none"
              stroke={status === "frozen" ? "var(--pui-info)" : status === "active" ? "var(--pui-warning)" : "var(--pui-muted-foreground)"}
              strokeOpacity={status === "active" || status === "frozen" ? 1 : 0.5}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={ring}
              initial={false}
              animate={{ strokeDashoffset: ring * (1 - (info === null ? 0 : Math.min(1, progress))) }}
              transition={reduced ? { duration: 0 } : springs.gentle}
            />
          </svg>
          <Flame status={status} animate={!reduced} size={30} />
        </span>
        <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col")} aria-hidden="true">
          <span className={cn(blockReset, "flex items-baseline gap-1.5")}>
            <span className={cn(blockReset, "text-4xl leading-none font-bold tracking-tight tabular-nums")}>{countNode}</span>
            <span className={cn(blockReset, "text-sm font-medium text-pui-muted-foreground")}>day streak</span>
          </span>
          {info !== null && info.best > 0 ? (
            <span className={cn(blockReset, "mt-1 text-xs text-pui-muted-foreground tabular-nums")}>
              {info.best > count ? `Best ${plural(info.best, "day", "days")}` : "Your longest streak yet"}
              {info.frozenInStreak > 0 ? ` · ${plural(info.frozenInStreak, "day", "days")} frozen` : ""}
            </span>
          ) : null}
        </div>
        {freezes > 0 ? (
          <span
            aria-hidden="true"
            className={cn(blockReset, "flex shrink-0 flex-col items-end gap-1 text-[11px] font-medium text-pui-info-text")}
            title={plural(freezes, "streak freeze", "streak freezes")}
          >
            <span className={cn(blockReset, "flex -space-x-1")}>
              {Array.from({ length: Math.min(freezes, 3) }, (_, i) => (
                <span key={i} className={cn(blockReset, "grid size-6 place-items-center rounded-pui-full border-2 border-pui-surface bg-pui-info/15")}>
                  <SnowflakeIcon className={cn("size-3.5")} />
                </span>
              ))}
            </span>
            <span className={cn(blockReset, "tabular-nums")}>{freezes > 3 ? `+${freezes - 3} · ` : ""}{plural(freezes, "freeze", "freezes")}</span>
          </span>
        ) : null}
      </div>
      <ol aria-label="This week" className={cn(listReset, "grid grid-cols-7 gap-1")}>
        {(week ?? Array.from({ length: 7 }, (_, i) => `pending-${i}`)).map((d, i) => {
          const state = week === null ? "future" : dayState(d);
          const name = week === null ? "" : formatISO(d, locale, { weekday: "narrow" });
          const full = week === null ? "" : formatISO(d, locale, { weekday: "long" });
          return (
            <li key={d} className={cn(blockReset, "flex flex-col items-center gap-1.5")} data-day-state={state}>
              <span aria-hidden="true" className={cn(blockReset, "text-[11px] font-medium text-pui-muted-foreground", state === "today" && "text-pui-foreground")}>
                {name || "\u00a0"}
              </span>
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ scale: state === "done" || state === "frozen" ? 1 : 0.92 }}
                transition={reduced ? { duration: 0 } : { ...springs.bouncy, delay: i * 0.02 }}
                className={cn(
                  blockReset,
                  "grid size-8 place-items-center rounded-pui-full text-xs transition-colors duration-(--pui-duration-base)",
                  state === "done" && "bg-linear-to-b from-pui-warning to-pui-danger text-pui-warning-foreground shadow-pui-xs",
                  state === "frozen" && "bg-pui-info/15 text-pui-info-text ring-1 ring-pui-info/40",
                  state === "today" && "border-2 border-dashed border-pui-warning/70 text-pui-warning-text",
                  state === "missed" && "bg-pui-muted text-pui-muted-foreground",
                  state === "future" && "border border-pui-border text-pui-muted-foreground/60",
                )}
              >
                {state === "done" ? (
                  <CheckIcon className={cn("size-4")} strokeWidth={3} />
                ) : state === "frozen" ? (
                  <SnowflakeIcon className={cn("size-4")} />
                ) : state === "missed" ? (
                  <span className={cn(blockReset, "block h-0.5 w-2.5 rounded-pui-full bg-current")} />
                ) : null}
              </motion.span>
              {full ? <span className={cn(blockReset, "sr-only")}>{`${full}: ${DAY_TEXT[state]}`}</span> : null}
            </li>
          );
        })}
      </ol>
      <p
        aria-hidden="true"
        className={cn(
          blockReset,
          "min-h-5 text-sm font-medium",
          status === "active" ? "text-pui-warning-text" : status === "frozen" ? "text-pui-info-text" : "text-pui-muted-foreground",
        )}
      >
        {hint}
      </p>
      <span className={cn(blockReset, "sr-only")}>{summary}</span>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </div>
  );
});
