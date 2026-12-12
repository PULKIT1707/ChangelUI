"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { durations, easings, springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { RollingNumber } from "../text/rolling-number";
export type CountdownUnit = "d" | "h" | "m" | "s";
export type CountdownParts = Record<CountdownUnit, number>;
export interface CountdownProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  /** The deadline as an ISO instant with an offset ("2026-11-01T17:00:00Z"), epoch ms or a Date, so every visitor counts to the same moment. */
  to: string | number | Date;
  /** Units to show, largest first. The largest one absorbs the rest (["h", "m", "s"] shows 53 hours). Default ["d", "h", "m", "s"]. */
  units?: readonly CountdownUnit[];
  /** Default "tiles". */
  variant?: "tiles" | "plain" | "inline";
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  /** Default "neutral". */
  tone?: Tone;
  /** Visible unit labels for tiles and plain. Default Days, Hours, Minutes, Seconds. */
  labels?: Partial<Record<CountdownUnit, string>>;
  /** Unit suffixes for the inline variant. Default d, h, m, s. */
  shortLabels?: Partial<Record<CountdownUnit, string>>;
  /** Accessible name of the timer and prefix of its announcements. Default "Time left". */
  label?: string;
  /** Hide leading units that reached zero (days on the last day). Default false, so the width never changes. */
  trim?: boolean;
  /** Below this many ms the countdown switches to `urgentTone` and the last unit pulses. 0 turns it off. Default 0. */
  urgentBelow?: number;
  /** Default "danger". */
  urgentTone?: Tone;
  /** Screen reader updates: at 1 day, 1 hour, 10 minutes and 1 minute left ("milestones"), every minute, or never. Default "milestones". */
  announce?: "milestones" | "minute" | "off";
  /** Spoken when the time is up. Default "Time is up". */
  endedLabel?: string;
  /** Spoken form of the remaining time. Default English, "2 days, 5 hours, 17 minutes, 9 seconds". */
  formatSpoken?: (parts: CountdownParts, units: readonly CountdownUnit[]) => string;
  /** Roll the digits like an odometer. Default true. */
  roll?: boolean;
  /** Called once when the deadline passes (right after mount if it already has). */
  onComplete?: () => void;
  /** Shown in place of the digits once the time is up. Without it the countdown rests at zero. */
  children?: React.ReactNode;
}
const ORDER: readonly CountdownUnit[] = ["d", "h", "m", "s"];
const UNIT_MS: Record<CountdownUnit, number> = { d: 86_400_000, h: 3_600_000, m: 60_000, s: 1000 };
const DEFAULT_LABELS: Record<CountdownUnit, string> = { d: "Days", h: "Hours", m: "Minutes", s: "Seconds" };
const DEFAULT_SHORT: Record<CountdownUnit, string> = { d: "d", h: "h", m: "m", s: "s" };
const NOUNS: Record<CountdownUnit, readonly [string, string]> = {
  d: ["day", "days"],
  h: ["hour", "hours"],
  m: ["minute", "minutes"],
  s: ["second", "seconds"],
};
const TWO_DIGITS: Intl.NumberFormatOptions = { minimumIntegerDigits: 2, useGrouping: false };
/** Milestone thresholds for announcements, largest first. */
const MILESTONES = [
  { below: UNIT_MS.d, text: "less than a day" },
  { below: UNIT_MS.h, text: "less than an hour" },
  { below: 10 * UNIT_MS.m, text: "less than 10 minutes" },
  { below: UNIT_MS.m, text: "less than a minute" },
] as const;
/**
 * Splits `ms` into the given units. The total is first rounded up to the smallest unit, so the
 * display never reads zero while time is left and 59m 30s with minutes as the last unit shows 1h 0m.
 */
export function countdownParts(ms: number, units: readonly CountdownUnit[] = ORDER): CountdownParts {
  const used = ORDER.filter((u) => units.includes(u));
  const order = used.length > 0 ? used : (["s"] as const);
  const smallest = UNIT_MS[order[order.length - 1] ?? "s"];
  let rest = Math.ceil(Math.max(0, ms) / smallest) * smallest;
  const parts: CountdownParts = { d: 0, h: 0, m: 0, s: 0 };
  for (const unit of order) {
    parts[unit] = Math.floor(rest / UNIT_MS[unit]);
    rest -= parts[unit] * UNIT_MS[unit];
  }
  return parts;
}
function defaultSpoken(parts: CountdownParts, units: readonly CountdownUnit[]): string {
  return units.map((u) => `${parts[u]} ${NOUNS[u][parts[u] === 1 ? 0 : 1]}`).join(", ");
}
function toTime(value: string | number | Date): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  return Date.parse(value);
}
/** Whole-second clock: stable within a second, so useSyncExternalStore sees one snapshot per tick. */
const secondSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const serverSnapshot = () => null;
const tileSize = {
  sm: "min-w-11 px-2 py-1.5 text-xl",
  md: "min-w-16 px-3 py-2.5 text-3xl",
  lg: "min-w-20 px-4 py-3.5 text-5xl",
} as const;
const plainSize = { sm: "text-2xl", md: "text-4xl", lg: "text-6xl" } as const;
const inlineSize = { sm: "text-xs", md: "text-sm", lg: "text-base" } as const;
const labelSize = { sm: "text-[10px]", md: "text-[11px]", lg: "text-xs" } as const;
function Digits({ value, roll }: { value: number | null; roll: boolean }) {
  if (value === null) {
    return (
      <span className={cn(blockReset, "relative inline-block")}>
        <span className={cn(blockReset, "invisible")}>00</span>
        <span className={cn(blockReset, "absolute inset-0 text-center opacity-35")}>--</span>
      </span>
    );
  }
  if (!roll) return <span className={cn(blockReset, "tabular-nums")}>{String(value).padStart(2, "0")}</span>;
  return <RollingNumber value={value} format={TWO_DIGITS} direction="down" duration={0.5} bounce={0.15} />;
}
/**
 * Deadline countdown for launches, sales and events. It counts to an absolute instant, so the time
 * left is the same in every time zone; units keep a fixed width so nothing shifts as seconds tick,
 * and digits roll like an odometer. Screen readers hear a timer they can read on demand plus a
 * polite update at milestones instead of every second, and an end slot replaces the digits once the
 * time is up.
 */
