/**
 * Order confirmation. The page people land on after paying, built around their next questions:
 * a check that draws in with the order number to copy, the delivery window up top with an
 * "Add to calendar" file, a tracker that shows where the order is now, a change-or-cancel
 * window that counts down before packing starts, the items and totals that count up, and a
 * give-$10-get-$10 code to share.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace ORDER with
 * your order data and wire the buttons to your routes. Wrap your app in
 * <MotionConfig reducedMotion="user">; the check, tracker fill and totals then appear without motion.
 */
import { Badge } from "changelui/badge";
import { Button } from "changelui/button";
import { CopyButton } from "changelui/copy-button";
import { Countdown } from "changelui/countdown";
import { CouponTicket } from "changelui/coupon-ticket";
import { NumberTicker } from "changelui/number-ticker";
import { durations, easings, springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";

interface Line {
  id: string;
  name: string;
  detail: string;
  qty: number;
  price: number;
  art: "print" | "frame" | "mug";
}
const ORDER = {
  number: "NL-48213",
  customer: "Ada",
  email: "ada@example.com",
  placedAt: "Nov 12, 9:41 AM",
  /** Delivery window as calendar days (inclusive). */
  window: { from: "2026-11-19", to: "2026-11-21" },
  /** Minutes left to change or cancel before packing starts. */
  editMinutes: 42,
  step: 1,
  lines: [
    { id: "l1", name: "Lagoon print", detail: "A3 · Matte paper", qty: 1, price: 48, art: "print" },
    { id: "l2", name: "Oak frame", detail: "A3 · Natural", qty: 1, price: 36, art: "frame" },
    { id: "l3", name: "Stoneware mug", detail: "Sand · 350 ml", qty: 2, price: 18, art: "mug" },
  ] satisfies Line[],
  shipping: 0,
  discount: { code: "AUTUMN25", rate: 0.15 },
  taxRate: 0.08,
  address: ["Ada Park", "1200 Harbor Street, Apt 4B", "Portland, OR 97209"],
  payment: "Visa ending 4242",
};
const STEPS = [
  { title: "Placed", note: ORDER.placedAt },
  { title: "Packing", note: "Today, by 6 PM" },
  { title: "Shipped", note: "Est. Nov 18" },
  { title: "Delivered", note: "Nov 19 to 21" },
];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

function totals() {
  const subtotal = ORDER.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
  const discount = Math.round(subtotal * ORDER.discount.rate * 100) / 100;
  const tax = Math.round((subtotal - discount) * ORDER.taxRate * 100) / 100;
  return { subtotal, discount, tax, total: subtotal - discount + ORDER.shipping + tax };
}

/** An all-day calendar event spanning the delivery window, as a downloadable .ics file. */
function downloadCalendar() {
  const compact = (iso: string) => iso.replace(/-/g, "");
  const end = new Date(`${ORDER.window.to}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 1);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Northlight//Order//EN",
    "BEGIN:VEVENT",
    `UID:${ORDER.number}@example.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(ORDER.window.from)}`,
    `DTEND;VALUE=DATE:${compact(end.toISOString().slice(0, 10))}`,
    `SUMMARY:Delivery: Northlight order ${ORDER.number}`,
    `DESCRIPTION:${ORDER.lines.length} items. Track at https://example.com/track/${ORDER.number}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `delivery-${ORDER.number}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function SuccessMark({ reduced, cancelled }: { reduced: boolean; cancelled: boolean }) {
  return (
    <span className="relative grid size-14 shrink-0 place-items-center">
      {reduced || cancelled ? null : (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-pui-success/30"
          initial={{ scale: 0.6, opacity: 0.8 }}
          animate={{ scale: 1.8, opacity: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: easings.out }}
        />
      )}
      <motion.svg
        viewBox="0 0 56 56"
        aria-hidden="true"
        className="relative size-14"
        initial={reduced ? false : { scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={springs.bouncy}
      >
        <circle cx="28" cy="28" r="26" className={cancelled ? "fill-pui-muted-foreground" : "fill-pui-success"} />
        <motion.path
          key={cancelled ? "x" : "check"}
          d={cancelled ? "M20 20 36 36M36 20 20 36" : "M17 29.5 24.5 37 39.5 21"}
          fill="none"
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cancelled ? "stroke-pui-background" : "stroke-pui-success-foreground"}
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.25, ease: easings.out }}
        />
      </motion.svg>
    </span>
  );
}

