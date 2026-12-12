"use client";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import * as React from "react";
import { useFocusTrap } from "../hooks/use-focus-trap";
import { cn } from "../lib/cn";
import { XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { Portal } from "../lib/portal";
import { useScrollLock } from "../lib/scroll-lock";
import { blockReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface StaggeredMenuItem {
  label: string;
  href: string;
  /** Short line under the label. */
  description?: string;
}
export interface StaggeredMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  items: StaggeredMenuItem[];
  /** Colored panels that sweep in before the menu, outermost first. Default chart-1 and chart-2. */
  colors?: string[];
  /** Edge the menu slides in from. Default "right". */
  side?: "left" | "right";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when a link is chosen; the menu closes either way. */
  onItemSelect?: (item: StaggeredMenuItem) => void;
  /** Accessible name of the menu and the toggle text. Default "Menu". */
  label?: string;
  /** Extra content at the bottom of the panel, such as social links or a sign-in button. */
  footer?: React.ReactNode;
  /** Cover the nearest positioned ancestor instead of the viewport (no portal, no scroll lock). Default false. */
  contained?: boolean;
}
const DEFAULT_COLORS = ["var(--pui-chart-1)", "var(--pui-chart-2)"];
const STEP = 0.07;
/** Entrance delay in seconds of link `index` after `layers` colored panels. Exported for tests. */
export function staggeredMenuDelay(layers: number, index: number): number {
  return Math.round(((layers + 1) * STEP + 0.05 + index * 0.05) * 1000) / 1000;
}
interface LayerProps {
  id: string;
  items: StaggeredMenuItem[];
  colors: string[];
  side: "left" | "right";
  label: string;
  footer?: React.ReactNode;
  contained: boolean;
  reduced: boolean;
  onClose: () => void;
  onSelect: (item: StaggeredMenuItem) => void;
  toggleRef: React.RefObject<HTMLButtonElement | null>;
}
function MenuLayer({ id, items, colors, side, label, footer, contained, reduced, onClose, onSelect, toggleRef }: LayerProps) {
  const isPresent = useIsPresent();
  const panelRef = React.useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, { active: isPresent, returnFocus: isPresent ? false : toggleRef });
  useScrollLock(isPresent && !contained);
  const off = side === "right" ? "100%" : "-100%";
  const edge = side === "right" ? "right-0" : "left-0";
  const width = "w-full max-w-md";
  const exit = { duration: durations.fast, ease: easings.inQuint };
  return (
    <div
      data-pui-staggered-menu=""
      data-state={isPresent ? "open" : "closed"}
      className={cn(blockReset, contained ? "absolute" : "fixed", "inset-0 z-(--pui-z-overlay) overflow-hidden")}
    >
      <motion.div
        aria-hidden="true"
        className={cn(blockReset, "absolute inset-0 bg-pui-overlay")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: durations.base } }}
        exit={{ opacity: 0, transition: exit }}
        onClick={onClose}
      />
      {!reduced &&
        colors.map((c, i) => (
          <motion.div
            key={`${c}-${i}`}
            aria-hidden="true"
            data-pui-staggered-layer=""
            className={cn(blockReset, "absolute inset-y-0", edge, width)}
            style={{ background: c }}
            initial={{ x: off }}
            animate={{ x: 0, transition: { duration: durations.page, ease: easings.outExpo, delay: i * STEP } }}
            exit={{ x: off, transition: { ...exit, delay: (colors.length - i) * 0.03 } }}
          />
        ))}
      <motion.div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal={contained ? undefined : true}
        aria-label={label}
        className={cn(blockReset, "absolute inset-y-0 flex flex-col bg-pui-surface text-pui-foreground shadow-xl", edge, width)}
        initial={reduced ? { opacity: 0 } : { x: off }}
        animate={
          reduced
            ? { opacity: 1, transition: { duration: durations.base } }
            : { x: 0, transition: { duration: durations.page, ease: easings.outExpo, delay: colors.length * STEP } }
        }
        exit={reduced ? { opacity: 0, transition: exit } : { x: off, transition: exit }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            onClose();
          }
        }}
      >
        <div className={cn(blockReset, "flex items-center justify-between px-6 pt-5")}>
          <span className={cn(blockReset, "text-xs font-medium uppercase tracking-widest text-pui-muted-foreground")}>{label}</span>
          <button
            type="button"
            aria-label={`Close ${label.toLowerCase()}`}
            onClick={onClose}
            className={cn(
              blockReset,
              focusRing,
              "inline-flex size-9 cursor-pointer items-center justify-center rounded-pui-full text-pui-foreground hover:bg-pui-muted",
            )}
          >
            <XIcon className="size-4" />
          </button>
        </div>
        <nav aria-label={label} className={cn(blockReset, "flex-1 overflow-y-auto px-6 py-6")}>
          <ol className={cn(blockReset, "m-0 flex list-none flex-col gap-1 p-0")}>
            {items.map((item, i) => (
              <motion.li
                key={item.href + item.label}
                className={cn(blockReset, "overflow-hidden")}
                initial={reduced ? false : { opacity: 0, y: "60%" }}
                animate={{ opacity: 1, y: 0, transition: { duration: durations.slow, ease: easings.out, delay: staggeredMenuDelay(colors.length, i) } }}
              >
                <a
                  href={item.href}
                  onClick={() => onSelect(item)}
                  className={cn(
                    blockReset,
                    focusRing,
                    "group/sm flex items-baseline gap-4 rounded-pui-md py-2 text-pui-foreground no-underline",
                  )}
                >
                  <span className={cn(blockReset, "w-6 shrink-0 font-mono text-xs tabular-nums text-pui-muted-foreground")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={cn(blockReset, "flex min-w-0 flex-col")}>
                    <span
                      className={cn(
                        blockReset,
                        "text-3xl font-semibold tracking-tight transition-[color,translate] duration-(--pui-duration-base) group-hover/sm:text-pui-primary motion-safe:group-hover/sm:translate-x-1",
                      )}
                    >
                      {item.label}
                    </span>
                    {item.description ? (
                      <span className={cn(blockReset, "mt-0.5 text-sm text-pui-muted-foreground")}>{item.description}</span>
                    ) : null}
                  </span>
                </a>
              </motion.li>
            ))}
          </ol>
        </nav>
        {footer ? <div className={cn(blockReset, "border-t border-pui-border px-6 py-4")}>{footer}</div> : null}
      </motion.div>
    </div>
  );
}
/**
 * A full-height navigation menu that opens with colored panels sweeping in one after another, then
 * the links rising in a stagger. For marketing sites, portfolios and mobile navs that should feel
 * crafted instead of a plain drawer. The panel is a dialog with a focus trap, Escape and backdrop
 * close, and focus returns to the toggle. Reduced motion skips the colored sweep and the stagger
 * and fades the panel. Renders only the toggle on the server.
 */
