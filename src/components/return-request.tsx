"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, CircleCheckIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface ReturnItem {
  id: string;
  name: string;
  /** Unit price in major units. */
  price: number;
  /** Quantity bought. */
  quantity: number;
  /** Variant line, e.g. "Size M · Navy". */
  detail?: React.ReactNode;
  imageUrl?: string;
  /** Set to a reason string to block returns for this item, e.g. "Final sale". */
  notReturnable?: string;
}
export interface ReturnMethod {
  id: string;
  label: string;
  /** Fee deducted from the refund, major units. */
  fee?: number;
  description?: React.ReactNode;
}
export interface ReturnSelection {
  id: string;
  quantity: number;
  reason: string;
}
export interface ReturnRequestSubmit {
  items: ReturnSelection[];
  method: string;
  refund: number;
}
export interface ReturnRequestProps extends Omit<React.HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  items: ReturnItem[];
  reasons: string[];
  methods?: ReturnMethod[];
  /** ISO currency code. Default "USD". */
  currency?: string;
  locale?: string;
  /** Reasons that waive the method fee, e.g. "Arrived damaged". */
  feeFreeReasons?: string[];
  onSubmit?: (request: ReturnRequestSubmit) => void;
  /** Shown after submit. Default "Return started. We emailed your label." */
  successMessage?: React.ReactNode;
}
const defaultMethods: ReturnMethod[] = [
  { id: "dropoff", label: "Drop off", fee: 0, description: "At any partner store" },
  { id: "pickup", label: "Pickup", fee: 4.99, description: "Courier collects from your door" },
];
/**
 * Self-serve returns: tick items, choose quantities and a reason, pick drop-off or pickup, and
 * watch the refund total update live with fees shown (and waived for faulty items) before
 * submitting. Final-sale items explain why they can't be returned.
 */
