"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, MinusIcon, PlusIcon, SparklesIcon, XIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
/** A price band. Seats point at it through `tier`. */
export interface SeatTier {
  id: string;
  label: string;
  price: number;
  /** Any CSS color. Default: the chart palette in order (--pui-chart-1, -2, ...). */
  color?: string;
}
export interface Seat {
  /** Unique across the map; also the value. */
  id: string;
  /** Shown in names and chips. Default: its position in the row, counting seats only (1, 2, ...). */
  label?: string;
  /** SeatTier id. Default: the first tier. */
  tier?: string;
  /** Sold or held: focusable and announced, but cannot be picked. */
  taken?: boolean;
  /** Wheelchair or companion seat; gets a marker and says so in its name. */
  accessible?: boolean;
}
export interface SeatRow {
  /** Row name ("A", "AA", "12"). */
  label: string;
  /** Left to right as seen from the seats. null is an aisle gap one seat wide. */
  seats: readonly (Seat | null)[];
}
export interface SeatPickerProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Front row first (closest to the stage). */
  rows: readonly SeatRow[];
  tiers?: readonly SeatTier[];
  /** Picked seat ids, in the order they were picked. */
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (ids: string[]) => void;
  /** Most seats one order can hold. Default 8. */
  max?: number;
  /** Shows a ticket count stepper and a "Best seats" button that picks seats together. Default true. */
  bestAvailable?: boolean;
  /** Tickets for "Best seats". */
  quantity?: number;
  /** Default 2. */
  defaultQuantity?: number;
  onQuantityChange?: (quantity: number) => void;
  /** Text under the stage arc. Default "Stage". */
  frontLabel?: string;
  /** ISO 4217 code. Default "USD". */
  currency?: string;
  /** Default "en-US". */
  locale?: string;
  /** Adds a checkout button to the summary. */
  onCheckout?: (ids: string[]) => void;
  /** Default "Continue". */
  checkoutLabel?: string;
  /** Seat size in px (touch targets stay at least 24px). Default 28. */
  seatSize?: number;
  /** Accessible name of the map. Default "Seat map". */
  label?: string;
  /** Selection color. Default "primary". */
  tone?: Tone;
}
interface Cell {
  seat: Seat;
  row: number;
  col: number;
  /** Seat number within the row. */
  num: string;
  /** Row plus number, e.g. "C7". */
  name: string;
  tier: SeatTier | undefined;
}
const seatsOnly = (row: SeatRow) => row.seats.filter((s): s is Seat => s !== null);
const tierColor = (tiers: readonly SeatTier[], tier: SeatTier | undefined) =>
  tier?.color ?? `var(--pui-chart-${(Math.max(0, tiers.indexOf(tier as SeatTier)) % 8) + 1})`;
/**
 * Finds `count` free seats side by side (no aisle between them) with the best view: rows about a
 * third of the way back score best, then windows closest to the row's center. Returns the ids
 * left to right, or null when no row has that many together.
 */
