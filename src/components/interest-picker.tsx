"use client";
import { animate, AnimatePresence, LayoutGroup, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, PlusIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface InterestOption {
  id: string;
  label: string;
  /** Leading emoji or icon. */
  icon?: React.ReactNode;
  /** Narrower topics that appear right after this one once it is picked. */
  related?: readonly InterestOption[];
}

export interface InterestPickerLabels {
  /** "{count}" is replaced. Default "Pick {count} more". */
  remaining: string;
  /** Shown once `min` is reached. Default "You're all set". */
  done: string;
  /** "{max}" is replaced. Default "You can pick up to {max}". */
  limit: string;
  /** "{count}" is replaced. Default "{count} selected". */
  selected: string;
  /** "{count}" and "{label}" are replaced. Default "{count} related to {label} added". */
  relatedAdded: string;
}

export interface InterestPickerProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue" | "onChange"> {
  options: readonly InterestOption[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (ids: string[]) => void;
  /** Picks needed before the goal line says you are done. 0 hides the goal. Default 3. */
  min?: number;
  /** Most picks allowed. Default Infinity. */
  max?: number;
  /** Accessible name of the chip group. Default "Interests". */
  label?: string;
  /** Show the goal line and its progress bar. Default true when `min` > 0. */
  showProgress?: boolean;
  /** Default "primary". */
  tone?: Tone;
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  labels?: Partial<InterestPickerLabels>;
}

const DEFAULT_LABELS: InterestPickerLabels = {
  remaining: "Pick {count} more",
  done: "You're all set",
  limit: "You can pick up to {max}",
  selected: "{count} selected",
  relatedAdded: "{count} related to {label} added",
};

const sizes = {
  sm: "h-8 gap-1.5 px-3 text-xs",
  md: "h-9 gap-1.5 px-3.5 text-sm",
  lg: "h-11 gap-2 px-4 text-base",
} as const;
const iconSizes = { sm: "size-3.5", md: "size-4", lg: "size-4.5" } as const;
const iconSlot = { sm: "[&_svg]:size-3.5", md: "[&_svg]:size-4", lg: "[&_svg]:size-4.5" } as const;

const EMPTY: readonly string[] = [];

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

interface Row {
  option: InterestOption;
  parent: InterestOption | null;
}

/** Topics in reading order, with each picked topic's related ones (and any already picked) right after it. */
function flatten(options: readonly InterestOption[], selected: ReadonlySet<string>): Row[] {
  const rows: Row[] = [];
  const seen = new Set<string>();
  for (const option of options) {
    if (seen.has(option.id)) continue;
    seen.add(option.id);
    rows.push({ option, parent: null });
    for (const child of option.related ?? []) {
      if (seen.has(child.id)) continue;
      if (selected.has(option.id) || selected.has(child.id)) {
        seen.add(child.id);
        rows.push({ option: child, parent: option });
      }
    }
  }
  return rows;
}

/** The chip whose center is nearest in the arrow's direction, for Up and Down across wrapped rows. */
function nearestVertical(chips: HTMLElement[], from: HTMLElement, down: boolean): HTMLElement | null {
  const a = from.getBoundingClientRect();
  const ax = a.left + a.width / 2;
  let best: HTMLElement | null = null;
  let bestScore = Infinity;
  for (const chip of chips) {
    if (chip === from) continue;
    const b = chip.getBoundingClientRect();
    const dy = down ? b.top - a.bottom : a.top - b.bottom;
    if (dy < -a.height / 2) continue;
    const score = Math.max(0, dy) * 4 + Math.abs(b.left + b.width / 2 - ax);
    if (score < bestScore) {
      bestScore = score;
      best = chip;
    }
  }
  return best;
}

/**
 * Onboarding topic picker. Chips spring into a filled, checked state when picked, and picking a broad
 * topic grows its narrower ones right next to it, so people find the specific things they care about
 * without scrolling a long checklist. A goal line counts down to the minimum and turns into a check;
 * past the maximum, chips explain the limit instead of silently ignoring presses. It is one tab stop:
 * arrow keys move between chips (Up and Down follow the wrapped rows) and Space or Enter toggles.
 */
export const InterestPicker = React.forwardRef<HTMLDivElement, InterestPickerProps>(function InterestPicker(
  {
    options,
    value: valueProp,
    defaultValue = EMPTY,
    onValueChange,
    min = 3,
    max = Infinity,
    label = "Interests",
    showProgress,
    tone = "primary",
    size = "md",
    labels,
    className,
    ...props
  },
  ref,
) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = usePrefersReducedMotion();
  const uid = React.useId();
  const [value, setValue] = useControllableState<readonly string[]>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((ids: readonly string[]) => void) | undefined,
    name: "value",
  });
  const selected = React.useMemo(() => new Set(value), [value]);
  const rows = flatten(options, selected);
  const [focusId, setFocusId] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");
  // Briefly swaps the goal line for the limit note after a press past `max`.
  const [limitNote, setLimitNote] = React.useState(false);
  const noteTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(noteTimer.current), []);
  const groupRef = React.useRef<HTMLDivElement>(null);
  const count = value.length;
  const atMax = count >= max;
  const goal = Math.max(0, min);
  const withProgress = showProgress ?? goal > 0;
  const tabStop = rows.some((r) => r.option.id === focusId) ? focusId : (rows[0]?.option.id ?? null);

  const toggle = (row: Row, chip: HTMLElement) => {
    const { option } = row;
    const on = selected.has(option.id);
    if (!on && atMax) {
      // A short shake says "no" where the press happened; the status explains why.
      if (!reduced) animate(chip, { x: [0, -5, 5, -3, 0] }, { duration: 0.32, ease: easings.out });
      setLimitNote(true);
      clearTimeout(noteTimer.current);
      noteTimer.current = setTimeout(() => setLimitNote(false), 2400);
      setMessage((prev) => {
        const next = fill(text.limit, { max });
        return prev === next ? `${next}\u00a0` : next;
      });
      return;
    }
    const next = on ? value.filter((id) => id !== option.id) : [...value, option.id];
    setValue(next);
    const left = Math.max(0, goal - next.length);
    const progress = goal > 0 ? (left > 0 ? fill(text.remaining, { count: left }) : text.done) : fill(text.selected, { count: next.length });
    const newRelated = !on ? (option.related ?? []).filter((c) => !rows.some((r) => r.option.id === c.id)).length : 0;
    const related = newRelated > 0 ? ` ${fill(text.relatedAdded, { count: newRelated, label: option.label })}.` : "";
    setMessage(`${option.label} ${on ? "removed" : "added"}. ${progress}.${related}`);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const target = event.currentTarget;
    const chips = Array.from(groupRef.current?.querySelectorAll<HTMLElement>("[data-pui-interest-chip]") ?? []);
    const index = chips.indexOf(target);
    if (index === -1) return;
    let next: HTMLElement | null | undefined = null;
    switch (event.key) {
      case "ArrowRight":
        next = chips[(index + 1) % chips.length];
        break;
      case "ArrowLeft":
        next = chips[(index - 1 + chips.length) % chips.length];
        break;
      case "ArrowDown":
        next = nearestVertical(chips, target, true);
        break;
      case "ArrowUp":
        next = nearestVertical(chips, target, false);
        break;
      case "Home":
        next = chips[0];
        break;
      case "End":
        next = chips[chips.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    if (next) {
      setFocusId(next.dataset.id ?? null);
      next.focus();
    }
  };

  const ratio = goal > 0 ? Math.min(1, count / goal) : Number.isFinite(max) && max > 0 ? Math.min(1, count / max) : 0;
  const left = Math.max(0, goal - count);
  const reachedGoal = goal > 0 && left === 0;
  const goalText = goal === 0 ? fill(text.selected, { count }) : left > 0 ? fill(text.remaining, { count: left }) : text.done;
  const chipTransition = reduced ? { duration: durations.fast } : springs.snappy;

  return (
    <div
      ref={ref}
      data-state={reachedGoal ? "complete" : "picking"}
      data-tone={tone}
      data-size={size}
      {...props}
      className={cn(blockReset, "flex w-full flex-col gap-4", toneClasses[tone], className)}
    >
      <LayoutGroup id={uid}>
        <div
          ref={groupRef}
          role="group"
          aria-label={label}
          aria-describedby={withProgress ? `${uid}-goal` : undefined}
          className={cn(blockReset, "relative flex flex-wrap gap-2")}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((row) => {
              const { option, parent } = row;
              const on = selected.has(option.id);
              const blocked = !on && atMax;
              const order = parent ? Math.max(0, (parent.related ?? []).findIndex((c) => c.id === option.id)) : 0;
              return (
                <motion.button
                  key={option.id}
                  layout={reduced ? false : "position"}
                  type="button"
                  data-pui-interest-chip=""
                  data-id={option.id}
                  data-state={on ? "on" : "off"}
                  data-related={parent ? "" : undefined}
                  aria-pressed={on}
                  aria-disabled={blocked || undefined}
                  tabIndex={option.id === tabStop ? 0 : -1}
                  onFocus={() => setFocusId(option.id)}
                  onClick={(event) => toggle(row, event.currentTarget)}
                  onKeyDown={onKeyDown}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, transition: { duration: durations.fast, ease: easings.inQuint } }}
                  whileTap={reduced || blocked ? undefined : { scale: 0.94 }}
                  transition={parent && !reduced ? { ...springs.snappy, delay: order * 0.04 } : chipTransition}
                  className={cn(
                    controlReset,
                    focusRing,
                    "relative inline-flex shrink-0 cursor-pointer items-center rounded-pui-full font-medium whitespace-nowrap select-none",
                    "transition-[background-color,border-color,color,box-shadow,opacity] duration-(--pui-duration-base)",
                    sizes[size],
                    on
                      ? "border border-transparent bg-(--pui-tone) text-(--pui-tone-fg) shadow-[inset_0_1px_0_var(--pui-solid-highlight),0_4px_12px_-4px_color-mix(in_oklab,var(--pui-tone)_55%,transparent)]"
                      : parent
                        ? "border border-dashed border-(--pui-tone)/45 bg-(--pui-tone)/6 text-(--pui-tone-text) hover:bg-(--pui-tone)/12"
                        : "border border-pui-border bg-pui-surface text-pui-surface-foreground hover:border-(--pui-tone)/50 hover:bg-(--pui-tone)/6",
                    blocked && "cursor-not-allowed opacity-45 hover:border-pui-border hover:bg-pui-surface",
                  )}
                >
                  {option.icon ? (
                    <span aria-hidden="true" className={cn(blockReset, "flex items-center leading-none", iconSlot[size])}>
                      {option.icon}
                    </span>
                  ) : null}
                  <span className={cn(blockReset)}>{option.label}</span>
                  <span aria-hidden="true" className={cn(blockReset, "relative -me-1 flex items-center justify-center", iconSizes[size])}>
                    <AnimatePresence initial={false} mode="popLayout">
                      <motion.span
                        key={on ? "on" : "off"}
                        className={cn(blockReset, "flex")}
                        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: on ? -45 : 45 }}
                        animate={{ opacity: on ? 1 : 0.55, scale: 1, rotate: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                        transition={reduced ? { duration: durations.fast } : springs.bouncy}
                      >
                        {on ? <CheckIcon className={iconSizes[size]} /> : <PlusIcon className={iconSizes[size]} />}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      </LayoutGroup>
      {withProgress ? (
        <div className={cn(blockReset, "flex items-center gap-3")}>
          {/* Stable text for aria-describedby; the animated copy beside it is visual only. */}
          <span id={`${uid}-goal`} className={cn(blockReset, "sr-only")}>
            {goalText}
          </span>
          <span
            aria-hidden="true"
            className={cn(blockReset, "relative h-1.5 w-28 shrink-0 overflow-hidden rounded-full bg-pui-muted")}
          >
            <motion.span
              className={cn(blockReset, "absolute inset-y-0 left-0 w-full origin-left rounded-full bg-(--pui-tone)")}
              initial={false}
              animate={{ scaleX: ratio }}
              style={{ scaleX: ratio }}
              transition={reduced ? { duration: 0 } : springs.smooth}
            />
          </span>
          <span aria-hidden="true" className={cn(blockReset, "relative flex h-5 min-w-0 items-center overflow-hidden text-sm")}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={limitNote && atMax ? "limit" : goal === 0 ? `count-${count}` : reachedGoal ? "done" : `left-${left}`}
                className={cn(
                  blockReset,
                  "inline-flex items-center gap-1.5 whitespace-nowrap",
                  limitNote && atMax ? "font-medium text-pui-warning-text" : reachedGoal ? "font-medium text-(--pui-tone-text)" : "text-pui-muted-foreground",
                )}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={reduced ? { duration: durations.fast } : springs.smooth}
              >
                {!reachedGoal || (limitNote && atMax) ? null : (
                  <span className={cn(blockReset, "grid size-4 place-items-center rounded-full bg-(--pui-tone) text-(--pui-tone-fg)")}>
                    <CheckIcon className="size-3" />
                  </span>
                )}
                {limitNote && atMax ? fill(text.limit, { max }) : goalText}
              </motion.span>
            </AnimatePresence>
          </span>
          {Number.isFinite(max) ? (
            <span className={cn(blockReset, "ms-auto shrink-0 text-xs tabular-nums", atMax ? "font-medium text-pui-warning-text" : "text-pui-muted-foreground")}>
              {`${count} / ${max}`}
            </span>
          ) : null}
        </div>
      ) : null}
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </div>
  );
});
