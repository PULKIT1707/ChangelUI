"use client";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CollapsingHeaderProps extends Omit<MotionSafeHTMLProps<HTMLElement>, "title"> {
  title: React.ReactNode;
  /** Small line under the large title, for example "12 unread". Hidden once collapsed. */
  subtitle?: React.ReactNode;
  /** Left of the compact bar, for example a back button. */
  leading?: React.ReactNode;
  /** Right of the compact bar, for example icon buttons. */
  actions?: React.ReactNode;
  /** Content under the large title, for example a search field or segmented control. */
  children?: React.ReactNode;
  /** Scroll box the header sits at the top of. Default: the window. */
  scrollContainer?: React.RefObject<HTMLElement | null>;
  /** Scroll distance in px over which the title collapses. Default 44. */
  collapseDistance?: number;
  /** Heading level of the title. Default 1. */
  level?: 1 | 2 | 3;
}

/**
 * The iOS-style large title that hands off to a compact centered title as you scroll: the big
 * title shrinks and fades, the bar title fades in, and a hairline and blur appear only once
 * content is underneath. Screen readers get one real heading, and reduced motion swaps the
 * transition for an instant switch.
 */
export const CollapsingHeader = React.forwardRef<HTMLElement, CollapsingHeaderProps>(function CollapsingHeader(
  { title, subtitle, leading, actions, children, scrollContainer, collapseDistance = 44, level = 1, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const { scrollY } = useScroll(scrollContainer ? { container: scrollContainer } : undefined);
  const distance = Math.max(8, collapseDistance);
  const progress = useTransform(scrollY, [0, distance], [0, 1], { clamp: true });
  const bigOpacity = useTransform(progress, [0, 0.7], [1, 0]);
  const bigScale = useTransform(progress, [0, 1], [1, 0.92]);
  const barOpacity = useTransform(progress, [0.6, 1], [0, 1]);
  const [collapsed, setCollapsed] = React.useState(false);
  useMotionValueEvent(progress, "change", (p) => setCollapsed(p >= 0.98));
  const Heading = ({ 1: "h1", 2: "h2", 3: "h3" } as const)[level];
  // The header is sticky with a negative top equal to the large-title block, and the bar inside it
  // is sticky at 0, so once the title has scrolled away the bar stays pinned over where it was.
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const [hide, setHide] = React.useState(0);
  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const measure = () => setHide(el.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header ref={ref} data-collapsed={collapsed ? "" : undefined} {...props}
      style={{ top: -hide, ...style }}
      className={cn(blockReset, "sticky z-10 text-pui-foreground", className)}
    >
      <div
        className={cn(
          blockReset,
          "sticky top-0 z-10 grid h-11 grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 transition-[background-color,border-color] duration-(--pui-duration-base)",
          collapsed ? "border-b border-pui-border bg-pui-background/80 backdrop-blur-md" : "border-b border-transparent",
        )}
      >
        <div className={cn(blockReset, "flex min-w-0 items-center justify-start gap-1")}>{leading}</div>
        <motion.div
          aria-hidden="true"
          style={reduced ? { opacity: collapsed ? 1 : 0 } : { opacity: barOpacity }}
          className={cn(blockReset, "max-w-[50vw] truncate text-[15px] font-semibold")}
        >
          {title}
        </motion.div>
        <div className={cn(blockReset, "flex min-w-0 items-center justify-end gap-1")}>{actions}</div>
      </div>
      <div ref={sectionRef} className={cn(blockReset, "px-4 pb-2")}>
        <motion.div
          className={cn(blockReset)}
          style={reduced ? { opacity: collapsed ? 0 : 1 } : { opacity: bigOpacity, scale: bigScale, originX: 0, originY: 1 }}
        >
          <Heading className={cn(blockReset, "text-[32px] font-bold leading-tight tracking-tight")}>{title}</Heading>
          {subtitle ? <p className={cn(blockReset, "mt-0.5 text-sm text-pui-muted-foreground")}>{subtitle}</p> : null}
        </motion.div>
        {children ? <div className={cn(blockReset, "mt-3")}>{children}</div> : null}
      </div>
    </header>
  );
});
