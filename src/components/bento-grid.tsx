"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Columns at the widest breakpoint (cards stack into one column on small screens). Default 3. */
  columns?: 2 | 3 | 4;
  /** Height of one grid row in px. Default 200. */
  rowHeight?: number;
}

export interface BentoCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Small icon shown above the title. */
  icon?: React.ReactNode;
  /** Illustration or live UI filling the top of the card. */
  visual?: React.ReactNode;
  /** Columns the card spans on wide screens. Default 1. */
  colSpan?: 1 | 2 | 3 | 4;
  /** Rows the card spans. Default 1. */
  rowSpan?: 1 | 2 | 3;
  /** Link for the card's call to action; the whole card becomes clickable. */
  href?: string;
  /** Call to action text. Default "Learn more". */
  cta?: React.ReactNode;
}

const COLS: Record<NonNullable<BentoGridProps["columns"]>, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};
const COL_SPAN: Record<NonNullable<BentoCardProps["colSpan"]>, string> = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
  4: "md:col-span-4",
};
const ROW_SPAN: Record<NonNullable<BentoCardProps["rowSpan"]>, string> = {
  1: "md:row-span-1",
  2: "md:row-span-2",
  3: "md:row-span-3",
};

/**
 * Uneven feature grid: important features take more cells, every card has a visual area, a
 * pointer-following highlight and a call to action that slides in on hover or focus.
 */
export const BentoGrid = React.forwardRef<HTMLDivElement, BentoGridProps>(function BentoGrid(
  { columns = 3, rowHeight = 200, className, style, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...props}
      style={{ gridAutoRows: `minmax(${rowHeight}px, auto)`, ...style }}
      className={cn(blockReset, "grid w-full grid-cols-1 gap-4", COLS[columns], className)}
    >
      {children}
    </div>
  );
});

function ArrowRight() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={cn(blockReset, "shrink-0")}>
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

/** One cell of a BentoGrid. */
export const BentoCard = React.forwardRef<HTMLDivElement, BentoCardProps>(function BentoCard(
  { title, description, icon, visual, colSpan = 1, rowSpan = 1, href, cta = "Learn more", className, onPointerMove, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [hover, setHover] = React.useState(false);
  const titleId = React.useId();
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (reduced) return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--pui-bento-x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--pui-bento-y", `${e.clientY - box.top}px`);
  };
  return (
    <div
      ref={ref}
      {...props}
      onPointerMove={move}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHover(false);
      }}
      data-state={hover ? "active" : "idle"}
      className={cn(
        blockReset,
        "group relative isolate flex flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-foreground shadow-sm transition-[border-color,box-shadow] duration-300",
        "hover:border-pui-primary/40 hover:shadow-md focus-within:border-pui-primary/40 motion-reduce:transition-none",
        COL_SPAN[colSpan],
        ROW_SPAN[rowSpan],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          blockReset,
          "pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden",
          "bg-[radial-gradient(360px_circle_at_var(--pui-bento-x,50%)_var(--pui-bento-y,50%),color-mix(in_oklab,var(--pui-primary)_12%,transparent),transparent_70%)]",
        )}
      />
      {visual ? (
        <div aria-hidden="true" className={cn(blockReset, "relative min-h-0 flex-1 overflow-hidden")}>
          <motion.div
            className={cn(blockReset, "flex h-full w-full items-center justify-center")}
            animate={reduced ? undefined : { scale: hover ? 1.04 : 1 }}
            transition={springs.gentle}
          >
            {visual}
          </motion.div>
          <span className={cn(blockReset, "pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-pui-surface to-transparent")} />
        </div>
      ) : (
        <div className={cn(blockReset, "flex-1")} />
      )}
      <div className={cn(blockReset, "flex flex-col gap-1 p-5 pt-3")}>
        <motion.div
          className={cn(blockReset, "flex flex-col gap-1")}
          animate={reduced || !href ? undefined : { y: hover ? -6 : 0 }}
          transition={springs.smooth}
        >
          {icon ? <span className={cn(blockReset, "mb-1 inline-flex size-8 items-center justify-center rounded-pui-md bg-pui-primary/10 text-pui-primary [&_svg]:size-4")}>{icon}</span> : null}
          <h3 id={titleId} className={cn(blockReset, "text-base font-semibold leading-snug tracking-tight")}>
            {title}
          </h3>
          {description ? <p className={cn(blockReset, "text-sm leading-relaxed text-pui-muted-foreground")}>{description}</p> : null}
        </motion.div>
        {href ? (
          <a
            href={href}
            aria-describedby={titleId}
            className={cn(
              blockReset,
              focusRing,
              "inline-flex w-fit items-center gap-1.5 rounded-pui-sm text-sm font-medium text-pui-primary no-underline transition-[opacity,transform] duration-300 motion-reduce:transition-none",
              "md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100",
              "after:absolute after:inset-0 after:content-['']",
            )}
          >
            {cta}
            <ArrowRight />
          </a>
        ) : null}
      </div>
    </div>
  );
});
