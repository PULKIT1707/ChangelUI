"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronDownIcon, LockIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Checkbox } from "./checkbox";

export interface TermsSection {
  id: string;
  title: React.ReactNode;
  content: React.ReactNode;
}

export interface TermsAcceptanceProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The agreement, split into titled sections. */
  sections: readonly TermsSection[];
  /** Heading above the agreement. Default "Terms of Service". */
  title?: React.ReactNode;
  /** Plain-language summary, shown in a collapsible panel above the full text. */
  summary?: React.ReactNode;
  /** Checkbox label. Default "I have read and agree to the terms". */
  label?: React.ReactNode;
  accepted?: boolean;
  defaultAccepted?: boolean;
  onAcceptedChange?: (accepted: boolean) => void;
  /** Keep the checkbox locked until the reader reaches the end. Default true. */
  requireScroll?: boolean;
  /** Called once when the reader first reaches the end. */
  onReachEnd?: () => void;
  /** Height of the scroll box in px. Default 240. */
  height?: number;
}

const END_SLACK = 8;

/**
 * An agreement box that shows where you are ("Section 2 of 5" plus a progress bar), offers a
 * plain-language summary and a "Jump to end" shortcut, and keeps the accept checkbox locked until
 * the reader has reached the end. Content that fits without scrolling unlocks immediately.
 */
