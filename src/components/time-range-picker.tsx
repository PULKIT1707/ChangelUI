"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useClickOutside } from "../hooks/use-click-outside";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, ClockIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface RelativeTimeRange {
  /** Expression such as "now-1h", "now/d", "7d" or "2026-11-01 09:00". */
  from: string;
  /** Default "now". */
  to: string;
}

export interface TimeRangePreset {
  label: string;
  from: string;
  to?: string;
}

export interface TimeRangePickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: RelativeTimeRange;
  /** Default { from: "now-1h", to: "now" }. */
  defaultValue?: RelativeTimeRange;
  onValueChange?: (range: RelativeTimeRange, resolved: { from: Date; to: Date }) => void;
  presets?: readonly TimeRangePreset[];
  /** The reference time. Pass it for deterministic rendering; defaults to the moment the panel opens. */
  now?: Date;
  /** Default "en-US". */
  locale?: string;
  /** Accessible name of the trigger. Default "Time range". */
  "aria-label"?: string;
  disabled?: boolean;
}

export const defaultTimeRangePresets: readonly TimeRangePreset[] = [
  { label: "Last 15 minutes", from: "now-15m" },
  { label: "Last 1 hour", from: "now-1h" },
  { label: "Last 6 hours", from: "now-6h" },
  { label: "Last 24 hours", from: "now-24h" },
  { label: "Last 7 days", from: "now-7d" },
  { label: "Last 30 days", from: "now-30d" },
  { label: "Today so far", from: "now/d" },
  { label: "Yesterday", from: "now-1d/d", to: "now/d" },
];

const unitMs: Record<string, number> = { s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5 };

function startOf(date: Date, unit: string): Date {
  const d = new Date(date);
  if (unit === "M") d.setDate(1);
  if (unit === "w") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  if (unit !== "h" && unit !== "m") d.setHours(0, 0, 0, 0);
  else if (unit === "h") d.setMinutes(0, 0, 0);
  else d.setSeconds(0, 0);
  return d;
}

/**
 * Resolves a time expression against `now`: "now", "now-15m", "now+2h", "7d" (same as now-7d),
 * "now/d" (start of today), "now-1d/d" (start of yesterday), or an absolute "YYYY-MM-DD[ HH:mm]".
 * Units: s, m, h, d, w, M (months), y.
 */
export function resolveTimeExpression(expression: string, now: Date): Date | null {
  const input = expression.trim();
  if (!input) return null;
  const abs = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?$/.exec(input);
  if (abs) {
    const d = new Date(Number(abs[1]), Number(abs[2]) - 1, Number(abs[3]), Number(abs[4] ?? 0), Number(abs[5] ?? 0));
    return Number.isNaN(d.getTime()) || d.getDate() !== Number(abs[3]) ? null : d;
  }
  const short = /^(\d+)\s*([smhdwMy])$/.exec(input);
  const rel = short ? null : /^now(?:\s*([+-])\s*(\d+)\s*([smhdwMy]))?(?:\/([mhdwMy]))?$/.exec(input);
  if (!short && !rel) return null;
  const sign = short ? "-" : rel![1];
  const amount = Number(short ? short[1] : (rel![2] ?? 0)) * (sign === "+" ? 1 : -1);
  const unit = short ? short[2] : rel![3];
  let d = new Date(now);
  if (unit === "M") d.setMonth(d.getMonth() + amount);
  else if (unit === "y") d.setFullYear(d.getFullYear() + amount);
  else if (unit) d = new Date(d.getTime() + amount * (unitMs[unit] ?? 0));
  const round = rel?.[4];
  return round ? (round === "y" ? new Date(d.getFullYear(), 0, 1) : startOf(d, round)) : d;
}

function rangeText(range: RelativeTimeRange, presets: readonly TimeRangePreset[]): string {
  const preset = presets.find((p) => p.from === range.from && (p.to ?? "now") === range.to);
  if (preset) return preset.label;
  return `${range.from} → ${range.to}`;
}

/**
 * A dashboard time-range picker: one-click presets, typed expressions like "now-6h" or
 * "now-1d/d" that resolve to real dates as you type, and a short list of recently used ranges.
 */
