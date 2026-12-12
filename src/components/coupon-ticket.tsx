"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard";
import { burst } from "../lib/burst";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, CopyIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CouponTicketLabels {
  /** Default "Copy code". */
  copy: string;
  /** Default "Copied". */
  copied: string;
  /** Default "Reveal code". */
  reveal: string;
  /** Default "Expired". */
  expired: string;
  /** Default "Expires". */
  expires: string;
  /** Default "Ends in". */
  endsIn: string;
  /** Default "Terms". */
  terms: string;
}

export interface CouponTicketProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "title" | "onCopy"> {
  /** The promo code people paste at checkout. */
  code: string;
  /** Big value on the stub, such as "20%" or "$15". */
  discount: React.ReactNode;
  /** Small line under the discount. Default "OFF". */
  discountLabel?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** When the code stops working: an ISO instant, epoch ms or a Date. */
  expiresAt?: string | number | Date;
  /** Below this many ms left the expiry chip counts down in the warning tone. Default 48 hours. */
  urgentWithin?: number;
  /** Fine print, shown in a disclosure. A list renders as bullet points. */
  terms?: React.ReactNode | readonly string[];
  /** Hide the code under a tear-off tab until it is pressed. Default false. */
  concealed?: boolean;
  /** Copy the code as soon as the tab is torn off. Default true. */
  copyOnReveal?: boolean;
  onReveal?: () => void;
  onCopy?: (code: string) => void;
  /** Stub and accent color. Default "primary". */
  tone?: Tone;
  /** Stub on the left (default) or on top. */
  orientation?: "horizontal" | "vertical";
  /** Call to action under the code, such as a "Shop the sale" link. */
  action?: React.ReactNode;
  /** BCP 47 tag for the expiry date. Default "en-US". */
  locale?: string;
  labels?: Partial<CouponTicketLabels>;
}

const DEFAULT_LABELS: CouponTicketLabels = {
  copy: "Copy code",
  copied: "Copied",
  reveal: "Reveal code",
  expired: "Expired",
  expires: "Expires",
  endsIn: "Ends in",
  terms: "Terms",
};

const HOUR = 3_600_000;
const NOTCH = 11;

function toTime(value: string | number | Date | undefined): number | null {
  if (value === undefined) return null;
  const t = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(t) ? t : null;
}

