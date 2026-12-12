"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ChevronRightIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, disabledStyles, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ToggleTileProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The setting's name, e.g. "Wi-Fi". */
  label: string;
  icon?: React.ReactNode;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** State line when on. Default "On". */
  onText?: React.ReactNode;
  /** State line when off. Default "Off". */
  offText?: React.ReactNode;
  /** Shows a spinner and "Turning on…" while the change is being applied. */
  pending?: boolean;
  /** Adds a second button with a chevron that opens the setting's details. */
  onDetails?: () => void;
  /** Accessible name of the details button. Default `${label} settings`. */
  detailsLabel?: string;
  /** Color when on. Default "primary". */
  tone?: Tone;
  /** "square" is a square tile; "wide" puts the text beside the icon. Default "wide". */
  layout?: "wide" | "square";
  disabled?: boolean;
}

/**
 * A quick-settings tile, the big rounded toggles of a phone's control center: icon, name and a
 * state line ("On · Home"), filled with color when on. It can show a pending state while the change
 * is applied, and an optional chevron opens the setting's details without toggling it.
 */
export const ToggleTile = React.forwardRef<HTMLDivElement, ToggleTileProps>(function ToggleTile(
  {
    label,
    icon,
    pressed,
    defaultPressed = false,
    onPressedChange,
    onText = "On",
    offText = "Off",
    pending = false,
    onDetails,
    detailsLabel,
    tone = "primary",
    layout = "wide",
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [on, setOn] = useControllableState({
    value: pressed,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
    name: "ToggleTile",
  });
  const stateText = pending ? (on ? "Turning off…" : "Turning on…") : on ? onText : offText;
  const stateId = React.useId();

  return (
    <div
      ref={ref}
      data-state={on ? "on" : "off"}
      data-tone={tone}
      {...props}
      className={cn(
        blockReset,
        toneClasses[tone],
        "relative flex overflow-hidden rounded-pui-xl border transition-colors duration-(--pui-duration-base)",
        on ? "border-transparent bg-(--pui-tone) text-(--pui-tone-fg)" : "border-pui-border bg-pui-surface text-pui-foreground",
        layout === "square" ? "size-32" : "h-16 min-w-44",
        disabled && "opacity-50",
        className,
      )}
    >
      <motion.button
        type="button"
        aria-pressed={on}
        aria-describedby={stateId}
        aria-busy={pending || undefined}
        disabled={disabled}
        onClick={() => {
          if (!pending) setOn(!on);
        }}
        whileTap={reduced || disabled ? undefined : { scale: 0.97 }}
        transition={springs.press}
        className={cn(
          controlReset,
          focusRing,
          disabledStyles,
          "flex min-w-0 flex-1 cursor-pointer gap-3 rounded-[inherit] p-3 text-start outline-offset-[-2px]",
          layout === "square" ? "flex-col justify-between" : "items-center",
          on ? "hover:bg-(--pui-tone-fg)/8" : "hover:bg-pui-muted/60",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            blockReset,
            "relative grid size-10 shrink-0 place-items-center rounded-pui-full transition-colors duration-(--pui-duration-base) [&_svg]:size-5",
            on ? "bg-(--pui-tone-fg)/18" : "bg-pui-muted text-pui-muted-foreground",
          )}
        >
          {pending ? (
            <span
              className={cn(
                blockReset,
                "absolute inset-0 rounded-pui-full border-2 border-current border-t-transparent opacity-70 motion-safe:animate-spin",
              )}
            />
          ) : null}
          <motion.span
            key={on ? "on" : "off"}
            initial={reduced ? false : { scale: 0.6, rotate: on ? -20 : 20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={springs.bouncy}
            className={cn(blockReset, "grid place-items-center")}
          >
            {icon}
          </motion.span>
        </span>
        <span className={cn(blockReset, "flex min-w-0 flex-col")}>
          <span className={cn(blockReset, "truncate text-sm font-semibold")}>{label}</span>
          <span
            id={stateId}
            aria-hidden="true"
            className={cn(blockReset, "truncate text-xs", on ? "opacity-85" : "text-pui-muted-foreground")}
          >
            {stateText}
          </span>
        </span>
      </motion.button>
      {onDetails ? (
        <button
          type="button"
          aria-label={detailsLabel ?? `${label} settings`}
          disabled={disabled}
          onClick={onDetails}
          className={cn(
            controlReset,
            focusRing,
            disabledStyles,
            "grid w-10 shrink-0 cursor-pointer place-items-center border-s outline-offset-[-2px]",
            on ? "border-(--pui-tone-fg)/20 hover:bg-(--pui-tone-fg)/8" : "border-pui-border hover:bg-pui-muted/60",
            layout === "square" && "absolute end-0 top-0 h-10 border-s-0",
          )}
        >
          <ChevronRightIcon className="size-4" />
        </button>
      ) : null}
    </div>
  );
});
