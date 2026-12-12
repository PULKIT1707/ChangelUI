"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PaperFoldProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Number of folded panels (2-6). Default 3. */
  panels?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Toggle label while folded. Default "Unfold". */
  openLabel?: React.ReactNode;
  /** Toggle label while open. Default "Fold up". */
  closeLabel?: React.ReactNode;
  /** Height in px of the first panel before the content is measured (server render). Default 112. */
  fallbackPanelHeight?: number;
  /** Class for the paper surface. */
  paperClassName?: string;
}

type Phase = "folded" | "unfolding" | "open" | "folding";

/**
 * Long content (a receipt, a letter, terms) folded like paper: the first panel shows, the rest are
 * tucked under it, and the toggle unfolds them one crease at a time in CSS 3D with shading on each
 * fold. The real content is always in the DOM, the toggle is a disclosure button, and under
 * reduced motion the paper opens flat with no rotation.
 */
export const PaperFold = React.forwardRef<HTMLDivElement, PaperFoldProps>(function PaperFold(
  {
    panels = 3,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    openLabel = "Unfold",
    closeLabel = "Fold up",
    fallbackPanelHeight = 112,
    paperClassName,
    className,
    children,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const count = Math.max(2, Math.min(6, Math.round(panels) || 3));
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const [phase, setPhase] = React.useState<Phase>(open ? "open" : "folded");
  const [height, setHeight] = React.useState<number | null>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const localRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const id = React.useId();
  const contentId = `${id}-content`;

  React.useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const measure = () => setHeight(el.scrollHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el.firstElementChild ?? el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    setPhase((p) => {
      if (open) return p === "open" ? p : reduced ? "open" : "unfolding";
      return p === "folded" ? p : reduced ? "folded" : "folding";
    });
  }, [open, reduced]);

  const panelH = height ? Math.ceil(height / count) : fallbackPanelHeight;
  const expanded = phase === "open" || phase === "unfolding";
  const stagger = 0.16;
  const dur = 0.5;

  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  const setInert = React.useCallback((el: HTMLDivElement | null) => el?.setAttribute("inert", ""), []);
  const shade = (i: number) => (i % 2 === 1 ? "to bottom" : "to top");

  return (
    <div ref={mergedRef} data-state={phase} {...props} className={cn(blockReset, "flex flex-col items-center gap-4", className)}>
      <div className={cn(blockReset, "relative w-full")} style={{ perspective: "1400px" }}>
        {/* Panel 1: the real content, clipped to one panel unless fully open. */}
        <div
          id={contentId}
          ref={contentRef}
          className={cn(
            blockReset,
            "relative overflow-hidden rounded-t-pui-md bg-pui-background text-pui-foreground shadow-sm ring-1 ring-pui-border",
            phase === "open" ? "rounded-b-pui-md" : null,
            paperClassName,
          )}
          style={{ height: phase === "open" ? "auto" : panelH }}
        >
          <div>{children}</div>
          {phase === "folded" ? (
            <span
              aria-hidden="true"
              className={cn(blockReset, "pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-pui-foreground/10 to-transparent")}
            />
          ) : null}
        </div>
        {/* Panels 2..n: decorative copies that hinge open from the crease above. */}
        {phase !== "open"
          ? Array.from({ length: count - 1 }, (_, k) => {
              const i = k + 1;
              const delay = (expanded ? k : count - 2 - k) * stagger;
              return (
                <motion.div
                  key={i}
                  aria-hidden="true"
                  ref={setInert}
                  className={cn(blockReset, "relative")}
                  style={{ transformStyle: "preserve-3d" }}
                  initial={false}
                  animate={{ height: expanded ? panelH : 0 }}
                  transition={{ duration: reduced ? 0 : dur, delay: reduced ? 0 : delay, ease: easings.inOut }}
                  onAnimationComplete={() => {
                    if (i !== (expanded ? count - 1 : 1)) return;
                    setPhase((p) => (p === "unfolding" ? "open" : p === "folding" ? "folded" : p));
                  }}
                >
                  <motion.div
                    className={cn(
                      blockReset,
                      "absolute inset-x-0 top-0 overflow-hidden bg-pui-background text-pui-foreground ring-1 ring-pui-border",
                      i === count - 1 ? "rounded-b-pui-md shadow-md" : null,
                      paperClassName,
                    )}
                    style={{ height: panelH, transformOrigin: "top center", backfaceVisibility: "hidden" }}
                    initial={false}
                    animate={{ rotateX: expanded ? 0 : i % 2 === 1 ? -90 : 90 }}
                    transition={{ duration: reduced ? 0 : dur, delay: reduced ? 0 : delay, ease: easings.inOut }}
                  >
                    <div style={{ transform: `translateY(${-i * panelH}px)` }}>{children}</div>
                    <motion.span
                      className={cn(blockReset, "pointer-events-none absolute inset-0")}
                      style={{ background: `linear-gradient(${shade(i)}, color-mix(in oklab, var(--pui-foreground) 22%, transparent), transparent 70%)` }}
                      initial={false}
                      animate={{ opacity: expanded ? 0.18 : 1 }}
                      transition={{ duration: reduced ? 0 : dur, delay: reduced ? 0 : delay }}
                    />
                  </motion.div>
                </motion.div>
              );
            })
          : null}
        {/* Folded stack edges under the first panel. */}
        {phase === "folded" ? (
          <div aria-hidden="true" className={cn(blockReset, "flex flex-col items-center")}>
            {Array.from({ length: count - 1 }, (_, k) => (
              <span
                key={k}
                className={cn(blockReset, "block h-1.5 rounded-b-pui-sm bg-pui-muted ring-1 ring-pui-border")}
                style={{ width: `${100 - (k + 1) * 3}%`, opacity: 1 - k * 0.2 }}
              />
            ))}
          </div>
        ) : null}
      </div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={toggle}
        className={cn(
          controlReset,
          "inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-pui-border bg-pui-background px-4 text-sm font-medium text-pui-foreground shadow-sm transition-colors hover:bg-pui-muted",
          focusRing,
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={cn(blockReset, "size-4 transition-transform duration-300", expanded ? "rotate-180" : null)}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 6l4 4l4-4" />
        </svg>
        {expanded ? closeLabel : openLabel}
      </button>
    </div>
  );
});
