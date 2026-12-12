"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface CardNavLink {
  label: string;
  href: string;
}
export interface CardNavGroup {
  title: string;
  links: CardNavLink[];
  /** Short line under the title. */
  description?: string;
  /** Card accent; any CSS color or token. Default cycles chart-1..chart-3. */
  color?: string;
}
export interface CardNavProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  groups: CardNavGroup[];
  /** Brand mark in the middle of the bar. */
  logo?: React.ReactNode;
  /** Call to action on the right of the bar. */
  cta?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Accessible name of the navigation. Default "Main". */
  label?: string;
}
const ACCENTS = ["var(--pui-chart-1)", "var(--pui-chart-2)", "var(--pui-chart-3)"];
/** Card accent for group `index`: its own color, else the default cycle. Exported for tests. */
export function cardNavAccent(group: Pick<CardNavGroup, "color">, index: number): string {
  return group.color ?? ACCENTS[index % ACCENTS.length]!;
}
/**
 * A compact top bar that expands in place into a row of category cards, each with its own links.
 * Products with several areas (product, docs, company) get a scannable overview instead of a stack
 * of plain dropdowns, and it works the same on mobile. The toggle is a disclosure button; Escape or
 * a click outside closes it and returns focus to the toggle. The cards rise in a short stagger;
 * reduced motion opens it without the height animation or the stagger. Server-renders collapsed.
 */
export const CardNav = React.forwardRef<HTMLElement, CardNavProps>(function CardNav(
  { groups, logo, cta, open: openProp, defaultOpen = false, onOpenChange, label = "Main", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const panelId = `${React.useId()}cards`;
  const rootRef = React.useRef<HTMLElement>(null);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  React.useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (rootRef.current && event.target instanceof Node && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !(event.target instanceof Node) || !rootRef.current?.contains(event.target)) return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  return (
    <nav
      ref={mergedRef}
      aria-label={label}
      data-state={open ? "open" : "closed"}
      {...props}
      className={cn(
        blockReset,
        "w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-foreground shadow-sm",
        className,
      )}
    >
      <div className={cn(blockReset, "grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-3 px-3")}>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className={cn(
            blockReset,
            focusRing,
            "group/cn inline-flex size-9 cursor-pointer flex-col items-center justify-center gap-1.5 justify-self-start rounded-pui-md hover:bg-pui-muted",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              blockReset,
              "block h-0.5 w-5 rounded-pui-full bg-current transition-transform duration-(--pui-duration-base) group-aria-expanded/cn:translate-y-1 group-aria-expanded/cn:rotate-45",
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              blockReset,
              "block h-0.5 w-5 rounded-pui-full bg-current transition-transform duration-(--pui-duration-base) group-aria-expanded/cn:-translate-y-1 group-aria-expanded/cn:-rotate-45",
            )}
          />
        </button>
        <div className={cn(blockReset, "flex items-center justify-center")}>{logo}</div>
        <div className={cn(blockReset, "flex items-center justify-self-end")}>{cta}</div>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="cards"
            id={panelId}
            data-pui-card-nav-panel=""
            className={cn(blockReset, "overflow-hidden")}
            initial={reduced ? { opacity: 0 } : { height: 0 }}
            animate={reduced ? { opacity: 1 } : { height: "auto", transition: springs.layout }}
            exit={reduced ? { opacity: 0 } : { height: 0, transition: { duration: durations.base, ease: easings.inOut } }}
          >
            <ul className={cn(blockReset, "m-0 grid list-none gap-2 p-2 pt-0 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]")}>
              {groups.map((group, i) => {
                const accent = cardNavAccent(group, i);
                return (
                  <motion.li
                    key={group.title}
                    className={cn(blockReset, "flex min-h-36 flex-col gap-3 rounded-pui-lg border p-4")}
                    style={{
                      background: `color-mix(in oklab, ${accent} 14%, var(--pui-surface))`,
                      borderColor: `color-mix(in oklab, ${accent} 30%, transparent)`,
                    }}
                    initial={reduced ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: durations.slow, ease: easings.out, delay: 0.08 + i * 0.06 } }}
                  >
                    <div className={cn(blockReset, "flex flex-col gap-0.5")}>
                      <span className={cn(blockReset, "flex items-center gap-2 text-base font-semibold tracking-tight")}>
                        <span aria-hidden="true" className={cn(blockReset, "size-2 rounded-pui-full")} style={{ background: accent }} />
                        {group.title}
                      </span>
                      {group.description ? (
                        <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{group.description}</span>
                      ) : null}
                    </div>
                    <ul aria-label={group.title} className={cn(blockReset, "m-0 mt-auto flex list-none flex-col gap-0.5 p-0")}>
                      {group.links.map((link) => (
                        <li key={link.href + link.label}>
                          <a
                            href={link.href}
                            className={cn(
                              blockReset,
                              focusRing,
                              "group/cl inline-flex items-center gap-1.5 rounded-pui-sm py-0.5 text-sm text-pui-foreground no-underline hover:underline",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(blockReset, "text-pui-muted-foreground transition-transform duration-(--pui-duration-fast) motion-safe:group-hover/cl:translate-x-0.5")}
                            >
                              ↗
                            </span>
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </nav>
  );
});
