"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface ChoiceOption {
  value: string;
  label: string;
  description?: React.ReactNode;
  /** Decorative icon in the top-left corner. */
  icon?: React.ReactNode;
  /** Right-aligned detail like a price or an ETA. */
  meta?: React.ReactNode;
  /** Small pill above the label, such as "Recommended". */
  badge?: string;
  disabled?: boolean;
}
export interface ChoiceCardsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  options: ChoiceOption[];
  /** Pick several (checkbox cards) instead of one (radio cards). Default false. */
  multiple?: boolean;
  /** Selected values. In single mode it holds at most one. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Grid columns from the sm breakpoint up; one column below it. Default 3. */
  columns?: 1 | 2 | 3 | 4;
  /** Submits each selected value under this name in a form. */
  name?: string;
  /** Disable every card. */
  disabled?: boolean;
}
const columnClasses = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
} as const;
/** Radio or checkbox cards with icon, description and meta, a gliding selection ring and roving arrows. */
export const ChoiceCards = React.forwardRef<HTMLDivElement, ChoiceCardsProps>(function ChoiceCards(
  {
    options,
    multiple = false,
    value,
    defaultValue,
    onValueChange,
    columns = 3,
    name,
    disabled = false,
    className,
    onKeyDown,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const ringId = React.useId();
  const [selected, setSelected] = useControllableState<string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
    name: "value",
  });
  const isOn = (v: string) => selected.includes(v);
  const enabled = options.filter((o) => !o.disabled && !disabled);
  // Single mode: one tab stop, the selected card or the first enabled one.
  const tabStop = multiple ? null : (enabled.find((o) => isOn(o.value)) ?? enabled[0])?.value;
  const toggle = (v: string) => {
    if (multiple) setSelected((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
    else setSelected([v]);
  };
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const target = event.target as HTMLElement;
    const current = target.getAttribute("data-value");
    const index = enabled.findIndex((o) => o.value === current);
    if (index < 0) return;
    event.preventDefault();
    const last = enabled.length - 1;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? last
          : event.key === "ArrowRight" || event.key === "ArrowDown"
            ? (index + 1) % enabled.length
            : (index - 1 + enabled.length) % enabled.length;
    const option = enabled[next];
    if (!option) return;
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(option.value)}"]`)?.focus();
    if (!multiple) setSelected([option.value]);
  };
  return (
    <div
      ref={ref}
      role={multiple ? "group" : "radiogroup"}
      aria-disabled={disabled || undefined}
      data-multiple={multiple || undefined}
      onKeyDown={handleKeyDown}
      {...props}
      className={cn(blockReset, "grid grid-cols-1 gap-3", columnClasses[columns], className)}
    >
      {options.map((option) => {
        const on = isOn(option.value);
        const off = disabled || option.disabled;
        return (
          <button
            key={option.value}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={on}
            disabled={off}
            data-value={option.value}
            data-state={on ? "checked" : "unchecked"}
            tabIndex={multiple ? undefined : option.value === tabStop ? 0 : -1}
            onClick={() => toggle(option.value)}
            className={cn(
              controlReset,
              "group relative flex cursor-pointer flex-col items-start gap-1.5 rounded-pui-lg border bg-pui-surface p-4 text-left text-pui-surface-foreground transition-[border-color,background-color,box-shadow,transform] duration-(--pui-duration-base) ease-pui-out",
              "hover:border-pui-muted-foreground/50 hover:shadow-pui-sm active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50",
              on ? "border-pui-primary" : "border-pui-border",
              focusRing,
            )}
          >
            {on ? (
              <motion.span
                aria-hidden="true"
                layoutId={multiple ? undefined : ringId}
                initial={multiple && !reduced ? { opacity: 0, scale: 0.97 } : false}
                animate={{ opacity: 1, scale: 1 }}
                transition={reduced ? { duration: 0 } : springs.snappy}
                className={cn(
                  blockReset,
                  "pointer-events-none absolute -inset-px rounded-pui-lg border-2 border-pui-primary bg-pui-primary/5",
                )}
              />
            ) : null}
            <span className={cn(blockReset, "relative flex w-full items-start justify-between gap-3")}>
              {option.icon ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    blockReset,
                    "flex size-9 shrink-0 items-center justify-center rounded-pui-md transition-colors duration-(--pui-duration-base)",
                    on ? "bg-pui-primary text-pui-primary-foreground" : "bg-pui-muted text-pui-muted-foreground",
                  )}
                >
                  {option.icon}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  blockReset,
                  "ms-auto flex size-5 shrink-0 items-center justify-center border transition-colors duration-(--pui-duration-base)",
                  multiple ? "rounded-pui-sm" : "rounded-pui-full",
                  on ? "border-pui-primary bg-pui-primary text-pui-primary-foreground" : "border-pui-input bg-pui-background",
                )}
              >
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.span
                      key="check"
                      className={cn(blockReset, "flex")}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                      transition={{ duration: durations.fast, ease: easings.out }}
                    >
                      <CheckIcon className="size-3.5" strokeWidth={3} />
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </span>
            </span>
            {option.badge ? (
              <span
                className={cn(
                  blockReset,
                  "relative rounded-pui-full bg-pui-primary/10 px-2 py-0.5 text-[0.6875rem] font-semibold text-pui-primary-text",
                )}
              >
                {option.badge}
              </span>
            ) : null}
            <span className={cn(blockReset, "relative flex w-full items-baseline justify-between gap-3")}>
              <span className={cn(blockReset, "text-sm font-semibold")}>{option.label}</span>
              {option.meta ? (
                <span className={cn(blockReset, "shrink-0 text-sm font-medium tabular-nums text-pui-muted-foreground")}>
                  {option.meta}
                </span>
              ) : null}
            </span>
            {option.description ? (
              <span className={cn(blockReset, "relative text-xs leading-relaxed text-pui-muted-foreground")}>
                {option.description}
              </span>
            ) : null}
            {name && on ? <input type="hidden" name={name} value={option.value} /> : null}
          </button>
        );
      })}
    </div>
  );
});
