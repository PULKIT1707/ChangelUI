"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface FlowingMenuItem {
  label: string;
  href: string;
  /** Image shown between repeats of the label in the flowing strip. */
  image?: string;
  /** Short line shown at the end of the row, e.g. a count or a year. */
  meta?: string;
}

export interface FlowingMenuProps extends React.HTMLAttributes<HTMLElement> {
  items: FlowingMenuItem[];
  /** Accessible name of the navigation. Default "Menu". */
  label?: string;
  /** Seconds for one loop of the flowing strip (4..60). Default 14. */
  duration?: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

function Row({ item, duration, reduced }: { item: FlowingMenuItem; duration: number; reduced: boolean }) {
  const [from, setFrom] = React.useState<"top" | "bottom" | null>(null);
  const [open, setOpen] = React.useState(false);
  const enter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setFrom(e.clientY - r.top < r.height / 2 ? "top" : "bottom");
    setOpen(true);
  };
  const strip = Array.from({ length: 4 }, (_, i) => (
    <React.Fragment key={i}>
      <span className="whitespace-nowrap px-4">{item.label}</span>
      {item.image ? (
        <span
          className="inline-block h-[0.9em] w-[2.4em] shrink-0 rounded-full bg-cover bg-center"
          style={{ backgroundImage: `url(${JSON.stringify(item.image)})` }}
        />
      ) : (
        <span className="inline-block size-[0.35em] shrink-0 rounded-full bg-current" />
      )}
    </React.Fragment>
  ));
  const offset = from === "bottom" ? "101%" : "-101%";
  return (
    <li className="relative overflow-hidden border-t border-pui-border last:border-b">
      <a
        href={item.href}
        onPointerEnter={enter}
        onPointerLeave={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setFrom(e.clientY - r.top < r.height / 2 ? "top" : "bottom");
          setOpen(false);
        }}
        onFocus={() => {
          setFrom("bottom");
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        className={cn(
          blockReset,
          "relative flex items-center justify-between gap-4 px-4 py-5 font-pui-display text-3xl font-semibold tracking-tight text-pui-foreground no-underline sm:text-4xl",
          focusRing,
          "focus-visible:ring-inset",
        )}
      >
        <span>{item.label}</span>
        {item.meta ? <span className="font-pui-sans text-sm font-normal text-pui-muted-foreground">{item.meta}</span> : null}
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ y: open ? "0%" : offset }}
          transition={reduced ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 flex items-center overflow-hidden bg-pui-primary text-pui-primary-foreground"
        >
          <motion.span
            className="flex items-center"
            animate={reduced || !open ? { x: "0%" } : { x: ["0%", "-50%"] }}
            transition={reduced || !open ? { duration: 0 } : { duration, ease: "linear", repeat: Infinity }}
          >
            {strip}
            {strip}
          </motion.span>
        </motion.span>
      </a>
    </li>
  );
}

/**
 * Big editorial menu: hovering a row floods it from the edge the pointer came in on with a strip
 * of the label and image that keeps flowing sideways. Works as a site menu, a project index or a
 * category list, and stays a plain list of links for keyboards and screen readers.
 */
export const FlowingMenu = React.forwardRef<HTMLElement, FlowingMenuProps>(function FlowingMenu(
  { items, label = "Menu", duration = 14, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const secs = clamp(duration, 4, 60);
  return (
    <nav ref={ref} aria-label={label} data-state={reduced ? "static" : "animated"} {...props} className={cn(blockReset, "w-full", className)}>
      <ul className={cn(listReset)}>
        {items.map((item) => (
          <Row key={item.href + item.label} item={item} duration={secs} reduced={reduced} />
        ))}
      </ul>
    </nav>
  );
});