export const ReturnRequest = React.forwardRef<HTMLFormElement, ReturnRequestProps>(function ReturnRequest(
  { items, reasons, methods = defaultMethods, currency = "USD", locale, feeFreeReasons = [], onSubmit, successMessage, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [sel, setSel] = React.useState<Record<string, { quantity: number; reason: string }>>({});
  const [method, setMethod] = React.useState(methods[0]?.id ?? "");
  const [tried, setTried] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const chosen = items.filter((it) => sel[it.id]);
  const subtotal = chosen.reduce((s, it) => s + it.price * sel[it.id]!.quantity, 0);
  const m = methods.find((x) => x.id === method);
  const waived = chosen.length > 0 && chosen.every((it) => feeFreeReasons.includes(sel[it.id]!.reason));
  const fee = chosen.length && !waived ? (m?.fee ?? 0) : 0;
  const refund = Math.max(0, subtotal - fee);
  const missingReason = chosen.some((it) => !sel[it.id]!.reason);
  const toggle = (it: ReturnItem) =>
    setSel((s) => {
      const next = { ...s };
      if (next[it.id]) delete next[it.id];
      else next[it.id] = { quantity: it.quantity, reason: "" };
      return next;
    });
  const patch = (itemId: string, p: Partial<{ quantity: number; reason: string }>) => setSel((s) => ({ ...s, [itemId]: { ...s[itemId]!, ...p } }));
  const fieldCls = cn(controlReset, focusRing, "h-8 rounded-pui-md border border-pui-border bg-pui-background px-2 text-xs text-pui-foreground");
  if (done) {
    return (
      <motion.div
        role="status"
        initial={reduced ? false : { opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={reduced ? { duration: 0 } : springs.smooth}
        className={cn(blockReset, "flex w-full flex-col items-center gap-2 rounded-pui-xl border border-pui-border bg-pui-surface px-6 py-8 text-center text-sm text-pui-surface-foreground", className)}
      >
        <CircleCheckIcon className="size-8 text-pui-success" />
        <p className={cn(blockReset, "font-medium text-pui-foreground")}>{successMessage ?? "Return started. We emailed your label."}</p>
        <p className={cn(blockReset, "text-pui-muted-foreground")}>
          Refund of <strong className="text-pui-foreground">{money.format(refund)}</strong> once we receive the items.
        </p>
      </motion.div>
    );
  }
  return (
    <form
      ref={ref}
      noValidate
      {...props}
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!chosen.length || missingReason) return;
        onSubmit?.({ items: chosen.map((it) => ({ id: it.id, ...sel[it.id]! })), method, refund });
        setDone(true);
      }}
      className={cn(blockReset, "w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-sm text-pui-surface-foreground", className)}
    >
      <fieldset className={cn(blockReset, "min-w-0 border-0 p-0")}>
        <legend className={cn(blockReset, "px-4 pt-4 text-sm font-semibold text-pui-foreground")}>Items to return</legend>
        <ul className={cn(listReset, "mt-2 divide-y divide-pui-border border-y border-pui-border")}>
          {items.map((it) => {
            const s = sel[it.id];
            const blocked = !!it.notReturnable;
            const cid = `${id}-${it.id}`;
            const showErr = tried && s && !s.reason;
            return (
              <li key={it.id} data-selected={s ? "" : undefined} className={cn(blockReset, "px-4 py-3", blocked && "opacity-60")}>
                <div className={cn(blockReset, "flex items-center gap-3")}>
                  <span className={cn(blockReset, "relative inline-flex")}>
                    <input
                      id={cid}
                      type="checkbox"
                      checked={!!s}
                      disabled={blocked}
                      onChange={() => toggle(it)}
                      aria-describedby={blocked ? `${cid}-blocked` : undefined}
                      className={cn(focusRing, "peer size-4 cursor-pointer appearance-none rounded-pui-sm border border-pui-border bg-pui-background checked:border-pui-primary checked:bg-pui-primary disabled:cursor-not-allowed")}
                    />
                    <CheckIcon className="pointer-events-none absolute inset-0 m-auto hidden size-3 text-pui-primary-foreground peer-checked:block" />
                  </span>
                  {it.imageUrl ? <img src={it.imageUrl} alt="" className={cn(blockReset, "size-10 shrink-0 rounded-pui-md object-cover")} /> : null}
                  <label htmlFor={cid} className={cn(blockReset, "min-w-0 flex-1 cursor-pointer")}>
                    <span className={cn(blockReset, "block truncate font-medium text-pui-foreground")}>{it.name}</span>
                    <span className={cn(blockReset, "block truncate text-xs text-pui-muted-foreground")}>
                      {it.detail ? <>{it.detail} · </> : null}
                      {money.format(it.price)} × {it.quantity}
                    </span>
                  </label>
                  {blocked ? (
                    <span id={`${cid}-blocked`} className={cn(blockReset, "shrink-0 rounded-pui-full bg-pui-muted px-2 py-0.5 text-[11px] font-medium text-pui-muted-foreground")}>
                      {it.notReturnable}
                    </span>
                  ) : s ? (
                    <span className={cn(blockReset, "shrink-0 font-medium tabular-nums text-pui-foreground")}>{money.format(it.price * s.quantity)}</span>
                  ) : null}
                </div>
                <AnimatePresence initial={false}>
                  {s ? (
                    <motion.div
                      key="opts"
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                      transition={reduced ? { duration: 0 } : springs.smooth}
                      className="overflow-hidden"
                    >
                      <div className={cn(blockReset, "flex flex-wrap items-center gap-2 pt-2.5 pl-7")}>
                        {it.quantity > 1 ? (
                          <>
                            <label htmlFor={`${cid}-qty`} className="sr-only">
                              Quantity of {it.name} to return
                            </label>
                            <select id={`${cid}-qty`} value={s.quantity} onChange={(e) => patch(it.id, { quantity: Number(e.currentTarget.value) })} className={fieldCls}>
                              {Array.from({ length: it.quantity }, (_, q) => (
                                <option key={q} value={q + 1}>
                                  Qty {q + 1}
                                </option>
                              ))}
                            </select>
                          </>
                        ) : null}
                        <label htmlFor={`${cid}-reason`} className="sr-only">
                          Reason for returning {it.name}
                        </label>
                        <select
                          id={`${cid}-reason`}
                          value={s.reason}
                          aria-invalid={showErr || undefined}
                          aria-describedby={showErr ? `${cid}-err` : undefined}
                          onChange={(e) => patch(it.id, { reason: e.currentTarget.value })}
                          className={cn(fieldCls, "min-w-0 flex-1", showErr && "border-pui-danger")}
                        >
                          <option value="">Choose a reason…</option>
                          {reasons.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        {showErr ? (
                          <span id={`${cid}-err`} className={cn(blockReset, "w-full text-xs text-pui-danger-text")}>
                            Pick a reason to continue.
                          </span>
                        ) : null}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </fieldset>
      {methods.length ? (
        <fieldset className={cn(blockReset, "min-w-0 border-0 px-4 pt-3 pb-1")}>
          <legend className={cn(blockReset, "text-xs font-medium text-pui-muted-foreground")}>Return method</legend>
          <div className={cn(blockReset, "mt-2 grid gap-2 sm:grid-cols-2")}>
            {methods.map((x) => (
              <label
                key={x.id}
                className={cn(
                  blockReset,
                  "flex cursor-pointer items-start gap-2.5 rounded-pui-lg border p-2.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pui-ring",
                  method === x.id ? "border-pui-primary bg-pui-primary/5" : "border-pui-border hover:bg-pui-muted/50",
                )}
              >
                <input type="radio" name={`${id}-method`} value={x.id} checked={method === x.id} onChange={() => setMethod(x.id)} className="mt-0.5 accent-[var(--pui-primary)]" />
                <span className={cn(blockReset, "min-w-0")}>
                  <span className={cn(blockReset, "flex items-baseline gap-1.5 font-medium text-pui-foreground")}>
                    {x.label}
                    <span className="text-xs font-normal text-pui-muted-foreground">{x.fee ? money.format(x.fee) : "Free"}</span>
                  </span>
                  {x.description ? <span className={cn(blockReset, "block text-xs text-pui-muted-foreground")}>{x.description}</span> : null}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <div className={cn(blockReset, "mt-3 border-t border-pui-border bg-pui-muted/40 px-4 py-3")}>
        <dl className={cn(blockReset, "grid grid-cols-[1fr_auto] gap-y-1 text-xs text-pui-muted-foreground")}>
          <dt>Items ({chosen.reduce((n, it) => n + sel[it.id]!.quantity, 0)})</dt>
          <dd className={cn(blockReset, "tabular-nums")}>{money.format(subtotal)}</dd>
          <dt>Return fee{waived && m?.fee ? " (waived)" : ""}</dt>
          <dd className={cn(blockReset, "tabular-nums", waived && m?.fee ? "line-through" : undefined)}>{waived && m?.fee ? `−${money.format(m.fee)}` : fee ? `−${money.format(fee)}` : "Free"}</dd>
        </dl>
        <div className={cn(blockReset, "mt-2 flex items-center justify-between gap-3")}>
          <p className={cn(blockReset, "text-sm text-pui-foreground")} aria-live="polite">
            Refund{" "}
            <motion.strong key={refund} initial={reduced ? false : { opacity: 0.4, y: -3 }} animate={{ opacity: 1, y: 0 }} transition={reduced ? { duration: 0 } : springs.snappy} className="inline-block text-base font-semibold tabular-nums">
              {money.format(refund)}
            </motion.strong>
          </p>
          <button
            type="submit"
            aria-disabled={!chosen.length || undefined}
            className={cn(
              controlReset,
              focusRing,
              "h-9 cursor-pointer rounded-pui-md bg-pui-primary px-4 text-sm font-medium text-pui-primary-foreground hover:bg-pui-primary/90 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
            )}
          >
            Start return
          </button>
        </div>
        {tried && !chosen.length ? <p className={cn(blockReset, "mt-1.5 text-xs text-pui-danger-text")}>Select at least one item.</p> : null}
      </div>
    </form>
  );
});
