"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type InvoiceStatus = "paid" | "open" | "draft" | "void";
export interface Invoice {
  id: string;
  /** Display number, e.g. "INV-1042". */
  number: string;
  /** Issue date (Date or ISO string). */
  date: Date | string;
  /** Due date; open invoices past it show as overdue. */
  due?: Date | string;
  /** Amount in major units, e.g. 49.5. */
  amount: number;
  status: InvoiceStatus;
  /** Line under the number, e.g. "Pro plan · Nov". */
  description?: React.ReactNode;
}
export interface InvoiceListProps extends React.HTMLAttributes<HTMLDivElement> {
  invoices: Invoice[];
  /** ISO currency code. Default "USD". */
  currency?: string;
  locale?: string;
  /** Shows "Pay" on open invoices. */
  onPay?: (invoice: Invoice) => void;
  /** Shows a download button on each row. */
  onDownload?: (invoice: Invoice) => void;
  /** Fixed "today" for demos and tests. Default: the real date, read after mount. */
  now?: Date;
  /** Hides the outstanding-balance header. */
  hideSummary?: boolean;
}
const DAY = 86_400_000;
const toDate = (d: Date | string) => (d instanceof Date ? d : new Date(d));
const noop = () => () => undefined;
const getSnapshot = () => Math.floor(Date.now() / 60_000) * 60_000;
const getServerSnapshot = () => null;
/** Current time (minute resolution), or null on the server and during hydration. */
function useToday(now?: Date) {
  const client = React.useSyncExternalStore(noop, getSnapshot, getServerSnapshot);
  return now ? now.getTime() : client;
}
function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
      <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
    </svg>
  );
}
const pill: Record<InvoiceStatus | "overdue", string> = {
  paid: "bg-pui-success/12 text-pui-success-text",
  open: "bg-pui-info/12 text-pui-info-text",
  overdue: "bg-pui-danger/12 text-pui-danger-text",
  draft: "bg-pui-muted text-pui-muted-foreground",
  void: "bg-pui-muted text-pui-muted-foreground line-through",
};
/**
 * Billing-page invoice list: an outstanding-balance summary, status pills that promote open
 * invoices past due to "Overdue" with a day count, "Due in 5 days" hints, amounts in the
 * account currency and inline Pay and Download actions.
 */
export const InvoiceList = React.forwardRef<HTMLDivElement, InvoiceListProps>(function InvoiceList(
  { invoices, currency = "USD", locale, onPay, onDownload, now, hideSummary = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const today = useToday(now);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const dateFmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" });
  const rows = invoices.map((inv) => {
    const dueMs = inv.due ? toDate(inv.due).getTime() : null;
    const days = today !== null && dueMs !== null ? Math.ceil((dueMs - today) / DAY) : null;
    const overdue = inv.status === "open" && days !== null && days < 0;
    let hint = "";
    if (inv.status === "open" && days !== null) hint = overdue ? `Overdue by ${-days} day${days === -1 ? "" : "s"}` : days === 0 ? "Due today" : `Due in ${days} day${days === 1 ? "" : "s"}`;
    else if (inv.status === "open" && dueMs !== null) hint = `Due ${dateFmt.format(dueMs)}`;
    return { inv, overdue, hint, soon: inv.status === "open" && days !== null && days >= 0 && days <= 3 };
  });
  const open = rows.filter((r) => r.inv.status === "open");
  const outstanding = open.reduce((s, r) => s + r.inv.amount, 0);
  const overdueCount = rows.filter((r) => r.overdue).length;
  return (
    <div ref={ref} {...props} className={cn(blockReset, "w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-sm text-pui-surface-foreground", className)}>
      {!hideSummary ? (
        <div className={cn(blockReset, "flex flex-wrap items-end justify-between gap-3 border-b border-pui-border px-4 py-3.5")}>
          <div>
            <p className={cn(blockReset, "text-xs text-pui-muted-foreground")}>Outstanding</p>
            <p className={cn(blockReset, "text-xl font-semibold tabular-nums text-pui-foreground")}>{money.format(outstanding)}</p>
          </div>
          <p className={cn(blockReset, "text-xs", overdueCount ? "font-medium text-pui-danger-text" : "text-pui-muted-foreground")}>
            {overdueCount ? `${overdueCount} overdue` : open.length ? `${open.length} open` : "All paid up"}
          </p>
        </div>
      ) : null}
      <ul aria-label="Invoices" className={cn(listReset, "divide-y divide-pui-border")}>
        {rows.map(({ inv, overdue, hint, soon }, i) => {
          const status = overdue ? "overdue" : inv.status;
          return (
            <motion.li
              key={inv.id}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduced ? { duration: 0 } : { ...springs.smooth, delay: i * 0.04 }}
              data-status={status}
              className={cn(blockReset, "relative flex items-center gap-3 px-4 py-3", overdue && "bg-pui-danger/[0.04]")}
            >
              {overdue ? <span aria-hidden="true" className={cn(blockReset, "absolute inset-y-0 left-0 w-0.5 bg-pui-danger")} /> : null}
              <div className={cn(blockReset, "min-w-0 flex-1")}>
                <p className={cn(blockReset, "flex items-center gap-2")}>
                  <span className="font-medium text-pui-foreground">{inv.number}</span>
                  <span className={cn(blockReset, "rounded-pui-full px-1.5 py-px text-[11px] font-semibold capitalize", pill[status])}>{status}</span>
                </p>
                <p className={cn(blockReset, "mt-0.5 truncate text-xs text-pui-muted-foreground")}>
                  <time dateTime={toDate(inv.date).toISOString()}>{dateFmt.format(toDate(inv.date))}</time>
                  {inv.description ? <> · {inv.description}</> : null}
                  {hint ? (
                    <>
                      {" · "}
                      <span className={cn(overdue ? "font-medium text-pui-danger-text" : soon ? "font-medium text-pui-warning-text" : undefined)}>{hint}</span>
                    </>
                  ) : null}
                </p>
              </div>
              <span className={cn(blockReset, "shrink-0 font-medium tabular-nums text-pui-foreground", inv.status === "void" && "text-pui-muted-foreground line-through")}>{money.format(inv.amount)}</span>
              <div className={cn(blockReset, "flex shrink-0 items-center gap-1")}>
                {onPay && inv.status === "open" ? (
                  <button
                    type="button"
                    onClick={() => onPay(inv)}
                    aria-label={`Pay ${inv.number}, ${money.format(inv.amount)}`}
                    className={cn(
                      controlReset,
                      focusRing,
                      "h-8 cursor-pointer rounded-pui-md px-3 text-xs font-medium",
                      overdue ? "bg-pui-danger text-pui-danger-foreground hover:bg-pui-danger/90" : "bg-pui-primary text-pui-primary-foreground hover:bg-pui-primary/90",
                    )}
                  >
                    Pay
                  </button>
                ) : null}
                {onDownload ? (
                  <button
                    type="button"
                    onClick={() => onDownload(inv)}
                    aria-label={`Download ${inv.number}`}
                    className={cn(controlReset, focusRing, "grid size-8 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
                  >
                    <DownloadIcon />
                  </button>
                ) : null}
              </div>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
});