function shortLeft(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/** Two half-height masks, each with one round bite at the perforation, so no mask compositing is needed. */
function ticketMask(orientation: "horizontal" | "vertical"): React.CSSProperties {
  const bite = `#0000 ${NOTCH}px, #000 ${NOTCH + 0.5}px`;
  const value =
    orientation === "horizontal"
      ? `radial-gradient(circle at var(--pui-coupon-cut) 0, ${bite}) top / 100% 51% no-repeat, radial-gradient(circle at var(--pui-coupon-cut) 100%, ${bite}) bottom / 100% 51% no-repeat`
      : `radial-gradient(circle at 0 var(--pui-coupon-cut), ${bite}) left / 51% 100% no-repeat, radial-gradient(circle at 100% var(--pui-coupon-cut), ${bite}) right / 51% 100% no-repeat`;
  return { mask: value, WebkitMask: value };
}

/**
 * A promo code as a perforated ticket: the discount on a tinted stub, the code in a button that
 * copies it with a check and a small burst, an expiry chip that turns into a countdown near the
 * end and stamps the ticket when it lapses, and fine print in a disclosure. A concealed code sits
 * under a tab that tears off (and copies) on press, the pattern deal pages use to make a code feel
 * earned. Expiry is computed only on the client, so server HTML never bakes in a clock.
 */
export const CouponTicket = React.forwardRef<HTMLDivElement, CouponTicketProps>(function CouponTicket(
  {
    code,
    discount,
    discountLabel = "OFF",
    title,
    description,
    expiresAt,
    urgentWithin = 48 * HOUR,
    terms,
    concealed = false,
    copyOnReveal = true,
    onReveal,
    onCopy,
    tone = "primary",
    orientation = "horizontal",
    action,
    locale = "en-US",
    labels,
    className,
    style,
    ...props
  },
  ref,
) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = usePrefersReducedMotion();
  const uid = React.useId();
  const now = useMinuteClock();
  const deadline = toTime(expiresAt);
  const left = deadline === null || now === null ? null : deadline - now;
  const expired = left !== null && left <= 0;
  const urgent = left !== null && left > 0 && left <= urgentWithin;
  const [revealed, setRevealed] = React.useState(!concealed);
  const [termsOpen, setTermsOpen] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const { copy, copied } = useCopyToClipboard({ timeoutMs: 1800 });
  const codeRef = React.useRef<HTMLButtonElement>(null);
  const sparkRef = React.useRef<HTMLSpanElement>(null);
  // Stamp in only when the ticket lapses while on screen; one already expired at the first client
  // clock reading renders the stamp still.
  const [expiredAtStart, setExpiredAtStart] = React.useState<boolean | null>(null);
  if (expiredAtStart === null && left !== null) setExpiredAtStart(expired);
  const vertical = orientation === "vertical";

  const doCopy = () => {
    if (expired) return;
    void copy(code).then((ok) => {
      // The execCommand fallback selects a temporary textarea; give focus back to the code if it was lost.
      if (document.activeElement === null || document.activeElement === document.body) codeRef.current?.focus({ preventScroll: true });
      if (!ok) return;
      onCopy?.(code);
      setMessage((prev) => (prev === `Code ${code} copied` ? `Code ${code} copied\u00a0` : `Code ${code} copied`));
      const host = sparkRef.current;
      if (host && !reduced) {
        burst(host, {
          x: host.offsetWidth / 2,
          y: host.offsetHeight / 2,
          count: 12,
          colors: ["var(--pui-tone)", "var(--pui-warning)", "var(--pui-success)"],
          shape: "square",
          distance: [26, 52],
          size: [4, 7],
          duration: 0.7,
          gravity: 12,
        });
      }
    });
  };

  const reveal = () => {
    if (expired || revealed) return;
    setRevealed(true);
    onReveal?.();
    if (copyOnReveal) doCopy();
    requestAnimationFrame(() => codeRef.current?.focus({ preventScroll: true }));
  };

  const dateText =
    deadline === null
      ? null
      : new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: now === null ? "UTC" : undefined }).format(deadline);
  const chip =
    deadline === null ? null : expired ? (
      <span className={cn(blockReset, "inline-flex items-center rounded-pui-full bg-pui-danger/12 px-2 py-0.5 text-[11px] font-semibold text-pui-danger-text")}>{text.expired}</span>
    ) : urgent && left !== null ? (
      <span
        className={cn(blockReset, "inline-flex items-center gap-1.5 rounded-pui-full bg-pui-warning/15 px-2 py-0.5 text-[11px] font-semibold text-pui-warning-text tabular-nums")}
        data-pui-coupon-urgent=""
      >
        <span aria-hidden="true" className={cn(blockReset, "relative flex size-1.5")}>
          {reduced ? null : <span className={cn(blockReset, "absolute inset-0 animate-ping rounded-full bg-pui-warning opacity-70")} />}
          <span className={cn(blockReset, "relative size-1.5 rounded-full bg-pui-warning")} />
        </span>
        {`${text.endsIn} ${shortLeft(left)}`}
      </span>
    ) : (
      <span className={cn(blockReset, "inline-flex items-center rounded-pui-full bg-pui-muted px-2 py-0.5 text-[11px] font-medium text-pui-muted-foreground")}>
        {`${text.expires} ${dateText ?? ""}`}
      </span>
    );

  const termsList = Array.isArray(terms) ? (terms as readonly string[]) : null;
  const hasTerms = terms !== undefined && terms !== null && (!termsList || termsList.length > 0);
  const termsId = `${uid}-terms`;
  const ariaLabel = `Coupon: ${typeof discount === "string" || typeof discount === "number" ? `${discount} ` : ""}${typeof discountLabel === "string" ? discountLabel.toLowerCase() : ""}${typeof title === "string" ? `, ${title}` : ""}`.trim();

  const codeChip = (
    <span ref={sparkRef} className={cn(blockReset, "relative flex min-w-0 flex-1")}>
      <button
        ref={codeRef}
        type="button"
        onClick={doCopy}
        disabled={expired}
        tabIndex={revealed ? undefined : -1}
        aria-hidden={revealed ? undefined : true}
        aria-label={copied ? `${text.copied}: ${code}` : `${text.copy} ${code}`}
        data-state={copied ? "copied" : "idle"}
        className={cn(
          controlReset,
          focusRing,
          "group relative flex h-10 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-pui-lg border border-dashed px-3 font-mono text-sm font-semibold tracking-[0.12em] transition-colors duration-(--pui-duration-fast)",
          copied ? "border-pui-success/60 bg-pui-success/8 text-pui-success-text" : "border-(--pui-tone)/45 bg-(--pui-tone)/6 text-pui-foreground hover:bg-(--pui-tone)/12",
          expired && "cursor-not-allowed border-pui-border bg-pui-muted/60 text-pui-muted-foreground line-through decoration-pui-muted-foreground/60",
        )}
      >
        <span className={cn(blockReset, "truncate")}>{code}</span>
        <span className={cn(blockReset, "relative flex h-5 shrink-0 items-center gap-1 font-sans text-xs font-medium tracking-normal")}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={copied ? "copied" : "copy"}
              className={cn(blockReset, "inline-flex items-center gap-1")}
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: "blur(3px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: "blur(3px)" }}
              transition={reduced ? { duration: durations.fast } : springs.snappy}
            >
              {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-3.5 opacity-70 group-hover:opacity-100" />}
              {copied ? text.copied : null}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {revealed ? null : (
          <motion.button
            key="tab"
            type="button"
            onClick={reveal}
            disabled={expired}
            data-pui-coupon-tab=""
            className={cn(
              controlReset,
              focusRing,
              "absolute inset-y-0 right-0 left-12 z-1 flex cursor-pointer items-center justify-center gap-1.5 rounded-e-pui-lg bg-(--pui-tone) px-3 text-sm font-semibold text-(--pui-tone-fg) shadow-[inset_0_1px_0_var(--pui-solid-highlight)] disabled:cursor-not-allowed disabled:opacity-60",
            )}
            style={{
              clipPath: "polygon(10px 0, 100% 0, 100% 100%, 10px 100%, 0 87.5%, 10px 75%, 0 62.5%, 10px 50%, 0 37.5%, 10px 25%, 0 12.5%)",
              transformOrigin: "100% 0%",
            }}
            whileHover={reduced ? undefined : { x: 3 }}
            whileTap={reduced ? undefined : { x: 6, rotate: 2 }}
            exit={reduced ? { opacity: 0, transition: { duration: durations.fast } } : { x: 26, y: 46, rotate: 16, opacity: 0, transition: { duration: durations.slow, ease: easings.inQuint } }}
          >
            {text.reveal}
          </motion.button>
        )}
      </AnimatePresence>
    </span>
  );

  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      data-state={expired ? "expired" : urgent ? "urgent" : "active"}
      data-orientation={orientation}
      data-tone={tone}
      {...props}
      className={cn(blockReset, "relative flex w-full flex-col", toneClasses[tone], className)}
      style={{ filter: "drop-shadow(0 8px 18px color-mix(in oklab, var(--pui-foreground) 10%, transparent))", ...style }}
    >
      <div
        className={cn(
          blockReset,
          "relative flex overflow-hidden rounded-pui-xl bg-pui-surface text-pui-surface-foreground ring-1 ring-pui-border ring-inset",
          vertical ? "flex-col [--pui-coupon-cut:6.5rem]" : "flex-row [--pui-coupon-cut:7.5rem]",
        )}
        style={ticketMask(orientation)}
      >
        <div
          className={cn(
            blockReset,
            "relative flex shrink-0 flex-col items-center justify-center gap-1 overflow-hidden px-3 text-center transition-[filter] duration-(--pui-duration-slow)",
            vertical ? "h-(--pui-coupon-cut) w-full" : "w-(--pui-coupon-cut) self-stretch py-5",
            expired ? "bg-pui-muted text-pui-muted-foreground" : "bg-linear-to-br from-(--pui-tone) to-(--pui-tone)/75 text-(--pui-tone-fg)",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(blockReset, "pointer-events-none absolute inset-0 opacity-25")}
            style={{ backgroundImage: "radial-gradient(circle at 20% 15%, var(--pui-solid-highlight) 0 18%, transparent 19%), radial-gradient(circle at 85% 90%, var(--pui-solid-highlight) 0 24%, transparent 25%)" }}
          />
          <span className={cn(blockReset, "relative text-3xl leading-none font-bold tracking-tight tabular-nums")}>{discount}</span>
          <span className={cn(blockReset, "relative text-[11px] font-semibold tracking-[0.22em] uppercase opacity-85")}>{discountLabel}</span>
        </div>
        <span
          aria-hidden="true"
          className={cn(
            blockReset,
            "pointer-events-none absolute border-dashed border-pui-border",
            vertical ? "inset-x-4 top-(--pui-coupon-cut) border-t-2" : "inset-y-4 left-(--pui-coupon-cut) border-l-2",
          )}
        />
        <div className={cn(blockReset, "relative flex min-w-0 flex-1 flex-col gap-3 p-4", vertical ? "pt-5" : "ps-5")}>
          <div className={cn(blockReset, "flex items-start justify-between gap-3")}>
            <div className={cn(blockReset, "flex min-w-0 flex-col gap-0.5")}>
              <span className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>{title}</span>
              {description ? <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{description}</span> : null}
            </div>
            <span className={cn(blockReset, "shrink-0")}>{chip}</span>
          </div>
          <div className={cn(blockReset, "flex items-center gap-2")}>{codeChip}</div>
          {hasTerms || action ? (
            <div className={cn(blockReset, "flex flex-wrap items-center justify-between gap-2")}>
              {hasTerms ? (
                <button
                  type="button"
                  aria-expanded={termsOpen}
                  aria-controls={termsId}
                  onClick={() => setTermsOpen((v) => !v)}
                  className={cn(
                    controlReset,
                    focusRing,
                    "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm text-xs font-medium text-pui-muted-foreground transition-colors duration-(--pui-duration-fast) hover:text-pui-foreground",
                  )}
                >
                  {text.terms}
                  <ChevronDownIcon className={cn("size-3.5 transition-transform duration-(--pui-duration-base)", termsOpen && "rotate-180")} />
                </button>
              ) : (
                <span />
              )}
              {action}
            </div>
          ) : null}
          {expired ? (
            <motion.span
              aria-hidden="true"
              className={cn(
                blockReset,
                "pointer-events-none absolute top-1/2 right-6 -translate-y-1/2 rounded-pui-md border-2 border-pui-danger/70 px-2.5 py-1 text-sm font-extrabold tracking-[0.25em] text-pui-danger-text/80 uppercase",
              )}
              initial={expiredAtStart !== false || reduced ? false : { opacity: 0, scale: 1.6, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: -12 }}
              transition={springs.bouncy}
            >
              {text.expired}
            </motion.span>
          ) : null}
        </div>
      </div>
      {hasTerms ? (
        <AnimatePresence initial={false}>
          {termsOpen ? (
            <motion.div
              key="terms"
              id={termsId}
              role="region"
              aria-label={text.terms}
              initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={reduced ? { duration: durations.fast } : springs.smooth}
              className={cn(blockReset, "overflow-hidden")}
            >
              <div className={cn(blockReset, "mx-3 rounded-b-pui-lg border border-t-0 border-pui-border bg-pui-muted/50 px-4 py-3 text-xs leading-5 text-pui-muted-foreground")}>
                {termsList ? (
                  <ul className={cn(listReset, "flex flex-col gap-1")}>
                    {termsList.map((t) => (
                      <li key={t} className={cn(blockReset, "flex gap-2")}>
                        <span aria-hidden="true" className={cn(blockReset, "mt-2 size-1 shrink-0 rounded-full bg-pui-muted-foreground/60")} />
                        {t}
                      </li>
                    ))}
                  </ul>
                ) : (
                  terms
                )}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      ) : null}
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </div>
  );
});
