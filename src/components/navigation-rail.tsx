"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface NavigationRailItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** Unread count or dot; numbers above 99 show "99+". `true` shows a dot. */
  badge?: number | boolean;
  /** Render the destination as a link. */
  href?: string;
  disabled?: boolean;
}

export interface NavigationRailProps extends Omit<MotionSafeHTMLProps<HTMLElement>, "onChange" | "defaultValue"> {
  items: NavigationRailItem[];
  value?: string;
  /** Default: the first item. */
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Labels next to the icons instead of under them. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Show the menu button that toggles `expanded`. Default true. */
  collapsible?: boolean;
  /** Primary action above the destinations, for example a compose button. */
  action?: React.ReactNode;
  /** Content pinned to the bottom, for example settings or the account avatar. */
  footer?: React.ReactNode;
  /** Accessible name of the navigation landmark. Default "Main". */
  label?: string;
  /** Default "Expand navigation" / "Collapse navigation". */
  expandLabel?: string;
  collapseLabel?: string;
}

function badgeText(badge: number | boolean | undefined): string | null {
  if (typeof badge !== "number" || badge <= 0) return null;
  return badge > 99 ? "99+" : String(badge);
}

function MenuGlyph({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={cn(blockReset, "size-5")}>
      {open ? <path d="M4 6h16M4 12h10M4 18h16" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
    </svg>
  );
}

/**
 * Side navigation for tablet and desktop apps: icon destinations with a spring-sliding active pill,
 * unread badges, an optional primary action, and a menu button that expands the rail to show labels
 * beside the icons. Arrow keys move between destinations and only the active one is a tab stop.
 */
export const NavigationRail = React.forwardRef<HTMLElement, NavigationRailProps>(function NavigationRail(
  {
    items,
    value: valueProp,
    defaultValue,
    onValueChange,
    expanded: expandedProp,
    defaultExpanded = false,
    onExpandedChange,
    collapsible = true,
    action,
    footer,
    label = "Main",
    expandLabel = "Expand navigation",
    collapseLabel = "Collapse navigation",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const layoutId = `pui-rail-${React.useId()}`;
  const [value, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? items[0]?.id ?? "",
    onChange: onValueChange,
    name: "NavigationRail",
  });
  const [expanded, setExpanded] = useControllableState({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
    name: "expanded",
  });
  const enabledIds = items.filter((i) => !i.disabled).map((i) => i.id);
  const tabStop = enabledIds.includes(value) ? value : enabledIds[0];
  const listRef = React.useRef<HTMLUListElement>(null);

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const els = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-rail-item]:not([aria-disabled='true'])") ?? [])];
    const index = els.indexOf(document.activeElement as HTMLElement);
    if (index === -1) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? els.length - 1
          : (index + (event.key === "ArrowDown" ? 1 : -1) + els.length) % els.length;
    els[next]?.focus();
  };

  return (
    <motion.nav
      ref={ref}
      aria-label={label}
      {...props}
      data-expanded={expanded ? "" : undefined}
      initial={false}
      animate={{ width: expanded ? 220 : 88 }}
      transition={reduced ? { duration: 0 } : springs.smooth}
      className={cn(
        blockReset,
        "flex h-full shrink-0 flex-col gap-3 overflow-hidden border-r border-pui-border bg-pui-surface py-3 text-pui-foreground",
        className,
      )}
    >
      {collapsible || action ? (
        <div className={cn(blockReset, "flex flex-col gap-3", expanded ? "items-start px-3" : "items-center px-2")}>
          {collapsible ? (
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={expanded ? collapseLabel : expandLabel}
              onClick={() => setExpanded(!expanded)}
              className={cn(
                controlReset,
                focusRing,
                "inline-flex size-10 cursor-pointer items-center justify-center rounded-pui-full text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground",
              )}
            >
              <MenuGlyph open={expanded} />
            </button>
          ) : null}
          {action ? <div className={cn(blockReset, expanded ? "w-full" : "")}>{action}</div> : null}
        </div>
      ) : null}
      <ul ref={listRef} className={cn(listReset, "flex flex-col gap-1", expanded ? "px-3" : "px-2")}>
        {items.map((item) => {
          const active = item.id === value;
          const count = badgeText(item.badge);
          const dot = item.badge === true;
          const name = count ? `${item.label}, ${count} new` : dot ? `${item.label}, new activity` : item.label;
          const badge =
            count || dot ? (
              <span
                data-pui-badge=""
                aria-hidden="true"
                className={cn(
                  blockReset,
                  "absolute inline-flex items-center justify-center rounded-pui-full bg-pui-danger font-semibold leading-none text-pui-danger-foreground ring-2 ring-pui-surface",
                  dot ? "-right-0.5 -top-0.5 size-2" : "-right-2 -top-1.5 h-4 min-w-4 px-1 text-[10px] tabular-nums",
                )}
              >
                {count}
              </span>
            ) : null;
          const content = (
            <>
              <span
                className={cn(
                  blockReset,
                  "relative inline-flex h-8 shrink-0 items-center justify-center rounded-pui-full",
                  expanded ? "w-8" : "w-14",
                )}
              >
                {active && !expanded ? (
                  <motion.span
                    layoutId={reduced ? undefined : layoutId}
                    aria-hidden="true"
                    transition={springs.snappy}
                    className={cn(blockReset, "absolute inset-0 rounded-pui-full bg-pui-primary/14")}
                  />
                ) : null}
                <span aria-hidden="true" className={cn(blockReset, "relative inline-flex size-5 items-center justify-center [&_svg]:size-5")}>
                  {item.icon}
                  {badge}
                </span>
              </span>
              <span
                className={cn(
                  blockReset,
                  "relative truncate font-medium leading-none",
                  expanded ? "text-sm" : "max-w-full text-[11px]",
                )}
              >
                {item.label}
              </span>
            </>
          );
          const itemClass = cn(
            focusRing,
            "relative flex w-full cursor-pointer items-center rounded-pui-xl no-underline transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-45",
            expanded ? "h-11 flex-row gap-3 px-2" : "min-h-14 flex-col justify-center gap-1 py-1",
            active ? "text-pui-primary-text" : "text-pui-muted-foreground hover:text-pui-foreground",
            expanded && !active && "hover:bg-pui-muted",
          );
          const shared = {
            "data-rail-item": "",
            "aria-label": name,
            "aria-current": active ? ("page" as const) : undefined,
            "aria-disabled": item.disabled || undefined,
            "data-state": active ? "active" : "inactive",
            tabIndex: item.id === tabStop ? 0 : -1,
            onKeyDown,
            onClick: (event: React.MouseEvent) => {
              if (item.disabled) {
                event.preventDefault();
                return;
              }
              setValue(item.id);
            },
          };
          return (
            <li key={item.id} className={cn(blockReset, "relative")}>
              {active && expanded ? (
                <motion.span
                  layoutId={reduced ? undefined : layoutId}
                  aria-hidden="true"
                  transition={springs.snappy}
                  className={cn(blockReset, "absolute inset-0 rounded-pui-xl bg-pui-primary/14")}
                />
              ) : null}
              {item.href && !item.disabled ? (
                <a href={item.href} {...shared} className={cn(blockReset, itemClass)}>
                  {content}
                </a>
              ) : (
                <button type="button" {...shared} className={cn(controlReset, itemClass)}>
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {footer ? (
        <div className={cn(blockReset, "mt-auto flex flex-col gap-1", expanded ? "items-start px-3" : "items-center px-2")}>{footer}</div>
      ) : null}
    </motion.nav>
  );
});