export const Countdown = React.forwardRef<HTMLDivElement, CountdownProps>(function Countdown(
  {
    to,
    units = ORDER,
    variant = "tiles",
    size = "md",
    tone = "neutral",
    labels,
    shortLabels,
    label = "Time left",
    trim = false,
    urgentBelow = 0,
    urgentTone = "danger",
    announce = "milestones",
    endedLabel = "Time is up",
    formatSpoken = defaultSpoken,
    roll = true,
    onComplete,
    children,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const deadline = toTime(to);
  const valid = Number.isFinite(deadline);
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (!valid) return () => {};
      let id = 0;
      const schedule = () => {
        if (Date.now() >= deadline) return;
        id = window.setTimeout(
          () => {
            onChange();
            schedule();
          },
          1000 - (Date.now() % 1000) + 10,
        );
      };
      schedule();
      // Background tabs throttle timers: catch up the moment the tab is visible again.
      const onVisible = () => {
        if (document.visibilityState === "visible") onChange();
      };
      document.addEventListener("visibilitychange", onVisible);
      return () => {
        window.clearTimeout(id);
        document.removeEventListener("visibilitychange", onVisible);
      };
    },
    [deadline, valid],
  );
  const now = React.useSyncExternalStore(subscribe, secondSnapshot, serverSnapshot);
  const remaining = now === null || !valid ? null : Math.max(0, deadline - now);
  const done = remaining === 0;
  const order = React.useMemo(() => {
    const used = ORDER.filter((u) => units.includes(u));
    return used.length > 0 ? used : (["s"] as CountdownUnit[]);
  }, [units]);
  const parts = remaining === null ? null : countdownParts(remaining, order);
  let start = 0;
  if (trim && parts) while (start < order.length - 1 && parts[order[start] as CountdownUnit] === 0) start++;
  const visible = order.slice(start);
  const last = visible[visible.length - 1];
  const urgent = urgentBelow > 0 && remaining !== null && remaining > 0 && remaining <= urgentBelow;
  const activeTone = urgent ? urgentTone : tone;
  const hasEnd = children !== undefined && children !== null && children !== false;
  // onComplete fires once per deadline.
  const completeRef = useLatestRef(onComplete);
  const firedFor = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!done || firedFor.current === deadline) return;
    firedFor.current = deadline;
    completeRef.current?.();
  }, [done, deadline, completeRef]);
  // Polite announcements only when the bucket changes after the first client render.
  let bucket: number | null = null;
  if (remaining !== null && announce !== "off") {
    if (done) bucket = -1;
    else if (announce === "minute") bucket = Math.ceil(remaining / UNIT_MS.m);
    else bucket = MILESTONES.filter((m) => remaining <= m.below).length;
  }
  const [seen, setSeen] = React.useState<{ deadline: number; bucket: number } | null>(null);
  const [message, setMessage] = React.useState("");
  if (bucket !== null && (seen === null || seen.bucket !== bucket || seen.deadline !== deadline)) {
    setSeen({ deadline, bucket });
    if (seen !== null && seen.deadline === deadline && remaining !== null) {
      if (bucket === -1) setMessage(endedLabel);
      else if (announce === "minute") {
        const coarse = order.filter((u) => u !== "s");
        const minuteUnits = coarse.length > 0 ? coarse : (["m"] as CountdownUnit[]);
        setMessage(`${label}: ${formatSpoken(countdownParts(remaining, minuteUnits), minuteUnits)}`);
      }
      else if (bucket > 0) setMessage(`${label}: ${MILESTONES[bucket - 1]?.text ?? ""}`);
    }
  }
  const spoken = parts === null ? "" : done ? (hasEnd ? "" : endedLabel) : formatSpoken(parts, visible);
  const long = { ...DEFAULT_LABELS, ...labels };
  const short = { ...DEFAULT_SHORT, ...shortLabels };
  const value = (u: CountdownUnit) => (parts === null ? null : parts[u]);
  const pulse =
    urgent && !reduced && last !== undefined ? (
      <motion.span
        key={now ?? 0}
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none absolute inset-0 block rounded-[inherit] border-2 border-(--pui-tone)")}
        initial={{ opacity: 0.55, scale: 1 }}
        animate={{ opacity: 0, scale: 1.14 }}
        transition={{ duration: 0.9, ease: easings.out }}
      />
    ) : null;
  let body: React.ReactNode;
  if (variant === "inline") {
    body = (
      <span className={cn(blockReset, "inline-flex items-baseline gap-1.5 font-semibold tabular-nums", inlineSize[size])}>
        {visible.map((u) => (
          <span key={u} className={cn(blockReset, "inline-flex items-baseline")} data-pui-countdown-unit={u}>
            <Digits value={value(u)} roll={roll} />
            <span className={cn(blockReset, "ms-px font-medium opacity-70")}>{short[u]}</span>
          </span>
        ))}
      </span>
    );
  } else if (variant === "plain") {
    body = (
      <span className={cn(blockReset, "flex items-start")}>
        {visible.map((u, i) => (
          <React.Fragment key={u}>
            {i > 0 ? (
              <motion.span
                aria-hidden="true"
                className={cn(blockReset, "px-[0.12em] leading-[1.15] font-light text-(--pui-tone-text)/45", plainSize[size])}
                animate={reduced || done ? { opacity: 1 } : { opacity: [1, 0.3, 1] }}
                transition={reduced || done ? { duration: 0 } : { duration: 1, ease: easings.inOut, repeat: Infinity }}
              >
                :
              </motion.span>
            ) : null}
            <span className={cn(blockReset, "flex flex-col items-center gap-1")} data-pui-countdown-unit={u}>
              <span
                className={cn(
                  blockReset,
                  "relative leading-[1.15] font-semibold tracking-tight tabular-nums text-(--pui-tone-text) transition-colors duration-(--pui-duration-base)",
                  plainSize[size],
                )}
              >
                <Digits value={value(u)} roll={roll} />
              </span>
              <span className={cn(blockReset, "font-medium tracking-[0.14em] text-pui-muted-foreground uppercase", labelSize[size])}>{long[u]}</span>
            </span>
          </React.Fragment>
        ))}
      </span>
    );
  } else {
    body = (
      // Equal columns sized by the widest label, so "Seconds" never pushes its tile off the grid.
      <span className={cn(blockReset, "grid auto-cols-fr grid-flow-col items-start", size === "sm" ? "gap-1.5" : size === "md" ? "gap-2.5" : "gap-3")}>
        {visible.map((u) => (
          <motion.span
            key={u}
            layout={reduced || !trim ? false : "position"}
            transition={springs.smooth}
            className={cn(blockReset, "flex flex-col items-center gap-1.5")}
            data-pui-countdown-unit={u}
          >
            <span
              className={cn(
                blockReset,
                "relative grid place-items-center rounded-pui-lg border border-(--pui-tone)/15 bg-pui-surface bg-linear-to-b from-(--pui-tone)/3 to-(--pui-tone)/9 leading-none font-semibold tabular-nums text-(--pui-tone-text) shadow-pui-xs transition-colors duration-(--pui-duration-base)",
                tileSize[size],
              )}
            >
              <span aria-hidden="true" className={cn(blockReset, "pointer-events-none absolute inset-x-0 top-1/2 block h-px bg-(--pui-tone)/8")} />
              <Digits value={value(u)} roll={roll} />
              {u === last ? pulse : null}
            </span>
            <span className={cn(blockReset, "font-medium tracking-[0.14em] text-pui-muted-foreground uppercase", labelSize[size])}>{long[u]}</span>
          </motion.span>
        ))}
      </span>
    );
  }
  const state = now === null ? "pending" : done ? "ended" : "running";
  const swap = reduced ? { duration: durations.fast } : springs.smooth;
  return (
    <div
      ref={ref}
      role="timer"
      aria-label={label}
      data-state={state}
      data-variant={variant}
      data-size={size}
      data-tone={activeTone}
      data-urgent={urgent ? "" : undefined}
      {...props}
      className={cn(
        blockReset,
        variant === "inline" ? "inline-flex align-baseline" : "flex flex-col",
        "items-center text-(--pui-tone-text)",
        toneClasses[activeTone],
        className,
      )}
    >
      <span className={cn(blockReset, "sr-only")}>{spoken}</span>
      <AnimatePresence initial={false} mode="popLayout">
        {done && hasEnd ? (
          <motion.div
            key="ended"
            className={cn(blockReset, variant === "inline" ? "inline-flex" : "flex flex-col items-center")}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={swap}
            data-pui-countdown-end=""
          >
            {children}
          </motion.div>
        ) : (
          <motion.div
            key="running"
            aria-hidden="true"
            className={cn(blockReset, variant === "inline" ? "inline-flex" : "flex")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, filter: "blur(6px)" }}
            transition={swap}
          >
            {body}
          </motion.div>
        )}
      </AnimatePresence>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </div>
  );
});
