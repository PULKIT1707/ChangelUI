"use client";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface TransferListItem {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}
export interface TransferListProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue"> {
  items: TransferListItem[];
  /** Values on the right ("chosen") side. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Column titles. Default ["Available", "Selected"]. */
  titles?: [string, string];
  /** Show a filter box above each list. Default true. */
  searchable?: boolean;
  /** List height in px. Default 240. */
  height?: number;
  disabled?: boolean;
}
type Side = 0 | 1;
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function DoubleChevron({ dir }: { dir: "left" | "right" }) {
  const Icon = dir === "right" ? ChevronRightIcon : ChevronLeftIcon;
  return (
    <span aria-hidden="true" className="inline-flex -space-x-2.5">
      <Icon className="size-4" />
      <Icon className="size-4" />
    </span>
  );
}
/**
 * Dual list for picking a subset from many: two filterable, keyboard-driven listboxes with live
 * counts, move-selected and move-all buttons, double-click or Enter to move, and items that hop
 * across with a shared-layout animation.
 */
export const TransferList = React.forwardRef<HTMLDivElement, TransferListProps>(function TransferList(
  {
    items,
    value,
    defaultValue,
    onValueChange,
    titles = ["Available", "Selected"],
    searchable = true,
    height = 240,
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [chosen, setChosen] = useControllableState<string[]>({ value, defaultValue: defaultValue ?? [], onChange: onValueChange });
  const chosenSet = React.useMemo(() => new Set(chosen), [chosen]);
  const [marked, setMarked] = React.useState<[Set<string>, Set<string>]>(() => [new Set(), new Set()]);
  const [query, setQuery] = React.useState<[string, string]>(["", ""]);
  const [active, setActive] = React.useState<[string | null, string | null]>([null, null]);
  const lists: [TransferListItem[], TransferListItem[]] = [
    items.filter((i) => !chosenSet.has(i.value)),
    items.filter((i) => chosenSet.has(i.value)),
  ];
  const visible = (side: Side) => {
    const q = fold(query[side].trim());
    return q ? lists[side].filter((i) => fold(`${i.label} ${i.description ?? ""}`).includes(q)) : lists[side];
  };
  const move = (from: Side, values: string[]) => {
    const movable = values.filter((v) => !items.find((i) => i.value === v)?.disabled);
    if (!movable.length) return;
    const set = new Set(movable);
    setChosen(from === 0 ? items.map((i) => i.value).filter((v) => chosenSet.has(v) || set.has(v)) : chosen.filter((v) => !set.has(v)));
    setMarked((m) => {
      const next: [Set<string>, Set<string>] = [new Set(m[0]), new Set(m[1])];
      for (const v of movable) next[from].delete(v);
      return next;
    });
  };
  const toggle = (side: Side, v: string) =>
    setMarked((m) => {
      const next: [Set<string>, Set<string>] = [new Set(m[0]), new Set(m[1])];
      if (next[side].has(v)) next[side].delete(v);
      else next[side].add(v);
      return next;
    });
  const markedIn = (side: Side) => visible(side).filter((i) => marked[side].has(i.value) && !i.disabled).map((i) => i.value);
  const onListKey = (side: Side, e: React.KeyboardEvent) => {
    const rows = visible(side);
    if (!rows.length) return;
    const idx = rows.findIndex((r) => r.value === active[side]);
    const go = (i: number) => {
      const row = rows[Math.max(0, Math.min(rows.length - 1, i))];
      if (!row) return;
      setActive((a) => (side === 0 ? [row.value, a[1]] : [a[0], row.value]));
      document.getElementById(`${id}-${side}-${row.value}`)?.scrollIntoView({ block: "nearest" });
    };
    if (e.key === "ArrowDown") go(idx + 1);
    else if (e.key === "ArrowUp") go(idx < 0 ? 0 : idx - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(rows.length - 1);
    else if (e.key === " " && active[side]) toggle(side, active[side]);
    else if (e.key === "Enter") {
      const m = markedIn(side);
      move(side, m.length ? m : active[side] ? [active[side]] : []);
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
      setMarked((mk) => {
        const next: [Set<string>, Set<string>] = [new Set(mk[0]), new Set(mk[1])];
        next[side] = new Set(rows.filter((r) => !r.disabled).map((r) => r.value));
        return next;
      });
    } else return;
    e.preventDefault();
  };
  const column = (side: Side) => {
    const rows = visible(side);
    const total = lists[side].length;
    const count = markedIn(side).length;
    const activeId = active[side] && rows.some((r) => r.value === active[side]) ? `${id}-${side}-${active[side]}` : undefined;
    return (
      <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface")}>
        <div className={cn(blockReset, "flex items-center justify-between gap-2 border-b border-pui-border px-3 py-2")}>
          <span id={`${id}-title-${side}`} className={cn(blockReset, "text-sm font-semibold text-pui-surface-foreground")}>
            {titles[side]}
          </span>
          <span className={cn(blockReset, "text-xs tabular-nums text-pui-muted-foreground")}>
            {count ? `${count}/` : ""}
            {total}
          </span>
        </div>
        {searchable ? (
          <label className={cn(blockReset, "flex items-center gap-2 border-b border-pui-border px-3")}>
            <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-pui-muted-foreground" />
            <input
              type="search"
              value={query[side]}
              disabled={disabled}
              aria-label={`Filter ${titles[side].toLowerCase()}`}
              placeholder="Filter"
              onChange={(e) => {
                const q = e.target.value;
                setQuery((cur) => (side === 0 ? [q, cur[1]] : [cur[0], q]));
              }}
              className={cn(controlReset, "h-9 w-full min-w-0 text-sm text-pui-foreground outline-hidden placeholder:text-pui-muted-foreground")}
            />
          </label>
        ) : null}
        <ul
          role="listbox"
          aria-multiselectable="true"
          aria-labelledby={`${id}-title-${side}`}
          aria-activedescendant={activeId}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => onListKey(side, e)}
          onFocus={() => {
            if (!active[side] && rows[0]) {
              const v = rows[0].value;
              setActive((a) => (side === 0 ? [v, a[1]] : [a[0], v]));
            }
          }}
          style={{ height }}
          className={cn(listReset, focusRing, "overflow-y-auto p-1 focus-visible:outline-offset-[-2px]")}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((row) => {
              const isMarked = marked[side].has(row.value);
              const isActive = `${id}-${side}-${row.value}` === activeId;
              return (
                <motion.li
                  key={row.value}
                  layout={reduced ? false : "position"}
                  layoutId={reduced ? undefined : `${id}-${row.value}`}
                  transition={springs.snappy}
                  id={`${id}-${side}-${row.value}`}
                  role="option"
                  aria-selected={isMarked}
                  aria-disabled={row.disabled || undefined}
                  onClick={() => {
                    if (disabled || row.disabled) return;
                    toggle(side, row.value);
                    setActive((a) => (side === 0 ? [row.value, a[1]] : [a[0], row.value]));
                  }}
                  onDoubleClick={() => !disabled && move(side, [row.value])}
                  className={cn(
                    blockReset,
                    "flex cursor-pointer select-none items-start gap-2.5 rounded-pui-md px-2 py-1.5 text-sm",
                    isMarked ? "bg-pui-primary/10 text-pui-foreground" : "text-pui-surface-foreground hover:bg-pui-muted/60",
                    isActive && "ring-2 ring-inset ring-pui-ring/60",
                    (row.disabled || disabled) && "cursor-not-allowed opacity-50",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      "mt-0.5 grid size-4 shrink-0 place-items-center rounded-pui-sm border transition-colors",
                      isMarked ? "border-pui-primary bg-pui-primary text-pui-primary-foreground" : "border-pui-border bg-pui-surface",
                    )}
                  >
                    {isMarked ? <CheckIcon className="size-3" /> : null}
                  </span>
                  <span className={cn(blockReset, "min-w-0")}>
                    <span className={cn(blockReset, "block truncate")}>{row.label}</span>
                    {row.description ? (
                      <span className={cn(blockReset, "block truncate text-xs text-pui-muted-foreground")}>{row.description}</span>
                    ) : null}
                  </span>
                </motion.li>
              );
            })}
          </AnimatePresence>
          {rows.length === 0 ? (
            <li role="presentation" className={cn(blockReset, "grid h-full place-items-center px-3 text-center text-xs text-pui-muted-foreground")}>
              {query[side] ? "No matches" : side === 0 ? "Everything is selected" : "Nothing selected yet"}
            </li>
          ) : null}
        </ul>
      </div>
    );
  };
  const arrowBtn = (label: string, onClick: () => void, off: boolean, icon: React.ReactNode) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled || off}
      onClick={onClick}
      className={cn(
        controlReset,
        focusRing,
        "grid size-8 cursor-pointer place-items-center rounded-pui-md border border-pui-border bg-pui-surface text-pui-foreground transition-colors hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-40",
      )}
    >
      {icon}
    </button>
  );
  const allOf = (side: Side) => visible(side).filter((i) => !i.disabled).map((i) => i.value);
  return (
    <div ref={ref} role="group" aria-label="Transfer list" {...props} className={cn(blockReset, "flex w-full max-w-2xl flex-col items-stretch gap-3 sm:flex-row sm:items-center", className)}>
      <LayoutGroup id={id}>
        {column(0)}
        <div className={cn(blockReset, "flex shrink-0 justify-center gap-1.5 sm:flex-col")}>
          {arrowBtn(`Move all to ${titles[1].toLowerCase()}`, () => move(0, allOf(0)), allOf(0).length === 0, <DoubleChevron dir="right" />)}
          {arrowBtn(`Move marked to ${titles[1].toLowerCase()}`, () => move(0, markedIn(0)), markedIn(0).length === 0, <ChevronRightIcon aria-hidden="true" className="size-4" />)}
          {arrowBtn(`Move marked to ${titles[0].toLowerCase()}`, () => move(1, markedIn(1)), markedIn(1).length === 0, <ChevronLeftIcon aria-hidden="true" className="size-4" />)}
          {arrowBtn(`Move all to ${titles[0].toLowerCase()}`, () => move(1, allOf(1)), allOf(1).length === 0, <DoubleChevron dir="left" />)}
        </div>
        {column(1)}
      </LayoutGroup>
      <span role="status" className="sr-only">
        {`${lists[1].length} ${titles[1].toLowerCase()}`}
      </span>
    </div>
  );
});