export function findBestSeats(
  rows: readonly SeatRow[],
  count: number,
  options: { exclude?: readonly string[]; tier?: string | null; defaultTier?: string } = {},
): string[] | null {
  if (count < 1) return [];
  const exclude = new Set(options.exclude ?? []);
  const ideal = (rows.length - 1) * 0.35;
  let best: { ids: string[]; score: number } | null = null;
  rows.forEach((row, r) => {
    const mid = (row.seats.length - 1) / 2;
    let run: { seat: Seat; col: number }[] = [];
    const flush = () => {
      for (let i = 0; i + count <= run.length; i++) {
        const window = run.slice(i, i + count);
        const center = ((window[0]?.col ?? 0) + (window[window.length - 1]?.col ?? 0)) / 2;
        const score = Math.abs(r - ideal) + (Math.abs(center - mid) / Math.max(1, row.seats.length)) * 4;
        if (!best || score < best.score - 1e-9) best = { ids: window.map((w) => w.seat.id), score };
      }
      run = [];
    };
    row.seats.forEach((seat, col) => {
      const tierOk = !options.tier || (seat?.tier ?? options.defaultTier) === options.tier;
      if (seat && !seat.taken && !exclude.has(seat.id) && tierOk) run.push({ seat, col });
      else flush();
    });
    flush();
  });
  return (best as { ids: string[] } | null)?.ids ?? null;
}
function AccessibleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={cn(blockReset, "block", className)}>
      <circle cx="12" cy="4" r="1.6" fill="currentColor" stroke="none" />
      <path d="M12 7v6h5l2 5" />
      <path d="M9 10.5a5.5 5.5 0 1 0 7.2 7.5" />
    </svg>
  );
}
/**
 * Seat map for events, cinemas and flights. Seats are a keyboard grid (arrows follow the visual
 * layout across rows of different lengths), carry their row, number, tier, price and access in
 * their names, and the legend doubles as a tier filter. "Best seats" picks the requested number
 * together with the best view, a detail line describes the seat under the pointer or focus, and a
 * sticky summary lists the picks as removable chips with the running total.
 */
