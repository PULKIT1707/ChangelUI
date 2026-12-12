"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon, CircleXIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ErrorSummaryError {
  /** The id of the field with the problem; the default jump focuses `document.getElementById(id)`. */
  id: string;
  message: React.ReactNode;
}

export interface ErrorSummaryProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  errors: readonly ErrorSummaryError[];
  /** Heading. Default "There is a problem" / "There are N problems". */
  title?: React.ReactNode;
  /** Move focus to the summary whenever this value changes and errors exist, e.g. a submit counter. */
  focusKey?: string | number;
  /** Called instead of the default scroll-and-focus when an error link is chosen. */
  onJump?: (id: string) => void;
}

function defaultJump(id: string, reduced: boolean) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  el.focus({ preventScroll: true });
}

/**
 * The summary box shown at the top of a form after a failed submit: it takes focus, says how many
 * problems there are and links each one to its field, so nobody has to hunt down the page.
 * Renders nothing when there are no errors.
 */
export const ErrorSummary = React.forwardRef<HTMLDivElement, ErrorSummaryProps>(function ErrorSummary(
  { errors, title, focusKey, onJump, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const count = errors.length;
  React.useEffect(() => {
    if (focusKey === undefined || count === 0) return;
    innerRef.current?.focus();
    // Only a new focusKey should steal focus, not every edit that changes the count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey]);
  const heading = title ?? (count === 1 ? "There is a problem" : `There are ${count} problems`);
  const jump = (fieldId: string) => {
    if (onJump) onJump(fieldId);
    else defaultJump(fieldId, reduced);
  };
  return (
    <div ref={ref} {...props} data-count={count} className={cn(blockReset, "w-full", className)}>
    <AnimatePresence initial={false}>
      {count > 0 ? (
        <motion.div
          key="summary"
          ref={innerRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby={`${id}-title`}
          initial={{ opacity: 0, y: reduced ? 0 : -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -4 }}
          transition={reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out }}
          className={cn(
            blockReset,
            focusRing,
            "flex w-full flex-col gap-2.5 rounded-pui-lg border border-pui-danger/40 border-l-4 border-l-pui-danger bg-pui-danger/6 p-4 text-sm text-pui-foreground",
          )}
        >
          <div className={cn(blockReset, "flex items-center gap-2")}>
            <CircleXIcon aria-hidden="true" className="size-4 shrink-0 text-pui-danger-text" />
            <h2 id={`${id}-title`} className={cn(blockReset, "text-sm font-semibold text-pui-danger-text")}>
              {heading}
            </h2>
          </div>
          <ul className={cn(listReset, "flex flex-col gap-1")}>
            <AnimatePresence initial={false}>
              {errors.map((e) => (
                <motion.li
                  key={e.id}
                  layout={reduced ? false : "position"}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out }}
                  className={cn(blockReset, "overflow-hidden")}
                >
                  <a
                    href={`#${e.id}`}
                    onClick={(ev) => {
                      ev.preventDefault();
                      jump(e.id);
                    }}
                    className={cn(
                      blockReset,
                      focusRing,
                      "group inline-flex items-center gap-1 rounded-pui-sm font-medium text-pui-danger-text underline decoration-pui-danger/40 underline-offset-2 hover:decoration-pui-danger",
                    )}
                  >
                    {e.message}
                    <ChevronRightIcon aria-hidden="true" className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                  </a>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </motion.div>
      ) : null}
    </AnimatePresence>
    </div>
  );
});
