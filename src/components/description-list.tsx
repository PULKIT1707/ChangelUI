"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard";
import { cn } from "../lib/cn";
import { CheckIcon, CopyIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface DescriptionItem {
  /** Stable key; defaults to the term when it is a string. */
  id?: string;
  term: React.ReactNode;
  /** Empty values (null, undefined, "") show `emptyValue`. */
  value?: React.ReactNode;
  /** Text copied by the row's copy button. Rows without it have no button. */
  copyValue?: string;
  /** Small helper text under the term. */
  hint?: React.ReactNode;
  /** Monospace, tabular value: IDs, keys, amounts. */
  mono?: boolean;
  /** Trailing action such as an Edit link. */
  action?: React.ReactNode;
  /** Grid layout only: span every column. */
  full?: boolean;
}
export interface DescriptionListProps extends React.HTMLAttributes<HTMLDListElement> {
  items: DescriptionItem[];
  /** rows: term left, value right. stacked: term above value. grid: stacked cells in columns. Default "rows". */
  layout?: "rows" | "stacked" | "grid";
  /** Grid columns from the sm breakpoint. Default 2. */
  columns?: 1 | 2 | 3;
  /** Divider lines between rows. Default true. */
  dividers?: boolean;
  /** Placeholder for empty values. Default "—". */
  emptyValue?: React.ReactNode;
  /** Fade rows in one after another on mount. Default false. */
  animate?: boolean;
}
const isEmpty = (v: React.ReactNode) => v === null || v === undefined || v === "" || v === false;
const GRID = { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" } as const;
const FULL = { 1: "sm:col-span-1", 2: "sm:col-span-2", 3: "sm:col-span-3" } as const;
function CopyValue({ text, label, reduced }: { text: string; label: string; reduced: boolean }) {
  const { copy, copied } = useCopyToClipboard({ timeoutMs: 1500 });
  return (
    <button
      type="button"
      onClick={() => void copy(text)}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className={cn(
        controlReset,
        focusRing,
        "relative inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-sm text-pui-muted-foreground opacity-100 transition-opacity hover:bg-pui-muted hover:text-pui-foreground sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100",
        copied && "sm:opacity-100",
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={copied ? "y" : "n"}
          initial={reduced ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { scale: 0.4, opacity: 0 }}
          transition={reduced ? { duration: 0 } : springs.bouncy}
          className={cn(blockReset, "inline-flex")}
        >
          {copied ? <CheckIcon aria-hidden="true" className={cn(blockReset, "size-3.5 text-pui-success-text")} /> : <CopyIcon aria-hidden="true" className={cn(blockReset, "size-3.5")} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
/**
 * Semantic label/value list for detail pages (orders, invoices, accounts, resources): row,
 * stacked or grid layouts, an empty-value placeholder, monospace values and per-row copy
 * buttons that confirm with a check.
 */
export const DescriptionList = React.forwardRef<HTMLDListElement, DescriptionListProps>(function DescriptionList(
  { items, layout = "rows", columns = 2, dividers = true, emptyValue = "—", animate = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const grid = layout === "grid";
  return (
    <dl
      ref={ref}
      data-layout={layout}
      {...props}
      className={cn(
        blockReset,
        "w-full text-sm",
        grid ? cn("grid grid-cols-1 gap-x-6", GRID[columns]) : "flex flex-col",
        dividers && !grid && "divide-y divide-pui-border",
        className,
      )}
    >
      {items.map((item, i) => {
        const key = item.id ?? (typeof item.term === "string" ? item.term : String(i));
        const label = typeof item.term === "string" ? item.term : "value";
        const empty = isEmpty(item.value);
        return (
          <motion.div
            key={key}
            initial={animate && !reduced ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : { ...springs.smooth, delay: animate ? i * 0.04 : 0 }}
            className={cn(
              blockReset,
              "group min-w-0",
              layout === "rows" ? "grid grid-cols-1 gap-1 py-3 sm:grid-cols-[minmax(8rem,1fr)_2fr] sm:gap-4" : "flex flex-col gap-1 py-3",
              grid && dividers && "border-b border-pui-border",
              grid && item.full && FULL[columns],
            )}
          >
            <dt className={cn(blockReset, "min-w-0 text-pui-muted-foreground")}>
              <span className={cn(blockReset, "block font-medium")}>{item.term}</span>
              {item.hint ? <span className={cn(blockReset, "mt-0.5 block text-xs font-normal text-pui-muted-foreground/80")}>{item.hint}</span> : null}
            </dt>
            <dd className={cn(blockReset, "flex min-w-0 items-start gap-2 text-pui-foreground")}>
              <span className={cn(blockReset, "min-w-0 flex-1 break-words", item.mono && "font-mono text-[0.8125rem] tabular-nums", empty && "text-pui-muted-foreground")}>
                {empty ? emptyValue : item.value}
              </span>
              {item.copyValue && !empty ? <CopyValue text={item.copyValue} label={label} reduced={reduced} /> : null}
              {item.action ? <span className={cn(blockReset, "shrink-0")}>{item.action}</span> : null}
            </dd>
          </motion.div>
        );
      })}
    </dl>
  );
});