export const TimeRangePicker = React.forwardRef<HTMLDivElement, TimeRangePickerProps>(function TimeRangePicker(
  {
    value: valueProp,
    defaultValue = { from: "now-1h", to: "now" },
    onValueChange,
    presets = defaultTimeRangePresets,
    now: nowProp,
    locale = "en-US",
    "aria-label": ariaLabel = "Time range",
    disabled,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultValue);
  const range = valueProp ?? inner;
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState(range);
  const [openedAt, setOpenedAt] = React.useState<Date | null>(null);
  const [recent, setRecent] = React.useState<RelativeTimeRange[]>([]);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const fromRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

  const close = (focus = true) => {
    setOpen(false);
    if (focus) triggerRef.current?.focus();
  };
  useClickOutside(rootRef, () => close(false), { enabled: open });

  const show = () => {
    setDraft(range);
    setOpenedAt(nowProp ?? new Date());
    setOpen(true);
  };
  React.useEffect(() => {
    if (!open) return;
    fromRef.current?.focus({ preventScroll: true });
    const root = rootRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    };
    root?.addEventListener("keydown", onKey);
    return () => root?.removeEventListener("keydown", onKey);
  }, [open]);
  const now = nowProp ?? openedAt ?? new Date(0);
  const fromDate = resolveTimeExpression(draft.from, now);
  const toDate = resolveTimeExpression(draft.to, now);
  const order = fromDate && toDate && fromDate >= toDate ? "From must be before To" : null;

  const apply = (next: RelativeTimeRange, remember: boolean) => {
    const f = resolveTimeExpression(next.from, now);
    const t = resolveTimeExpression(next.to, now);
    if (!f || !t || f >= t) return;
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next, { from: f, to: t });
    if (remember && !presets.some((p) => p.from === next.from && (p.to ?? "now") === next.to)) {
      setRecent((list) => [next, ...list.filter((r) => r.from !== next.from || r.to !== next.to)].slice(0, 3));
    }
    close();
  };

  const fmt = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
    [locale],
  );
  const panelId = `${id}-panel`;
  const label = rangeText(range, presets);
  const active = (r: RelativeTimeRange) => r.from === range.from && r.to === range.to;

  const field = (key: "from" | "to", title: string, resolved: Date | null, inputRef?: React.Ref<HTMLInputElement>) => {
    const fieldId = `${id}-${key}`;
    const bad = !resolved || (key === "from" && order);
    return (
      <div className={cn(blockReset, "flex flex-col gap-1")}>
        <label htmlFor={fieldId} className={cn(blockReset, "text-xs font-medium text-pui-muted-foreground")}>
          {title}
        </label>
        <input
          ref={inputRef}
          id={fieldId}
          value={draft[key]}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={bad ? true : undefined}
          aria-describedby={`${fieldId}-hint`}
          onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
          className={cn(
            controlReset,
            "h-9 w-full rounded-pui-md border bg-pui-background px-2.5 font-mono text-[13px] outline-hidden transition-[border-color,box-shadow] duration-(--pui-duration-base) focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
            bad ? "border-pui-danger" : "border-pui-input focus-visible:border-pui-ring",
          )}
        />
        <span id={`${fieldId}-hint`} className={cn(blockReset, "min-h-4 text-xs tabular-nums", bad ? "text-pui-danger-text" : "text-pui-muted-foreground")}>
          {!resolved ? "Try now-6h, now/d or 2026-11-01 09:00" : key === "from" && order ? order : fmt.format(resolved)}
        </span>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      {...props}
      data-state={open ? "open" : "closed"}
      className={cn(blockReset, "relative inline-block text-sm text-pui-foreground", className)}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={`${ariaLabel}: ${label}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-haspopup="dialog"
        onClick={() => (open ? close() : show())}
        className={cn(
          controlReset,
          focusRing,
          "inline-flex h-9 cursor-pointer items-center gap-2 rounded-pui-lg border border-pui-border bg-pui-surface px-3 font-medium shadow-pui-sm transition-colors hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <ClockIcon aria-hidden="true" className="size-4 text-pui-muted-foreground" />
        <span className={cn(blockReset, "whitespace-nowrap")}>{label}</span>
        <ChevronDownIcon aria-hidden="true" className={cn("size-4 text-pui-muted-foreground transition-transform duration-(--pui-duration-base)", open && "rotate-180")} />
      </button>
      <AnimatePresence onExitComplete={() => setOpenedAt(null)}>
        {open ? (
          <motion.div
            key="panel"
            id={panelId}
            role="dialog"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : -4, scale: reduced ? 1 : 0.98 }}
            transition={reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out }}
            className={cn(
              blockReset,
              "absolute top-full left-0 z-50 mt-2 grid w-[min(34rem,calc(100vw-2rem))] origin-top-left grid-cols-1 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface shadow-pui-lg sm:grid-cols-[1fr_13rem]",
            )}
          >
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                apply(draft, true);
              }}
              className={cn(blockReset, "flex flex-col gap-3 p-4")}
            >
              <p className={cn(blockReset, "m-0 text-xs font-semibold tracking-wide text-pui-muted-foreground uppercase")}>Custom range</p>
              {field("from", "From", fromDate, fromRef)}
              {field("to", "To", toDate)}
              <button
                type="submit"
                disabled={!fromDate || !toDate || Boolean(order)}
                className={cn(
                  controlReset,
                  focusRing,
                  "h-9 cursor-pointer rounded-pui-md bg-pui-primary px-3 font-medium text-pui-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50",
                )}
              >
                Apply range
              </button>
              {recent.length ? (
                <div className={cn(blockReset, "flex flex-col gap-1 border-t border-pui-border pt-3")}>
                  <p className={cn(blockReset, "m-0 text-xs font-medium text-pui-muted-foreground")}>Recently used</p>
                  <ul className={cn(listReset, "flex flex-col")}>
                    {recent.map((r) => (
                      <li key={`${r.from}|${r.to}`} className={blockReset}>
                        <button
                          type="button"
                          onClick={() => apply(r, true)}
                          className={cn(controlReset, focusRing, "w-full cursor-pointer truncate rounded-pui-sm px-1.5 py-1 text-left font-mono text-xs hover:bg-pui-muted")}
                        >
                          {r.from} → {r.to}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </form>
            <ul aria-label="Quick ranges" className={cn(listReset, "flex flex-col gap-0.5 border-t border-pui-border bg-pui-muted/50 p-2 sm:border-t-0 sm:border-l")}>
              {presets.map((p) => {
                const r = { from: p.from, to: p.to ?? "now" };
                const on = active(r);
                return (
                  <li key={p.label} className={blockReset}>
                    <button
                      type="button"
                      aria-current={on ? "true" : undefined}
                      onClick={() => apply(r, false)}
                      className={cn(
                        controlReset,
                        focusRing,
                        "flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-pui-md px-2.5 text-left transition-colors",
                        on ? "bg-pui-surface font-medium shadow-pui-sm" : "text-pui-muted-foreground hover:bg-pui-surface hover:text-pui-foreground",
                      )}
                    >
                      {p.label}
                      {on ? <CheckIcon aria-hidden="true" className="size-4 text-pui-primary" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
