"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { useScrollDirection } from "../hooks/use-scroll-direction";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface BottomNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** Unread count or dot; numbers above 99 show "99+". `true` shows a dot. */
  badge?: number | boolean;
  /** Render the tab as a link. */
  href?: string;
}

export interface BottomNavProps extends Omit<MotionSafeHTMLProps<HTMLElement>, "onChange" | "defaultValue"> {
  items: BottomNavItem[];
  value?: string;
  /** Default: the first item. */
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** "pill": the active tab grows a pill with its label. "bar": every label shows, a bar slides above the active tab. Default "pill". */
  variant?: "pill" | "bar";
  /** "fixed" pins it to the bottom of the viewport; "static" keeps it in flow (previews, device frames). Default "fixed". */
  position?: "fixed" | "static";
  /** Slide out of view while the page scrolls down, back in on scroll up. Default false. */
  hideOnScroll?: boolean;
  /** Scroll box to watch for hideOnScroll. Default: the window. */
  scrollContainer?: React.RefObject<HTMLElement | null>;
  /** Accessible name of the navigation landmark. Default "Main". */
  label?: string;
}

function badgeText(badge: number | boolean | undefined): string | null {
  if (typeof badge !== "number" || badge <= 0) return null;
  return badge > 99 ? "99+" : String(badge);
}

/**
 * Mobile tab bar: thumb-reachable primary navigation with a spring-sliding active indicator, unread
 * badges, link or button tabs, safe-area padding and optional hide-on-scroll.
 */
export const BottomNav = React.forwardRef<HTMLElement, BottomNavProps>(function BottomNav(
  {
    items,
    value: valueProp,
    defaultValue,
    onValueChange,
    variant = "pill",
    position = "fixed",
    hideOnScroll = false,
    scrollContainer,
    label = "Main",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const layoutId = `pui-bottom-nav-${React.useId()}`;
  const [value, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? items[0]?.id ?? "",
    onChange: onValueChange,
    name: "BottomNav",
  });
  const direction = useScrollDirection({ enabled: hideOnScroll, container: scrollContainer, threshold: 12 });
  const hidden = hideOnScroll && direction === "down";
  return (
    <motion.nav
      ref={ref}
      aria-label={label}
      {...props}
      data-variant={variant}
      data-hidden={hidden || undefined}
      initial={false}
      animate={{ y: hidden ? "110%" : "0%" }}
      transition={reduced ? { duration: 0 } : springs.smooth}
      className={cn(
        blockReset,
        "z-40 w-full border-t border-pui-border bg-pui-surface/85 pb-[env(safe-area-inset-bottom)] text-pui-foreground backdrop-blur-md",
        position === "fixed" ? "fixed inset-x-0 bottom-0" : "relative",
        className,
      )}
    >
      <ul className={cn(listReset, "mx-auto flex max-w-lg items-stretch justify-around gap-1 px-2 py-1.5")}>
        {items.map((item) => {
          const active = item.id === value;
          const count = badgeText(item.badge);
          const dot = item.badge === true;
          const content = (
            <>
              {variant === "bar" && active ? (
                <motion.span
                  layoutId={reduced ? undefined : layoutId}
                  aria-hidden="true"
                  transition={springs.snappy}
                  className={cn(blockReset, "absolute inset-x-3 -top-1.5 h-0.5 rounded-pui-full bg-pui-primary")}
                />
              ) : null}
              <span
                className={cn(
                  blockReset,
                  "relative inline-flex h-8 items-center justify-center gap-1.5 rounded-pui-full transition-colors",
                  variant === "pill" ? "px-3" : "w-12",
                )}
              >
                {variant === "pill" && active ? (
                  <motion.span
                    layoutId={reduced ? undefined : layoutId}
                    aria-hidden="true"
                    transition={springs.snappy}
                    className={cn(blockReset, "absolute inset-0 rounded-pui-full bg-pui-primary/12")}
                  />
                ) : null}
                <span aria-hidden="true" className={cn(blockReset, "relative inline-flex size-5 items-center justify-center [&_svg]:size-5")}>
                  {item.icon}
                  {count || dot ? (
                    <span
                      data-pui-badge=""
                      className={cn(
                        blockReset,
                        "absolute -right-1.5 -top-1 inline-flex items-center justify-center rounded-pui-full bg-pui-danger font-semibold leading-none text-pui-danger-foreground ring-2 ring-pui-surface",
                        dot ? "size-2" : "h-4 min-w-4 px-1 text-[10px] tabular-nums",
                      )}
                    >
                      {count}
                    </span>
                  ) : null}
                </span>
                {variant === "pill" && active ? (
                  <motion.span
                    key="label"
                    initial={reduced ? false : { opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    transition={springs.smooth}
                    className={cn(blockReset, "relative overflow-hidden whitespace-nowrap text-xs font-semibold")}
                  >
                    {item.label}
                  </motion.span>
                ) : null}
              </span>
              {variant === "bar" ? <span className={cn(blockReset, "text-[11px] font-medium leading-none")}>{item.label}</span> : null}
            </>
          );
          const name = count ? `${item.label}, ${count} new` : dot ? `${item.label}, new activity` : item.label;
          const shared = {
            "aria-label": name,
            "aria-current": active ? ("page" as const) : undefined,
            "data-state": active ? "active" : "inactive",
            onClick: () => setValue(item.id),
            className: cn(
              controlReset,
              focusRing,
              "relative flex min-h-12 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-pui-lg no-underline transition-colors",
              active ? "text-pui-primary" : "text-pui-muted-foreground hover:text-pui-foreground",
            ),
          };
          return (
            <li key={item.id} className={cn(blockReset, "flex min-w-0 flex-1 justify-center")}>
              {item.href ? (
                <a href={item.href} {...shared}>
                  {content}
                </a>
              ) : (
                <button type="button" {...shared}>
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
});
