"use client";
import { LayoutGroup, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PillNavItem {
  value: string;
  label: string;
  /** Renders a link; without it the item is a button that calls onValueChange. */
  href?: string;
  icon?: React.ReactNode;
}

export interface PillNavProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  items: PillNavItem[];
  /** Controlled active item. */
  value?: string;
  /** Default the first item. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Brand mark shown before the items. */
  logo?: React.ReactNode;
  /** Default "md". */
  size?: "sm" | "md";
  /** Accessible name of the navigation landmark. Default "Main". */
  "aria-label"?: string;
}

const sizes = {
  sm: { bar: "gap-0.5 p-1", item: "h-7 px-3 text-xs", logo: "size-7" },
  md: { bar: "gap-1 p-1.5", item: "h-9 px-4 text-sm", logo: "size-9" },
} as const;

/**
 * Floating pill navigation bar: the active item sits in a solid pill that glides between items,
 * and hovering an item rolls its label up as a soft bubble rises behind it. Works with links
 * (aria-current="page") or buttons, controlled or uncontrolled.
 */
export const PillNav = React.forwardRef<HTMLElement, PillNavProps>(function PillNav(
  { items, value: valueProp, defaultValue, onValueChange, logo, size = "md", className, "aria-label": ariaLabel = "Main", ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const groupId = React.useId();
  const [value, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? items[0]?.value ?? "",
    onChange: onValueChange,
  });
  const s = sizes[size];
  return (
    <nav ref={ref} aria-label={ariaLabel} data-size={size} {...props} className={cn(blockReset, "inline-flex max-w-full", className)}>
      <div
        className={cn(
          "inline-flex max-w-full items-center overflow-x-auto rounded-full border border-pui-border bg-pui-surface/80 shadow-pui-md backdrop-blur-md",
          s.bar,
        )}
      >
        {logo && (
          <span className={cn("me-1 grid shrink-0 place-items-center rounded-full bg-pui-primary text-pui-primary-foreground", s.logo)}>
            {logo}
          </span>
        )}
        <LayoutGroup id={groupId}>
          <ul className={cn(listReset, "flex items-center", s.bar.split(" ")[0])}>
            {items.map((item) => {
              const active = item.value === value;
              const inner = (
                <>
                  {active && (
                    <motion.span
                      layoutId="pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-pui-primary shadow-pui-sm"
                      transition={reduced ? { duration: 0 } : springs.snappy}
                    />
                  )}
                  {!active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-full aspect-square rounded-full bg-pui-muted transition-[top] duration-300 ease-out group-hover:-top-1/2 motion-reduce:transition-none"
                    />
                  )}
                  <span className="relative flex items-center gap-1.5 overflow-hidden">
                    {item.icon && <span className="grid size-4 shrink-0 place-items-center [&>svg]:size-4">{item.icon}</span>}
                    <span className="relative block overflow-hidden">
                      <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                        {item.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-full block transition-transform duration-300 ease-out group-hover:-translate-y-full motion-reduce:hidden"
                      >
                        {item.label}
                      </span>
                    </span>
                  </span>
                </>
              );
              const itemClass = cn(
                controlReset,
                "group relative isolate inline-flex shrink-0 cursor-pointer items-center overflow-hidden rounded-full font-medium whitespace-nowrap no-underline transition-colors",
                s.item,
                active ? "text-pui-primary-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
                focusRing,
              );
              return (
                <li key={item.value}>
                  {item.href ? (
                    <a
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      data-state={active ? "active" : "inactive"}
                      onClick={() => setValue(item.value)}
                      className={itemClass}
                    >
                      {inner}
                    </a>
                  ) : (
                    <button
                      type="button"
                      aria-current={active ? "page" : undefined}
                      data-state={active ? "active" : "inactive"}
                      onClick={() => setValue(item.value)}
                      className={itemClass}
                    >
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </LayoutGroup>
      </div>
    </nav>
  );
});
