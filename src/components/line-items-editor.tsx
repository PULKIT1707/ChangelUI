"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { PlusIcon, XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  /** Unit price in major units (e.g. dollars). */
  price: number;
}

export interface LineItemsTotals {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

export interface LineItemsEditorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items?: readonly LineItem[];
  defaultItems?: readonly LineItem[];
  onItemsChange?: (items: LineItem[], totals: LineItemsTotals) => void;
  /** ISO 4217 code. Default "USD". */
  currency?: string;
  /** Default "en-US". */
  locale?: string;
  /** Tax in percent, applied after the discount. Default 0. */
  taxRate?: number;
  /** Discount in percent of the subtotal. Default 0. */
  discountRate?: number;
  /** Accessible name of the table. Default "Line items". */
  label?: string;
  /** Default "Add item". */
  addLabel?: string;
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Subtotal, discount, tax and total for a list of line items, rounded to cents. */
export function lineItemsTotals(items: readonly LineItem[], taxRate = 0, discountRate = 0): LineItemsTotals {
  const subtotal = round(items.reduce((sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.price) || 0), 0));
  const discount = round((subtotal * discountRate) / 100);
  const tax = round(((subtotal - discount) * taxRate) / 100);
  return { subtotal, discount, tax, total: round(subtotal - discount + tax) };
}

