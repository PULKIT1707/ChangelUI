"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ArrowUpIcon, ChevronDownIcon, ChevronUpIcon, PlusIcon, XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface SortBuilderColumn {
  id: string;
  label: string;
  /** Changes the direction labels. Default "text" (A → Z). */
  kind?: "text" | "number" | "date";
}

export interface SortRule {
  id: string;
  desc: boolean;
}

export interface SortBuilderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  columns: readonly SortBuilderColumn[];
  value?: readonly SortRule[];
  defaultValue?: readonly SortRule[];
  onValueChange?: (rules: SortRule[]) => void;
  /** Most rules allowed. Default: one per column. */
  maxRules?: number;
  /** Accessible name of the rule list. Default "Sort rules". */
  label?: string;
}

const EMPTY: readonly SortRule[] = [];

const dirLabels: Record<NonNullable<SortBuilderColumn["kind"]>, [string, string]> = {
  text: ["A → Z", "Z → A"],
  number: ["1 → 9", "9 → 1"],
  date: ["Oldest first", "Newest first"],
};

const iconBtn =
  "inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

/**
 * An explicit, discoverable multi-column sort: an ordered list of rules where each one picks a
 * column and a direction, can move up or down in priority and can be removed. It pairs with a
 * filter bar and replaces shift-clicking table headers.
 */