export const StaggeredMenu = React.forwardRef<HTMLDivElement, StaggeredMenuProps>(function StaggeredMenu(
  {
    items,
    colors = DEFAULT_COLORS,
    side = "right",
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onItemSelect,
    label = "Menu",
    footer,
    contained = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = `${React.useId()}menu`;
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const layer = (
    <AnimatePresence>
      {open ? (
        <MenuLayer
          key="menu"
          id={id}
          items={items}
          colors={colors}
          side={side}
          label={label}
          footer={footer}
          contained={contained}
          reduced={reduced}
          toggleRef={toggleRef}
          onClose={() => setOpen(false)}
          onSelect={(item) => {
            onItemSelect?.(item);
            setOpen(false);
          }}
        />
      ) : null}
    </AnimatePresence>
  );
  return (
    <div ref={ref} data-state={open ? "open" : "closed"} {...props} className={cn(blockReset, "inline-flex", className)}>
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        onClick={() => setOpen(!open)}
        className={cn(
          blockReset,
          focusRing,
          "group/smt inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-pui-full border border-pui-border bg-pui-surface px-4 text-sm font-medium text-pui-foreground hover:bg-pui-muted",
        )}
      >
        {label}
        <span aria-hidden="true" className={cn(blockReset, "relative block h-2.5 w-4")}>
          <span
            className={cn(
              blockReset,
              "absolute left-0 top-0 h-0.5 w-4 rounded-pui-full bg-current transition-transform duration-(--pui-duration-base) group-aria-expanded/smt:translate-y-1 group-aria-expanded/smt:rotate-45",
            )}
          />
          <span
            className={cn(
              blockReset,
              "absolute bottom-0 left-0 h-0.5 w-4 rounded-pui-full bg-current transition-transform duration-(--pui-duration-base) group-aria-expanded/smt:-translate-y-1 group-aria-expanded/smt:-rotate-45",
            )}
          />
        </span>
      </button>
      {contained ? layer : <Portal>{layer}</Portal>}
    </div>
  );
});