function parseNumber(text: string): number {
  const n = Number(text.replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

let counter = 0;
const newId = () => `li-${Date.now().toString(36)}-${(counter++).toString(36)}`;

/** Counts from the previous value to the new one; renders the final value on the server. */
function Tween({ value, format, reduced }: { value: number; format: (n: number) => string; reduced: boolean }) {
  const [shown, setShown] = React.useState(value);
  const from = React.useRef(value);
  React.useEffect(() => {
    if (reduced || from.current === value) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 360);
      const v = start + (value - start) * (1 - (1 - p) ** 3);
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);
  return <>{format(shown)}</>;
}

/** A text field that edits a number without fighting the caret, and normalizes on blur. */
function NumberCell({ value, onValue, ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value"> & { value: number; onValue: (n: number) => void }) {
  const [draft, setDraft] = React.useState(String(value));
  const focused = React.useRef(false);
  React.useEffect(() => {
    if (!focused.current) setDraft(String(value));
  }, [value]);
  return (
    <input
      {...props}
      type="text"
      value={draft}
      onFocus={(e) => {
        focused.current = true;
        props.onFocus?.(e);
      }}
      onChange={(e) => {
        setDraft(e.target.value);
        onValue(parseNumber(e.target.value));
      }}
      onBlur={(e) => {
        focused.current = false;
        setDraft(String(value));
        props.onBlur?.(e);
      }}
    />
  );
}

type Col = "description" | "quantity" | "price";

/**
 * Editable invoice or quote lines: description, quantity and unit price per row, live amounts, a
 * subtotal, discount, tax and total that count up as they change. Enter on the last row adds a
 * row, Arrow Up/Down move between rows and Alt+Arrow moves the row itself.
 */
export const LineItemsEditor = React.forwardRef<HTMLDivElement, LineItemsEditorProps>(function LineItemsEditor(
  {
    items: itemsProp,
    defaultItems = [],
    onItemsChange,
    currency = "USD",
    locale = "en-US",
    taxRate = 0,
    discountRate = 0,
    label = "Line items",
    addLabel = "Add item",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const tableRef = React.useRef<HTMLTableElement>(null);
  const addRef = React.useRef<HTMLButtonElement>(null);
  const [inner, setInner] = React.useState<LineItem[]>(() => [...defaultItems]);
  const items = itemsProp ?? inner;
  const [announce, setAnnounce] = React.useState("");
  const pendingFocus = React.useRef<{ id: string; col: Col } | null>(null);

  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const fmt = React.useCallback((n: number) => money.format(n), [money]);
  const totals = lineItemsTotals(items, taxRate, discountRate);

  const update = (next: LineItem[]) => {
    if (itemsProp === undefined) setInner(next);
    onItemsChange?.(next, lineItemsTotals(next, taxRate, discountRate));
  };

  const focusCell = (id: string, col: Col) =>
    tableRef.current?.querySelector<HTMLInputElement>(`[data-row="${CSS.escape(id)}"][data-col="${col}"]`)?.focus();

  React.useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    focusCell(target.id, target.col);
  });

  const patch = (id: string, change: Partial<LineItem>) => update(items.map((i) => (i.id === id ? { ...i, ...change } : i)));
  const add = (afterIndex = items.length - 1) => {
    const row: LineItem = { id: newId(), description: "", quantity: 1, price: 0 };
    const next = [...items];
    next.splice(afterIndex + 1, 0, row);
    pendingFocus.current = { id: row.id, col: "description" };
    update(next);
    setAnnounce(`Row ${afterIndex + 2} added.`);
  };
  const remove = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    const neighbour = next[index] ?? next[index - 1];
    if (neighbour) pendingFocus.current = { id: neighbour.id, col: "description" };
    else requestAnimationFrame(() => addRef.current?.focus());
    update(next);
    setAnnounce(`Removed ${items[index]?.description || `row ${index + 1}`}.`);
  };
  const moveRow = (index: number, d: -1 | 1, col: Col) => {
    const to = index + d;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [row] = next.splice(index, 1);
    next.splice(to, 0, row!);
    pendingFocus.current = { id: row!.id, col };
    update(next);
    setAnnounce(`Moved to row ${to + 1} of ${items.length}.`);
  };

  const onCellKey = (e: React.KeyboardEvent<HTMLInputElement>, index: number, col: Col) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const below = items[index + 1];
      if (below) focusCell(below.id, col);
      else add(index);
    } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && e.altKey) {
      e.preventDefault();
      moveRow(index, e.key === "ArrowUp" ? -1 : 1, col);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const target = items[index + (e.key === "ArrowUp" ? -1 : 1)];
      if (!target) return;
      e.preventDefault();
      focusCell(target.id, col);
    }
  };

  const cell = cn(controlReset, focusRing, "h-9 w-full rounded-pui-md px-2 text-sm text-pui-foreground placeholder:text-pui-muted-foreground hover:bg-pui-muted/60 focus-visible:bg-pui-background");
  const rowAnim = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };
  const sym = money.formatToParts(0).find((p) => p.type === "currency")?.value ?? "";

  return (
    <div ref={ref} {...props} className={cn(blockReset, "w-full max-w-2xl rounded-pui-xl border border-pui-border bg-pui-surface text-sm text-pui-foreground shadow-pui-sm", className)}>
      <div className={cn(blockReset, "overflow-x-auto")}>
        <table ref={tableRef} aria-label={label} className={cn(blockReset, "w-full min-w-[34rem] border-collapse")}>
          <thead>
            <tr className="border-b border-pui-border text-left text-xs font-medium text-pui-muted-foreground">
              <th scope="col" className="w-full py-2.5 pr-2 pl-4 font-medium">Description</th>
              <th scope="col" className="w-20 px-2 py-2.5 text-right font-medium">Qty</th>
              <th scope="col" className="w-28 px-2 py-2.5 text-right font-medium">Unit price</th>
              <th scope="col" className="w-28 px-2 py-2.5 text-right font-medium">Amount</th>
              <th scope="col" className="w-12 py-2.5 pr-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {items.map((item, index) => {
                const amount = round((Number(item.quantity) || 0) * (Number(item.price) || 0));
                const name = item.description || `row ${index + 1}`;
                return (
                  <motion.tr
                    key={item.id}
                    layout={reduced ? false : "position"}
                    initial={reduced ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: reduced ? 0 : durations.fast } }}
                    transition={rowAnim}
                    className="border-b border-pui-border/70 last:border-b-0"
                  >
                    <td className="py-1 pr-1 pl-2">
                      <input
                        aria-label={`Description, row ${index + 1}`}
                        data-row={item.id}
                        data-col="description"
                        value={item.description}
                        placeholder="What are you billing for?"
                        onChange={(e) => patch(item.id, { description: e.target.value })}
                        onKeyDown={(e) => onCellKey(e, index, "description")}
                        className={cell}
                      />
                    </td>
                    <td className="px-1 py-1">
                      <NumberCell
                        aria-label={`Quantity, row ${index + 1}`}
                        inputMode="decimal"
                        data-row={item.id}
                        data-col="quantity"
                        value={item.quantity}
                        onValue={(n) => patch(item.id, { quantity: n })}
                        onKeyDown={(e) => onCellKey(e, index, "quantity")}
                        className={cn(cell, "text-right tabular-nums")}
                      />
                    </td>
                    <td className="px-1 py-1">
                      <div className="relative">
                        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-pui-muted-foreground">{sym}</span>
                        <NumberCell
                          aria-label={`Unit price, row ${index + 1}`}
                          inputMode="decimal"
                          data-row={item.id}
                          data-col="price"
                          value={item.price}
                          onValue={(n) => patch(item.id, { price: n })}
                          onKeyDown={(e) => onCellKey(e, index, "price")}
                          className={cn(cell, "pl-5 text-right tabular-nums")}
                        />
                      </div>
                    </td>
                    <td className="px-2 py-1 text-right font-medium whitespace-nowrap tabular-nums">{fmt(amount)}</td>
                    <td className="py-1 pr-2 text-right">
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => remove(index)}
                        className={cn(controlReset, focusRing, "inline-grid size-8 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-danger/10 hover:text-pui-danger-text")}
                      >
                        <XIcon className="size-4" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-pui-muted-foreground">
                  No line items yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className={cn(blockReset, "flex flex-wrap items-start justify-between gap-4 border-t border-pui-border p-4")}>
        <button
          ref={addRef}
          type="button"
          onClick={() => add()}
          className={cn(controlReset, focusRing, "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md border border-dashed border-pui-border px-3 font-medium text-pui-foreground hover:bg-pui-muted")}
        >
          <PlusIcon className="size-4" />
          {addLabel}
        </button>
        <dl className={cn(blockReset, "grid min-w-56 grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 tabular-nums")}>
          <dt className={cn(blockReset, "text-pui-muted-foreground")}>Subtotal</dt>
          <dd className={cn(blockReset, "text-right")}><Tween value={totals.subtotal} format={fmt} reduced={reduced} /></dd>
          {discountRate ? (
            <>
              <dt className={cn(blockReset, "text-pui-muted-foreground")}>Discount ({discountRate}%)</dt>
              <dd className={cn(blockReset, "text-right text-pui-success-text")}>−<Tween value={totals.discount} format={fmt} reduced={reduced} /></dd>
            </>
          ) : null}
          {taxRate ? (
            <>
              <dt className={cn(blockReset, "text-pui-muted-foreground")}>Tax ({taxRate}%)</dt>
              <dd className={cn(blockReset, "text-right")}><Tween value={totals.tax} format={fmt} reduced={reduced} /></dd>
            </>
          ) : null}
          <dt className={cn(blockReset, "mt-1 border-t border-pui-border pt-2 font-semibold")}>Total</dt>
          <dd className={cn(blockReset, "mt-1 border-t border-pui-border pt-2 text-right text-base font-semibold")} data-total="">
            <Tween value={totals.total} format={fmt} reduced={reduced} />
          </dd>
        </dl>
      </div>
      <span role="status" className="sr-only">
        {announce}
      </span>
    </div>
  );
});