export const SeatPicker = React.forwardRef<HTMLDivElement, SeatPickerProps>(function SeatPicker(
  {
    rows,
    tiers = [],
    value: valueProp,
    defaultValue = [],
    onValueChange,
    max = 8,
    bestAvailable = true,
    quantity: quantityProp,
    defaultQuantity = 2,
    onQuantityChange,
    frontLabel = "Stage",
    currency = "USD",
    locale = "en-US",
    onCheckout,
    checkoutLabel = "Continue",
    seatSize = 28,
    label = "Seat map",
    tone = "primary",
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useControllableState<readonly string[]>({
    value: valueProp,
    defaultValue,
    onChange: (ids) => onValueChange?.([...ids]),
    name: "value",
  });
  const [quantity, setQuantity] = useControllableState<number>({ value: quantityProp, defaultValue: defaultQuantity, onChange: onQuantityChange, name: "quantity" });
  const [tierFilter, setTierFilter] = React.useState<string | null>(null);
  const [inspect, setInspect] = React.useState<string | null>(null);
  const [active, setActive] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");
  const [burst, setBurst] = React.useState<readonly string[]>([]);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const uid = React.useId();
  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2, minimumFractionDigits: 0 }), [locale, currency]);
  const defaultTier = tiers[0]?.id;
  const cells = React.useMemo(() => {
    const map = new Map<string, Cell>();
    rows.forEach((row, r) => {
      let n = 0;
      row.seats.forEach((seat, col) => {
        if (!seat) return;
        n += 1;
        const tier = tiers.find((t) => t.id === (seat.tier ?? defaultTier));
        const num = seat.label ?? String(n);
        map.set(seat.id, { seat, row: r, col, tier, num, name: `${row.label}${num}` });
      });
    });
    return map;
  }, [rows, tiers, defaultTier]);
  const picked = value.filter((id) => cells.has(id));
  const pickedSet = new Set(picked);
  const full = picked.length >= max;
  const total = picked.reduce((sum, id) => sum + (cells.get(id)?.tier?.price ?? 0), 0);
  const firstFree = [...cells.values()].find((c) => !c.seat.taken)?.seat.id ?? null;
  const tabStop = (active && cells.has(active) ? active : null) ?? picked[0] ?? firstFree;
  const describe = (c: Cell) =>
    [`Row ${rows[c.row]?.label ?? ""}, seat ${c.num}`, c.tier?.label, c.tier ? money.format(c.tier.price) : null, c.seat.accessible ? "wheelchair accessible" : null]
      .filter(Boolean)
      .join(", ");
  const toggle = (c: Cell) => {
    if (c.seat.taken) {
      setMessage(`${c.name} is taken`);
      return;
    }
    if (pickedSet.has(c.seat.id)) {
      setValue((prev) => prev.filter((id) => id !== c.seat.id));
      setMessage(`${c.name} removed. ${picked.length - 1} of ${max} seats picked`);
      return;
    }
    if (full) {
      setMessage(`You can pick up to ${max} seats. Remove one first.`);
      return;
    }
    setValue((prev) => [...prev, c.seat.id]);
    setBurst([c.seat.id]);
    setMessage(`${c.name} added, ${c.tier ? money.format(c.tier.price) : ""}. ${picked.length + 1} of ${max} seats picked`);
  };
  const pickBest = () => {
    const ids = findBestSeats(rows, Math.min(quantity, max), { tier: tierFilter, defaultTier });
    if (!ids) {
      setMessage(`No ${quantity} seats together${tierFilter ? " in this tier" : ""}. Try fewer or pick seats one by one.`);
      return;
    }
    setValue(ids);
    setBurst(ids);
    const first = cells.get(ids[0] ?? "");
    const last = cells.get(ids[ids.length - 1] ?? "");
    const sum = ids.reduce((s, id) => s + (cells.get(id)?.tier?.price ?? 0), 0);
    setMessage(`Best available: ${first?.name ?? ""}${ids.length > 1 ? ` to ${last?.name ?? ""}` : ""}, total ${money.format(sum)}`);
    setActive(ids[0] ?? null);
  };
  const focusSeat = (id: string) => {
    setActive(id);
    const buttons = gridRef.current?.querySelectorAll<HTMLButtonElement>("button[data-seat]") ?? [];
    for (const button of buttons) if (button.dataset.seat === id) button.focus();
  };
  const onSeatKey = (event: React.KeyboardEvent<HTMLButtonElement>, c: Cell) => {
    const row = rows[c.row];
    if (!row) return;
    const offset = (r: SeatRow, col: number) => col - (r.seats.length - 1) / 2;
    let target: Seat | null | undefined = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const dir = event.key === "ArrowRight" ? 1 : -1;
      for (let k = c.col + dir; k >= 0 && k < row.seats.length && !target; k += dir) target = row.seats[k];
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const next = rows[c.row + (event.key === "ArrowDown" ? 1 : -1)];
      if (next) {
        const x = offset(row, c.col);
        let bestD = Infinity;
        next.seats.forEach((s, k) => {
          const d = Math.abs(offset(next, k) - x);
          if (s && d < bestD) {
            bestD = d;
            target = s;
          }
        });
      }
    } else if (event.key === "Home") target = seatsOnly(row)[0];
    else if (event.key === "End") target = seatsOnly(row).at(-1);
    else return;
    event.preventDefault();
    if (target) focusSeat(target.id);
  };
  const changeQuantity = (n: number) => setQuantity(Math.min(max, Math.max(1, n)));
  const inspected = inspect ? cells.get(inspect) : undefined;
  const pop = reduced ? { duration: 0 } : springs.bouncy;
  return (
    <div
      ref={ref}
      data-tone={tone}
      {...props}
      className={cn(blockReset, "flex w-full min-w-0 flex-col gap-4 text-pui-foreground", toneClasses[tone], className)}
      style={{ ["--pui-seat-size" as string]: `${Math.max(24, seatSize)}px`, ...style }}
    >
      {tiers.length > 0 || bestAvailable ? (
        <div className={cn(blockReset, "flex flex-wrap items-center justify-between gap-3")}>
          {tiers.length > 0 ? (
            <div role="group" aria-label="Price tiers" className={cn(blockReset, "flex flex-wrap items-center gap-1.5")}>
              {tiers.map((t) => {
                const on = tierFilter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setTierFilter(on ? null : t.id);
                      setMessage(on ? "Showing all tiers" : `Highlighting ${t.label} seats, ${money.format(t.price)}`);
                    }}
                    style={{ ["--pui-seat" as string]: tierColor(tiers, t) }}
                    className={cn(
                      controlReset,
                      focusRing,
                      "inline-flex h-8 cursor-pointer items-center gap-2 rounded-pui-full border px-3 text-xs font-medium transition-colors duration-(--pui-duration-fast)",
                      on ? "border-(--pui-seat) bg-(--pui-seat)/14" : "border-pui-border hover:bg-pui-muted/70",
                    )}
                  >
                    <span aria-hidden="true" className={cn(blockReset, "block size-2.5 rounded-[3px] bg-(--pui-seat)")} />
                    {t.label}
                    <span className={cn(blockReset, "text-pui-muted-foreground tabular-nums")}>{money.format(t.price)}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span className={blockReset} />
          )}
          {bestAvailable ? (
            <div className={cn(blockReset, "flex items-center gap-2")}>
              <div role="group" aria-label="Tickets" className={cn(blockReset, "inline-flex h-8 items-center rounded-pui-full border border-pui-border")}>
                <button
                  type="button"
                  aria-label="Fewer tickets"
                  disabled={quantity <= 1}
                  onClick={() => changeQuantity(quantity - 1)}
                  className={cn(controlReset, focusRing, "grid size-8 cursor-pointer place-items-center rounded-full hover:bg-pui-muted disabled:cursor-default disabled:opacity-40")}
                >
                  <MinusIcon className={cn(blockReset, "size-3.5")} />
                </button>
                <span className={cn(blockReset, "min-w-[4.5rem] text-center text-xs font-medium tabular-nums")} aria-live="polite">
                  {quantity} {quantity === 1 ? "ticket" : "tickets"}
                </span>
                <button
                  type="button"
                  aria-label="More tickets"
                  disabled={quantity >= max}
                  onClick={() => changeQuantity(quantity + 1)}
                  className={cn(controlReset, focusRing, "grid size-8 cursor-pointer place-items-center rounded-full hover:bg-pui-muted disabled:cursor-default disabled:opacity-40")}
                >
                  <PlusIcon className={cn(blockReset, "size-3.5")} />
                </button>
              </div>
              <button
                type="button"
                onClick={pickBest}
                className={cn(
                  controlReset,
                  focusRing,
                  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-full bg-(--pui-tone)/12 px-3 text-xs font-medium text-(--pui-tone-text) transition-colors duration-(--pui-duration-fast) hover:bg-(--pui-tone)/18",
                )}
              >
                <SparklesIcon className={cn(blockReset, "size-3.5")} />
                Best seats
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <div className={cn(blockReset, "-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]")}>
        <div className={cn(blockReset, "mx-auto flex w-max min-w-full flex-col items-center gap-[calc(var(--pui-seat-size)*0.22)]")}>
          <div aria-hidden="true" className={cn(blockReset, "relative mb-3 w-[min(100%,36rem)] min-w-48")}>
            <svg viewBox="0 0 100 16" preserveAspectRatio="none" className={cn(blockReset, "block h-6 w-full overflow-visible")}>
              <defs>
                <linearGradient id={`${uid}-glow`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--pui-tone)" stopOpacity="0.28" />
                  <stop offset="1" stopColor="var(--pui-tone)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 14 Q50 -4 98 14 L98 16 L2 16 Z" fill={`url(#${uid}-glow)`} />
              <path d="M2 14 Q50 -4 98 14" fill="none" stroke="var(--pui-tone)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
            </svg>
            <span className={cn(blockReset, "block text-center text-[11px] font-medium tracking-[0.2em] text-pui-muted-foreground uppercase")}>{frontLabel}</span>
          </div>
          <div
            ref={gridRef}
            role="grid"
            aria-label={label}
            aria-multiselectable="true"
            aria-describedby={`${uid}-hint`}
            className={cn(blockReset, "flex flex-col gap-[calc(var(--pui-seat-size)*0.22)]")}
            onPointerLeave={() => setInspect(null)}
          >
            {rows.map((row, r) => (
              <div key={`${row.label}-${r}`} role="row" className={cn(blockReset, "flex items-center justify-center gap-[calc(var(--pui-seat-size)*0.2)]")}>
                <span role="rowheader" className={cn(blockReset, "w-6 shrink-0 text-right text-[11px] font-medium text-pui-muted-foreground tabular-nums")}>
                  {row.label}
                </span>
                {row.seats.map((seat, col) => {
                  if (!seat) return <span key={`gap-${col}`} aria-hidden="true" className={cn(blockReset, "block size-(--pui-seat-size) shrink-0")} />;
                  const c = cells.get(seat.id);
                  if (!c) return null;
                  const on = pickedSet.has(seat.id);
                  const dimTier = tierFilter !== null && (seat.tier ?? defaultTier) !== tierFilter;
                  const blocked = !on && !seat.taken && full;
                  return (
                    <span key={seat.id} role="gridcell" className={cn(blockReset, "block shrink-0")}>
                      <motion.button
                        type="button"
                        data-seat={seat.id}
                        data-state={seat.taken ? "taken" : on ? "picked" : "free"}
                        aria-pressed={on}
                        aria-disabled={seat.taken || blocked || undefined}
                        aria-label={`${describe(c)}${seat.taken ? ", taken" : ""}`}
                        tabIndex={seat.id === tabStop ? 0 : -1}
                        onClick={() => toggle(c)}
                        onKeyDown={(e) => onSeatKey(e, c)}
                        onFocus={() => {
                          setActive(seat.id);
                          setInspect(seat.id);
                        }}
                        onPointerEnter={() => setInspect(seat.id)}
                        whileTap={reduced || seat.taken ? undefined : { scale: 0.86 }}
                        transition={springs.press}
                        style={{ ["--pui-seat" as string]: tierColor(tiers, c.tier) }}
                        className={cn(
                          controlReset,
                          focusRing,
                          "relative grid size-(--pui-seat-size) cursor-pointer place-items-center rounded-[34%_34%_22%_22%] border text-[10px] font-semibold transition-[background-color,border-color,opacity,color] duration-(--pui-duration-fast)",
                          seat.taken
                            ? "cursor-not-allowed border-transparent bg-pui-muted text-pui-muted-foreground/60"
                            : on
                              ? "border-transparent bg-(--pui-tone) text-(--pui-tone-fg) shadow-pui-sm"
                              : "border-(--pui-seat)/70 bg-(--pui-seat)/16 text-pui-foreground shadow-[inset_0_-3px_0_color-mix(in_oklab,var(--pui-seat)_30%,transparent)] hover:bg-(--pui-seat)/32",
                          (dimTier || blocked) && !on && "opacity-35",
                        )}
                      >
                        {on ? (
                          <motion.span
                            initial={reduced ? false : { scale: 0.3, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={reduced ? pop : { ...pop, delay: Math.max(0, burst.indexOf(seat.id)) * 0.06 }}
                            className={cn(blockReset, "grid place-items-center")}
                          >
                            <CheckIcon className={cn(blockReset, "size-[55%] min-h-3 min-w-3")} strokeWidth={3} />
                          </motion.span>
                        ) : seat.taken ? (
                          <XIcon className={cn(blockReset, "size-[45%]")} />
                        ) : seat.accessible ? (
                          <AccessibleMark className="size-[62%] text-(--pui-seat)" />
                        ) : null}
                      </motion.button>
                    </span>
                  );
                })}
                <span aria-hidden="true" className={cn(blockReset, "w-6 shrink-0 text-left text-[11px] font-medium text-pui-muted-foreground tabular-nums")}>
                  {row.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p id={`${uid}-hint`} className={cn(blockReset, "flex min-h-5 flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-pui-muted-foreground")}>
        {inspected ? (
          <span className={cn(blockReset, "font-medium text-pui-foreground")} data-pui-seat-detail="">
            {describe(inspected)}
            {inspected.seat.taken ? " · taken" : ""}
          </span>
        ) : (
          <>
            <span className={cn(blockReset, "inline-flex items-center gap-1.5")}>
              <span aria-hidden="true" className={cn(blockReset, "block size-2.5 rounded-[3px] bg-(--pui-tone)")} />
              Your pick
            </span>
            <span className={cn(blockReset, "inline-flex items-center gap-1.5")}>
              <span aria-hidden="true" className={cn(blockReset, "block size-2.5 rounded-[3px] bg-pui-muted ring-1 ring-pui-border")} />
              Taken
            </span>
            <span className={cn(blockReset, "inline-flex items-center gap-1")}>
              <AccessibleMark className="size-3.5" />
              Accessible
            </span>
            <span className={cn(blockReset, "hidden sm:inline")}>Arrow keys move between seats</span>
          </>
        )}
      </p>
      <div className={cn(blockReset, "flex flex-wrap items-center gap-3 rounded-pui-lg border border-pui-border bg-pui-muted/40 p-3")}>
        <ul aria-label="Picked seats" className={cn(listReset, "flex min-h-8 min-w-0 flex-1 flex-wrap items-center gap-1.5")}>
          <AnimatePresence initial={false} mode="popLayout">
            {picked.length === 0 ? (
              <motion.li key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn(blockReset, "text-sm text-pui-muted-foreground")}>
                No seats yet. Pick on the map{bestAvailable ? " or use Best seats" : ""}.
              </motion.li>
            ) : (
              picked.map((id) => {
                const c = cells.get(id);
                if (!c) return null;
                return (
                  <motion.li
                    key={id}
                    layout={!reduced}
                    initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.8 }}
                    transition={reduced ? { duration: 0 } : springs.snappy}
                    style={{ ["--pui-seat" as string]: tierColor(tiers, c.tier) }}
                    className={cn(blockReset, "inline-flex h-8 items-center gap-1.5 rounded-pui-full border border-pui-border bg-pui-surface py-0 pr-1 pl-2.5 text-xs font-medium")}
                  >
                    <span aria-hidden="true" className={cn(blockReset, "block size-2 rounded-full bg-(--pui-seat)")} />
                    {c.name}
                    {c.tier ? <span className={cn(blockReset, "text-pui-muted-foreground tabular-nums")}>{money.format(c.tier.price)}</span> : null}
                    <button
                      type="button"
                      aria-label={`Remove ${c.name}`}
                      onClick={() => toggle(c)}
                      className={cn(controlReset, focusRing, "grid size-6 cursor-pointer place-items-center rounded-full text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
                    >
                      <XIcon className={cn(blockReset, "size-3")} />
                    </button>
                  </motion.li>
                );
              })
            )}
          </AnimatePresence>
        </ul>
        <div className={cn(blockReset, "ml-auto flex items-center gap-3")}>
          <div className={cn(blockReset, "flex flex-col items-end leading-tight")}>
            <span className={cn(blockReset, "text-[11px] text-pui-muted-foreground tabular-nums")}>
              {picked.length} of {max} seats
            </span>
            <span className={cn(blockReset, "text-base font-semibold tabular-nums")} data-pui-seat-total="">
              {money.format(total)}
            </span>
          </div>
          {onCheckout ? (
            <button
              type="button"
              disabled={picked.length === 0}
              onClick={() => onCheckout([...picked])}
              className={cn(
                controlReset,
                focusRing,
                "inline-flex h-9 cursor-pointer items-center rounded-pui-full bg-(--pui-tone) px-4 text-sm font-medium text-(--pui-tone-fg) shadow-[inset_0_1px_0_var(--pui-solid-highlight),var(--pui-shadow-xs)] hover:bg-(--pui-tone)/90 disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              {checkoutLabel}
            </button>
          ) : null}
        </div>
      </div>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </div>
  );
});
