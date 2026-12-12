"use client";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import * as React from "react";
import { buttonBase, buttonPress, iconButtonSizes } from "../lib/button-styles";
import { cn } from "../lib/cn";
import { ArrowUpIcon } from "../lib/icons";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { Size } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface BackToTopProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Pixels scrolled before the button appears. Default 400. */
  threshold?: number;
  /** Scroll box to watch and scroll. Defaults to the window. */
  container?: React.RefObject<HTMLElement | null>;
  /**
   * Where keyboard focus goes after scrolling: a CSS selector or a ref. Defaults to the first `h1`
   * in the scroll box (or the page), so keyboard users land at the top too.
   */
  focusTarget?: string | React.RefObject<HTMLElement | null>;
  /** Accessible name. Default "Back to top". */
  label?: string;
  /** Draw a ring that fills with scroll progress. Default true. */
  showProgress?: boolean;
  /** "fixed" (default) pins it to the viewport corner, "sticky" to the scroll box, "inline" leaves it in flow. */
  placement?: "fixed" | "sticky" | "inline";
  size?: Size;
}

function resolveTarget(
  target: BackToTopProps["focusTarget"],
  scope: ParentNode,
): HTMLElement | null {
  if (target && typeof target !== "string") return target.current;
  return scope.querySelector<HTMLElement>(target ?? "h1");
}

/**
 * A round button that appears once the reader is deep in a long page, fills a ring with scroll
 * progress, scrolls back to the top on click and moves focus there, so keyboard and screen-reader
 * users are not left on a button that just vanished.
 */
export const BackToTop = React.forwardRef<HTMLButtonElement, BackToTopProps>(function BackToTop(
  {
    threshold = 400,
    container,
    focusTarget,
    label = "Back to top",
    showProgress = true,
    placement = "fixed",
    size = "lg",
    className,
    onClick,
    type = "button",
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const { scrollY, scrollYProgress } = useScroll({ container });
  const [visible, setVisible] = React.useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > threshold));
  React.useEffect(() => {
    setVisible(scrollY.get() > threshold);
  }, [scrollY, threshold]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const box = container?.current;
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    if (box) box.scrollTo({ top: 0, behavior });
    else window.scrollTo({ top: 0, behavior });
    const el = resolveTarget(focusTarget, box ?? document);
    if (el) {
      if (!el.hasAttribute("tabindex") && el.tabIndex < 0) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
  };

  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      aria-hidden={visible ? undefined : true}
      tabIndex={visible ? undefined : -1}
      data-state={visible ? "visible" : "hidden"}
      onClick={handleClick}
      {...props}
      className={cn(
        controlReset,
        buttonBase,
        buttonPress,
        iconButtonSizes[size],
        focusRing,
        "rounded-pui-full border border-pui-border bg-pui-surface text-pui-foreground shadow-pui-lg hover:bg-pui-muted",
        "transition-[opacity,translate,background-color] duration-(--pui-duration-slow) ease-pui-out motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
        placement === "fixed" && "fixed right-6 bottom-6 z-(--pui-z-popover)",
        placement === "sticky" && "sticky bottom-4 ml-auto flex",
        className,
      )}
    >
      {showProgress ? (
        <svg aria-hidden="true" viewBox="0 0 40 40" className={cn(blockReset, "absolute inset-0 size-full -rotate-90")}>
          <circle cx="20" cy="20" r="18" fill="none" strokeWidth="2" className="stroke-pui-border" />
          <motion.circle
            cx="20"
            cy="20"
            r="18"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            className="stroke-pui-primary"
            style={{ pathLength: scrollYProgress }}
          />
        </svg>
      ) : null}
      <ArrowUpIcon aria-hidden="true" className="relative size-[45%]" />
    </button>
  );
});
