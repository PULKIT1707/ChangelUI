"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { ChevronDownIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ReadMoreProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Lines shown while collapsed. Default 3. */
  lines?: number;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Default "Read more". */
  moreLabel?: React.ReactNode;
  /** Default "Show less". */
  lessLabel?: React.ReactNode;
  /** Class for the text block. */
  contentClassName?: string;
}

/**
 * Clamped text with a Read more toggle that only appears when the text actually overflows, so
 * short reviews and bios never show a useless button. The last line fades out, the toggle is a
 * real disclosure button, and collapsing scrolls the block back into view if its top went
 * off-screen.
 */
export const ReadMore = React.forwardRef<HTMLDivElement, ReadMoreProps>(function ReadMore(
  {
    lines = 3,
    expanded: expandedProp,
    defaultExpanded = false,
    onExpandedChange,
    moreLabel = "Read more",
    lessLabel = "Show less",
    contentClassName,
    className,
    children,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [expanded, setExpanded] = useControllableState({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
    name: "expanded",
  });
  const textRef = React.useRef<HTMLDivElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const merged = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const [overflows, setOverflows] = React.useState(false);
  const clampLines = Math.max(1, Math.round(lines));

  // Measure with the clamp applied; a ResizeObserver re-checks when the width or text changes.
  React.useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const measure = () => {
      if (expanded) return;
      setOverflows(el.scrollHeight - el.clientHeight > 1);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded, clampLines, children]);

  const toggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (!next) {
      const top = rootRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) rootRef.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    }
  };

  const clamped = !expanded;
  const showFade = clamped && overflows;
  return (
    <div
      ref={merged}
      data-expanded={expanded ? "" : undefined}
      {...props}
      className={cn(blockReset, "flex flex-col items-start gap-1.5", className)}
    >
      <div
        ref={textRef}
        id={`${id}-text`}
        style={
          clamped
            ? {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: clampLines,
                overflow: "hidden",
                maskImage: showFade ? "linear-gradient(to bottom, #000 calc(100% - 1.5em), transparent)" : undefined,
                WebkitMaskImage: showFade ? "linear-gradient(to bottom, #000 calc(100% - 1.5em), transparent)" : undefined,
              }
            : undefined
        }
        className={cn(blockReset, "w-full text-pui-foreground", contentClassName)}
      >
        {children}
      </div>
      {overflows || expanded ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={`${id}-text`}
          onClick={toggle}
          className={cn(
            controlReset,
            focusRing,
            "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm text-sm font-medium text-pui-primary-text hover:underline",
          )}
        >
          {expanded ? lessLabel : moreLabel}
          <motion.span
            aria-hidden="true"
            className="inline-flex"
            initial={false}
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : springs.snappy}
          >
            <ChevronDownIcon className="size-3.5" />
          </motion.span>
        </button>
      ) : null}
    </div>
  );
});