function Art({ kind }: { kind: Line["art"] }) {
  const tile = {
    print: "bg-linear-to-br from-pui-info/70 to-pui-primary/80",
    frame: "bg-linear-to-br from-pui-warning/60 to-pui-warning/30",
    mug: "bg-linear-to-br from-pui-muted-foreground/35 to-pui-muted-foreground/15",
  }[kind];
  return (
    <span aria-hidden="true" className={`grid size-16 shrink-0 place-items-center rounded-pui-lg ring-1 ring-pui-border ring-inset ${tile}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="size-7 text-pui-foreground/70">
        {kind === "print" ? (
          <>
            <rect x="4" y="3" width="16" height="18" rx="1.5" />
            <path d="m6.5 17 4-5 3 3.5 2-2.5 2 4" />
            <circle cx="15.5" cy="7.5" r="1.5" />
          </>
        ) : kind === "frame" ? (
          <>
            <rect x="3.5" y="3.5" width="17" height="17" rx="1" />
            <rect x="7" y="7" width="10" height="10" />
          </>
        ) : (
          <>
            <path d="M5 7h11v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" />
            <path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16" />
            <path d="M8 3.5v1.5M11 3v2M14 3.5v1.5" />
          </>
        )}
      </svg>
    </span>
  );
}

function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-sm ${className}`}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold">{title}</h3>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function Tracker({ step, reduced }: { step: number; reduced: boolean }) {
  const fill = step / (STEPS.length - 1);
  return (
    <ol aria-label="Order status" className="relative m-0 grid list-none grid-cols-1 gap-4 p-0 @md:grid-cols-4 @md:gap-2">
      <span aria-hidden="true" className="absolute top-3 right-[12.5%] left-[12.5%] hidden h-0.5 rounded-full bg-pui-border @md:block">
        <motion.span
          className="absolute inset-0 origin-left rounded-full bg-pui-success"
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: fill }}
          animate={reduced ? { scaleX: fill } : undefined}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3, ease: easings.out }}
        />
      </span>
      {STEPS.map((s, i) => {
        const state = i < step ? "done" : i === step ? "current" : "upcoming";
        return (
          <li key={s.title} aria-current={state === "current" ? "step" : undefined} className="relative flex items-center gap-3 @md:flex-col @md:gap-2 @md:text-center">
            <span className="relative grid size-6 shrink-0 place-items-center">
              {state === "current" && !reduced ? <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-pui-success/40" /> : null}
              <span
                className={`relative grid size-6 place-items-center rounded-full ring-4 ring-pui-surface ${
                  state === "done" ? "bg-pui-success text-pui-success-foreground" : state === "current" ? "bg-pui-surface ring-pui-surface outline-2 -outline-offset-2 outline-pui-success" : "bg-pui-muted"
                }`}
              >
                {state === "done" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                ) : state === "current" ? (
                  <span aria-hidden="true" className="size-2 rounded-full bg-pui-success" />
                ) : null}
              </span>
            </span>
            <span className="flex min-w-0 flex-col">
              <span className={`text-sm font-semibold ${state === "upcoming" ? "text-pui-muted-foreground" : "text-pui-foreground"}`}>
                {s.title}
                <span className="sr-only">{state === "done" ? ", done" : state === "current" ? ", in progress" : ""}</span>
              </span>
              <span className="text-xs text-pui-muted-foreground">{s.note}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

type Edit = "open" | "confirm-cancel" | "cancelled" | "locked";

export default function OrderReceipt() {
  const id = useId();
  const reduced = usePrefersReducedMotion();
  const [deadline] = useState(() => Date.now() + ORDER.editMinutes * 60_000 + 18_000);
  const [edit, setEdit] = useState<Edit>("open");
  const { subtotal, discount, tax, total } = totals();
  const count = ORDER.lines.reduce((n, l) => n + l.qty, 0);
  const windowText = `${day.format(new Date(`${ORDER.window.from}T00:00:00Z`))} to ${day.format(new Date(`${ORDER.window.to}T00:00:00Z`))}`;
  const rise = (delay: number) =>
    reduced ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: durations.page, delay, ease: easings.out } };
  const cancelled = edit === "cancelled";

  return (
    <section aria-labelledby={`${id}-title`} className="@container bg-pui-background px-5 py-12 text-pui-foreground @3xl:px-8 @3xl:py-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <motion.header {...rise(0)} className="flex flex-col gap-4 @2xl:flex-row @2xl:items-center">
          <SuccessMark reduced={reduced} cancelled={cancelled} />
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-semibold ${cancelled ? "text-pui-muted-foreground" : "text-pui-success-text"}`}>{cancelled ? "Order cancelled" : "Order confirmed"}</p>
            <h2 id={`${id}-title`} className="mt-1 text-balance text-2xl font-bold tracking-tight @xl:text-3xl">
              {cancelled ? "Your order is cancelled and your card was not charged." : `Thanks, ${ORDER.customer}. We're getting your order ready.`}
            </h2>
            <p className="mt-1.5 text-sm text-pui-muted-foreground">
              {cancelled ? "A cancellation note" : "A receipt"} is on its way to <span className="font-medium text-pui-foreground">{ORDER.email}</span>.
            </p>
          </div>
          <div className="flex items-center gap-1 self-start rounded-pui-full border border-pui-border bg-pui-surface ps-3.5 pe-1 py-1 shadow-pui-xs @2xl:self-center">
            <span className="text-xs text-pui-muted-foreground">Order</span>
            <span className="font-mono text-sm font-semibold tracking-wide">{ORDER.number}</span>
            <CopyButton value={ORDER.number} label="Copy order number" size="sm" variant="ghost" />
          </div>
        </motion.header>

        <AnimatePresence initial={false} mode="popLayout">
          {edit === "locked" || cancelled ? (
            <motion.div
              key="closed"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={springs.smooth}
              className="flex items-center gap-3 rounded-pui-xl border border-pui-border bg-pui-muted/50 px-4 py-3 text-sm"
              role="status"
            >
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-pui-muted-foreground" />
              {cancelled
                ? "Refund not needed: the payment hold on your card is released within 3 business days."
                : "Packing has started, so changes are closed. You can still return anything within 30 days."}
            </motion.div>
          ) : (
            <motion.div
              key="open"
              {...rise(0.08)}
              exit={{ opacity: 0, transition: { duration: durations.fast } }}
              className="flex flex-col gap-3 rounded-pui-xl border border-pui-warning/40 bg-pui-warning/10 px-4 py-3 @2xl:flex-row @2xl:items-center @2xl:justify-between"
            >
              {/* A div, not a p: Countdown renders a div root, which a paragraph cannot contain. */}
              <div className="flex flex-wrap items-center gap-x-1.5 text-sm">
                <span className="font-medium">Need to change something?</span>
                <span className="text-pui-muted-foreground">Edits close in</span>
                <Countdown
                  to={deadline}
                  variant="inline"
                  size="sm"
                  units={["m", "s"]}
                  tone="warning"
                  urgentBelow={5 * 60_000}
                  label="Edits close in"
                  onComplete={() => setEdit((e) => (e === "cancelled" ? e : "locked"))}
                />
              </div>
              {edit === "confirm-cancel" ? (
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm cancellation">
                  <span className="text-sm font-medium">Cancel the whole order?</span>
                  <Button size="sm" tone="danger" onClick={() => setEdit("cancelled")}>
                    Yes, cancel
                  </Button>
                  <Button size="sm" variant="ghost" tone="neutral" onClick={() => setEdit("open")}>
                    Keep order
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" tone="neutral">
                    Change address
                  </Button>
                  <Button size="sm" variant="ghost" tone="danger" onClick={() => setEdit("confirm-cancel")}>
                    Cancel order
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-6 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <motion.div {...rise(0.14)}>
              <Card>
                <div className="flex flex-col gap-4 @xl:flex-row @xl:items-start @xl:justify-between">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-pui-muted-foreground uppercase">{cancelled ? "Was arriving" : "Arriving"}</p>
                    <p className={`mt-1 text-2xl font-bold tracking-tight @xl:text-3xl ${cancelled ? "text-pui-muted-foreground line-through" : ""}`}>{windowText}</p>
                    <p className="mt-1 text-sm text-pui-muted-foreground">Standard shipping · free · signature not needed</p>
                  </div>
                  {cancelled ? null : (
                    <Button size="sm" variant="outline" tone="neutral" onClick={downloadCalendar} className="self-start">
                      Add to calendar
                    </Button>
                  )}
                </div>
                <div className="mt-6">{cancelled ? <p className="text-sm text-pui-muted-foreground">Nothing will ship.</p> : <Tracker step={ORDER.step} reduced={reduced} />}</div>
              </Card>
            </motion.div>

            <motion.div {...rise(0.2)}>
              <Card
                title={`Items (${count})`}
                action={
                  <Badge size="sm" variant="soft" tone="success">
                    In stock
                  </Badge>
                }
              >
                <ul className="m-0 flex list-none flex-col divide-y divide-pui-border p-0">
                  {ORDER.lines.map((l) => (
                    <li key={l.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                      <Art kind={l.art} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{l.name}</p>
                        <p className="text-xs text-pui-muted-foreground">{l.detail}</p>
                        <p className="mt-0.5 text-xs text-pui-muted-foreground tabular-nums">Qty {l.qty}</p>
                      </div>
                      <p className="text-sm font-medium tabular-nums">{money.format(l.qty * l.price)}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <motion.div {...rise(0.18)}>
              <Card title="Summary">
                <dl className="m-0 flex flex-col gap-2 text-sm">
                  <div className="flex justify-between text-pui-muted-foreground">
                    <dt>Subtotal</dt>
                    <dd className="m-0 tabular-nums">{money.format(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-pui-success-text">
                    <dt>
                      Discount <span className="font-mono text-xs">{ORDER.discount.code}</span>
                    </dt>
                    <dd className="m-0 tabular-nums">−{money.format(discount)}</dd>
                  </div>
                  <div className="flex justify-between text-pui-muted-foreground">
                    <dt>Shipping</dt>
                    <dd className="m-0">{ORDER.shipping === 0 ? "Free" : money.format(ORDER.shipping)}</dd>
                  </div>
                  <div className="flex justify-between text-pui-muted-foreground">
                    <dt>Tax</dt>
                    <dd className="m-0 tabular-nums">{money.format(tax)}</dd>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between border-t border-pui-border pt-3">
                    <dt className="font-semibold">{cancelled ? "Charged" : "Total"}</dt>
                    <dd className="m-0 text-xl font-bold tabular-nums">
                      {cancelled ? money.format(0) : <NumberTicker value={total} from={0} decimals={2} formatOptions={{ style: "currency", currency: "USD" }} duration={1.1} />}
                    </dd>
                  </div>
                </dl>
                <div className="mt-5 grid gap-4 border-t border-pui-border pt-4 text-sm @md:grid-cols-2 @3xl:grid-cols-1 @4xl:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-pui-muted-foreground">Ship to</p>
                    <address className="mt-1 not-italic leading-6">
                      {ORDER.address.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-pui-muted-foreground">Paid with</p>
                    <p className="mt-1 leading-6">{ORDER.payment}</p>
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div {...rise(0.26)} className="flex flex-col gap-2">
              <p className="text-sm font-semibold">Give $10, get $10</p>
              <CouponTicket
                code="ADA-GIVE10"
                discount="$10"
                discountLabel="For a friend"
                title="Share your code"
                description="They save $10 on a first order, you get $10 when it ships."
                tone="info"
                terms={["Orders over $40.", "Credit lands 7 days after your friend's order ships."]}
              />
            </motion.div>
          </div>
        </div>

        <motion.div {...rise(0.32)} className="flex flex-col gap-3 border-t border-pui-border pt-6 @xl:flex-row @xl:items-center @xl:justify-between">
          <p className="text-sm text-pui-muted-foreground">
            Questions about this order?{" "}
            <a href="#help" className="rounded-pui-sm font-medium text-pui-primary-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
              Chat with us
            </a>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" tone="neutral" onClick={() => window.print()}>
              Print receipt
            </Button>
            <Button variant="outline" tone="neutral">
              Continue shopping
            </Button>
            {cancelled ? null : <Button>Track package</Button>}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
