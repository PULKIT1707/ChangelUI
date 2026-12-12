"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { CheckIcon, ChevronDownIcon } from "../lib/icons";
import { durations } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import type { Size, Tone } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button, type ButtonVariant } from "./button";

export interface SplitButtonOption {
  value: string;
  label: string;
  /** One line under the label in the menu, e.g. "All commits are combined into one". */
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SplitButtonProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: readonly SplitButtonOption[];
  /** Controlled value: the option the main button runs. */
  value?: string;
  /** Default: the first enabled option. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Runs when the main button is pressed (or a menu option, with selectBehavior "run"). */
  onAction?: (value: string) => void;
  /** "switch" (default): picking an option makes it the main action. "run": it runs once and the main action stays. */
  selectBehavior?: "switch" | "run";
  /** Remember the last picked option in localStorage under this key (read after mount, so SSR stays stable). */
  storageKey?: string;
  /** Default "solid". The "link" variant is not supported. */
  variant?: Exclude<ButtonVariant, "link">;
  /** Default "primary". */
  tone?: Tone;
  /** Default "md". */
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  /** Accessible name of the menu button. Default "More options". */
  menuLabel?: string;
  /** Heading shown at the top of the menu, e.g. "Merge method". */
  menuTitle?: string;
}

const caretSizes: Record<Size, string> = { sm: "w-7 px-0", md: "w-8 px-0", lg: "w-10 px-0" };

function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * A primary action with alternatives behind a caret, like Merge with squash or rebase. Each
 * alternative has a description, the choice becomes the new main action and can be remembered
 * across visits with storageKey.
 */