export const TermsAcceptance = React.forwardRef<HTMLDivElement, TermsAcceptanceProps>(function TermsAcceptance(
  {
    sections,
    title = "Terms of Service",
    summary,
    label = "I have read and agree to the terms",
    accepted: acceptedProp,
    defaultAccepted = false,
    onAcceptedChange,
    requireScroll = true,
    onReachEnd,
    height = 240,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [inner, setInner] = React.useState(defaultAccepted);
  const accepted = acceptedProp ?? inner;
  const [reached, setReached] = React.useState(!requireScroll);
  const [progress, setProgress] = React.useState(0);
  const [current, setCurrent] = React.useState(0);
  const [summaryOpen, setSummaryOpen] = React.useState(false);
  const [scrollable, setScrollable] = React.useState(true);
  const endCb = React.useRef(onReachEnd);
  endCb.current = onReachEnd;
  const reachedOnce = React.useRef(false);

  const measure = React.useCallback(() => {
    const box = boxRef.current;
    if (!box) return;
    const max = box.scrollHeight - box.clientHeight;
    const atEnd = max <= END_SLACK || box.scrollTop >= max - END_SLACK;
    setScrollable(max > END_SLACK);
    setProgress(max <= 0 ? 1 : Math.min(1, box.scrollTop / max));
    const heads = box.querySelectorAll<HTMLElement>("[data-terms-section]");
    let index = 0;
    heads.forEach((h, i) => {
      if (h.offsetTop - box.offsetTop <= box.scrollTop + 24) index = i;
    });
    setCurrent(atEnd ? heads.length - 1 : index);
    if (atEnd && !reachedOnce.current) {
      reachedOnce.current = true;
      setReached(true);
      endCb.current?.();
    }
  }, []);

  React.useEffect(() => {
    measure();
  }, [measure, sections.length]);

  const setAccepted = (next: boolean) => {
    if (acceptedProp === undefined) setInner(next);
    onAcceptedChange?.(next);
  };

  const jumpToEnd = () => {
    const box = boxRef.current;
    if (!box) return;
    box.scrollTo({ top: box.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  };

  const locked = requireScroll && !reached;
  const total = sections.length;
  const fade = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };

  return (
    <div
      ref={ref}
      {...props}
      data-state={accepted ? "accepted" : locked ? "locked" : "ready"}
      className={cn(blockReset, "flex w-full max-w-xl flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-sm text-pui-foreground shadow-pui-sm", className)}
    >
      <div className={cn(blockReset, "flex items-baseline justify-between gap-3")}>
        <p id={`${id}-title`} className={cn(blockReset, "font-semibold")}>
          {title}
        </p>
        <span className={cn(blockReset, "text-xs tabular-nums text-pui-muted-foreground")} aria-hidden="true">
          Section {Math.min(total, current + 1)} of {total}
        </span>
      </div>
      <div aria-hidden="true" className={cn(blockReset, "h-1 overflow-hidden rounded-full bg-pui-muted")}>
        <div
          className={cn(blockReset, "h-full origin-left rounded-full bg-pui-primary")}
          style={{ transform: `scaleX(${progress})`, transition: reduced ? "none" : "transform 160ms ease-out" }}
        />
      </div>

      {summary ? (
        <div className={cn(blockReset, "rounded-pui-lg border border-pui-border bg-pui-muted/40")}>
          <button
            type="button"
            aria-expanded={summaryOpen}
            aria-controls={`${id}-summary`}
            onClick={() => setSummaryOpen((o) => !o)}
            className={cn(controlReset, focusRing, "flex w-full cursor-pointer items-center justify-between gap-2 rounded-pui-lg px-3 py-2 text-left text-sm font-medium")}
          >
            Plain-language summary
            <ChevronDownIcon className={cn("size-4 text-pui-muted-foreground transition-transform", summaryOpen && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {summaryOpen ? (
              <motion.div
                id={`${id}-summary`}
                initial={reduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                transition={fade}
                className={cn(blockReset, "overflow-hidden")}
              >
                <div className={cn(blockReset, "px-3 pb-3 text-pui-muted-foreground")}>{summary}</div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}

      <div className={cn(blockReset, "relative")}>
        <div
          ref={boxRef}
          role={scrollable ? "region" : "group"}
          aria-labelledby={`${id}-title`}
          // Focusable while it scrolls, so keyboard users can read it (WCAG 2.1.1).
          tabIndex={scrollable ? 0 : undefined}
          onScroll={measure}
          style={{ height }}
          className={cn(blockReset, focusRing, "overflow-y-auto rounded-pui-lg border border-pui-border bg-pui-background px-4 py-3 leading-relaxed")}
        >
          {sections.map((s, i) => (
            <section key={s.id} data-terms-section="" aria-labelledby={`${id}-s${i}`} className={cn(blockReset, i > 0 && "mt-4")}>
              <h3 id={`${id}-s${i}`} className={cn(blockReset, "mb-1 text-sm font-semibold")}>
                {i + 1}. {s.title}
              </h3>
              <div className={cn(blockReset, "text-pui-muted-foreground")}>{s.content}</div>
            </section>
          ))}
        </div>
        <AnimatePresence>
          {locked ? (
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={fade}
              className={cn(blockReset, "pointer-events-none absolute inset-x-px bottom-px flex justify-end rounded-b-pui-lg bg-linear-to-t from-pui-background via-pui-background/90 to-transparent px-3 pt-8 pb-2")}
            >
              <button
                type="button"
                onClick={jumpToEnd}
                className={cn(controlReset, focusRing, "pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-full border border-pui-border bg-pui-surface px-3 py-1 text-xs font-medium shadow-pui-sm hover:bg-pui-muted")}
              >
                Jump to end
                <ChevronDownIcon className="size-3.5" />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className={cn(blockReset, "flex items-start gap-2.5")}>
        <Checkbox
          id={`${id}-accept`}
          checked={accepted}
          disabled={locked}
          onCheckedChange={setAccepted}
          aria-describedby={locked ? `${id}-hint` : undefined}
          className="mt-0.5"
        />
        <div className={cn(blockReset, "min-w-0")}>
          <label htmlFor={`${id}-accept`} className={cn(blockReset, "font-medium", locked ? "text-pui-muted-foreground" : "cursor-pointer")}>
            {label}
          </label>
          {locked ? (
            <p id={`${id}-hint`} className={cn(blockReset, "mt-0.5 inline-flex items-center gap-1 text-xs text-pui-muted-foreground")}>
              <LockIcon className="size-3" />
              Read to the end to accept.
            </p>
          ) : null}
        </div>
      </div>
      <span role="status" className="sr-only">
        {requireScroll && reached && !accepted ? "You reached the end. You can accept now." : ""}
      </span>
    </div>
  );
});