export const SortBuilder = React.forwardRef<HTMLDivElement, SortBuilderProps>(function SortBuilder(
  { columns, value, defaultValue = EMPTY, onValueChange, maxRules, label = "Sort rules", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [rules, setRules] = useControllableState<readonly SortRule[]>({
    value,
    defaultValue,
    onChange: onValueChange as ((r: readonly SortRule[]) => void) | undefined,
    name: "value",
  });
  const listRef = React.useRef<HTMLOListElement>(null);
  const pendingFocus = React.useRef<string | null>(null);
  React.useEffect(() => {
    const sel = pendingFocus.current;
    pendingFocus.current = null;
    if (sel) listRef.current?.parentElement?.querySelector<HTMLElement>(sel)?.focus();
  }, [rules]);

  const limit = Math.min(maxRules ?? columns.length, columns.length);
  const used = new Set(rules.map((r) => r.id));
  const free = columns.filter((c) => !used.has(c.id));
  const colOf = (cid: string) => columns.find((c) => c.id === cid);
  const commit = (next: SortRule[], focus?: string) => {
    pendingFocus.current = focus ?? null;
    setRules(next);
  };
  const move = (i: number, by: -1 | 1, focusPart: string) => {
    const j = i + by;
    if (j < 0 || j >= rules.length) return;
    const next = [...rules];
    const [r] = next.splice(i, 1);
    if (!r) return;
    next.splice(j, 0, r);
    commit(next, `[data-rule="${CSS.escape(r.id)}"] [data-part="${focusPart}"]`);
  };
  const add = () => {
    const c = free[0];
    if (!c) return;
    commit([...rules, { id: c.id, desc: c.kind === "date" }], `[data-rule="${CSS.escape(c.id)}"] select`);
  };
  const remove = (i: number) => {
    const next = rules.filter((_, k) => k !== i);
    const neighbour = next[Math.min(i, next.length - 1)];
    commit(next, neighbour ? `[data-rule="${CSS.escape(neighbour.id)}"] select` : '[data-part="add"]');
  };
  const t = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };

  return (
    <div
      ref={ref}
      {...props}
      className={cn(
        blockReset,
        "flex w-full max-w-md flex-col gap-2 rounded-pui-lg border border-pui-border bg-pui-surface p-2 text-sm text-pui-foreground shadow-pui-sm",
        className,
      )}
    >
      {rules.length === 0 ? (
        <p className={cn(blockReset, "px-2 py-3 text-center text-xs text-pui-muted-foreground")}>
          No sort applied. Rows keep their original order.
        </p>
      ) : null}
      <ol ref={listRef} aria-label={label} aria-describedby={`${id}-hint`} className={cn(listReset, "flex flex-col gap-1")}>
        <AnimatePresence initial={false}>
          {rules.map((rule, i) => {
            const col = colOf(rule.id);
            const [asc, desc] = dirLabels[col?.kind ?? "text"];
            const name = col?.label ?? rule.id;
            return (
              <motion.li
                key={rule.id}
                layout={!reduced}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={t}
                data-rule={rule.id}
                onKeyDown={(e: React.KeyboardEvent<HTMLLIElement>) => {
                  if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
                  e.preventDefault();
                  const part = (e.target as HTMLElement).closest<HTMLElement>("[data-part]")?.dataset.part ?? "column";
                  move(i, e.key === "ArrowUp" ? -1 : 1, part);
                }}
                className={cn(blockReset, "flex items-center gap-1.5 rounded-pui-md bg-pui-muted/45 py-1 pl-1.5 pr-1")}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    blockReset,
                    "grid size-5 shrink-0 place-items-center rounded-full bg-pui-surface text-[11px] font-semibold tabular-nums text-pui-muted-foreground shadow-pui-sm",
                  )}
                >
                  {i + 1}
                </span>
                <span className={cn(blockReset, "w-14 shrink-0 text-xs text-pui-muted-foreground")}>{i === 0 ? "Sort by" : "then by"}</span>
                <select
                  data-part="column"
                  aria-label={`Rule ${i + 1} column`}
                  value={rule.id}
                  onChange={(e) => {
                    const next = rules.map((r, k) => (k === i ? { ...r, id: e.target.value } : r));
                    commit(next, `[data-rule="${CSS.escape(e.target.value)}"] select`);
                  }}
                  className={cn(
                    controlReset,
                    focusRing,
                    "h-7 min-w-0 flex-1 cursor-pointer truncate rounded-pui-md border border-pui-border bg-pui-surface px-2 text-xs font-medium",
                  )}
                >
                  {columns
                    .filter((c) => c.id === rule.id || !used.has(c.id))
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  data-part="direction"
                  aria-label={`${name}: ${rule.desc ? desc : asc}. Switch to ${rule.desc ? asc : desc}`}
                  onClick={() => commit(rules.map((r, k) => (k === i ? { ...r, desc: !r.desc } : r)), `[data-rule="${CSS.escape(rule.id)}"] [data-part="direction"]`)}
                  className={cn(
                    controlReset,
                    focusRing,
                    "inline-flex h-7 w-28 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-pui-md border border-pui-border bg-pui-surface px-2 text-xs transition-colors hover:bg-pui-muted",
                  )}
                >
                  <motion.span
                    aria-hidden="true"
                    animate={{ rotate: rule.desc ? 180 : 0 }}
                    transition={t}
                    className={cn(blockReset, "inline-flex")}
                  >
                    <ArrowUpIcon className="size-3.5" />
                  </motion.span>
                  <span className={cn(blockReset, "truncate")}>{rule.desc ? desc : asc}</span>
                </button>
                <button
                  type="button"
                  data-part="up"
                  aria-label={`Move ${name} up`}
                  disabled={i === 0}
                  onClick={() => move(i, -1, "up")}
                  className={cn(controlReset, focusRing, iconBtn)}
                >
                  <ChevronUpIcon aria-hidden="true" className="size-3.5" />
                </button>
                <button
                  type="button"
                  data-part="down"
                  aria-label={`Move ${name} down`}
                  disabled={i === rules.length - 1}
                  onClick={() => move(i, 1, "down")}
                  className={cn(controlReset, focusRing, iconBtn)}
                >
                  <ChevronDownIcon aria-hidden="true" className="size-3.5" />
                </button>
                <button
                  type="button"
                  data-part="remove"
                  aria-label={`Remove sort by ${name}`}
                  onClick={() => remove(i)}
                  className={cn(controlReset, focusRing, iconBtn, "hover:text-pui-danger-text")}
                >
                  <XIcon aria-hidden="true" className="size-3.5" />
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
      <div className={cn(blockReset, "flex items-center justify-between gap-2 px-1")}>
        <button
          type="button"
          data-part="add"
          disabled={rules.length >= limit || free.length === 0}
          onClick={add}
          className={cn(
            controlReset,
            focusRing,
            "inline-flex h-7 cursor-pointer items-center gap-1 rounded-pui-md px-2 text-xs font-medium text-pui-primary transition-colors hover:bg-pui-primary/10 disabled:cursor-not-allowed disabled:text-pui-muted-foreground disabled:hover:bg-transparent",
          )}
        >
          <PlusIcon aria-hidden="true" className="size-3.5" />
          Add sort
        </button>
        {rules.length ? (
          <button
            type="button"
            onClick={() => commit([], '[data-part="add"]')}
            className={cn(controlReset, focusRing, "h-7 cursor-pointer rounded-pui-md px-2 text-xs text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
          >
            Clear
          </button>
        ) : null}
      </div>
      <p id={`${id}-hint`} className={cn(blockReset, "sr-only")}>
        Alt plus arrow keys move a rule up or down.
      </p>
    </div>
  );
});