export const SplitButton = React.forwardRef<HTMLDivElement, SplitButtonProps>(function SplitButton(
  {
    options,
    value: valueProp,
    defaultValue,
    onValueChange,
    onAction,
    selectBehavior = "switch",
    storageKey,
    variant = "solid",
    tone = "primary",
    size = "md",
    disabled = false,
    loading = false,
    menuLabel = "More options",
    menuTitle,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const firstEnabled = options.find((o) => !o.disabled)?.value ?? options[0]?.value ?? "";
  const [value, setValue] = useControllableState<string>({ value: valueProp, defaultValue: defaultValue ?? firstEnabled, onChange: onValueChange });
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const caretRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const focusOnOpen = React.useRef<"first" | "last" | "selected">("selected");
  const current = options.find((o) => o.value === value) ?? options[0];

  const optionsRef = useLatestRef(options);
  const controlled = valueProp !== undefined;
  React.useEffect(() => {
    if (!storageKey || controlled) return;
    const stored = readStored(storageKey);
    if (stored && optionsRef.current.some((o) => o.value === stored && !o.disabled)) setValue(stored);
  }, [storageKey, controlled, optionsRef, setValue]);

  const items = () => [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]:not([aria-disabled="true"])') ?? [])];

  React.useEffect(() => {
    if (!open) return;
    const list = items();
    const target =
      focusOnOpen.current === "first" ? list[0] : focusOnOpen.current === "last" ? list[list.length - 1] : (list.find((el) => el.getAttribute("aria-checked") === "true") ?? list[0]);
    target?.focus();
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const openMenu = (focus: "first" | "last" | "selected") => {
    focusOnOpen.current = focus;
    setOpen(true);
  };
  const closeMenu = (refocus: boolean) => {
    setOpen(false);
    if (refocus) caretRef.current?.focus();
  };

  const pick = (option: SplitButtonOption) => {
    if (option.disabled) return;
    closeMenu(true);
    if (selectBehavior === "run") {
      onAction?.(option.value);
      return;
    }
    setValue(option.value);
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, option.value);
      } catch {
        // Storage can be unavailable (private mode, quotas); the choice still applies for this session.
      }
    }
  };

  const onCaretKey = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(event.key === "ArrowDown" ? "first" : "last");
    }
  };

  const onMenuKey = (event: React.KeyboardEvent) => {
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLElement);
    let next: HTMLElement | undefined;
    if (event.key === "ArrowDown") next = list[(at + 1) % list.length];
    else if (event.key === "ArrowUp") next = list[(at - 1 + list.length) % list.length];
    else if (event.key === "Home") next = list[0];
    else if (event.key === "End") next = list[list.length - 1];
    else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    } else if (event.key === "Tab") {
      closeMenu(false);
      return;
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      const char = event.key.toLowerCase();
      const ordered = [...list.slice(at + 1), ...list.slice(0, at + 1)];
      next = ordered.find((el) => (el.dataset.label ?? "").toLowerCase().startsWith(char));
    } else return;
    event.preventDefault();
    next?.focus();
  };

  const blocked = disabled || loading;
  // The divider between the halves uses the button's own text color so it works for every variant and tone.
  const divider = variant === "solid" ? "border-s border-s-current/25" : variant === "outline" ? "-ms-px" : "border-s border-s-current/15";

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      role="group"
      aria-label={props["aria-label"] ?? current?.label}
      {...props}
      className={cn(blockReset, "relative inline-flex align-middle", className)}
    >
      <Button
        variant={variant}
        tone={tone}
        size={size}
        disabled={disabled}
        loading={loading}
        leadingIcon={current?.icon}
        onClick={() => current && onAction?.(current.value)}
        className="rounded-e-none"
      >
        {current?.label}
      </Button>
      <Button
        ref={caretRef}
        variant={variant}
        tone={tone}
        size={size}
        disabled={blocked}
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        onClick={() => (open ? closeMenu(false) : openMenu("selected"))}
        onKeyDown={onCaretKey}
        className={cn("rounded-s-none", caretSizes[size], divider)}
      >
        <ChevronDownIcon
          aria-hidden="true"
          className={cn("size-4 transition-transform duration-(--pui-duration-fast) ease-pui-out motion-reduce:transition-none", open && "rotate-180")}
        />
      </Button>
      {open ? (
        <motion.div
          ref={menuRef}
          id={`${id}-menu`}
          role="menu"
          aria-label={menuTitle ?? menuLabel}
          onKeyDown={onMenuKey}
          initial={reduced ? false : { opacity: 0, y: -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={reduced ? { duration: 0 } : { duration: durations.fast }}
          className={cn(
            blockReset,
            "absolute top-full right-0 z-30 mt-1.5 w-72 max-w-[calc(100vw-2rem)] origin-top-right rounded-pui-lg border border-pui-border bg-pui-surface p-1 text-pui-surface-foreground shadow-pui-lg",
          )}
        >
          {menuTitle ? <div className={cn(blockReset, "px-2.5 pt-1.5 pb-1 text-xs font-medium text-pui-muted-foreground")}>{menuTitle}</div> : null}
          {options.map((option) => {
            const checked = option.value === current?.value;
            return (
              <div
                key={option.value}
                role="menuitemradio"
                aria-checked={checked}
                aria-disabled={option.disabled || undefined}
                tabIndex={-1}
                data-label={option.label}
                onClick={() => pick(option)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    pick(option);
                  }
                }}
                onPointerMove={(event) => {
                  if (!option.disabled && document.activeElement !== event.currentTarget) event.currentTarget.focus();
                }}
                className={cn(
                  blockReset,
                  focusRing,
                  "flex cursor-pointer items-start gap-2.5 rounded-pui-md px-2.5 py-2 outline-hidden focus:bg-pui-muted",
                  option.disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <span aria-hidden="true" className={cn(blockReset, "mt-0.5 grid size-4 shrink-0 place-items-center text-pui-primary-text")}>
                  {checked ? <CheckIcon className="size-4" /> : null}
                </span>
                <span className={cn(blockReset, "flex min-w-0 flex-col gap-0.5")}>
                  <span className={cn(blockReset, "flex items-center gap-1.5 text-sm font-medium text-pui-foreground")}>
                    {option.icon ? (
                      <span aria-hidden="true" className={cn(blockReset, "inline-flex text-pui-muted-foreground")}>
                        {option.icon}
                      </span>
                    ) : null}
                    {option.label}
                  </span>
                  {option.description ? <span className={cn(blockReset, "text-xs leading-snug text-pui-muted-foreground")}>{option.description}</span> : null}
                </span>
              </div>
            );
          })}
        </motion.div>
      ) : null}
    </div>
  );
});
