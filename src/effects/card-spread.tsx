"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CardSpreadItem {
  /** Stable key. Defaults to the title. */
  id?: string;
  title: string;
  /** Image URL. Without one, a theme gradient fills the card. */
  src?: string;
  /** Alt text for the image. Default "" (the title already names the card). */
  alt?: string;
  /** Second caption line. */
  description?: React.ReactNode;
  /** Makes the card a link. */
  href?: string;
}

export interface CardSpreadProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "onSelect"> {
  items: CardSpreadItem[];
  /** Makes cards without an href buttons that report their item. */
  onSelect?: (item: CardSpreadItem, index: number) => void;
  /** "fan" opens like a hand of cards, "row" deals them side by side. Default "fan". */
  layout?: "fan" | "row";
  /** Controlled open state. Without it the deck opens on hover, keyboard focus or a first tap. */
  open?: boolean;
  /** Called when hover, focus or a tap would open or close the deck. */
  onOpenChange?: (open: boolean) => void;
  /** Card width in px. Default 150. */
  cardWidth?: number;
  /** Width-to-height ratio of each card. Default 3 / 4. */
  aspectRatio?: number;
  /** Degrees between neighbouring cards in the fan. Default 10. */
  spread?: number;
}

const CARD_GRADIENTS = [
  "linear-gradient(150deg,var(--pui-chart-1),var(--pui-chart-3))",
  "linear-gradient(150deg,var(--pui-chart-2),var(--pui-chart-5))",
  "linear-gradient(150deg,var(--pui-chart-4),var(--pui-chart-6))",
  "linear-gradient(150deg,var(--pui-chart-7),var(--pui-chart-2))",
  "linear-gradient(150deg,var(--pui-chart-8),var(--pui-chart-1))",
] as const;

interface Pose {
  x: number;
  y: number;
  rotate: number;
  scale: number;
}

/** Where card `i` of `n` sits. Offsets are measured from the deck's center. */
function pose(i: number, n: number, open: boolean, layout: "fan" | "row", width: number, spread: number, lifted: boolean): Pose {
  const k = i - (n - 1) / 2;
  if (!open) return { x: k * 4, y: Math.abs(k) * 3, rotate: k * 2.5, scale: 1 };
  if (layout === "row") return { x: k * (width + 12), y: lifted ? -10 : 0, rotate: 0, scale: lifted ? 1.04 : 1 };
  return { x: k * width * 0.5, y: k * k * 5 + (lifted ? -16 : 0), rotate: k * spread, scale: lifted ? 1.05 : 1 };
}

/**
 * A compact stack of cards that fans out (or deals into a row) on hover, keyboard focus or a first
 * tap, so a few previews fit in the space of one. The card under the pointer lifts to the front.
 */
export const CardSpread = React.forwardRef<HTMLUListElement, CardSpreadProps>(function CardSpread(
  {
    items,
    onSelect,
    layout = "fan",
    open: openProp,
    onOpenChange,
    cardWidth = 150,
    aspectRatio = 3 / 4,
    spread = 10,
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [openState, setOpenState] = React.useState(false);
  const [lifted, setLifted] = React.useState<number | null>(null);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    if (next === open) return;
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  const n = items.length;
  const width = Math.max(60, Number.isFinite(cardWidth) ? cardWidth : 150);
  const ratio = aspectRatio > 0 ? aspectRatio : 3 / 4;
  const height = width / ratio;
  const angle = Number.isFinite(spread) ? spread : 10;
  // Reserve the open footprint so the page doesn't reflow when the deck opens.
  const half = (n - 1) / 2;
  const reachX = layout === "row" ? half * (width + 12) : half * width * 0.5 + Math.sin((half * angle * Math.PI) / 180) * height * 0.5;
  const reachY = layout === "row" ? 16 : half * half * 5 + 24;
  const transition = reduced ? { duration: 0 } : springs.smooth;
  return (
    <ul
      ref={ref}
      data-state={open ? "open" : "closed"}
      data-layout={layout}
      {...props}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== "touch") setOpen(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setLifted(null);
        if (event.pointerType !== "touch") setOpen(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setOpen(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setLifted(null);
          setOpen(false);
        }
      }}
      style={{ width: width + reachX * 2, height: height + reachY + 16, ...style }}
      className={cn(listReset, "relative mx-auto max-w-full", className)}
    >
      {items.map((item, i) => {
        const isLifted = open && lifted === i;
        const target = pose(i, n, open, layout, width, angle, isLifted);
        const cardClass = cn(
          "relative block size-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted text-start shadow-pui-md",
          focusRing,
        );
        const content = (
          <>
            {item.src ? (
              <img src={item.src} alt={item.alt ?? ""} draggable={false} className={cn(blockReset, "absolute inset-0 size-full object-cover")} />
            ) : (
              <span aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: CARD_GRADIENTS[i % CARD_GRADIENTS.length] }} />
            )}
            <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-linear-to-t from-pui-foreground/75 via-pui-foreground/35 to-transparent px-3 pt-8 pb-3">
              <span className="text-sm font-semibold text-pui-background">{item.title}</span>
              {item.description ? <span className="text-xs text-pui-background/80">{item.description}</span> : null}
            </span>
          </>
        );
        // Escape folds the deck back while a card keeps focus.
        const onCardKeyDown = (event: React.KeyboardEvent) => {
          if (event.key === "Escape" && open) setOpen(false);
        };
        // While closed, a tap opens the deck instead of picking the top card.
        const guard = (event: React.MouseEvent) => {
          if (open) return false;
          event.preventDefault();
          setOpen(true);
          return true;
        };
        return (
          <motion.li
            key={item.id ?? item.title}
            initial={false}
            animate={{ ...target, zIndex: isLifted ? n + 1 : n - Math.round(Math.abs(i - half) * 2) }}
            transition={transition}
            onPointerEnter={() => setLifted(i)}
            onFocus={() => setLifted(i)}
            style={{
              width,
              height,
              left: `calc(50% - ${width / 2}px)`,
              top: 8,
              transformOrigin: layout === "fan" ? "50% 120%" : "50% 50%",
            }}
            className={cn(blockReset, "absolute")}
          >
            {item.href ? (
              <a
                href={item.href}
                onKeyDown={onCardKeyDown}
                onClick={(event) => {
                  guard(event);
                }}
                className={cn(blockReset, "no-underline", cardClass)}
              >
                {content}
              </a>
            ) : onSelect ? (
              <button
                type="button"
                onKeyDown={onCardKeyDown}
                onClick={(event) => {
                  if (!guard(event)) onSelect(item, i);
                }}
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
