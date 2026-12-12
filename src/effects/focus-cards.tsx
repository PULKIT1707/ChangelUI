"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface FocusCardItem {
  /** Stable key. Defaults to the title. */
  id?: string;
  title: string;
  /** Image URL. Without one, a theme gradient fills the card. */
  src?: string;
  /** Alt text for the image. Default "" (the title already names the card). */
  alt?: string;
  /** Second caption line, shown with the title. */
  description?: React.ReactNode;
  /** Small label in the top corner, such as a category or a price. */
  eyebrow?: React.ReactNode;
  /** Makes the card a link. */
  href?: string;
}

export interface FocusCardsProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "onSelect"> {
  items: FocusCardItem[];
  /** Makes cards without an href buttons that report their item. */
  onSelect?: (item: FocusCardItem, index: number) => void;
  /** Blur on the cards that are not in focus, in px. Default 4. */
  blur?: number;
  /** Opacity of the cards that are not in focus, 0-1. Default 0.55. */
  dimOpacity?: number;
  /** Width-to-height ratio of each card. Default 4 / 5. */
  aspectRatio?: number;
  /** Minimum card width in px before the grid wraps. Default 200. */
  minCardWidth?: number;
}

const CARD_GRADIENTS = [
  "linear-gradient(150deg,var(--pui-chart-1),var(--pui-chart-3))",
  "linear-gradient(150deg,var(--pui-chart-2),var(--pui-chart-5))",
  "linear-gradient(150deg,var(--pui-chart-4),var(--pui-chart-6))",
  "linear-gradient(150deg,var(--pui-chart-7),var(--pui-chart-2))",
  "linear-gradient(150deg,var(--pui-chart-8),var(--pui-chart-1))",
  "linear-gradient(150deg,var(--pui-chart-3),var(--pui-chart-7))",
] as const;

/**
 * A grid of image cards where the one under the pointer or keyboard focus stays sharp while the
 * rest blur and dim, and its caption slides up. Touch screens without hover show every caption.
 */
export const FocusCards = React.forwardRef<HTMLUListElement, FocusCardsProps>(function FocusCards(
  { items, onSelect, blur = 4, dimOpacity = 0.55, aspectRatio = 4 / 5, minCardWidth = 200, className, style, onPointerLeave, onBlur, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = React.useState<number | null>(null);
  return (
    <ul
      ref={ref}
      data-active={active ?? undefined}
      {...props}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setActive(null);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
      }}
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minCardWidth}px), 1fr))`, ...style }}
      className={cn(listReset, "grid w-full gap-4", className)}
    >
      {items.map((item, index) => {
        const isActive = active === index;
        const dimmed = active !== null && !isActive;
        const content = (
          <>
            {item.src ? (
              <motion.img
                src={item.src}
                alt={item.alt ?? ""}
                draggable={false}
                animate={{ scale: isActive && !reduced ? 1.06 : 1 }}
                transition={{ duration: 0.6, ease: easings.out }}
                className={cn(blockReset, "absolute inset-0 size-full object-cover")}
              />
            ) : (
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{ backgroundImage: CARD_GRADIENTS[index % CARD_GRADIENTS.length] }}
              />
            )}
            {item.eyebrow ? (
              <span className="absolute start-3 top-3 rounded-full border border-pui-border bg-pui-surface/85 px-2.5 py-1 text-xs font-medium text-pui-surface-foreground backdrop-blur-sm">
                {item.eyebrow}
              </span>
            ) : null}
            <span
              data-shown={isActive ? "" : undefined}
              className={cn(
                "absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-linear-to-t from-pui-foreground/75 via-pui-foreground/35 to-transparent px-4 pt-12 pb-4 text-start",
                "translate-y-3 opacity-0 transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none",
                "data-shown:translate-y-0 data-shown:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100",
              )}
            >
              <span className="text-base font-semibold text-pui-background">{item.title}</span>
              {item.description ? <span className="text-sm text-pui-background/80">{item.description}</span> : null}
            </span>
          </>
        );
        const cardClass = cn(
          "relative block size-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted text-start shadow-pui-sm",
          focusRing,
        );
        return (
          <motion.li
            key={item.id ?? item.title}
            onPointerOver={() => setActive(index)}
            onFocus={() => setActive(index)}
            animate={{
              opacity: dimmed ? dimOpacity : 1,
              filter: dimmed && !reduced ? `blur(${blur}px)` : "blur(0px)",
              scale: dimmed && !reduced ? 0.98 : 1,
            }}
            transition={reduced ? { duration: 0 } : { duration: 0.35, ease: easings.out }}
            style={{ aspectRatio: String(aspectRatio) }}
            className={cn(blockReset, "min-w-0")}
          >
            {item.href ? (
              <a href={item.href} className={cn(blockReset, "no-underline", cardClass)}>
                {content}
              </a>
            ) : onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(item, index)}
                className={cn(controlReset, "cursor-pointer", cardClass)}
              >
                {content}
              </button>
            ) : (
              <div className={cn(blockReset, cardClass)}>{content}</div>
            )}
          </motion.li>
        );
      })}
    </ul>
  );
});
